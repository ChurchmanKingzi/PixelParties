'use strict';
// ★ Spielgestalter 24.12.2026 (Burning Inferno, Luna Pele): Das Deck soll mit Burns jonglieren — zufügen (Pele zieht), ernten (Heart of the
// Mountain, Candlestick Squire), danach die eigenen Burns wieder heilen (Waitress, Candlestick Squire, Coffee), am besten vor dem Heat Wave.
// Und: brennende eigene Ziele schließen Heat Wave nicht aus; die CPU wägt Kills und Schaden beider Seiten ab.
process.env.JWT_SECRET ||= 'x'; process.env.DATABASE_URL ||= 'file:/tmp/pp-test.db'; process.env.PP_NO_LISTEN = '1';
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const RAIL = require('../cards/effects/_leitplanke-brand');
const LP = require('../cards/effects/_cpu-leitplanken');
const BC = require('../cards/effects/_brand-cpu');
const HW = require('../cards/effects/heat-wave');
const KIAI = require('../cards/effects/luna-kiai');
const { _test } = require('../cards/effects/_cpu');

const PELE = 'Luna Pele, the Flame Dancer';
/** `hp`/`gegnerHp` je Held, `brennt`/`gegnerBrennt` Helden-Indizes, `alt`: Brände aus dem Vorzug, `brett`: Karten im eigenen Support (liegen seit einem Zug). */
function neu({ hand = [], hp = [400, 400, 400], gegnerHp = [400, 400, 400], brennt = [], gegnerBrennt = [], alt = false, brett = [], gold = 0, phase = 2 } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, hps, b) => namen.map((name, i) => ({ name, hp: hps[i], maxHp: 400, atk: 0, baseAtk: 0, statuses: b.includes(i) ? { burned: { permanent: true, appliedTurn: alt ? 3 : 5 } } : {}, buffs: {} }));
  const spieler = (username, heroes, extra) => ({ username, socketId: null, hand: [], heroes, abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
    mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], areaZone: [], gold: 0, ...extra });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, log: [], hoptUsed: {}, players: [
    spieler('CPU', hs(['Alex, Trainer of Heroes', PELE, 'Barker, the Monster Tamer'], hp, brennt), { hand: [...hand], gold }),
    spieler('G', hs(['Barker, the Monster Tamer', 'Barker, the Monster Tamer', 'Barker, the Monster Tamer'], gegnerHp, gegnerBrennt), {}),
  ] };
  // Pele: Destruction Magic 3 (wirkt Heat Wave); Barker: Summoning Magic 1 (beschwört Waitress/Squire/Kiai).
  gs.players[0].abilityZones[1][0] = Array(3).fill('Destruction Magic');
  gs.players[0].abilityZones[2][0] = ['Summoning Magic'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {}; e._cpuPlayerIdx = 0; e._deckProfileCache = [null, null];
  for (let i = 0; i < 3; i++) e._trackCard('Destruction Magic', 0, 'ability', 1, 0);
  e._trackCard('Summoning Magic', 0, 'ability', 2, 0);
  brett.forEach((name, z) => { gs.players[0].supportZones[0][z] = [name]; const i = e._trackCard(name, 0, 'support', 0, z); i.turnPlayed = 3; });
  return e;
}
const karte = (cardName) => ({ art: 'karte', cardName, zusatz: true, heroIdx: 2 });
const effekt = (e, cardName) => ({ art: 'kreaturEffekt', cardName, inst: e.cardInstances.find(i => i.name === cardName && i.zone === 'support') });
const artefakt = (cardName) => ({ art: 'artefakt', cardName });
const heldZiel = (owner, heroIdx) => ({ id: `hero-${owner}-${heroIdx}`, type: 'hero', owner, heroIdx });
const heatWave = (e) => !HW.cpuPlayVeto(e, 0, 1, { additional: false });

test('Die Leitplanke gilt für das Brand-Deck, nicht für andere Decks', () => {
  const e = neu();
  assert.equal(RAIL.gilt(e, 0), true);
  assert.equal(RAIL.gilt(e, 1), false);
});

