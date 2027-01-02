'use strict';
// Hilfsprozess zu `karian.test.js` (kein eigener Test): Grand Inquisitor Karian mit dem Text vom 2.1.2027 — Statusschaden heilt ihn, jeder andere negative Status (auch Frozen und Stunned) erreicht ihn nicht.
const { game, out, errs } = require('./partie.spielweg.js');
const D3 = (n) => Array(3).fill(n), KF = D3('Fighting'), DE = D3('Destruction Magic'), DC = D3('Decay Magic'), SU = D3('Support Magic');
const K = 'Grand Inquisitor Karian', GON = 'Lord Mithuru, the Rotten Mastermind';
const traegt = (h) => ['frozen', 'stunned', 'negated', 'bound', 'webbed', 'blinded', 'nulled', 'burned', 'poisoned', 'bleeding'].filter(s => h.statuses?.[s] || h._ruhendeStatus?.[s]);

const SZENEN = {
  // Snow Cannon (Freeze), Icebolt (Schaden + Freeze) und Heavy Hit (Schaden + Stun): an Karian kommt nur der Schaden an
  frostUndStun: async () => {
    const r = [];
    for (const name of [K, GON]) for (const [karte, hero] of [['Snow Cannon', 0], ['Icebolt', 0], ['Heavy Hit', 1]]) {
      const g = await game({ hand: [karte], gold: 30, heroes: [{ abil: [DE, DC] }, { abil: [KF] }, {}] }, { heroes: [{ name, hp: 400, maxHp: 500 }, {}, {}] }, { phase: karte === 'Snow Cannon' ? 2 : 3 });
      g.on(new RegExp(karte), ['hero-1-0'], { kind: 'target' }); await g.play(0, karte, { hero }); await g.settle(); r.push([name === K ? 'Karian' : 'anderer', karte, 400 - g.hp(1, 0), traegt(g.ps[1].heroes[0])]);
    }
    return r;
  },
  // Jeder negative Status einzeln über die Engine
  alle: async () => { const g = await game({ heroes: [{ name: K }, {}, {}] }, {}, { phase: 2 }); for (const s of ['frozen', 'stunned', 'negated', 'bound', 'webbed', 'blinded', 'nulled', 'burned', 'poisoned', 'bleeding']) await g.run(g.e.addHeroStatus(0, 0, s, { duration: 2, appliedBy: 1, stacks: 1, source: 'x' })); return traegt(g.ps[0].heroes[0]); },
  // Poison und Burn heilen ihn zu Beginn seines Zuges
  heilt: async () => {
    const r = [];
    for (const name of [K, GON]) { const g = await game({ heroes: [{ name, hp: 300, maxHp: 500, st: { poisoned: { stacks: 2, appliedBy: 1, appliedTurn: 3 }, burned: { appliedBy: 1, appliedTurn: 3 } } }, {}, {}] }, {}, { active: 1, phase: 4 }); await g.end(); await g.settle(); r.push(g.hp(0, 0)); }
    return r;
  },
  // Bleed: nach jeder Action heilt Karian 50 (nie über das Maximum), jeder andere verliert 50; „takes Bleed damage" löst bei ihm nichts aus
  blutet: async () => {
    const r = [];
    for (const [name, hp] of [[K, 300], [K, 480], [GON, 300]]) {
      const g = await game({ hand: ['Quick Attack', 'Heavy Hit'], heroes: [{ name, hp, maxHp: 500, abil: [KF] }, {}, {}] }, { heroes: [{ hp: 900, maxHp: 900 }, {}, {}] }, { phase: 2 });
      let gemeldet = 0; const rh = g.e.runHooks; g.e.runHooks = function (h, c) { if (h === 'afterBleedDamage') gemeldet++; return rh.apply(this, arguments); };
      await g.run(g.e.addHeroStatus(0, 0, 'bleeding', { appliedBy: 1, source: 'x' })); g.on(/./, ['hero-1-0'], { kind: 'target', always: true });
      await g.play(0, 'Quick Attack', { hero: 0 }); await g.settle(); const nach1 = g.hp(0, 0); await g.phase(3); await g.play(0, 'Heavy Hit', { hero: 0 }); await g.settle(); r.push([name === K ? 'Karian' : 'anderer', hp, nach1, g.hp(0, 0), gemeldet]);
    }
    return r;
  },
  // Lag Frozen schon (z. B. bevor der Hero zu Karian wurde), ruht es: er handelt ganz normal, aber ohne zweite Action
  keineZweite: async () => {
    const g = await game({ hand: ['Quick Attack', 'Heavy Hit', 'Rocket Fist'], heroes: [{ name: K, abil: [KF], st: { frozen: { appliedTurn: 4, appliedBy: 1, duration: 5 } } }, {}, {}] }, { heroes: [{ hp: 900, maxHp: 900 }, {}, {}] }, { phase: 3 });
    g.on(/./, ['hero-1-0'], { kind: 'target', always: true }); const a = await g.play(0, 'Heavy Hit', { hero: 0 }); return [a, 900 - g.hp(1, 0), g.gs.currentPhase, g.ps[0].bonusActions?.remaining ?? 0];
  },
  // Ersetzt ein Mummy Token seinen Effekt, ist er so verwundbar wie jeder andere
  mummy: async () => {
    const g = await game({ heroes: [{ name: K, sup: ['Mummy Token'] }, {}, {}] }, {}, { phase: 2 }); await g.end(); await g.run(g.e.addHeroStatus(0, 0, 'stunned', { duration: 2, appliedBy: 1, source: 'x' })); return traegt(g.ps[0].heroes[0]);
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
