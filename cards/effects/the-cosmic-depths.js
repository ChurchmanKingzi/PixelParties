// ═══════════════════════════════════════════
//  CARD EFFECT: "The Cosmic Depths"
//  Spell (Summoning Magic, Area)
//
//  Both players may — once per turn — shuffle a
//  card from their hand back into their deck, then
//  search their deck for a Creature whose LEVEL is
//  different from every Creature they currently
//  control. That Creature is summoned (as an
//  additional Action — no action is spent) to one
//  of the activator's Heroes, with its effects
//  NEGATED for the rest of the turn.
//
//  Per-player HOPT: the engine keys the Area gate
//  as `area-effect:The Cosmic Depths:<pi>:<instId>`, so
//  each player has their own independent once-per-
//  turn allowance.
//
//  Negation: we use the low-level `summonCreature`
//  (no hooks fired) and immediately stamp
//  `actionNegateCreature`. The runHooks filter
//  skips any card with `counters.negated` set, so
//  the summoned Creature's OWN onPlay /
//  onCardEnterZone never runs. Reactive listeners
//  on OTHER board cards still fire via the manual
//  `runHooks('onCardEnterZone', …)` pass — the
//  summon is "seen" by the board, but the summoned
//  body is silent.
//
//  Diver Helmet: eine Creature in den Support Zones eines Helm-Heroes wird
//  nicht negiert („unaffected by Areas"); wird der Helm später angelegt,
//  endet die Negation sofort (`vonArea`, Spielgestalter 22.12.2026).
//
//  Gate (`canActivateAreaEffect`): activator must
//  have a hand card to shuffle, a free Support
//  Zone among their living Heroes, AND at least
//  one deck Creature whose level isn't already
//  represented on their side.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { deckAusgangGesperrt } = require('./_pfad-shared');
const { canHeroSummon: beschwoererOk } = require('./_summon-eligibility');

/** Kann `pi` die Area gerade nicht benutzen? Mischsperren (Hatusbal, Distracting Crystal), Decksperre (Knight of Kings [B]), gesperrte (zusätzliche) Aktionen (Kent …). */
function gesperrt(engine, pi) {
  return engine.shuffleBackIntoOwnDeckBlocked(pi, { fromHandOrDiscard: true }) || deckAusgangGesperrt(engine, pi)
    || engine.areActionsBlocked(pi) || engine.zusatzaktionGesperrt(pi);
}
const { isSummonablePileCreature, hasCardType, isArtifactCreature, kreaturZonenZahl } = require('./_hooks');

const CARD_NAME = 'The Cosmic Depths';

/** Set of levels of every non-face-down Creature the player currently controls. */
function getOwnedCreatureLevels(engine, pi) {
  const cardDB = engine._getCardDB();
  const levels = new Set();
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.faceDown) continue;
    const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (isArtifactCreature(cd)) continue;   // kein Level (Als Ruling 9.10.) — taucht in der Stufen-Menge nicht auf
    if (cd.level == null) continue;         // stufe-ok: Kreatur, kein Spell — Tokens ohne Stufe (Invader Token) haben kein Level (Spielgestalter 22.12.2026)
    levels.add(engine.kreaturLevelJetzt(inst));   // aktuelles Level (Unwarranted Burst of Courage, Rocky Slime)
  }
  return levels;
}

/**
 * Can this hero NORMALLY summon this Creature into a free Support
 * Zone? "Normally" here means: alive, not frozen / stunned / bound,
 * and meets the level + spell-school requirement (heroMeetsLevelReq
 * already accounts for negation, ascension bypasses, Wisdom, etc.).
 * The Cosmic Depths is NOT a placement — it summons through the host
 * Hero's normal-summon gate, then negates the resulting Creature.
 */
function canHeroSummon(engine, pi, heroIdx, cd, physOwner = pi) {
  // Gemeinsame Prüfung: Kontrolle, handlungsfähiger Hero, Beschwörungssperren (auch Teil-Sperren wie Grinning Cat auf der Hand), Aktionssperren des Heroes, Level/Schule.
  return beschwoererOk(engine, pi, heroIdx, cd, { physOwner, alsAktion: true, quelle: 'deck' });
}

/**
 * Heroes (with a free Support slot) that could host a normal summon
 * of `cd`. Returns one {heroIdx, slotIdx} entry per FREE zone across
 * every eligible hero — the player picks any of their empty slots,
 * not just the leftmost.
 */
