'use strict';
// Hilfsprozess zu `champion-gegnerzug.test.js` (kein eigener Test): Champion, the Stormbringer über den echten Handler (`doActivateHeroEffect`).
// Spielgestalter 22.12.2026: Der Gegner zieht höchstens so viele Karten, wie er vorher auf der Hand hatte („draw that many" = was er abwerfen konnte).
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');
const CHAMPION = 'Champion, the Stormbringer';

async function fall(handB) {
  const deck = Array(12).fill('Quick Attack');
  const t = neu({ heldA: CHAMPION, handA: ['Heal', 'Heal', 'Heal', 'Heal'], deckA: deck, antwort: (pi, cfg) => {
    if (cfg?.type === 'handPick') return { selectedCards: (cfg.eligibleIndices || []).slice(0, cfg.maxSelect).map(i => ({ handIndex: i, cardName: t.gs.players[pi].hand[i] })) };
    if (cfg?.type === 'confirm') return { confirmed: true };
    return null;
  } });
  t.pb.hand = [...handB]; t.pb.mainDeck = [...deck];
  for (const n of handB) t.e._trackCard(n, 1, 'hand', -1, -1);
  const vor = t.pb.hand.length;
  await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 });
  await t.e._runPostChainActions();
  return { vor, handA: t.ps.hand.length, handB: t.pb.hand.length, ablageB: t.pb.discardPile.length, deckB: t.pb.mainDeck.length };
}

(async () => {
  const erg = { zwei: await fall(['Heal', 'Heal']), fuenf: await fall(['Heal', 'Heal', 'Heal', 'Heal', 'Heal']), leer: await fall([]) };
  log('ERGEBNIS ' + JSON.stringify(erg));
  process.exit(0);
})().catch(err => { log('FEHLER ' + (err && err.stack || err)); process.exit(1); });
