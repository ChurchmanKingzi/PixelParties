// ═══════════════════════════════════════════
//  CARD EFFECT: "Rain of Spores"
//  Spell (Normal, Lv3, Decay Magic)
//
//  Discard any number of cards from your hand.
//  Then look at your opponent's hand and discard
//  the same number of cards +1 from there. You
//  cannot draw or add cards to your hand for the
//  rest of the turn afterwards (handLocked).
//
//  Als Ruling (Al 26.10.): die eigene Abwurfzahl ist NICHT auf (Gegnerhand − 1) gedeckelt — beliebig viele
//  (0 bis alle). Der Gegner wirft „dieselbe Zahl + 1" ab, soweit er Karten hat (ggf. die ganze Hand).
// ═══════════════════════════════════════════

const CARD_NAME = 'Rain of Spores';

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');
const { andereHandIndizes } = require('./_hand-resolve');

module.exports = {
  // „you cannot interact with your opponent's hand": unter der eigenen Sperre nicht spielbar (nicht erst stumm zurückkehren).
  // Sind beide Hände leer (die eigene ohne diese Karte), gibt es nichts abzuwerfen — übrig bliebe nur die eigene Zieh-Sperre.
  spellPlayCondition: (gs, pi, engine) => !gegnerHandGesperrt(gs, pi)
    && (!engine || (gs.players[engine.opponentOf(pi)]?.hand || []).length > 0 || andereHandIndizes(gs.players[pi], 'Rain of Spores').length > 0),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      const ops = gs.players[oi];
      if (!ps || !ops) return;

      // Spreading-Rumor lock — Rain of Spores reads/discards from
      // opp's hand, so it's gated.
      if (ps._oppHandInteractionLockedTurn === gs.turn) {
        engine.log('rain_of_spores_locked', { player: ps.username });
        gs._spellCancelled = true;
        return;
      }

      // Stream the card image to the opponent NOW — without this,
      // doPlaySpell's `_firePendingCardReveal` only runs AFTER the
      // discard prompts finish, leaving the opponent staring at a
      // mystery cast for the entire Phase A loop.
      if (gs._pendingCardReveal) engine._firePendingCardReveal();

      // Titular rain animation — full-board yellow spore shower
      // (rendered via the `rain_of_spores_rain` game-anim renderer in
      // app-board.jsx). Broadcast event mirrors the `deepsea_spores_-
      // activated` precedent.
      engine._broadcastEvent('rain_of_spores_activated', {});
      await engine._delay(300);

      // Phase A: caster picks how many of their own cards to discard.
      // Als Ruling (Al 26.10.): „Discard any number of cards from your hand" — beliebig viele
      // (0 bis alle), NICHT mehr auf (Gegnerhand − 1) gedeckelt. Hat der Gegner weniger Karten
      // als `n + 1`, wirft er eben die ganze Hand ab (Phase B kappt auf seine Handgröße).
      let ownDiscarded = 0;
      const borisEigen = engine.borisStapel(pi, { source: CARD_NAME, skipVoidsEffect: true });   // ★ W74c: Boris einmal für den eigenen Abwurf-Stapel
      // ★ Z4 (S03-23): die gerade aufloesende Rain of Spores liegt noch in `ps.hand`, ist aber keine Handkarte
      // mehr — nicht als eigener Abwurf waehlbar (sonst gaebe es den „+1"-Abwurf des Gegners gratis dazu).
      await engine.withDiscardBatch(pi, { source: CARD_NAME }, async () => {   // EIN Vorgang (Cute Bunny)
      while (engine._handIndizesOhneAufloesende(ps).length > 0) {
        const eligible = engine._handIndizesOhneAufloesende(ps);
        const result = await engine.promptGeneric(pi, {
          type: 'forceDiscardCancellable',
          title: CARD_NAME,
          description: `Discard any number of cards from your hand. ${ops.username} will discard the same number + 1 afterwards. (${ownDiscarded} discarded so far) — Done to stop.`,
          instruction: 'Click a card in your hand to discard it.',
          eligibleIndices: eligible,
          cancellable: true,
          cancelLabel: 'Done',
        });
        if (!result || result.cancelled || result.cardName == null) break;
        if (!eligible.includes(result.handIndex)) break;   // Z4: Antwort ausserhalb der Auswahl (aufloesende Karte) zaehlt nicht
        // ★ W74c: Boris darf den eigenen Abwurf ignorieren (vor dem ersten Abwurf, einmal für den Stapel). „The same number + 1" hängt an der
        // ANZAHL der abgeworfenen Karten: bei Verzicht 0 (der Gegner wirft dann 0 + 1 = 1 Karte ab).
        if (await borisEigen(eligible.length)) break;
        const ok = await engine.actionDiscardHandCard(pi, result.cardName, result.handIndex, {
          source: CARD_NAME,
        });
        if (!ok) break;
        ownDiscarded++;
      }
      });

      const oppToDiscard = ownDiscarded + 1;
      engine.log('rain_of_spores_resolve', {
        player: ps.username, opponent: ops.username,
        ownDiscarded, oppQuota: oppToDiscard,
      });

      // Phase B: caster looks at opp's hand and picks N+1 cards from
      // it to discard. The cardGallery prompt itself reveals every
      // card in opp's hand to the caster (the gallery options ARE
      // the opp hand contents) — so no separate per-card reveal
      // stream. Picks are mandatory (`cancellable: false`).
      const oppHandSize = ops.hand?.length || 0;
      // ★ W74c: Boris des GEGNERS darf den erzwungenen Abwurf ignorieren — ERST Ambush the Scout, DANN Boris (einmal für den ganzen Stapel).
      // ★ Spielgestalter-Entscheidung 17.11.2026: „Wird eine der anderen Karten negiert, wird auch die Sperre mitnegiert." Negiert Ambush the Scout den Hand-Teil, gilt die mitgelieferte Selbstsperre
      // („cannot draw or add cards …") nicht — der eigene Abwurf oben ist schon passiert (Kosten/erster Teil). Boris' Verzicht negiert nichts: die Sperre bleibt.
      const _negiertVorher = engine.handInteraktionenNegiert();
      const cap = (await engine.fremdAbwurfEntfaellt(oi, Math.min(oppToDiscard, oppHandSize), { source: CARD_NAME, sourceOwner: pi }))
        ? 0 : Math.min(oppToDiscard, oppHandSize);
      if (cap > 0) {
        // Iterate cardGallery so the caster sees each remaining card
        // and picks one at a time (matches the reveal pacing).
        await engine.abwurfStapel(oi, cap, { source: CARD_NAME }, async () => {   // EIN Vorgang (Cute Bunny)
        for (let n = 0; n < cap; n++) {
          if ((ops.hand?.length || 0) === 0) break;
          const cards = (ops.hand || []).map((cn, i) => ({
            name: cn, source: 'hand', _oppHandIdx: i,
          }));
          // Deduplicate display by name+slot — show every slot
          // distinctly so duplicate-named cards appear as separate
          // tiles. We give the gallery the FULL list (one entry per
          // physical slot) so the caster picks a specific copy.
          const pick = await engine.promptGeneric(pi, {
            type: 'cardGallery',
            cards,
            title: CARD_NAME,
            description: `Choose a card from ${ops.username}'s hand to discard. (${n + 1}/${cap})`,
            confirmLabel: '🍄 Discard',
            confirmClass: 'btn-danger',
            cancellable: false,
          });
          if (!pick?.cardName) break;
          const idx = (ops.hand || []).indexOf(pick.cardName);
          if (idx < 0) break;
          await engine.actionDiscardHandCard(oi, pick.cardName, idx, {
            source: CARD_NAME,
            sourceOwner: pi,   // v860: fremder Zwangsabwurf (Erstrunden-Schutz)
            _skipHandInteractionCheck: true,   // W74c: das Ambush-Fenster lief schon oben (`fremdAbwurfEntfaellt`), nicht je Karte noch einmal
          });
        }
        });
      }

      // Hand-lock for the rest of the turn — standard `handLocked`
      // flag the engine respects in actionDrawCards / actionAddCard-
      // FromDeckToHand / actionAddCardFromDiscardToHand.
      if (engine.handInteraktionenNegiert() > _negiertVorher) {
        engine.log('rain_of_spores_negated', { player: ps.username, reason: 'Ambush the Scout — keine Sperre' });
        engine.sync();
        return;
      }
      ps.handLocked = true;
      engine.log('rain_of_spores_hand_lock', { player: ps.username });

      engine.sync();
    },
  },
};
