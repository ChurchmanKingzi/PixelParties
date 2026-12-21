'use strict';
// Hilfsprozess zu `fire-bolts-zweitwurf.test.js` (kein eigener Test). Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 20.12.2026: Trifft Bomb Berserker Bartas mit Fire Bolts zwei Ziele, ist der ZWEITE Rückstoß immer 50 — auch wenn der Hauptwurf die
// 200-Rückstoß-Zusatzaktion genommen hat (vorher kostete der Zweitwurf erneut 200). Echter Handler `doPlaySpell` (server.js).
const S = require('./spell-level-spielweg.spielweg.js');

async function lauf(phase, dm) {
  const t = S.neu({ heldA: 'Bomb Berserker Bartas', handA: ['Fire Bolts'], abilA: { 0: Array(dm).fill('Destruction Magic') }, phase });
  const rueckstoss = [];
  const ol = t.e.log.bind(t.e);
  t.e.log = (typ, d) => { if (typ === 'recoil') rueckstoss.push(d.damage); return ol(typ, d); };
  const gespielt = await S.H.doPlaySpell(t.room, 0, { cardName: 'Fire Bolts', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions();
  return { gespielt, rueckstoss, hpB: S.hps(t), hpBartas: t.ps.heroes[0].hp };
}

(async () => {
  const out = {
    main200: await lauf(2, 3),      // Main Phase, DM3, erster DM-Spell: 200 ohne Frage (inhärent)
    action200: await lauf(3, 3),    // Action Phase: Angebot „200" mit Ja
    ohne: await lauf(3, 2),         // DM2: kein 200er-Weg, beide 50
  };
  S.log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { S.log('FEHLER ' + (err && err.stack)); process.exit(1); });
