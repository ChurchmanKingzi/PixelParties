'use strict';
// Hilfsprozess zu `runde2-mittel.test.js` (kein eigener Test): Handkarten, Aktionen und Anzeige der zweiten Fehlersuche vom 31.12.2026, gespielt als kleine Partien. Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic'), FI = x3('Fighting');
const GON = 'Gon, the Frostbringer', ZAM = 'Zamorin, the Spice Rajah', ALICE = 'Alice, the Puppeteer Girl';
const cp = (o) => JSON.parse(JSON.stringify(o));

const SZENEN = {
  // Zwei gleiche Spells, einer gesenkt: Celia, Shamanic Curse, Learning und Necromancy sehen die richtige Kopie
  kopien: async () => {
    const r = {};
    { const g = await game({ hand: ['Fireball', 'Fireball', 'Bird'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }, {}, {}] }, { heroes: [{ sup: ['Celia, the Class Clown'] }, {}, {}] }, { phase: 3 }); g.e.handRabattBisZugende(g.ps[0], 1, 1); await g.settle(); await g.play(0, 'Fireball', { hero: 0, handIndex: 0 }); r.celia = g.hp(1, 0); }
    { const N = 'Shamanic Curse', g = await game({ hand: [N, 'Bird', N], heroes: [{ abil: [['Decay Magic']] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { phase: 3, active: 1 }); g.e.handRabattBisZugende(g.ps[0], 2, 1); await g.settle(); g.on(/Fireball/, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(1, 'Fireball', { hero: 0 }); r.kette = [g.ps[0].hand, g.ps[0]._handLevelOffsetsTransient || {}]; }
    { const g = await game({ hand: ['Fireball', 'Fireball', 'Burning Finger'], heroes: [{ abil: [['Destruction Magic'], x3('Learning')] }, {}, {}] }, {}, { phase: 3 }); g.e.handRabattBisZugende(g.ps[0], 1, 1); await g.settle(); await g.play(0, 'Burning Finger', { hero: 0 }); r.learning = g.prompts.filter(p => p.kind === 'pickHandCard').map(p => p.ep.eligibleIndices); }
    { const C = 'Ankhota, the Burier', g = await game({ hand: [C], discard: [C], heroes: [{ abil: [x3('Necromancy'), ['Summoning Magic']] }, {}, {}] }, {}, { phase: 2 }); g.ps[0]._handLevelOffsets = { 0: -1 }; await g.settle(); r.necromancy = await g.freeAbility(0, 0, 0); }
    return r;
  },
  // Stufen: Mana Mining gilt auch für Stealth; Scales verdoppelt die Stufe NACH den Senkungen vom Brett (Heal unter Castle of the Light Brigade: 2 × 0)
  stufen: async () => {
    const r = [];
    for (const mm of [[], ['Mana Mining']]) { const g = await game({ hand: ['Eraser Beam'], heroes: [{ abil: [DM, mm] }, {}, {}] }, { heroes: [{ abil: [['Stealth']] }, {}, {}] }, { phase: 3 }); await g.play(0, 'Eraser Beam', { hero: 0 }); r.push(g.prompts.find(p => p.kind === 'target')?.ids.includes('hero-1-0')); }
    const g = await game({ hand: ['Heal'], area: 'Castle of the Light Brigade', heroes: [{}, {}, {}] }, {}, { phase: 3 }), cd = g.e._getCardDB().Heal; g.ps[0]._waageLeihe = { 0: { name: 'Heal' } }; r.push(g.e.heroMeetsLevelReq(0, 0, cd, { handIdx: 0 })); return r;
  },
  // Nullpreis und Shu'Chaku gelten auch für Reaction-Artifacts und werden dabei verbraucht; unter Rusting Crystal zeigt die Hand das Gratis-Artifact als gratis
  preise: async () => {
    const r = [];
    for (const vor of [{}, { _freeArtifactNames: { 'Cute Camera': 1 } }, { _nextArtifactCostReduction: 50 }]) { const g = await game({ hand: ['Cute Camera', 'Heal'], gold: 0, heroes: [{ hp: 200, maxHp: 400, abil: [SM] }, {}, {}] }, { hand: ['Shamanic Curse'], heroes: [{ abil: [DC, MA] }, {}, {}] }, { phase: 3 }); g.ps[0].gold = 0; Object.assign(g.ps[0], cp(vor), { _nextArtifactCostReductionTurn: g.gs.turn }); await g.play(0, 'Heal', { hero: 0 }); r.push([g.find(/Cute Camera/).length > 0, g.ps[0]._freeArtifactNames?.['Cute Camera'] || 0, g.ps[0]._nextArtifactCostReduction || 0]); }
    const g = await game({ hand: ['Vampiric Sword', 'Rusting Crystal'] }, {}, { phase: 2 }); g.ps[0]._freeArtifactNames = { 'Vampiric Sword': 1 }; g.e.sync(); await g.settle(); r.push(g.state[0].players[0].handCostReductions[0]); return r;
  },
  // Terror zählt nur, was aufgelöst hat; der negierte fünfte Name beendet den Zug nicht
  terror: async () => {
    const r = [];
    for (const [karte, hand, ph, x] of [['Fireball', [], 3, { hero: 0 }], ['Fireball', ["The Master's Plan"], 3, { hero: 0 }], ['Bird', ['Off Duty'], 3, { hero: 0, slot: 0 }], ['Beer', ["The Master's Plan"], 2, {}]]) {
      const g = await game({ hand: [karte, 'Fire Bolts'], gold: 40, heroes: [{ abil: [DM, SU], st: { burned: { appliedTurn: 3 } } }, {}, {}] }, { hand, gold: 40, heroes: [{ abil: [x3('Terror'), MA] }, { abil: [DC, MA, SM] }, {}] }, { phase: ph }); g.gs._terrorTracking = { 0: ['V1', 'V2', 'V3', 'V4'], 1: [] };
      g.on(/./, 'hero-1-0', { kind: 'target', p: 0 }); g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); await g.play(0, karte, x); r.push([g.gs.activePlayer, (g.gs._terrorTracking[0] || []).length]); }
    return r;
  },
  // „the n-th card you play from your hand": über Coffee, Learning, Loyal Pinpom gespielt, sich selbst abräumend (Elixir of Quickness)
  nteKarte: async () => {
    const r = [], n = g => g.ps[0]._ausHandZug?.n || 0, ak = (g, c) => ep => ({ cardName: c, handIndex: g.ps[0].hand.indexOf(c), heroIdx: ep.heroIdx ?? 0, zoneSlot: 0 }), brennt = { burned: { appliedTurn: 3 } };
    for (const c of ['Fireball', 'Bird']) { const g = await game({ hand: ['Coffee', c], heroes: [{ abil: [DM, SU], st: brennt }, {}, {}] }, {}, { phase: 2 }); g.on(/Coffee/, 'hero-0-0', { kind: 'target' }); g.on(/./, 'hero-1-0', { kind: 'target', always: true }); g.on(/Coffee/, ak(g, c), { kind: 'heroAction' }); await g.play(0, 'Coffee'); r.push(n(g)); }
    { const g = await game({ hand: ['Fireball', 'Heal'], heroes: [{ hp: 200, abil: [DM, SM, x3('Learning')] }, {}, {}] }, {}, { phase: 3 }); g.on(/Heal/, 'hero-0-0', { kind: 'target' }); g.on(/./, 'hero-1-0', { kind: 'target', always: true }); g.on(/Learning/, 'Heal', { kind: 'pickHandCard' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(n(g)); }
    { const g = await game({ hand: ['Loyal Pinpom', 'Loyal Shepherd'], heroes: [{ abil: [SM, SU] }, {}, {}] }, {}, { phase: 3 }); await g.play(0, 'Loyal Pinpom', { hero: 0, slot: 0 }); r.push(n(g)); }
    { const g = await game({ hand: ['Elixir of Quickness'] }, {}, { phase: 2 }); await g.play(0, 'Elixir of Quickness'); r.push(n(g)); }
    return r;
  },
  // Rebelliokai Terror Tengu, Gigantisaur Chimera: Liquid Luck des Gegners löst noch im eigenen Zug aus, erst dann endet er
  zugende: async () => {
    const r = [];
    for (const c of ['Rebelliokai Terror Tengu', 'Bird']) { const g = await game({ hand: [c], rawDeck: Array(9).fill('Heal'), heroes: [{ abil: [SU] }, {}, {}] }, {}, { phase: 3 }), vor = g.gs.turn, zuege = [];
      g.on(/./, () => { zuege.push(g.gs.turn - vor); return undefined; }, { always: true }); await g.play(0, c, { hero: 0, slot: 0 }); await g.settle(); r.push([g.gs._actionsPlayedThisTurn || g.ps[0]._actionsPlayedThisTurn || 0, g.gs.turn - vor]); }
    return r;
  },
  // Local Idol fragt auch, wenn der Potion Launcher die zweite Potion spielt
  idol: async () => {
    const L = 'Future Tech Potion Launcher', E = 'Elixir of Quickness', g = await game({ hand: [E], gold: 40, discard: [L, L], potions: [E, E], heroes: [{ sup: [L] }, {}, {}] }, { hand: ['Local Idol'], gold: 20, heroes: [{ abil: [DC] }, {}, {}] }, { phase: 2 });
    g.on(/Local Idol/, 'yes'); await g.play(0, E); const n = g.ps[0].hand.length; g.on(/Launcher/, E, { kind: 'cardGallery' }); await g.equip(0, 0, 0); return [g.find(/Local Idol/).length, g.ps[0].hand.length - n, g.ps[1].hand.includes(E)];
  },
  // Spearman darf auf Creature-Effekte reagieren, die Kohta, Skeleton Bard und War Council Gathering Place auslösen
  zugabe: async () => {
    const O = { gold: 30, heroes: [{ hp: 390, sup: ['Cute Dog'] }, { hp: 380, sup: ['Bird', 'Spearman'] }, {}] }, r = [];
    const W = [[2, { heroes: [{ name: 'Kohta, the Silent Observer', sup: ['Skeleton Reaper'] }, {}, {}] }, g => { g.on(/Reaper/, 'equip-1-0-0', { kind: 'target' }); return g.creature(0, 0, 0); }], [2, { heroes: [{ sup: ['Skeleton Reaper', 'Skeleton Bard'] }, {}, {}] }, g => { g.on(/Bard/, 'equip-0-0-0', { kind: 'target' }); g.on(/Reaper/, 'equip-1-1-0', { kind: 'target' }); return g.creature(0, 0, 1); }],
      [3, { hand: ['Censpartan War Counselor'], area: 'War Council Gathering Place', gold: 40, heroes: [{ abil: [SU] }, {}, {}] }, g => g.play(0, 'Censpartan War Counselor', { hero: 0, slot: 1 })]];
    for (const [phase, o, los] of W) { const g = await game(cp(o), cp(O), { phase }); g.on(/Spearman/, { cancelled: true }, { p: 1, always: true }); await los(g); r.push(g.find(/Spearman/).length); } return r;
  },
  // Nasty Prank: auch nach Learning und Nieht
  prank: async () => {
    const O = { hand: ['Nasty Prank'], heroes: [{ abil: [DM] }, { abil: [MA] }, {}] }, r = [], frage = g => g.find(/Nasty/).map(p => (p.msg || '').split(' was ')[0]);
    { const g = await game({ hand: ['Fireball', 'Heal'], heroes: [{ hp: 200, abil: [DM, SM, x3('Learning')] }, {}, {}] }, cp(O), { phase: 3 }); g.on(/Nasty/, { cancelled: true }, { always: true }); g.on(/Heal/, 'hero-0-0', { kind: 'target' }); g.on(/./, 'hero-1-0', { kind: 'target', always: true }); g.on(/Learning/, 'Heal', { kind: 'pickHandCard' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(frage(g)); }
    { const g = await game({ hand: ['Quick Attack', 'Quick Attack'], heroes: [{ name: 'Nieht, the Blitz Blade', abil: [FI] }, {}, {}] }, cp(O), { phase: 3 }); g.on(/Nasty/, { cancelled: true }, { always: true }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(frage(g)); } return r;
  },
  // Balta (nicht freigegeben) ist eine Schadens-Negation: Unguarded Gate antwortet; Rain of Death löscht Zweis geborgte Ability als sie selbst; Inferno mit 2 Zielen ist nicht „exactly 1 target"
  uebrige: async () => {
    const r = {};
    { const g = await game({ hand: ['Fireball', 'Unguarded Gate', 'Beer'], gold: 40, heroes: [{ abil: [DM, MA] }, {}, {}] }, { heroes: [{ name: 'Balta, the Ancestral Student', abil: [MA] }, {}, {}] }, { phase: 3 }); const v = g.hp(1, 0); g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); g.on(/Balta/, pt => [pt.validTargets.find(t => !t.ineligible).id], { kind: 'target', p: 1 }); g.on(/Gate/, 'yes'); await g.play(0, 'Fireball', { hero: 0 }); r.balta = [g.find(/Gate/).length, v - g.hp(1, 0)]; }
    { const g = await game({ hand: ['Rain of Death'], heroes: [{ name: 'Zwei, the Lucky Thief', abil: [['Luck']] }, { abil: [['Fighting']] }, { abil: [DC, DM, MA] }] }, { heroes: [{ abil: [['Leadership', 'Leadership']] }, {}, {}] }, { phase: 2 }); const n = g.count(); g.on(/attached to a Hero your opponent/, 'ability-1-0-0', { kind: 'target' }); g.on(/one of your Abilities/, 'ability-0-1-0', { kind: 'target' }); await g.heroFx(0, 0); await g.phase(3); await g.play(0, 'Rain of Death', { hero: 2 }); r.rain = [[...g.ps[0].deletedPile, ...g.ps[1].deletedPile].includes('Performance'), g.gs._zweiLeihen?.length || 0, JSON.stringify(g.count()) === JSON.stringify(n)]; }
    { const g = await game({ hand: ['Tier 3 - Inferno'], heroes: [{ abil: [DM] }, {}, {}] }, { heroes: [{ name: 'Alleria, the Queen of Spiders' }, {}, {}] }, { phase: 3 }); g.on(/Inferno/, ep => ({ alloc: { 'hero-1-0': 100, 'hero-1-1': 50 } }), { kind: 'damageSplit' }); await g.play(0, 'Tier 3 - Inferno', { hero: 0 }); r.inferno = g.find(/Alleria/).length; }
    return r;
  },
  // Anzeige und Antworten: Pflichtgalerie beim Gegner leer, eigenes Deck sortiert, nicht angebotene Antworten abgewiesen, private Chats nur an Beteiligte
  schutz: async () => {
    const P = require('../cards/effects/_antwort-pruefung'), g = await game({ hand: ['Magnetic Glove'], rawDeck: ['Heal', 'Cavalry', 'Bird', 'Haste', 'Fireball', 'Bird'] }, {}, { phase: 2 }); let beimGegner = null; g.on(/Magnetic Glove/, () => { const ep = g.state[1].effectPrompt; beimGegner = [ep.type, ep.cards, ep.description]; return { cardName: 'Bird', source: 'deck' }; }, { kind: 'cardGallery' });
    const deck = g.state[0].players[0].mainDeckCards; await g.play(0, 'Magnetic Glove');
    const gal = { type: 'cardGallery', cards: [{ name: 'Bird' }, { name: 'Heal', selectable: false }] }, multi = { type: 'cardGalleryMulti', selectCount: 2, cards: [{ name: 'Bird' }, { name: 'Bird' }, { name: 'Heal' }] }, hand = { type: 'handPick', ownerIdx: 0, maxSelect: 1, eligibleIndices: [1, 2] };
    return [beimGegner, JSON.stringify(deck) === JSON.stringify([...deck].sort()), [[gal, { cardName: 'Bird' }], [gal, { cardName: 'Heal' }], [gal, { cardName: 'Haste' }], [gal, { cancelled: true }], [multi, { selectedCards: ['Bird', 'Bird'] }], [multi, { selectedCards: ['Heal', 'Heal'] }], [multi, { selectedCards: ['Bird', 'Bird', 'Heal'] }], [hand, { selectedCards: [{ handIndex: 2 }] }], [hand, { selectedCards: [{ handIndex: 0 }] }], [hand, { selectedCards: [{ handIndex: 1 }, { handIndex: 2 }] }]].map(([e, a]) => P.zulaessig(e, a)), [P.fragtNachHandplatz(hand, 0), P.fragtNachHandplatz(hand, 1), P.fragtNachHandplatz(gal, 0)]];
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
