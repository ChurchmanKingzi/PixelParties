// COST-DISCARD-CHANNEL: n/a — Abwurf ist Teil des Beschwoerungswegs, keine Wahl (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Soul Shard Ren" (Name)
//  Creature (Summoning Magic Lv1, Normal, 50 HP)
//  Archetype: Soul Shards.
//
//  PASSIVE: This Creature's effects don't get
//    negated when it's summoned by the effect
//    of Necromancy.
//
//  ON SUMMON FROM DISCARD: you MAY search your
//    deck for any card, reveal it, and add it
//    to your hand OR send it to your discard
//    pile.
//
//  HARD 1/TURN by name.
// ═══════════════════════════════════════════

const {
  canSummonSoulShard, markSoulShardSummoned, soulShardLimit,
  SOUL_SHARD_PILE_FUEL,
  soulShardEffectActivates_FromDiscard,
  markSoulShardEffectFired,
} = require('./_soul-shards-shared');

const { waehlePfad } = require('./_pfad-shared');

const CARD_NAME = 'Soul Shard Ren';

module.exports = {
  activeIn: ['support'],
  bypassNecromancyNegation: true,
  canSummon: canSummonSoulShard,
  ...soulShardLimit(CARD_NAME),   // 1 je Zug ab dem Eintritt
  cpuMeta: { pileFuel: SOUL_SHARD_PILE_FUEL },
  // Sandy Blob gate — effect only runs when summoned from discard.
  summonEffectActivates: soulShardEffectActivates_FromDiscard,

  /**
   * CPU prompt response for Ren's two prompts:
   *   1. cardGallery (deck) — pick the candidate whose move from
   *      deck → (best of {hand, discard}) yields the highest eval.
   *      For Soul-Shard-armed boards this naturally picks a Soul
   *      Shard since pileFuel rewards Shards-in-discard so heavily
   *      that "send Shard to discard" is the highest-scoring path.
   *   2. optionPicker (hand vs discard) — score each path via
   *      eval delta, pick higher. Hand path = card moves to hand;
   *      discard path = card moves to discard. With pileFuel the
   *      discard path wins for Shards; for non-Shards the hand path
   *      typically wins (hand-card value > discard-pile value).
   *
   * Both branches snapshot, mutate, score, restore — no permanent
   * state changes. Skipped during MCTS rollouts (re-entry guard).
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (engine._inMctsSim) return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    const evalState = engine._cpuEvaluateState;
    if (typeof evalState !== 'function') return undefined;
    const pi = engine._cpuPlayerIdx;
    const ps = engine.gs.players?.[pi];
    if (!ps) return undefined;

    // Gallery: card-from-deck. For each candidate, project the BEST
    // destination (hand vs discard) and score; pick best overall.
    if (promptData.type === 'cardGallery') {
      const cards = promptData.cards || [];
      if (!cards.length) return undefined;
      let best = null;
      let bestScore = -Infinity;
      for (const c of cards) {
        const name = c.name;
        const _taken_idx = engine.takeFromPileSync(ps, 'deck', name, { source: CARD_NAME });   // v820: Stapel-Schicht
        if (!_taken_idx) continue;
        const idx = _taken_idx.idx;
        // Project send-to-discard
        ps.discardPile.push(name);   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
        let scoreDiscard = -Infinity;
        try { scoreDiscard = evalState(pi); } catch {}
        ps.discardPile.pop();   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
        // Project add-to-hand
        ps.hand.push(name);   // Was-wäre-wenn (sofort per pop() zurückgesetzt) — bewusst roh, keine Engine-Logik   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
        let scoreHand = -Infinity;
        try { scoreHand = evalState(pi); } catch {}
        ps.hand.pop();   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
        // Restore deck position
        engine.returnToPile(ps, 'deck', name, idx);   // v820: Stapel-Schicht
        const score = Math.max(scoreDiscard, scoreHand);
        if (score > bestScore) { bestScore = score; best = c; }
      }
      if (!best) return undefined;
      return { cardName: best.name, source: best.source };
    }

    // Option picker: hand vs discard for the already-chosen card.
    // The chosen-card name comes from the prompt's description (the
    // engine formats it as `What should happen to "${chosenName}"?`).
    if (promptData.type === 'optionPicker') {
      const m = /"([^"]+)"/.exec(promptData.description || '');
      const name = m && m[1];
      if (!name) return undefined;
      const _taken_deckIdx = engine.takeFromPileSync(ps, 'deck', name, { source: CARD_NAME });   // v820: Stapel-Schicht
      if (!_taken_deckIdx) return undefined;
      const deckIdx = _taken_deckIdx.idx;
      ps.discardPile.push(name);   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
      let scoreDiscard = -Infinity;
      try { scoreDiscard = evalState(pi); } catch {}
      ps.discardPile.pop();   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
      ps.hand.push(name);   // Was-wäre-wenn (sofort per pop() zurückgesetzt) — bewusst roh, keine Engine-Logik   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
      let scoreHand = -Infinity;
      try { scoreHand = evalState(pi); } catch {}
      ps.hand.pop();   // engine-direkt-ok: Was-wäre-wenn der CPU, sofort zurückgesetzt
      engine.returnToPile(ps, 'deck', name, deckIdx);   // v820: Stapel-Schicht
      return { optionId: scoreDiscard > scoreHand ? 'discard' : 'hand' };
    }

    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      markSoulShardSummoned(gs, pi, CARD_NAME);
      if (!ctx._summonedFromDiscard) return;

      const ps = gs.players[pi];
      if (!ps?.mainDeck?.length) return;

      // Build deduped gallery over the WHOLE deck (any card type).
      const cardDB = engine._getCardDB();
      const counts = {};
      for (const name of ps.mainDeck) counts[name] = (counts[name] || 0) + 1;
      const gallery = Object.entries(counts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'deck', count }));
      if (gallery.length === 0) return;

      const pick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: CARD_NAME,
        description: 'Choose any card from your deck — you\'ll then decide whether to add it to your hand or send it to your discard pile.',
        cancellable: true,
      });
      if (!pick || pick.cancelled || !pick.cardName) return;
      const chosenName = pick.cardName;
      const cd = cardDB[chosenName];
      if (!cd) return;
      // Defensive — re-validate the deck still holds it.
      if (ps.mainDeck.indexOf(chosenName) < 0) return;

      // Step 2: hand-vs-discard choice.
      //
      // ★★ v1119 (Als Sonderfall 15.9.): „nur der «add to hand»-Zweig
      // ist blockiert, der Effekt bietet trotzdem den Self-Mill-Zweig
      // an!"
      //
      // Deshalb traegt die GALERIE oben bewusst KEIN `searchToHand` —
      // sie darf unter einer Such-Sperre oeffnen. Erst hier faellt die
      // Hand-Option weg, und der Ablage-Zweig bleibt spielbar. Wer die
      // Galerie mitgesperrt haette, haette der Karte auch ihren
      // legalen Teil genommen.
      const handGesperrt = engine._isSearchBlocked(pi, {}, 'deck');
      if (handGesperrt) {
        engine.log('soul_shard_ren_hand_blocked', {
          player: engine.gs.players[pi]?.username, card: chosenName,
        });
      }
      // Spielgestalter-Entscheidung 18.11.2026 (allgemeine Regel, `_pfad-shared.js`): bleibt nur der Ablage-Zweig, wird er automatisch genommen — kein Menü mehr mit einer einzigen Option.
      const dest = await waehlePfad(engine, pi, [
        { id: 'hand', label: 'Add it to your hand', offen: !handGesperrt },
        { id: 'discard', label: 'Send it to your discard pile' },
      ], {
        title: CARD_NAME,
        description: `What should happen to "${chosenName}"?`,
        cancellable: false,
        // Distinct effect paths — Gerrymander redirect eligible. Hand
        // is generally better for the searcher; discard fuels future
        // Necromancy / Soul Shard revivals. Either choice is a real
        // decision that opp's Gerrymander would want to flip.
        gerrymanderEligible: true,
      });
      // ★ Rueckfall auf 'discard', wenn die Hand gesperrt ist — sonst
      // liefe eine ausbleibende Antwort in den verbotenen Zweig.
      const destId = dest.id || (handGesperrt ? 'discard' : 'hand');

      if (destId === 'hand') {
        // Route through the canonical helper so ON_CARD_ADDED_TO_HAND
        // fires (Cosmic-Depths counter generators key off this hook).
        await engine.actionAddCardFromDeckToHand(pi, chosenName, {
          source: CARD_NAME, reveal: true,
        });
        engine.log('soul_shard_ren_to_hand', {
          player: ps.username, card: chosenName,
        });
      } else {
        // Send to discard. Splice + push directly — discard pile
        // adds don't fire ON_CARD_ADDED_TO_HAND.
        const _taken_idx = engine.takeFromPileSync(ps, 'deck', chosenName, { source: CARD_NAME, shuffle: true });   // v820: Stapel-Schicht; im Deck gesucht: danach gemischt (Q176)
        if (!_taken_idx) return;
        engine.legeInStapel(ps, 'discard', chosenName);
        engine._broadcastEvent('deck_to_discard_animation', {
          owner: pi, cardNames: [chosenName], source: CARD_NAME,
        });
        engine.log('soul_shard_ren_to_discard', {
          player: ps.username, card: chosenName,
        });
        await engine.meldeDeckInAblage(pi, chosenName, { source: CARD_NAME });   // Jean & Co.
        // Reveal to opp — same disclosure as a normal tutor.
        engine.sync();
        await engine._delay(500);
        const oi = engine.opponentOf(pi);
        await engine.promptGeneric(oi, {
          type: 'deckSearchReveal',
          cardName: chosenName,
          searcherName: ps.username,
          title: CARD_NAME,
          cancellable: false,
        });
        await engine.ablageSelbstLoeschung(pi, chosenName, { source: CARD_NAME });   // Rebelliokai-Creatures löschen sich
      }
      // Effect fully committed — Sandy Blob marker.
      markSoulShardEffectFired(ctx);
      engine.sync();
    },
  },
};
