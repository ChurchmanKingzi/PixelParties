'use strict';
// CPU-Leitplanke Cute Phoenix über Cute Bird — Engine-Attrappe.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const Leitplanken = require('../cards/effects/_cpu-leitplanken');

const BIRD = 'Cute Bird', PHOENIX = 'Cute Phoenix';
const held = (name, hp = 300) => ({ name, hp, maxHp: hp, statuses: {} });

let naechsteId = 1;
function attrappe({ hand = ['Fighting', 'Summoning Magic', 'Frolake'], deck = [PHOENIX, PHOENIX, BIRD, 'Frolake'], ablage = [], phoenixStufe = false } = {}) {
  const players = [
    { username: 'CPU', heroes: [held('Visionary Genius Heinz'), held('Cute Annoyance Mini'), held('Cool Rescuer Monia')], hand: [...hand], mainDeck: [...deck], discardPile: [...ablage] },
    { username: 'Gegner', heroes: [held('Gegner A')], hand: [], mainDeck: ['Leadership'], discardPile: [] },
  ];
  const engine = {
    gs: { turn: 3, activePlayer: 0, currentPhase: 2, players, hoptUsed: {} },
    cardInstances: [],
    opponentOf(pi) { return pi === 0 ? 1 : 0; },   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(),
    heroMeetsLevelReq: (pi, hi, cd) => phoenixStufe || (cd?.level || 0) <= 1,
    nurEinerSchonKontrolliert(pi, name) { return this.cardInstances.some(c => c.zone === 'support' && c.name === name && (c.controller ?? c.owner) === pi); },
    physicalSide: (inst) => inst.owner,
  };
  return engine;
}
function kreatur(engine, side, name, heroIdx = 0, zoneSlot = 0, extra = {}) {
  const inst = { id: naechsteId++, name, zone: 'support', owner: side, controller: side, heroIdx, zoneSlot, counters: {}, ...extra };
  engine.cardInstances.push(inst);
  return inst;
}
/** Schadens-Zielwahl wie `promptDamageTarget`: eigener Bird, Gegnerheld. */
function zielwahl(engine, bird, schaden, extra = {}) {
  const validTargets = [
    { id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner A' },
    ...(bird ? [{ id: `equip-0-${bird.heroIdx}-${bird.zoneSlot}`, type: 'equip', owner: 0, heroIdx: bird.heroIdx, slotIdx: bird.zoneSlot, cardName: BIRD, cardInstance: bird }] : []),
  ];
  return { validTargets, config: { title: 'Field Cannon', baseDamage: schaden, cancellable: true, ...extra } };
}

test('Gilt nur für Decks mit Cute Bird UND Cute Phoenix', () => {
  assert.ok(Leitplanken.aktive(attrappe(), 0).some(l => l.name === 'cute-phoenix'));
  assert.ok(!Leitplanken.aktive(attrappe({ deck: [BIRD, 'Frolake'], hand: ['Fighting'] }), 0).some(l => l.name === 'cute-phoenix'));
});

test('Phoenix beschwören hat Vorrang vor allem, solange keiner draußen ist', () => {
  const e = attrappe({ hand: [PHOENIX, BIRD, 'Frolake', 'Fighting'] });
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: PHOENIX }), 3);
  assert.ok(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: PHOENIX }) > Leitplanken.vorrang(e, 0, { art: 'karte', cardName: BIRD }));
  kreatur(e, 0, PHOENIX);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: PHOENIX }), 0, 'nur einer erlaubt');
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: BIRD }), 0, 'Phoenix draußen → etwas anderes tun');
});

test('Kein Phoenix, kein Bird: Bird beschwören (nur, wenn danach 2 Karten für seinen Tod bleiben)', () => {
  const e = attrappe({ hand: [BIRD, 'Frolake', 'Fighting'] });
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: BIRD }), 2);
  kreatur(e, 0, BIRD);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: BIRD }), 0, 'schon einer draußen');
  const knapp = attrappe({ hand: [BIRD, 'Frolake'] });
  assert.equal(Leitplanken.vorrang(knapp, 0, { art: 'karte', cardName: BIRD }), 0);
});

