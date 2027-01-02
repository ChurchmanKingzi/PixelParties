'use strict';
// Hilfsprozess zu `overflowing-chalice.test.js` (kein eigener Test): Overflowing Chalice mit dem Text vom 2.1.2027 und ihr Ausschluss mit Victory Phoenix Cannon.
const { game, out, errs } = require('./partie.spielweg.js');
const D3 = (n) => Array(3).fill(n), DE = D3('Destruction Magic'), DC = D3('Decay Magic'), SU = D3('Support Magic'), MA = D3('Magic Arts'), KF = D3('Fighting');
const K = 'Overflowing Chalice', VPC = 'Victory Phoenix Cannon';
/** Kelch in Main Phase 1, dann Action Phase; `hand` liegt dabei. Gegner mit je 900 HP. */
const auf = async (hand, o = {}) => {
  const g = await game({ hand: [...Array(o.kelche ?? 1).fill(K), ...hand], heroes: o.heroes || [{ hp: 900, maxHp: 900, abil: [DE, DC, SU] }, { hp: 900, maxHp: 900, abil: [MA] }, { abil: [KF] }] },
    { hand: o.gegner || [], heroes: [{ hp: 900, maxHp: 900, abil: [SU, MA] }, { hp: 900, maxHp: 900 }, { hp: 900, maxHp: 900 }] }, { phase: 2, ...(o.opts || {}) });
  for (let i = 0; i < (o.kelche ?? 1); i++) await g.play(0, K);
  if (!o.inMain) await g.phase(3);
  return g;
};
const ziel = (g, karte, id = 'hero-1-0') => g.on(new RegExp('^' + karte), [id], { kind: 'target' });
const ja = (g, wahl) => { g.on(/^Overflowing/, { confirmed: true }, { kind: 'confirm', always: true }); g.on(/^Overflowing/, wahl, { kind: 'cardGallery' }); };
/** Was die Galerie des Kelchs (bzw. der Kanone) anbot. */
const angebot = (g, titel = K) => g.prompts.filter(p => p.kind === 'cardGallery' && p.title === titel).map(p => p.ep.cards.map(c => c.name).sort().join('+'));
const fragen = (g, titel = K) => g.prompts.filter(p => p.kind === 'confirm' && p.title === titel).length;
const verlust = (g) => [0, 1, 2].map(i => 900 - g.hp(1, i));
const anzeige = (g) => !!g.state[0]?.players?.[0]?.chaliceReady;

