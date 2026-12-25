'use strict';
// CPU-Leitplanke Guardian Beasts (Mao-Deck, Plan B „Ablage zu Zugbeginn leer") — Engine-Attrappe.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const Leitplanken = require('../cards/effects/_cpu-leitplanken');
const GB = require('../cards/effects/_leitplanke-guardian-beasts');
const { buildDiscardGallery } = require('../cards/effects/_guardian-beasts-shared');
const Kreis = require('../cards/effects/the-first-circle-of-hell');

const MAO = 'Mao, the Vengeful Guardian';
const COOLDIN = 'Cooldin, King of Coolness';
const ALICE = 'Alice, the Puppeteer Girl';
const MAIN1 = 2, MAIN2 = 4;

const held = (name, hp = 400) => ({ name, hp, maxHp: hp, atk: 0, statuses: {} });
function spieler(heroes, extra = {}) {
  return {
    username: 'P', heroes, hand: [], mainDeck: Array(30).fill('Leadership'), discardPile: [], deletedPile: [],
    supportZones: heroes.map(() => [[], [], []]), abilityZones: heroes.map(() => [[], [], []]),
    heroesActedThisTurn: [], ...extra,
  };
}

let naechsteId = 1;
function attrappe({ eigene = {}, gegner = {}, phase = MAIN1, turn = 5, kreis = false } = {}) {
  const players = [
    spieler([held(COOLDIN), held(MAO), held(ALICE)], eigene),
    spieler([held('Gegner A', 300), held('Gegner B', 300)], gegner),
  ];
  const engine = {
    gs: { turn, activePlayer: 0, currentPhase: phase, players, hoptUsed: {} },
    cardInstances: [],
    playerCount() { return this.gs.players.length; },
    opponentOf(pi) { return pi === 0 ? 1 : 0; },   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(),
    isCreatureSummonable(name, pi) { return (this.gs.players[pi].discardPile || []).length === 0; },
    hatBeschwoerZone: () => true,
    findAdditionalActionForCard: () => null,
    isCreationZoneUsable: () => false,
    spielerIstVonAreasAusgenommen: () => false,
    isChoosableAsCreature: () => true,
    istTarget: () => true,
    getEffectiveCardData: (inst) => getCardDB()[inst.name],
    waehlbareZielzahl: (_pi, ziele) => ziele.length,
    creatureEffectStillAvailable(inst) { return this.gs.hoptUsed[`creature-effect:${inst.id}`] !== this.gs.turn; },
    _createContext: (inst) => ({ _engine: engine, cardOwner: inst.owner, card: inst }),
  };
  if (kreis) engine.cardInstances.push({ id: naechsteId++, name: 'The First Circle of Hell', zone: 'area', owner: 0, controller: 0, counters: {} });
  return engine;
}
function kreatur(engine, side, heroIdx, slot, name, extra = {}) {
  engine.gs.players[side].supportZones[heroIdx][slot] = [name];
  const inst = { id: naechsteId++, name, zone: 'support', owner: side, controller: side, heroIdx, zoneSlot: slot, faceDown: false, counters: {}, turnPlayed: 1, ...extra };
  engine.cardInstances.push(inst);
  return inst;
}
function loeschPrompt(engine, titel, validCounts) {
  return { type: 'cardGalleryMulti', title: titel, cards: buildDiscardGallery(engine, 0), validCounts, cancellable: true };
}
/** Wieviele der gewählten Galerie-Einträge stammen aus der eigenen Ablage (Spieler 0)? */
function eigeneAnteil(prompt, antwort) {
  return antwort.selectedIndices.filter(i => prompt.cards[i].pileSide === 'own').length;
}

test('Paritätstabelle: wann ist die eigene Ablage zu Beginn des nächsten Zuges leer?', () => {
  // Mit First Circle
  assert.equal(GB.endeOk(1, 4, true), true, 'D ungerade → wird zu Zugbeginn gelöscht');
  assert.equal(GB.endeOk(3, 3, true), true);
  assert.equal(GB.endeOk(0, 0, true), true);
  assert.equal(GB.endeOk(0, 5, true), true, 'E ungerade → kehrt nicht zurück');
  assert.equal(GB.endeOk(0, 4, true), false, 'E gerade → kehrt zurück, gerade Ablage bleibt liegen');
  assert.equal(GB.endeOk(2, 3, true), false, 'D gerade > 0 bleibt liegen');
  assert.equal(GB.endeOk(2, 4, true), false);
  // Ohne First Circle: nur eine leere Ablage ist leer
  assert.equal(GB.endeOk(0, 4, false), true);
  assert.equal(GB.endeOk(1, 0, false), false);
});