test('Erst ernten, dann heilen: solange Heart of the Mountain oder Squires Effekt zieht, warten die Heiler', () => {
  const e = neu({ hand: ['Waitress', 'Heart of the Mountain'], brennt: [0], gegnerBrennt: [0], gold: 10 });
  assert.equal(LP.veto(e, 0, karte('Waitress')), 'brand', 'Heart of the Mountain zieht noch 2');
  assert.ok(LP.vorrang(e, 0, artefakt('Heart of the Mountain')) > 0);
  e.gs.players[0].hand = ['Waitress'];
  assert.equal(LP.veto(e, 0, karte('Waitress')), null);
  assert.ok(LP.vorrang(e, 0, karte('Waitress')) > 0, 'danach unbedingt heilen');
  const s = neu({ brennt: [0], brett: ['Candlestick Squire', 'Waitress'] });
  assert.equal(LP.veto(s, 0, effekt(s, 'Waitress')), 'brand', 'Squire zieht zuerst');
  assert.ok(LP.vorrang(s, 0, effekt(s, 'Candlestick Squire')) > 0);
  s.gs.hoptUsed[`creature-effect:${effekt(s, 'Candlestick Squire').inst.id}`] = 5;
  assert.equal(LP.veto(s, 0, effekt(s, 'Waitress')), null);
  assert.ok(LP.vorrang(s, 0, effekt(s, 'Waitress')) > 0);
});

test('Unbezahlbares Heart of the Mountain hält die Heilung nicht auf; ohne eigenen Brand kein Vorrang', () => {
  const e = neu({ hand: ['Waitress', 'Heart of the Mountain'], brennt: [0], gegnerBrennt: [0], gold: 0 });
  assert.equal(LP.veto(e, 0, karte('Waitress')), null);
  assert.ok(LP.vorrang(e, 0, karte('Waitress')) > 0);
  assert.equal(LP.vorrang(neu({ hand: ['Waitress'], gegnerBrennt: [0, 1] }), 0, karte('Waitress')), 0);
});

test('Kommt gleich ein Heat Wave und es brennt noch wenig, warten die Zieher auf Main Phase 2 — die Heiler nicht', () => {
  const o = { hand: ['Heat Wave', 'Heart of the Mountain', 'Waitress'], brennt: [1], gold: 10 };
  const e = neu(o);
  assert.equal(LP.veto(e, 0, artefakt('Heart of the Mountain')), 'brand');
  assert.equal(LP.veto(e, 0, karte('Waitress')), null);
  assert.equal(LP.veto(neu({ ...o, phase: 4, hand: ['Heart of the Mountain'], gegnerBrennt: [0, 1, 2] }), 0, artefakt('Heart of the Mountain')), null);
});

test('Heil-Ziel: der Held, den Heat Wave träfe, vor dem Wirker; ein tödlicher Tick vor allem; nie ein Gegner', () => {
  const ziele = [heldZiel(0, 1), heldZiel(0, 2), heldZiel(1, 0)];
  const wahl = (e) => LP.ziel(e, 0, { validTargets: ziele, config: { title: 'Candlestick Squire' } });
  assert.deepEqual(wahl(neu({ hand: ['Heat Wave'], brennt: [1, 2], gegnerBrennt: [0] })), ['hero-0-2']);
  assert.deepEqual(wahl(neu({ hand: ['Heat Wave'], hp: [400, 60, 400], brennt: [1, 2], gegnerBrennt: [0] })), ['hero-0-1']);
  assert.equal(LP.ziel(neu({ gegnerBrennt: [0] }), 0, { validTargets: [heldZiel(1, 0)], config: { title: 'Candlestick Squire' } }), undefined);
});

test('Coffee heilt den Helden, der mit der geschenkten Action Heat Wave wirken kann', () => {
  const e = neu({ hand: ['Coffee', 'Heat Wave'], brennt: [1, 2], gegnerBrennt: [0, 1, 2], alt: true, gold: 10 });
  assert.deepEqual(LP.ziel(e, 0, { validTargets: [heldZiel(0, 1), heldZiel(0, 2)], config: { title: 'Coffee' } }), ['hero-0-1']);
  assert.ok(LP.vorrang(e, 0, artefakt('Coffee')) > 0);
  assert.equal(LP.vorrang(neu({ hand: ['Coffee', 'Heat Wave'], brennt: [1], gegnerBrennt: [0], gold: 10 }), 0, artefakt('Coffee')), 0, 'ein Brand aus diesem Zug lässt sich mit Coffee nicht heilen');
});

