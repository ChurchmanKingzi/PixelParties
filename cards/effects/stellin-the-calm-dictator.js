// ═══════════════════════════════════════════
//  CARD EFFECT: "Stellin, the Calm Dictator"
//  Creature (Summoning Magic Lv 0, 50 HP)
//
//  Active effect (free, once per turn — standard
//  creatureEffect HOPT keyed on instance id):
//
//    Place a "Stellan, the Calm Cat" from your
//    hand or deck underneath this Creature.
//
//  While Stellan is attached:
//    • +200 HP (current and max).
//    • Once per turn, when THIS Creature takes
//      damage, you may summon up to 3 Lv-0
//      Creatures with different names from your
//      hand OR 1 Lv-0 Creature from your deck
//      as additional Actions, onto ANY of your
//      Heroes' Support Zones (eligibility checked
//      per Hero — must be alive, not Frozen /
//      Stunned / Negated / Bound, must satisfy the
//      level / spell-school requirement, and must
//      have a free Support Zone slot).
//
//  Difference vs. Stellan: Stellan-the-Hero only
//  summons onto its own Support Zones; Stellin-
//  the-Creature summons onto ANY Hero on its side
//  that's currently capable of hosting the picked
//  card. Each placement re-evaluates eligibility
//  because earlier placements consume slots.
//
//  Slot pick uses the engine's `zonePick` prompt:
//  every eligible free Support Zone lights up and
//  the player clicks one directly. Auto-picks
//  silently when only one zone qualifies (clicking
//  the lone highlight would be theatre — feels
//  wrong inside the chained 3-card hand path).
// ═══════════════════════════════════════════

const { hasCardType, isSummonablePileCreature, kreaturZonenZahl, jeNameEinmal } = require('./_hooks');
const { pickAusQuellen } = require('./_source-pick-shared');
const { deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME    = 'Stellin, the Calm Dictator';
const ATTACHABLE   = 'Stellan, the Calm Cat';
const HOPT_KEY     = '_stellinTriggeredThisTurn';
const MAX_FROM_HAND = 3;

/** Zugstempel statt Löschen in `onTurnStart`: der Hook läuft bei einer eingefrorenen/negierten Stellin nicht. */
function alreadyTriggered(card, gs) {
  return card?.counters?.[HOPT_KEY] === gs.turn;
}
function markTriggered(card, gs) {
  if (!card.counters) card.counters = {};
  card.counters[HOPT_KEY] = gs.turn;
}
function refundTrigger(card) {
  if (card?.counters) delete card.counters[HOPT_KEY];
}

/** First free Support Zone index on `heroIdx`, or -1 if all full. */
function firstFreeSlot(ps, heroIdx) {
  const zones = ps.supportZones?.[heroIdx] || [[], [], []];
  for (let z = 0; z < kreaturZonenZahl(zones); z++) {
    if ((zones[z] || []).length === 0) return z;
  }
  return -1;
}

/** Total free Support Zone slots across all LIVING heroes `pi` controls.
 *  Kontrolle statt Seite (Styx 28.9.): auch uebernommene der Gegenspalte. */
function totalFreeSlotsOnSide(engine, pi) {
  let n = 0;
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0 || engine.isSupportZoneLocked(physOwner, hi, { via: 'place' })) continue;
    const zones = engine.gs.players[physOwner].supportZones?.[hi] || [];
    for (let z = 0; z < kreaturZonenZahl(zones); z++) {
      if ((zones[z] || []).length === 0) n++;
    }
  }
  return n;
}

/**
 * Per-(hero, card) eligibility check. A hero qualifies as a placement
 * host iff:
 *   • alive (hp > 0)
 *   • not Frozen / Stunned / Negated / Bound (the four "incapacitated"
 *     statuses spec'd by the user)
 *   • has at least one free Support Zone slot
 *   • meets the spell-school / level requirement for the candidate card
 *     — `heroMeetsLevelReq` already collapses Lv-0 creatures with no
 *     spellSchool to "always yes" and applies all board-wide level
 *     reductions, so future Forager-style helpers Just Work.
 */
