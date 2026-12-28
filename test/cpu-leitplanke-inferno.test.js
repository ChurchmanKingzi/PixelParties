'use strict';
// Spielgestalter 28.12.2026 („Burning Inferno"): Abilities über Alex, bis Pele Destruction Magic 3 hat; Heat Wave/Dance/Boiling Oil nach Lage; Barkers Start nach Gegner und Hand; Angry Cheese nie auf Pele.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-inferno');

const [DM, SM, HEAT, DANCE, OIL, DICHO] = ['Destruction Magic', 'Summoning Magic', 'Heat Wave', 'Dance of the Flame Pillars', 'Boiling Oil', 'Dichotomy of Luna and Tempeste'];
const [GOFF, SQUIRE, GRUNGE, KIAI, CHEESE] = ['Goff, the Burnbringer', 'Candlestick Squire', 'Grunge Harpyformer', 'Luna Kiai', 'Angry Cheese'];
const ALEX = 'Alex, Trainer of Heroes', PELE = 'Luna Pele, the Flame Dancer', BARKER = 'Barker, the Monster Tamer';
const DECK = [DM, DM, SM, HEAT, HEAT, DANCE, OIL, DICHO, GOFF, 'Gon, the Frostbringer', SQUIRE, GRUNGE, KIAI, CHEESE, 'Outbreak', 'Divine Gift of Fire'];
const [A, P, B] = [0, 1, 2], LANGSAM = ['Cooldin, King of Coolness', 'Hel, the Bound Specter', 'Ingo, Investor of Evil'], SCHNELL = ['Ida, the Adept of Destruction', 'Bomb Berserker Bartas', 'Toras, Master of all Weapons'];

function neu({ hand = [], dm = [0, 1, 0], hp = [500, 400, 450], geg = [400, 400, 400], gegner = LANGSAM, brand = [], gegBrand = [], ablage = [], feind = [], deck = DECK, gegeben = [], phase = 2, brett = [] } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d, br) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 500, atk: 40, baseAtk: 40, statuses: br.includes(i) ? { burned: { stacks: 1 } } : {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [0, 1, 2].map(i => gegeben.includes(i)), mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold: 20 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, [ALEX, PELE, BARKER], hp, deck, brand), seite('Gegner', ['Juice'], gegner, geg, [], gegBrand)] };
  const p = gs.players[0]; p.discardPile = [...ablage];
  p.abilityZones[A][0] = ['Training']; p.abilityZones[B][0] = ['Training']; p.abilityZones[B][1] = [SM]; p.abilityZones[P][0] = ['Singing'];
  dm.forEach((n, i) => { if (n) p.abilityZones[i][2] = Array(n).fill(DM); });
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  brett.forEach(([h, z, n]) => { p.supportZones[h][z] = [n]; e._trackCard(n, 0, 'support', h, z); });
  feind.forEach(([h, z, n]) => { gs.players[1].supportZones[h][z] = [n]; e._trackCard(n, 1, 'support', h, z); });
  return e;
}
const anlegen = (e, n, hi) => !!LP.veto(e, 0, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: hi });
const alexSucht = (e) => { const k = LP.antwort(e, 0, { type: 'cardGallery', title: ALEX, cards: [DM, SM].map(name => ({ name, source: 'deck' })) }).cardName; return [k, LP.antwort(e, 0, { type: 'abilityAttachTarget', title: ALEX, cardName: k, eligibleHeroIdxs: [P, B] }).heroIdx]; };

test('Abilities zuerst an Alex, auch ein zweites Mal über Training; danach erst direkt', () => {
  const e = neu({ hand: [DM] });
  assert.equal(anlegen(e, DM, P), true);
  assert.equal(anlegen(e, DM, A), false);
  const zweite = neu({ hand: [DM], gegeben: [A], dm: [1, 2, 0] });
  assert.equal(anlegen(zweite, DM, P), true, 'Training legt noch eine an Alex an');
  assert.equal(!!LP.veto(zweite, 0, { art: 'faehigkeit', cardName: 'Training', heroIdx: A }), false);
  zweite.gs.hoptUsed['free-ability:Training:0'] = 5;
  assert.equal(anlegen(zweite, DM, P), false, 'jetzt darf Pele direkt');
});

