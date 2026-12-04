'use strict';
// CPU-Leitplanke Crystals: Lastkarten zuerst verschenken, situativ den schädlichsten Crystal — Engine-Attrappe.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const Leitplanken = require('../cards/effects/_cpu-leitplanken');
const K = require('../cards/effects/_leitplanke-kristalle');
const CoolPresents = require('../cards/effects/cool-presents');
const Root = require('../cards/effects/the-root-of-all-presents');

const COOLDIN = 'Cooldin, King of Coolness';
const ALICE = 'Alice, the Puppeteer Girl';
const WEAK = 'Weakening Crystal', TREACH = 'Treacherous Crystal', RUST = 'Rusting Crystal';
const MANA = 'Mana Absorbing Crystal', LETTER = 'Letter of Misinformations';

const held = (name, hp = 400) => ({ name, hp, maxHp: hp, atk: 0, statuses: {}, buffs: {} });
function spieler(heroes, extra = {}) {
  return { username: 'P', heroes, hand: [], mainDeck: Array(30).fill('Leadership'), discardPile: [], deletedPile: [], gold: 0, ...extra };
}

let naechsteId = 1;
function attrappe({ eigene = {}, gegner = {}, gegnerHelden, turn = 5 } = {}) {
  const players = [
    spieler([held('Eigen A'), held('Eigen B')], { mainDeck: [...Array(28).fill('Leadership'), WEAK, 'Chatty Town Guard'], ...eigene }),
    spieler(gegnerHelden || [held('Gegner A', 300), held('Gegner B', 300)], gegner),
  ];
  const engine = {
    gs: { turn, activePlayer: 0, currentPhase: 2, players, hoptUsed: {} },
    cardInstances: [],
    areas: [],
    playerCount() { return this.gs.players.length; },
    opponentOf(pi) { return pi === 0 ? 1 : 0; },   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(),
    creatureEffectStillAvailable(inst) { return this.gs.hoptUsed[`creature-effect:${inst.id}`] !== this.gs.turn; },
    getActivatableAreas() { return this.areas; },
    isBorisBlocked: () => false,
  };
  return engine;
}
function kreatur(engine, side, name, extra = {}) {
  const inst = { id: naechsteId++, name, zone: 'support', owner: side, controller: side, counters: {}, ...extra };
  engine.cardInstances.push(inst);
  return inst;
}
const gibPrompt = (engine, extra = {}) => ({
  type: 'pickHandCard', title: 'Chatty Town Guard', giftToOpponent: true,
  eligibleIndices: engine.gs.players[0].hand.map((_, i) => i), cancellable: true, ...extra,
});
const gegeben = (engine, a) => engine.gs.players[0].hand[a.handIndex];

test('Leitplanke gilt in Partien mit Lastkarten für BEIDE Seiten, sonst nicht', () => {
  const e = attrappe();
  assert.ok(Leitplanken.aktive(e, 0).some(l => l.name === 'kristalle'));
  assert.ok(Leitplanken.aktive(e, 1).some(l => l.name === 'kristalle'), 'auch der Empfänger (nicht zurücknehmen)');
  const ohne = attrappe({ eigene: { mainDeck: Array(30).fill('Leadership') } });
  assert.ok(!Leitplanken.aktive(ohne, 0).some(l => l.name === 'kristalle'));
});

test('Crystals zählen in der Hand negativ, Letter nur mit Geschenkweg', () => {
  const e = attrappe({ gegner: { mainDeck: Array(30).fill('Fireball') } });
  assert.ok(Leitplanken.handwert(e, 1, MANA) < 0);
  assert.ok(Leitplanken.handwert(e, 0, WEAK) < 0);
  assert.equal(Leitplanken.handwert(e, 0, 'Fireball'), undefined, 'normale Karten: Schätzung des Gehirns');
  assert.ok(K.handwert(e, 0, LETTER) > K.handwert(e, 1, LETTER), 'Spieler 0 hat Chatty Town Guard im Deck, Spieler 1 nicht');
});