const SZENEN = {
  // Fireball (Destruction) → nur Spells mit einer anderen Schule stehen zur Wahl; der gewählte kommt von der Hand und trifft
  grund: async () => {
    const g = await auf(['Fireball', 'Burning Finger', 'Venom Infusion', 'Heal', 'Icebolt', 'Quick Attack', 'MOE Shield']); const vorher = anzeige(g);
    ziel(g, 'Fireball'); ziel(g, 'Venom', 'hero-1-1'); ja(g, 'Venom Infusion'); await g.play(0, 'Fireball', { hero: 0 }); await g.settle();
    return [angebot(g), verlust(g), !!g.ps[1].heroes[1].statuses?.poisoned, g.ps[0].hand.includes('Venom Infusion'), g.gs.currentPhase, [vorher, anzeige(g)], g.ps[0].deletedPile.includes(K)];
  },
  // Nur das erste Mal, nur in der Action Phase: ein Spell in Main Phase 1 zählt nicht; danach (oder ohne passenden Spell) ist es vorbei
  erstesMal: async () => {
    const r = [];
    let g = await auf(['Divine Gift of Fire', 'Fireball', 'Venom Infusion'], { inMain: true }); g.on(/Divine/, { playerIdx: 1 }); ziel(g, 'Fireball'); ja(g, 'Venom Infusion'); ziel(g, 'Venom');
    await g.play(0, 'Divine Gift of Fire', { hero: 0 }); r.push(['Main Phase 1', fragen(g), anzeige(g)]); await g.phase(3); await g.play(0, 'Fireball', { hero: 0 }); r.push(['danach Action Phase', fragen(g)]);
    g = await auf(['Fireball', 'Burning Finger']); ziel(g, 'Fireball'); await g.play(0, 'Fireball', { hero: 0 }); r.push(['keine andere Schule', fragen(g), anzeige(g)]);
    g = await auf(['Fireball', 'Venom Infusion']); ziel(g, 'Fireball'); g.on(/^Overflowing/, null, { kind: 'confirm' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(['abgelehnt', fragen(g), anzeige(g), g.ps[0].hand.includes('Venom Infusion')]);
    return r;
  },
  // Der benutzende Hero braucht die Abilities; eine Attack löst nichts aus
  hero: async () => {
    const heroes = [{ abil: [DE] }, { abil: [SU, DC] }, { abil: [KF] }];
    let g = await auf(['Fireball', 'Venom Infusion', 'Heal'], { heroes }); ziel(g, 'Fireball'); await g.play(0, 'Fireball', { hero: 0 }); const r = [fragen(g)];
    g = await auf(['Attack', 'Heal', 'Venom Infusion'], { heroes: [{ abil: [KF, DC, SU] }, {}, {}] }); ziel(g, 'Attack'); await g.play(0, 'Attack', { hero: 0 }); r.push(fragen(g));
    return r;
  },
  // Zwei Schulen: nach Icebolt (Decay + Destruction) geht Heal, nicht Venom Infusion; nach Fireball geht Icebolt (hat Decay)
  zweiSchulen: async () => {
    const g = await auf(['Icebolt', 'Venom Infusion', 'Fireball', 'Heal']); ziel(g, 'Icebolt'); ziel(g, 'Heal', 'hero-0-0'); ja(g, 'Heal'); await g.play(0, 'Icebolt', { hero: 0 });
    const h = await auf(['Fireball', 'Icebolt']); ziel(h, 'Fireball'); ziel(h, 'Icebolt'); ja(h, 'Icebolt'); await h.play(0, 'Fireball', { hero: 0 }); return [angebot(g), angebot(h), verlust(h)];
  },
  // „Uses": auch negiert (MOE Shield) ist der erste Spell benutzt, der zweite folgt
  negiert: async () => {
    const g = await auf(['Fireball', 'Venom Infusion'], { gegner: ['MOE Shield'] }); g.on(/^MOE/, { confirmed: true }, { p: 1, kind: 'confirm' }); ziel(g, 'Fireball'); ziel(g, 'Venom'); ja(g, 'Venom Infusion');
    await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [verlust(g), fragen(g), !!g.ps[1].heroes[0].statuses?.poisoned];
  },
  // Zwei Kelche: beide antworten auf denselben ersten Spell
  zwei: async () => {
    const g = await auf(['Fireball', 'Venom Infusion', 'Heal'], { kelche: 2 }); ziel(g, 'Fireball'); ziel(g, 'Venom'); ziel(g, 'Heal', 'hero-0-0'); g.on(/^Overflowing/, { confirmed: true }, { kind: 'confirm', always: true });
    await g.play(0, 'Fireball', { hero: 0 }); return [angebot(g), g.ps[0].hand.length];
  },
  // Nicht mehr aktivierbar in Main Phase 2; endet mit der Action Phase
  phasen: async () => {
    const g = await game({ hand: [K], heroes: [{ abil: [DE] }] }, {}, { phase: 4 }); await g.play(0, K); const r = [g.ps[0].hand.includes(K)];
    const h = await auf(['Fireball']); await h.phase(4); return [...r, anzeige(h), h.e.cardInstances.some(c => c.counters?.kelchSpieler === 0)];
  },
  // Victory Phoenix Cannon: beides möglich → Wahl; Cannon = Rückstoß und kein Kelch, Chalice = kein Rückstoß und gleich die Galerie, keins = nichts
  kanone: async () => {
    const r = [];
    for (const wahl of ['cannon', 'chalice', null]) {
      const g = await auf([VPC, 'Burning Finger', 'Venom Infusion', 'Heal']); g.on(/^Victory/, wahl, { kind: 'optionPicker' }); g.on(/^Victory/, 'Burning Finger', { kind: 'cardGallery' }); ziel(g, 'Victory'); ziel(g, 'Burning'); ziel(g, 'Venom'); ja(g, 'Venom Infusion');
      await g.play(0, VPC, { hero: 0 }); await g.settle();
      r.push([wahl, g.prompts.filter(p => p.kind === 'optionPicker').map(p => p.ep.options.map(o => o.id).join('/')).join(), angebot(g, VPC), angebot(g), fragen(g, VPC), fragen(g), 900 - g.hp(0, 0), g.ps[0].hand.slice().sort().join('+'), anzeige(g)]);
    }
    return r;
  },
  // Nur eins möglich → keine Wahl: ohne Destruction-Folgezauber fragt nur der Kelch, ohne andere Schule nur die Kanone, ohne Kelch alles wie bisher
  kanoneAllein: async () => {
    const r = [];
    for (const [hand, kelche] of [[['Venom Infusion'], 1], [['Burning Finger'], 1], [['Burning Finger', 'Venom Infusion'], 0]]) {
      const g = await auf([VPC, ...hand], { kelche }); g.on(/^Victory/, 'Burning Finger', { kind: 'cardGallery' }); ziel(g, 'Victory'); ziel(g, 'Burning'); ziel(g, 'Venom'); ja(g, 'Venom Infusion');
      await g.play(0, VPC, { hero: 0 }); await g.settle(); r.push([g.prompts.filter(p => p.kind === 'optionPicker').length, fragen(g, VPC), fragen(g), 900 - g.hp(0, 0)]);
    }
    return r;
  },
  // Die Kanone als ZWEITER Spell (nach Heal) hat ihren eigenen Folgezauber, der Kelch ist da schon verbraucht
  kanoneDanach: async () => {
    const g = await auf(['Heal', VPC, 'Burning Finger', 'Venom Infusion']); ziel(g, 'Heal', 'hero-0-0'); ziel(g, 'Victory'); ziel(g, 'Burning'); ja(g, VPC); g.on(/^Victory/, 'Burning Finger', { kind: 'cardGallery' });
    g.ps[0].heroes[0].hp = 500; await g.play(0, 'Heal', { hero: 0 }); await g.settle(); return [g.prompts.filter(p => p.kind === 'optionPicker').length, fragen(g), fragen(g, VPC), g.ps[0].hand.join('+')];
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
