'use strict';
// Hilfsprozess zu `coh-2.test.js` (kein eigener Test): Entscheidungen des Spielgestalters zu Clash of Heroes (24.12.2026) in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const MA3 = x3('Magic Arts'), SU3 = x3('Support Magic'), DM3 = x3('Destruction Magic'), F3 = x3('Fighting');
const DARGE = 'Bow Sniper Darge', DAJAN = 'Legendary Explorer Dajan', POSTER = 'Wanted Poster';
const BOUND = { bound: { duration: 1, source: 'Forbidden Zone' } };
const abil = (g, p) => g.e.getActivatableAbilities(p).map(a => a.abilityName).sort();
const held = (g, p) => g.e.getActiveHeroEffects(p).map(a => a.heroName || a.name || g.ps[p].heroes[a.heroIdx].name).sort();

const SZENEN = {
  // 1) Bound: keine Ability und kein Heldeneffekt, die eine Aktion kosten; freie bleiben
  bound: async () => {
    const r = [];
    for (const st of [null, BOUND]) {
      const g = await game({ heroes: [{ name: 'Güldefaber, the King of Dwarfs', abil: [['Adventurousness'], ['Alchemy']], st }, { name: 'Champion, the Stormbringer', st }], potions: [], hand: [BIRD, BIRD] }, {}, { phase: 3 });
      r.push([abil(g, 0), held(g, 0)]);
    }
    return r;
  },
  boundFrei: async () => { const r = []; for (const st of [null, BOUND]) { const g = await game({ heroes: [{ abil: [['Trade']], st }] }, {}, { phase: 2 }); await g.freeAbility(0, 0, 0); r.push(g.ps[0].deletedPile.length); } return r; },
  // 2) Friendship 1 nach normal gewirktem Support Spell: durchgekommen, negiert (Storm Ring), über Coffee
  friend: async () => {
    const r = {};
    for (const art of ['nichts', 'normal', 'negiert']) {
      const g = await game({ hand: ['Healing Melody', 'Heal'], heroes: [{ hp: 100, maxHp: 400, abil: [SU3] }, { hp: 100, maxHp: 400, abil: [SU3, ['Friendship']] }] }, { hand: art === 'negiert' ? ['Storm Ring'] : [], gold: 20 }, { phase: 3 });
      g.on(/Storm Ring/, true);
      if (art !== 'nichts') await g.play(0, 'Healing Melody');
      r[art] = [!!g.ps[0].supportSpellUsedThisTurn, g.hp(0, 1)];
    }
    return r;
  },
  // 3) Vampiric Sword: Hälfte der wirklich verlorenen HP
  vampir: async () => {
    const r = [];
    for (const ziel of [{ hp: 30 }, { hp: 900 }]) {
      const g = await game({ hand: ['Heavy Hit'], heroes: [{ hp: 100, maxHp: 900, abil: [F3], sup: ['Vampiric Sword'] }] }, { heroes: [ziel] }, { phase: 3 }); g.on(/Heavy Hit/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Heavy Hit'); r.push([g.hp(0, 0) - 100, Math.max(0, ziel.hp - g.hp(1, 0))]);
    }
    return r;
  },
  vampirCreature: async () => {
    const g = await game({ hand: ['Heavy Hit'], heroes: [{ hp: 100, maxHp: 900, abil: [F3], sup: ['Vampiric Sword'] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 }); const hp = g.inst(1, 0, 0).counters.currentHp ?? DB[BIRD].hp;
    g.on(/Heavy Hit/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Heavy Hit'); return [g.hp(0, 0) - 100, Math.ceil(hp / 2)];
  },
  // 4) Spiky Armor bei einer eigenen Attack auf ein eigenes Ziel
  spiky: async () => {
    const g = await game({ hand: ['Heavy Hit', 'Spiky Armor'], heroes: [{ hp: 900, maxHp: 900, abil: [F3] }, { hp: 900, maxHp: 900 }] }, {}, { phase: 3 }); g.on(/Heavy Hit/, 'hero-0-1', { kind: 'target' }); g.on(/Spiky/, true);
    await g.play(0, 'Heavy Hit'); return [900 - g.hp(0, 0) > 0, g.hp(0, 0) === g.hp(0, 1)];
  },
  // 5) Heilen ist „hit": Storm Ring gegen Healing Melody (2+ Ziele), nicht gegen ein einziges Ziel
  melodie: async () => {
    const r = [];
    for (const heroes of [[{ hp: 100, maxHp: 400, abil: [SU3] }, { hp: 100, maxHp: 400 }], [{ hp: 100, maxHp: 400, abil: [SU3] }, null, null]]) {
      const g = await game({ hand: ['Healing Melody'], heroes }, { hand: ['Storm Ring'] }, { phase: 3 }); g.on(/Storm Ring/, true); await g.play(0, 'Healing Melody');
      r.push([g.hp(0, 0), g.ps[1].discardPile.includes('Storm Ring'), g.ps[0].discardPile.includes('Healing Melody')]);
    }
    return r;
  },
  festmahl: async () => {
    const r = [];
    for (const ring of [false, true]) {
      const g = await game({ hand: ['Heavy Hit', 'Grand Feast'], heroes: [{ hp: 100, maxHp: 400, atk: 200, abil: [F3, SU3] }, { hp: 100, maxHp: 400 }] }, { hand: ring ? ['Storm Ring'] : [], heroes: [{ sup: [BIRD] }] }, { phase: 3 });
      g.on(/Heavy Hit/, 'equip-1-0-0', { kind: 'target' }); g.on(/Storm Ring|Grand Feast/, true); await g.play(0, 'Heavy Hit'); r.push([g.hp(0, 1), g.ps[1].discardPile.filter(c => c !== BIRD), g.ps[0].discardPile.slice().sort(), g.gs._spellNegatedByEffect ?? null]);
    }
    return r;
  },
  // 6) Pfeile auf Reaction-Attacks mit Schaden
  entrance: async () => {
    const r = [];
    for (const pfeil of [[], ['Angelfeather Arrow']]) {
      const g = await game({ hand: ['Skeleton Archer'], heroes: [{ abil: [x3('Summoning Magic')] }] }, { hand: ['Epic Entrance', ...pfeil], gold: 60, heroes: [{ name: DARGE, abil: [F3] }] }, { phase: 3 });
      g.on(/Epic Entrance|Angelfeather/, true); const log = []; const alt = g.e.actionDealCreatureDamage.bind(g.e); g.e.actionDealCreatureDamage = async (q, i, d, ...x) => { const v = await alt(q, i, d, ...x); if (q.name === 'Epic Entrance') log.push([d, v.dealt]); return v; };
      await g.play(0, 'Skeleton Archer', { hero: 0, slot: 0 }); r.push([log, g.ps[1].discardPile.slice().sort(), g.ps[1].heroes[0]._armedArrows ?? null]);
    }
    return r;
  },
  crasher: async () => {
    const r = [];
    for (const pfeil of [[], ['Angelfeather Arrow']]) {
      const g = await game({ hand: ['Heal'], heroes: [{ abil: [SU3] }, { hp: 900, maxHp: 1000 }] }, { hand: ['Party Crasher', ...pfeil], gold: 60, heroes: [{ atk: 100, abil: [F3] }] }, { phase: 3 });
      g.on(/^Heal/, 'hero-0-1', { kind: 'target' }); g.on(/Party Crasher|Angelfeather/, true); await g.play(0, 'Heal'); r.push([900 - g.hp(0, 1), g.ps[1].discardPile.slice().sort(), g.ps[1].heroes[0]._armedArrows ?? null]);
    }
    return r;
  },
  // 9 + 10) Darge: Arrow Slit zählt, ein negierter Arrow nicht
  darge: async () => {
    const r = {};
    for (const [k, hand] of Object.entries({ keiner: [], einer: ['Angelfeather Arrow'], slit: ['Angelfeather Arrow', 'Arrow Slit'], topaz: ['Magic Topaz'] })) {
      const g = await game({ hand: ['Heavy Hit', ...hand], gold: 90, heroes: [{ name: DARGE, abil: [F3] }] }, { heroes: [{ hp: 2000, maxHp: 2000 }] }, { phase: 3 }); g.on(/Heavy Hit/, 'hero-1-0', { kind: 'target' });
      g.on(/Angelfeather|Arrow Slit|Topaz/, true); await g.play(0, 'Heavy Hit'); r[k] = [2000 - g.hp(1, 0), g.ps[0].hand.length];
    }
    return r;
  },
  // 12) Wanted Poster zieht nicht für Opfer
  posterOpfer: async () => {
    const r = [];
    for (const poster of [null, POSTER]) {
      const g = await game({ hand: ['Soul Transmigration Ritual'], heroes: [{ abil: [MA3], sup: [poster, BIRD, BIRD] }, { sup: [BIRD] }, { hp: 0 }] }, {}, { phase: 3 });
      await g.play(0, 'Soul Transmigration Ritual'); r.push([g.ps[0].hand.length, g.ps[0].discardPile.filter(c => c === BIRD).length]);
    }
    return r;
  },
  // 13) … und nicht für Creatures, die der Gegner bei Tail Slap selbst besiegt; für das eigene Ziel schon
  posterTail: async () => {
    const r = [];
    for (const [opfer, ziel] of [[['equip-1-0-0'], 'hero-1-1'], [[], 'equip-1-0-0']]) {
      const g = await game({ hand: ['Tail Slap'], heroes: [{ atk: 100, abil: [F3], sup: [POSTER] }] }, { heroes: [{ sup: [BIRD] }, { hp: 2000, maxHp: 2000 }] }, { phase: 3 });
      g.on(/Defeat any number/, opfer, { kind: 'target' }); g.on(/Deal 1/, ziel, { kind: 'target' });
      await g.play(0, 'Tail Slap'); r.push([g.ps[0].hand.length, g.ps[1].discardPile]);
    }
    return r;
  },
  // 14) Time Distortion: bei genau 3 Deckkarten zieht Meditation eine der beiden anderen
  zeit: async () => {
    const g = await game({ hand: ['Time Distortion'], rawDeck: [BIRD, 'Meditation', BIRD, BIRD], discard: ['Fireball', 'Icebolt'], heroes: [{ abil: [MA3] }] }, {}, { phase: 3 });
    g.on(/Meditation/, 'mischen', { kind: 'optionPicker' }); g.on(/Meditation/, () => ({ selectedCards: [] }), { kind: 'cardGalleryMulti' });
    await g.play(0, 'Time Distortion'); return [g.gs.result ?? null, g.ps[0].hand.length > 0, g.ps[0].hand.length + g.ps[0].mainDeck.length + g.ps[0].discardPile.length + g.ps[0].deletedPile.length];
  },
  zeitNichts: async () => { const g = await game({ hand: ['Time Distortion'], rawDeck: [BIRD, BIRD, BIRD, 'Heal'], heroes: [{ hp: 300, abil: [MA3] }] }, {}, { phase: 3 }); await g.play(0, 'Time Distortion'); return g.ps[0].mainDeck.slice().sort(); },
  // 7) Dajan: Areas und Artifact Creatures aus dem Deck; veränderliche Kosten nicht
  dajan: async () => {
    const r = {};
    for (const karte of ["Smuggler's Pier", 'Pollution Spewer', 'Robird', 'Powder Keg', 'Beer', 'Book of Doom']) {
      const g = await game({ gold: 30, rawDeck: [BIRD, karte, BIRD], hand: [], heroes: [{ name: DAJAN, hp: 100, maxHp: 400 }] }, {}, { phase: 3 }); g.on(/Dajan/, karte, { kind: 'cardGallery' });
      const ok = await g.heroFx(0, 0);
      const wo = g.gs.areaZones[0].includes(karte) ? 'area' : [0, 1].find(p => g.ps[p].supportZones.flat(2).includes(karte)) ?? null;
      r[karte] = [ok !== false, wo, 30 - g.ps[0].gold, g.ps[0].mainDeck.length, g.ps[0].discardPile.length, g.e.cardInstances.filter(c => c.name === karte).length];
    }
    return r;
  },
  dajanDebt: async () => {
    const r = [];
    for (const gold of [5, -5]) {
      const g = await game({ gold, rawDeck: [BIRD, 'Debt-O-Tron Model Loan Shredder', BIRD], hand: [BIRD, BIRD], heroes: [{ name: DAJAN }] }, {}, { phase: 3 }); g.on(/Dajan/, 'Debt-O-Tron Model Loan Shredder', { kind: 'cardGallery' });
      await g.heroFx(0, 0); r.push([g.ps[0].supportZones.flat(2).length, g.ps[0].deletedPile.length, g.ps[0].hand.length]);
    }
    return r;
  },
  omikronText: async () => /from outside the game once per game/.test(DB['Omikron, the Faceless Illusionist'].effect),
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