test('Immer zuerst eine Lastkarte geben, nie eine normale', () => {
  const e = attrappe({ eigene: { hand: ['Fireball', 'Leadership', RUST] } });
  const a = Leitplanken.antwort(e, 0, gibPrompt(e));
  assert.equal(gegeben(e, a), RUST);
  assert.ok(Leitplanken.beansprucht(e, 0, gibPrompt(e)), 'der MCTS-Plan darf die Wahl nicht überschreiben');
});

test('Situativ: Weakening gegen starke Helden-Effekte, Treacherous gegen ein Kreaturen-Brett', () => {
  const effekte = attrappe({ eigene: { hand: [TREACH, WEAK] }, gegnerHelden: [held(COOLDIN), held(ALICE)] });
  assert.equal(gegeben(effekte, Leitplanken.antwort(effekte, 0, gibPrompt(effekte))), WEAK);

  const brett = attrappe({ eigene: { hand: [WEAK, TREACH] } });
  for (let i = 0; i < 3; i++) kreatur(brett, 1, 'Ifrit');
  assert.equal(gegeben(brett, Leitplanken.antwort(brett, 0, gibPrompt(brett))), TREACH);
});

test('Situativ nach Deck des Gegners: Rusting gegen Artefakte, Mana Absorbing gegen Zauber', () => {
  const artefakte = attrappe({ eigene: { hand: [MANA, RUST] }, gegner: { mainDeck: Array(30).fill('Treasure Chest'), hand: ['Treasure Chest'] } });
  assert.equal(gegeben(artefakte, Leitplanken.antwort(artefakte, 0, gibPrompt(artefakte))), RUST);
  const zauber = attrappe({ eigene: { hand: [RUST, MANA] }, gegner: { mainDeck: Array(30).fill('Fireball'), hand: ['Fireball'] } });
  assert.equal(gegeben(zauber, Leitplanken.antwort(zauber, 0, gibPrompt(zauber))), MANA);
});

test('Unter Big Gwen Guard des Empfängers ist der Crystal nur eine tote Karte, aber immer noch vor normalen Karten', () => {
  const e = attrappe({ eigene: { hand: ['Fireball', WEAK] } });
  kreatur(e, 1, 'Big Gwen Guard');
  const w = K.geschenkWert(e, 0, WEAK);
  assert.ok(w >= K.TOTE_STUFE && w < K.LAST_STUFE, `tote Karte statt Last (${w})`);
  assert.equal(gegeben(e, Leitplanken.antwort(e, 0, gibPrompt(e))), WEAK);
});

test('Letter of Misinformations: mit freiem Diebstahl ganz oben, danach eine normale Karte', () => {
  const e = attrappe({ eigene: { hand: ['Leadership', LETTER] }, gegner: { hand: ['Fireball', 'Ifrit'] } });
  assert.ok(K.geschenkWert(e, 0, LETTER) >= K.LAST_STUFE);
  assert.equal(gegeben(e, Leitplanken.antwort(e, 0, gibPrompt(e))), LETTER);
  e.gs.hoptUsed['letter-of-misinformations:0'] = e.gs.turn;
  assert.ok(K.geschenkWert(e, 0, LETTER) < K.TOTE_STUFE, 'Diebstahl verbraucht → keine Lastkarte mehr');
});

test('Nehmen (Letter, Live Show): nie eine Lastkarte zurückholen', () => {
  const e = attrappe({ gegner: { hand: [WEAK, 'Fireball', RUST] } });
  const brief = { type: 'pickFromOppHand', title: LETTER, eligibleIndices: [0, 1, 2], cancellable: true };
  assert.equal(Leitplanken.antwort(e, 0, brief).handIndex, 1);
  const nurLast = attrappe({ gegner: { hand: [WEAK, RUST] } });
  assert.deepEqual(Leitplanken.antwort(nurLast, 0, { ...brief, eligibleIndices: [0, 1] }), { cancelled: true });
  const show = { type: 'blindHandPick', title: 'Live Show', _lsPhase: 'take', eligibleIndices: [0, 1, 2], maxSelect: 2, minSelect: 0 };
  assert.deepEqual(Leitplanken.antwort(e, 0, show).selectedIndices, [1]);
});

