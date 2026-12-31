// ═══════════════════════════════════════════
//  CARD EFFECT: "Glimpse of the Future"
//  Spell (Normal, Lv 0, Magic Arts) — Mini-Archetyp „the Future"
//
//  „When you draw this card as part of your starting hand: You may
//   immediately reveal it to draw 2 cards. Those cards count as part of
//   your starting hand."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Der Effekt hat KEINEN eigenen Spielzug: er laeuft im Startblatt-Fenster
//    der Engine (`processStartingHandDraw`) bzw. wenn die Karte ueber Traveler
//    from the Future als Starthand zaehlt. Die Karte bleibt auf der
//    Hand und bleibt AUFGEDECKT, bis sie die Hand verlaesst (dauerhafte Aufdeckung).
//  • „Those cards count as part of your starting hand": die gezogenen Karten
//    werden an die Startblatt-Auswertung zurueckgegeben (`counted`) — ein
//    weiteres Glimpse oder End of the Future darunter loest also ebenfalls aus.
//  • Als Zauber ist sie regulaer spielbar; der Spielzug selbst hat keinen
//    Effekt (der Kartentext kennt nur den Startblatt-Effekt).
// ═══════════════════════════════════════════

const { drawBlockedFor } = require('./_draw-block-shared');

const CARD_NAME = 'Glimpse of the Future';

module.exports = {
  // Wirkt nur im Startblatt-Fenster; aus der Hand gespielt tut die Karte nichts → ausgegraut und fuer Friedhelm & Co. nicht waehlbar.
  neverPlayable: true,
  /** CPU: das Angebot annehmen. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'confirm') return true;
    return undefined;
  },

  startingHand: {
    async resolve(engine, pi, opts = {}) {
      const ps = engine.gs.players[pi];
      if (!ps) return null;
      // N5-10 (Regel D1 / Tuscan Artist): der Zug ist der EINZIGE Nutzen - ist er gesperrt (Hand-/Zieh-Sperre, Tuscan Artist: genau 2), gibt es kein
      // Angebot und keine (dauerhafte) Aufdeckung (Gegenstück: Grasp the Future unter der Such-Sperre).
      if (drawBlockedFor(engine, pi, 2)) return null;
      const ok = await engine.promptStartingHandYesNo(pi, CARD_NAME,
        'You may immediately reveal it to draw 2 cards. Those cards count as part of your starting hand.',
        '👁️ Reveal & draw 2!');
      if (!ok) return null;
      engine.revealHandCopy(pi, CARD_NAME, opts.handIdx);   // DIESE Kopie bleibt aufgedeckt, bis sie die Hand verlaesst
      await engine.aufdeckEreignis(pi, [CARD_NAME], { zone: 'hand', source: CARD_NAME });   // W85c (Atta, Al 29.10.): aufgedeckt = EIN Ereignis, sofort (in Textreihenfolge); ein Zuhörer (Atta) darf die Karte löschen
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      const gezogen = await engine.actionDrawCards(pi, 2, { source: CARD_NAME });
      engine.markLastStartingCounted(pi, gezogen.length);   // zaehlen als Starthand
      engine.log('glimpse_of_the_future', { player: ps.username, drawn: gezogen.map(c => c.name), _geheim: ['drawn'] });
      engine.sync();
      return { counted: gezogen.map(c => c.name) };
    },
  },

  hooks: {},
};
