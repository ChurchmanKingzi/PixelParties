// ═══════════════════════════════════════════
//  CARD EFFECT: "Chaos Magic"
//  Spell (Destruction Magic Lv0, Normal)
//
//  Shuffle your deck. Then reveal the top cards
//  of your deck until you reveal a level-3-or-lower
//  NORMAL Spell whose effect you have not resolved
//  yet this game. This Spell's name, level and effect
//  become the revealed Spell's, but it can still
//  be used regardless of its level. Delete all
//  cards revealed by this effect afterwards. If
//  you reveal 5 cards before you reveal such a
//  Spell, discard your entire hand and terminate.
//
//  RULES (confirmed with the designer):
//   • Only a QUALIFYING Spell stops the reveal:
//     cardType Spell AND subtype 'Normal' (NOT
//     Area / Reaction / Surprise / Attachment),
//     level ≤ 3, and its name is NOT in the
//     player's whole-game resolved-Spell list.
//     Everything else (non-Normal Spells, level
//     4+, already resolved this game, non-Spells)
//     just counts toward the 5.
//   • ★ W15b (Al): Ein aufgedeckter, sonst legaler Spell, der
//     wegen einer Restriktion fizzelt (verbrauchter Einmal-Stempel,
//     Zustand, keine Ziele …), IST der von Chaos Magic gewirkte
//     Zauber (fizzelt sichtbar, Chaos Magic ist beendet), zählt aber
//     NICHT als aufgelöst: er kommt nicht in die Liste unten und kann
//     von einem späteren Chaos Magic wieder aufgedeckt werden.
//   • "Resolved this game" is tracked per-PLAYER by
//     Spell NAME (any Hero, normal cast OR via
//     Chaos Magic; negated/fizzled Spells don't count) in
//     `ps._spellsResolvedThisGame` — populated by
//     server.js doPlaySpell and, for the copied
//     sub-Spell, here.
//   • Chaos Magic marks itself resolved up front:
//     this both satisfies "(and Chaos Magic)" and
//     prevents a revealed Chaos Magic from
//     recursing into itself.
//   • Every revealed card (including the found
//     Spell's physical card) is deleted. The Chaos
//     Magic instance itself goes to discard via the
//     normal doPlaySpell flow (we don't touch it).
//   • Failure (5 revealed, none qualifying) →
//     discard the entire hand. Deck exhausted with
//     < 5 revealed and none qualifying → just
//     terminate (the hand-discard clause is tied
//     specifically to revealing 5).
//
//  "Become & resolve regardless of level" reuses
//  the Victory Phoenix Cannon sub-cast pattern:
//  resolve the found Spell's onPlay via a temp
//  instance + runHooks, which bypasses
//  validateActionPlay entirely (so level / spell-
//  school requirements are inherently ignored).
//
//  ANIMATION: each reveal flies deck → screen
//  centre face-down, flips face-up, holds, then
//  vanishes (Kassaran-style — see app-board.jsx
//  `onChaosMagicReveal`, reusing KassaranFlipCard).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const { loadCardEffect } = require('./_loader');
const CARD_NAME = 'Chaos Magic';
const MAX_REVEALS = 5;
const REVEAL_MS = 2000; // matches the kassaran-flip CSS duration