test('Luna Kiai: ein Brand, den ein Heiler noch in diesem Zug nimmt, kostet nichts', () => {
  const bonus = (e) => KIAI.cpuMeta.activationScoreBonus(e, 0, _test.CPU_META_HELPERS);
  const o = { hand: ['Luna Kiai', 'Heat Wave', 'Heat Wave'], brennt: [1] };
  const ohne = bonus(neu(o));
  const mit = bonus(neu({ ...o, hand: [...o.hand, 'Waitress', 'Waitress'] }));
  assert.ok(ohne < 0, `ohne Heiler ${ohne}`);
  assert.ok(mit > 20, `mit Heiler ${mit}`);
});

test('Heat Wave trotz eigener Brände: gespielt für Kills oder deutlich mehr Schaden, nicht für ein schlechtes Geschäft', () => {
  assert.equal(heatWave(neu({ hand: ['Heat Wave'], brennt: [0, 2], gegnerBrennt: [0], gegnerHp: [150, 400, 400] })), true, 'ein Kill für 2 × 150');
  assert.equal(heatWave(neu({ hand: ['Heat Wave'], brennt: [0, 2], gegnerBrennt: [0], gegnerHp: [210, 400, 400] })), true, 'der folgende Tick besiegt ihn');
  assert.equal(heatWave(neu({ hand: ['Heat Wave'], brennt: [0, 2], gegnerBrennt: [0, 1, 2] })), true, 'drei Treffer gegen zwei');
  assert.equal(heatWave(neu({ hand: ['Heat Wave'], brennt: [0, 2], gegnerBrennt: [0] })), false, 'ein Treffer gegen zwei');
  assert.equal(heatWave(neu({ hand: ['Heat Wave'], hp: [150, 400, 150], brennt: [0, 2], gegnerBrennt: [0, 1, 2] })), false, 'zwei eigene Helden fallen');
  assert.equal(heatWave(neu({ hand: ['Heat Wave'], hp: [150, 400, 150], brennt: [0, 2], gegnerBrennt: [0], gegnerHp: [150, 0, 0] })), true, 'der letzte gegnerische Held fällt: Sieg');
});

test('Heat Wave: Dichotomy halbiert die eigenen Treffer', () => {
  const o = { hand: ['Heat Wave'], brennt: [0, 2], gegnerBrennt: [0, 1], gegnerHp: [400, 400, 0], hp: [300, 400, 300] };
  assert.equal(heatWave(neu(o)), false);
  assert.equal(heatWave(neu({ ...o, brett: ['Dichotomy of Luna and Tempeste'] })), true);
  assert.equal(BC.eigenBrandSchaden(neu({ brett: ['Dichotomy of Luna and Tempeste'] }), 0), 0.5);
});

test('Divine Gift of Fire: auf den Gegner, vor dem Ziehen — und erst, wenn es dort mindestens zwei neue Brände bringt', () => {
  const dgf = 'Divine Gift of Fire';
  const wahl = (e) => LP.antwort(e, 0, { type: 'playerPicker', title: dgf });
  const e = neu({ hand: [dgf, 'Heart of the Mountain'], brennt: [0, 1], gold: 10 });
  assert.deepEqual(wahl(e), { playerIdx: 1 });
  assert.equal(LP.beansprucht(e, 0, { type: 'playerPicker', title: dgf }), true, 'die Suche wählt nicht neu');
  assert.equal(LP.veto(e, 0, karte(dgf)), null);
  assert.equal(LP.veto(e, 0, artefakt('Heart of the Mountain')), 'brand', 'das Ziehen wartet auf die neuen Brände');
  e.gs.players[0]._oncePerGameUsed = new Set(['divineGift']);
  assert.equal(LP.veto(e, 0, artefakt('Heart of the Mountain')), null, 'Divine Gift ist verbraucht');
  assert.equal(LP.veto(neu({ hand: [dgf], gegnerBrennt: [0, 1] }), 0, karte(dgf)), 'brand', 'nur noch ein neuer Brand: aufheben');
  assert.equal(LP.veto(neu({ hand: [dgf], gegnerHp: [400, 0, 0] }), 0, karte(dgf)), null, 'der letzte gegnerische Held');
  const schutz = neu({ hand: [dgf] }); schutz.gs.firstTurnProtectedPlayer = 1;
  assert.equal(LP.veto(schutz, 0, karte(dgf)), 'brand', 'Erste-Runden-Schutz: verpufft');
});
