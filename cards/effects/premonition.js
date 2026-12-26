// ═══════════════════════════════════════════
//  CARD EFFECT: "Premonition"
//  Ability — Free activation (once per turn,
//  any of own Phase 2 / 3 / 4)
//
//  Lv1: Search your deck for 1 card.
//  Lv2: Search your deck for up to 2 DIFFERENT cards.
//  Lv3: Search your deck for up to 3 DIFFERENT cards.
//  „Different" = verschiedene NAMEN (`baseCardName`, die [B]/[W]-Hinweise
//  zaehlen nicht zum Namen): was in dieser Aktivierung schon abgelegt
//  wurde, steht in den folgenden Galerien nicht mehr zur Wahl.
//
//  Reveal each searched card to the opponent
//  (deckSearchReveal popup, same stream pattern
//  Magnetic Glove uses) and place it face-down
//  on top of your deck „in any order": after the picks the player orders them
//  in one scry dialog (`engine.promptDeckReorder`, drag & drop).
//
//  „Search your deck": wie bei jeder Suche wird danach gemischt, und zwar das
//  RESTLICHE Deck, bevor die gewählten Karten oben liegen (Entscheidung 174,
//  Spielgestalter 26.12.2026). Eine vorher bekannte Deckspitze ist damit weg.
//
//  Immediately end your turn afterwards.
//
//  Wiring notes:
//   • `freeActivation` (vs `actionCost`) so the
//     player can fire it during Main Phase 1
//     without an additional-action provider —
//     the card's cost IS ending the turn, not
//     spending an Action.
//   • `actionPhaseEligible: true` so it also
//     works in Action Phase (the engine gates
//     free-abilities to Main Phase by default).
//   • `gs._spellEndsTurn = true` consumed by
//     `doActivateFreeAbility` after onFreeActivate
//     resolves (parallel to the spell + action-
//     cost-ability paths).
//
//  The face-down stash is publicly known: both
//  players (and spectators) see the top cards
//  semi-transparently rendered on the deck pile
//  via the engine's `deckTopVisible` tracker.
//  The tracker is shifted on draw and cleared
//  on shuffle so visibility decays naturally.
// ═══════════════════════════════════════════

const { baseCardName } = require('./_hooks');

const CARD_NAME = 'Premonition';