module.exports = {
  leererStapelSperrt: 'main',   // ganzer Ertrag kommt aus dem Hauptdeck: bei leerem Deck nicht spielbar (Spielgestalter 23.12.2026)
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      if (!ps) return;
      const cardDB = engine._getCardDB();

      // Mark Chaos Magic itself resolved up front — satisfies the
      // "(and Chaos Magic)" rule AND guards against a revealed Chaos
      // Magic qualifying and recursing into itself.
      if (!ps._spellsResolvedThisGame) ps._spellsResolvedThisGame = [];
      if (!ps._spellsResolvedThisGame.includes(CARD_NAME)) {
        ps._spellsResolvedThisGame.push(CARD_NAME);
      }

      // „Only Spell this turn" (Eraser Beam, „Trial of …"): Chaos Magic macht sie nicht unspielbar — es WIRD der gefundene Spell. Bis (und falls nicht) einer aufgelöst wird, zählt
      // dieser Guss dort nicht mit (`trialTurnIsClean`; Spielgestalter 23.12.2026).
      if (ps._chaosOhneSpell?.turn !== gs.turn) ps._chaosOhneSpell = { turn: gs.turn, n: 0 };
      ps._chaosOhneSpell.n++;

      // ── Shuffle the deck ──
      engine.shuffleDeck(pi, 'main');
      engine.log('chaos_magic_shuffle', { player: ps.username });
      engine.sync();
      await engine._delay(450);

      // ── Reveal loop ──
      const resolved = ps._spellsResolvedThisGame;
      let found = null;
      let revealedCount = 0;
      const ausDeckGeloescht = [];
      let liegenGeblieben = 0;   // Knight of Kings [B]: aufgedeckte Karten verlassen das Deck nicht → die nächste darunter aufdecken

      while (revealedCount < MAX_REVEALS && (ps.mainDeck || []).length > liegenGeblieben) {
        const name = ps.mainDeck[liegenGeblieben];

        // Qualifying = NORMAL Spell (not Area / Reaction / Surprise /
        // Attachment), level ≤ 3, effect not resolved this game.
        // Computed BEFORE the broadcast so the reveal animation knows
        // whether to fly the card to the deleted pile (ineligible) or
        // keep it at centre to "become" Chaos Magic (eligible).
        const cd = cardDB[name];
        const isNormalSpell = !!cd && hasCardType(cd, 'Spell') && cd.subtype === 'Normal';
        const lvl = (cd && typeof cd.level === 'number') ? engine.spellStufeUeberall(cd, pi, 'deck') : 99;   // 16.12.: wirksame Stufe (Castle of the Light Brigade & Co.)   // stufe-ok: Typprüfung; Stufe läuft über spellStufeUeberall
        const qualifies = isNormalSpell && lvl <= 3 && !resolved.includes(name);

        // Kassaran-style reveal: deck → centre, flip face-up, hold,
        // then the card visibly flies on to the deleted pile (every
        // revealed card — eligible or not — is deleted). Broadcast
        // first, then await the full animation before mutating state
        // so the flip reads cleanly.
        engine._broadcastEvent('chaos_magic_reveal', { owner: pi, cardName: name });
        await engine._delay(REVEAL_MS);

        // Move the revealed card from the deck to the deleted pile.
        // v1397: Entnahme über die Stapel-Schicht (Deckkopf-Sicht inklusive).
        const geloescht = engine.takeFromPileSync(ps, 'deck', liegenGeblieben, { source: 'Chaos Magic' });
        if (geloescht) engine.legeInStapel(ps, 'deleted', name); else liegenGeblieben++;
        revealedCount++;
        engine.log('chaos_magic_reveal', { player: ps.username, card: name, n: revealedCount, qualifies });
        engine.sync();
        if (geloescht) ausDeckGeloescht.push(name);

        if (qualifies) {
          found = name;
          break;
        }
      }

      // Ruling 2.12.2026: „Delete all cards revealed" — aus dem Deck gelöscht; meldet sich (nach dem Aufdecken, damit z. B. das Ziehen von Mystery Box
      // die Aufdeck-Reihe nicht stört) wie jedes Löschen aus dem Deck.
      if (ausDeckGeloescht.length) await engine.meldeDeckGeloescht(pi, ausDeckGeloescht, { source: CARD_NAME });

      if (found) {
        engine.log('chaos_magic_become', { player: ps.username, spell: found });
        await engine._delay(250);

        // ── Become & resolve the found Spell, ignoring its level ──
        // Direct runHooks('onPlay') bypasses validateActionPlay, so
        // level / spell-school gating is inherently skipped. Mirrors
        // the Victory Phoenix Cannon sub-cast (incl. its accepted
        // tradeoff of resetting the spell-tracking globals).
        // Die Stufe ist egal, alles andere (Nulled, Sperren, Spielbedingung
        // der Karte) gilt: kann der Held den Spell jetzt nicht wirken, fizzelt er.
        if (!engine.kannSofortWirken(pi, heroIdx, found, ctx.cardHeroOwner ?? pi)) {   // ★ 14.12.2026: Wirker auf seiner Brettseite (geliehener Held, wie das Kettenfenster unten)
          engine.log('chaos_magic_fizzle', { player: ps.username, reason: 'cannot_cast_found_spell', spell: found });
          await engine.zeigeFizzle(found, { playerIdx: pi, grund: 'cannot_cast_now' });
          engine.sync();
          return;   // ★ W15b (Al, C1): ein FIZZELNDER Zauber zählt nicht als „resolved" — nicht in der Liste, ein späteres Chaos Magic kann ihn wieder aufdecken.
        }
        // Record the copied Spell so a later Chaos Magic skips it (nur, wenn er wirklich aufgelöst wird; s. o.).
        const _warSchonAufgeloest = resolved.includes(found);
        if (!_warSchonAufgeloest) resolved.push(found);
        gs._spellDamageLog = [];
        gs._spellExcludeTargets = [];
        const subInst = engine._trackCard(found, pi, 'hand', heroIdx, -1);
        const feld = ctx.cardHeroOwner ?? pi;
        if (feld !== pi) subInst.heroOwner = feld;   // übernommener Wirker: der gefundene Spell gehört zum selben Helden auf seiner Brettseite
        // Die Zielwahl des gefundenen Zaubers ist abbrechbar und setzt dabei `gs._spellCancelled` — das würde die ÄUSSERE Karte (Chaos Magic)
        // zurück auf die Hand legen, obwohl Mischen, Aufdecken und Löschen schon geschehen sind. Abbruch dort = der Zauber fizzelt (W15b):
        // Chaos Magic ist beendet, der Zauber zählt nicht als aufgelöst.
        const _cancelVorher = gs._spellCancelled;
        gs._spellCancelled = false;
        let _subAbgebrochen = false;
        // Auch diese Marken gehören dem gefundenen Zauber, nicht Chaos Magic (Forbidden Zone löscht sich selbst, Divine Gift of Balance legt sich aufs Brett).
        const _placedVorher = gs._spellPlacedOnBoard, _zurueckVorher = gs._spellReturnToHand;
        delete gs._spellPlacedOnBoard; delete gs._spellReturnToHand;
        const _markenZurueck = async () => {
          const selbstEntsorgt = !!gs._spellPlacedOnBoard;
          if (_placedVorher === undefined) delete gs._spellPlacedOnBoard; else gs._spellPlacedOnBoard = _placedVorher;
          if (_zurueckVorher === undefined) delete gs._spellReturnToHand; else gs._spellReturnToHand = _zurueckVorher;
          // Seine Karte wurde schon beim Aufdecken gelöscht: hat er seinen Weg selbst genommen, ist diese Kopie überzählig.
          if (selbstEntsorgt) await engine.takeFromPile(ps, ausDeckGeloescht.includes(found) ? 'deleted' : 'deck', found, { source: CARD_NAME, _bypassPileLock: true });
          return selbstEntsorgt;
        };
        let _aufsBrett = false;
        try {
          const _kosten = loadCardEffect(found)?.payActivationCost;
          if (typeof _kosten === 'function') await _kosten.call(loadCardEffect(found), engine._createContext(subInst, {}));
          require('./_monia-shared').neuerGuss(gs);   // W83a (Al 28.10.): der gewirkte Spell ist für Cool Rescuer Monia ein EIGENER Effekt (eigenes Angebot)
          // ★ Spielgestalter-Entscheidung 17.11.2026 („performs" = „plays", `engine.performKettenfenster`): auch der von Chaos Magic gewirkte Spell öffnet das Kettenfenster eines normal gespielten
          // (Silence, Ghostly Warning, … — er kommt aus dem Deck, nicht aus der Hand: kein Master's Plan). Negiert: der Rumpf läuft nie, der Spell zählt NICHT als aufgelöst (kommt aus der Liste, ein
          // späteres Chaos Magic kann ihn wieder aufdecken); seine Karte wurde schon beim Aufdecken gelöscht.
          const _pk = await engine.performKettenfenster({ cardName: found, pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi, ausHand: false });
          if (_pk.negated) {
            gs._spellCancelled = _cancelVorher;
            if (!_warSchonAufgeloest) { const _ri = resolved.lastIndexOf(found); if (_ri >= 0) resolved.splice(_ri, 1); }
            engine.log('chaos_magic_negated', { player: ps.username, spell: found });
            delete gs._spellNegatedByEffect;
            delete gs._spellDamageLog;
            delete gs._spellExcludeTargets;
            delete gs._bartasSecondCast;
            engine._untrackCard(subInst.id);
            engine.sync();
            return;
          }
          await engine.runHooks('onPlay', {
            _onlyCard: subInst, playedCard: subInst,
            cardName: found, zone: 'hand', heroIdx,
            _skipReactionCheck: true,
          });
          _aufsBrett = await _markenZurueck();
          _subAbgebrochen = !!gs._spellCancelled && !gs._spellNegatedByEffect;
          gs._spellCancelled = _cancelVorher;
          if (_subAbgebrochen) {
            if (!_warSchonAufgeloest) { const _ri = resolved.lastIndexOf(found); if (_ri >= 0) resolved.splice(_ri, 1); }
            engine.log('chaos_magic_fizzle', { player: ps.username, reason: 'found_spell_cancelled', spell: found });
            await engine.zeigeFizzle(found, { playerIdx: pi, grund: 'cancelled' });
            delete gs._spellDamageLog;
            delete gs._spellExcludeTargets;
            delete gs._bartasSecondCast;
            engine._untrackCard(subInst.id);
            engine.sync();
            return;
          }
          // Nach der Zielwahl ganz negiert (MOE Shield, Storm Ring …): gespielt, aber nicht aufgelöst — nicht in der Liste, kein `afterSpellResolved` (wie `_castSpellImmediately`).
          const _negiert = !!gs._spellNegatedByEffect;
          if (_negiert && !_warSchonAufgeloest) { const _ri = resolved.lastIndexOf(found); if (_ri >= 0) resolved.splice(_ri, 1); }
          if (ps._chaosOhneSpell?.n > 0) ps._chaosOhneSpell.n--;   // der gefundene Spell ist der gespielte
          // ★ Z7 (S01-14): Chaos Magic IST jetzt der gefundene Zauber — „Einmal pro Spiel" (Divine Gift …)
          // wird verbraucht, wie bei jedem Sofort-Guss (`_castSpellImmediately`).
          {
            const _fs = loadCardEffect(found);
            if (_fs?.oncePerGame || _fs?.oncePerGameKey) {
              if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
              ps._oncePerGameUsed.add(_fs.oncePerGameKey || found);
            }
          }

          const uniqueTargets = [];
          const seenIds = new Set();
          for (const t of (gs._spellDamageLog || [])) {
            if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
          }
          if (_negiert) {
            engine.log('chaos_magic_negated', { player: ps.username, spell: found });
            await engine._meldeNegiertGespielt(pi, found);
            await engine._noteFizzledPlay(pi, found, heroIdx, 'Spell', feld, { nachZielwahl: true });
            delete gs._spellNegatedByEffect; delete gs._negationWhole;
          } else await engine.runHooks('afterSpellResolved', {
            spellName: found, spellCardData: cardDB[found], heroIdx, heroOwner: feld, casterIdx: pi,
            damageTargets: uniqueTargets, isSecondCast: false,
            _skipReactionCheck: true,
          });
        } catch (err) {
          console.error('[Chaos Magic] sub-spell error:', err?.message || err);
        }

        delete gs._spellDamageLog;
        delete gs._spellExcludeTargets;
        delete gs._bartasSecondCast;
        if (!(_aufsBrett && subInst.zone !== 'hand')) engine._untrackCard(subInst.id);
        // The found Spell's physical card was already deleted during
        // its reveal — do NOT push it to discard. Chaos Magic itself
        // discards via the normal doPlaySpell flow.
        engine.sync();
        return;
      }

      // ── No qualifying Spell ──
      if (revealedCount >= MAX_REVEALS) {
        // Failure clause: discard the entire hand.
        const handCount = engine.handSizeWithoutResolving(pi);   // ohne Chaos Magic selbst: sie löst noch auf und geht danach regulär in die Ablage
        // ★ W74c: Boris wird von `actionDiscardCardsAnimated` selbst gefragt (einmal für den ganzen Stapel).
        if (handCount > 0) await engine.actionDiscardCardsAnimated(pi, handCount, { source: 'Chaos Magic' });
        engine.log('chaos_magic_fizzle', {
          player: ps.username, reason: 'no_spell_in_5', discarded: handCount,
        });
      } else {
        // Deck ran out before 5 reveals — the hand-discard penalty is
        // tied specifically to revealing 5, so just terminate.
        engine.log('chaos_magic_fizzle', {
          player: ps.username, reason: 'deck_exhausted', revealed: revealedCount,
        });
      }
      engine.sync();
    },
  },
};
