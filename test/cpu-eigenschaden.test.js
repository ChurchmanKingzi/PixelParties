'use strict';
// CPU verteilt Schaden auf EIGENE Ziele (Spielgestalter 8.12.2026): Tod nützt → immun → Tod abwendbar → kleinster Wert / hält am meisten aus.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const EigenSchaden = require('../cards/effects/_cpu-eigenschaden');
const Leitplanken = require('../cards/effects/_cpu-leitplanken');

const BIRD = 'Cute Bird', PHOENIX = 'Cute Phoenix', DOG = 'Cute Dog';
const held = (name, hp = 300) => ({ name, hp, maxHp: hp, statuses: {}, buffs: {} });

let naechsteId = 1;
function attrappe({ hand = ['Fighting', 'Summoning Magic', 'Frolake'], deck = [PHOENIX, BIRD, 'Frolake'], helden = [held('Visionary Genius Heinz'), held('Cute Annoyance Mini'), held('Cool Rescuer Monia')] } = {}) {
  const players = [
    { username: 'CPU', heroes: helden, hand: [...hand], mainDeck: [...deck], discardPile: [] },
    { username: 'Gegner', heroes: [held('Gegner A', 400)], hand: [], mainDeck: ['Leadership'], discardPile: [] },
  ];
  return {
    gs: { turn: 3, activePlayer: 0, currentPhase: 2, players, hoptUsed: {} },
    cardInstances: [],
    opponentOf(pi) { return pi === 0 ? 1 : 0; },   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(),
    physicalSide: (inst) => inst.owner,
    heroSideOf: (owner) => owner,
    heroTakesNoDamageFromSource(owner, hi) { return !!this.gs.players[owner].heroes[hi]?.statuses?.immune; },
    nurEinerSchonKontrolliert(pi, name) { return this.cardInstances.some(c => c.zone === 'support' && c.name === name && (c.controller ?? c.owner) === pi); },
    _handIndizesOhneAufloesende: (ps) => ps.hand.map((_, i) => i),
    handSizeWithoutResolving(pi) { return this.gs.players[pi].hand.length; },
    _inMctsSim: true,
  };
}
function kreatur(engine, name, heroIdx, zoneSlot, counters = {}) {
  const inst = { id: naechsteId++, name, zone: 'support', owner: 0, controller: 0, heroIdx, zoneSlot, counters: { ...counters } };
  engine.cardInstances.push(inst);
  return { id: `equip-0-${heroIdx}-${zoneSlot}`, type: 'equip', owner: 0, heroIdx, slotIdx: zoneSlot, cardName: name, cardInstance: inst };
}
const heldenZiele = (e) => e.gs.players[0].heroes.map((h, hi) => ({ id: `hero-0-${hi}`, type: 'hero', owner: 0, heroIdx: hi, cardName: h.name }));
const sturm = (n = 3, extra = {}) => ({ title: 'Gathering Storm', damage: 70, minRequired: n, maxTotal: n, cancellable: false, ...extra });

test('Reihenfolge: Tod nützt (Bird) → immun → Tod abwendbar (Phoenix) → Rest', () => {
  const e = attrappe();
  const bird = kreatur(e, BIRD, 0, 0);
  const immun = kreatur(e, DOG, 1, 0, { _damageDestroyImmune: true });
  const hund = kreatur(e, DOG, 2, 0);
  const ziele = [...heldenZiele(e), hund, immun, bird];
  assert.deepEqual(EigenSchaden.wahl(e, 0, ziele, sturm(2)), [bird.id, immun.id]);

  // Phoenix (Bird gibt es dann nicht mehr: er nützt nur, solange kein Phoenix draußen ist)
  const p = attrappe();
  const ph = kreatur(p, PHOENIX, 0, 0);
  const im2 = kreatur(p, DOG, 1, 0, { _damageDestroyImmune: true });
  const h2 = kreatur(p, DOG, 2, 0);
  const wahl = EigenSchaden.wahl(p, 0, [...heldenZiele(p), h2, ph, im2], sturm(2));
  assert.deepEqual(wahl, [im2.id, ph.id], 'immun vor abwendbar');
  const b = EigenSchaden.bewerteZiel(p, 0, ph, 70, EigenSchaden.quelleAus(p, 0, sturm()));
  assert.equal(b.stufe, 2);
});