test('Leitplanke gilt für Decks mit Mao oder Guardian Beasts, nicht für andere', () => {
  const e = attrappe();
  assert.deepEqual(Leitplanken.aktive(e, 0).map(l => l.name), ['guardian-beasts']);
  assert.deepEqual(Leitplanken.aktive(e, 1).map(l => l.name), []);
  const ohneMao = attrappe();
  ohneMao.gs.players[0].heroes = [held(ALICE)];
  ohneMao.gs.players[0].mainDeck = ['Leadership', 'Guardian Beast Ji'];
  assert.equal(GB.gilt(ohneMao, 0), true, 'eine Bestie im Deck genügt');
});

test('Löschkosten ohne First Circle: alles aus der eigenen Ablage, bevor die des Gegners angefasst wird', () => {
  const e = attrappe({
    eigene: { discardPile: ['Rain of Arrows', 'Cute Cheese', 'Leadership'] },
    gegner: { discardPile: ['Fireball', 'Heal', 'Fireball', 'Heal'] },
  });
  const p = loeschPrompt(e, 'Guardian Beast Ji', [3]);
  const a = Leitplanken.antwort(e, 0, p);
  assert.equal(a.selectedIndices.length, 3);
  assert.equal(eigeneAnteil(p, a), 3);
  assert.equal(Leitplanken.beansprucht(e, 0, p), true, 'der MCTS-Plan darf die Wahl nicht überschreiben');
});

test('Löschkosten mit First Circle: die Aufteilung richtet die Parität (Plan B)', () => {
  // D=3, E=2: 3 eigene → D=0, E=5 (ungerade) → ok, also alle eigenen
  let e = attrappe({ kreis: true,
    eigene: { discardPile: ['A1', 'A2', 'A3'], deletedPile: ['X', 'Y'] },
    gegner: { discardPile: ['B1', 'B2', 'B3'] } });
  let p = loeschPrompt(e, 'Guardian Beast Ji', [3]);
  assert.equal(eigeneAnteil(p, Leitplanken.antwort(e, 0, p)), 3);
  // D=3, E=1: 3 eigene → D=0, E=4 (gerade, kehrt zurück) → nicht ok; 2 eigene → D=1 ungerade → ok
  e = attrappe({ kreis: true,
    eigene: { discardPile: ['A1', 'A2', 'A3'], deletedPile: ['X'] },
    gegner: { discardPile: ['B1', 'B2', 'B3'] } });
  p = loeschPrompt(e, 'Guardian Beast Ji', [3]);
  const a = Leitplanken.antwort(e, 0, p);
  assert.equal(a.selectedIndices.length, 3);
  assert.equal(eigeneAnteil(p, a), 2);
});

test('Variable Löschmenge: so viele Karten wie gegnerische Ziele (She), nicht nur eine', () => {
  const e = attrappe({ eigene: { discardPile: ['A1', 'A2', 'A3'] }, gegner: { discardPile: ['B1'] } });
  kreatur(e, 1, 0, 0, 'Ifrit');
  // Gegnerische Ziele: 2 Helden + 1 Kreatur = 3
  const p = loeschPrompt(e, 'Guardian Beast She', [1, 2, 3]);
  const a = Leitplanken.antwort(e, 0, p);
  assert.equal(a.selectedIndices.length, 3);
  assert.equal(eigeneAnteil(p, a), 3);
});

test('Erst beschwören, dann füllen: kein Artefakt in die Ablage, solange eine Bestie aus der Hand kommt', () => {
  const e = attrappe({ eigene: { hand: ['Guardian Beast Hu', 'Cute Cheese'] } });
  assert.equal(GB.beschwoerungAusstehend(e, 0), true);
  assert.ok(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'Cute Cheese' }));
  // Gratis-Beschwörung verbraucht, Main Phase 2: keine Aktion mehr für die Bestie → Artefakt frei
  e.gs.players[0]._guardianBeastSummonedThisTurn = true;
  e.gs.currentPhase = MAIN2;
  assert.equal(GB.beschwoerungAusstehend(e, 0), false);
  assert.equal(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'Cute Cheese' }), null);
  // Volle Ablage: keine Beschwörung möglich → kein Veto
  const voll = attrappe({ eigene: { hand: ['Guardian Beast Hu', 'Cute Cheese'], discardPile: ['X'] } });
  assert.equal(Leitplanken.veto(voll, 0, { art: 'artefakt', cardName: 'Cute Cheese' }), null);
});

