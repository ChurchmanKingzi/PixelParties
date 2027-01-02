'use strict';
// Hilfsprozess zu `cpu-selbstschutz.test.js` (kein eigener Test): ganze echte Züge der CPU (Sitz 1). Ausgabe: eine Zeile „ERGEBNIS {…}".
process.env.PP_MCTS_PULLS = process.env.PP_MCTS_PULLS || '6';
let S = 7;
Math.random = () => { S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const { game, out, H, errs } = require('./partie.spielweg.js');
const cpu = require('../cards/effects/_cpu.js');
cpu.setRolloutHorizon(0);
const x3 = (s) => [s, s, s];
/** Ein ganzer Zug der CPU samt End Phase; die Partie hält am Beginn des nächsten Zuges an. `hp`: HP ihrer Heroes (0 = besiegt). */
async function zug(hand, hp, o = {}) {
  const g = await game({ heroes: [{ hp: 400 }, { hp: 400 }, { hp: 400 }], ...o.mensch }, { deck: Array(10).fill('Juice'), gold: o.gold ?? 20, hand, area: o.area,
    heroes: hp.map((q, i) => ({ hp: q, maxHp: 400, abil: i ? [] : o.abil || [x3('Fighting'), x3('Destruction Magic'), x3('Summoning Magic')], sup: i ? [] : o.sup || [] })) }, { phase: 2, active: 1, start: false });
  const e = g.e; g.room.type = 'singleplayer'; e._cpuPlayerIdx = 1;
  e._delay = () => (e._fastMode ? Promise.resolve() : new Promise(r => setImmediate(r)));
  cpu.installCpuBrain(e); const helpers = e._cpuHelpers = { room: g.room, ...H };
  const st = e.startTurn.bind(e); let n = 0;
  e.startTurn = async () => { if (!e._inMctsSim && n++) { e.gs.result = e.gs.result || { winnerIdx: -1 }; return; } return st(); };
  await g.run((async () => { await e.startTurn(); await cpu.runCpuTurn(e, helpers); })(), 30000);
  return { verloren: e.gs.result?.winnerIdx === 0, hp: g.ps[1].heroes.map(h => h.hp), hand: g.ps[1].hand, areas: e.gs.areaZones[1] || [] };
}
const SZENEN = {
  // „deal 200 damage to it to delete this card": nur, wenn dadurch ein Spell wirkbar wird und ein Hero es verkraftet
  async kristall() {
    const MAC = 'Mana Absorbing Crystal', r = [];
    for (const [hand, hp, o] of [[[MAC], [60, 0, 0], {}], [[MAC, 'Fireball'], [180, 0, 0], {}], [[MAC], [400, 300, 60], {}], [[MAC, 'Fireball'], [400, 300, 60], { abil: [['Destruction Magic', 'Destruction Magic']] }]]) {
      const z = await zug(hand, hp, { gold: 0, ...o }); r.push([z.verloren, z.hp.join('/'), z.hand.includes(MAC)]);
    }
    return r;
  },
  // Blood Rock: 100 Schaden am Ende des eigenen Zuges. Schwache Heroes: Karte bleibt liegen, sonst wird weiter gespielt
  async bloodRock() {
    const a = await zug(['Blood Rock'], [60, 0, 0]), b = await zug(['Blood Rock'], [90, 80, 100]), c = await zug(['Blood Rock', 'Bird'], [60, 0, 0]), d = await zug(['Juice'], [60, 0, 0], { mensch: { area: 'Blood Rock' } });
    return [[a, b].map(z => [z.verloren, z.hand.includes('Blood Rock')]), [c.verloren, c.hand.includes('Blood Rock')], d.verloren];
  },
  // The Seventh Circle of Hell: die Creature trägt den Pflichtschaden
  async circle() {
    const r = [];
    for (const sup of ['Skeleton Archer', 'Slime Rancher', 'Bird']) for (const o of [{ area: 'The Seventh Circle of Hell' }, { mensch: { area: 'The Seventh Circle of Hell' } }]) { const z = await zug(['Juice'], [60, 0, 0], { sup: [sup], ...o }); r.push(z.hp[0]); }
    return r;
  },
};
(async () => {
  const nur = process.argv[2], E = {};
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && k !== nur) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: e.stack }; } }
  E.konsole = errs.slice(0, 5);
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
