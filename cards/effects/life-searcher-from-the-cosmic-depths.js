// ═══════════════════════════════════════════
//  CARD EFFECT: "Life-Searcher from the Cosmic Depths"
//  Creature (Summoning Magic Lv3, Normal, 100 HP)
//  Cosmic Depths archetype.
//
//  ON-PLAY (only when summoned by a "Cosmic" card —
//  the summon source must include the literal
//  string "Cosmic" in its name): you may discard
//  a card to search your deck for any "Cosmic
//  Depths" card, reveal it, and add it to your
//  hand. Reads the `_summonedByCosmic` and
//  `_summonedBy` flags injected via hookExtras
//  by Arrival / The Cosmic Depths / etc.
//
//  ACTIVATED (HOPT, Main Phase, gated on ≥3
//  Change Counters across cards you control):
//  shuffle this Creature back into your deck and
//  search the deck for a "Cosmic Depths" Creature
//  EXACTLY 1 LEVEL HIGHER (Lv4) — placed silently
//  into the Support Zone Life-Searcher just left.
//  "Place" semantics: no on-summon hooks fire on
//  the upgraded creature. Lv4 is Invader from the
//  Cosmic Depths; Life-Searcher IS a Cosmic card,
//  so the Invader gate passes.
// ═══════════════════════════════════════════

const { searchBlocked } = require('./_search-shared');
const { hasCardType } = require('./_hooks');
const { deckAusgangGesperrt } = require('./_pfad-shared');

/** Kann der Effekt gerade nichts bewirken? Sie mischt sich ins Deck ihres Besitzers (Hatusbal) und holt den Nachfolger aus dem eigenen Deck (Knight of Kings [B]). */
function wegGesperrt(engine, inst, pi) {
  if (deckAusgangGesperrt(engine, pi)) return true;
  return engine.kartenBesitzerVon(inst) === pi && engine.shuffleBackIntoOwnDeckBlocked(pi);
}
const {
  COSMIC_DEPTHS_CREATURES, COSMIC_DEPTHS_ANY,
  changeCounterCardsOnSide, getChangeCounters,
  isCosmicCard, canSummonInvaderViaSource, invaderLimitAllows,
} = require('./_cosmic-shared');

const CARD_NAME = 'Life-Searcher from the Cosmic Depths';
const HOPT_PREFIX = 'life-searcher-shuffle';
const ANIM_PORTAL = 'cosmic_summon';

function totalChangeCountersOnSide(engine, pi) {
  let total = 0;
  for (const t of changeCounterCardsOnSide(engine, pi)) total += t.count;
  return total;
}

