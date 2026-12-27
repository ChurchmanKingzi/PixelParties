'use strict';
// Spielgestalter 27.12.2026 („Parts of the Soul"): Kette aus Necromancy und Thep nach Wert, Blob vor der Kette, Glass/Mystery Box nicht automatisch, eigene Shards per Book erst nach Alice.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-soulshards');

const [IB, KA, KHET, REN, SEKHEM, SHUT] = ['Ib', 'Ka', 'Khet', 'Ren', 'Sekhem', 'Shut'].map(n => `Soul Shard ${n}`);
const [BLOB, NECRO, SM, ADV, GLASS, BOX, DOOM, ANKH] = ['Sandy Blob', 'Necromancy', 'Summoning Magic', 'Adventurousness', 'Glass of Marbles', 'Mystery Box', 'Book of Doom', 'Golden Ankh'];
const MAGENTA = 'Cute Nerd Magenta', THEP = 'Thep, the Court Scribe', ALICE = 'Alice, the Puppeteer Girl';
const DECK = [IB, KA, KHET, REN, SEKHEM, SHUT, BLOB, BLOB, NECRO, SM, ADV, GLASS, BOX, DOOM, ANKH, 'Treasure Chest', 'Cute Cheese'];
const [M, T, A] = [0, 1, 2];

/** `alt`: Ablage vor diesem Zug, `neu`: in diesem Zug dazugekommen. `brett`: [[Hero, Zone, Name, frisch?], …]. */
function neu({ hand = [], alt = [], dazu = [], brett = [], phase = 2, hp = [350, 300, 400], necro = 1, sm = 1, gold = 20, geg = [400, 400, 400], turn = 5, aliceFertig = false, deck = DECK } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 400, atk: 30, baseAtk: 30, statuses: {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold });
  const gs = { turn, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, [MAGENTA, THEP, ALICE], hp, deck),
    seite('Gegner', ['Juice'], ['Toras, Master of all Weapons', 'Fiona, the Princess of Blackport', 'Willy, the Valiant Leprechaun'], geg, Array(30).fill('Juice'))] };
  const p = gs.players[0]; p.discardPile = [...alt, ...dazu];
  if (necro) p.abilityZones[A][0] = Array(necro).fill(NECRO);
  if (sm) p.abilityZones[A][1] = Array(sm).fill(SM);
  if (aliceFertig) gs.hoptUsed[`hero-effect:${ALICE}:0:${A}`] = turn;
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  e.ablageAlteEintraege = () => p.discardPile.map((_, i) => i < alt.length);
  brett.forEach(([hi, z, n, frisch]) => { p.supportZones[hi][z] = [n]; e._trackCard(n, 0, 'support', hi, z).turnPlayed = frisch ? turn : 1; });
  return e;
}
const weg = (e) => LP.plane(e, 0).weg.map(x => `${x.via}:${x.n.replace('Soul Shard ', '')}`);

test('Thep holt, was Necromancy nicht kann; Sekhem kommt zuletzt', () => {
  assert.deepEqual(weg(neu({ alt: [SEKHEM, REN] })), ['necro:Ren', 'thep:Sekhem']);
  assert.deepEqual(weg(neu({ dazu: [REN] })), ['necro:Ren'], 'Thep darf nur Altes holen');
  assert.equal(weg(neu({ alt: [SEKHEM], brett: [[T, 0, IB], [T, 1, KA], [T, 2, SHUT]] })).length, 0, 'keine Zone bei Thep, Stufe 1 reicht Necromancy nicht');
});

test('Khet hängt eine weitere Creature an', () => {
  const w = weg(neu({ alt: [KHET, REN, SEKHEM], necro: 2, sm: 2 }));
  assert.ok(w.some(x => x.startsWith('khet:')) && w.length === 3, w.join());
});

