'use strict';
// Spielgestalter 30.12.2026 („Morph and Kill"): nie in der Basisform enden, Counter hamstern, Deep-Drowned nur mit vielen Countern, eigene Creatures nur als Starter, Lamp/Vial in der passenden Form.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const P = require('../cards/effects/_waflav-plan');
const LP = require('../cards/effects/_leitplanke-waflav');

const { BASIS, S, F, G, T, D } = P;
const z = (o) => ({ form: BASIS, stapel: [], c: 0, H: [0, 0, 0, 0, 0], K: [4, 3, 2, 3, 2], A: [0, 0, 0, 0, 0], ab: [], zieh: true, anl: -1, surge: true, lampe: 0, vial: 0, qa: false, heavy: false, bonus: 0, phase: 2, gross: 5,
  hG: [[400, 0, 0], [400, 0, 0], [400, 0, 0]], cG: [], cE: [], ...o });
/** Endform eines Plans, Schritt für Schritt nachgespielt. */
function ende(start) {
  let x = start;
  for (const s of P.plane(start).schritte) { const m = P.zuege(x).find(y => y.name === s); assert.ok(m, `Schritt ${s} gibt es`); x = m.n; }
  return x;
}

test('Endform: nie die Basisform, nie Thunderstruck, wenn es anders geht', () => {
  for (const o of [{ H: [2, 0, 0, 1, 0], K: [2, 3, 2, 2, 2] }, { form: S, stapel: [BASIS], c: 2, H: [1, 1, 1, 0, 0] }, { c: 2, H: [0, 0, 1, 1, 0] }, { form: S, stapel: [BASIS], c: 7, H: [1, 1, 0, 0, 1] }]) {
    const e = ende(z(o));
    assert.notEqual(e.form, BASIS); assert.notEqual(e.form, T);
  }
});

test('Deep-Drowned erst mit vielen Countern: davor absteigen und sammeln', () => {
  const s = P.plane(z({ form: S, stapel: [BASIS], c: 7, H: [1, 1, 0, 0, 1], A: [2, 0, 0, 0, 0] })).schritte;
  assert.equal(s[0], 'ab');
  assert.ok(s.includes(`auf:${D}`));
  assert.ok(!P.plane(z({ form: S, stapel: [BASIS], c: 4, H: [0, 0, 0, 0, 1], K: [0, 0, 0, 0, 0] })).schritte.join().startsWith(`auf:${D}`), 'nicht den ganzen Vorrat sofort');
});

test('Angriff in einer starken Form, Lamp in Flamebathed, Vial in Swampborne', () => {
  const s = P.plane(z({ form: S, stapel: [BASIS], c: 2, H: [1, 1, 1, 0, 0], anl: 2, bonus: 20, qa: true, heavy: true, lampe: 1, vial: 1 })).schritte;
  const form = (k) => s.slice(0, k).filter(x => x.startsWith('auf:')).at(-1);
  assert.ok(form(s.indexOf('vial')).startsWith(`auf:${G}`), s.join(' > '));
  assert.ok(form(s.indexOf('lampe')).startsWith(`auf:${F}`));
  assert.ok(form(s.indexOf('heavy')).startsWith(`auf:${G}`));
});

test('Eigene Creature nur als Starter: kein Counter, kein Stormkissed, keine kleine gegnerische Creature', () => {
  const art = (o) => P.angriffsZiel(z({ cE: [[40, 30]], ...o }), 80).art;
  assert.equal(art({}), 'eigen');
  assert.equal(art({ c: 1 }), 'held');
  assert.equal(art({ H: [1, 0, 0, 0, 0] }), 'held');
  assert.equal(art({ cG: [[50, 40, 0]] }), 'feind');
  assert.equal(art({ form: S }), 'held', 'als Stormkissed gibt es keinen Counter');
});

function brett({ form = BASIS, stapel = [], c = 0, hand = [], phase = 2, fi = 0, deck = [S, S, S, S, F, F, F, G, G, T, T, T, D, D, 'Disgruntled Forest Warden', 'Fighting', 'Fighting', 'Juice', 'Juice', 'Juice'], guard = false } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map(name => ({ name, hp: 400, maxHp: 400, atk: P.ATK[name] || 40, baseAtk: P.ATK[name] || 40, statuses: {}, buffs: {} })), abilityZones: [leer(), leer(), leer()],
    supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], heroesActedThisTurn: [], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold: 8 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, ['Alice, the Puppeteer Girl', form, 'Cooldin, King of Coolness'], deck), seite('Gegner', ['Juice'], ['Cooldin, King of Coolness', 'Hel, the Bound Specter', 'Ingo, Investor of Evil'], [])] };
  const p = gs.players[0]; p.abilityZones[0] = [['Destruction Magic'], ['Summoning Magic'], []]; p.abilityZones[1] = [['Cannibalism'], ['Toughness'], fi ? Array(fi).fill('Fighting') : []];
  if (c) p.heroes[1]._evolutionCounters = c; if (stapel.length) p.heroes[1]._formStack = [...stapel];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  if (guard) { p.supportZones[2][0] = ['Aggressive Town Guard']; e._trackCard('Aggressive Town Guard', 0, 'support', 2, 0).counters.currentHp = 40; }
  return e;
}

test('Leitplanke: der erste Schritt hat Vorrang, alles andere an Waflav wartet', () => {
  const e = brett({ hand: [S, S, T] });
  assert.ok(LP.vorrang(e, 0, { art: 'handEffekt', cardName: S }) > 0);
  assert.equal(!!LP.veto(e, 0, { art: 'aufstieg', cardName: T, heroIdx: 1 }), true);
  const e2 = brett({ c: 1, hand: [S, T] });
  assert.ok(LP.vorrang(e2, 0, { art: 'aufstieg', cardName: S, heroIdx: 1 }) > 0 || LP.schritt(e2, 0) === 'zieh');
});

test('Festgefahren: Magnetic Potion holt Stormkissed, Leadership gräbt, die Starthand ohne Weg wird getauscht', () => {
  const e = brett({ hand: ['Voice in your Head', 'Juice', T] });
  assert.equal(LP.festgefahren(e, 0), true);
  assert.equal(LP.sucheWahl(e, 0, ['Disgruntled Forest Warden', S, D]), S);
  assert.equal(LP.antwort(e, 0, { type: 'handPick', title: 'Leadership Lv2', maxSelect: 3 }).selectedCards.length, 3);
  assert.equal(LP.mulligan(e, 0, ['Juice', T, 'Voice in your Head']), 'mulligan');
  assert.equal(LP.mulligan(e, 0, ['Juice', S]), 'keep');
  assert.equal(LP.mulligan(e, 0, ['Quick Attack', 'Fighting', 'Aggressive Town Guard']), 'keep');
});

test('Alices Zonen bleiben für die Warden frei', () => {
  const e = brett({ hand: ['Disgruntled Forest Warden'] }), v = (hi) => !!LP.veto(e, 0, { art: 'karte', cardName: 'Aggressive Town Guard', heroIdx: hi, zusatz: true });
  assert.equal(v(0), true); assert.equal(v(2), false);
});
