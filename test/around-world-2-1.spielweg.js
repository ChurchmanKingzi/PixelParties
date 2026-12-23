'use strict';
// Hilfsprozess zu `around-world-2-1.test.js` (kein eigener Test): schwere Fehler aus „Around the World 2" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts');
const TAIO = "Taio, Absorber of the Mountain's Heart", TEMP = 'Tempeluna, the Convergence Fairy', DOG = 'Mischief Militia - Chilly Dog', SNOW = 'Mischief Militia - Colored Snow';
const FROST = { frozen: { appliedTurn: 4, appliedBy: 1, duration: 5 } };
const zahl = (g, re) => g.find(re).length;
const schaden = async (g, von, seite, hero, wieviel) => { await g.run(g.e.actionDealDamage({ name: 'x', owner: von, heroIdx: 0 }, g.ps[seite].heroes[hero], wieviel, 'other')); await g.settle(); };
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());

const SZENEN = {
  androphobia: async () => {
    const r = [];
    for (const [karte, abil] of [['Quick Attack', KF], ['Fireball', DM]]) {
      const g = await game({ hand: [karte], heroes: [{ abil: [abil] }] }, { hand: ['Androphobia'], heroes: [{ abil: [[...DE, 'Decay Magic']] }] }, { phase: 3 });
      g.on(/^Androphobia/, 'yes', { p: 1, kind: 'confirm' }); g.on(/^Androphobia/, 'hero-0-0', { p: 1, kind: 'target' }); g.on(new RegExp(karte), 'hero-1-1', { kind: 'target' });
      await g.play(0, karte); r.push([g.ps[0].discardPile.includes(karte), g.inv.length]);
    }
    return r;
  },
  cardinal: async () => {
    const g = await game({ heroes: [{ abil: [KF, SM] }], discard: ['Rebelliokai Terror Tengu'], hand: ['Tengu Windstorm'] }, { heroes: [{ sup: ['Cardinal Beast Baihu', 'Bird'] }] }, { phase: 3 });
    const i = g.inst(1, 0, 0); i.counters._cardinalImmune = true;   // wie nach der echten Beschwörung
    let ids = null; g.on(/Tengu Windstorm/, (pt) => { ids = pt.validTargets.map(t => t.id); return ['equip-1-0-1']; }, { kind: 'target' });
    await g.play(0, 'Tengu Windstorm'); return [!!ids && ids.includes('equip-1-0-0'), !!ids && ids.includes('equip-1-0-1'), !!g.inst(1, 0, 0)];
  },
  interception: async () => {
    const lauf = async (karte, p1, phase) => {
      const g = await game({ hand: ['Chaorc Interception'], heroes: [{ sup: ['Chaorc Cannon Fodder', 'Chaorc Ruin Mourner', 'Bird'] }, {}] }, { gold: 30, ...p1 }, { active: 1, phase });
      g.on(new RegExp(karte), karte === 'Poisoned Meat' ? 'equip-0-0-2' : 'hero-0-1', { kind: 'target' }); await g.play(1, karte); return zahl(g, /^Chaorc Interception/) > 0;
    };
    return [await lauf('Quick Attack', { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, 3), await lauf('Poisoned Meat', { hand: ['Poisoned Meat'] }, 2)];
  },
  smuggler: async () => {
    const g = await game({ gold: 0, heroes: [{ sup: ['Dirty Smuggler'] }] }, { heroes: [{ sup: ['Dirty Smuggler'] }], hand: ['Elixir of Quickness'], gold: 0 }, { active: 1 });
    g.ps[0].gold = g.ps[1].gold = 0; await g.play(1, 'Elixir of Quickness'); return zahl(g, /Dirty Smuggler/);
  },
  firstContact: async () => {
    const r = [];
    for (const [n, off] of [['Nimble Monkee', 0], ['Queen of Kings [W]', -3], ['Icy Slime', 0]]) {
      const g = await game({ hand: ['First Contact', n, n, n], heroes: [{ abil: [SM, MA] }, { abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3 });
      if (off) g.ps[0]._handLevelOffsetsTransient = { 1: off };
      await g.play(0, n); r.push([zahl(g, /^First Contact/) > 0, g.sup(0).flat().filter(x => x === n).length]);
    }
    return r;
  },
  projector: async () => {
    const D = 'Idej Lord Daiyo', opp = () => ({ heroes: [{ name: D }], hand: ['Idej Projector', 'Idej Projection'], gold: 20 });
    const g = await game({ heroes: [{ abil: [SM], sup: ['Elven Archer'] }] }, opp(), { phase: 2 }); g.on(/^(?!Idej)/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0);
    const g2 = await game({ heroes: [{ abil: [SM] }], hand: ['Bird'] }, opp(), { phase: 3 }); await g2.play(0, 'Bird');
    return [zahl(g, /Projector/), zahl(g2, /Projector/)];
  },
  dog: async () => {
    const r = [];
    for (const dog of [false, true]) {
      const g = await game({ heroes: [{ name: 'Jean, the Pillaging Knight', st: FROST }, { name: 'Layn, Defender of Deri', st: FROST }, { sup: dog ? [DOG] : [] }] }, {});
      const { frostStumm } = require('../cards/effects/_hooks');
      const vor = g.ps[1].discardPile.length; await g.run(g.e.actionMillCards(1, 1, { source: 'x' })); await g.settle();
      r.push([frostStumm(g.e, g.ps[0].heroes[0]), g.ps[1].discardPile.length - vor]);
    }
    return r;
  },
  schnee: async () => {
    const lauf = async (potions, p1 = {}) => {
      const g = await game({ hand: ['Snow Cannon', 'Elixir of Quickness'], gold: 30, potions, heroes: [{ sup: [SNOW] }] }, { heroes: [{ sup: ['Bird'], ...p1 }] }, { phase: 2 });
      g.ps[0].potionDeck = [...potions];
      g.on(/Snow Cannon/, 'hero-1-0', { kind: 'target' }); const deck = g.ps[0].mainDeck.length; await g.play(0, 'Snow Cannon');
      return [g.ps[0].discardPile.includes('Snow Cannon'), g.ps[0].hand.includes('Elixir of Quickness'), g.ps[0].deletedPile, deck - g.ps[0].mainDeck.length, g.ps[0].hand.length, g.ps[0].potionsUsedThisTurn || 0];
    };
    return [await lauf(['Elixir of Quickness']), await lauf(['Potion of Greed', 'Healing Potion', 'Acid Vial'])];
  },
  piranha: async () => {
    const r = [];
    for (const rest of [0, 1]) {
      const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DE], sup: ['Pollution Piranha'] }] }, {}, { phase: 3 }); g.ps[0].hand.length = 1 + rest;
      g.on(/Icebolt/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, 'Icebolt'); r.push([zahl(g, /Pollution Piranha/), g.ps[0].discardPile.includes('Icebolt'), g.ps[0].deletedPile, g.warn.length]);
    }
    return r;
  },
  vinny: async () => {
    const r = [];
    for (const [k, abil, phase] of [['Arcane Lamp', KF, 2], ['Burned Contract', KF, 2], ['Icy Grave', DE, 3], ['Sun Beam', DM, 3]]) {
      const g = await game({ heroes: [{ name: 'Tri Fecta, the Puppet Master', sup: ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'] }, { sup: ['Bird'] }] }, { gold: 50, hand: [k], heroes: [{ abil: [abil, DM] }] }, { phase: 2 });
      await g.creature(0, 0, 2); await g.end(); if (phase === 3) await g.phase(3); const gold = g.ps[1].gold;
      g.on(/Vinny/, 'yes', { p: 0, always: true }); g.on(new RegExp(k), 'equip-0-1-0', { kind: 'target', always: true });
      await g.play(1, k); r.push([zahl(g, /Vinny/) > 0, g.ps[1].hand.includes(k), !!g.inst(0, 1, 0), gold > g.ps[1].gold]);
    }
    return r;
  },
  waechter: async () => {
    const BR = 'Mischief Militia - Bear Rider', r = [];
    for (const [k, abil] of [['Sculpture Guards', 'Support Magic']]) {
      const g = await game({ hand: [k, k], heroes: [{ st: FROST }, { abil: [x3(abil)] }] }, { heroes: [{ sup: [BR, BR] }] }, { active: 1, phase: 2 });
      g.on(new RegExp(k), 'no'); await g.creature(1, 0, 0); await g.creature(1, 0, 1); r.push(g.find(new RegExp(`^${k}.*Activate`)).length);
    }
    return r;
  },
  theft: async () => {
    const ST = 'Sculpture Theft', g = await game({ hand: ['Bird', ST], heroes: [{ abil: [MA, DE] }] }, { hand: ['Snowstorm Mischief'], heroes: [{}, { abil: [DE] }] }, { phase: 3 });
    await klau(g, 0, 1, 0); await g.play(0, 'Bird', { hero: 0, slot: 0, heroOwner: 1, charmedOwner: 1 }); await g.end(); await g.phase(3); await g.play(1, 'Snowstorm Mischief', { hero: 1 });
    return [g.sup(1)[0][0], g.ps[0].hand.includes('Bird') || g.sup(0).flat().includes('Bird'), g.inv.filter(x => /Zone/.test(x)).length];
  },
  smugness: async () => {
    const g = await game({ heroes: [{ name: TAIO, hp: 50, abil: [x3('Smugness')] }, {}, {}] }, {}); g.on(/Smugness/, 'hero-1-1'); await schaden(g, 1, 0, 0, 300);
    const p = await game({ heroes: [{ name: TAIO, abil: [['Smugness']] }] }, { heroes: [{ name: TAIO, abil: [['Smugness']] }] });
    p.on(/Smugness/, 'hero-1-0', { p: 0, always: true }); p.on(/Smugness/, 'hero-0-0', { p: 1, always: true }); await schaden(p, 1, 0, 0, 8);
    return [g.hp(1, 1), g.hp(0, 0), Math.min(p.hp(0, 0), p.hp(1, 0))];
  },
  toedlich: async () => {
    const g = await game({ heroes: [{ hp: 30, sup: ['The Stormblade'] }] }, { hand: ['Bird', 'Beer'] }); let gemischt = 0; const alt = g.e.shuffleDeck.bind(g.e); g.e.shuffleDeck = (pi, ...a) => { if (pi === 1 && g.ps[1].mainDeck.includes('Bird')) gemischt++; return alt(pi, ...a); };
    await schaden(g, 1, 0, 0, 100);
    const p = await game({ heroes: [{ name: 'Monsieur Pete, the Booty Raider', hp: 30 }] }, {}); await schaden(p, 1, 0, 0, 100);
    return [gemischt > 0, g.ps[1].hand.length, zahl(p, /Monsieur Pete/)];
  },
  tempeluna: async () => {
    const JE = 'Jenny, the Class Fairy', MY = 'Maya, the Nature Fairy';
    const g = await game({ hand: [JE, MY], heroes: [{ name: TEMP, abil: [DM] }] }, {}); g.on(/Choose a "Fairy"/, JE); await g.heroFx(0, 0); await g.end(); await g.end();
    g.on(/Hero Effect/, 'effect-0'); g.on(/Choose which effect/, 'attach'); g.on(/Choose a "Fairy"/, MY); await g.heroFx(0, 0);
    const angelegt = g.sup(0)[0];
    g.ps[0].heroes[0].ascensionStack = g.ps[0].heroes[0].ascensionStack || ['Luna, the Flame Fairy']; const r = await g.run(g.e.performDescend(0, 0, { source: 'x', sourceOwner: 1 })); await g.settle();
    return [angelegt, g.ps[0].heroes[0].name === TEMP ? `kein Abstieg ${JSON.stringify(r)}` : 'abgestiegen', g.ps[0].heroes[0].gainedEffectNames || null, g.sup(0)[0]];
  },
  bombe: async () => {
    const g = await game({ heroes: [{ sup: ['Time Bomblebee', 'Bird'] }] }, {}); const i = g.inst(0, 0, 0); i.counters.bombCounters = 1; i.counters._damageDestroyImmune = true;
    const namen = () => g.e.getSacrificableCreatures(0).map(c => c.cardName); const mit = namen(); i.counters.negated = { appliedTurn: 5 }; const still = namen(); return [mit, still];
  },
  wolf: async () => {
    const W = 'Wolflesia, the Canine Flower', RA = 'Rafflesia, the Poison Princess';
    const g = await game({ hand: ['Icebolt'], deck: [RA], heroes: [{ sup: [W] }] }, { heroes: [{ sur: 'Booby Trap', abil: [DM] }] }, { phase: 2 });
    await g.creature(0, 0, 0); const i = g.inst(0, 0, 0); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); const hp = g.hp(0, 0, 0);
    await g.play(0, 'Icebolt', { hero: 0, viaCreatureInstId: i.id }); return [g.hp(0, 0), hp - g.hp(0, 0, 0), g.gs._spellCasterCreature === undefined];
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
