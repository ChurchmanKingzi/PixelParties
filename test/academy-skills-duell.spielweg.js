'use strict';
// Hilfsprozess zu `academy-skills-duell.test.js` (kein eigener Test): Academy-Skills in echten kleinen Partien (Funde aus Testrunde 8, 2.1.2027). Rowan ist Spieler 0.
const { game, out, errs } = require('./partie.spielweg.js');
const SK = require('../academy-skills');
const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c]));
const x3 = n => Array(3).fill(n), ALL = (o = {}) => ({ name: 'Zamorin, the Spice Rajah', abil: [x3('Destruction Magic'), x3('Summoning Magic'), x3('Magic Arts')], ...o });
/** Partie mit Skill für Rowan; `o.turns` = begonnene Züge [Rowan, Gegner]. */
const sz = async (id, a = {}, b = {}, o = {}) => {
  const g = await game({ heroes: [ALL(), {}, {}], ...a }, { heroes: [ALL(), {}, {}], ...b }, { phase: 3, ...o,
    mut: (g) => { g.gs.academyDuel = true; SK.setup(g.gs, { id, card: o.card }); SK.install(g.e); if (o.turns) g.gs.academySkill.turns = o.turns; if (o.mut) o.mut(g); } });
  g.k = g.gs.academySkill.used; return g;
};
/** Creatures auf der Brettseite `p`: Name, HP (null = unverletzt) und Hero. */
const brett = (g, p) => g.e.cardInstances.filter(c => c.zone === 'support' && g.e.physicalSide(c) === p).map(c => `${c.name}@${c.heroIdx} ${c.counters.currentHp ?? '-'}`).sort();
const naechster = async (g) => { await g.end(); await g.phase(3); };
const rockfall = async (g, pi, ziel) => { g.give(pi, 'Rockfall'); g.on(/Rockfall/, ziel, { kind: 'target' }); return g.play(pi, 'Rockfall', { hero: 0 }); };
const FEST = { st: { frozen: { duration: 3 } } };

