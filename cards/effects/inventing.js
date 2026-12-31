// ═══════════════════════════════════════════
//  CARD EFFECT: "Inventing"
//  Ability — Free activation once per turn.
//
//  Lv1: Discard 1 card → draw 1 card.
//  Lv2: Discard up to 2 cards → draw that many.
//  Lv3: Discard 1 card → search deck for a card
//       with a DIFFERENT name, reveal it and add
//       it to hand. You cannot play cards with
//       that name for the rest of the turn.
//       Reuses _creationLockedNames (same rule
//       as Alchemic Journal / Divine Gift).
// ═══════════════════════════════════════════

// v876: Namensvergleiche ueber den BASISNAMEN (siehe CARD_API).
const { baseCardName, sameCardName } = require('./_hooks');
const { searchBlocked } = require('./_search-shared');

const CARD_NAME = 'Inventing';

module.exports = {
  activeIn: ['ability'],
  freeActivation: true,
  // Unter Hand-/Zieh-Lock nur auf den ZIEH-Stufen sperren: Lv1 und Lv2
  // werfen ab und ziehen nach (unter Lock reiner Verlust), Lv3 SUCHT
  // dagegen im Deck — Suchen funktionieren weiterhin (siehe die
  // Client-Meldung "searches still work"). Deshalb die Funktionsform.
  cpuSkipActivationWhenDrawLocked: (level) => (level || 1) < 3,

  canFreeActivate(ctx, level) {
    const ps = ctx.players[ctx.cardOwner];
    const engine = ctx._engine, pi = ctx.cardOwner;
    if ((ps?.hand || []).length === 0 && (level === 2 || !engine.discardCostWaived(pi))) return false;   // Stufe 2 zieht so viele, wie abgeworfen wurden: ohne Handkarte wären es 0
    // Lv3 also needs at least 1 eligible card in deck
    if (level >= 3) {
      if (searchBlocked(engine, pi) || require('./_pfad-shared').deckAusgangGesperrt(engine, pi)) return false;   // Such-Template ②: unter der Deck-Such-Sperre nicht anbieten (der Abwurf waere umsonst)
      // W16f (M01-09): es muss eine Handkarte H (die abgeworfen wird) und eine Deckkarte D mit anderem Namen geben (D != H) -
      // vorher verlangte der Test eine Deckkarte, deren Name auf KEINER Handkarte steht (`|| cn !== cn` war immer falsch).
      const handNames = [...new Set(ps.hand)];
      return (ps.mainDeck || []).some(cn => handNames.length === 0 || handNames.some(h => !sameCardName(h, cn))); // any different-named card
    }
    return true;
  },

  async onFreeActivate(ctx, level) {
    const engine  = ctx._engine;
    const gs      = engine.gs;
    const pi      = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps      = gs.players[pi];
    if (!ps) return false;
    const leer = (ps.hand || []).length === 0;   // nichts zum Abwerfen: nur Boris macht den Weg frei
    if (leer && (level === 2 || !engine.discardCostWaived(pi))) return false;

    // ── Lv1 / Lv2: discard N → draw N ───────────────────────────────────

    if (level <= 2) {
      const maxDiscard = level >= 2 ? 2 : 1;
      // Wrap the entire discard loop in a single forced-discard batch
      // so Lv2's two discards count as ONE multi-card event for
      // listeners (Cute Bunny etc.). `actionDiscardHandCard` was
      // taught to participate in `_batchDiscardCount` when inside a
      // `withDiscardBatch` wrapper; the wrapper fires
      // `onForcedDiscardBatchEnd` once with the aggregate count.
      const borisGate = engine.borisStapel(pi, { source: CARD_NAME, skipVoidsEffect: maxDiscard > 1 });
      let borisVerzichtet = false;
      const count = await engine.withDiscardBatch(pi, { source: CARD_NAME }, async () => {
        let n = 0;
        for (let i = 0; i < maxDiscard; i++) {
          if ((ps.hand || []).length === 0 && !leer) break;
          const result = leer ? { cardName: '', handIndex: -1 } : await engine.promptGeneric(pi, {
            type:        'forceDiscardCancellable',
            costFor:     CARD_NAME,   // ★ v1041: Kosten-Abwurf-Lernkanal
            costKind:    'draw',
            title:       `${CARD_NAME} Lv${level}`,
            description: i === 0
              ? `Click a card to discard it and draw 1 card.${maxDiscard > 1 ? ' You may discard a second card.' : ''}`
              : 'Click a second card to discard it and draw 1 more, or cancel.',
            cancellable: true,
          });
          if (!result || result.cancelled) break;
          const { cardName, handIndex } = result;
          if (cardName === undefined || handIndex === undefined) break;
          // v1324: Boris darf auch Abwurf-KOSTEN ignorieren. ★ W74c: EINE Frage für den ganzen Stapel (`borisStapel`, vorher je Karte), und die
          // Lv2-Zahl „draw THAT MANY" hängt an den tatsächlich abgeworfenen Karten: Verzicht → 0 (vorher zog der Verzicht-Abwurf trotzdem mit;
          // Lv1 „discard a card to draw a card" hat feste Kosten — Boris macht sie gratis, der Zug bleibt).
          if (await borisGate(1)) {
            borisVerzichtet = true;
            if (maxDiscard === 1) n++;
            break;
          }
          if (leer) break;
          const ok = await engine.actionDiscardHandCard(pi, cardName, handIndex, {
            source: CARD_NAME,
          });
          if (!ok) break;
          n++;
        }
        return n;
      });

      if (count === 0) return borisVerzichtet;   // W74c: bei Boris-Verzicht (Lv2) ist die Fähigkeit aktiviert — mit 0 Karten

      engine.log('inventing_discard_draw', { player: ps.username, level, count });
      engine.sync();
      await engine._delay(350); // Let discard state settle before draws start
      await engine.actionDrawCards(pi, count);
      engine.sync();
      return true;
    }

    // ── Lv3: discard 1 → search for a different-named card ──────────────

    if (searchBlocked(engine, pi)) return false;   // Such-Template ②: Kosten erst, wenn die Suche moeglich ist

    // Pick 1 card to discard (cancellable)
    const discardResult = leer ? { cardName: '', handIndex: -1 } : await engine.promptGeneric(pi, {
      type:        'forceDiscardCancellable',
      title:       `${CARD_NAME} Lv3`,
      description: 'Discard 1 card to search your deck for a card with a different name.',
      cancellable: true,
    });

    if (!discardResult || discardResult.cancelled) return false;

    const { cardName: discardName, handIndex } = discardResult;
    if (discardName === undefined || handIndex === undefined) return false;
    // v1394: Abwurf über die zentrale Funktion (Flug, Log, onDiscard,
    // Instanz, Stapel-Besitzer) statt Splice + Hand-Hook.
    // ★ W74c: Lv3 hatte kein Boris-Fenster. Boris macht die festen Kosten gratis — die Suche läuft weiter (die Karte bleibt auf der Hand).
    if (!(await engine.borisVerzicht(pi, 1, { source: CARD_NAME }))
        && (leer || !(await engine.actionDiscardHandCard(pi, discardName, handIndex, { source: 'Inventing', _noGlow: true })))) return false;

    // Build gallery: deck cards whose name differs from the discarded card
    const cardDB = engine._getCardDB();
    const seen   = new Set();
    const gallery = [];
    for (const cn of (ps.mainDeck || [])) {
      if (seen.has(cn) || sameCardName(cn, discardName)) continue;
      seen.add(cn);
      const cd = cardDB[cn];
      if (!cd) continue;
      gallery.push({ name: cn, source: 'deck' });
    }
    gallery.sort((a, b) => a.name.localeCompare(b.name));

    if (gallery.length === 0) {
      // Nothing eligible — discard already happened, effect fizzles
      engine.log('inventing_lv3_fizzle', { player: ps.username, discarded: discardName });
      return true;
    }

    const picked = await engine.promptGeneric(pi, {
      type:          'cardGallery',
      cards:         gallery,
      title:         `${CARD_NAME} Lv3`,
      description:   leer ? 'Choose a card to add to your hand.' : `Choose a card with a different name than "${discardName}" to add to your hand.`,
      confirmLabel:  '⚙️ Take it!',
      confirmClass:  'btn-success',
      cancellable:   false, // Discard already paid
    });

    if (!picked || !picked.cardName) return true;

    const foundName = picked.cardName;

    // Move from deck to hand + reveal
    const out = {};
    const _gesucht = await engine.searchDeckForNamedCard(pi, foundName, CARD_NAME, { out });
    // Control Monitors: 1 Karte aus dem Deck auf die Hand, bezahlt mit 1 Abwurf.
    if (_gesucht) await engine.meldeHandZugangAusStapel(pi, { source: CARD_NAME });

    // Lock that card name for the rest of the turn (reuses creation lock system)
    if (!ps._creationLockedNames) ps._creationLockedNames = new Set();
    for (const n of [foundName, out.erhalten]) if (n) ps._creationLockedNames.add(baseCardName(n));   // v876; Krates: auch die Karte, die stattdessen kam (wie Alchemic Journal)

    engine.log('inventing_lv3', {
      player: ps.username, discarded: discardName, found: foundName,
    });
    engine.sync();
    return true;
  },
};
