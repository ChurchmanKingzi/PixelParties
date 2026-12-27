'use strict';
// Spielgestalter 27.12.2026 („Slip 'n Slide"): der Planer sucht den größten WERT der Rutsch-Auslöser, keine feste Reihenfolge; Skates höchstens eine je Hero, Summoning Magic bis 2.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const P = require('../cards/effects/_slippery-plan');
const LP = require('../cards/effects/_leitplanke-slippery');

const { SPIKE, WHOOL, SNOWMAN, NARW, SNOBBIT, POLAR, PENGU, ICE, SKATES } = P;
const SM = 'Summoning Magic', JOURNAL = 'Alchemic Journal', QUICK = 'Elixir of Quickness', ACID = 'Acid Vial';
const DECK = [SPIKE, SPIKE, WHOOL, SNOWMAN, NARW, SNOBBIT, POLAR, PENGU, ICE, SKATES, SM, 'Leadership', 'Wheels', 'Coffee', JOURNAL, 'Golden Ankh'];
const [C, H, I] = [0, 1, 2];

/** `brett`/`feind`: [[Hero, Zone, Name], …]. */
function neu({ hand = [], brett = [[H, 0, SKATES]], feind = [], phase = 2, geg = [400, 400, 400], hp = [400, 250, 400], ice = false, sm = [0, 0, 1], gold = 30, potion = [QUICK, ACID] } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, ['Cooldin, King of Coolness', 'Hel, the Bound Specter', 'Ingo, Investor of Evil'], hp, DECK),
    seite('Gegner', ['Juice'], ['Toras, Master of all Weapons', 'Fiona, the Princess of Blackport', 'Willy, the Valiant Leprechaun'], geg, [])] };
  const p = gs.players[0]; p.potionDeck = [...potion];
  sm.forEach((n, i) => { if (n) p.abilityZones[i][1] = Array(n).fill(SM); });
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  brett.forEach(([hi, z, n]) => { p.supportZones[hi][z] = [n]; e._trackCard(n, 0, 'support', hi, z).turnPlayed = 1; });
  feind.forEach(([hi, z, n]) => { gs.players[1].supportZones[hi][z] = [n]; e._trackCard(n, 1, 'support', hi, z); });
  if (ice) { gs.areaZones[0].push(ICE); e._trackCard(ICE, 0, 'area', -1, -1); }
  return e;
}
const id = (e, n, hi) => e.cardInstances.find(c => c.name === n && c.zone === 'support' && (hi == null || c.heroIdx === hi)).id;
/** Spielt den Plan im Abbild zu Ende; → { zuege, stand }. */
function durchspielen(e, opts) {
  let s = P.abbild(e, 0, opts); const zuege = [];
  for (let n = 0; n < 60; n++) {
    s.erst = null; const p = P.plane(s, 120).erst;
    if (!p) return { zuege, stand: s };
    if (p.id == null) { s = { ...s, phase: 'ice', ice: false }; continue; }
    if (s.phase === 'start' && p.q !== 'start') s = { ...s, phase: 'frei' };
    if (p.q === 'ice' && s.phase !== 'ice') s = { ...s, phase: 'ice', ice: false };
    if (p.q === 'skates') { if (s.phase === 'ice') s.phase = 'frei'; s.skates[p.von]--; }
    const c = s.c.find(x => x.id === p.id); c[{ start: 's', ice: 'i', skates: 'k' }[p.q]] = false;
    zuege.push(`${p.q}:${c.n.slice(9)} ${p.von}>${p.nach}`); P.bewege(s, c, p.nach);
  }
  throw new Error('Plan endet nicht');
}

test('Volle Mitte: der Planer verschiebt abwechselnd, bis alle gerutscht sind', () => {
  const e = neu({ brett: [[H, 0, SKATES], [H, 1, SPIKE], [H, 2, SPIKE], [I, 0, SPIKE], [C, 0, WHOOL]] });
  const { zuege } = durchspielen(e, { phase: 'start', ohneIce: true }), start = zuege.filter(z => z.startsWith('start'));
  assert.equal(start.length, 4, 'jede genau einmal');
  assert.match(start[0], / 1>/, 'aus der Mitte schaffen wir Platz');
  assert.ok(start.slice(1).some(z => />1$/.test(z)));
});

test('Fast volles Brett: die Suche mit schmalem Strahl findet fast den Wert der erschöpfenden Suche', () => {
  const e = neu({ ice: true, brett: [[C, 0, SPIKE], [C, 1, SPIKE], [H, 0, SKATES], [H, 1, SNOWMAN], [H, 2, WHOOL], [I, 0, SPIKE], [I, 1, PENGU]] });
  const s = P.abbild(e, 0, { phase: 'start' }), voll = P.plane(s, 20000).wert;
  assert.ok(P.plane(s, 600).wert >= voll * 0.99, `${P.plane(s, 600).wert} gegen ${voll}`);
});

