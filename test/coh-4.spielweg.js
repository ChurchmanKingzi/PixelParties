'use strict';
// Hilfsprozess zu `coh-4.test.js` (kein eigener Test): leichte Fehler aus Clash of Heroes in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s], birds = (n) => Array(n).fill('Bird');
const BIRD = 'Bird', KARIAN = 'Grand Inquisitor Karian', GON = 'Gon, the Frostbringer', ALICE = 'Alice, the Puppeteer Girl', CR = 'True Fairy Crestina, the Primordial Goddess', DAJAN = 'Legendary Explorer Dajan', ELIXIR = 'Elixir of Immortality';
const MA3 = x3('Magic Arts'), DM3 = x3('Destruction Magic'), F3 = x3('Fighting'), DE3 = x3('Decay Magic'), SU3 = x3('Support Magic'), SM3 = x3('Summoning Magic');
const KNIGHT = { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] };
const S = (x = {}) => ({ appliedTurn: 4, appliedBy: 1, ...x });
const zahl = (g, re) => g.find(re).length;
const fx = (g, p = 0) => (g.state[p].activeHeroEffects || []).length > 0;
const grau = (g, k) => (g.state[0].unactivatableArtifacts || []).includes(k);
const leuchtet = (g, k, h = 0) => !g.state[0].blockedSpells?.includes(k) && !!g.state[0].heroPlayableCards?.own?.[h]?.includes(k);
const nehmen = async (g, neu, seite, hi) => { await g.run(g.e.actionTakeHeroPermanently(neu, seite, hi, { sourceName: 'x', ohneSchutz: true })); await g.settle(); };
const sync = async (g) => { g.e.sync(); await g.settle(); };
const crestina = async (vorrat, hand, o = {}) => { const g = await game({ hand, gold: 30, heroes: [{ name: CR }], ...o }, {}, { phase: 2, mut: (x) => { x.ps[0].creationZone = [...vorrat]; vorrat.forEach(k => x.e._trackCard(k, 0, 'creationZone')); } }); await sync(g); return g; };
const ausVorrat = (g, k) => g.play(0, k, { handIndex: 0, fromCreation: true });

