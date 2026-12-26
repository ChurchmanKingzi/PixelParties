// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Creation"
//  Spell (Support Magic Lv1) — Inherent additional
//  Action. Once per game (Divine Gift).
//  Search deck for up to 2 cards with different
//  names, reveal and add to hand. If 2 chosen,
//  those names are locked for the rest of the turn
//  (playing them and the effects of copies on the
//  board, like Cosmic Malfunction).
// ═══════════════════════════════════════════
// v875: Namensvergleiche ueber den BASISNAMEN — „[B]"/„[W]" sind
// Kosmetik (siehe CARD_API, „Namen vergleichen").
const { baseCardName } = require('./_hooks');

module.exports = {
  // ★ v1070 (Als Ruling 14.9.): die Suche ist der GANZE Ertrag
  // dieser Karte (Search your deck for up to 2 cards … add them to your hand.)
  // — unter der Such-Sperre waere sie wirkungslos und ist deshalb gar nicht
  // erst spielbar. Handgesetzt: die Autoerkennung laesst sie durch,
  // weil daneben noch eine Kosten-/Nachteilszeile steht bzw. weil sie
  // ueber `takeFromPile` statt ueber die erkannten Helfer geht.
  blockedBySearchLock: true,
  inherentAction: true,
  oncePerGame: true,
  oncePerGameKey: 'divineGift',
  // Whole effect is search-to-hand — fizzles entirely while hand-locked.
  blockedByHandLock: true,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      if (!ps) return;

      const cardDB = engine._getCardDB();

      // Build deduplicated gallery of all cards in deck
      const seen = new Set();
      const galleryCards = [];
      for (const cn of (ps.mainDeck || [])) {
        if (seen.has(baseCardName(cn))) continue;
        const cd = cardDB[cn];
        if (!cd) continue;
        seen.add(baseCardName(cn));
        galleryCards.push({ name: cn, source: 'deck' });
      }
      galleryCards.sort((a, b) => a.name.localeCompare(b.name));

      if (galleryCards.length === 0) return;

      // Prompt: pick up to 2 different cards
      const maxPicks = Math.min(2, galleryCards.length);
      const result = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti',
        searchToHand: true,   // v1118: Suche AUF DIE HAND
        cards: galleryCards,
        selectCount: maxPicks,
        minSelect: 1,
        title: 'Divine Gift of Creation',
        description: `Search your deck for up to ${maxPicks} card${maxPicks > 1 ? 's' : ''} with different names.`,
        confirmLabel: '✨ Create!',
        confirmClass: 'btn-success',
        cancellable: true,
      });

      if (!result || result.cancelled || !result.selectedCards || result.selectedCards.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const chosen = result.selectedCards;

      // Move chosen cards from deck to hand. Route each through the
      // canonical helper so ON_CARD_ADDED_TO_HAND fires per add
      // (Cosmic Depths Analyzer / Gatherer key off this hook for any
      // opp search effect). `reveal: false` defers the disclosure to
      // the multi-card revealSearchedCards call below so opp sees a
      // single reveal sequence instead of one per card.
      // W85c (Atta): „reveal them" ist EIN Aufdeck-Ereignis VOR dem Verschieben — eine von Atta gelöschte Karte kommt nie auf die Hand.
      const _ereignis = await engine.aufdeckEreignis(pi, chosen, {
        source: 'Divine Gift of Creation', zone: 'deck',
        fenster: () => engine.revealSearchedCards(pi, chosen, 'Divine Gift of Creation', { _aufdeckGemeldet: true, ohneFlug: true }),   // Flug + Log kommen vom Hinzufuegen
      });
      for (const name of chosen) {
        if (_ereignis.geloescht.includes(name)) continue;
        if (ps.mainDeck.indexOf(name) < 0) continue;
        await engine.actionAddCardFromDeckToHand(pi, name, {
          source: 'Divine Gift of Creation',
          _noKrates: true,   // Mehrfach-Tutor: Krates greift nur bei Ein-Karten-Suchen
          reveal: false,
        });
      }

      // Reveal chosen cards to opponent one by one (opponent confirms each)
      if (!_ereignis.fensterGezeigt) await engine.revealSearchedCards(pi, chosen, 'Divine Gift of Creation', { ohneFlug: true });

      // If 2 cards chosen: lock those names for the rest of the turn
      if (chosen.length >= 2) {
        if (!ps._creationLockedNames) ps._creationLockedNames = new Set();
        for (const name of chosen) {
          ps._creationLockedNames.add(baseCardName(name));   // v876
          engine.sperreAktivierung(pi, name);   // „cannot USE": auch Effekte gleichnamiger, schon liegender Karten (Entscheidung 237, Spielgestalter 26.12.2026)
        }
        engine.log('creation_lock', { player: ps.username, cards: chosen });
      }

      // Shuffle deck
      engine.shuffleDeck(pi);

      engine.sync();
    },
  },
};
