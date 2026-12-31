'use strict';
// Hilfsprozess zu `runde2-mittel.test.js` (kein eigener Test): Fristen, Teleport und Gestalten der zweiten Fehlersuche vom 31.12.2026, gespielt als kleine Partien. Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic'), FI = x3('Fighting');
const GON = 'Gon, the Frostbringer', ZAM = 'Zamorin, the Spice Rajah', ALICE = 'Alice, the Puppeteer Girl';
const cp = (o) => JSON.parse(JSON.stringify(o));

const SZENEN = {
  // Cactus Creature lenkt eine Negierung vom Hero auf eine Creature um: sie endet wie direkt gelegt (Sparky Slime: 2 Zugenden, Null-Attack: 4)
  umgelenkt: async () => {
    const r = {};
    for (const [karte, wer] of [['Sparky Slime', GON], ['Quick Attack', 'Null, the Mage Slayer']]) {
      const g = await game({ hand: [karte], heroes: [{ name: wer, abil: [SU, FI] }, {}, {}] }, { heroes: [{ hp: 900, sup: ['3-Headed Giant'], sur: 'Cactus Creature' }, {}, {}] }, { phase: 3 });
      g.on(/Cactus/, 'yes', { kind: 'confirm' }); g.on(/Cactus/, 'equip-1-0-0', { kind: 'target' }); g.on(/./, 'hero-1-0', { p: 0, kind: 'target', always: true }); await g.play(0, karte, { hero: 0, slot: 0 });
      const v = [], i = g.inst(1, 0, 0); for (let k = 0; k < 6; k++) { v.push(i?.counters.negated ? 1 : 0); await g.end(); } r[karte] = v.join('');
    }
    return r;
  },
  // Golden Wings im Gegnerzug: die Negierung aus Necromancy endet trotzdem zu Beginn des eigenen Zuges
  goldenWings: async () => {
    const g = await game({ hand: ['Golden Wings'], gold: 40, discard: ['Haressassin'], heroes: [{ abil: [x3('Necromancy'), SU, SM] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { phase: 2 });
    g.on(/Necro/, 'Haressassin', { kind: 'cardGallery' }); await g.freeAbility(0, 0, 0); const X = g.e.cardInstances.find(i => i.name === 'Haressassin' && i.zone === 'support'); X.counters.maxHp = X.counters.currentHp = 500;
    await g.end(); await g.phase(3); g.on(/Golden Wings/, 'yes', { p: 0, kind: 'confirm', always: true }); g.on(/Fireball/, `equip-0-${X.heroIdx}-${X.zoneSlot}`, { p: 1, kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 });
    const vorher = !!X.counters.negated; await g.end(); return [vorher, !!X.counters.negated];
  },
  // Teleportation Powder: Fristen, die während der Abwesenheit enden, gelten nach der Rückkehr nicht weiter
  powder: async () => {
    const r = {}, P = 'Teleportation Powder';
    { const g = await game({ hand: [P], heroes: [{ abil: [FI] }, {}, {}] }, { hand: ['???, the Throne Robber'], deck: ['Stormkissed Waflav'], heroes: [{ name: '???, the Shapeshifter' }, {}, {}] }, { phase: 2, active: 1, turn: 4 });
      await g.run(g.e.performAscension(1, 0, '???, the Throne Robber', 0, { cheat: true })); await g.settle(); g.on(/Throne Robber/, 'Stormkissed Waflav', { kind: 'cardGallery' }); await g.heroFx(1, 0); const form = g.ps[1].heroes[0].name;
      await g.end(); g.on(/Teleportation/, 'hero-1-0', { kind: 'target' }); await g.play(0, P); await g.end(); await g.end(); r.robber = [form, g.ps[1].heroes[0].name]; }
    { const g = await game({ hand: [P], heroes: [{}, {}, {}] }, { hand: ['Cloud Pillow'], heroes: [{}, {}, {}] }, { phase: 2, active: 1, turn: 4 });
      g.on(/Cloud Pillow/, 'hero-1-0', { kind: 'target' }); await g.play(1, 'Cloud Pillow'); const an = Object.keys(g.ps[1].heroes[0].buffs || {}); await g.end(); g.on(/Teleportation/, 'hero-1-0', { kind: 'target' }); await g.play(0, P); await g.end(); await g.end(); await g.phase(2); r.pillow = [an, g.ps[1].heroes[0].name, Object.keys(g.ps[1].heroes[0].buffs || {})]; }
    return r;
  },
  // Fern als Artifact entgeht der Niederlage nach Golden Ankh nicht
  fernAnkh: async () => {
    const g = await game({ hand: ['Golden Ankh'], gold: 60, heroes: [{ name: 'Fern, the Liberated Fairy', hp: 0, abil: [FI] }, {}, {}] }, {}, { phase: 2 }); g.on(/Ankh/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Golden Ankh');
    const lebt = g.ps[0].heroes[0].hp; await g.heroFx(0, 0); const an = !g.ps[0].heroes[0].name; await g.end(); return [lebt > 0, an, g.ps[0].heroes[0].name, g.ps[0].heroes[0].hp];
  },
  // Karian taut nach Icy Slime des Gegners am Ende des nächsten Gegnerzugs auf; Statusschaden heilt sie mit dem Endbetrag (Bulwark Snake: 80, kein Schaden)
  karian: async () => {
    const K = 'Grand Inquisitor Karian', r = [];
    { const g = await game({ heroes: [{ name: K, abil: [FI] }, {}, {}] }, { hand: ['Icy Slime'], heroes: [{ name: 'Lord Mithuru, the Rotten Mastermind', abil: [DM, MA, SU] }, {}, {}] }, { phase: 3, active: 1, turn: 6 }); g.on(/Icy/, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(1, 'Icy Slime', { hero: 0 });
      const H = g.ps[0].heroes[0]; for (let k = 0; k < 4; k++) { r.push(H._karianSuspendedParalysis?.frozen || H.statuses.frozen ? 1 : 0); await g.end(); } }
    const g = await game({ heroes: [{}, { name: K, hp: 300, maxHp: 900, st: { poisoned: { stacks: 2, appliedBy: 1 } }, sup: ['Bulwark Snake'] }, {}] }, {}, { phase: 4 }); await g.end(); await g.end(); return [r.join(''), g.hp(0, 1)];
  },
  // Perfect Disguise auf eine Creature unter einem dauerhaft übernommenen Hero hält im Gegnerzug und endet danach
  disguise: async () => {
    const g = await game({ hand: ['Perfect Disguise', 'Bird'], gold: 60 }, { heroes: [{ abil: [SU] }, { sup: ['Haressassin'] }, {}] }, { phase: 2 }); await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { source: 'Paraseed Control' })); await g.settle(); await g.phase(3); await g.play(0, 'Bird', { hero: 0, heroOwner: 1, charmedOwner: 1, slot: 0 });
    const b = g.inst(1, 0, 0), s = () => !!b.counters.softUntargetable_by_opponent; await g.phase(4); g.on(/Disguise/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Perfect Disguise', {}); const r = [s()]; await g.end(); r.push(s()); await g.end(); r.push(s()); return r;
  },
  // Johanna halbiert die Umleitung VOR späteren Halbierern: 200er Attack auf Crying Seagulls → 50 am Ziel, 100 an ihr
  johanna: async () => {
    const r = [];
    for (const sup of [[], ['Crying Seagulls']]) { const g = await game({ heroes: [{ name: 'Johanna, Crusader of Light', hp: 450 }, { hp: 900, maxHp: 900, name: ALICE, sup }, {}] }, { hand: ['Attack'], heroes: [{ name: GON, atk: 200 }, {}, {}] }, { phase: 3, active: 1 }); g.on(/./, 'hero-0-1', { kind: 'target', always: true }); await g.play(1, 'Attack', { hero: 0 }); r.push([450 - g.hp(0, 0), 900 - g.hp(0, 1)]); }
    return r;
  },
  // Teleport: zwei gleiche Karten am Hero lassen keine Wirkung ohne Karte zurück; Water Golem, Pythia und Pseudonias Aufnahme folgen dem Hero
  teleport: async () => {
    const r = {}, tp = async (g, pi) => { g.give(pi, 'Teleport'); g.on(/^Teleport$/, [`hero-${pi}-0`, `hero-${pi}-1`], { kind: 'target' }); await g.phase(3); return g.play(pi, 'Teleport', { hero: 2 }); };
    { const g = await game({ hand: ['Phalanx Pike', 'Phalanx Pike'], gold: 99, heroes: [{ name: GON, atk: 40 }, { name: ZAM, atk: 40 }, { abil: [MA] }] }, {}, { phase: 2 }); for (const slot of [0, 1]) await g.play(0, 'Phalanx Pike', { hero: 0, slot }); const vor = g.ps[0].heroes[0].atk; await tp(g, 0); r.pike = [vor, g.ps[0].heroes.map(h => h.atk).slice(0, 2), !!g.ps[0].heroes[1]._skipAttackSurprises]; }
    { const K = 'Infallible Oracle Pythia', g = await game({ hand: [K], gold: 50, heroes: [{ abil: [SU] }, {}, {}] }, { heroes: [{ name: GON }, { name: ZAM }, { abil: [MA] }] }, { phase: 3 }); g.on(/Pythia/, 'hero-1-0', { kind: 'target', p: 0 }); await g.play(0, K, { hero: 0, slot: 0 }); await g.end(); await tp(g, 1); for (let i = 0; i < 6; i++) await g.end(); r.pythia = g.ps[1].heroes.map(h => h.hp > 0).slice(0, 2); }
    { const g = await game({ hand: ['Burning Finger'], heroes: [{ name: 'Pseudonia, the Skill Devourer', hp: 550, abil: [DM] }, { name: ZAM }, { abil: [MA] }] }, { heroes: [{ name: 'Ingo, Investor of Evil', hp: 100 }, {}, {}] }, { phase: 3 }); g.on(/Devour/i, 'yes', { p: 0 }); g.on(/Burning Finger/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Burning Finger', { hero: 0 }); await g.end(); await g.end(); await tp(g, 0); r.pseudonia = g.e.cardInstances.filter(c => c.counters?._gainedEffectOnly && c.owner === 0).map(c => [c.name, c.heroIdx]); }
    return r;
  },
  // Crown of The Emperor: Curse und Decisive Defeat wirken nach der Negierung wieder
  crown: async () => {
    const r = {};
    for (const c of ['Curse', 'Decisive Defeat']) { const g = await game({ hand: [c], gold: 300, heroes: [{ name: GON, atk: 100 }, { abil: [DM, MA, SM] }, { abil: [DC] }] }, { hand: Array(3).fill('Attack'), heroes: [{ sup: ['Crown of The Emperor'] }, {}, {}] }, { phase: 3 });
      g.on(/./, 'hero-0-0', { kind: 'target', p: 0, always: true }); await g.play(0, c, { hero: 1, attachHeroIdx: 0, attachOwner: 0 }) || await g.play(0, c, { hero: 2, attachHeroIdx: 0, attachOwner: 0 }); const z = () => Object.keys(g.ps[0].heroes[0].statuses || {}).join(), v = [z()];
      await g.end(); while (g.ps[1].hand.length < 4) g.give(1, 'Attack'); g.ps[1].hand.length = 4; g.on(/Crown/, 'equip-0-0-0', { kind: 'target', p: 1 }); await g.equip(1, 0, 0); v.push(z()); await g.end(); await g.end(); v.push(z()); r[c] = v; }
    return r;
  },
  // Monster Nest: weder Guard Change noch Alice legen eine zweite Creature in seine Zone
  nest: async () => {
    const g = await game({ hand: ['Bird'], deck: ['Bird'], heroes: [{ name: 'Alice, the Transfer Student', abil: [SU], sup: ['Monster Nest'] }, {}, {}] }, {}, { phase: 2 }); g.on(/Monster Nest/, 'Bird', { kind: 'cardGallery' }); await g.creature(0, 0, 0); await g.phase(3);
    const auf = await g.play(0, 'Bird', { hero: 0, slot: 0 }); await g.end(); return [auf, cp(g.sup(0)[0])];
  },
  // Gewonnene bzw. angenommene Hero-Effekte: Asar (Dangerous Knowledge), Cool Rescuer Monia (True Form); Fern nur aufgenommen gilt nicht als ausgerüstet
  gestalten: async () => {
    const r = {}, ASAR = 'Asar, the Ancestral Mentor', MONIA = 'Cool Rescuer Monia';
    { const g = await game({ hand: ['Burning Finger'], deck: ['Fighting', 'Toughness'], heroes: [{ abil: [DM] }, {}, {}] }, {}, { phase: 3 }); g.e.grantHeroEffect(0, 0, ASAR, {}); await g.run(g.e.finishGainedHeroEffects(0, 0)); await g.settle(); g.on(/Burning Finger/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Burning Finger', { hero: 0 }); r.asar = [g.find(/Asar/).length > 0, g.e.heldNimmtAbility(0, 0, 'Wealth', [[], [], []])]; }
    { const g = await game({ hand: ['True Form', MONIA, 'Beer', 'Beer', 'Beer'], heroes: [{ abil: [MA, SU] }, { sup: ['Archer'] }, {}] }, { heroes: [{ sup: ['Haressassin'] }, {}, {}] }, { phase: 2 }); g.on(/True Form/, MONIA); await g.play(0, 'True Form', { hero: 0 }); await g.end(); g.on(/Haressassin/, 'equip-0-1-0', { kind: 'target' }); await g.creature(1, 0, 0); r.monia = [g.ps[0].heroes[0].name, g.find(/Monia/).length > 0]; }
    { const g = await game({ hand: ['Burning Finger'], heroes: [{ name: 'Pseudonia, the Skill Devourer', hp: 550, abil: [DM] }, {}, {}] }, { hand: ['Icebolt'], heroes: [{ name: 'Fern, the Liberated Fairy', hp: 100 }, { abil: [DM] }, {}] }, { phase: 3 }); g.on(/Devour/i, 'yes', { p: 0 }); g.on(/Burning Finger/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Burning Finger', { hero: 0 }); const h = g.ps[0].heroes[0], v = h.hp; await g.end(); await g.phase(3); g.on(/Icebolt/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Icebolt', { hero: 1 }); r.fern = [h.gainedEffectNames, v - h.hp, !!h.statuses.frozen]; }
    return r;
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