function getEligibleHeroesForCreature(engine, pi, cd) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): „one of their Heroes" = jeder Held,
  // den `pi` kontrolliert; `owner` = physische Seite.
  for (const { physOwner, heroIdx: hi } of engine.heroesControlledBy(pi)) {
    if (!canHeroSummon(engine, pi, hi, cd, physOwner)) continue;
    const zones = engine.gs.players[physOwner].supportZones?.[hi] || [[], [], []];
    for (let zi = 0; zi < kreaturZonenZahl(zones); zi++) {
      if ((zones[zi] || []).length === 0) {
        out.push({ owner: physOwner, heroIdx: hi, slotIdx: zi });
      }
    }
  }
  return out;
}

/**
 * Deck Creatures whose level is NOT in `ownedLevels` AND that at
 * least one of `pi`'s Heroes can normally summon. `namen`: other
 * candidates than the deck (hand cards that could be shuffled back).
 */
function getEligibleDeckCreatures(engine, pi, ownedLevels, namen = null) {
  const cardDB = engine._getCardDB();
  const ps = engine.gs.players[pi];
  const eligible = [];
  for (const cn of (namen || ps?.mainDeck || [])) {
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    if (loadCardEffect(cn)?.summonOnlyFromHand) continue;   // Ifrit
    if (ownedLevels.has(engine.kreaturStufeIn(pi, cn, 'deck'))) continue;
    // Must be summonable by at least one of the activator's living,
    // unfrozen / unstunned / unbound Heroes with the level + spell
    // school requirement satisfied. Without this gate the search
    // could pull a Creature no Hero can host, then the placement
    // would fizzle silently after the shuffle cost was paid.
    if (getEligibleHeroesForCreature(engine, pi, cd).length === 0) continue;
    // Per-card summoning condition (canSummon) — covers sacrifice
    // tributes (Dragon Pilot, DDG), uniqueness (Cute Phoenix, etc.),
    // per-turn summon caps, and any future "extra summoning condition"
    // a card might define. Without this gate Cosmic Depths could pull
    // a tribute Creature even when the player has no valid sacrifice
    // set, then silently fizzle after the shuffle was paid.
    //
    // The Cosmic Depths IS a Cosmic source, so cards that gate on
    // "summoned by a Cosmic card" (Invader from the Cosmic Depths)
    // need to see the cosmic flag at canSummon time too — otherwise
    // they're filtered out wholesale.
    if (!engine.isCreatureSummonable(cn, pi, -1, {
      _summonedByCosmic: true,
      _summonedBy: CARD_NAME,
    })) continue;
    eligible.push(cn);
  }
  return eligible;
}

/**
 * Handplätze, die `pi` zurückmischen kann, sodass er danach eine Creature suchen darf: jede mischbare Karte (ohne Skulltop-Castle-Karten und die auflösende), wenn das Deck schon eine passende
 * hat — sonst nur die Handkarten, die selbst passen (sie liegen dann im eigenen Deck und sind suchbar).
 */
