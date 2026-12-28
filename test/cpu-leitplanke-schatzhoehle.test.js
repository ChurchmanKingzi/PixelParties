'use strict';
// Spielgestalter 29.12.2026 („Guardians"): Deepsea Idol nur gegen Flächenschaden wertvoll (die CPU darf ins gegnerische Deck sehen); Rain gegen Bestie abwägen; Mao und Suche nach Lage; Zhu nur, wenn bezahlbar.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-schatzhoehle');
const { istFlaechenKarte } = require('../cards/effects/_flaechen-gefahr');
const Idol = require('../cards/effects/deepsea-idol');

const B = (n) => `Guardian Beast ${n}`, IDOL = 'Deepsea Idol', RAIN = 'Rain of Arrows', KREIS = 'The First Circle of Hell', MAO = 'Mao, the Vengeful Guardian';
const DECK = [...'Gou Hou Hu Ji Long Ma She Tu Yang Zhu'.split(' ').map(B), RAIN, IDOL, 'Leadership', 'Alchemy', 'Cute Cheese'];
const FLAECHE = ['Flame Avalanche', 'Flame Avalanche', 'Heat Wave', 'Fighting', 'Fighting'], EINZEL = ['Quick Attack', 'Quick Attack', 'Fighting', 'Fighting', 'Juice'];

/** brett/feind: [Held, Slot, Karte, HP?]; `neu`: diese Bestien liegen erst seit diesem Zug. */
function lage({ hand = [], hp = [400, 400, 400], geg = [400, 400, 400], brett = [], feind = [], gegDeck = EINZEL, gold = 8, abl = [], weg = [], gabl = [], gweg = [], kreis = true, phase = 3, turn = 7, neu = false, alchemy = 2 } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} })), abilityZones: [leer(), leer(), leer()],
    supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], heroesActedThisTurn: [], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold });
  const gs = { turn, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, ['Cooldin, King of Coolness', MAO, 'Alice, the Puppeteer Girl'], hp, DECK), seite('Gegner', ['Juice'], ['Cooldin, King of Coolness', 'Hel, the Bound Specter', 'Ingo, Investor of Evil'], geg, gegDeck)] };
  const [p, q] = gs.players; p.discardPile = [...abl]; p.deletedPile = [...weg]; q.discardPile = [...gabl]; q.deletedPile = [...gweg];
  p.abilityZones[0] = [['Leadership', 'Leadership'], Array(alchemy).fill('Alchemy'), []]; p.abilityZones[2] = [['Destruction Magic'], ['Summoning Magic'], []];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  const lege = (s, [h, z, n, leben]) => { gs.players[s].supportZones[h][z] = [n]; const i = e._trackCard(n, s, 'support', h, z); i.turnPlayed = neu && s === 0 ? turn : turn - 2; if (leben) i.counters.currentHp = leben; return i; };
  brett.forEach(x => lege(0, x)); feind.forEach(x => lege(1, x));
  if (kreis) { gs.areaZones[0] = [KREIS]; e._trackCard(KREIS, 0, 'area', -1, 0); }
  return e;
}
const VIER = [[0, 0, B('Tu')], [0, 1, B('Long')], [1, 0, B('Hu')], [1, 1, B('She')]];
const VIELE = [[0, 0, 'Vinepire', 50], [0, 1, 'Vinepire', 50], [1, 0, 'Vinepire', 50], [2, 0, 'Vinepire', 50]];

test('Flächenkarten werden am Vertrag erkannt', () => {
  const e = lage();
  for (const n of ['Flame Avalanche', 'Heat Wave', RAIN, 'Dark Deepsea God', 'The Spawn Mother', 'Carpet Bomblebee']) assert.equal(istFlaechenKarte(e, n), true, n);
  for (const n of ['Quick Attack', 'Juice', 'Vinepire', 'Healing Melody']) assert.equal(istFlaechenKarte(e, n), false, n);
});

test('Deepsea Idol: mit Gefahr bleiben 4 Gold liegen, ohne Gefahr wird es weggemischt', () => {
  const alch = (o) => !!LP.veto(lage({ hand: [IDOL], brett: VIER, ...o }), 0, { art: 'faehigkeit', cardName: 'Alchemy', heroIdx: 0 });
  assert.equal(alch({ gegDeck: FLAECHE, gold: 4 }), true);
  assert.equal(alch({ gegDeck: FLAECHE, gold: 8 }), false, 'danach sind noch 4 da');
  assert.equal(alch({ gegDeck: EINZEL, gold: 4 }), false);
  const mischt = (gegDeck) => LP.antwort(lage({ hand: [IDOL, B('Tu')], brett: VIER, gegDeck }), 0, { type: 'handPick', title: 'Leadership Lv2', maxSelect: 3 });
  assert.deepEqual(mischt(EINZEL).selectedCards.map(c => c.cardName), [IDOL]);
  assert.deepEqual(mischt(FLAECHE), { cancelled: true });
});

test('Deepsea Idol (jede CPU): Ja, wenn eine Creature stirbt oder es weh tut; Nein bei Kleinschaden', () => {
  const e = lage({ brett: VIER }), eigene = e.cardInstances.filter(c => c.owner === 0 && c.zone === 'support');
  const frage = (amount) => { Idol.creatureDamageBatchCondition(e.gs, 0, e, eigene.slice(0, 2).map(inst => ({ inst, amount }))); return Idol.cpuResponse(e, 'generic', { type: 'confirm', title: IDOL }); };
  assert.deepEqual(frage(150), { confirmed: true });
  assert.equal(frage(10), null);
});

