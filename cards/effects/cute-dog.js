// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Dog"
//  Creature (Summoning Magic Lv 1, 20 HP — Cute archetype)
//
//  Two effects:
//
//  1. DISCARD-SUMMON — when this card is
//     discarded from your hand, you MAY
//     immediately summon it as an additional
//     Action. Hard cap: 1 Cute-Dog summon per
//     turn via this effect.
//
//  2. HOPT TUTOR (creature effect, while in
//     support) — discard up to 2 cards from
//     hand to search your deck for that many
//     Lv 3+ Spells OR Creatures WITH DIFFERENT
//     NAMES, reveal them, and add them to your
//     hand.
//
//  Wiring notes:
//    • The discard-summon listener is gated by
//      `ctx.card.zone === 'discard'` so only the
//      just-discarded copy prompts — copies in
//      support don't double-fire. Per-turn cap
//      is taken only once the summon is actually going to happen (W5b-B12: a declined offer never spends it; "may"
//      semantics). Visual flow (Als Ruling): the Dog
//      first lands VISIBLY in the discard pile
//      (sync + settle before the prompt), then
//      flies discard → chosen Support Zone via
//      `play_pile_transfer` (Idej pattern)
//      before the summon resolves.
//    • Tutor flow is click-to-discard direct on
//      the hand UI (matches Cute Hydra's pattern).
//      First iteration is mandatory; if a 2nd
//      discard would be useful (hand has another
//      card AND deck still has a tutor target), a
//      "Done" button appears so the player can
//      stop at 1 discard. After 2 discards the
//      loop ends. The deck-search gallery is
//      shown only AFTER the discard count is
//      finalized — total count = `discarded`.
//    • Multi-search uses cardGalleryMulti with
//      `selectCount: N` and `minSelect: N` so
//      the player MUST pick N distinct names
//      (cost is already paid).
// ═══════════════════════════════════════════

const { isPileCreature, hasCardType, baseCardName, jeNameEinmal } = require('./_hooks');
const { heroAgiert, heroActionLocked } = require('./_summon-eligibility');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { searchBlocked } = require('./_search-shared');

const CARD_NAME      = 'Cute Dog';
const MIN_TUTOR_LEVEL = 3;
const MAX_DISCARD_FOR_TUTOR = 2;

// ─── HELPERS ─────────────────────────────

/**
 * The tutor pool is "Lv 3+ Spell OR Creature". Tokens (subtype 'Token'
 * cards that ALSO list Creature in cardType) are excluded — they can't
 * meaningfully sit in a deck. Hand-only / non-deck cards are filtered
 * by the caller via the deck walk.
 */
function isTutorEligible(cd, engine, pi) {
  if (!cd) return false;
  // 16.12.: bei Spells zählt die wirksame Stufe im Deck (Castle of the Light Brigade & Co.), nicht die gedruckte.
  const stufe = (engine && pi >= 0) ? engine.spellStufeUeberall(cd, pi, 'deck') : (cd.level || 0);   // stufe-ok: Rückfall ohne Engine / Galerieeintrag
  if (stufe < MIN_TUTOR_LEVEL) return false;
  if (hasCardType(cd, 'Token')) return false;
  return hasCardType(cd, 'Spell') || isPileCreature(cd);
}

function distinctTutorNames(engine, ps) {
  const cardDB = engine._getCardDB();
  const names = new Set();
  const pi = engine.gs.players.indexOf(ps);
  for (const cn of (ps.mainDeck || [])) {
    if (!isTutorEligible(cardDB[cn], engine, pi)) continue;
    names.add(baseCardName(cn));   // v876
  }
  return names;
}