function isHostable(engine, pi, heroIdx, cardData, physOwner = pi) {
  // Kontrolle statt Seite (Styx 28.9.): Held physisch adressiert.
  const ps = engine.gs.players[physOwner];
  const hero = ps?.heroes?.[heroIdx];
  if (!hero?.name) return false;
  if (hero.hp <= 0) return false;
  const s = hero.statuses || {};
  // Welle 12 (Al): ein bloss Effekt-negierter Held beschwoert normal; harte Form (Abilities negiert) -> nur Stufe 0 ueber `heroMeetsLevelReq`.
  if (s.frozen || s.stunned || s.bound || s.webbed || s.berserked) return false;
  // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte): eine freie ODER — mit Alice-Teilung des Beschwoerers — die Zone einer
  // GLEICHNAMIGEN Creature (`engine.beschwoerZonenFuer`).
  if (firstFreeSlot(ps, heroIdx) < 0 && !(cardData.name && engine.hatBeschwoerZone(pi, cardData.name, { seite: physOwner, heroIdx, nurBasis: true, namedHeroesOnly: true }))) return false;
  if (!engine.heroMeetsLevelReq(physOwner, heroIdx, cardData)) return false;
  // „summon": die kartenseitigen Beschwoerungstore (`canSummon`: Gigantisaurier,
  // Guardian Beasts …) gelten auch hier (A07-04).
  if (cardData.name && !engine.isCreatureSummonable(cardData.name, physOwner, heroIdx, { beschwoerer: pi })) return false;
  return true;
}

/** Kann irgendein Held, den `pi` kontrolliert, die Karte aufnehmen?
 *  Kontrolle statt Seite (Styx 28.9.). */
function anyHostHero(engine, pi, cardData) {
  return engine.heroesControlledBy(pi)
    .some(e => isHostable(engine, pi, e.heroIdx, cardData, e.physOwner));
}

/** W63a: ist der Platz frei oder — mit Alice-Teilung des Beschwoerers `pi` — von einer GLEICHNAMIGEN Creature belegt? */
function platzOk(engine, pi, seite, heroIdx, slot, name) {
  const belegt = (engine.gs.players[seite].supportZones?.[heroIdx]?.[slot] || []).length !== 0;
  return !belegt || require('./_alice-shared').canShareInto(engine, pi, heroIdx, slot, name, seite);
}

/** Effective-Lv-0 Creature names in `source` (hand / mainDeck), deduped. */
function levelZeroCreatureNames(engine, playerIdx, source) {
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const result = [];
  for (const cn of (source || [])) {
    if (seen.has(cn)) continue;
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd, cn)) continue;
    if (engine.getSummonBlockedFor?.(playerIdx, cn)) continue;   // Grinning Cat auf der Hand, Greatmaw Remora
    const raw = cd.level || 0; // stufe-ok: Kreatur, kein Spell (Level-0-Kreaturen)
    if (raw === 0 && source === engine.gs.players[playerIdx]?.mainDeck) { seen.add(cn); result.push(cn); continue; }   // auf der Hand kann sie höher stehen (Inconspicuous Lawn Gnome)
    const reduced = engine.kreaturStufeIn(playerIdx, cn, source === engine.gs.players[playerIdx]?.mainDeck ? 'deck' : 'hand');
    if (reduced === 0) { seen.add(cn); result.push(cn); }
  }
  return result;
}

function countCopies(arr, cardName) {
  let n = 0;
  for (const c of (arr || [])) if (c === cardName) n++;
  return n;
}

/**
 * Prompt the player to pick which Hero+Slot on their side will host
 * `cardName`. Uses the engine's `zonePick` prompt so every eligible
 * free Support Zone lights up on the board and the player clicks
 * directly — no clunky text menu of Hero names. Re-evaluated freshly
 * each call so previous placements' slot consumption is reflected.
 *
 * Returns `{ heroIdx, slotIdx }` on success, `null` on cancel or
 * if no eligible zone exists (the latter case never prompts).
 *
 * Single-zone shortcut: if only ONE free slot total qualifies, auto-
 * pick it — clicking the only highlighted zone would be theatre and
 * adds friction to the chained 3-card hand path.
 */