module.exports = {
  shufflesIntoDeckIf: (gs, pi, engine, link) => !!link?.fromBoard && link.cardType === 'CreatureEffect',   // No Retreat!: der aktive Effekt mischt sie selbst ins Deck
  activeIn: ['support'],
  creatureEffect: true,

  // ── ON-PLAY trigger (only via Cosmic card summons) ──
  hooks: {
    onPlay: async (ctx) => {
      // Self-only — onPlay fires for any played card; gate on this inst.
      if (ctx.playedCard?.id !== ctx.card.id) return;
      // Must be summoned BY a "Cosmic" or "Cosmos" card (Kartentext seit 22.12.2026; „Cosmos" = Argos, the Eye of the Cosmos).
      // The summoning script passes _summonedByCosmic + _summonedBy in
      // hookExtras; we read either as a fallback.
      const byCosmic = ctx._summonedByCosmic
        || (typeof ctx._summonedBy === 'string' && isCosmicCard(ctx._summonedBy));
      if (!byCosmic) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      if ((ps.hand || []).length === 0 || searchBlocked(engine, pi)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Search-target check: any Cosmic Depths card present in the deck.
      const eligible = (ps.mainDeck || []).filter(n => COSMIC_DEPTHS_ANY.has(n));
      if (eligible.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Optional ("you may") — discard cost requires a confirm.
      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Discard a card to search your deck for any "Cosmic Depths" card?`,
        showCard: CARD_NAME,
        confirmLabel: '🌌 Discard & Search',
        cancelLabel: 'No',
        cancellable: true,
        searchToHand: true, searchPile: 'deck',   // Z6 (A02-22): Angebot unter Hand-/Such-Sperre unterdruecken (wie Deepsea Witch)
      });
      if (!confirmed) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Pay the discard cost (player picks the card to discard).
      await engine.actionPromptForceDiscard(pi, 1, {
      costFor: CARD_NAME,          // ★ v1041: Kosten-Abwurf-Lernkanal
      costKind: 'tutor',
        title: `${CARD_NAME} — Discard 1`,
        source: CARD_NAME,
        selfInflicted: true,
      });

      // Re-check post-discard (the discard could have nuked the deck-
      // search target via a discard-replaces-something hook — defensive).
      const stillEligible = (ps.mainDeck || []).filter(n => COSMIC_DEPTHS_ANY.has(n));
      if (stillEligible.length === 0) {
        engine.log('life_searcher_fizzle', { player: ps.username, reason: 'no_target_post_discard' });
        return;   // (Abwurf ist schon bezahlt → der Effekt hat gewirkt; kein Stempel)
      }

      // Build deduped gallery of CD cards in deck.
      const counts = {};
      for (const n of stillEligible) counts[n] = (counts[n] || 0) + 1;
      const gallery = Object.entries(counts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'deck', count }));

      const pick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        searchToHand: true,   // v1119: Suche AUF DIE HAND
        cards: gallery,
        title: CARD_NAME,
        description: 'Choose a "Cosmic Depths" card to add to your hand.',
        cancellable: false,
      });
      if (!pick?.cardName) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      const chosen = pick.cardName;
      // Krates, the Smartass & Co.: Suche des Gegners umgebaut → Karten bereits verteilt.
      const kratesNamen = new Set(stillEligible);
      if (await engine.interceptDeckSearch(pi, chosen, {
        source: CARD_NAME, searchSpec: { label: 'Cosmic Depths card', filter: (cd, n) => kratesNamen.has(n) },
      })) {
        engine.shuffleDeck(pi);
        engine.log('life_searcher_search', { player: ps.username, card: chosen, krates: true });
        engine.sync();
        return;
      }
      // W85c (Atta, Al 29.10.): das Aufdecken ist ein Ereignis VOR dem Verschieben — löscht Atta die Karte, kommt sie nie auf die Hand.
      const _ereignis = await engine.aufdeckTutorEreignis(pi, [chosen], CARD_NAME);
      if (_ereignis.geloescht.includes(chosen)) { engine.shuffleDeck(pi); engine.log('life_searcher_search', { player: ps.username, card: chosen, deleted: true }); engine.sync(); return; }
      const _taken_idx = await engine.takeFromPile(ps, 'deck', chosen, { source: CARD_NAME, toHand: true });   // v820: Stapel-Schicht
      if (!_taken_idx) return;
      await engine.handZugang(ps, chosen, { von: 'deck', source: CARD_NAME });   // meldet auch `onCardAddedToHand`

      engine._broadcastEvent('deck_search_add', { cardName: chosen, playerIdx: pi });
      engine.log('life_searcher_search', { player: ps.username, card: chosen });

      engine.shuffleDeck(pi);
      engine.sync();

      const oi = engine.opponentOf(pi);
      if (!_ereignis.fensterGezeigt) await engine.promptGeneric(oi, {
        type: 'deckSearchReveal',
        searchToHand: true,   // v1119: Suche AUF DIE HAND
        cardName: chosen,
        searcherName: ps.username,
        title: CARD_NAME,
        cancellable: false,
      });
      // Control Monitors: 1 Karte aus dem Deck auf die Hand, bezahlt mit 1 Abwurf.
      await engine.meldeHandZugangAusStapel(pi, { source: CARD_NAME });
    },
  },

  // ── ACTIVATED EFFECT — shuffle back, place lvl+1 in same slot ──
  canActivateCreatureEffect(ctx) {
    const inst = ctx.card;
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = inst.controller ?? inst.owner;
    const ps = gs.players[pi];
    if (!ps) return false;

    // W3/W5a (Al 14.10.2026): auch eine GELIEHENE Life-Searcher (liegt auf der Gegenseite) darf — sie wird ins Deck ihres
    // BESITZERS gemischt („Karten werden immer ins Deck ihres originalen Besitzers gemischt"), die Suche läuft im Deck des
    // Kontrolleurs, der Nachfolger kommt in dieselbe Zone (Brettseite des Besitzers), kontrolliert vom Kontrolleur.

    // Gate: ≥3 Change Counters across cards we control.
    if (totalChangeCountersOnSide(engine, pi) < 3) return false;
    if (wegGesperrt(engine, inst, pi)) return false;

    // ★ W64a (Al, 23.10.2026): „… into the same Support Zone this Creature occupied" — liegt die Life-Searcher in einer geteilten Zone (Alice-Stapel),
    // wäre die Zone nach dem Zurückmischen nicht frei: sie ist für diesen Effekt kein legales Ziel (nicht aktivierbar, nichts bezahlt).
    if (!engine.zoneFreiNachKostenzahlung(engine.physicalSide(inst), inst.heroIdx, inst.zoneSlot, inst)) return false;

    // Engine HOPT (creature-effect:${id}) handles the once-per-turn
    // gate naturally. No script-level HOPT needed.

    // Need a lvl+1 (= Lv4) CD Creature in deck. Lv4 is Invader, and
    // Life-Searcher IS a Cosmic card, so the Invader gate passes.
    const cardDB = engine._getCardDB();
    const myLvl = engine.kreaturLevelJetzt(inst);
    const targetLvl = myLvl + 1;
    const upgrades = (ps.mainDeck || []).filter(n => {
      if (!COSMIC_DEPTHS_CREATURES.has(n)) return false;
      const cd = cardDB[n];
      if (!cd || engine.kreaturStufeIn(pi, n, 'deck') !== targetLvl) return false;
      // 1-Invader-Limit schon bei der Auswahl, sonst geht die Karte beim Platzieren verloren.
      return canSummonInvaderViaSource(n, CARD_NAME) && invaderLimitAllows(engine, pi, n);
    });
    if (upgrades.length === 0) return false;
    return true;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const inst = ctx.card;
    const pi = inst.controller ?? inst.owner;
    const ps = gs.players[pi];
    if (!ps) return false;

    // Siehe canActivateCreatureEffect: geliehen erlaubt (W3/W5a).
    const seite = engine.physicalSide(inst);              // Brettseite der Zone
    const besitzerIdx = engine.kartenBesitzerVon(inst);   // Deck, in das sie gemischt wird
    const sps = gs.players[seite];                        // Spielerzustand der Brettseite (Zonen-Arrays)
    if (!sps) return false;

    if (totalChangeCountersOnSide(engine, pi) < 3) return false;
    if (wegGesperrt(engine, inst, pi)) return false;
    if (!engine.zoneFreiNachKostenzahlung(seite, inst.heroIdx, inst.zoneSlot, inst)) return false;   // W64a: Alice-Stapel kein Ziel (s. canActivateCreatureEffect)

    const cardDB = engine._getCardDB();
    const myLvl = engine.kreaturLevelJetzt(inst);
    const targetLvl = myLvl + 1;
    const upgrades = (ps.mainDeck || []).filter(n => {
      if (!COSMIC_DEPTHS_CREATURES.has(n)) return false;
      const cd = cardDB[n];
      if (!cd || engine.kreaturStufeIn(pi, n, 'deck') !== targetLvl) return false;
      // 1-Invader-Limit schon bei der Auswahl, sonst geht die Karte beim Platzieren verloren.
      return canSummonInvaderViaSource(n, CARD_NAME) && invaderLimitAllows(engine, pi, n);
    });
    if (upgrades.length === 0) return false;

    const counts = {};
    for (const n of upgrades) counts[n] = (counts[n] || 0) + 1;
    const gallery = Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ name, source: 'deck', count }));

    const pick = await engine.promptGeneric(pi, {
      type: 'cardGallery',
        searchToHand: true,   // v1119: Suche AUF DIE HAND
      cards: gallery,
      title: CARD_NAME,
      description: `Shuffle ${CARD_NAME} back into your deck, then place a Lv${targetLvl} "Cosmic Depths" Creature into the same Support Zone.`,
      cancellable: true,
    });
    if (!pick?.cardName) return false;
    const chosen = pick.cardName;
    if (!upgrades.includes(chosen)) return false;

    // Snapshot Life-Searcher's position BEFORE removing from board.
    const sameHero = inst.heroIdx;
    const sameSlot = inst.zoneSlot;

    // ── Phase 1: Remove Life-Searcher from board, fire onCardLeaveZone,
    //             shuffle into deck ─────────────────────────────────
    // Homecoming: sie geht auf die Hand statt ins Deck — nichts wurde zurückgemischt, also kommt auch keine Karte an ihren Platz.
    if (await engine.sonderwegHeimgeholt(inst, { toZone: 'deck', source: { name: CARD_NAME, owner: pi }, sourceOwner: pi })) { engine.sync(); return true; }

    engine.zoneEntnehmen(sps, sameHero, sameSlot, CARD_NAME);

    // Suppress damage-number for the disappearing creature.
    engine._broadcastEvent('creature_zone_move', {
      owner: seite, heroIdx: sameHero, zoneSlot: sameSlot,
    });

    await engine.runHooks('onCardLeaveZone', {
      card: inst, leavingCard: inst,
      fromZone: 'support', toZone: 'deck',
      fromOwner: inst.owner, fromHeroIdx: sameHero, fromZoneSlot: sameSlot,
      _skipReactionCheck: true,
    });

    engine._untrackCard(inst.id);
    engine.returnToPile(gs.players[besitzerIdx] || ps, 'deck', CARD_NAME);   // W3: ins Deck des BESITZERS
    engine.shuffleDeck(besitzerIdx);

    engine.log('life_searcher_shuffle', { player: ps.username });
    engine.sync();
    await engine._delay(300);

    // ── Phase 2: Place upgrade in the same slot (may have been filled
    //             by another effect mid-resolve) ──────────────────────
    const occupied = ((sps.supportZones?.[sameHero] || [])[sameSlot] || []).length > 0;
    if (occupied) {
      engine.log('life_searcher_fizzle', { player: ps.username, reason: 'slot_occupied' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });   // v1360
      return true;
    }

    const upIdx = (ps.mainDeck || []).indexOf(chosen);
    if (upIdx < 0) {
      engine.log('life_searcher_fizzle', { player: ps.username, reason: 'no_upgrade_post_shuffle' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'no_target' });   // v1360
      return true;
    }
    if (!(await engine.deckEntnahme(ps,  upIdx, { source: CARD_NAME }))) {   // v820: Stapel-Schicht
      engine.log('life_searcher_fizzle', { player: ps.username, reason: 'deck_locked' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'deck_locked' });   // v1360
      return true;
    }

    engine._broadcastEvent('deck_search_add', { cardName: chosen, playerIdx: pi });
    engine._broadcastEvent('play_zone_animation', {
      type: ANIM_PORTAL, owner: seite, heroIdx: sameHero, zoneSlot: sameSlot,
    });
    await engine._delay(500);

    // REAL SUMMON — "place" in card text means "summon regardless of
    // level" AND "any Hero's Support Zone (alive/dead/Frozen/Stunned/
    // negated/Bound)". `isPlacement: true` declares this so the engine
    // bypasses the normal-summoning incapacitation gates. Life-Searcher
    // IS a Cosmic card by name, so the cosmic flag is set both for
    // Invader's by-Cosmic gate (the Lv4 upgrade pool includes Invader)
    // and for Cosmic Manipulation's deck-summon reaction window.
    const gelegt = await engine.summonCreatureWithHooks(chosen, seite, sameHero, sameSlot, {
      source: CARD_NAME,
      isPlacement: true, festeZone: true,
      ...(seite !== pi ? { controller: pi } : {}),   // geliehen: Nachfolger seitenfremd auf der Brettseite des Besitzers, kontrolliert vom Kontrolleur
      hookExtras: {
        _summonedBy: CARD_NAME,
        _summonedByCosmic: true,
        ...engine.deckHookExtras(),
      },
    });
    if (!gelegt) {   // die Zone wurde inzwischen gefüllt: nichts wird platziert, die Karte geht zurück ins Deck
      engine.returnToPile(ps, 'deck', chosen);
      engine.log('life_searcher_fizzle', { player: ps.username, reason: 'zone_taken' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return true;
    }

    engine.log('life_searcher_upgrade', {
      player: ps.username, upgrade: chosen, slot: sameSlot,
    });
    engine.sync();
    return true;
  },
};
