'use strict';
// Hilfsprozess zu `ersterunde-gegnerzone.test.js` (kein eigener Test): Creatures, die in eine freie Zone des Gegners beschworen werden (Elusive Hind, Plant Golem,
// Hot Skull Potato), über den echten Handler `skillTestHandlers.doPlayCreature` — einmal in Runde 1 gegen den Erste-Runden-Geschützten, einmal später. Ausgabe: Zeile `ERGEBNIS {…}`.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

async function szene(karte, ersteRunde) {
  const t = neu({ handA: [karte], abilA: { 0: ['Summoning Magic', 'Summoning Magic', 'Destruction Magic', 'Destruction Magic'] }, phase: 3 });
  t.e._trackCard(karte, 0, 'hand', -1, -1);
  if (ersteRunde) { t.gs.turn = 1; t.gs.firstTurnProtectedPlayer = 1; }
  const gesperrt = t.e.getSummonBlocked(0).includes(karte);
  try { await H.doPlayCreature(t.room, 0, { cardName: karte, handIndex: 0, heroIdx: 0, zoneSlot: 0 }); } catch (err) { log('Fehler ' + karte + ': ' + err.message); }
  const gegnerZonen = t.pb.supportZones.flat().flat();
  return { gesperrt, inHand: t.ps.hand.includes(karte), beimGegner: gegnerZonen.includes(karte), inAblage: t.ps.discardPile.includes(karte) };
}

(async () => {
  const out = {};
  for (const k of ['Elusive Hind', 'Plant Golem', 'Hot Skull Potato']) out[k] = { r1: await szene(k, true), spaeter: await szene(k, false) };
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