test('Bestien haben in der Action Phase Vorrang, solange die eigene Ablage leer ist', () => {
  const e = attrappe({ phase: 3 });
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: 'Guardian Beast Tu' }), 1);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: 'Rain of Arrows' }), 0);
  e.gs.players[0].discardPile = ['X'];
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: 'Guardian Beast Tu' }), 0);
});

test('Erst füllen, dann zahlen: Zahler warten auf Ma; Ma mill-t die volle Menge, wenn noch bezahlt wird', () => {
  const e = attrappe({ phase: MAIN2, eigene: { _guardianBeastSummonedThisTurn: true, discardPile: [] },
    gegner: { discardPile: ['B1', 'B2', 'B3', 'B4'] } });
  const ma = kreatur(e, 0, 0, 0, 'Guardian Beast Ma');
  const ji = kreatur(e, 0, 1, 0, 'Guardian Beast Ji');
  e.gs.players[0].mainDeck = Array(25).fill('Leadership');
  e.gs.players[1].mainDeck = Array(25).fill('Fireball');
  assert.ok(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: ji.name, inst: ji }), 'Ji wartet auf Mas Füllung');
  assert.equal(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: ma.name, inst: ma }), null);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'kreaturEffekt', cardName: ma.name, inst: ma }), 1);
  const wahl = { type: 'optionPicker', title: 'Guardian Beast Ma', options: [{ id: 'n-1' }, { id: 'n-2' }, { id: 'n-3' }] };
  assert.deepEqual(Leitplanken.antwort(e, 0, wahl), { optionId: 'n-3' });
  // Ma hat gefeuert → Ji ist frei
  e.gs.hoptUsed[`creature-effect:${ma.id}`] = e.gs.turn;
  assert.equal(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: ji.name, inst: ji }), null);
});

test('Ma ohne spätere Zahlung: Menge so, dass die Ablage zu Zugbeginn leer wird (First Circle)', () => {
  const e = attrappe({ phase: MAIN2, kreis: true, eigene: { _guardianBeastSummonedThisTurn: true, discardPile: [], deletedPile: ['X', 'Y'] } });
  kreatur(e, 0, 0, 0, 'Guardian Beast Ma');
  e.gs.players[0].mainDeck = Array(25).fill('Leadership');
  const wahl = { type: 'optionPicker', title: 'Guardian Beast Ma', options: [{ id: 'n-1' }, { id: 'n-2' }, { id: 'n-3' }] };
  // D=0, E=2: 3 → D=3 ungerade → ok
  assert.deepEqual(Leitplanken.antwort(e, 0, wahl), { optionId: 'n-3' });
  e.gs.players[0].discardPile = ['Z'];
  // D=1: 3 → 4 gerade (nicht ok), 2 → 3 ungerade → ok
  assert.deepEqual(Leitplanken.antwort(e, 0, wahl), { optionId: 'n-2' });
});

test('First Circle bewertet Guardian-Beast-Decks nach Plan B statt pauschal „ungerade ist schlecht"', () => {
  const e = attrappe({ kreis: true, eigene: { discardPile: ['A', 'B', 'C'], deletedPile: [] } });
  const [ich, gegner] = e.gs.players;
  assert.equal(Kreis.cpuMeta.activeAreaPenalty(e, ich, gegner), 0, 'ungerade Ablage wird zu Zugbeginn gelöscht — gut');
  ich.discardPile = ['A', 'B'];
  assert.ok(Kreis.cpuMeta.activeAreaPenalty(e, ich, gegner) < 0, 'gerade Ablage bleibt liegen — schlecht');
  // Andere Decks: unverändert (−4 je Karte bei ungerader Ablage)
  assert.equal(Kreis.cpuMeta.activeAreaPenalty(e, gegner, ich), 0);
  gegner.discardPile = ['X', 'Y', 'Z'];
  assert.equal(Kreis.cpuMeta.activeAreaPenalty(e, gegner, { discardPile: [] }), -12);
});