async function pickHostSlot(engine, pi, cardName, cardData) {
  let zones = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert.
  for (const { physOwner, heroIdx: hi } of engine.heroesControlledBy(pi)) {
    if (!isHostable(engine, pi, hi, cardData, physOwner)) continue;
    // W63a: `engine.beschwoerZonenFuer` — freie Zonen UND (Alice-Teilung) die Zone einer GLEICHNAMIGEN Creature; danach geteilte Zonen zuerst.
    for (const z of engine.beschwoerZonenFuer(pi, cardName, { seite: physOwner, heroIdx: hi, nurBasis: true })) {
      zones.push({ owner: physOwner,   // engine-direkt-ok: lokale Kandidatenliste (kein Spielerzustand)
        heroIdx: hi, slotIdx: z.slotIdx, ...(z.shared ? { shared: true, stackDepth: z.stackDepth, label: z.label } : {}) });
    }
  }
  zones = require('./_alice-shared').geteiltZuerst(zones);
  if (zones.length === 0) return null;
  if (zones.length === 1) {
    return { owner: zones[0].owner, heroIdx: zones[0].heroIdx, slotIdx: zones[0].slotIdx };
  }
  const res = await engine.promptGeneric(pi, {
    type: 'zonePick',
    zones,
    title: CARD_NAME,
    description: `Click a Support Zone to place ${cardName}.`,
    // Small card preview shown inside the prompt panel so the player
    // can see what they're about to drop without consulting the hand.
    previewCardName: cardName,
    cancellable: true,
  });
  if (!res || res.cancelled) return null;
  if (res.heroIdx == null || res.slotIdx == null) return null;
  const z = zones.find(x => x.owner === (res.owner ?? pi) && x.heroIdx === res.heroIdx && x.slotIdx === res.slotIdx);
  return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : null;
}

/**
 * Hand-or-deck summon flow. Picks creatures, prompts host hero per
 * placement, places them. Returns true iff at least one creature was
 * actually placed (so the trigger consumes; otherwise it refunds).
 */