test('Wert vor Menge: Spikeblock rutscht dorthin, wo er besiegt', () => {
  const erst = (geg) => LP.rutschen(neu({ brett: [[H, 0, SKATES], [H, 1, SPIKE]], geg }), 0, { phase: 'start', offen: null });
  assert.equal(erst([400, 400, 80]).heroIdx, I);
  assert.equal(erst([80, 400, 400]).heroIdx, C);
  assert.equal(erst([0, 400, 400]).heroIdx, I, 'kein Schaden an einem Besiegten');
});

test('Erst beschwören, dann Ice und Skates; ohne Platz geht das Rutschen vor', () => {
  const brett = [[H, 0, SKATES], [H, 1, SPIKE]], ver = (e, a) => !!LP.veto(e, 0, a);
  const skates = { art: 'ausruestungsEffekt', cardName: SKATES, heroIdx: H }, ice = { art: 'areaEffekt', cardName: ICE };
  assert.equal(ver(neu({ brett, hand: [SPIKE], ice: true }), ice), true);
  const spaeter = neu({ brett, hand: [SPIKE], ice: true, phase: 4 });
  assert.equal(ver(spaeter, skates) !== ver(spaeter, ice), true, 'genau der geplante nächste Schritt ist erlaubt');
});

test('Skates: höchstens eine je Hero, nie zwei bei Hel; eine Lücke auf dem Brett bleibt', () => {
  const e = neu({ hand: [SKATES] });
  assert.equal(LP.veto(e, 0, { art: 'ausruesten', cardName: SKATES, heroIdx: H }), true);
  assert.equal(LP.veto(e, 0, { art: 'ausruesten', cardName: SKATES, heroIdx: I }), false);
  const voll = neu({ hand: [WHOOL], brett: [[C, 0, SPIKE], [C, 1, SPIKE], [C, 2, SPIKE], [H, 0, SKATES], [H, 1, SPIKE], [H, 2, SPIKE], [I, 0, SPIKE], [I, 1, SPIKE]] });
  assert.equal(LP.veto(voll, 0, { art: 'karte', cardName: WHOOL, heroIdx: I }), true);
});

test('Summoning Magic nur bis Stufe 2, erst bei möglichst vielen Heroes', () => {
  const an = (o, hi) => LP.veto(neu({ hand: [SM], ...o }), 0, { art: 'faehigkeitAnlegen', cardName: SM, heroIdx: hi });
  assert.equal(an({ sm: [2, 2, 2] }, I), true);
  assert.equal(an({}, I), true, 'Hel und Cooldin haben noch keine');
  assert.equal(an({}, H), false);
  assert.equal(an({ hand: [SM, POLAR] }, I), false, 'Polar braucht Stufe 2');
});

test('Alchemic Journal zahlt die 5 Gold und holt den dringendsten Trank', () => {
  const opt = (potion) => LP.antwort(neu({ potion }), 0, { type: 'optionPicker', title: JOURNAL, options: [{ id: 'draw' }, { id: 'choose' }] }).optionId;
  assert.equal(opt([QUICK, ACID]), 'choose');
  assert.equal(opt([QUICK, QUICK]), 'draw', 'nur noch eine Art');
  const wahl = (o) => LP.antwort(neu(o), 0, { type: 'cardGallery', title: `${JOURNAL} — Choose a Potion`, cards: [{ name: QUICK }, { name: ACID }] }).cardName;
  assert.equal(wahl({ hand: [SPIKE] }), QUICK);
  assert.equal(wahl({ hand: [SPIKE], geg: [140, 400, 400] }), ACID);
});

test('Narw besiegt gegnerische Creatures, nicht blind die erste (für jedes Deck)', () => {
  const N = require('../cards/effects/slippery-narw');
  const e = neu({ brett: [[H, 0, SKATES], [H, 1, SPIKE], [I, 0, NARW]], feind: [[C, 0, WHOOL]] });
  const ziele = e.cardInstances.filter(c => c.zone === 'support' && c.name !== SKATES).map(c => ({ id: `z${c.id}`, type: 'equip', owner: c.owner, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardInstance: c }));
  assert.deepEqual(N.cpuResponse(e, 'effectTarget', { validTargets: ziele, playerIdx: 0 }), [`z${id(e, WHOOL)}`]);
  assert.deepEqual(N.cpuResponse(e, 'effectTarget', { validTargets: ziele.filter(z => z.owner === 0), playerIdx: 0 }), []);
});