test('Magenta: Glass und Mystery Box sind gut, aber nicht automatisch die beste Wahl', () => {
  const mill = (e) => LP.antwort(e, 0, { type: 'cardGallery', title: MAGENTA, cards: [...new Set(DECK)].map(name => ({ name, source: 'deck' })) }).cardName;
  assert.ok([SEKHEM, REN].includes(mill(neu({ hand: [ADV, ADV, ADV, ADV], turn: 3 }))), 'früh und ohne Sekhem/Ren in der Ablage');
  assert.equal(mill(neu({ hand: [ADV], alt: [SEKHEM, REN, KHET, KA], turn: 9 })), BOX);
  const wirft = (hand, o) => LP.antwort(neu({ hand, ...o }), 0, { type: 'forceDiscard', title: MAGENTA, eligibleIndices: hand.map((_, i) => i) }).cardName;
  assert.equal(wirft([SEKHEM, GLASS, NECRO], { turn: 3 }), SEKHEM);
  assert.equal(wirft([SEKHEM, GLASS], { alt: [SEKHEM, SEKHEM] }), GLASS);
});

test('Sandy Blob zuerst: die Kette wartet auf ihn, Gold nur bei Bedarf', () => {
  const kette = { art: 'faehigkeit', cardName: NECRO, heroIdx: A }, gold = { art: 'karte', cardName: ADV, cardType: 'AbilityAction', heroIdx: T };
  assert.equal(!!LP.veto(neu({ hand: [BLOB], alt: [REN] }), 0, kette), true);
  assert.equal(!!LP.veto(neu({ hand: [BLOB], alt: [REN], phase: 4 }), 0, kette), false);
  assert.equal(!!LP.veto(neu({ hand: [BLOB], gold: 0 }), 0, gold), true);
  assert.equal(!!LP.veto(neu({ hand: [IB], gold: 40 }), 0, gold), true, 'genug Gold: lieber ein Körper für Alice');
  assert.equal(!!LP.veto(neu({ hand: [IB, DOOM], gold: 0 }), 0, gold), false);
});

test('Book of Doom trifft eigene Shards erst nach Alice und nur, wenn es eng ist', () => {
  const brett = [[T, 0, IB], [T, 1, KA], [T, 2, SHUT]];
  const ziele = (o) => { const e = neu({ hand: [DOOM], brett, ...o }); return LP.doomZiele(e, 0, e.cardInstances.filter(c => c.zone === 'support').map(c => ({ id: c.name, type: 'equip', owner: 0, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardInstance: c }))); };
  assert.equal(ziele({}).length, 0);
  assert.ok(ziele({ aliceFertig: true }).length >= 1);
  assert.equal(ziele({ aliceFertig: true, brett: [[T, 0, IB]] }).length, 0, 'Platz ist da: die Körper bleiben für Alice');
});

test('Necromancy nur bei Alice bis 2, Summoning Magic bis 3', () => {
  const an = (o, n, hi) => !!LP.veto(neu({ hand: [n], ...o }), 0, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: hi });
  assert.equal(an({}, NECRO, M), true);
  assert.equal(an({}, NECRO, A), false);
  assert.equal(an({ necro: 2 }, NECRO, A), true);
  assert.equal(an({ sm: 2 }, SM, A), false);
  assert.equal(an({ sm: 2 }, SM, M), false, 'zweiter Beschwörer ist auch gut');
});

test('Shut hört auf, wenn das Deck unter 10 fiele und der Gegner mehr als 10 hat (für jedes Deck)', () => {
  const S = require('../cards/effects/soul-shard-shut');
  const ja = (eigen, gegner) => { const e = neu({ deck: Array(eigen).fill('Tea') }); e.gs.players[1].mainDeck = Array(gegner).fill('Tea'); return S.cpuResponse(e, 'generic', { type: 'confirm', title: SHUT, controllerIdx: 0 }); };
  assert.equal(ja(30, 30), true);
  assert.equal(ja(14, 11), false);
  assert.equal(ja(14, 10), true);
});

test('Golden Ankh holt Alice für ihren Schlag zurück', () => {
  const brett = [[M, 0, IB], [M, 1, KA], [T, 0, SEKHEM]];
  assert.equal(LP.ankhLohnt(neu({ hp: [350, 300, 0], brett }), 0), true);
  assert.equal(LP.ankhLohnt(neu({ hp: [350, 300, 0] }), 0), false);
});
