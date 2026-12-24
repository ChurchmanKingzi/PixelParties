'use strict';
// Hilfsprozess zu `surprise-kreaturen.test.js` (kein eigener Test): Surprise-Creatures kommen nur verdeckt ins Spiel und nur aus der verdeckten Lage aufs Feld.
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const { ushabtiBeschwoerbar } = require('../cards/effects/_summon-eligibility.js');
const KANN = { abil: [['Summoning Magic', 'Summoning Magic', 'Summoning Magic']] };
const DREI = [KANN, KANN, KANN];
const listen = (g) => { const p = g.e.getHeroPlayableCards(0); return [...new Set([...Object.values(p.own), ...Object.values(p.charmed || {})].flat())].sort(); };

const SZENEN = {
  // Offen aus der Hand: in keiner Phase, auch nicht über Main 2; verdeckt setzen bleibt möglich.
  hand: async () => {
    const r = [];
    for (const phase of [2, 3, 4]) {
      const g = await game({ hand: ['Pure Advantage Camel', 'Water Golem', 'Bird'], heroes: DREI }, {}, { phase });
      r.push([phase, listen(g).filter(n => n !== 'Bird'), await g.play(0, 'Pure Advantage Camel', { hero: 0, slot: 0 }), await g.play(0, 'Water Golem', { hero: 1, slot: 0 }), g.ps[0].hand.length, g.sup(0).flat().join('')]);
    }
    return r;
  },
  setzen: async () => {
    const g = await game({ hand: ['Pure Advantage Camel'], heroes: DREI }, {}, { phase: 2 });
    const ok = await g.play(0, 'Pure Advantage Camel', { hero: 0, set: true });
    return [!!ok, g.ps[0].surpriseZones[0], g.sup(0).flat().join('')];
  },
  // Fremde Effekte aus Hand, Deck und Ablage („summon" wie „place"): nie; gewöhnliche Kreaturen weiter.
  effekte: async () => {
    const g = await game({ hand: ['Bird'], discard: ['Pure Advantage Camel', 'Bird'], heroes: DREI }, {}, { phase: 2 });
    const { e } = g; const frage = (n) => ['hand', 'deck', 'discard'].map(quelle => e.platzierbar(n, 0, { heroIdx: 0, quelle }));
    const beschworen = await g.run(e.summonFromDiscard(0, 0, 'Pure Advantage Camel', 0, 0, { source: 'Necromancy' }));
    const platziert = await g.run(e.summonFromDiscard(0, 0, 'Pure Advantage Camel', 0, 0, { source: 'Test', mode: 'place' }));
    return [frage('Pure Advantage Camel'), frage('Bird'), !!beschworen, !!platziert, g.ps[0].discardPile, g.sup(0)[0]];
  },
  necromancy: async () => {
    const lauf = async (ablage) => {
      const g = await game({ hand: ['Bird'], discard: ablage, heroes: [{ abil: [['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], ['Necromancy', 'Necromancy', 'Necromancy']] }] }, {}, { phase: 2 });
      const ok = await g.freeAbility(0, 0, 1);
      return [!!ok, g.sup(0)[0].join('')];
    };
    return [await lauf(['Pure Advantage Camel', 'Water Golem']), await lauf(['Bird'])];
  },
  // Eigene Auswahl aus der Hand: Mischief Invasion bietet den Banner Bearer (Surprise) nicht an.
  invasion: async () => {
    const lauf = async (n) => {
      const g = await game({ hand: ['Mischief Invasion', n], heroes: [{ abil: [['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], ['Decay Magic', 'Decay Magic', 'Decay Magic']] }] }, { heroes: [{ st: { frozen: { appliedTurn: 4, duration: 3 } } }] }, { phase: 3 });
      await g.play(0, 'Mischief Invasion', { hero: 0 }); return g.prompts.some(p => p.kind === 'handPick');
    };
    return [await lauf('Mischief Militia - Banner Bearer'), await lauf('Mischief Militia - Bear Rider')];
  },
  // Aus der verdeckten Lage: Aktivierung und Ushabti-Einlagerung; Extra Life holt die besiegte Kreatur zurück.
  verdeckt: async () => {
    const g = await game({ hand: ['Attack'], heroes: [{ abil: [['Fighting', 'Fighting', 'Fighting']] }] }, { hand: ['Beer', 'Beer'], heroes: [{ ...KANN, sur: 'Jumper Spider' }] }, { phase: 3 });
    g.on(/^Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 });
    return [g.sup(1)[0].join(''), g.ps[1].surpriseZones[0]];
  },
  ushabti: async () => {
    const g = await game({ hand: ['Beer'], heroes: DREI }, {}, { phase: 2 });
    const i = g.e._trackCard('Pure Advantage Camel', 0, 'surprise', 0, 0); Object.assign(i, { ushabtiPlaced: true, ushabtiTurn: g.gs.turn - 2, ushabtiSide: 0 }); g.ps[0].surpriseZones[0] = ['Pure Advantage Camel'];
    return !!ushabtiBeschwoerbar(g.e, 0, 0, 0);
  },
  extraLife: async () => {
    const g = await game({ hand: ['Beer'], heroes: DREI }, {}, { phase: 2, after: (x) => { x.put(0, 0, 0, 'Pure Advantage Camel'); } });
    const i = g.inst(0, 0, 0); g.e._pushExtraLife ? g.e._pushExtraLife(i.counters, { by: 'Trial of Coolness' }) : (i.counters._extraLife = { by: 'Trial of Coolness' });
    await g.run(g.e.actionDestroyCard({ name: 'Test', owner: 1 }, i)); await g.settle();
    return [g.sup(0)[0].join(''), g.ps[0].discardPile];
  },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600), wert: E[k] }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