async function runStellinEffect(ctx) {
  const engine  = ctx._engine;
  const gs      = engine.gs;
  const pi      = ctx.cardOwner;
  const ps      = gs.players[pi];
  if (!ps) return false;
  if (ps.summonLocked) return false;
  // „as an additional Action" — unter Duignos Sperre bzw. Mission of the Light Brigade ohne Ladung nicht möglich (die Ladung bucht `meldeBeschwoerungAlsAktion`).
  if (engine.zusatzaktionGesperrt(pi)) return false;

  const cardDB = engine._getCardDB();

  const handEligible = levelZeroCreatureNames(engine, pi, engine.handUndVorratListe(pi));   // 12.11.: Hand + Crestinas Vorrat
  const deckEligible = levelZeroCreatureNames(engine, pi, deckAusgangGesperrt(engine, pi) ? [] : ps.mainDeck);   // Knight of Kings [B]
  if (handEligible.length === 0 && deckEligible.length === 0) return false;

  // Pre-flight: at least one hero on this side must be hostable for at
  // least one eligible card. If the entire side is incapacitated /
  // slot-full, fizzle without consuming the trigger.
  const anyHostable = (names) => names.some(cn => {
    const cd = cardDB[cn];
    if (!cd) return false;
    return anyHostHero(engine, pi, cd);   // Kontrolle statt Seite (Styx 28.9.)
  });
  if (!anyHostable(handEligible) && !anyHostable(deckEligible)) return false;

  // ── EIN Picker für Hand UND Deck (CARD_API „Mehrere Quellen = ein Picker") ──
  // Gleiche Galerie wie bisher (Mehrfachwahl), aber mit den Karten beider Quellen und ihrem Herkunftsabzeichen (HAND / DECK). Quellensperre: wählt man eine Karte aus dem Deck,
  // ist alles andere ausgegraut (es bleibt bei EINER); wählt man eine aus der Hand, ist das Deck ausgegraut und man darf bis zu `handCap` Karten aus der Hand nehmen.
  const freeSlotsTotal = totalFreeSlotsOnSide(engine, pi);
  const handCap = Math.min(MAX_FROM_HAND, jeNameEinmal(handEligible).length, require('./_alice-shared').sharingActive(gs, pi) ? MAX_FROM_HAND : freeSlotsTotal);   // W63a: mit Alice-Teilung begrenzt die Zahl freier Zonen nicht
  const hostable = (cn) => { const cd = cardDB[cn]; return !!cd && anyHostHero(engine, pi, cd); };   // Kontrolle statt Seite (Styx 28.9.)
  const handWahl = handEligible.filter(hostable);
  const deckWahl = deckEligible.filter(hostable);
  const wahl = await pickAusQuellen(engine, pi, {
    cards: [
      ...handWahl.map(cn => ({ name: cn, source: 'hand' })),
      ...deckWahl.slice().sort((x, y) => x.localeCompare(y)).map(cn => ({ name: cn, source: 'deck', count: countCopies(ps.mainDeck, cn) })),
    ],
    maxJeQuelle: { ...(handWahl.length > 0 ? { hand: Math.max(1, handCap) } : {}), ...(deckWahl.length > 0 ? { deck: 1 } : {}) },
    title: CARD_NAME, verschiedeneNamen: true,
    description: `Choose up to ${Math.max(1, handCap)} Level 0 Creature${handCap > 1 ? 's' : ''} with different names from your hand — or 1 from your deck — to summon. You'll pick a Hero for each.`,
    confirmLabel: '✨ Summon!',
    confirmClass: 'btn-success',
  });
  if (!wahl) return false;
  const source = wahl.source;

  if (source === 'hand') {
    const chosen = wahl.names;

    let placed = 0;
    let userCancelled = false;
    for (const cardName of chosen) {
      if (userCancelled) break;
      if (placed > 0 && engine.zusatzaktionGesperrt(pi)) break;   // jede Kreatur ist eine eigene Zusatzaktion (Ladungen der Mission)
      // Re-verify hand presence — previous placements' onPlay hooks
      // could have moved cards around.
      if (!engine._rxQuelleFuer(ps, cardName)) continue;   // Hand oder Crestinas Vorrat
      const cd = cardDB[cardName];
      if (!cd) continue;
      // Pre-check eligibility so we can tell "no host available for THIS
      // card, skip" apart from "user cancelled the host prompt, stop".
      if (!anyHostHero(engine, pi, cd)) continue;   // Kontrolle statt Seite (Styx 28.9.)
      const dest = await pickHostSlot(engine, pi, cardName, cd);
      if (!dest) { userCancelled = true; break; }
      const { owner: seite, heroIdx, slotIdx: slot } = dest;
      // Race: the picked slot could have been filled between prompt
      // close and action — re-verify before committing.
      if (!platzOk(engine, pi, seite, heroIdx, slot, cardName)) continue;   // W63a: frei oder (Alice) geteilt
      // Beschwoerungskosten der Kreatur (`beforeSummon`: Opfer, Tribut …) zahlen —
      // `actionPlaceCreature` fuehrt sie nicht aus (A07-04).
      const hookExtras = await engine.platzKosten(cardName, seite, heroIdx, slot, pi, CARD_NAME);
      if (!hookExtras) continue;
      if (!engine._rxQuelleFuer(ps, cardName)) continue;   // Hand oder Crestinas Vorrat
      if (!platzOk(engine, pi, seite, heroIdx, slot, cardName)) continue;   // Kosten koennen den Platz belegt haben (W63a: frei oder geteilt)
      const res = await engine.mitAktionspreis(seite, heroIdx, () => engine.actionPlaceCreature(cardName, pi, heroIdx, slot, {
        heldSeite: seite,   // Kontrolle statt Seite (Styx 28.9.)
        source: 'hand',
        sourceName: CARD_NAME,
        countAsSummon: false,
        hookExtras,
        animationType: 'summon',
      }));
      if (res?.inst) {
        placed++;
        await engine.meldeBeschwoerungAlsAktion(pi, heroIdx, cardName, res.inst, seite);   // „as additional Actions" (wie Vullary)
      }
    }
    if (placed === 0) return false;
    engine.log('stellin_trigger_hand', { player: ps.username, placed });
    engine.sync();
    return true;
  }

  // ── Deck path ──
  const chosenName = wahl.names[0];
  const cd = cardDB[chosenName];
  if (!cd) return false;

  const dest = await pickHostSlot(engine, pi, chosenName, cd);
  if (!dest) return false;
  const { owner: seite, heroIdx, slotIdx: slot } = dest;

  const _taken_deckIdx = await engine.deckEntnahme(ps,  chosenName, { source: CARD_NAME });   // v820: Stapel-Schicht
  if (!_taken_deckIdx) return false;

  // Race: slot could have been filled between prompt and now (engine
  // has been doing other work during the prompt's network round-trip).
  if (!platzOk(engine, pi, seite, heroIdx, slot, chosenName)) {   // W63a: frei oder (Alice) geteilt
    engine.returnToPile(ps, 'deck', chosenName);   // v1393 (mischt)
    return false;
  }
  // Kontrolle statt Seite (Styx 28.9.): Feldseite = physische Seite des Helden.
  const summonRes = await engine.mitAktionspreis(seite, heroIdx, () => engine.summonCreatureWithHooks(chosenName, seite, heroIdx, slot, {
    ...(seite !== pi ? { controller: pi } : {}),
    source: CARD_NAME,
    countAsSummon: false,
    hookExtras: { _summonedBy: CARD_NAME, ...engine.deckHookExtras() },
  }));
  if (!summonRes) {
    engine.returnToPile(ps, 'deck', chosenName);   // v1393 (mischt)
    return false;
  }

  if (summonRes.inst) await engine.meldeBeschwoerungAlsAktion(pi, heroIdx, chosenName, summonRes.inst, seite);   // „as an additional Action"
  else await engine.meldeNegierteBeschwoerung(pi, heroIdx, chosenName, seite);
  engine.shuffleDeck(pi, 'main');
  engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: pi });
  const oi = engine.opponentOf(pi);
  await engine.promptGeneric(oi, {
    type: 'deckSearchReveal',
    cardName: chosenName,
    searcherName: ps.username,
    title: CARD_NAME,
    cancellable: false,
  });
  engine.log('stellin_trigger_deck', { player: ps.username, summoned: chosenName });
  engine.sync();
  return true;
}