function buildTutorGallery(engine, ps) {
  const cardDB = engine._getCardDB();
  const counts = {};
  const pi = engine.gs.players.indexOf(ps);
  for (const cn of (ps.mainDeck || [])) {
    if (!isTutorEligible(cardDB[cn], engine, pi)) continue;
    counts[cn] = (counts[cn] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => {
      const cd = cardDB[name];
      // Two-key sort below pivots on cardType (Spells first, then
      // Creatures) so the gallery groups visually by type even though
      // they share the same level tier.
      return { name, source: 'deck', count, level: cd ? engine.spellStufeUeberall(cd, pi, 'deck') : 0, cardType: cd?.cardType || '' };
    })
    .sort((a, b) =>
      a.level - b.level   // stufe-ok: Rückfall ohne Engine / Galerieeintrag
      || a.cardType.localeCompare(b.cardType)
      || a.name.localeCompare(b.name)
    );
}

/**
 * List heroes that can host a fresh Cute Dog summon RIGHT NOW —
 * alive, not Frozen/Stunned, has a free Support slot, meets the
 * Lv1 Summoning Magic requirement (or the Cute-Princess-Mary
 * level bypass). Mirrors `heroCanHostDruidTutor` in
 * `elven-druid.js`.
 */
function getHostHeroes(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  if (engine.getSummonBlockedFor(pi, CARD_NAME)) return [];   // auch Teil-Sperren (Greatmaw Remora, Grinning Cat auf der Hand)
  const cardDB = engine._getCardDB();
  const cd = cardDB[CARD_NAME];
  if (!cd) return [];
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // — auch uebernommene der Gegenspalte. Eintrag: { owner, heroIdx }.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!heroAgiert(h)) continue;   // gefallen, Frozen, Stunned, Bound, Webbed … (wie Cute Bunny)
    if (h.statuses?.berserked || heroActionLocked(engine, pi, hi, physOwner)) continue;   // „as an additional Action": Aktionssperre, Duigno, Mission of the Light Brigade ohne Ladung
    // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte): freie Zone ODER — mit Alice-Teilung — die Zone eines gleichnamigen Cute Dog.
    if (!engine.hatBeschwoerZone(pi, CARD_NAME, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) continue;
    if (!engine.heroMeetsLevelReq(physOwner, hi, cd)) continue;
    out.push({ owner: physOwner, heroIdx: hi });
  }
  return out;
}

// ─── CARD MODULE ─────────────────────────

module.exports = {
  // 'support' → live HOPT tutor.  'discard' → just-discarded copy
  // listens for its own onDiscard event and fires the summon prompt.
  activeIn: ['support', 'discard'],

  // ── 2. HOPT TUTOR ──────────────────────────────────────────────

  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    if ((ps.hand || []).length === 0) return false;
    // „add … from your deck to your hand": unter Hand-, Such- oder Deck-Sperre wäre der Abwurf umsonst.
    if (engine.handZugangGesperrt(ctx.cardOwner) || searchBlocked(engine, ctx.cardOwner)) return false;
    if (!engine.pileOutAllowed(ctx.cardOwner, 'deck', { sourceOwner: ctx.cardOwner, source: CARD_NAME })) return false;
    return distinctTutorNames(engine, ps).size > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi     = ctx.cardOwner;
    const ps     = engine.gs.players[pi];
    if (!ps) return false;

    const distinctInitial = distinctTutorNames(engine, ps);
    if (distinctInitial.size === 0) return false;

    const handSize = (ps.hand || []).length;
    const maxN = Math.min(MAX_DISCARD_FOR_TUTOR, distinctInitial.size, handSize);
    if (maxN < 1) return false;

    // ── Step 1: click-to-discard loop ──
    // First iteration is mandatory (the player committed to the
    // effect by activating Cute Dog). Subsequent iterations show the
    // standard cancellable prompt with a "Done" label so the player
    // can stop at 1 discard. Loop bounds itself to maxN — already
    // factoring in distinct deck names + hand size — so "Done" never
    // appears when a 2nd discard wouldn't actually help.
    let discarded = 0;
    const borisGate = engine.borisStapel(pi, { source: CARD_NAME, skipVoidsEffect: true });   // ★ W74c
    let borisVerzichtet = false;
    // W16c (A04-16): die Klick-Abwuerfe sind EIN Batch, damit Cute Bunny ("2 or more ... through an effect") reagiert.
    await engine.withDiscardBatch(pi, { source: CARD_NAME }, async () => {
    while (discarded < maxN && (ps.hand || []).length > 0) {
      // Re-check distinct names after the first discard — an onDiscard
      // hook from the just-discarded card could in theory mill / move
      // deck cards. If the deck no longer has any tutor target, no
      // point asking for another discard.
      if (discarded > 0 && distinctTutorNames(engine, ps).size === 0) break;

      const isMandatory = discarded === 0;
      const result = await engine.promptGeneric(pi, {
        type: isMandatory ? 'forceDiscard' : 'forceDiscardCancellable',
        title: CARD_NAME,
        description: isMandatory
          ? `Discard a card to search your deck for a Lv${MIN_TUTOR_LEVEL}+ Spell or Creature. (You may discard a 2nd to search a 2nd with a different name.)`
          : `Click another hand card to add a 2nd Lv${MIN_TUTOR_LEVEL}+ Spell or Creature with a different name, or click "Done" to stop.`,
        instruction: 'Click a card in your hand to discard it.',
        cancellable: !isMandatory,
        cancelLabel: 'Done',
      });

      if (result?.cancelled) break;
      if (!result || result.cardName == null) break;
      // ★ W74c: Boris darf den Abwurf ignorieren — einmal gefragt (vor dem ersten Abwurf), die Antwort gilt für den ganzen Stapel. Die Wirkung hängt an der
      // ANZAHL der abgeworfenen Karten ("that many", "the same number"): bei Verzicht 0, der Effekt endet ohne Wirkung.
      if (await borisGate(maxN)) { borisVerzichtet = true; break; }

      // Commit via the engine helper — see actionDiscardHandCard for
      // the load-bearing inst.zone update that lets discard-summon
      // listeners (Cute Familiar etc.) actually fire.
      const ok = await engine.actionDiscardHandCard(
        pi, result.cardName, result.handIndex,
        { source: CARD_NAME }
      );
      if (!ok) break;
      discarded++;
      engine.sync();
    }
    });   // end withDiscardBatch

    if (discarded === 0) return borisVerzichtet; // mandatory first iteration didn't resolve (W74c: bei Boris-Verzicht ist der Effekt aktiviert — mit 0 Karten)

    // ── Step 2: build & show the gallery (cost is paid; commit) ──
    // Re-read state — onDiscard hooks may have shifted the deck.
    const gallery = buildTutorGallery(engine, ps);
    if (gallery.length === 0) return true; // Cost paid, no payoff. HOPT burned.
    const tutorCount = Math.min(discarded, distinctTutorNames(engine, ps).size);

    const picked = await engine.promptGeneric(pi, {
      type: 'cardGalleryMulti',
        searchToHand: true,   // v1119: Suche AUF DIE HAND
      costFor: 'Cute Dog',   // ★ v1041: Kosten-Abwurf-Lernkanal
      costKind: 'tutor',
      cards: gallery,
      title: CARD_NAME,
      description: tutorCount === 1
        ? 'Choose a Lv3+ Spell or Creature to add to your hand.'
        : `Choose ${tutorCount} Lv3+ Spells or Creatures with different names to add to your hand.`,
      selectCount: tutorCount,
      minSelect: tutorCount, distinctNames: true,
      cancellable: false,
    });
    if (!picked || !Array.isArray(picked.selectedCards) || picked.selectedCards.length === 0) return true;
    const gewaehlt = jeNameEinmal(picked.selectedCards);   // Queen of Kings [B] und [W] sind EIN Name

    // ── Step 3: add the tutored cards ONE AT A TIME ──
    // `actionAddCardFromDeckToHand` is the canonical "search-and-add"
    // helper (Magnetic Glove's pattern): it broadcasts the deck-search
    // flight animation, pauses, then fires the standard
    // `deckSearchReveal` confirmation modal to the opponent before
    // returning. `await`ing each call serialises the flow — card 1
    // flies in + reveals + opponent confirms, THEN card 2 flies in +
    // reveals — so it reads the same way Wheels' staggered draws do.
    // W85c (Atta, Al 29.10.): die gewählten Karten sind EIN Aufdeck-Ereignis VOR dem Verschieben; eine von Atta gelöschte Karte kommt nie auf die Hand.
    const _ereignis = await engine.aufdeckTutorEreignis(pi, gewaehlt, CARD_NAME);
    const tutored = [];
    for (const name of gewaehlt) {
      if (_ereignis.geloescht.includes(name)) continue;
      const ok = await engine.actionAddCardFromDeckToHand(pi, name, {
        source: CARD_NAME,
        _noKrates: true,   // Mehrfach-Tutor: Krates greift nur bei Ein-Karten-Suchen
        reveal: !_ereignis.fensterGezeigt,
      });
      if (ok) tutored.push(name);
    }
    if (tutored.length === 0) return true;
    engine.shuffleDeck(pi, 'main');

    engine.log('cute_dog_tutor', {
      player: ps.username,
      discarded,
      tutored,
    });
    engine.sync();
    // Control Monitors: N Karten aus dem Deck auf die Hand, bezahlt mit N abgeworfenen Handkarten (ein Fenster fuer den ganzen Effekt).
    await engine.meldeHandZugangAusStapel(pi, { source: CARD_NAME });
    return true;
  },

  // ── 1. DISCARD-SUMMON ──────────────────────────────────────────

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // onDiscard-Confirm: bei EIGENEN Discard-Kosten plan-gedeckt (2/2 gemessen), bei GEGNER-Discard (Handdisruption) aber plan-los → declined. Gratis-Summon, Confirm immer richtig.
  // Titel-Dispatch scopet den Intercept auf eigene Prompts; andere
  // Prompt-Typen (Auswahl-Galerien etc.) fallen unberührt durch.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    onDiscard: async (ctx) => {
      // Only fire on the just-discarded copy itself — copies in
      // support shouldn't re-prompt for someone else's discard.
      if (!ctx._fromHand) return;
      if (ctx.discardedCardName !== CARD_NAME) return;
      if (ctx.card?.zone !== 'discard') return;
      if (ctx.discardedInstId != null && ctx.discardedInstId !== ctx.card.id) return;   // nur die soeben abgeworfene Kopie

      const engine = ctx._engine;
      const pi     = ctx.playerIdx;   // „when YOU discard it": wer abwirft, beschwört — eine gestohlene Karte liegt dabei in der Ablage ihres Besitzers (wie Mean Cute Cat)
      const pileOwner = engine.kartenBesitzerVon(ctx.card);
      const ps     = engine.gs.players[pi];
      if (!ps) return;

      // Per-turn cap: 1 Cute-Dog summon via this effect per turn.
      // Stamp on prompt-SHOW (declining still spends the offer; the
      // engine fires onDiscard once per discarded copy, so multiple
      // listeners in 'discard' would otherwise re-prompt).
      const turn = engine.gs.turn || 0;
      if (ps._cuteDogDiscardSummonTurn !== turn) {
        ps._cuteDogDiscardSummonTurn = turn;
        ps._cuteDogDiscardSummonUsed = false;
      }
      if (ps._cuteDogDiscardSummonUsed) return;

      if (ablageAusgangGesperrt(engine, pileOwner)) return;   // er käme nicht aus der Ablage heraus (Staff of the Teleporter, The Eye of Ren, Knight of Kings [B])
      // Need a hero that can host the summon.
      const hosts = getHostHeroes(engine, pi);
      if (hosts.length === 0) return;

      // Als Ruling: der Hund soll ERST sichtbar wie jede andere
      // abgeworfene Karte in den Discard wandern und DANN von dort
      // in seine Support Zone fliegen. Der Pile-Push ist an diesem
      // Punkt bereits passiert (die Discard-Aktionen pushen VOR dem
      // Hook-Feuern) — aber ohne Sync hier sieht der Client bei
      // schnellen Pfaden (CPU-Auto-Confirm via cpuResponse: kein
      // Prompt, kein Zwischensync) nur EINEN End-Diff "Hand −1,
      // Board +1" und animiert den Discard nie. Der Sync committet
      // den Zwischenstand (Hund liegt im Discard), der Client-Diff-
      // Detector fliegt ihn regulär Hand → Discard, und der Delay
      // lässt den Flug (~700 ms) landen, bevor Prompt/Summon
      // weitermachen. Pfade, die ihren Flug selbst broadcasten
      // (actionDiscardCardsAnimated), bekommen nur den Extra-Beat.
      // Sim-sicher: sync ist billig, _delay no-opt im Fast Mode.
      engine.sync();
      await engine._delay(750);

      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Immediately summon ${CARD_NAME} as an additional Action?`,
        confirmLabel: '🐶 Summon!',
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true, // True "you may" — opt-in summon.
      });
      // W5b-B12 (Al, Welle 5): „abgelehnte Angebote verbrauchen NIE eine Once-per-Turn-Aktivierung" – gezählt wird
      // nach Wortlaut das Beschwören; der Stempel sitzt erst vor der tatsächlichen Beschwörung (unten).
      if (!confirmed) return;

      // ── Pick destination zone ──
      let zones = [];
      for (const { owner, heroIdx: hi } of hosts) {   // Kontrolle statt Seite (Styx 28.9.)
        const hps = engine.gs.players[owner];
        // W63a: freie Zonen UND (Alice-Teilung) die Zone eines gleichnamigen Cute Dog — `engine.beschwoerZonenFuer`
        for (const zz of engine.beschwoerZonenFuer(pi, CARD_NAME, { seite: owner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) {
          zones.push({ owner, heroIdx: hi, slotIdx: zz.slotIdx, label: `${hps.heroes[hi].name} — Support ${zz.slotIdx + 1}${zz.shared ? ` (×${zz.stackDepth})` : ''}`, ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}) });
        }
      }
      zones = require('./_alice-shared').geteiltZuerst(zones);   // W63a (Al): erst die geteilte Zone, DANN die erste leere
      if (zones.length === 0) return;

      let chosen;
      if (zones.length === 1) {
        chosen = zones[0];
      } else {
        const picked = await engine.promptGeneric(pi, {
          type: 'zonePick',
          zones,
          title: CARD_NAME,
          description: `Choose a Support Zone to summon ${CARD_NAME} into.`,
          cancellable: true,
        });
        if (!picked || picked.cancelled) return;
        // Antwort ohne `owner` = eigene Seite (Kontrolle statt Seite, Styx 28.9.).
        chosen = zones.find(z => z.owner === (picked.owner ?? pi) && z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx)
          || zones.find(z => z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx) || zones[0];
      }

      // ── v1389: Ablage → Feld über die EINE Stelle ──
      // (`engine.summonFromDiscard`: Sperre, Signal, Flug mit 650 ms
      // Landezeit wie zuvor, Rückgabe bei Fehlschlag.)
      const oldInst = ctx.card;
      ps._cuteDogDiscardSummonUsed = true;   // W5b-B12: vor der Beschwörung (Nachfolge-Listener derselben Charge), bei Fehlschlag zurück
      const res = await engine.summonFromDiscard(pi, pileOwner, CARD_NAME, chosen.heroIdx, chosen.slotIdx, {
        source: CARD_NAME, flug: 650,
        summonOpts: { alsZusatzaktion: true },   // "as an additional Action" ist eine Aktion (A04-cute-24)
        ...(chosen.owner !== pi ? { heldSeite: chosen.owner } : {}),   // Kontrolle statt Seite (Styx 28.9.)
      });
      // Den Listener-Klon in der Ablage abräumen (sonst verwaist er).
      if (oldInst && oldInst.zone === 'discard') engine._untrackCard(oldInst.id);
      if (!res) { ps._cuteDogDiscardSummonUsed = false; return; }

      engine.log('cute_dog_discard_summon', {
        player: ps.username,
        heroIdx: chosen.heroIdx,
        zoneSlot: chosen.slotIdx,
      });
      engine.sync();
    },
  },

  cpuMeta: {
    /** Der Abwurf beschwört ihn gratis: einmal je Zug, mit einem tauglichen Helden. Liegt schon einer in der Ablage, ist das Angebot ggf. schon unterwegs. */
    abwurfGewollt: (engine, pi) => {
      const ps = engine.gs.players[pi];
      return !(ps._cuteDogDiscardSummonTurn === engine.gs.turn && ps._cuteDogDiscardSummonUsed)
        && !(ps.discardPile || []).includes(CARD_NAME) && !ablageAusgangGesperrt(engine, pi) && getHostHeroes(engine, pi).length > 0;
    },
  },
};