function mischPlaetze(engine, pi) {
  const ps = engine.gs.players[pi];
  const plaetze = engine.shuffleBackEligibleHandSlots(pi);
  if (plaetze.length === 0) return [];
  const stufen = getOwnedCreatureLevels(engine, pi);
  if (getEligibleDeckCreatures(engine, pi, stufen).length > 0) return plaetze;
  return plaetze.filter(i => (engine._handOriginAt(ps, i) ?? pi) === pi && getEligibleDeckCreatures(engine, pi, stufen, [ps.hand[i]]).length > 0);
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'cosmic_summon' }, impactMs: 260 },

  // Mischt aus HAND bzw. ABLAGE ins eigene Deck zurueck. Von
  // Distracting Crystal gesperrt und von Hatusbal, the Leader of
  // Tusca mitgelesen. Als Ruling 16.8.: der Krystall deckt NUR
  // Hand und Ablage ab — Brett/Loeschstapel ausdruecklich nicht.
  shufflesFromHandOrDiscardIntoDeck: true,   // Herkunft: Hand
  shufflesIntoDeckIf: (gs, pi, engine, link) => !!link?.fromBoard,   // No Retreat!: der Area-Effekt mischt, das Ausspielen nicht

  activeIn: ['hand', 'area'],
  areaEffect: true,

  hooks: {
    onPlay: async (ctx) => {
      // Standard Area self-placement — mirrors Slippery Ice. Guard
      // against bubble-through fires so only the cast instance installs
      // the Area.
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },
  },

  canActivateAreaEffect(ctx) {
    const engine = ctx._engine;
    const activator = ctx._activator ?? engine.gs.activePlayer;
    if (activator == null || activator < 0) return false;
    const ps = engine.gs.players[activator];
    if (!ps) return false;
    if (!(ps.hand || []).length) return false;
    if (gesperrt(engine, activator)) return false;
    // No need to pre-check "any free slot" separately — the eligible-
    // creatures helper now requires at least one capable hero with a
    // free slot, which subsumes the bare slot check.
    return mischPlaetze(engine, activator).length > 0;
  },

  async onAreaEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const activator = ctx._activator ?? gs.activePlayer;
    if (activator == null || activator < 0) return false;
    const ps = gs.players[activator];
    if (!ps || gesperrt(engine, activator)) return false;

    // ── Step 1: pick the hand card to shuffle back ───────────────────
    const eligibleHandIndices = mischPlaetze(engine, activator);
    if (eligibleHandIndices.length === 0) return false;
    const pick = await engine.promptGeneric(activator, {
      type: 'handPick',
      title: CARD_NAME,
      description: 'Shuffle a card from your hand back into your deck.',
      eligibleIndices: eligibleHandIndices,
      maxSelect: 1,
      minSelect: 1,
      confirmLabel: '🌌 Shuffle & Search',
      cancellable: true,
    });
    if (!pick || pick.cancelled || !pick.selectedCards?.length) return false;
    const shuffledName = pick.selectedCards[0].cardName;
    // Die ANGEKLICKTE Kopie (bei gleichen Karten kann eine aufgedeckt oder gestohlen sein)
    const klick = pick.selectedCards[0].handIndex;
    const handIdx = Number.isInteger(klick) && ps.hand[klick] === shuffledName ? klick : ps.hand.indexOf(shuffledName);
    if (handIdx < 0 || !eligibleHandIndices.includes(handIdx)) return false;

    // ── Step 2: shuffle it in ────────────────────────────────────────
    const besitzer = engine.handKartenBesitzerPs(activator, shuffledName, handIdx);   // gestohlene Karte: ins Deck ihres Besitzers; VOR der Entnahme fragen — danach steht an dem Platz schon die nächste Karte
    engine.takeFromPileSync(ps, 'hand', handIdx);
    engine.insDeckZurueck(besitzer, shuffledName, { mischen: true, still: true });   // Potions ins Potion Deck (Entscheidung 262)
    engine.log('cosmic_depths_shuffle', { player: ps.username, card: shuffledName });
    if (besitzer === ps) await engine.noteShuffledBack(activator, 1, CARD_NAME);
    engine.sync();

    // ── Step 3: build the filtered deck-Creature gallery ─────────────
    // Re-read state in case onDiscard-style hooks shifted something.
    // ★ W16b (A02-deepsea-23): KEIN Ausschluss der zurückgemischten Karte. Der Text sagt „shuffle a card from their hand back into their
    // deck to search their deck for a Creature …" — die Karte liegt danach im Deck und ist suchbar, sofern ihre Stufe passt. Der frühere
    // Namensausschluss war eine Zusatzregel (nicht im Text), und `canActivateAreaEffect` prüfte ohne ihn: Aktivierung angeboten, Karte
    // gemischt, nichts beschworen.
    const ownedLevels = getOwnedCreatureLevels(engine, activator);
    const eligibleNames = getEligibleDeckCreatures(engine, activator, ownedLevels);
    if (eligibleNames.length === 0) {
      // Cost paid, no payoff — HOPT stays claimed (the area's gate had
      // at least one valid creature at click time; state may have
      // shifted mid-prompt, but we still consume the once-per-turn).
      engine.log('cosmic_depths_no_target', { player: ps.username });
      return true;
    }
    const countMap = {};
    for (const cn of eligibleNames) countMap[cn] = (countMap[cn] || 0) + 1;
    const gallery = Object.entries(countMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ name, source: 'deck', count }));

    const chosen = await engine.promptGeneric(activator, {
      type: 'cardGallery',
      cards: gallery,
      title: CARD_NAME,
      description: 'Choose a Creature with a level different from every Creature you control.',
      cancellable: false, // shuffle already paid — commit.
    });
    if (!chosen || !chosen.cardName) return true;
    const chosenName = chosen.cardName;
    const deckIdx = ps.mainDeck.indexOf(chosenName);
    if (deckIdx < 0) return true;

    // ── Step 4: pick which Hero receives the summon ──────────────────
    // Filtered to Heroes that meet the chosen Creature's level / school
    // requirement AND aren't dead / frozen / stunned / bound. The
    // creature gallery already prunes unsummonable creatures; this is
    // the matched per-hero filter — only show eligible host slots.
    const cardDB = engine._getCardDB();
    const chosenCd = cardDB[chosenName];
    const slots = chosenCd ? getEligibleHeroesForCreature(engine, activator, chosenCd) : [];
    if (slots.length === 0) {
      // State drift between gallery pick and zone-pick (host hero died
      // / got frozen) — fizzle without summoning. Cost stays paid.
      engine.log('cosmic_depths_no_host', { player: ps.username, summoned: chosenName });
      return true;
    }

    // Synthetic instance drives the zone-pick prompt through the
    // activating player (Area can be activated from either side, so we
    // can't rely on the Area owner's controller field).
    const pseudoInst = {
      id: 'the-cosmic-depths-pseudo',
      name: CARD_NAME, owner: activator, controller: activator,
      zone: 'area', heroIdx: -1, zoneSlot: -1, counters: {}, faceDown: false,
    };
    const promptCtx = engine._createContext(pseudoInst, {});

    const zones = slots.map(s => {
      const hero = gs.players[s.owner]?.heroes?.[s.heroIdx];
      return {
        owner: s.owner,   // Kontrolle statt Seite (Styx 28.9.)
        heroIdx: s.heroIdx, slotIdx: s.slotIdx,
        label: `${hero?.name || 'Hero'} — Slot ${s.slotIdx + 1}`,
      };
    });
    const heroPick = await promptCtx.promptZonePick(zones, {
      title: CARD_NAME,
      description: `Summon ${chosenName} onto which Hero?`,
      cancellable: false,
    });
    if (!heroPick) return true;
    // Kontrolle statt Seite (Styx 28.9.): physische Seite des gewaehlten Helden.
    const zielSeite = (slots.find(s => s.owner === (heroPick.owner ?? activator)
      && s.heroIdx === heroPick.heroIdx && s.slotIdx === heroPick.slotIdx) || slots[0]).owner;

    // ── Step 4.5: pay any beforeSummon cost (sacrifice tributes etc.)
    //              BEFORE the deck splice, so a cancelled / unpayable
    //              cost doesn't lose us a deck card. The canSummon gate
    //              at activation + gallery time already filters out
    //              creatures whose cost can't be paid; this only fizzles
    //              if state shifted mid-prompt or the player declines a
    //              cancellable sacrifice prompt.
    //
    // Pass cosmic-source flags so cards whose `beforeSummon` gates on
    // "summoned by a Cosmic card" (Invader) accept the placement.
    // Without these the canSummon gallery filter would let Invader in
    // but `beforeSummon` would then reject and the summon would fizzle.
    const vorher = new Set(engine.cardInstances.map(i => i.id));
    const beforeOk = await engine._runBeforeSummon(chosenName, activator, heroPick.heroIdx, {
      _summonedByCosmic: true,
      _summonedBy: CARD_NAME,
      ...engine.deckHookExtras(),
    });
    let inst = null;
    let selbstGelegt = false;   // die Karte hat sich in `beforeSummon` selbst gelegt (und ihre eigenen Hooks gefeuert)
    if (!beforeOk) {
      // Some cards (DDG, 500 Piranhas, etc.) place themselves inside
      // beforeSummon and signal it via `_placementConsumedByCard`. Pick
      // up the placed instance so we can still negate it and run the
      // shared "OTHER cards react" hook pass below. Without this branch
      // the negation never lands and reactions never fire.
      if (ps._placementConsumedByCard === chosenName) {
        delete ps._placementConsumedByCard;
        // Die NEUE Instanz (500 Piranhas liegt beim Gegner). Die Karte kommt aus dem Deck, also muss sie dort auch weg.
        inst = engine.cardInstances.filter(i => !vorher.has(i.id) && i.name === chosenName && i.zone === 'support').pop() || null;
        await engine.deckEntnahme(ps, chosenName, { source: CARD_NAME, shuffle: true });
        engine.sync();
        if (!inst) return true;   // Karte verbraucht, aber nicht gelandet
        selbstGelegt = true;
      } else {
        // Cost cancelled / unpayable — fizzle cleanly. Shuffle stays
        // paid (HOPT remains consumed); same policy as `no_target`.
        engine.log('cosmic_depths_cost_unpaid', {
          player: ps.username, summoned: chosenName,
        });
        return true;
      }
    }

    // ── Step 5: remove from deck, run cosmic summon animation, place,
    //            negate ────────────────────────────────────────────────
    if (!inst) {
      // Standard path (no self-place inside beforeSummon).
      await engine.aktionspreisSofort(zielSeite, heroPick.heroIdx, chosenName);   // Saint Nicolas: übergeben, bevor sie landet
      const _taken_stillIdx = await engine.deckEntnahme(ps,  chosenName, { source: CARD_NAME, shuffle: true });   // v820: Stapel-Schicht
      if (!_taken_stillIdx) return true; // shifted out from under us
      engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: activator });
      engine.sync();
      await engine._delay(250);

      // Black/purple portal flourish on the target zone BEFORE the
      // creature appears. Matches the Area's cosmos backdrop palette.
      engine._broadcastEvent('play_zone_animation', {
        type: 'cosmic_summon',
        owner: zielSeite,
        heroIdx: heroPick.heroIdx,
        zoneSlot: heroPick.slotIdx,
      });
      await engine._delay(600);

      // `summonCreature` places without firing hooks. We then negate the
      // instance BEFORE any hook pass, so the runHooks filter (line 996
      // of _engine.js) short-circuits the summoned creature's own onPlay
      // / onCardEnterZone while still letting OTHER board cards react to
      // the summon.
      const summonRes = engine.summonCreature(chosenName, zielSeite, heroPick.heroIdx, heroPick.slotIdx, {
        source: CARD_NAME,
        ...(zielSeite !== activator ? { controller: activator } : {}),   // Kontrolle statt Seite (Styx 28.9.)
      });
      if (!summonRes) { engine.returnToPile(ps, 'deck', chosenName); engine.sync(); return true; }   // nicht gelandet: zurück ins Deck
      inst = summonRes.inst;
    }
    if (!inst) return true;
    if (!selbstGelegt && await engine.eigenLandungNegiert(inst, activator)) {   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)
      await engine.meldeNegierteBeschwoerung(activator, heroPick.heroIdx, chosenName, zielSeite);   // die Aktion ist trotzdem ausgeführt
      return true;
    }

    await engine.actionNegateCreature(inst, CARD_NAME, {
      expiresAtTurn: gs.turn + 1,
      expiresForPlayer: engine.opponentOf(gs.activePlayer),
      selfInflicted: true,
      vonArea: true,   // Diver Helmet (und Shipwrecked) schützt davor; kommt der Helm später, endet die Negation (Spielgestalter 22.12.2026)
    });
    // Greift die Negation nicht (Diver Helmet …), wirken auch die eigenen On-Summon-Effekte der Creature.
    if (!inst.counters?.negated && !selbstGelegt) {
      await engine.runHooks('onPlay', {
        _onlyCard: inst, playedCard: inst, cardName: chosenName,
        zone: 'support', heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
        _skipReactionCheck: true,
        ...engine.deckHookExtras(),
        _summonedByCosmic: true, _summonedBy: CARD_NAME,
      });
    }

    // Fire onCardEnterZone (without `_onlyCard`) so OTHER cards can
    // react — the negated creature's own hooks are filtered out
    // automatically by the engine's negation guard.
    //
    // `...engine.deckHookExtras()` lets Cosmic Manipulation's post-summon
    // reaction trigger fire (it gates on direct-from-deck summons).
    // `_summonedByCosmic: true` + `_summonedBy` keep the summoning-
    // source identity available for Life-Searcher / Invader gates,
    // even though those creatures' on-summon triggers are silenced
    // here by the negation. Defensive — future cards may listen on
    // this flag without needing the summoned creature's hooks to fire.
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: heroPick.heroIdx,
      ...engine.deckHookExtras(),
      _summonedByCosmic: true,
      _summonedBy: CARD_NAME,
    });

    engine.log('cosmic_depths_summon', {
      player: ps.username,
      shuffled: shuffledName,
      summoned: chosenName,
      hero: gs.players[zielSeite]?.heroes?.[heroPick.heroIdx]?.name,
      heroIdx: heroPick.heroIdx,
    });
    await engine.meldeBeschwoerungAlsAktion(activator, heroPick.heroIdx, chosenName, inst, zielSeite);   // „as an additional Action"
    engine.sync();
    return true;
  },
};
