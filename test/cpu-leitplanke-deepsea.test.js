'use strict';
// Spielgestalter 14.12.2026 (Deepsea Terror):
//  1. Wird die Action „beschwöre Sandy Blob", dann VOR den Tauschen (jeder Tausch löst einen On-Summon-Effekt aus).
//  2. Siphem früh nur mit Kill, sonst erst nach allen Tauschen (so viele Counter wie möglich).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-deepsea');

// Held 0 Siphem, Held 1 Teppes (optional mit Summoning Magic Lv 1), Held 2 Barker. Deepsea Pirate (Lv 1) alt auf h0s0.
function neu({ hand = ['Sandy Blob', 'Deepsea Witch'], sm = false, counter = 0, phase = 2 } = {}) {
  const leer = () => [[], [], []];
  const hs = () => ['Siphem, the Deepsea Demon', 'Teppes, the Deepsea Vampire', 'Barker, the Monster Tamer']
    .map(name => ({ name, hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, log: [], players: [
    { username: 'CPU', socketId: null, hand: [...hand], heroes: hs(),
      abilityZones: [leer(), sm ? [['Summoning Magic'], [], []] : leer(), leer()],
      supportZones: [[['Deepsea Pirate'], [], []], leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Coffee'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  if (sm) e._trackCard('Summoning Magic', 0, 'ability', 1, 0);
  e._trackCard('Deepsea Pirate', 0, 'support', 0, 0).turnPlayed = 2;
  if (counter) gs.players[0].heroes[0].deepseaCounters = counter;
  return e;
}
const tausch = { art: 'karte', cardName: 'Deepsea Witch', cardType: 'Creature', heroIdx: 0, zusatz: true, zoneSlot: 0 };
const siphem = { art: 'heldEffekt', cardName: 'Siphem, the Deepsea Demon', heroIdx: 0 };

test('Sandy Blob: Action wird der Blob → Tausche warten bis nach der Action Phase', () => {
  const e = neu();
  assert.equal(LP.istTauscher('Deepsea Witch'), true);
  assert.equal(LP.tauschMoeglich(e, 0), true);
  assert.equal(LP.deepseaFuerActionPhase(e, 0), false, 'ohne Summoning Magic kann niemand den zurückgeholten Pirate beschwören');
  assert.equal(LP.blobWirdAction(e, 0), true);
  assert.equal(LP.veto(e, 0, tausch), true, 'kein Tausch vor dem Blob');
  assert.equal(LP.veto(e, 0, { ...tausch, zoneSlot: 1 }), false, 'freier Platz: kein Tausch, nicht betroffen');
  assert.equal(LP.veto(e, 0, { ...tausch, cardName: 'Sandy Blob' }), false);
  // Action Phase: der Blob hat Vorrang (die Tausche wurden für ihn aufgeschoben).
  e.gs.currentPhase = 3;
  assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: 'Sandy Blob', heroIdx: 2 }) > 0);
});

test('Sandy Blob: bleibt nach den Tauschen eine Deepsea für die Action Phase, wird normal getauscht', () => {
  const e = neu({ sm: true });
  assert.equal(LP.deepseaFuerActionPhase(e, 0), true, 'Teppes (SM 1) kann den zurückgeholten Pirate beschwören');
  assert.equal(LP.blobWirdAction(e, 0), false);
  assert.equal(LP.veto(e, 0, tausch), false);
  // Main Phase 2: die Action ist vorbei, Tausche sind frei.
  assert.equal(LP.veto(neu({ phase: 4 }), 0, tausch), false);
  // Ohne Blob auf der Hand: nichts zu schützen.
  assert.equal(LP.veto(neu({ hand: ['Deepsea Witch'] }), 0, tausch), false);
});

test('Siphem: ohne Kill erst nach allen Tauschen, mit Kill sofort, im Zugschluss immer', () => {
  const e = neu({ counter: 2 });
  assert.equal(LP.siphemToetet(e, 0, 2), false, '100 Schaden töten keinen 300-HP-Helden');
  assert.equal(LP.veto(e, 0, siphem), true, 'Tausch noch möglich → warten');
  e._cpuZugSchluss = e.gs.turn;
  assert.equal(LP.veto(e, 0, siphem), false, 'Zugschluss: frei');
  e._cpuZugSchluss = null;
  // Kill möglich: angeschlagene Creature des Gegners mit 100 HP.
  const k = e._trackCard('Deepsea Mummy', 1, 'support', 0, 0);
  k.counters.currentHp = 100;
  e.gs.players[1].supportZones[0][0] = ['Deepsea Mummy'];
  assert.equal(LP.siphemToetet(e, 0, 2), true);
  assert.equal(LP.veto(e, 0, siphem), false, 'Kill → sofort');
  // Kein Tausch mehr möglich: frei.
  assert.equal(LP.veto(neu({ counter: 2, hand: ['Sandy Blob'] }), 0, siphem), false);
});

test('Sandy Blob: die Vorschau (nachgespielte Action-Wahl) entscheidet, ob die Tausche warten', async () => {
  const anfragen = [];
  const werkzeug = (wahl) => ({ actionWahl: async (opts) => { anfragen.push(opts); return wahl; } });
  // Schätzung sagt „Deepsea bleibt" (SM auf Teppes), nachgespielt wählt die CPU aber den Blob → warten.
  const a = neu({ sm: true });
  assert.equal(LP.blobWirdAction(a, 0), false);
  await LP.vorschau(a, 0, werkzeug(['Sandy Blob']));
  assert.deepEqual(anfragen, [{ name: 'deepsea' }]);
  assert.equal(LP.veto(a, 0, tausch), true, 'die Action wird der Blob → erst der Blob');
  a._cpuVorschau = 'deepsea';
  assert.equal(LP.veto(a, 0, tausch), false, 'in der eigenen Vorschau gilt die Regel nicht');
  a._cpuVorschau = null;
  a.gs.currentPhase = 3;
  assert.ok(LP.vorrang(a, 0, { art: 'karte', cardName: 'Sandy Blob', heroIdx: 2 }) > 0);
  // Schätzung sagt „Blob", nachgespielt wählt die CPU etwas anderes → normal tauschen, kein Vorrang.
  const b = neu();
  assert.equal(LP.blobWirdAction(b, 0), true);
  await LP.vorschau(b, 0, werkzeug(['Adventurousness']));
  assert.equal(LP.veto(b, 0, tausch), false);
  b.gs.currentPhase = 3;
  assert.equal(LP.vorrang(b, 0, { art: 'karte', cardName: 'Sandy Blob', heroIdx: 2 }), 0);
  // Die Vorschau ist verbindlich: nach den Tauschen bleibt die CPU bei ihrer Action, statt den Blob zu spät zu beschwören.
  const blobAP = { art: 'karte', cardName: 'Sandy Blob', cardType: 'Creature', heroIdx: 2, zusatz: false };
  assert.equal(LP.veto(b, 0, blobAP), false, 'noch nichts getauscht: der Blob käme nicht zu spät');
  b.gs.players[0]._deepseaPerTurnSummoned = ['Deepsea Witch'];
  assert.equal(LP.veto(b, 0, blobAP), true, 'getauscht → bei Adventurousness bleiben');
  b._deepseaVorschau.wahl = ['Deepsea Pirate'];
  assert.equal(LP.veto(b, 0, blobAP), false, 'die vorhergesagte Action (Pirate) ist nicht mehr auf der Hand → der Blob ist frei');
  // Die für die Action Phase vorgesehene Deepsea wird in Main Phase 1 nicht als Tauscher verbraucht (Namenssperre je Zug).
  const c = neu({ hand: ['Sandy Blob', 'Deepsea Witch', 'Deepsea Mummy'] });
  await LP.vorschau(c, 0, werkzeug(['Deepsea Witch']));
  assert.equal(LP.veto(c, 0, tausch), true, 'Witch ist die geplante Action');
  assert.equal(LP.veto(c, 0, { ...tausch, cardName: 'Deepsea Mummy' }), false, 'andere Tausche laufen normal');
  // Je Zug nur einmal; ohne Blob auf der Hand keine (teure) Vorschau.
  await LP.vorschau(a, 0, werkzeug(['x']));
  await LP.vorschau(neu({ hand: ['Deepsea Witch'] }), 0, werkzeug(['x']));
  assert.equal(anfragen.length, 3);
});
