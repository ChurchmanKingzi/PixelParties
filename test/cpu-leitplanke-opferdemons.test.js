'use strict';
// Spielgestalter 27.12.2026 („Sacrificial Demons"): möglichst viele Opfer in der besten Reihenfolge, Elana erst nach dem Ausspielen (oder früh, wenn die Hand schwach ist), Idol blockiert sie nie.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-opferdemons');

const [MOURNER, FBALLER, CANNIBAL, FODDER, WARG, GRILL] = ['Ruin Mourner', 'Friendly Fireballer', 'Corpse Cannibal', 'Cannon Fodder', 'Rider Warg', 'Pyre Grill Master'].map(n => `Chaorc ${n}`);
const [BOULDOR, INFERNOUS, SERPENTOUS, HYDROGEN, HERBITHORN] = ['Bouldor', 'Infernous', 'Serpentous', 'Hydrogen', 'Herbithorn'].map(n => `${n} Demon`);
const [CHOSEN, CHOIR, TEMPLE, GUARD, SUSP, IDOL, FIREBALL, SM, OCC] = ['Chosen Sacrifice', 'Harpyformer Choir', 'Temple of Sacrifice', 'Guardian of Teocuilatl', 'Suspicious Monster', 'Deepsea Idol', 'Fireball', 'Summoning Magic', 'Occultism'];
const ELANA = 'Elana, the Rocky Rebel', CALA = 'Calamitusk, the Chaorc War Chief', ASRIEL = 'Asriel, the Sapling Sacrificer';
const DECK = [MOURNER, FBALLER, CANNIBAL, FODDER, WARG, GRILL, BOULDOR, INFERNOUS, SERPENTOUS, HYDROGEN, HERBITHORN, CHOSEN, CHOIR, TEMPLE, GUARD, SUSP, IDOL, FIREBALL, SM, OCC];
const [E, C, A] = [0, 1, 2];

/** `brett`: [[Hero, Zone, Name, frisch?], …]. */
function neu({ hand = [], brett = [], phase = 2, hp = [400, 450, 400], sm = [1, 1, 1], occ = 2, geg = [400, 400, 400], verbraucht = [], deck = DECK, crea = 2, opfer = 0 } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 450, atk: 40, baseAtk: 40, statuses: {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold: 10 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, [ELANA, CALA, ASRIEL], hp, deck),
    seite('Gegner', ['Juice'], ['Toras, Master of all Weapons', 'Fiona, the Princess of Blackport', 'Willy, the Valiant Leprechaun'], geg, [])] };
  const p = gs.players[0]; p._creaturesSummonedThisTurn = 1; p._creaturesSacrificedThisTurn = opfer;
  sm.forEach((n, i) => { if (n) p.abilityZones[i][1] = Array(n).fill(SM); });
  if (occ) p.abilityZones[A][0] = Array(occ).fill(OCC);
  if (crea) p.abilityZones[E][0] = Array(crea).fill('Creativity');
  for (const v of verbraucht) gs.hoptUsed[v] = 5;
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  brett.forEach(([hi, z, n, frisch]) => { p.supportZones[hi][z] = [n]; e._trackCard(n, 0, 'support', hi, z).turnPlayed = frisch ? 5 : 1; });
  return e;
}
const OCC_WEG = 'free-ability:Occultism:0', CALA_WEG = `hero-effect:${CALA}:0:${C}`;
const inst = (e, n) => e.cardInstances.find(c => c.name === n && c.zone === 'support');

test('Die Leitplanke gilt für Calamitusk/Asriel mit Chaorcs und Demons', () => {
  assert.equal(LP.gilt(neu(), 0), true);
  assert.equal(LP.gilt(neu(), 1), false);
});

test('Demons sind gute Opfer, der Mourner bleibt liegen', () => {
  const e = neu({ brett: [[E, 0, MOURNER], [E, 1, BOULDOR], [E, 2, FBALLER]], verbraucht: [CALA_WEG] });
  const p = LP.plane(e, 0);
  assert.equal(p.erst.q, 'occ');
  assert.equal(p.erst.opfer, inst(e, BOULDOR).id);
});

test('Frisches opfert nur Asriels Occultism', () => {
  const frisch = [[E, 0, CHOIR, true]];
  assert.equal(LP.plane(neu({ brett: frisch }), 0).erst.q, 'occ');
  assert.equal(LP.plane(neu({ brett: frisch, verbraucht: [OCC_WEG] }), 0).erst, null, 'Calamitusk darf nicht');
  assert.equal(LP.plane(neu({ brett: [[E, 0, FODDER, true]], verbraucht: [OCC_WEG] }), 0).erst.q, 'cala', 'Cannon Fodder schon');
});