test('Alex sucht Destruction Magic für Pele, dann für einen zweiten Wirker', () => {
  assert.deepEqual(alexSucht(neu()), [DM, P]);
  assert.deepEqual(alexSucht(neu({ dm: [0, 3, 0] })), [DM, B]);
  assert.deepEqual(alexSucht(neu({ hp: [500, 0, 450] })), [DM, B]);
});

test('Aktion: nur ein Spell, der die Partie gewinnt, bekommt Vorrang', () => {
  const v = (n, o) => LP.vorrang(neu({ dm: [0, 3, 0], phase: 3, ...o }), 0, { art: 'karte', cardName: n, heroIdx: P, zusatz: false });
  assert.ok(v(HEAT, { geg: [150, 0, 0], gegBrand: [0] }) > 0);
  assert.equal(v(HEAT, { geg: [150, 0, 0] }), 0, 'brennt noch nicht');
  assert.equal(v(HEAT, { geg: [150, 40, 0], gegBrand: [0] }), 0, 'einer bleibt stehen');
  assert.ok(v(OIL, { geg: [80, 80, 0] }) > 0);
  assert.ok(v(DANCE, { geg: [100, 100, 0], ablage: [HEAT, OIL] }) > 0);
  assert.equal(v(DANCE, { geg: [100, 100, 0], ablage: [HEAT] }), 0, 'nur ein Ziel');
  assert.equal(v(DANCE, { geg: [140, 0, 0], hp: [100, 100, 100], ablage: [HEAT, OIL, 'Outbreak', DICHO, 'Fireshield'] }), 0, 'träfe auch alle eigenen tödlich');
  assert.equal(v(HEAT, { gegBrand: [0, 1, 2] }), 0);
});

test('Barkers Start: Goff gegen langsame Decks, Squire mit Burn-Quelle, Grunge ohne Ability', () => {
  const alle = [GOFF, SQUIRE, GRUNGE, KIAI];
  assert.equal(LP.barkerWahl(neu({ hand: [DM, OIL] }), 0, alle), GOFF);
  assert.equal(LP.barkerWahl(neu({ hand: [DM, OIL], gegner: SCHNELL }), 0, alle), null, 'ohne Burn-Quelle kein Squire: das Gelernte entscheidet');
  assert.equal(LP.barkerWahl(neu({ hand: [DM, KIAI], gegner: SCHNELL }), 0, alle), SQUIRE);
  assert.equal(LP.barkerWahl(neu({ hand: [DM, 'Divine Gift of Fire'] }), 0, alle), SQUIRE);
  assert.equal(LP.barkerWahl(neu({ hand: [OIL, HEAT] }), 0, alle), GRUNGE);
});

test('Angry Cheese: nur für etwas, das fehlt, und nie auf Pele', () => {
  const wahl = (o) => LP.cheeseWahl(neu({ dm: [0, 3, 0], ...o }), 0);
  assert.equal(wahl({ hand: [CHEESE] }), HEAT);
  assert.equal(wahl({ hand: [CHEESE, HEAT], ablage: [HEAT, OIL, 'Outbreak'] }), DANCE);
  assert.equal(LP.cheeseWahl(neu({ hand: [CHEESE] }), 0), null, 'ohne Stufe 2 noch nutzlos');
  assert.notEqual(LP.cheeseZahler(neu({ hp: [300, 400, 300] }), 0), P);
  assert.equal(LP.cheeseZahler(neu({ hp: [200, 400, 200] }), 0), -1);
  assert.equal(LP.cheeseZahler(neu({ hp: [400, 400, 300], brand: [B], brett: [[P, 0, DICHO]] }), 0), B, 'mit Dichotomy zahlt der Brennende nur die Hälfte');
});
