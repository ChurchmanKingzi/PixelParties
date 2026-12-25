'use strict';
// Hilfsprozess zu `abschluss-n23.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const fremd = (s) => ({ hero: 0, heroOwner: s, charmedOwner: s });
/** Wie oft gibt es die Karte (Hand, Deck, Ablage, Gelöscht, Brett beider Seiten)? */
const gesamt = (g, name) => g.ps.reduce((n, p) => n + [p.hand, p.mainDeck, p.potionDeck || [], p.discardPile, p.deletedPile, ...p.supportZones.flat(), ...(p.surpriseZones || [])].flat().filter(c => c === name).length, 0);
/** Coolness Stack von Spieler 0 (letzte = oberste). */
const mitStapel = (karten, a, b, o) => game({ area: WOW, ...a }, b, { ...o, mut: (g) => { for (const c of karten) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
const vomStapel = async (g) => { const r = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle(); return !!r; };
/** Sofortige Zusatzaktion (Coffee): die genannte Karte wählen, wenn sie angeboten wird. */
const sofort = (g, name) => g.on(/./, (ep) => ep.eligibleCards?.includes(name) ? { cardName: name, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[ep.ownerIdx].hand.indexOf(name) } : { cancelled: true }, { kind: 'heroAction' });

const SZENEN = {
  // Vinepire rechnet jeden Spell einzeln ab: spielt derselbe Hero mitten im Angriff einen weiteren (Grand Feast, Folgezauber von Victory Phoenix Cannon), bleibt die Heilung des äußeren erhalten
  vinepireInnen: async () => {
    const r = [];
    for (const gf of [0, 1]) { const g = await game({ hand: gf ? ['Quick Attack', 'Grand Feast'] : ['Quick Attack'], heroes: [{ hp: 100, atk: 200, abil: [KF, SU], sup: ['Vinepire'] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 });
      g.on(/^Quick/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(g.hp(0, 0)); }
    const V = 'Victory Phoenix Cannon', P = 'Phoenix Tackle', g = await game({ hand: [V, P], heroes: [{ hp: 250, abil: [DM], sup: ['Vinepire'] }] }, {}, { phase: 3 });
    g.on(/^Victory/, 'hero-1-0', { kind: 'target' }); g.on(/^Victory/, P, { kind: 'cardGallery' }); g.on(/^Phoenix/, 'hero-1-1', { kind: 'target' }); await g.play(0, V, { hero: 0 }); r.push(g.hp(0, 0), g.hp(1, 0), g.hp(1, 1));
    return r;
  },
  // Performance auf Hunting zählt als Kopie: Stufe 1 wird 2 (Übernahme, negiert), Stufe 2 wird 3 (Übernahme ohne Negation)
  huntingPerformance: async () => {
    const r = [], H = 'Hunting', P = 'Performance';
    for (const st of [[H], [H, P], [H, H, P]]) { const g = await game({ hand: ['Quick Attack'], heroes: [{ atk: 200, abil: [KF, st] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 });
      g.on(/^Quick/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); const i = g.inst(0, 0, 0); r.push([g.ps[0].hand.includes(BIRD), i?.name || null, !!i?.counters.negated]); }
    return r;
  },
  // „from outside the game" und „any Creature" bieten auch Karten ohne eigenes Skript an: Zauberschulen und Interference (Chuck, the Storyteller), Bird (Crestina, Omikron); [B] und [W] sind für Crestina derselbe Name
  ausserhalb: async () => {
    const r = [], S = 'Chuck, the Storyteller', C = 'Fairy Queen Crestina, the Creation Fairy', hat = (ep, l) => l.map(n => ep.cards.some(c => c.name === n));
    let g = await game({}, { hand: [S], heroes: [{ name: 'Chuck, the Crazy Veteran', hp: 50 }, { hp: 0 }, { st: { shielded: {} } }] }, { phase: 3 });
    g.on(/Ascension Bonus/, (ep) => { r.push(hat(ep, ['Destruction Magic', 'Support Magic', 'Interference', 'Fighting', 'Performance'])); return 'Support Magic'; }, { p: 1, always: true });
    await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, g.ps[1].heroes[0], 500, 'destruction_spell')); await g.settle(); r.push(g.ps[1].abilityZones[0].flat().length);
    g = await game({ heroes: [C] }, {}, { phase: 2 });
    g.on(/Choose 3 cards/, (ep) => { r.push(hat(ep, [BIRD, 'Magic Arts', C]), !!ep.distinctNames); return ['Pawn of Kings [B]', 'Pawn of Kings [W]', BIRD]; }, { p: 0 }); await g.end(); await g.end(); r.push(g.ps[0].hand.includes(BIRD));
    const O = 'Omikron, the Faceless Illusionist'; g = await game({ heroes: [O] }, {}, { phase: 2 }); g.on(/Omikron/, (ep) => { r.push(hat(ep, [BIRD, 'Archer'])); return BIRD; }, { kind: 'cardGallery' }); await g.heroFx(0, 0); r.push(g.sup(0)[0][0]);
    const { istGebaut } = require('../cards/effects/_loader'); r.push(Object.keys(require('./partie.spielweg.js').DB).filter(n => !istGebaut?.(n)).slice(0, 5));
    return r;
  },
  // Lifeforce Howitzer: umgehängt (Arms Trade, Inheritance Ceremony) schießt er im selben Zug kein zweites Mal, im nächsten wieder
  howitzerUmgehaengt: async () => {
    const r = [];
    for (const K of ['Arms Trade', 'Inheritance Ceremony']) { const g = await game({ hand: ['Healing Potion', 'Healing Potion', 'Healing Potion', K], heroes: [{ hp: 60, abil: K === 'Arms Trade' ? [SU] : [] }, { hp: 60, abil: K === 'Arms Trade' ? [] : [SU], sup: ['Lifeforce Howitzer'] }, null] }, {}, { phase: 2 });
      g.on(/^Healing/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Healing Potion'); r.push(g.hp(1, 0));
      g.on(/any number of cards/, 'equip-0-1-0', { kind: 'target' }); g.on(/Decrease/, { optionId: '0' }); await g.play(0, K, { hero: K === 'Arms Trade' ? 0 : 1 }); r.push(g.sup(0)[0].includes('Lifeforce Howitzer'));
      g.on(/^Healing/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Healing Potion'); r.push(g.hp(1, 0)); await g.end(); await g.end(); g.ps[0].heroes[0].hp = 60; g.on(/^Healing/, 'hero-0-0', { kind: 'target' }); g.on(/^Lifeforce/, 'hero-1-1'); await g.play(0, 'Healing Potion'); r.push(g.hp(1, 1)); }
    return r;
  },
  // Champion, the Eye of the Storm: „heal its HP completely" ist eine Heilung — Overheal Shock kehrt sie um, Lifeforce Howitzer schießt, Tarleinn's Floating Island lässt ziehen
  championHeilt: async () => {
    const r = [], E = 'Champion, the Eye of the Storm';
    for (const x of ['', 'Lifeforce Howitzer', 'Overheal Shock']) { const g = await game({ hand: [E], area: "Tarleinn's Floating Island", heroes: [{ name: 'Champion, the Stormbringer', hp: 100, sup: ['The Stormblade', x] }] }, {}, { phase: 2, mut: (g) => { const h = g.ps[0].heroes[0]; h.wiederbelebtAnzahl = 1; if (x === 'Overheal Shock') h.statuses.healReversed = { source: x, appliedBy: 1 }; } });
      g.on(/would take/, { selectedCards: [] }, { always: true }); await g.play(0, E, { hero: 0 }); r.push([g.hp(0, 0), g.ps[0].heroes[0].maxHp, g.hp(1, 0), zahl(g, /Floating Island/)]); }
    return r;
  },
  // Rick holt einen Hero, den Divine Gift of Death inzwischen auf 50 HP begrenzt hat, nicht mit mehr als 50 HP zurück; ohne Grenze mit genau denselben HP
  rickDeckel: async () => {
    const r = [], D = 'Divine Gift of Death';
    for (const mit of [1, 0]) { const g = await game({ hand: [D], heroes: [{ name: 'Rick, the Trigger Happy Undertaker', abil: [SU] }, { hp: 77 }, { hp: 0 }] }, {}, { phase: 2 });
      g.on(/^Rick/, 'hero-0-1', { kind: 'target' }); await g.heroFx(0, 0); if (mit) { g.on(/^Divine/, ['hero-0-1', 'hero-0-2'], { kind: 'target' }); await g.play(0, D, { hero: 0 }); await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: -1 }, g.ps[0].heroes[1], 90, 'artifact')); await g.settle(); }
      r.push(g.hp(0, 1)); await g.end(); await g.end(); r.push([g.hp(0, 1), g.ps[0].heroes[1].maxHp]); }
    return r;
  },
  // Gerrymander entscheidet auch bei Liberation, Gather Intel, Cyclson, Gravedigger, Meditation und Hunting („choose one", „may") für den Gegner
  gerrymanderWahl: async () => {
    const r = [], G = 'Gerrymander', wer = (g, re) => g.prompts.filter(p => re.test((p.title || '') + (p.msg || ''))).map(p => p.pi);
    let g = await game({ hand: ['Liberation'], discard: [BIRD], heroes: [{ abil: [SU] }] }, { heroes: [{ sup: [G, BIRD] }] }, { phase: 3 }); g.inst(1, 0, 1).originalOwner = 0;
    g.on(/one of the following/, { optionId: 'free' }, { p: 1 }); await g.play(0, 'Liberation', { hero: 0 }); r.push(wer(g, /one of the following/), g.sup(0)[0].includes(BIRD));
    g = await game({ hand: ['Meditation'], discard: ['Heal', 'Cure'], heroes: [{ abil: [SU] }] }, { heroes: [{ sup: [G] }] }, { phase: 3 }); await g.play(0, 'Meditation', { hero: 0 }); r.push(wer(g, /one of the following/));
    g = await game({ hand: ['Gather Intel'], heroes: [{ abil: [MA, DE, SU], sup: [G] }] }, { hand: [BIRD, 'Heal'] }, { phase: 3 }); await g.play(0, 'Gather Intel', { hero: 0 }); r.push(wer(g, /let .* draw 2/));
    g = await game({ heroes: [{ sup: [G, 'Cyclson'] }] }, {}, { phase: 2 }); await g.end(); r.push(wer(g, /one of the following/));
    g = await game({ hand: ['Gravedigger'], heroes: [{ abil: [SM], sup: [G] }] }, { discard: Array(9).fill(BIRD) }, { phase: 3 }); await g.play(0, 'Gravedigger', { hero: 0, slot: 1 }); r.push(wer(g, /your loss/));
    g = await game({ hand: ['Quick Attack'], heroes: [{ atk: 200, abil: [KF, ['Hunting']] }] }, { heroes: [{ sup: [BIRD, G] }] }, { phase: 3 }); g.on(/^Quick/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(wer(g, /Hunting/));
    return r;
  },
  // Deepsea Treasure bietet Reaction-Artifacts nicht zum sofortigen Spielen an, andere schon
  treasureReaktionen: async () => {
    const r = [], D = 'Deepsea Treasure';
    for (const deck of [['Tool Freezer', 'Boots of Hermes', 'Cheat Chair'], ['Tool Freezer', 'Treasure Chest', BIRD]]) { const g = await game({ hand: [D], deck, heroes: [{ abil: [SU] }] }, {}, { phase: 3 }); await g.play(0, D, { hero: 0 }); r.push(g.find(/right now/).map(p => p.ep.cards.map(c => c.name)), deck.every(n => g.ps[0].hand.includes(n))); }
    return r;
  },
  // „draw 2 cards" (Chuck, the Storyteller) und „draw 1 card" (Gabby, the Boarding Broad) sind Pflicht: bei leerem Deck verliert man wie bei jedem anderen Ziehen
  leeresDeck: async () => {
    const r = [], leer = (g) => { g.ps[0].mainDeck.length = 0; };
    let g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Chuck, the Storyteller', abil: [KF] }] }, {}, { phase: 3 }); leer(g); g.on(/^Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(g.over?.r || null);
    g = await game({ heroes: ['Gabby, the Boarding Broad'] }, {}, { phase: 2 }); leer(g); await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: -1 }, g.ps[0].heroes[0], 50, 'artifact')); r.push(g.over?.r || null);
    return r;
  },
  // Elixir of Immortality: nur was derselbe Schlag besiegt, steht zur Wahl — nicht, was erst der Folgezauber besiegt
  elixirErster: async () => {
    const r = [], E = 'Elixir of Immortality', V = 'Victory Phoenix Cannon', P = 'Phoenix Tackle';
    for (const zwei of [1, 0]) { const g = await game({ hand: zwei ? [V, P] : ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: [E], heroes: [{ sup: [BIRD, 'Archer'] }] }, { active: 1, phase: 2 }); await g.play(1, E); await g.end(); await g.phase(3);
      if (zwei) { g.on(/^Victory/, 'equip-1-0-0', { kind: 'target' }); g.on(/^Victory/, P, { kind: 'cardGallery' }); g.on(/^Phoenix/, 'equip-1-0-1', { kind: 'target' }); } else g.on(/^Fireball/, ['equip-1-0-0', 'equip-1-0-1'], { kind: 'target' });
      g.on(/Multiple targets/, 'Archer'); await g.play(0, zwei ? V : 'Fireball', { hero: 0 }); r.push(g.sup(1)[0].filter(Boolean), zahl(g, /Multiple targets/)); }
    return r;
  },
  // Stealthy Pursuit wird auch angeboten, wenn der Hero als Reaction Martyry, Barrier of Faith oder Reverse Prism benutzt
  pursuitReaktion: async () => {
    const r = [], S = 'Stealthy Pursuit';
    for (const K of ['Martyry', 'Barrier of Faith', 'Reverse Prism']) { const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: [K, S], heroes: [{ abil: [SU] }] }, { phase: 3 });
      g.on(/^Fireball/, K === 'Martyry' ? ['hero-1-1'] : ['hero-1-0', 'hero-1-1'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /^Stealthy/), g.ps[1].deletedPile.includes(S)]); }
    return r;
  },
  // Arms Trade: eine Future Tech Copy Device, die gerade Future Tech Gun ist, bringt deren 10 Gold
  tradeKopie: async () => {
    const C = 'Future Tech Copy Device', g = await game({ hand: [C, 'Arms Trade'], discard: ['Future Tech Gun'], heroes: [{ abil: [SU] }] }, {}, { phase: 2 });
    g.on(/Equip "Future/, { heroIdx: 1, slotIdx: 0, owner: 0 }); await g.play(0, C, { hero: 1 }); const v = g.ps[0].gold; await g.play(0, 'Arms Trade', { hero: 0 }); return [g.sup(0)[0].includes(C), g.ps[0].gold - v];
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
