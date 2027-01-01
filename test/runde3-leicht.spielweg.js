'use strict';
// Leichte Funde der dritten Fehlersuche (1.1.2027) als kleine Partien. NUR=<regex> spielt einzelne.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const H = (o = {}) => ({ hp: 400, maxHp: 400, ...o });
const DM = x3('Destruction Magic'), DC = x3('Decay Magic'), MA = x3('Magic Arts'), SU = x3('Support Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const gefragt = (g, re, pi) => g.prompts.filter(p => re.test(p.title || '') && (pi === undefined || p.pi === pi));
const voll = ['Cute Bunny', 'Skeleton Archer', 'Cute Dog'];
const sz = {
  // Club of Gobbo schlägt Storm Pianos Schutz durch, wie Elixir of Strength [Schaden ohne Keule, mit Keule]
  keule: async () => {
    const r = [];
    for (const k of [0, 1]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [H({ abil: [FI], sup: k ? ['Club of Gobbo'] : [] }), H(), H()] }, { heroes: [H({ st: { damage_proof: { appliedTurn: 3, appliedBy: 1 } } }), H(), H()] }, { phase: 3 });
      g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(400 - g.hp(1, 0) > 0);
    }
    return r;
  },
  // Karten ohne Schaden öffnen kein Fenster für „would take damage"-Reactions
  ohneSchaden: async () => {
    const r = {};
    for (const [n, abil] of [['Icy Grave', [DC, MA, SU]], ['Burning Finger', [DM, MA, SU]]]) {
      const g = await game({ hand: [n], heroes: [H({ abil }), H(), H()] }, { hand: ['Bamboo Shield'], heroes: [H({ hp: 300 }), H(), H()] }, { phase: 3 });
      g.on(new RegExp(n), 'hero-1-0', { kind: 'target' }); await g.play(0, n, { hero: 0 }); r[n] = gefragt(g, /Bamboo/, 1).length;
    }
    return r;
  },
  // „only 1 attached"-Spells: auch beim Umhängen [fremder Hero mit Kopie, freier Hero, die Karte selbst umhängen]
  einmal: async () => {
    const r = {};
    for (const n of ['Polymorph', 'Intrude', 'Prophecy of Tempeste']) {
      const g = await game({ heroes: [H({ sup: [n] }), H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 2 }); const e = g.e;
      r[n] = [e.canEquipCardToHero(n, 0, 0), e.canEquipCardToHero(n, 0, 1), e.canEquipCardToHero(n, 0, 1, e.ausruestOpts(g.inst(0, 0, 0))), e.canEquipCardToHero(n, 1, 0)];
    }
    return r;
  },
  // „You can only summon 1 per turn" beschränkt das Beschwören, nicht die Übernahme
  uebernahme: async () => {
    const g = await game({ hand: ['Deepsea Mummy'], heroes: [H({ abil: [DC, SM] }), H(), H()] }, { heroes: [H({ sup: ['Deepsea Mummy'] }), H(), H()] }, { phase: 3 });
    const ok = await g.play(0, 'Deepsea Mummy', { hero: 0, slot: 0 }); const i = g.inst(1, 0, 0);
    return [ok, g.e.uebernahmeUnzulaessig(i, 0), g.e.nurEinerSchonKontrolliert(0, 'Deepsea Mummy')];
  },
  // Lethe spielt keine Reaction mehr, sobald in diesem Gegnerzug ein eigenes Ziel besiegt wurde
  lethe: async () => {
    const r = [];
    for (const erst of [0, 1]) {
      const g = await game({ hand: ['Acid Vial', 'Fireball'], heroes: [H({ abil: [DM] }), H(), H()] }, { hand: ['Silence'], heroes: [H({ name: 'Lethe, the Forgetful Fixer', abil: [DC, MA, SU] }), H({ sup: ['Bird'] }), H()] }, { phase: 2 });
      g.on(/Silence/, 'no', { p: 1 }); g.on(/Acid/, 'equip-1-1-0', { p: 0, kind: 'target' }); g.on(/Fireball/, 'hero-1-2', { p: 0, kind: 'target' });
      if (erst) await g.play(0, 'Acid Vial', {}); await g.phase(3); await g.play(0, 'Fireball', { hero: 0 }); r.push(gefragt(g, /Silence/, 1).length);
    }
    return r;
  },
  // In der Kette auf den eigenen Trial ist kein weiterer Spell erlaubt
  trial: async () => {
    const r = {};
    for (const n of ['Trial of Coolness', 'Fireball']) {
      const g = await game({ hand: [n, 'Unguarded Gate'], heroes: [H({ abil: [SM, MA, DM] }), H(), H()] }, { hand: ['Silence'], heroes: [H({ abil: [DC] }), H(), H()] }, { phase: 3 });
      g.on(/Silence/, 'yes', { p: 1 }); g.on(/Unguarded/, 'no', { p: 0 }); await g.play(0, n, { hero: 0 }); r[n] = [gefragt(g, /Silence/, 1).length, gefragt(g, /Unguarded/, 0).length];
    }
    return r;
  },
  // Front Soldier von Off Duty negiert: seine Action ist trotzdem verbraucht [Zugzähler P1 samt The Master's Plan]
  offDuty: async () => {
    const g = await game({ hand: ['Fireball', 'Silence', 'Off Duty'], heroes: [H({ abil: [DM, DC] }), H(), H()] }, { hand: ["The Master's Plan", 'Front Soldier'], heroes: [H({ abil: [DC, SM, FI] }), H({ hp: 0 }), H({ hp: 0 })] }, { phase: 3 });
    g.on(/Silence/, 'yes', { p: 0 }); g.on(/Off Duty/, 'yes', { p: 0 }); g.on(/Master|Front/, 'yes', { p: 1 }); await g.play(0, 'Fireball', { hero: 0 });
    return [g.sup(1).flat().includes('Front Soldier'), g.ps[1]._actionsPlayedThisTurn];
  },
  // … kommen mehrere Heroes infrage, wählt der Spieler den verhinderten Beschwörer: ihn trifft Bleed, nicht den anderen [Fragen, abbrechbar, angebotene Heroes, HP Hero 0, HP Hero 2]
  offDutyWahl: async () => {
    const r = {};
    for (const wer of [0, 2]) {
      const b = { st: { bleeding: { appliedTurn: 1 } } };
      const g = await game({ hand: ['Fireball', 'Silence', 'Off Duty'], heroes: [H({ abil: [DM, DC] }), H(), H()] }, { hand: ["The Master's Plan", 'Front Soldier'], heroes: [H({ abil: [SM, FI], ...b }), H({ abil: [DC] }), H({ abil: [SM, FI], ...b })] }, { phase: 3 });
      g.on(/Silence/, 'yes', { p: 0 }); g.on(/Off Duty/, 'yes', { p: 0 }); g.on(/Master/, 'yes', { p: 1 }); g.on(/Front/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Front/, 'hero-1-' + wer, { p: 1, kind: 'target' });
      g.on(/Fireball/, 'hero-1-1', { p: 0, kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 });
      const f = g.prompts.filter(p => p.pi === 1 && p.kind === 'target' && /Front/.test(p.title)); r[wer] = [f.length, f[0]?.cancellable !== false, f[0]?.ids, g.hp(1, 0), g.hp(1, 2)];
    }
    return r;
  },
  // Stowaway bei vollen eigenen Support Zones: direkt in die gewählte Zone beim Gegner [Zone, Kontrolle, Besitzer, Hero negiert]
  stowaway: async () => {
    const g = await game({ hand: ['Stowaway'], heroes: [H({ abil: [SM, DC], sup: voll }), H({ sup: voll }), H({ sup: voll })] }, { heroes: [H({ sup: voll }), H({ sup: ['Bird', 'Bird'] }), H({ sup: voll })] }, { phase: 3 });
    const ok = await g.play(0, 'Stowaway', { hero: 0, slot: 0 }); const i = g.e.cardInstances.find(c => c.name === 'Stowaway');
    return [ok, g.sup(1)[1][2], i?.controller, i?.originalOwner, !!g.ps[1].heroes[1].statuses?.negated];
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