const SZENEN = {
  // Called Turn: unverletzte und verletzte Creatures, Tokens, Artifact Creatures; Ausrüstung nicht
  calledTurn: async () => {
    const g = await sz('noor', {}, { heroes: [{ sup: ['Bird', 'Dragolfin', 'Robird'] }, { sup: ['Mummy Token', 'Pocket Catapult'] }, {}] }, { phase: 2, turns: [7, 7], start: false });
    await g.run(g.e.startTurn()); await g.settle();
    return [brett(g, 1), g.ps[1].heroes.map(h => h.hp), g.ps[0].heroes.map(h => h.hp), g.e.cardInstances.some(c => c.name === 'Pocket Catapult' && c.zone === 'support')];
  },
  // Straight In: Stufe, Status und Sperren wie bei jeder Beschwörung durch einen Effekt [Brett, liegt die Karte auf der Hand?]
  straightIn: async () => {
    const r = {}, GROSS = '3-Headed Giant';
    const zieh = async (k, heroes, karte, mut) => { const g = await sz('nathan', { heroes, rawDeck: ['Juice', karte, 'Juice', 'Juice'] }, {}, { phase: 2, start: false, mut }); await g.run(g.e.actionDrawCards(0, 2)); await g.settle(); r[k] = [brett(g, 0), g.ps[0].hand.includes(karte)]; };
    await zieh('ohne Stufe', [{}, {}, {}], GROSS); await zieh('nur Hero 2', [{}, {}, ALL()], GROSS);
    await zieh('alle Frozen', [FEST, FEST, FEST], 'Bird'); await zieh('ein Hero frei', [FEST, {}, FEST], 'Bird');
    await zieh('Beschwörungssperre', [{}, {}, {}], 'Bird', g => { g.ps[0].summonLocked = true; });
    return r;
  },
  // Encore nach Kontrolle [Seite 0, Seite 1, verbraucht]
  encore: async () => {
    const r = {};
    const g = await sz('marit', { hand: ['Bird'] }, { hand: ['Dark Gear'], gold: 40 }); await g.play(0, 'Bird', { hero: 0, slot: 0 }); await g.end();
    g.on(/Dark Gear/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Dark Gear', {}); const weg = g.e.cardInstances.find(c => c.name === 'Bird' && c.zone === 'support');
    r.marke = g.e.countExtraLives(weg.counters); await naechster(g); await rockfall(g, 0, `equip-1-${weg.heroIdx}-${weg.zoneSlot}`); r.beimGegner = [brett(g, 0), brett(g, 1), !!g.k.marit];
    const h = await sz('marit', { hand: ['Dark Gear'], gold: 40 }, { heroes: [ALL({ sup: ['Bird'] }), {}, {}] }, { phase: 2 }); h.on(/Dark Gear/, 'equip-1-0-0', { kind: 'target' }); await h.play(0, 'Dark Gear', {}); await h.phase(3);
    const mein = h.e.cardInstances.find(c => c.name === 'Bird' && c.zone === 'support'); await rockfall(h, 0, `equip-0-${mein.heroIdx}-${mein.zoneSlot}`); r.genommen = [brett(h, 0), brett(h, 1), !!h.k.marit];
    const a = await sz('marit', { hand: ['Robird'], gold: 40 }, {}, { phase: 2 }); await a.play(0, 'Robird', { hero: 0, slot: 0 }); await a.end(); await a.phase(3); await rockfall(a, 1, 'equip-0-0-0'); r.robird = [brett(a, 0), !!a.k.marit];
    return r;
  },
  // Old Money: bezahlter Preis; Reaction Artifacts und Preise je Ziel/Stufe, der Nachlass geht einmal vom Ganzen ab
  oldMoney: async () => {
    const r = {};
    for (const id of ['jessica', 'anni']) {
      const R = r[id] = {}, kosten = async (k, a, b, o, tun) => { const g = await sz(id, { gold: 40, ...a }, b, o); const v = g.ps[0].gold; await tun(g); R[k] = v - g.ps[0].gold; };
      await kosten('Spiky Armor', { hand: ['Spiky Armor'] }, { hand: ['Quick Attack'], heroes: [{ abil: [x3('Fighting')] }, {}, {}] }, { active: 1 }, async g => { g.on(null, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(1, 'Quick Attack', { hero: 0 }); });
      await kosten('Dark Gear L3', { hand: ['Dark Gear'] }, { heroes: [{ sup: ['3-Headed Giant'] }, {}, {}] }, { phase: 2 }, async g => { g.on(/Dark Gear/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Dark Gear', {}); });
      await kosten('Book of Doom ×2', { hand: ['Book of Doom'] }, {}, { phase: 2 }, async g => { g.on(/Book of Doom/, ['hero-1-0', 'hero-1-1'], { kind: 'target' }); await g.play(0, 'Book of Doom', {}); });
      const g = await sz(id, { hand: ['Flame Arrow'], deck: ['Flame Arrow'] }); g.ps[0].gold = 3; R.angebot = g.e._rxCanAfford(g.ps[0], g.e._rxArtefaktPreis(g.ps[0], 'Flame Arrow', DB['Flame Arrow'].cost), 'Flame Arrow');
      const halb = require('../cards/effects/_lolek-shared').halfCost; R.Lolek = halb(DB['Crocodile Race Boat'], g.e, 0); R.gegner = g.e._rxArtefaktPreis(g.ps[1], 'Flame Arrow', 5);
    }
    return r;
  },
  // Match Point wirkt auch auf Schaden, der „cannot be reduced or negated"
  matchPoint: async () => {
    const r = [];
    for (const karte of ['Icebolt', 'Rockfall', 'Piercer of Heavens']) for (const id of ['anni', 'rana']) {
      const g = await sz(id, { heroes: [{ abil: [x3('Destruction Magic'), x3('Fighting'), x3('Magic Arts')] }, {}, {}], hand: [karte], gold: 40 }, { heroes: [{ hp: 1000, maxHp: 1000 }, { hp: 0 }, { hp: 0 }] });
      g.on(null, 'hero-1-0', { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push(1000 - g.hp(1, 0));
    }
    return r;
  },
  // Hotfix: eine Potion aus dem Potion Deck geht dorthin zurück und wird von dort ersetzt [Hand, Main Deck, Potion Deck]
  hotfix: async () => {
    const g = await sz('junho', { hand: ['Blood Potion', 'Bird'], rawDeck: ['Juice', 'Juice'], potions: ['Blood Potion', 'Acid Vial', 'Acid Vial'] }, {}, { start: false });
    g.ps[0].potionDeck = ['Blood Potion', 'Acid Vial', 'Acid Vial'];
const zufall = Math.random; Math.random = () => 0.999;   // mischen ändert die Reihenfolge nicht
    try { await g.run(g.e.actionDrawFromPotionDeck(0, 1)); await g.settle(); } finally { Math.random = zufall; }
    return [g.ps[0].hand, g.ps[0].mainDeck, g.ps[0].potionDeck, !!g.k.junho];
  },
  // „Creatures you summon": wer beschwört, nicht wo sie landet; Artifact Creatures und Tokens zählen [HP, verbraucht]
  beschworen: async () => {
    const r = {}, hp = (g, p) => g.e.cardInstances.filter(c => c.zone === 'support' && g.e.physicalSide(c) === p).map(c => c.counters.currentHp ?? g.e.getEffectiveCardData(c).hp);
    for (const id of ['anni', 'baylee']) {
      const g = await sz(id, {}, { hand: ['Elusive Hind'] }, { active: 1 }); await g.play(1, 'Elusive Hind', { hero: 0, slot: 0 });
      const h = await sz(id, { hand: ['Elusive Hind'] }); await h.play(0, 'Elusive Hind', { hero: 0, slot: 0 });
      const a = await sz(id, { hand: ['Robird'], gold: 40 }, {}, { phase: 2 }); await a.play(0, 'Robird', { hero: 0, slot: 0 });
      r[id] = [hp(g, 0), !!g.k.baylee, hp(h, 1), hp(a, 0)];
    }
    const i = await sz('inya', { deck: ['Elusive Hind', 'Bird'], hand: ['Robird', 'Bird'], gold: 40 }, { hand: ['Elusive Hind'] }, { active: 1 }); await i.play(1, 'Elusive Hind', { hero: 0, slot: 0 }); const nachGegner = !!i.k.inya;
    await i.end(); await i.phase(2); await i.play(0, 'Robird', { hero: 1, slot: 0 }); const nachRobird = !!i.k.inya; await i.phase(3); await i.play(0, 'Bird', { hero: 2, slot: 0 });
    r.inya = [nachGegner, nachRobird, !!i.k.inya, brett(i, 0).filter(x => /^Bird/.test(x)).length];
    // Mummy Token: gelegt hat ihn der Spieler des Effekts
    const t = await sz('anni', { heroes: [{ sup: ['Mummy Token'] }, {}, {}] }), m = t.inst(0, 0, 0), sk = require('../cards/effects/mummy-token');
    await t.run(sk.onHeroEffect(t.e._createContext(m, {}))); await t.settle();
    r.mummy = t.e.cardInstances.filter(c => c.name === 'Mummy Token' && c !== m).map(c => [t.e.physicalSide(c), c.counters.currentHp ?? null]);
    return r;
  },
  // Split bietet nur an, was platziert werden darf, und ist sonst nicht verbraucht
  split: async () => {
    const r = {};
    for (const karte of ['Bird', 'Robird']) {
      const g = await sz('pippa', { hand: [karte], heroes: [ALL({ sup: [karte] }), {}, {}] }, { hand: ['Icebolt'] }, { active: 1 }); Object.assign(g.inst(0, 0, 0).counters, { currentHp: 300, maxHp: 300 });
      g.on(/Icebolt/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Icebolt', { hero: 0 }); r[karte] = [brett(g, 0).length, g.ps[0].hand.length, !!g.k.pippa, g.prompts.some(p => /Split/.test(p.title || ''))];
    }
    return r;
  },
  // Adjourned: der fünfte Gegnerzug fällt auch aus, wenn Rowans Zug davor übersprungen wurde [Spieler am Zug, Gegnerzüge]
  adjourned: async () => {
    const r = {};
    for (const skip of [false, true]) { const g = await sz('gideon', {}, {}, { phase: 2, turns: [4, 3], active: 1 }); if (skip) g.ps[0]._skipNextTurn = true; const z = []; for (let i = 0; i < 4; i++) { await g.end(); z.push(`${g.gs.activePlayer}:${g.gs.academySkill.turns[1]}`); } r[skip] = z.join(' '); }
    return r;
  },
  // Cold Open: alle Ziele der ersten Freeze-Karte, eine zweite nicht mehr [Dauer je Hero]
  coldOpen: async () => {
    const r = {}, dauer = g => g.ps[1].heroes.map(h => (h.statuses.frozen ? h.statuses.frozen.duration ?? 1 : 0));
    for (const id of ['freya', 'sunny']) { const g = await sz(id, { hand: ['Iceage'] }); g.on(/Iceage/, 'no', { kind: 'confirm' }); await g.play(0, 'Iceage', { hero: 0 }); r[id] = dauer(g); }
    const g = await sz('freya', { hand: ['Icebolt', 'Icebolt'] }); let z = 0; g.on(/Icebolt/, () => [`hero-1-${z}`], { kind: 'target', always: true }); r.nacheinander = [];
    for (; z < 2; z++) { await g.play(0, 'Icebolt', { hero: 0 }); r.nacheinander.push(dauer(g)[z]); await g.end(); await naechster(g); }
    return r;
  },
  // Denied: auch ein als Surprise ausgelöster Spell [Hero des Auslösers eingefroren?, verbraucht, Ablage; danach ein zweiter: negiert?]
  denied: async () => {
    const g = await sz('sammy', { hand: ['Rockfall'] }, { heroes: [{ abil: [x3('Decay Magic')], sur: 'Frost Rune' }, {}, {}] }); g.on(/Rockfall/, 'hero-1-0', { kind: 'target' }); g.on(/Frost Rune/, 'yes', { kind: 'confirm' });
    await g.play(0, 'Rockfall', { hero: 0 }); await g.settle(); return [!!g.ps[0].heroes[0].statuses.frozen, g.k.sammy, g.ps[1].discardPile.includes('Frost Rune'), (g.ps[1].surpriseZones[0] || []).length];
  },
  // Hop Wide: „summoned": nur bei einem Hero, der die Kopie selbst beschwören könnte
  hopWide: async () => {
    const r = {}, SM = { abil: [['Summoning Magic']] }, voll = { ...SM, sup: [null, 'Pollution Piranha', 'Pollution Piranha'] };
    for (const [k, h] of Object.entries({ frei: [SM, {}, {}], 'voll, anderer ohne Stufe': [voll, {}, {}], 'voll, anderer mit Stufe': [voll, {}, SM] })) {
      const g = await sz('inya', { heroes: h, hand: ['Burning Skeleton'], deck: ['Juice', 'Burning Skeleton'] }); await g.play(0, 'Burning Skeleton', { hero: 0, slot: 0 }); await g.settle(); r[k] = brett(g, 0).filter(x => /Burning/.test(x)).map(x => x.split(' ')[1]);
    }
    return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