test('Mehrfachwahl (Root / Live Show): alle Lastkarten, bis zum Minimum mit der schwächsten Karte aufgefüllt', () => {
  const e = attrappe({ eigene: { hand: ['Fireball', WEAK, 'Leadership', RUST] } });
  const p = { type: 'handPick', title: 'The Root of all Presents', giftToOpponent: true, eligibleIndices: [0, 1, 2, 3], minSelect: 1, maxSelect: 4 };
  const namen = Leitplanken.antwort(e, 0, p).selectedCards.map(s => s.cardName).sort();
  assert.deepEqual(namen, [RUST, WEAK].sort());
  const mitMin = Leitplanken.antwort(e, 0, { ...p, minSelect: 3 }).selectedCards.map(s => s.cardName);
  assert.equal(mitMin.length, 3);
  assert.ok(mitMin.includes(WEAK) && mitMin.includes(RUST));
  assert.equal(Root.cpuMeta.shouldActivateNow(e, 0), true, 'Root feuert, solange Lastkarten auf der Hand sind');
  e.gs.players[0].hand = ['Fireball'];
  assert.equal(Root.cpuMeta.shouldActivateNow(e, 0), false);
});

test('Transmission: aus der Ablage den Crystal schicken', () => {
  const e = attrappe();
  const p = { type: 'cardGallery', title: 'Transmission', giftToOpponent: true, cards: [{ name: 'Fireball', source: 'discard' }, { name: TREACH, source: 'discard' }] };
  kreatur(e, 1, 'Ifrit');
  assert.deepEqual(Leitplanken.antwort(e, 0, p), { cardName: TREACH, source: 'discard' });
});

test('Cool Presents: nur Lastkarten, so viele das Gold erlaubt; ohne Lastkarte nicht spielen', () => {
  const e = attrappe({ eigene: { hand: ['Cool Presents', WEAK, 'Fireball', RUST], gold: 8 } });
  const validTargets = [1, 2, 3].map(i => ({ id: `hand-0-${i}`, type: 'hand', owner: 0, handIndex: i, cardName: e.gs.players[0].hand[i] }));
  const ids = CoolPresents.cpuResponse(e, 'effectTarget', { validTargets, config: { dynamicCostPerTarget: 4 }, playerIdx: 0 });
  assert.deepEqual(ids.sort(), ['hand-0-1', 'hand-0-3']);
  e.gs.players[0].gold = 4;
  assert.equal(CoolPresents.cpuResponse(e, 'effectTarget', { validTargets, config: { dynamicCostPerTarget: 4 }, playerIdx: 0 }).length, 1);
  assert.equal(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'Cool Presents' }), null);
  e.gs.players[0].hand = ['Cool Presents', 'Fireball'];
  assert.equal(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'Cool Presents' }), 'kristalle');
});

test('Einen Crystal nicht für 15 Gold abwerfen, solange Chatty Town Guard ihn verschenken kann; Chatty hat dann Vorrang', () => {
  const e = attrappe({ eigene: { hand: [WEAK], gold: 30 } });
  assert.equal(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: WEAK }), null, 'kein Geschenkweg → abwerfen erlaubt');
  const chatty = kreatur(e, 0, 'Chatty Town Guard');
  assert.equal(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: WEAK }), 'kristalle');
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'kreaturEffekt', cardName: 'Chatty Town Guard', inst: chatty }), 1);
  e.gs.hoptUsed[`creature-effect:${chatty.id}`] = e.gs.turn;
  assert.equal(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: WEAK }), null, 'Chatty schon benutzt');
});

test('Gather Intel des Gegners: wählt er einen Crystal aus unserer Hand, geben wir ihn', () => {
  const e = attrappe({ eigene: { hand: [WEAK] } });
  const p = { type: 'optionPicker', title: 'Gather Intel', _giPhase: 'decide', showCard: WEAK, options: [{ id: 'give' }, { id: 'draw' }] };
  assert.deepEqual(Leitplanken.antwort(e, 0, p), { optionId: 'give' });
  assert.equal(Leitplanken.antwort(e, 0, { ...p, showCard: 'Fireball' }), undefined);
});