test('Erst opfern, dann den Mourner per Aktion legen', () => {
  const e = neu({ hand: [MOURNER], sm: [2, 2, 2], brett: [[E, 0, CHOIR], [E, 1, SERPENTOUS], [C, 0, BOULDOR]], deck: [SERPENTOUS, INFERNOUS, HYDROGEN] });
  assert.notEqual(LP.plane(e, 0).erst.q, 'akt');
  const danach = neu({ hand: [MOURNER], sm: [2, 2, 2], opfer: 2, brett: [[E, 0, CHOIR], [E, 1, SERPENTOUS]], verbraucht: [CALA_WEG], deck: [SERPENTOUS] });
  assert.deepEqual(LP.plane(danach, 0).erst, { q: 'akt', karte: MOURNER }, 'jetzt ist er bezahlbar, das letzte Opfer schießt schon mit ihm');
});

test('Fireball über den Fireballer: das eigene Opfer trifft ihn nie selbst', () => {
  const e = neu({ hand: [FIREBALL], brett: [[E, 0, FBALLER], [E, 1, CHOIR]], verbraucht: [OCC_WEG, CALA_WEG] }), p = LP.plane(e, 0);
  assert.equal(p.erst.q, 'fb');
  assert.equal(p.erst.opfer, inst(e, CHOIR).id);
});

test('Elana: erst ausspielen, dann tauschen; Deepsea Idol blockiert sie nie', () => {
  const an = (o) => LP.elanaLohnt(neu(o), 0);
  assert.equal(an({ hand: [GUARD, IDOL], brett: [[E, 0, CHOIR]], phase: 4 }), false, 'der Guardian kostet nur ein Opfer');
  assert.equal(an({ hand: [IDOL, FIREBALL], brett: [[E, 0, FBALLER, true], [E, 1, GRILL, true]], phase: 4, verbraucht: [OCC_WEG, CALA_WEG] }), true);
  assert.equal(an({ hand: [IDOL, 'Golden Ankh'], occ: 0 }), true, 'keine brauchbare Aktion: auf eine bessere hoffen');
  assert.equal(an({ hand: [FBALLER, IDOL], occ: 0 }), false, 'gute Aktion auf der Hand');
});

test('Creativity: die erste Ability geht an Elana, Summoning Magic erst überall auf 1', () => {
  const an = (o, hi) => !!LP.veto(neu({ hand: [SM], ...o }), 0, { art: 'faehigkeitAnlegen', cardName: SM, heroIdx: hi });
  assert.equal(an({}, C), true);
  assert.equal(an({}, E), false);
  assert.equal(an({ sm: [3, 1, 0], crea: 0 }, C), true, 'Asriel hat noch keine');
  assert.equal(an({ sm: [3, 1, 0], crea: 0 }, A), false);
});

test('Main Phase: Legen, Suchen und Opfern mit gleicher Handgröße gilt nicht als Stillstand (für jedes Deck)', () => {
  const { snapshotProgress } = require('../cards/effects/_cpu')._test;
  const e = neu({ hand: [CHOIR] }); e._cpuPlayerIdx = 0;
  const vorher = snapshotProgress(e), p = e.gs.players[0];
  p.hand = [SM]; p.mainDeck.pop(); p.discardPile.push(CHOIR); e.gs.hoptUsed[OCC_WEG] = 5;
  assert.notEqual(snapshotProgress(e), vorher);
});

test('Der Planer verbraucht jede Handkarte im Abbild nur einmal und lässt den Ausgangsstand unberührt', () => {
  const e = neu({ hand: [GUARD, CHOSEN], brett: [[E, 0, CHOIR], [E, 1, SERPENTOUS], [C, 0, WARG]], verbraucht: [OCC_WEG, CALA_WEG], occ: 0 });
  const eine = LP.plane(e, 0).wert, hand = [...e.gs.players[0].hand];
  e.gs.players[0].hand.push(GUARD);
  assert.ok(LP.plane(e, 0).wert > eine, 'der zweite Guardian bringt noch ein Opfer');
  e.gs.players[0].hand.pop();
  assert.equal(LP.plane(e, 0).wert, eine);
  assert.deepEqual(e.gs.players[0].hand, hand);
});