const { heldHolbar, heldFolgtAbgang } = require('./_dream-lander-shared');   // A07-05

module.exports = {
  activeIn: ['support'],

  // Gerrymander redirect — pick `deck` so opp gets only ONE creature
  // (a search) rather than potentially several from hand. Limits
  // their volume payoff.
  cpuGerrymanderResponse(/* engine, gerryOwnerPi, promptData */) {
    return { optionId: 'deck' };
  },

  attachableHeroes: [ATTACHABLE],

  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    if (ctx.card.counters?.attachedHero) return false;
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    const hasStellan = heldHolbar(ctx._engine, ctx.cardOwner, ATTACHABLE);
    return hasStellan;
  },

  async onCreatureEffect(ctx) {
    return await ctx._engine.actionAttachHeroToCreature(
      ctx.cardOwner, ATTACHABLE, ctx.card,
      { source: CARD_NAME },
    );
  },

  onAttachHero(engine, ctx) {
    engine.increaseMaxHp(ctx.card, 200);
  },

  cpuMeta: { alwaysCommit: true },

  hooks: {
    // A07-05: der angelegte Held folgt der Kreatur in die Ablage, wenn sie ohne Schadens-Tod geht.
    onCardLeaveZone: heldFolgtAbgang,

    /**
     * Trigger: THIS Stellin took damage in the just-resolved batch and
     * survived. Stellin dying is naturally suppressed because runHooks
     * filters listeners from `cardInstances` and the death loop has
     * already untracked dead instances by the time this fires.
     *
     * The placement itself is DEFERRED to the engine's
     * `_deferredReactionSummons` queue (drained at the next effect-
     * resolution barrier). Without the deferral, an AoE source that
     * runs additional damage steps after its creature batch would hit
     * the Creatures Stellin just placed — the user-facing rule is
     * "the full AoE resolves first before Stellin summons."
     */
    afterCreatureDamageBatch: (ctx) => {
      if (!ctx.card.counters?.attachedHero) return;
      if (alreadyTriggered(ctx.card, ctx._engine.gs)) return;
      if ((ctx.card.counters?.currentHp || 0) <= 0) return;

      const entries = ctx.entries || [];
      const myInstId = ctx.card.id;
      const wasHit = entries.some(e =>
        e?.inst &&
        !e.cancelled &&
        e.inst.id === myInstId &&
        (e.amount || 0) > 0
      );
      if (!wasHit) return;

      // Reserve up front so a re-entrant batch can't slip a second
      // trigger through this one's prompt window. Refund on cancel
      // or if Stellin died before the deferred summon ran.
      markTriggered(ctx.card, ctx._engine.gs);
      const card = ctx.card;
      ctx._engine._deferredReactionSummons.push(async () => {
        if ((card.counters?.currentHp || 0) <= 0 || ctx._engine.isCreatureEffectSuppressed(card)) {   // auch: inzwischen betäubt/eingefroren (Entscheidung 156)
          refundTrigger(card);
          return;
        }
        let placed = false;
        try {
          placed = await runStellinEffect(ctx);
        } catch (err) {
          console.error('[Stellin] effect threw:', err.message);
        }
        if (!placed) refundTrigger(card);
      });
    },
  },
};