const SZENEN = {
  // Angebote, die etwas bewirken müssen
  gon: async () => { const r = []; for (const [k, o] of [[0, 1], [1, 0]]) { const H = [{}, {}, {}]; H[k] = { name: KARIAN, abil: [DE3, MA3] }; H[o] = { name: GON }; const g = await game({ hand: ['Icebolt'], heroes: H }, {}, { phase: 3 }); g.on(null, 'hero-0-' + k, { kind: 'target' }); await g.play(0, 'Icebolt', { hero: k }); const h = g.ps[0].heroes[k]; r.push((h.statuses?.frozen || h._karianSuspendedParalysis?.frozen)?.duration); } return r; },
  inya: async () => { const r = []; for (const sup of [birds(3), [...birds(3), '']]) { const g = await game({ hand: ['Burning Finger'], heroes: [{ name: 'Card Game Player Inya', abil: [DM3], sup }] }, {}, { phase: 3 }); await g.play(0, 'Burning Finger'); r.push(zahl(g, /Inya/), g.sup(0)[0][3] || ''); } return r; },
  inyaSperre: async () => { const g = await game({ hand: ['Burning Finger'], heroes: [{ name: 'Card Game Player Inya', abil: [DM3] }] }, {}, { phase: 3 }); g.ps[0].summonLocked = true; await g.play(0, 'Burning Finger'); return [zahl(g, /Inya/), g.ps[0].discardPile.length]; },
  andras: async () => { const r = {}; for (const k of ['Animal Training', 'Tail Slap']) { const g = await game({ hand: [k], heroes: [{ name: 'Andras, the Human Weapon', atk: 100, abil: [F3, SM3] }] }, { heroes: [{ hp: 900, maxHp: 900, sup: [BIRD] }, { hp: 900, maxHp: 900 }, { hp: 900, maxHp: 900 }] }, { phase: 3 }); g.on(new RegExp(k), 'no', { p: 1, always: true }); g.on(new RegExp(k), 'hero-1-0', { p: 0, kind: 'target' }); g.on(new RegExp(k), 'hero-1-1', { p: 0, kind: 'target' }); await g.play(0, k); r[k] = [0, 1, 2].map(i => 900 - g.hp(1, i)).concat(g.prompts.filter(p => p.pi === 1 && p.kind === 'target').length); } return r; },
  bartas: async () => { const g = await game({ hand: ['Dangerous Knowledge'], heroes: [{ name: 'Bomb Berserker Bartas', abil: [DM3, DE3], sup: birds(2) }] }, { heroes: [ALICE] }, { phase: 2 }); g.on(/Dangerous Knowledge/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Dangerous Knowledge'); g.on(/^Alice/, 'hero-1-1'); const v = g.hp(1, 1); const ok = await g.heroFx(0, 0); return [ok, v > g.hp(1, 1), zahl(g, /second target/)]; },
  aliceOrb: async () => { const r = []; for (const weg of [true, false]) { const g = await game({ heroes: [{ name: 'Beato, the Butterfly Witch', sup: [BIRD] }] }, { heroes: [{ name: ALICE, abil: [['Destruction Magic'], ['Summoning Magic']], sup: birds(3) }] }, { phase: 2 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await nehmen(g, 0, 1, 0); const o = () => (g.ps[0].heroes[0].ascensionOrbs || []).filter(x => x.collected).length; const v = o(); g.on(/Alice/, 'hero-1-1'); if (weg) r.push(await g.heroFx(0, 0, { charmedOwner: 1, heroOwner: 1 })); r.push(o() - v); } return r; },
  alex: async () => { const r = []; for (const o of [{}, KNIGHT]) { const g = await game({ hand: ['Toughness'], deck: ['Fighting'], heroes: [{ name: 'Alex, Trainer of Heroes' }] }, o, { phase: 2 }); await g.play(0, 'Toughness'); r.push(zahl(g, /Alex/) > 0); } return r; },
  kassaran: async () => { const r = []; for (const o of [{}, KNIGHT]) { const g = await game({ rawDeck: [BIRD, 'Icebolt', 'Icebolt', BIRD], heroes: [{ name: 'Kassaran, Seer of Everything' }] }, o, { phase: 2 }); g.ps[0].heroes[0]._kassaranDeclared = ['Icebolt']; g.ps[0].mainDeck.splice(0, g.ps[0].mainDeck.length, 'Icebolt', 'Icebolt', BIRD); if (o === KNIGHT) g.ps[0].hand.push('Icebolt'); await g.run(g.e.actionDrawCards(0, 1)); r.push(zahl(g, /Kassaran/)); } return r; },
  // Leuchten nur, wenn etwas passieren kann
  mizune: async () => { const r = []; for (const [sur, zu] of [['Booby Trap', false], ['Booby Trap', true], ['Aquatic Spear', true]]) { const g = await game({ heroes: [{ name: 'Silent Water Mizune', sur }] }, {}, { phase: 2 }); g.ps[0].drawLocked = zu; await sync(g); r.push(fx(g)); } return r; },
  omikron: async () => { const r = []; for (const zu of [false, true]) { const g = await game({ deck: birds(5), heroes: [{ name: 'Omikron, the Faceless Illusionist', abil: [SM3] }] }, {}, { phase: 2 }); g.ps[0].summonLocked = zu; await sync(g); r.push(fx(g)); } return r; },
  trade: async () => { const r = []; for (const o of [{}, KNIGHT]) { const g = await game({ heroes: [{ abil: [x3('Trade')] }] }, o, { phase: 2 }); r.push(await g.freeAbility(0, 0, 0)); } return r; },
  cure: async () => {
    const r = {}; const auf = async (k, ich, er) => { const g = await game({ hand: ['Cure'], heroes: ich }, er, { phase: 2 }); r[k] = [leuchtet(g, 'Cure'), await g.play(0, 'Cure')]; };
    const gift = { poisoned: S({ stacks: 1 }) }, W = { abil: [SU3] };
    await auf('verbündeter', [W, { st: gift }], {}); await auf('nurNutzer', [{ ...W, st: gift }], {}); await auf('unheilbar', [W, { st: { frozen: S({ unhealable: true, duration: 3 }) } }], {});
    return r;
  },
  beer: async () => { const r = []; for (const st of [{ poisoned: S({ stacks: 1 }) }, { frozen: S({ unhealable: true, duration: 3 }) }, null]) { const g = await game({ hand: ['Beer'], gold: 20, heroes: [{}, { st }] }, {}, { phase: 2 }); r.push(grau(g, 'Beer')); } return r; },
  leereHaende: async () => { const r = []; for (const hand of [[BIRD], []]) { const g = await game({ hand: ['Slow', 'Rain of Spores'], heroes: [{ abil: [DE3] }] }, { hand }, { phase: 3 }); r.push(leuchtet(g, 'Slow'), leuchtet(g, 'Rain of Spores')); } const g = await game({ hand: ['Rain of Spores'], heroes: [{ abil: [DE3] }] }, {}, { phase: 3 }); r.push(leuchtet(g, 'Rain of Spores')); g.ps[0].hand.splice(0, 9, 'Rain of Spores'); await sync(g); r.push(leuchtet(g, 'Rain of Spores')); return r; },
  soulShardBa: async () => { const g = await game({ discard: ['Soul Shard Ba'], hand: ['Quick Attack'], heroes: [{ abil: [['Necromancy'], SM3, ['Adventurousness', 'Adventurousness']] }, { abil: [['Adventurousness', 'Adventurousness'], ['Fighting']] }] }, {}, { phase: 2 }); await g.freeAbility(0, 0, 0); await g.phase(3); const an = () => (g.state[0].activatableAbilities || []).map(a => a.heroIdx); const vor = an(); await g.play(0, 'Quick Attack', { hero: 1 }); return [vor, an(), await g.ability(0, 1, 0), await g.ability(0, 0, 2)]; },
  // Dajan
  dajan: async () => { const r = {}; for (const [k, x] of [['Secret Blue Spice', {}], ['Secret Spice Jar', {}], ['Open Invitation', { hand: ['Dajan, Conqueror of the Treasure Cave'] }], ['Difficulty Lever', { hand: ['Heal'] }], ['Mysterious Core', {}]]) { const g = await game({ gold: 50, hand: x.hand || [], rawDeck: [BIRD, k, BIRD], heroes: [{ name: DAJAN }, { hp: 100 }] }, {}, { phase: 3 }); const an = fx(g); let angebot = null; g.on(/Dajan/, (ep) => { angebot = (ep.cards || []).map(c => c.name); return 'no'; }, { kind: 'cardGallery' }); await g.heroFx(0, 0); r[k] = [an, !!angebot?.includes(k)]; } return r; },
  dajanSteroids: async () => { const g = await game({ gold: 50, rawDeck: [BIRD, 'Giga Steroids', BIRD], heroes: [{ name: DAJAN }, { abil: [['Adventurousness', 'Adventurousness']] }] }, {}, { phase: 3 }); g.on(/Dajan/, 'Giga Steroids', { kind: 'cardGallery' }); const ok = await g.heroFx(0, 0); const G = g.ps[0].gold; return [ok, g.gs.currentPhase, await g.ability(0, 1, 0), g.ps[0].gold > G, g.ps[0].discardPile]; },
  // Opfer und Wahl
  sabrina: async () => { const r = []; const voll = birds(3); for (const [h0, h1] of [[voll, [BIRD, '3-Headed Giant']], [[BIRD, BIRD], ['3-Headed Giant']], [[BIRD, '3-Headed Giant', BIRD], []]]) { const g = await game({ rawDeck: ['Quick Attack', 'Water Golem', BIRD], heroes: [{ name: 'Sabrina, the Psychic Witch', sup: h0 }, { sup: h1 }] }, {}, { phase: 2 }); let opfer = null; g.on(/Sabrina/, (pt) => { opfer = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return 'no'; }, { kind: 'target' }); await g.heroFx(0, 0); r.push(opfer); } return r; },
  elixir: async () => {
    const r = [];
    for (const wahl of ['0', '1']) {
      const g = await game({ hand: [ELIXIR], gold: 40, heroes: [{ sup: ['Haressassin'] }, { sup: ['Haressassin'] }] }, { hand: ['Whirlwind Strike'], heroes: [{ atk: 300, abil: [F3, DM3, DE3] }] }, { phase: 2 });
      await g.play(0, ELIXIR); await g.end(); await g.phase(3); g.on(/Whirlwind Strike/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); g.on(/^Elixir/, wahl, { kind: 'optionPicker' }); await g.play(1, 'Whirlwind Strike'); r.push(g.sup(0).map(z => z[0]));
      if (wahl === '0') r.push((g.prompts.find(p => p.kind === 'optionPicker')?.ep.options || []).map(o => o.label));
    }
    return r;
  },
  drain: async () => {
    const r = {}; const auf = async (k, hp, hand, held = {}) => { const g = await game({ hand: ['Energy Drain'], heroes: [{ hp, maxHp: 400, abil: [DM3, SU3], ...held }] }, { hand, gold: 40, heroes: [{ sup: [BIRD] }] }, { phase: 3 }); const v = [0, 1, 2].map(i => g.hp(1, i)); await g.play(0, 'Energy Drain'); r[k] = [g.hp(0, 0) - hp, ...v.map((x, i) => x - g.hp(1, i)), g.hp(1, 0, 0)]; };
    await auf('normal', 150, []); await auf('teil', 350, []); await auf('voll', 400, ['Storm Ring']); await auf('ring', 150, ['Storm Ring']); await auf('ida', 150, [], { name: 'Ida, the Adept of Destruction' });
    return r;
  },
  // Crestinas Vorrat: die gespielte Karte liegt nicht auf der Hand
  vorrat: async () => {
    const r = {}; let g;
    g = await crestina(['Play Money'], ['Robird']); r.money = [grau(g, 'Play Money'), await ausVorrat(g, 'Play Money'), g.ps[0].creationZone.length];
    g = await crestina(['Play Money'], []); r.moneyLeer = [grau(g, 'Play Money'), await ausVorrat(g, 'Play Money')];
    g = await crestina(['Play Money'], ['Play Money']); r.moneyBeide = [grau(g, 'Play Money'), await ausVorrat(g, 'Play Money')];
    g = await crestina(['Shard of Chaos'], [], { discard: [BIRD] }); r.shardLeer = [grau(g, 'Shard of Chaos'), await ausVorrat(g, 'Shard of Chaos')];
    g = await crestina(['Wheels'], ['Wheels']); let platz = null; g.on(/Wheels/, (ep) => { platz = ep.eligibleIndices || null; return 'Wheels'; }, { kind: 'forceDiscardCancellable' }); g.on(/Wheels/, 'draw4', { kind: 'optionPicker' }); r.wheels = [await ausVorrat(g, 'Wheels'), g.ps[0].creationZone.length, g.ps[0].hand.length, g.ps[0].deletedPile];
    g = await crestina(['Magic Cobalt'], [BIRD], { heroes: [{ name: CR, hp: 200 }] }); r.gem = [await ausVorrat(g, 'Magic Cobalt'), g.find(/keep/i).length > 0];
    g = await crestina(['Giga Steroids'], []); r.steroids = [await ausVorrat(g, 'Giga Steroids'), g.ps[0].creationZone.length, !!g.ps[0].onSteroids];
    g = await crestina(["Smuggler's Pier"], []); r.pier = [await ausVorrat(g, "Smuggler's Pier"), g.ps[0].creationZone.length, g.gs.areaZones[0]];
    g = await crestina(['Staff of Uncontrollable Destruction'], ['Staff of Uncontrollable Destruction']); r.stab = [await ausVorrat(g, 'Staff of Uncontrollable Destruction'), g.ps[0].creationZone.length, g.ps[0].hand.length, g.ps[0].discardPile];
    return r;
  },
  shards: async () => { const g = await game({ hand: ['Shard of Chaos', 'Shard of Chaos'], discard: ['Wheels'] }, {}, { phase: 2 }); return [grau(g, 'Shard of Chaos'), await g.play(0, 'Shard of Chaos')]; },
  // Ziele, Pflichtwahl, Kontrollwechsel
  holy: async () => { const r = []; for (const name of ['Ida, the Adept of Destruction', 'Zamorin, the Spice Rajah']) { const g = await game({ hand: ['Holy Selection'], heroes: [{ name, abil: [DM3, SU3] }, { abil: [['Necromancy']] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 2 }); g.inst(1, 0, 0).counters._summonedByNecromancy = true; await g.run(g.e.actionStealCreature(0, g.inst(1, 0, 0), { sourceName: 'x' })); await g.phase(3); let ids = null; g.on(/Holy Selection/, (pt) => { ids = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return ids.slice(-1); }, { kind: 'target' }); await g.play(0, 'Holy Selection'); r.push(ids); } return r; },
  chain: async () => { const g = await game({ hand: ['Chain Lightning'], heroes: [{ abil: [DM3] }] }, {}, { phase: 3 }); const v = [0, 1, 2].map(i => g.hp(1, i)); g.on(/Chain/, 'cancel', { kind: 'chainTargetPick' }); await g.play(0, 'Chain Lightning'); return v.map((x, i) => x > g.hp(1, i)); },
  unsichtbar: async () => { const g = await game({}, { heroes: [{ sup: ['Invisibility'], st: { invisible: true } }, {}, null] }, { phase: 3 }); await nehmen(g, 0, 1, 1); return [g.sup(1)[0][0], !!g.ps[1].heroes[0].statuses.invisible]; },
  gulde: async () => { const g = await game({ gold: 0, heroes: [{ name: 'Güldefaber, the King of Dwarfs' }], hand: ['Giga Steroids'] }, {}, { phase: 2 }); g.ps[0].gold = 6; await g.play(0, 'Giga Steroids'); await g.phase(3); const a = await g.heroFx(0, 0), b = await g.heroFx(0, 0); return [a, b, g.ps[0].gold]; },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
