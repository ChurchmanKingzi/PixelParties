'use strict';
// Spielgestalter 26.12.2026 („Bloody King Zi"): Zi wirkt jede Aktion, mit Giga Steroids zweimal; Disruption Ray verdoppelt die zweite Aktion; Trade nicht jede Runde; Blood Rock ohne
// Helme nicht garantiert; Pyroblast und Chaos Magic bleiben auf der Hand, wenn Zi angeschlagen ist, und immer, wenn er tot ist.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-king-zi');

const ZI = 'Timeless King Zi', COOLDIN = 'Cooldin, King of Coolness', KAZENA = 'Kazena, the Storming Rebel';
const x3 = (n) => [n, n, n];
const DECK = [...x3('Chain Lightning'), ...x3('Flame Avalanche'), ...x3('Gathering Storm'), ...x3('Fireball'), ...x3('Pyroblast'), ...x3('Disruption Ray'), 'Chaos Magic', 'Trial of Dominance',
  'Blood Rock', 'Diver Helmet', 'Giga Steroids', 'Treasure Chest', ...Array(12).fill('Leadership')];

/** `ich`: { hand, hp:[Cooldin, Zi, Kazena], gold, helm:[bool×3], leadership }, `er`: { hp } */
function neu({ ich = {}, er = {}, zug = 4, phase = 2, deck = DECK, rock = false } = {}) {
  const leer = () => [[], [], []];
  const held = (name, hp) => ({ name, hp, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const seite = (o, namen, username, mainDeck) => ({ username, socketId: null, hand: [...(o.hand || [])], heroes: namen.map((n, i) => held(n, (o.hp || [400, 400, 400])[i])),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], abilityGivenThisTurn: [false, false, false],
    mainDeck: [...mainDeck], potionDeck: [], discardPile: [], deletedPile: [], gold: o.gold || 0 });
  const gs = { turn: zug, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [
    seite(ich, [COOLDIN, ZI, KAZENA], 'CPU', deck), seite(er, ['Toras, Master of all Weapons', 'Kit, the Shark Researcher', 'Alice, the Puppeteer Girl'], 'Gegner', [])] };
  gs.players[0].abilityZones[0][0] = Array(ich.leadership || 1).fill('Leadership');
  gs.players[0].abilityZones[1][0] = ['Trade'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  gs.players[0].heroes.forEach((h, i) => { if (!e.cardInstances.some(c => c.zone === 'hero' && c.owner === 0 && c.heroIdx === i)) e._trackCard(h.name, 0, 'hero', i, 0); });
  (ich.helm || []).forEach((ja, i) => { if (ja) { gs.players[0].supportZones[i][0] = ['Diver Helmet']; e._trackCard('Diver Helmet', 0, 'support', i, 0); } });
  if (rock) { gs.areaZones[0].push('Blood Rock'); e._trackCard('Blood Rock', 0, 'area', -1, -1); }
  return e;
}

test('Die Leitplanke gilt für das Deck; Zi ist bereit und bekommt jede Aktion', () => {
  const e = neu({ ich: { hand: ['Pyroblast'] } });
  assert.equal(LP.gilt(e, 0), true);
  assert.equal(LP.gilt(e, 1), false);
  assert.equal(LP.ziBereit(e, 0), true);
  assert.ok(LP.vorrang(e, 0, { art: 'heldAktion', cardName: ZI, heroIdx: 1 }) > 0);
  for (const n of ['Adventurousness', 'Pyroblast', 'Chaos Magic']) assert.equal(LP.veto(e, 0, { art: 'karte', cardName: n, heroIdx: 2 }), true, n);
  const tot = neu({ ich: { hp: [400, 0, 400], hand: ['Pyroblast'] } });
  assert.equal(LP.veto(tot, 0, { art: 'karte', cardName: 'Pyroblast', heroIdx: 2 }), false, 'ohne Zi wirkt ein anderer Hero');
  const sieg = neu({ er: { hp: [90, 90, 90] } });
  assert.equal(LP.veto(sieg, 0, { art: 'karte', cardName: 'Pyroblast', heroIdx: 2 }), false, 'der Spell von der Hand gewinnt sofort');
});

test('Angebot: das Minimum zählt; Flame Avalanche nicht vor der zweiten Aktion', () => {
  const e = neu();
  const letzte = LP.angebot(e, 0, LP.vorrat(e, 0), false), erste = LP.angebot(e, 0, LP.vorrat(e, 0), true);
  assert.ok(letzte.min >= 250, `schwächste Karte im Angebot: ${letzte.min}`);
  for (const n of ['Trial of Dominance', 'Chaos Magic']) assert.ok(!letzte.namen.includes(n), n);
  assert.ok(!erste.namen.includes('Flame Avalanche'), 'sie sperrte den Schaden der zweiten Aktion');
  const D = e._getCardDB();
  for (const a of [letzte, erste]) assert.ok(a.namen.reduce((s, n) => s + D[n].level, 0) <= 6);
});

test('Disruption Ray ist mit einer zweiten Aktion deutlich mehr wert, am meisten, wenn sie den Kill bringt', () => {
  const wert = (hp, noch, rock) => { const e = neu({ er: { hp }, rock }); return LP.spellWert(e, 0, 'Disruption Ray', LP.gegnerLage(e, 0), noch); };
  assert.ok(wert([400, 400, 400], true) > wert([400, 400, 400], false));
  assert.ok(wert([400, 400, 400], true, true) > wert([400, 400, 400], true, false), 'Blood Rock wird mit verdoppelt');
  const e = neu({ er: { hp: [400, 60, 400] } });
  const ziel = LP.ziel(e, 0, { validTargets: [0, 1, 2].map(i => ({ id: `hero-1-${i}` })), config: { title: 'Disruption Ray' } });
  assert.notDeepEqual(ziel, ['hero-1-1'], 'ein Hero mit 60 HP fällt auch ohne Verdopplung');
});

test('Giga Steroids: nur wenn Zi zweimal wirken kann; Trade nur, um etwas Wichtiges zu bezahlen', () => {
  assert.equal(LP.steroidsLohnt(neu(), 0), true);
  assert.equal(LP.steroidsLohnt(neu({ phase: 4 }), 0), false);
  assert.equal(LP.steroidsLohnt(neu({ ich: { hp: [400, 0, 400] } }), 0), false);
  assert.equal(LP.steroidsLohnt(neu({ deck: ['Chain Lightning', 'Flame Avalanche', 'Pyroblast', ...Array(9).fill('Leadership')] }), 0), false, 'nur ein Angebot übrig');
  const trade = (hand, gold) => LP.veto(neu({ ich: { hand, gold } }), 0, { art: 'faehigkeit', cardName: 'Trade', heroIdx: 1 });
  assert.equal(trade(['Giga Steroids'], 2), false, '2 + 5 reicht');
  assert.equal(trade(['Giga Steroids'], 6), true, 'schon bezahlbar');
  assert.equal(trade(['Alchemic Journal'], 4), true, 'dafür keine fünf Karten verbrennen');
  assert.equal(trade([], 0), true);
});

test('Gold: Giga Steroids vor Magnetic Glove, Diver Helmet zuerst auf Zi', () => {
  const e = neu({ ich: { hand: ['Giga Steroids', 'Magnetic Glove'], gold: 12 } });
  assert.equal(LP.veto(e, 0, { art: 'artefakt', cardName: 'Magnetic Glove' }), true);
  assert.equal(LP.veto(e, 0, { art: 'artefakt', cardName: 'Giga Steroids' }), false);
  const helm = (hi, hat) => LP.veto(neu({ ich: { hand: ['Diver Helmet'], gold: 4, helm: hat } }), 0, { art: 'ausruesten', cardName: 'Diver Helmet', heroIdx: hi });
  assert.equal(helm(0, []), true);
  assert.equal(helm(1, []), false);
  assert.equal(helm(0, [false, true, false]), false);
});

test('Leadership mischt tote Spells zurück; Pyroblast und Chaos Magic erst danach — nie, wenn Zi tot oder angeschlagen ist', () => {
  const hand = ['Pyroblast', 'Chain Lightning', 'Diver Helmet', 'Fireball', 'Chaos Magic'];
  const weg = (hp, leadership = 3) => LP.antwort(neu({ ich: { hand, hp, leadership } }), 0, { type: 'handPick', title: `Leadership Lv${leadership}`, maxSelect: 5 })?.selectedCards.map(c => c.cardName).sort();
  assert.deepEqual(weg([400, 400, 400]), ['Chain Lightning', 'Fireball']);
  assert.deepEqual(weg([400, 0, 400]), ['Chain Lightning', 'Fireball']);
  const e = neu(), nah = neu({ ich: { hp: [400, 120, 400] } }), tot = neu({ ich: { hp: [400, 0, 400] } });
  assert.ok(LP.behalten(e, 0, 'Pyroblast') < LP.behalten(nah, 0, 'Pyroblast') && LP.behalten(nah, 0, 'Pyroblast') < LP.behalten(tot, 0, 'Pyroblast'));
  assert.ok(LP.behalten(tot, 0, 'Pyroblast') > LP.behalten(tot, 0, 'Magnetic Glove'), 'die einzige Waffe ohne Zi');
});

test('Suche: Steroids für diesen Zug, ohne Zi Pyroblast, nie einen Spell, der auf der Hand tot wäre', () => {
  const suche = (o) => LP.antwort(neu(o), 0, { type: 'cardGallery', title: 'Magnetic Glove', cards: [...new Set(DECK)].map(name => ({ name, source: 'deck' })) }).cardName;
  assert.equal(suche({ ich: { gold: 8 } }), 'Giga Steroids');
  assert.equal(suche({ ich: { hp: [400, 0, 400] } }), 'Pyroblast');
  assert.equal(suche({ ich: { helm: [false, false, true] }, phase: 4, rock: true }), 'Diver Helmet');
});

test('Kazena füllt erst auf, wenn nichts anderes mehr Karten bringt', () => {
  const k = (hand, gold = 0) => LP.veto(neu({ ich: { hand, gold } }), 0, { art: 'heldEffekt', cardName: KAZENA, heroIdx: 2 });
  assert.equal(k(['Elixir of Quickness']), true);
  assert.equal(k(['Magnetic Glove'], 10), true);
  assert.equal(k(['Magnetic Glove'], 3), false, 'nicht bezahlbar');
  assert.equal(k(['Chain Lightning']), true, 'erst mischt Leadership sie zurück');
  assert.equal(k(['Diver Helmet']), false);
  const knapp = neu({ ich: { hand: ['Diver Helmet', 'Diver Helmet'] }, deck: DECK.slice(0, 14) });
  assert.equal(LP.veto(knapp, 0, { art: 'heldEffekt', cardName: KAZENA, heroIdx: 2 }), true, '14 Karten im Deck: fünf ziehen brächte den Deck-out');
});

test('Blood Rock: mit Helmen immer, nie als Selbstmord', () => {
  assert.equal(LP.rockLohnt(neu({ ich: { helm: [true, true, true] } }), 0), true);
  assert.equal(LP.rockLohnt(neu({ ich: { hp: [400, 80, 400] } }), 0), false, 'Zi fiele am eigenen Zugende');
  assert.equal(LP.rockLohnt(neu({ ich: { hp: [100, 100, 100] }, er: { hp: [400, 400, 400] } }), 0), false);
  assert.equal(LP.rockLohnt(neu({ ich: { helm: [false, true, false] }, er: { hp: [150, 150, 150] } }), 0), true);
});

test('Tempeste: Blood Rock und kleine Spells kommen an ihren Mitstreitern nicht an', () => {
  const e = neu({ ich: { helm: [false, true, false] }, er: { hp: [250, 250, 250] } });
  assert.equal(LP.rockLohnt(e, 0), true);
  const vorher = LP.spellWert(e, 0, 'Pyroblast', LP.gegnerLage(e, 0), false);
  e.gs.players[1].heroes[0].name = 'Tempeste, the Weather Fairy';
  assert.equal(LP.rockLohnt(e, 0), false, 'sie träfe nur noch Tempeste selbst');
  assert.ok(LP.spellWert(e, 0, 'Pyroblast', LP.gegnerLage(e, 0), false) < vorher / 2);
});
