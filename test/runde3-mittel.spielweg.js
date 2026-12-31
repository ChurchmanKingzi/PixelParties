'use strict';
// Mittlere Funde der dritten Fehlersuche (31.12.2026) als kleine Partien. NUR=<regex> spielt einzelne.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const H = (o = {}) => ({ hp: 400, maxHp: 400, ...o });
const DM = x3('Destruction Magic'), DC = x3('Decay Magic'), MA = x3('Magic Arts'), SU = x3('Support Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const gefragt = (g, re, pi) => g.prompts.filter(p => re.test(p.title || '') && (pi === undefined || p.pi === pi));
const sz = {
  // Terror (Stufe 3, fünfter Name): ein negierter Creature-Effekt zählt nicht und beendet den Zug nicht — auch wenn das Zugende schon auf den Effekt wartete (Rolling Boulder)
  terror: async () => {
    const r = {};
    for (const [rx, ich, sie] of [['Spearman', 'Cannon Tower', { sup: ['Spearman'], abil: [x3('Terror'), DC] }], ['Rolling Boulder', 'Cannon Tower', { sur: 'Rolling Boulder', abil: [x3('Terror'), DM] }]]) for (const m of ['yes', 'no']) {
      const g = await game({ hand: ['Bird', 'Heal'], gold: 40, heroes: [H({ sup: [ich] }), H(), H()] }, { heroes: [H(sie), H(), H()] }, { phase: 2 });
      g.gs._terrorTracking = { 0: ['V1', 'V2', 'V3', 'V4'], 1: [] };
      for (let i = 0; i < 3; i++) g.on(new RegExp(rx), m, { p: 1, kind: 'confirm' });
      g.on(/Cannon/, 'hero-1-1', { kind: 'target', p: 0 });
      await g.creature(0, 0, 0); await g.settle(); await new Promise(f => setTimeout(f, 900)); await g.settle();
      r[`${rx} ${m}`] = g.gs.activePlayer;
    }
    return r;
  },
  // Zusatzaktion (Coffee) eines Heroes mit vollen Support Zones: die Karte legt sich direkt beim Gegner ab [Brett 1, Besitzer/Kontrolle, Hand]
  voll: async () => {
    const r = {};
    for (const n of ['Hot Skull Potato', 'Plant Golem', 'Elusive Hind']) {
      const g = await game({ hand: ['Coffee', n], gold: 60, heroes: [H({ abil: [SU, SM, FI], sup: ['Cute Bunny', 'Skeleton Archer', 'Cute Dog'], st: { burned: { appliedTurn: 3, appliedBy: 1 } } }), H(), H()] }, { heroes: [H({ sup: ['Bird', 'Bird'] }), H({ sup: ['Bird', 'Bird', 'Bird'] }), H({ sup: ['Bird', 'Bird', 'Bird'] })] }, { phase: 2 });
      g.on(/Coffee/, ep => ({ cardName: n, handIndex: g.ps[0].hand.indexOf(n), heroIdx: 0, zoneSlot: 0 }), { kind: 'heroAction' });
      g.on(/Coffee/, 'hero-0-0', { kind: 'target' });
      await g.play(0, 'Coffee', { hero: 0 }); await g.settle();
      const i = g.e.cardInstances.find(c => c.name === n);
      r[n] = [g.ps[1].supportZones[0][2] || [], i?.controller, i?.originalOwner, g.ps[0].hand.includes(n), g.ps[0].supportZones[0].flat().length];
    }
    return r;
  },
  // Unguarded Gate „cannot be negated": gegen eine gewöhnlich gespielte Karte ist nichts zu negieren — die Frage kommt nur gegen Negationen
  gate: async () => {
    const r = {};
    for (const [n, abil] of [['Fireball', DM], ['Silence', DC]]) {
      const g = await game({ hand: n === 'Silence' ? ['Fireball', 'Unguarded Gate'] : ['Fireball'], heroes: [H({ abil: [DM, MA] }), H(), H()] }, { hand: n === 'Silence' ? ['Silence'] : ['Unguarded Gate'], heroes: [H({ abil: [MA, DC] }), H(), H()] }, { phase: 3 });
      g.on(/Silence/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Unguarded/, 'yes', { kind: 'confirm' }); g.on(/Fireball/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Fireball', { hero: 0 }); r[n] = [gefragt(g, /Unguarded/).length, g.hp(1, 0) < 400];
    }
    return r;
  },
  // Eine Potion bezahlt nur EINE Reaction von Saint Nicolas in derselben Kette; ein Hero mit einer Action je Zug reagiert nur einmal
  doppelt: async () => {
    const r = {};
    for (const [k, name, pots] of [['1 Potion', 'Saint Nicolas', 1], ['2 Potions', 'Saint Nicolas', 2]]) {
      const g = await game({ hand: ['Fireball', "The Master's Plan"], heroes: [H({ abil: [DM, DC] }), H(), H()] }, { hand: ['Ghostly Warning', 'Silence', ...Array(pots).fill('Acid Vial')], heroes: [H({ name, abil: [MA, DC, SU] }), H({ hp: 0 }), H({ hp: 0 })] }, { phase: 3 });
      g.on(/Ghostly/, { confirmed: true }, { p: 1 }); g.on(/Silence/, { confirmed: true }, { p: 1 });
      g.on(/Chain a/, ep => { const c = ep.cards.find(q => q.name === 'Ghostly Warning') || ep.cards[0]; return { cardName: c.name, source: c.source }; }, { p: 1 }); g.on(/Fireball/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Fireball', { hero: 0 });
      r[k] = [g.ps[0].hand.filter(c => c === 'Acid Vial').length, g.ps[1].discardPile.filter(c => c === 'Silence' || c === 'Ghostly Warning').length];
    }
    return r;
  },
  // „you may" außerhalb eines Ja/Nein-Fensters: Gerrymander entscheidet auch dort. Nein → keine Wahl; Ja → Pflichtwahl [Gerrymander gefragt, Folgefrage kommt, abbrechbar]
  gerry: async () => {
    const r = {};
    for (const wort of ['yes', 'no']) {
      const g = await game({ hand: ['Cleansing of the Land'], area: 'Blood Rock', deck: ['Blood Rock', 'Bird', 'Bird', 'Bird'], heroes: [H({ abil: [SU, DC, MA] }), H(), H()] }, { heroes: [H({ sup: ['Gerrymander'] }), H(), H()] }, { phase: 3 });
      g.on(/Gerrymander/, wort, { p: 1 }); g.prompts.length = 0; await g.play(0, 'Cleansing of the Land', { hero: 0 });
      const wahl = gefragt(g, /Cleansing/, 0).find(p => p.kind !== 'confirm');
      r[`Cleansing ${wort}`] = [gefragt(g, /Gerrymander/, 1).length, !!wahl, wahl ? wahl.cancellable !== false : null];
      const k = await game({ hand: [], heroes: [H({ sup: ['Skeleton Reaper'] }), H(), H()] }, { heroes: [H({ sup: ['Gerrymander', 'Bird', 'Cute Bunny'] }), H(), H()] }, { phase: 2 });
      for (const i of k.e.cardInstances) if (i.name === 'Bird') i.counters.currentHp = 10;
      k.on(/Gerrymander/, wort, { p: 1 }); k.on(/Reaper/, 'equip-1-0-1', { kind: 'target' }); k.on(/Reaper/, 'equip-1-0-2', { kind: 'target' });
      await k.creature(0, 0, 0); const f = gefragt(k, /Reaper/, 0).filter(p => p.kind === 'target');
      r[`Reaper ${wort}`] = [gefragt(k, /Gerrymander/, 1).length, f.length, f[1] ? f[1].cancellable !== false : null];
    }
    return r;
  },
  // White Sacrificial Bull zählt als Hero: solange er steht, ist der letzte Hero nicht gefallen — fällt er zuletzt, kommt Quetzahuitl
  bull: async () => {
    const r = {};
    for (const [k, hp, ziel] of [['Hero fällt, Bull steht', 10, 'hero-1-0'], ['Bull fällt zuletzt', 0, 'equip-1-0-0']]) {
      const g = await game({ hand: ['Fireball'], heroes: [H({ abil: [DM] }), H(), H()] }, { hand: ['Quetzahuitl, Receiver of Sacrifices'], heroes: [H({ hp, sup: ['White Sacrificial Bull'] }), H({ hp: 0 }), H({ hp: 0 })] }, { phase: 3 });
      g.on(/Fireball/, ziel, { kind: 'target' }); g.on(/Quetz/, 'yes', { p: 1 }); await g.play(0, 'Fireball', { hero: 0 });
      r[k] = [gefragt(g, /Quetz/, 1).length > 0 || g.ps[1].heroes.some(h => /Quetz/.test(h.name || '')), g.ps[1].heroes.some(h => /Quetz/.test(h.name || '') && h.hp > 0)];
    }
    return r;
  },
  // Piggyfication: Boris schützt nicht mehr (seine Effekte sind ersetzt) [eigene Creature gestohlen?]
  stumm: async () => {
    const r = {};
    for (const [k, sup] of [['Boris', []], ['Piggyfied', ['Piggyfied Hero']]]) {
      const g = await game({ hand: ['Dark Gear'], gold: 50, heroes: [H(), H(), H()] }, { heroes: [H({ name: 'Boris, the Guardian of Blackport', sup }), H({ sup: ['Bird'] }), H()] }, { phase: 2 });
      g.on(/Dark Gear/, 'equip-1-1-0', { kind: 'target' }); await g.play(0, 'Dark Gear', {}); r[k] = g.ps[0].supportZones.flat(2).includes('Bird');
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