test('Rain of Arrows: gegen ein breites Brett schon früh, sonst erst die Bestie', () => {
  const zwei = VIER.slice(0, 2), v = (o) => LP.vorrang(lage({ hand: [RAIN, B('Tu')], brett: zwei, ...o }), 0, { art: 'karte', cardName: RAIN, heroIdx: 2, zusatz: false });
  assert.equal(v({ weg: ['Juice'] }), 0);
  assert.ok(v({ feind: VIELE, weg: ['Juice'] }) > 0, 'räumt vier Creatures');
  assert.ok(v({ geg: [60, 60, 0] }) >= 1000, 'gewinnt');
});

test('Rain und Parität: rettet oder kippt den nächsten Zug', () => {
  const p = (o) => LP.rainParitaet(lage({ hand: [RAIN, B('Tu')], brett: VIER, ...o }), 0);
  const nutzlos = { neu: true };   // frisch gelegte Bestien zahlen nicht mehr
  assert.ok(p({ weg: ['Juice', 'Juice'], ...nutzlos }) > 0, 'zwei Gelöschte kämen sonst allein zurück');
  assert.ok(p({ abl: ['Juice'], ...nutzlos }) < 0);
  assert.equal(p({ abl: ['Juice', 'Juice', 'Juice'] }), 0, 'eine Zahlung kann es noch richten');
});

test('Mao: nach Lage — Hu für eine weitere Bestie, Ma nicht ohne größeren Zug', () => {
  const kar = Array(6).fill('Juice'), Z = (e) => e.cardInstances.filter(c => c.owner === 0 && c.zone === 'support').map(c => ({ id: c.name, type: 'equip', owner: 0, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardInstance: c }));
  const wahl = (o) => { const e = lage({ neu: true, phase: 4, ...o }); return LP.ziel(e, 0, { validTargets: Z(e), config: { title: MAO } })[0]; };
  assert.equal(wahl({ brett: [[0, 0, B('Hu')], [0, 1, B('Ma')]], hand: [B('Tu')], gabl: [...kar, ...kar] }), B('Hu'));
  assert.equal(wahl({ brett: [[0, 0, B('Tu')], [0, 1, B('Ma')]], gabl: [...kar, ...kar, ...kar] }), B('Tu'));
  assert.equal(wahl({ brett: [[0, 0, B('Hou')], [0, 1, B('Ma')]], feind: VIELE, gabl: [...kar, ...kar] }), B('Hou'));
});

test('Suche nach Lage: Tu am Anfang, Ji unter Druck, Long vor She', () => {
  const s = (o) => LP.sucheWahl(lage(o), 0, [B('Tu'), B('Ji'), B('Long'), B('She')]);
  assert.equal(s({ turn: 1, hand: [] }), B('Tu'));
  const w = (e, n) => LP.bestieWert(e, 0, B(n));
  const druck = lage({ hp: [100, 0, 100], turn: 3 }), ruhig = lage();
  assert.ok(w(druck, 'Ji') > w(ruhig, 'Ji') + 15);
  assert.ok(w(ruhig, 'Long') > w(ruhig, 'She'));
});

test('Zhu: bezahlbar → die anderen Zahler warten', () => {
  const acht = [B('Tu'), B('Ma'), B('Hou'), ...Array(5).fill('Juice')], e = lage({ brett: [[0, 0, B('Zhu')], [0, 1, B('Tu')]], abl: acht, gabl: Array(8).fill('Juice') });
  assert.equal(LP.zhuNah(e, 0), true);
  assert.equal(!!LP.veto(e, 0, { art: 'kreaturEffekt', cardName: B('Tu'), inst: e.cardInstances.find(c => c.name === B('Tu')) }), true);
  assert.ok(LP.vorrang(e, 0, { art: 'kreaturEffekt', cardName: B('Zhu') }) > 0);
  assert.equal(LP.zhuNah(lage({ brett: [[0, 0, B('Zhu')]], abl: acht.slice(0, 4) }), 0), false);
});

test('Zweite Bestie für die Aktion: Cheese wartet bis nach der Action Phase, Leadership gräbt', () => {
  const e = (o) => lage({ hand: ['Cute Cheese', RAIN, IDOL], brett: [[1, 0, B('Hou')]], phase: 2, turn: 1, gegDeck: FLAECHE, kreis: false, ...o });
  const cheese = (o) => !!LP.veto(e(o), 0, { art: 'artefakt', cardName: 'Cute Cheese' });
  assert.equal(cheese({}), true);
  assert.equal(cheese({ phase: 4 }), false);
  assert.equal(cheese({ abl: ['Juice'] }), false, 'Ablage ist ohnehin voll');
  const mischt = (o) => LP.antwort(e(o), 0, { type: 'handPick', title: 'Leadership Lv2', maxSelect: 3 }).selectedCards?.length || 0;
  assert.equal(mischt({}), 3);
  assert.ok(mischt({ hand: ['Cute Cheese', RAIN, IDOL, B('Tu')] }) < 3, 'mit Bestie auf der Hand nicht');
});

test('Breiter Aufbau: Aggressive Town Guard zuerst (nur dann gratis), danach die Gratis-Bestie', () => {
  const GUARD = 'Aggressive Town Guard', e = lage({ hand: [GUARD, B('Tu')], phase: 2, turn: 1 });
  const karte = (a) => ({ art: 'karte', zusatz: true, heroIdx: 0, ...a });
  assert.equal(!!LP.veto(e, 0, karte({ cardName: B('Tu') })), true);
  assert.ok(LP.vorrang(e, 0, karte({ cardName: GUARD })) > 0);
  e.gs.players[0]._creaturesSummonedThisTurn = 1;
  assert.equal(!!LP.veto(e, 0, karte({ cardName: B('Tu') })), false);
  assert.equal(LP.vorrang(e, 0, karte({ cardName: GUARD })), 0, 'nicht mehr gratis');
});
