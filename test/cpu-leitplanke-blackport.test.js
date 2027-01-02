'use strict';
// Spielgestalter 28.12.2026 („Shadows over Blackport"): Aufstieg, dann der Takt Spawn Mother zurück → Schlag → Schwert legt sie gratis; Jenny vor dem Schlag; Bill opfern, sobald er oder Arthor nicht mehr voll ist.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-blackport');

const KING = 'Arthor, the King of Blackport', ERBE = 'Arthor, Inheritor of the Barbarian Sword', BILL = 'Bill, the Angry Auctioneer', JENNY = 'Jenny, the Class Fairy';
const [SCHWERT, CIRCLE, FRIDGE, MOTHER, BEAUTY, VINEPIRE] = ['Legendary Sword of a Barbarian King', 'Summoning Circle', 'Slippery Fridge', 'The Spawn Mother', 'Sleeping Beauty', 'Vinepire'];
const [GATHERING, CHEESE, VOICE, GIFT] = ['Graveyard Gathering', 'Nerdy Cheese', 'Voice in your Head', 'Divine Gift of Sacrifice'];
const [B, A, J] = [0, 1, 2];
const DECK = [ERBE, ERBE, GATHERING, GATHERING, VOICE, VOICE, VOICE, SCHWERT, SCHWERT, MOTHER, MOTHER, BEAUTY, VINEPIRE, GIFT, 'Summoning Magic', 'Summoning Magic', 'Fighting', 'Juice', 'Juice', 'Treasure Chest'];

function neu({ auf = true, hand = [], hp = [400, 550, 300], geg = [400, 400, 400], gstat = [{}, {}, {}], teile = [CIRCLE, SCHWERT], brett = [], alt = true, phase = 2, abl = [], sm = auf ? 3 : 0, deck = DECK } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d, st) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: [400, name === ERBE ? 550 : 400, u === 'CPU' ? 300 : 400][i], atk: 40, baseAtk: 40, statuses: st[i] || {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], heroesActedThisTurn: [], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold: 20 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, [BILL, auf ? ERBE : KING, JENNY], hp, deck, [{}, {}, {}]), seite('Gegner', ['Juice'], ['Cooldin, King of Coolness', 'Hel, the Bound Specter', 'Ingo, Investor of Evil'], geg, [], gstat)] };
  const p = gs.players[0]; p.discardPile = [...abl];
  p.abilityZones[B] = [['Diplomacy'], ['Trade'], []]; p.abilityZones[J] = [['Friendship'], ['Magic Arts'], []]; p.abilityZones[A] = [['Decay Magic'], ['Fighting'], sm ? Array(sm).fill('Summoning Magic') : []];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  const lege = (h, z, n) => { p.supportZones[h][z] = [n]; const i = e._trackCard(n, 0, 'support', h, z); i.turnPlayed = alt ? 3 : 5; };
  teile.forEach((n, i) => lege(A, i, n));
  brett.forEach(([h, z, n]) => lege(h, z, n));
  return e;
}
const heldVeto = (e, n, hi) => !!LP.veto(e, 0, { art: 'heldEffekt', cardName: n, heroIdx: hi });
const mutter = (e) => e.cardInstances.find(c => c.name === MOTHER);

test('Takt: liegt eine wache Mother, kommt sie zuerst mit der Aktion zurück, dann schlägt Arthor', () => {
  const e = neu({ brett: [[A, 2, MOTHER]] });
  assert.equal(heldVeto(e, ERBE, A), true, 'in Main Phase 1 noch nicht schlagen');
  e.gs.currentPhase = 3;
  assert.ok(LP.vorrang(e, 0, { art: 'kreaturAktion', cardName: MOTHER, heroIdx: A, inst: mutter(e) }) > 0);
  e.gs.currentPhase = 4;
  assert.equal(heldVeto(e, ERBE, A), false);
});

test('Takt: frisch gelegt bleibt sie liegen; auf der Hand mit freier Zone wird gleich geschlagen; ein Gewinnschlag wartet nie', () => {
  assert.equal(LP.mutterZurueck(neu({ brett: [[A, 2, MOTHER]], alt: false }), 0), null);
  assert.equal(heldVeto(neu({ hand: [MOTHER] }), ERBE, A), false);
  assert.equal(heldVeto(neu({ brett: [[A, 2, MOTHER]], geg: [300, 0, 0] }), ERBE, A), false);
});

test('Das Schwert legt die Mother mit Zone, nichts anderes', () => {
  const frage = (e, da) => LP.antwort(e, 0, { type: 'heroAction', title: 'Summon a Creature?', description: `${SCHWERT} — free Creature summon!`, eligibleCards: da });
  assert.deepEqual(frage(neu({ hand: [BEAUTY, MOTHER] }), [BEAUTY, MOTHER]), { cardName: MOTHER, handIndex: 1, zoneSlot: 2 });
  assert.deepEqual(frage(neu({ hand: [BEAUTY] }), [BEAUTY]), { cancelled: true });
});

