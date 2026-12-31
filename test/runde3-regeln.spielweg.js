'use strict';
// Schwere Funde der dritten Fehlersuche (31.12.2026) als kleine Partien. NUR=<regex> spielt einzelne.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const AB = [x3('Decay Magic'), x3('Magic Arts'), x3('Support Magic')], DM = [x3('Destruction Magic'), x3('Magic Arts'), x3('Support Magic')];
const H = (o = {}) => ({ hp: 400, maxHp: 400, ...o });
const sz = {
  // Crimson Web hängt am GEGNERISCHEN Hero 1: es bleibt, wenn mein Hero 1 fällt, und geht mit dem gefesselten Hero (Zonen, Instanzen, gefesselt, Ablage)
  netz: async () => {
    const r = {};
    for (const [k, tot] of [['mein Hero 1', 1], ['mein Hero 2', 2], ['der gefesselte', 9]]) {
      const g = await game({ hand: [], heroes: [H({ abil: AB, sur: 'Crimson Web' }), H({ hp: 100 }), H({ hp: 100 })] }, { hand: ['Fireball', 'Acid Vial', 'Bird'], heroes: [H(), H({ abil: DM }), H()] }, { phase: 3, active: 1 });
      g.on(/Crimson/, 'yes', { p: 0, kind: 'confirm' }); g.on(/Fireball/, 'hero-0-0', { p: 1, kind: 'target' }); await g.play(1, 'Fireball', { hero: 1 });
      if (tot === 9) { g.ps[1].heroes[1].hp = 100; await g.end(); g.give(0, 'Acid Vial'); g.on(/Acid/, 'hero-1-1', { p: 0, kind: 'target' }); await g.play(0, 'Acid Vial', {}); }
      else { g.on(/Acid/, 'hero-0-' + tot, { p: 1, kind: 'target' }); await g.play(1, 'Acid Vial', {}); }
      r[k] = [g.ps[1].supportZones[1].flat().length, g.e.cardInstances.filter(c => c.name === 'Crimson Web').length, !!g.ps[1].heroes[1].statuses?.webbed, g.ps[0].discardPile.filter(c => c === 'Crimson Web').length];
    }
    return r;
  },
  // Idej Sword - Onima: jede Frage bietet nur Ziele an, die der Client kennt (`ability-Seite-Hero-Zone`); ein Stapel darf zweimal gewählt werden; ohne Wahlmöglichkeit keine Frage
  onima: async () => {
    const r = {};
    for (const [k, abil, wahl] of [['zweimal Stapel', [['Wisdom', 'Wisdom'], ['Training']], ['ability-1-0-0', 'ability-1-0-0']], ['je eine', [['Wisdom', 'Wisdom'], ['Training']], ['ability-1-0-1', 'ability-1-0-0']], ['nur zwei', [['Wisdom', 'Wisdom']], []]]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Idej Lord Todugawin', abil: [['Fighting']], sup: ['Idej Sword - Onima'] }, {}, {}] }, { heroes: [{ abil }, {}, {}] }, { phase: 3 });
      g.on(/Quick/, 'hero-1-0', { kind: 'target' }); for (const w of wahl) g.on(/Onima/, w, { p: 1, kind: 'target' });
      await g.play(0, 'Quick Attack', { hero: 0 });
      const f = g.prompts.filter(p => /Onima/.test(p.title));
      r[k] = [f.length, f.every(p => p.ids.every(id => /^ability-1-0-[012]$/.test(id))), g.ps[1].hand.filter(c => c === 'Wisdom').length, g.ps[1].hand.filter(c => c === 'Training').length];
    }
    return r;
  },
};
(async () => {
  const nur = process.env.NUR && new RegExp(process.env.NUR), erg = {};
  for (const k of Object.keys(sz)) {
    if (nur && !nur.test(k)) continue; errs.length = 0;
    try { erg[k] = await sz[k](); if (errs.length) erg[k] = { fehler: errs.slice(0, 3).join(' | ').slice(0, 600) }; } catch (e) { erg[k] = { fehler: String(e && e.stack).slice(0, 600) }; }
  }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
