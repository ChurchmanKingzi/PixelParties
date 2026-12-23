'use strict';
// Hilfsprozess zu `sod-2.test.js` (kein eigener Test): Entscheidungen des Spielgestalters zu PP SOD vom 23.12.2026 in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic'), DE = x3('Decay Magic');
const NULL = 'Null, the Mage Slayer', L = 'Layn, Defender of Deri', LM = "Layn, Master of Deri's Relic", HA = 'Earth-Shattering Hammer, Relic of Deri', BIRD = 'Bird', TOR = 'Defending the Gate';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const kp = (g, p, h, s) => { const i = g.inst(p, h, s); return i ? g.e.creatureCurrentHp(i) : null; };
const siege = { heroes: [{ sup: ['Siege'] }] };

const SZENEN = {
  // Null: „2 turns" = zwei Züge des Kontrolleurs. Werte: Zugnummern, in denen das Ziel noch negiert ist
  nullDauer: async () => {
    const r = [];
    for (const [ziel, seite] of [['hero-1-0', 1], ['equip-1-0-0', 1], ['hero-0-1', 0], ['equip-0-1-0', 0]]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ name: NULL, abil: [KF] }, { sup: [BIRD] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 });
      g.on(/Quick/, ziel, { kind: 'target' }); await g.play(0, 'Quick Attack'); const an = [];
      const kreatur = ziel.startsWith('equip'), hero = seite === 1 ? 0 : 1;
      const neg = () => kreatur ? !!g.inst(seite, hero, 0)?.counters?.negated : !!g.ps[seite].heroes[hero].statuses?.negated;
      for (let k = 0; k < 7; k++) { if (neg()) an.push(g.gs.turn); const t = g.gs.turn; while (g.gs.turn === t) await g.end(); }
      r.push(an);
    }
    return r;
  },
  // Golden Apple: der übernommene Hero steigt nicht mit eigenen Karten auf; der Besitzer kann es danach selbst
  apfelAufstieg: async () => {
    const g = await game({ hand: ['Golden Apple', LM] }, { hand: [LM], heroes: [{ name: L, sup: [HA] }] }, { phase: 2 });
    await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); const v = [!!g.ps[1].heroes[0].ascensionReady];
    g.on(/Golden Apple/, 'hero-1-0'); await g.play(0, 'Golden Apple'); v.push(g.e.heroSideOf(1, g.ps[1].heroes[0]), !!g.ps[1].heroes[0].ascensionReady);
    const a = await g.play(0, LM, { hero: 0, heroOwner: 1 }); const nach = g.ps[1].heroes[0].name;
    while (g.gs.activePlayer === 0) await g.end(); const b = await g.play(1, LM, { hero: 0 });
    return [v, !!a?.success, nach, !!(b?.success ?? b), g.ps[1].heroes[0].name];
  },
  // Zwei Layns: +200 HP; stirbt eine, fällt nichts mehr dazu
  zweiLayns: async () => {
    const r = []; for (const n of [1, 2]) { const g = await game({ hand: [BIRD], heroes: [{ name: L }, n === 2 ? { name: L } : {}] }, {}, { phase: 3 }); await g.play(0, BIRD, { hero: 2 }); r.push(kp(g, 0, 2, 0)); } return r;
  },
  // Spearman darf auf einen Effekt aus Great Offensive reagieren
  spearman: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) { const g = await game({ hand: ['Great Offensive'], heroes: [{ abil: [DM, SU], sup: ['Cavalry'] }] }, { heroes: [{ sup: ['Spearman'] }] }, { phase: 3 });
      g.on(/Spearman/, ja, { kind: 'confirm', always: true }); g.on(/Cavalry/, 'hero-1-0', { kind: 'target', always: true }); await g.play(0, 'Great Offensive'); r.push([zahl(g, /Activate Spearman/), kp(g, 0, 0, 0), g.hp(1, 0)]); }
    return r;
  },
  // Magic Topaz ist kein „Arrow" für Archer
  topaz: async () => {
    const r = [];
    for (const karte of ['Magic Topaz', 'Racket Arrow']) { const g = await game({ hand: ['Archer', karte], heroes: [{ abil: [SM] }] }, {}, { phase: 2 }); await g.play(0, 'Archer'); r.push([!!g.inst(0, 0, 0), g.ps[0].discardPile]); }
    return r;
  },
  // Defending the Gate: schützt die Support Zones der Heroes, die man kontrolliert (auch übernommener), nicht die eigene Creature unter einem gegnerischen Hero
  torZonen: async () => {
    const r = [];
    // eigene Creature unter dem Hero, den der Gegner inzwischen übernommen hat → kein Angebot
    const wurf = async (g, s, h, z) => { await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, g.inst(s, h, z), 50, 'destruction_spell', { sourceOwner: 1 })); await g.settle(); };
    for (const fall of ['normal', 'verloren', 'uebernommen']) {
      const g = await game({ heroes: [{ abil: [MA], sur: TOR }, { sup: [BIRD] }] }, { heroes: [{}, { sup: [BIRD] }] }, { phase: 2, active: 1 });
      if (fall === 'verloren') await klau(g, 1, 0, 1); if (fall === 'uebernommen') await klau(g, 0, 1, 1);
      const [s, h] = fall === 'uebernommen' ? [1, 1] : [0, 1]; g.prompts.length = 0; await wurf(g, s, h, 0); r.push([fall, zahl(g, /Defending the Gate/), kp(g, s, h, 0)]);
    }
    return r;
  },
  // Siege sperrt Karten aus dem Gelöscht-Stapel nicht (Liberation, The Second Circle of Hell); aus der Ablage schon
  siegeGeloescht: async () => {
    const r = [];
    for (const von of ['deleted', 'discard']) { const g = await game({ hand: ['Liberation'], [von]: [BIRD, 'Cute Bird'], heroes: [{ abil: [SU, DE] }] }, siege, { phase: 3 });
      const ok = await g.play(0, 'Liberation'); r.push([von, ok !== false, g.ps[0].hand.filter(c => /Bird/.test(c)).length]); }
    const g = await game({ deleted: [BIRD], area: 'The Second Circle of Hell' }, siege, { phase: 2 }); g.on(/Second Circle/, BIRD, { kind: 'cardGallery' });
    const i = g.e.cardInstances.find(c => c.name === 'The Second Circle of Hell'); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, i)); await g.settle();
    r.push(['Circle', g.ps[0].hand.includes(BIRD), g.ps[0].deletedPile.includes(BIRD)]); return r;
  },
  // The White Eye bleibt unter Siege in der Ablage
  whiteEye: async () => {
    const r = []; for (const s of [{}, siege]) { const g = await game({ heroes: [{ sup: ['The White Eye'] }] }, s, { phase: 2 });
      await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, g.inst(0, 0, 0))); await g.settle(); r.push([g.ps[0].hand.includes('The White Eye'), g.ps[0].discardPile.includes('The White Eye')]); } return r;
  },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