module.exports = {
  activeIn: ['ability'],
  freeActivation: true,
  actionPhaseEligible: true,

  // CPU gating — Premonition ENDS the turn after resolution. A naïve
  // MCTS scoring "stash a card vs. do nothing" sees the immediate
  // upside and triggers it on the first runMainPhase pass, ending the
  // CPU's turn with most of its actions unspent. This hook defers the
  // activation to Main Phase 2 — by then the Action Phase has been
  // spent and the runMainPhase loop has already drained the rest of
  // its play list (artifacts, potions, ability attaches, surprises,
  // additional actions, creature/hero/equip/area effects). Activating
  // here turns Premonition into a "pass the rest of turn while
  // stashing N cards" instead of a turn-shotgun.
  cpuMeta: {
    shouldActivateNow(engine, cpuIdx) {
      // PHASES.MAIN2 = 4. Defer in Main 1 (skips Action Phase) and
      // Action Phase (consumes the Action slot for nothing useful);
      // only commit once we're in Main 2.
      return engine.gs.currentPhase === 4;
    },
  },

  /**
   * Gate: deck must have at least 1 card to search. HOPT and standard
   * Hero alive / not-frozen / not-stunned checks are handled by the
   * engine's doActivateFreeAbility wrapper.
   */
  canFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;
    return (ps.mainDeck || []).length > 0;
  },

  async onFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const oi = engine.opponentOf(pi);
    const ps = gs.players[pi];
    if (!ps) return false;
    if ((ps.mainDeck || []).length === 0) return false;

    // Als Ruling (Al, Welle 2): Die ERSTE Wahl ist auf JEDER Stufe abbrechbar (Lv1, Lv2, Lv3);
    // Abbruch = Aktivierung zurückgenommen (nichts verbraucht, der Zug endet NICHT, Rückgabe `false`).
    // Lv2/Lv3 sagen „up to N“: ab der zweiten Wahl beendet ein Abbruch nur die Suche (Zug endet).
    const maxPicks = Math.max(1, Math.min(3, level));

    let picksTaken = 0;

    while (picksTaken < maxPicks) {
      // The first `picksTaken` slots of mainDeck are already-stashed
      // cards from this activation — exclude them from the gallery so
      // the player can't re-pick what they just placed.
      const available = ps.mainDeck.slice(picksTaken);
      if (available.length === 0) break;

      // Deduplicated gallery with copy counts (same shape Magnetic Glove
      // builds for its tutor prompt).
      // Verschiedene Namen: bereits abgelegte Karten dieser Aktivierung sind raus.
      const schonGewaehlt = new Set((ps.deckTopVisible || []).slice(0, picksTaken).map(n => baseCardName(n)));
      const countMap = {};
      for (const name of available) {
        if (schonGewaehlt.has(baseCardName(name))) continue;
        countMap[name] = (countMap[name] || 0) + 1;
      }
      const galleryCards = Object.entries(countMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'deck', count }));

      if (galleryCards.length === 0) break;   // keine weitere Karte mit anderem Namen

      const cancellable = true;
      const slotLabel = `${picksTaken + 1}/${maxPicks}`;
      const baseDesc = `Choose a Card from your deck to place face-down on top of your deck (${slotLabel}).`;
      const description = picksTaken === 0
        ? `${baseDesc} Cancel to abort (nothing is used up).`
        : `${baseDesc} Cancel to stop searching.`;

      const choice = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: galleryCards,
        stapelFrei: true,   // Stapel des Gegners bzw. keine Bewegung: Knight of Kings [B] sperrt das nicht
        title: CARD_NAME,
        description,
        confirmLabel: '🔮 Stash',
        confirmClass: 'btn-info',
        cancellable,
      });
      if (!choice?.cardName) {
        if (picksTaken === 0) return false;   // erste Wahl abgebrochen → Aktivierung zurückgenommen (nichts geändert)
        break;
      }

      const pickedName = choice.cardName;

      // Splice the first matching copy out of the available portion of
      // the deck (offset within `available`, then translate back to the
      // full mainDeck index).
      const offset = available.indexOf(pickedName);
      if (offset < 0) break;
      const fullIdx = picksTaken + offset;
      engine.moveWithinDeck(ps, fullIdx, 0);   // v820: deck-innere Umsortierung, keine Bewegung (Als Ruling 7.9.)
      if (!ps.deckTopVisible) ps.deckTopVisible = [];
      ps.deckTopVisible.unshift(pickedName);

      engine.log('premonition_stash', {
        player: ps.username, card: pickedName, slot: picksTaken + 1, level,
      });

      // Stream the pick to the opponent — same `deckSearchReveal` popup
      // Magnetic Glove and other tutor cards use. The searcher already
      // saw the card in the gallery, so no separate reveal for them.
      // Sync first so opp sees the deckTopVisible update behind the
      // popup; then small delay to pace the popups when picking 2+.
      engine.sync();
      await engine._delay(300);
      await engine.promptGeneric(oi, {
        type: 'deckSearchReveal',
        cardName: pickedName,
        searcherName: ps.username,
        title: CARD_NAME,
        cancellable: false,
      });

      picksTaken++;
    }

    // Entscheidung 174 (Spielgestalter 26.12.2026): erst das restliche Deck mischen, darauf die gewählten Karten.
    {
      const gewaehlt = ps.mainDeck.slice(0, picksTaken);
      if (ps.mainDeck.length > picksTaken) {
        engine.shuffleDeck(pi);
        engine.reorderDeck(pi, gewaehlt, { source: CARD_NAME });
      }
      ps.deckTopVisible = gewaehlt;
      engine.sync();
      await engine._delay(400);   // das Mischen (Rütteln + Klang) sichtbar vor dem Ablegen
    }

    // „in any order": mit 2+ Karten ordnet der Spieler die abgelegten Karten in EINEM Scry-Dialog (`promptDeckReorder`);
    // die Karten sind per `deckSearchReveal` oeffentlich, die Fluege sehen beide Spieler. Position 1 = als naechstes gezogen.
    if (picksTaken > 1) {
      const gestapelt = ps.mainDeck.slice(0, picksTaken);
      const { top: geordnet } = await engine.promptDeckReorder(pi, pi, gestapelt, {
        title: CARD_NAME, publicFlights: true,
        description: `Drag the ${gestapelt.length} cards into the order you want them on top of your deck. Position 1 (left) is drawn next.`,
      });
      engine.reorderDeck(pi, geordnet, { source: CARD_NAME });   // Engine-direkt: deck-innere Umsortierung (die obersten Karten SIND `gestapelt`)
      ps.deckTopVisible = geordnet;
    }

    // "Immediately end your turn afterwards." Set the rider that
    // doActivateAbility consumes after onActionUsed hooks fire — the
    // turn advance has to happen there, not here, because we're
    // inside the ability's resolve path. (Same pattern as Tanuki
    // Escape's spell-side use of this flag.) Erst NACH der ersten
    // bestätigten Wahl (ein Abbruch davor gibt `false` zurück, s. o.).
    gs._spellEndsTurn = true;

    engine.sync();
    return true;
  },
};