test('Phoenix: Tod nur abwendbar gegen Gegnerquellen und mit 2 Handkarten', () => {
  const e = attrappe();
  const ph = kreatur(e, PHOENIX, 0, 0);
  const rueckstoss = { title: 'Fire Bolts — Recoil', damage: 70, cancellable: false, selfDamage: true };
  assert.equal(EigenSchaden.bewerteZiel(e, 0, ph, 70, EigenSchaden.quelleAus(e, 0, rueckstoss)).stufe, 3, 'eigener Rückstoß: keine Wiederbelebung');
  const knapp = attrappe({ hand: ['Fighting'] });
  const ph2 = kreatur(knapp, PHOENIX, 0, 0);
  assert.equal(EigenSchaden.bewerteZiel(knapp, 0, ph2, 70, EigenSchaden.quelleAus(knapp, 0, sturm())).stufe, 3, 'zu wenig Handkarten');
});

test('Bird nützt nur, wenn ein Phoenix käme', () => {
  const ohne = attrappe({ deck: ['Frolake'] });
  const bird = kreatur(ohne, BIRD, 0, 0);
  assert.equal(EigenSchaden.bewerteZiel(ohne, 0, bird, 70, EigenSchaden.quelleAus(ohne, 0, sturm())).stufe, 3);
  const mit = attrappe();
  const b2 = kreatur(mit, BIRD, 0, 0);
  assert.equal(EigenSchaden.bewerteZiel(mit, 0, b2, 70, EigenSchaden.quelleAus(mit, 0, sturm())).stufe, 0);
  assert.equal(EigenSchaden.bewerteZiel(mit, 0, b2, 10, EigenSchaden.quelleAus(mit, 0, sturm())).stufe, 3, 'überlebt den Treffer: kein Nutzen');
});

test('Rest: wer am meisten aushält, kein Tod, nie der letzte Held', () => {
  const e = attrappe({ helden: [held('Visionary Genius Heinz', 400), held('Cute Annoyance Mini', 60)] });
  const hund = kreatur(e, DOG, 0, 0);   // Cute Dog: wenige HP, stirbt an 70
  const wahl = EigenSchaden.wahl(e, 0, [...heldenZiele(e), hund], sturm(1));
  assert.deepEqual(wahl, ['hero-0-0'], 'der Held mit 400 HP hält den Treffer aus');
  const zwei = EigenSchaden.wahl(e, 0, [...heldenZiele(e), hund], sturm(2));
  assert.ok(zwei.includes('hero-0-0') && zwei.includes(hund.id), 'lieber eine Kreatur verlieren als einen Helden');

  const allein = attrappe({ helden: [held('Visionary Genius Heinz', 50)] });
  const k = kreatur(allein, DOG, 0, 0);
  assert.deepEqual(EigenSchaden.wahl(allein, 0, [...heldenZiele(allein), k], sturm(1)), [k.id], 'nie den letzten Helden');
});

test('Immune Helden zählen wie immune Kreaturen', () => {
  const e = attrappe();
  e.gs.players[0].heroes[2].statuses.immune = true;
  e.gs.players[0].heroes[1].hp = 500;
  assert.deepEqual(EigenSchaden.wahl(e, 0, heldenZiele(e), sturm(1)), ['hero-0-2']);
});

test('Greift nur bei erzwungener Schadenswahl unter eigenen Zielen', () => {
  const e = attrappe();
  const ziele = heldenZiele(e);
  assert.equal(EigenSchaden.wahl(e, 0, ziele, { ...sturm(1), cancellable: true }), undefined);
  assert.equal(EigenSchaden.wahl(e, 0, ziele, { ...sturm(1), damage: 0 }), undefined);
  assert.equal(EigenSchaden.wahl(e, 0, [...ziele, { id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }], sturm(1)), undefined);
  assert.equal(EigenSchaden.wahl(e, 0, ziele, { ...sturm(1), isHealing: true }), undefined);
});

test('Kettenschaden (120/80/40): Bird nimmt einen tödlichen Treffer, keine andere Kreatur stirbt', () => {
  const e = attrappe({ helden: [held('Visionary Genius Heinz', 400), held('Cute Annoyance Mini', 300)] });
  const bird = kreatur(e, BIRD, 0, 0);
  const hund = kreatur(e, DOG, 1, 0);
  const pd = { type: 'chainTargetPick', title: 'Cardinal Beast Qinglong', targets: [...heldenZiele(e), hund, bird], damages: [120, 80, 40], sourceOwner: 1 };
  const r = EigenSchaden.kettenWahl(e, 0, pd);
  const ids = r.selectedTargets.map(t => t.id);
  assert.equal(ids.length, 3);
  assert.ok(ids.includes(bird.id), 'Bird stirbt nützlich');
  assert.ok(!ids.includes(hund.id), 'der Hund bleibt verschont');
});