test('Schlagziel: der Hero, den Schlag und Fläche zusammen fällen; keine Geschützten', () => {
  const Z = [0, 1, 2].map(i => ({ id: `h${i}`, type: 'hero', owner: 1, heroIdx: i }));
  const z = (o) => LP.schlagZiel(neu(o), 0, Z)[0];
  assert.equal(z({ hand: [MOTHER], geg: [450, 400, 100] }), 'h1');
  assert.equal(z({ geg: [450, 400, 250] }), 'h2', 'ohne Mother nur 300');
  assert.equal(z({ geg: [300, 500, 500], gstat: [{ shielded: { stacks: 1 } }, {}, {}] }) === 'h0', false);
});

test('Sleeping Beauty nur, wenn der zweite Schlag etwas bringt und Arthor ihren Tod übersteht', () => {
  const w = (o) => LP.beautyWert(neu({ hand: [MOTHER], ...o }), 0);
  assert.ok(w({}) > 0, 'zweiter Kill an 400er-Heroes');
  assert.equal(w({ hp: [400, 300, 300] }), 0);
  const immun = { immune: { duration: 1 } };   // Nachschutz nach Freeze/Stun: hält keinen Schaden ab (Runde 8, Nr. 20)
  assert.equal(w({ gstat: [{}, immun, immun] }), w({}));
});

test('Jenny lässt Arthor Summoning Magic und Fighting und gräbt tief, solange ein Teil fehlt', () => {
  const Z = [[B, 0, 'Diplomacy'], [B, 1, 'Trade'], [A, 0, 'Decay Magic'], [A, 1, 'Fighting'], [A, 2, 'Summoning Magic'], [J, 0, 'Friendship'], [J, 1, 'Magic Arts']].map(([h, s, n]) => ({ id: `${h}-${s}`, type: 'ability', owner: 0, heroIdx: h, slotIdx: s, cardName: n }));
  const w = LP.jennyWahl(neu(), 0, Z);
  assert.ok(!w.includes('1-1') && !w.includes('1-2') && w.includes('0-0'));
  const voll = [ERBE, MOTHER, MOTHER, VOICE, GIFT, 'Trial of Coolness', 'Perfect Disguise'];
  assert.ok(LP.jennyWahl(neu({ auf: false, sm: 0, teile: [CIRCLE], brett: [[J, 0, SCHWERT]], hand: voll }), 0, Z).length >= 3);
  assert.ok(LP.jennyWahl(neu({ hand: voll }), 0, Z).length <= 2);
});

test('Divine Gift: Bill, aber nicht, solange er und Arthor voll sind', () => {
  assert.equal(LP.opfer(neu(), 0), -1);
  assert.equal(LP.opfer(neu({ hp: [250, 550, 300] }), 0), B);
  assert.equal(LP.opfer(neu({ hp: [400, 400, 300] }), 0), B);
  assert.equal(LP.opfer(neu({ hp: [350, 550, 0] }), 0), -1, 'sonst stünde Arthor allein');
});

test('Start und Aufstieg: Circle zuerst (auf Arthor), Bonus Summoning Magic, kein zweites Schwert', () => {
  const e = neu({ auf: false });
  assert.deepEqual(LP.antwort(e, 0, { type: 'cardGalleryMulti', title: BILL, cards: [{ name: SCHWERT }, { name: CIRCLE }] }), { selectedCards: [CIRCLE, SCHWERT] });
  assert.deepEqual(LP.antwort(e, 0, { type: 'optionPicker', title: 'Ascension Bonus', options: [{ id: '0', label: 'Fighting' }, { id: '1', label: 'Summoning Magic' }] }), { optionId: '1' });
  assert.equal(!!LP.veto(e, 0, { art: 'artefakt', cardName: SCHWERT }), true);
  assert.equal(!!LP.veto(neu({ auf: false, teile: [CIRCLE] }), 0, { art: 'artefakt', cardName: SCHWERT }), false);
});

test('Suche und Rückholung: Gathering vor dem Aufstieg, Voice danach; Forceful Revival holt die Mother nur ohne eine im Takt', () => {
  assert.equal(LP.cheeseWahl(neu({ auf: false }), 0), GATHERING);
  assert.equal(LP.cheeseWahl(neu(), 0), VOICE);
  assert.equal(LP.revivalWahl(neu({ abl: [MOTHER] }), 0, [MOTHER]), MOTHER);
  assert.equal(LP.revivalWahl(neu({ hand: [MOTHER], abl: [MOTHER] }), 0, [MOTHER]), null);
  assert.equal(LP.boomerangWahl(neu({ auf: false, teile: [CIRCLE], abl: [SCHWERT, 'Juice'] }), 0), SCHWERT);
});

test('CPU-Gehirn: ein Creature-Effekt, der die Aktion kostet, ist Kandidat der Action Phase', () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '../cards/effects/_cpu.js'), 'utf8');
  assert.match(src, /candidates\.push\(\.\.\.kreaturAktionsKandidaten\(engine, cpuIdx\)\)/);
  assert.equal(neu().kreaturKostetAktion({ name: MOTHER }, require('../cards/effects/the-spawn-mother')), true);
});
