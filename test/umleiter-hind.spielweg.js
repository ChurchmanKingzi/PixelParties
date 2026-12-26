'use strict';
// Hilfsprozess zu `umleiter-hind.test.js` (kein eigener Test): Spielgestalter 24.12.2026 — Schadens-Umleiter dürfen auch Flächenschaden abfangen, der sie selbst trifft; nur 1 Elusive Hind auf dem Brett.
const { game, out, errs } = require('./partie.spielweg.js');
const B = 'Bubbles, the Bouncy Bunny', J = 'Johanna, Crusader of Light', BR = 'Gigantisaur Brachion', PT = 'Prophecy of Tempeste', KATZE = 'Mean Cute Cat', KN = 'Time Tyrant', D = 'The Salt Dunes', E = 'Elusive Hind', BIRD = 'Bird';
const SM = Array(3).fill('Summoning Magic');
const zahl = (g, re) => g.find(re).length;
const hp = (g, h, s = 0) => g.inst(1, h, s)?.counters?.currentHp;
const ende = async (heroes, hand = [], regel) => { const g = await game({ area: D }, { hand, heroes }, { phase: 2 }); g.on(/Salt Dunes/, { cancelled: true }); if (regel) regel(g); await g.end(); return g; };

const SZENEN = {
  bubbles: async () => { const g = await ende([{ name: B, sup: [KN] }, { sup: [KN] }]); return [zahl(g, /Bubbles/), g.hp(1, 0), hp(g, 0), hp(g, 1)]; },
  // Kosten der Salt Dunes (50 an allen eigenen Zielen): die eigene Bubbles wird selbst getroffen und fängt den Schaden der Creature trotzdem ab
  bubblesKosten: async () => { const g = await game({ hand: [D], heroes: [{ name: B, sup: [KN], abil: [['Decay Magic']] }] }, {}, { phase: 2 }); await g.play(0, D, { hero: 0 }); return [zahl(g, /Bubbles/), g.hp(0, 0), g.inst(0, 0, 0).counters.currentHp]; },
  bubblesStirbt: async () => { const g = await ende([{ name: B, hp: 80, sup: [KN] }, { sup: [KN] }]); return [g.hp(1, 0) <= 0, g.ps[1].hand.length]; },
  johanna: async () => { const g = await ende([{ name: J, abil: [] }, { hp: 200 }]); return [zahl(g, /Johanna/) > 0, g.hp(1, 0) + g.hp(1, 1)]; },
  brachion: async () => { const g = await ende([{ hp: 200, sup: [BR] }], [BIRD, BIRD, BIRD], (g) => g.on(/Salt Dunes/, ['hero-1-2'], { kind: 'target' })); return [zahl(g, /Brachion/) > 0, g.hp(1, 0), hp(g, 0)]; },
  tempeste: async () => { const g = await ende([{ hp: 300, sup: [PT] }, { hp: 200, sup: [KN] }]); return [zahl(g, /Prophecy of Tempeste/) > 0, g.hp(1, 0), g.hp(1, 1), hp(g, 1)]; },
  katze: async () => { const g = await ende([{ hp: 300, sup: [KATZE, 'Gigantisaur King Trex'] }]); return [zahl(g, /Mean Cute Cat/) > 0, g.hp(1, 0), hp(g, 0, 1)]; },

  // Hind: die zweite ist nicht spielbar, solange eine auf dem Brett liegt (gleich auf welcher Seite); nach ihrem Tod wieder
  hind: async () => {
    const r = [];
    for (const wo of ['keine', 'Gegner', 'eigene']) {
      const g = await game({ hand: [E], heroes: [{ abil: [SM], sup: wo === 'eigene' ? [E] : [] }] }, { heroes: [{ sup: wo === 'Gegner' ? [E] : [] }] }, { phase: 3 });
      await g.settle(); const grau = JSON.stringify(g.state[0]).includes(`"cardGateBlockedCards":["${E}"]`);
      const ok = await g.play(0, E, { hero: 0, heroOwner: 0, slot: 1, targetOwner: 1, zoneOwner: 1 });
      r.push([wo, grau, !!ok, g.e.cardInstances.filter(c => c.name === E && c.zone === 'support').length, g.ps[0].hand.includes(E)]);
    }
    return r;
  },
  hindNacheinander: async () => {
    const g = await game({ hand: [E, E], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }), n = () => g.e.cardInstances.filter(c => c.name === E && c.zone === 'support').length;
    const zug = () => g.play(0, E, { hero: 0, heroOwner: 0, slot: 0, targetOwner: 1, zoneOwner: 1 });
    const r = [!!(await zug()), n(), !!(await zug()), n()];
    g.on(/Elusive Hind/, { cancelled: true });
    const i = g.e.cardInstances.find(c => c.name === E && c.zone === 'support'); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0 }, i)); await g.settle();
    return [...r, n(), !!(await zug()), n()];
  },
  // Zahlt der Kontrolleur zwei Handkarten, ist der Effekt NEGIERT, nicht abgebrochen: 500 Piranhas gehen in die Ablage und sind für den Zug verbraucht
  hindPiranhas: async () => {
    const P = '500 Piranhas in a Monster Suit', r = [];
    for (const zahlt of [true, false]) {
      const g = await game({ hand: [P, P], heroes: [{ abil: [SM] }] }, { hand: ['Coffee', 'Tea'], heroes: [{ sup: [E] }] }, { phase: 2 });
      g.on(/Elusive Hind/, zahlt ? (ep) => ({ handIndex: 0, cardName: g.ps[1].hand[0] }) : { cancelled: true }, { p: 1 });
      await g.play(0, P, { hero: 0 }); await g.settle();
      const nochmal = !!(await g.play(0, P, { hero: 0 })); await g.settle();
      r.push([g.sup(1)[0][0], g.ps[1].hand.length, g.ps[0].hand.length, g.ps[0].discardPile.filter(c => c === P).length, nochmal]);
    }
    return r;
  },
  hindEffekt: async () => {
    const r = [];
    for (const liegt of [true, false]) { const g = await game({ heroes: [{}] }, { heroes: [{ sup: liegt ? [E] : [] }] }, { phase: 3 });
      await g.run(g.e.summonCreatureWithHooks(E, 0, 0, 0, { source: 'x' })); await g.settle();
      const p = await g.run(g.e.actionPlaceCreature(E, 0, 0, 1, { source: 'external', sourceName: 'x' })); await g.settle();
      r.push([!!p, g.e.cardInstances.filter(c => c.name === E && c.zone === 'support').length]); }
    return r;
  },
};

(async () => {
  const nur = process.argv.slice(2), R = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { R[k] = await f(); if (errs.length) R[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { R[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(R[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(R));
  process.exit(0);
})();