test('Bird draußen: eigener Schaden tötet ihn, wenn danach ein Phoenix kommt', () => {
  const e = attrappe();
  const bird = kreatur(e, 0, BIRD, 1, 0);
  assert.deepEqual(Leitplanken.ziel(e, 0, zielwahl(e, bird, 300)), [`equip-0-1-0`]);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'kreaturEffekt', cardName: 'Field Cannon' }), 2);
  // zu wenig Schaden
  assert.equal(Leitplanken.ziel(e, 0, zielwahl(e, bird, 10)), undefined);
  // Skull Necklace ohne baseDamage: 50
  assert.deepEqual(Leitplanken.ziel(e, 0, zielwahl(e, bird, undefined, { title: 'Skull Necklace' })), [`equip-0-1-0`]);
});

test('Bird nicht töten, wenn kein Phoenix käme', () => {
  const ohneDeck = attrappe({ deck: [BIRD, 'Frolake'] });
  ohneDeck.gs.players[0].hand.push(PHOENIX);   // gilt bleibt wahr, aber kein Phoenix im Deck
  const b1 = kreatur(ohneDeck, 0, BIRD);
  assert.equal(Leitplanken.ziel(ohneDeck, 0, zielwahl(ohneDeck, b1, 300)), undefined);

  const leereHand = attrappe({ hand: ['Frolake'] });
  const b2 = kreatur(leereHand, 0, BIRD);
  assert.equal(Leitplanken.ziel(leereHand, 0, zielwahl(leereHand, b2, 300)), undefined, 'keine 2 Karten für die Kosten');

  const mitPhoenix = attrappe();
  kreatur(mitPhoenix, 0, PHOENIX, 0, 1);
  const b3 = kreatur(mitPhoenix, 0, BIRD, 1, 0);
  assert.equal(Leitplanken.ziel(mitPhoenix, 0, zielwahl(mitPhoenix, b3, 300)), undefined, 'Phoenix schon draußen');

  const toterHeld = attrappe();
  toterHeld.gs.players[0].heroes[2].hp = 0;
  const b4 = kreatur(toterHeld, 0, BIRD, 2, 0);
  assert.equal(Leitplanken.ziel(toterHeld, 0, zielwahl(toterHeld, b4, 300)), undefined, 'Held der Spalte tot');
});

test('Gravedigger Slap: Vorrang nur, wenn er den Bird wirklich tötet', () => {
  const e = attrappe({ hand: ['Gravedigger Slap', 'Frolake', 'Fighting'] });
  kreatur(e, 0, BIRD);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: 'Gravedigger Slap' }), 0, 'keine Kreatur in der Ablage → 0 Schaden');
  e.gs.players[0].discardPile.push('Cute Cat');
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: 'Gravedigger Slap' }), 2);
});

test('Cute Annoyance Mini sucht Phoenix, wenn er beschworen werden kann, sonst Bird', () => {
  const galerie = { type: 'cardGallery', title: 'Cute Annoyance Mini', cards: [{ name: BIRD, source: 'deck' }, { name: PHOENIX, source: 'deck' }, { name: 'Cute Cat', source: 'deck' }] };
  const mitStufe = attrappe({ phoenixStufe: true });
  assert.deepEqual(Leitplanken.antwort(mitStufe, 0, galerie), { cardName: PHOENIX, source: 'deck' });
  const ohneStufe = attrappe({ phoenixStufe: false });
  assert.deepEqual(Leitplanken.antwort(ohneStufe, 0, galerie), { cardName: BIRD, source: 'deck' });
  assert.ok(Leitplanken.beansprucht(ohneStufe, 0, galerie));
  kreatur(ohneStufe, 0, PHOENIX);
  assert.equal(Leitplanken.antwort(ohneStufe, 0, galerie), undefined, 'Phoenix draußen → keine Meinung');
  // Sofort beschwören (Zusatz)
  const zusatz = { type: 'confirm', title: 'Cute Annoyance Mini', showCard: PHOENIX, cancellable: true };
  assert.deepEqual(Leitplanken.antwort(mitStufe, 0, zusatz), { confirmed: true });
});
