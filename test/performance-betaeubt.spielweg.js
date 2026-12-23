'use strict';
// Hilfsprozess zu `performance-betaeubt.test.js` (kein eigener Test). Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 21.12.2026: Performance kostet ihren Anlegeschaden (50) auch an einem betäubten/gefrorenen Helden — vorher schaltete die
// Stummschaltung des Trägers das ganze `onPlay` ab. Echter Handler `doPlayAbility` (server.js).
const S = require('./spell-level-spielweg.spielweg.js');

async function lauf(basis, status) {
  const t = S.neu({ heldA: 'Future Tech Mecha Pilot Heinz', handA: ['Performance'], abilA: { 0: [basis, basis] }, phase: 2 });
  const held = t.ps.heroes[0];
  t.ps.abilityGivenThisTurn = [false, false, false];
  held.hp = 670; held.maxHp = 800;
  if (status) held.statuses[status] = { appliedTurn: 2, appliedBy: 1 };
  const atkVorher = held.atk;
  const gespielt = await S.H.doPlayAbility(t.room, 0, { cardName: 'Performance', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
  return { gespielt, hp: held.hp, atkPlus: held.atk - atkVorher, zone: t.ps.abilityZones[0][0].slice() };
}

(async () => {
  const out = {
    normal: await lauf('Alchemy', null),
    betaeubt: await lauf('Alchemy', 'stunned'),
    gefroren: await lauf('Alchemy', 'frozen'),
    fightingNormal: await lauf('Fighting', null),
    fightingBetaeubt: await lauf('Fighting', 'stunned'),
  };
  S.log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { S.log('FEHLER ' + (err && err.stack)); process.exit(1); });
