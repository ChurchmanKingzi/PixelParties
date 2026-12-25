// ═══════════════════════════════════════════
//  SPELL (Attachment): "Bonded Companion Orphy"
//
//  Gemeinsame Regeln: `_bonded-companions-shared.js`. Eigener Satz:
//
//    „Once per turn, when you draw cards through an effect, you may immediately shuffle any
//     number of cards from your hand back into your deck to draw that many cards +1."
//
//  Auslöser: `afterDrawBatch` (Hauptdeck UND Potion Deck, nie das Rundeneinkommen). Ablauf wie
//  „Horn in a Bottle" (Vorbild: Hand-Auswahl 0+, `actionMulliganCards`, Nachziehen: Nicht-Tränke
//  aus dem Hauptdeck, Tränke aus dem Potion Deck, +1 aus dem Hauptdeck). Mit 0 gewählten Karten
//  wird 1 Karte gezogen. Abbruch der Auswahl = „no" (die Zugladung bleibt). Gesperrtes Zurückmischen
//  (Distracting Crystal) oder gesperrtes Ziehen: kein Angebot. CPU: nimmt an, mischt nichts zurück.
// ═══════════════════════════════════════════

const { companionSpell, companionGlow, frei, verbrauche, meldeAusloesung } = require('./_bonded-companions-shared');
const { shuffleIntoDeckBlocked } = require('./_crystals-shared');
const { ziehFrageLohnt, trotzTuscanArtist, nochmalWaehlen } = require('./_draw-block-shared');
const { nurAlsAusloesung, mischFenster } = require('./_misch-trigger-shared');

const CARD_NAME = 'Bonded Companion Orphy';
const USE_KEY   = 'orphyDraw';

module.exports = companionSpell({
  name: CARD_NAME,
  ability: 'Creativity',
  // Mischt aus der HAND ins Deck zurück: Distracting Crystal sperrt das, Hatusbal liest mit (wie Horn in a Bottle).
  extras: { shufflesFromHandOrDiscardIntoDeck: true, shufflesIntoDeckIf: nurAlsAusloesung },   // No Retreat!: der ausgelöste Effekt mischt, das Ausspielen nicht
  hooks: {
    afterDrawBatch: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      if (!frei(ctx, USE_KEY)) return;

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;
      if (!ziehFrageLohnt(engine, pi, 1)) return;
      if (shuffleIntoDeckBlocked(engine, pi)) return;   // Distracting Crystal: „cannot activate effects that include adding cards from your hand … to your deck" — kein Angebot
      const waehlbar = engine.shuffleBackEligibleHandSlots(pi);

      let gewaehlt = [];
      if (engine.isCpuPlayer(pi)) {
        gewaehlt = [];
      } else if (waehlbar.length > 0) {
        for (;;) {
          const res = await engine.promptGeneric(pi, {
            type: 'handPick',
            title: CARD_NAME,
            description: 'Select any number of cards to shuffle back into your deck. You will draw that many +1.',
            eligibleIndices: waehlbar,
            maxSelect: waehlbar.length,
            minSelect: 0,
            confirmLabel: '🔄 Shuffle & Draw!',
            cancellable: true,
          });
          if (!res || res.cancelled) return;
          gewaehlt = res.selectedCards || [];
          if (await trotzTuscanArtist(engine, pi, gewaehlt.length + 1, CARD_NAME)) break;   // genau 2 oder 3 Karten zieht der Artist weg (Spielgestalter 17.11.2026, wie Leadership)
          if (!nochmalWaehlen(engine, pi)) return;
        }
      } else {
        const ja = await ctx.promptConfirmEffect({ title: CARD_NAME, message: 'Draw 1 card?' });
        if (!ja) return;
      }

      verbrauche(ctx, USE_KEY);
      await engine.showTriggeredEffect(CARD_NAME);
      companionGlow(engine, ctx.card);
      await engine._delay(200);

      let zurueck = 0;
      let tranke = 0;
      if (gewaehlt.length > 0) {
        const sortiert = await mischFenster(engine, CARD_NAME, pi, ctx.card.heroIdx, gewaehlt);   // Kettenfenster vor dem Mischen (No Retreat!)
        if (!sortiert) return;   // negiert: nichts gemischt, nichts gezogen, „once per turn" verbraucht
        const mull = await engine.actionMulliganCards(pi, sortiert.map(s => s.cardName), sortiert.map(s => s.handIndex));
        tranke = mull.potionCount || 0;
        zurueck = mull.totalReturned || 0;
        engine.sync();
        await engine._delay(400);
      }
      // Gleiche Anzahl wie zurückgemischt (auch gestohlene Karten im Gegnerdeck), +1 aus dem Hauptdeck; Tränke kommen aus dem Potion Deck.
      await engine.actionDrawMainAndPotion(pi, zurueck - tranke + 1, tranke);
      meldeAusloesung(engine, pi, CARD_NAME, `shuffled ${zurueck} card${zurueck === 1 ? '' : 's'} back and drew ${zurueck + 1}`);
      engine.sync();
    },
  },
});