test('Chain Lightning („Helden zuerst"): erst alle Helden, der stärkste Treffer auf den, der ihn aushält', () => {
  const e = attrappe({ helden: [held('Visionary Genius Heinz', 180), held('Cute Annoyance Mini', 500)] });
  const bird = kreatur(e, BIRD, 0, 0);
  const pd = { type: 'chainTargetPick', title: 'Chain Lightning', heroesFirst: true, targets: [bird, ...heldenZiele(e)], damages: [200, 150, 100], sourceOwner: 1 };
  const ids = EigenSchaden.kettenWahl(e, 0, pd).selectedTargets.map(t => t.id);
  assert.deepEqual(ids, ['hero-0-1', 'hero-0-0', bird.id], '200 auf den Helden mit 500 HP, 150 überlebt der mit 180, der Bird zuletzt');
  // Muss ein Held ohnehin fallen, nimmt er den stärksten Treffer.
  e.gs.players[0].heroes[0].hp = 120;
  assert.deepEqual(EigenSchaden.kettenWahl(e, 0, pd).selectedTargets.map(t => t.id).slice(0, 2), ['hero-0-0', 'hero-0-1']);
});

test('Phoenix-Leitplanke überlässt erzwungene Schadenswahlen der allgemeinen Rangfolge', () => {
  const e = attrappe();
  const ph = kreatur(e, PHOENIX, 0, 0);
  const ziele = [...heldenZiele(e), ph];
  assert.equal(Leitplanken.zielAnpassen(e, 0, { validTargets: ziele, config: sturm(1) }, [ph.id]), undefined);
});

test('Kreaturen, die sterben WOLLEN, wählt Gathering Storm zuerst (Hell Fox, Exploding Skull, Pinaxolotl, Ghoul Guard …)', () => {
  // Spielgestalter 11.12.2026: Hell Fox wurde nie gewählt — sein kleiner Todesnutzen (12) lag unter seinem Brettwert.
  for (const name of ['Hell Fox', 'Exploding Skull', 'Pinaxolotl', 'Ghoul Guard', 'Explosive Drone']) {
    const e = attrappe({ deck: ['Frolake', DOG] });
    const hund = kreatur(e, DOG, 1, 0);
    const k = kreatur(e, name, 0, 0);
    assert.deepEqual(EigenSchaden.wahl(e, 0, [...heldenZiele(e), hund, k], sturm(1)), [k.id], name);
  }
  // Ohne Nutzen kein Vorrang: leeres Deck (Hell Fox), keine Creature im Deck (Pinaxolotl), eigene Quelle (Explosive Drone).
  const leer = attrappe({ deck: [] });
  const fuchs = kreatur(leer, 'Hell Fox', 0, 0);
  assert.equal(EigenSchaden.bewerteZiel(leer, 0, fuchs, 70, EigenSchaden.quelleAus(leer, 0, sturm())).stufe, 3);
  const ohne = attrappe({ deck: ['Leadership'] });
  const axo = kreatur(ohne, 'Pinaxolotl', 0, 0);
  assert.equal(EigenSchaden.bewerteZiel(ohne, 0, axo, 70, EigenSchaden.quelleAus(ohne, 0, sturm())).stufe, 3);
  const d = attrappe();
  const drohne = kreatur(d, 'Explosive Drone', 0, 0);
  assert.equal(EigenSchaden.bewerteZiel(d, 0, drohne, 70, EigenSchaden.quelleAus(d, 0, { title: 'Fire Bolts — Recoil', damage: 70, selfDamage: true })).stufe, 3);
});

test('Dragonegg will nur in der eigenen Runde sterben', () => {
  const e = attrappe();
  const ei = kreatur(e, 'Shimmering Dragonegg', 0, 0);
  const q = EigenSchaden.quelleAus(e, 0, sturm());
  e.gs.activePlayer = 0;
  assert.equal(EigenSchaden.bewerteZiel(e, 0, ei, 70, q).stufe, 0);
  e.gs.activePlayer = 1;
  assert.equal(EigenSchaden.bewerteZiel(e, 0, ei, 70, q).stufe, 3);
});
