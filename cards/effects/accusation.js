// ═══════════════════════════════════════════
//  CARD EFFECT: "Accusation"
//  Spell (Normal, Lv1, Decay Magic)
//
//  Declare a card name. Your opponent must show
//  you their hand and send all cards with the
//  declared name from their hand to the discard
//  pile. Draw 1 card for every card discarded.
// ═══════════════════════════════════════════

// v875: Namensvergleiche ueber den BASISNAMEN (siehe CARD_API).
const { baseCardName } = require('./_hooks');

const CARD_NAME = 'Accusation';

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');

module.exports = {
  // „you cannot interact with your opponent's hand": unter der eigenen Sperre nicht spielbar (nicht erst stumm zurückkehren).
  spellPlayCondition: (gs, pi, engine) => !gegnerHandGesperrt(gs, pi) && (!engine || (gs.players[engine.opponentOf(pi)]?.hand || []).length > 0),   // leere Gegnerhand: wirkungslos

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      const ops = gs.players[oi];
      if (!ps || !ops) return;

      // Spreading-Rumor lock — Accusation reads opp's hand, so it's
      // gated behind the once-per-turn opp-hand interaction lock.
      if (ps._oppHandInteractionLockedTurn === gs.turn) {
        engine.log('accusation_locked', { player: ps.username });
        gs._spellCancelled = true;
        return;
      }

      // ★ W63d: KEIN Früh-Auftritt vor dem Namens-Dialog — er ist abbrechbar, und der Gegner darf die Karte erst nach dem Commit sehen
      // (zentraler Auftritts-Puffer; der Auftritt kommt mit der ersten sichtbaren Wirkung nach der Namenswahl).

      // Build the name picker list. Same shape as Luck — exclude
      // Tokens (never in deck) but allow every other card type so
      // the player can name Reactions / Surprises that the opp
      // might be hoarding.
      const cardDB = engine._getCardDB();
      const allNames = Object.keys(cardDB).filter(n => {
        const cd = cardDB[n];
        if (!cd) return false;
        if (cd.cardType === 'Token') return false;
        return true;
      }).sort((a, b) => a.localeCompare(b));

      const result = await engine.promptGeneric(pi, {
        type: 'cardNamePicker',
        title: CARD_NAME,
        description: `Declare a Card name. ${ops.username} reveals their hand and discards every copy of that card.`,
        cardNames: allNames,
        cancellable: true,
      });
      if (!result || result.cancelled || !result.cardName) {
        gs._spellCancelled = true;
        return;
      }
      const declared = result.cardName;
      const trifft = (n) => baseCardName(n) === baseCardName(declared);   // v875

      // Wuetende Anklage ueber dem Wirker (Als Vorgabe 26.9.): Sprechblase
      // mit rotem „!", darin erscheint dann die angesagte Karte. Der
      // Aufdeck-Teil wartet, bis die Blase zu zittern beginnt.
      if (ctx.cardHeroIdx != null && ctx.cardHeroIdx >= 0) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'anklage', owner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx, zoneSlot: -1,   // Als Befund 29.9.: Brettseite des Wirkers
          cardName: declared, duration: 2200,
        });
        await engine._delay(1500);
      }

      // Reaktionsfenster (Ambush the Scout), Kategorie 'reveal': das
      // Aufdecken ist bereits die Hand-Interaktion und passiert VOR
      // dem Abwurf — hier ist also der richtige Moment. Wird negiert,
      // entfaellt der gesamte Hand-Teil, die Ansage bleibt bestehen.
      if (await engine.checkHandInteractionReaction(oi, 'reveal',
            { byPi: pi, count: (ops.hand || []).length, sourceName: CARD_NAME })) {
        engine.log('accusation_negated', { player: ps.username, declared });
        engine.sync();
        return;
      }

      // Reveal opp's full hand to the caster (private peek). Each
      // card in opp's hand emits a `card_reveal` to the caster's
      // socket only; this is the same pattern Krates / Sid use to
      // surface opp-hand contents to the active player.
      const ourSid = ps.socketId;
      if (ourSid && engine.io) {
        for (const cn of (ops.hand || [])) {
          engine.io.to(ourSid).emit('card_reveal', { cardName: cn });
          await engine._delay(120);
        }
      }
      await engine._delay(300);

      // Splice every matching copy out of opp's hand and route through
      // the canonical discard helper so onDiscard listeners (Cute
      // Hydra, Rebelliokai Kind Kitsune, etc.) fire per card.
      let discarded = 0;
      // v1324: Boris darf den erzwungenen Abwurf ignorieren.
      const _anzahl = (ops.hand || []).filter(trifft).length;
      const _boris = _anzahl > 0 && await engine.borisVerzicht(oi, _anzahl, { source: CARD_NAME, sourceOwner: pi });
      await engine.abwurfStapel(oi, _boris ? 0 : _anzahl, { source: CARD_NAME }, async () => {   // EIN Vorgang (Cute Bunny des Gegners)
      while (!_boris) {
        // v875: ueber den BASISNAMEN suchen — „Pawn of Kings [B]" und
        // „[W]" heissen beide „Pawn of Kings", ein erklaerter Name
        // trifft also beide. Abgeworfen wird die Karte unter ihrem
        // ECHTEN Namen (`ops.hand[idx]`), sonst fande der Abwurf sie nicht.
        const idx = (ops.hand || []).findIndex(trifft);
        if (idx < 0) break;
        const ok = await engine.actionDiscardHandCard(oi, ops.hand[idx], idx, {
          source: CARD_NAME,
          // v860: FREMDE Quelle ausdruecklich nennen — daran haengt der
          // Erstrunden-Schutz in der Primitive (und das Ambush-Fenster,
          // das hier bewusst schon oben lief).
          sourceOwner: pi,
          // Fenster hier NICHT erneut oeffnen — es lief schon beim
          // Aufdecken oben, sonst kaeme es je abgeworfener Kopie neu.
          _skipHandInteractionCheck: true,
        });
        if (!ok) break;
        discarded++;
      }
      });

      engine.log('accusation_resolved', {
        player: ps.username, opponent: ops.username,
        declared, discarded,
      });

      if (discarded > 0) {
        await engine._delay(200);
        await engine.actionDrawCards(pi, discarded);
      }

      engine.sync();
    },
  },
};
