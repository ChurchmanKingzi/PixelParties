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
    { username: 'CPU', heroes: [held('Visionary Genius Heinz'), held('Cute Annoyance Mini'), held('Cool Rescuer Monia')], hand: [...hand], mainDeck: [...deck], discardPile: [...ablage],
      supportZones: [[[], [], []], [[], [], []], [[], [], []]] },
    { username: 'Gegner', heroes: [held('Gegner A', 400)], hand: [], mainDeck: ['Leadership'], discardPile: [] },
  ];
  const engine = {
    gs: { turn: 3, activePlayer: 0, currentPhase: 2, players, hoptUsed: {} },
    cardInstances: [],
    opponentOf(pi) { return pi === 0 ? 1 : 0; },   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(),
    heroMeetsLevelReq: (pi, hi, cd) => phoenixStufe || (cd?.level || 0) <= 1,
    nurEinerSchonKontrolliert(pi, name) { return this.cardInstances.some(c => c.zone === 'support' && c.name === name && (c.controller ?? c.owner) === pi); },
    physicalSide: (inst) => inst.owner,
    _handIndizesOhneAufloesende: (ps) => ps.hand.map((_, i) => i),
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
  const e = attrappe({ hand: ['Fighting', 'Summoning Magic', 'Inventing', 'Charme'] });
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
  const e = attrappe({ hand: ['Gravedigger Slap', 'Inventing', 'Charme', 'Fighting', 'Fighting'] });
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

const LP = require('../cards/effects/_leitplanke-cute-phoenix');

test('Mini hat ab dem ersten Zug Vorrang, solange sie Bird holen und sofort beschwören kann', () => {
  const e = attrappe({ hand: ['Fighting', 'Frolake'] });
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'heldEffekt', cardName: 'Cute Annoyance Mini', heroIdx: 1 }), 3);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'heldEffekt', cardName: 'Visionary Genius Heinz', heroIdx: 0 }), 0);
  const eineKarte = attrappe({ hand: ['Fighting'] });
  assert.equal(Leitplanken.vorrang(eineKarte, 0, { art: 'heldEffekt', cardName: 'Cute Annoyance Mini', heroIdx: 1 }), 0, 'Suche + Zusatz kosten 2 Karten');
  kreatur(e, 0, BIRD);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'heldEffekt', cardName: 'Cute Annoyance Mini', heroIdx: 1 }), 0, 'Bird schon draußen');
});

test('Skull Necklace: tötet den Bird (sofort oder als Zusatz-Kosten von Mini), sonst wird er für ihn aufgehoben', () => {
  const e = attrappe({ hand: ['Skull Necklace', 'Frolake', 'Fighting', 'Summoning Magic'] });
  assert.ok(Leitplanken.abwurfWert(e, 0, 'Skull Necklace', { type: 'forceDiscard' }) > 0, 'kein Bird draußen → aufheben');
  e.gs.players[0].hand.push('Inventing', 'Charme');   // danach bleiben 2 Karten für Phoenix
  // Minis Zusatz-Abwurf: der gesuchte Bird liegt zuletzt auf der Hand und ist nicht wählbar.
  e.gs.players[0].hand.push(BIRD);
  const zusatz = { type: 'forceDiscard', costFor: 'Cute Annoyance Mini', costKind: 'tutor', eligibleIndices: [0, 1, 2, 3, 4, 5] };
  assert.ok(Leitplanken.abwurfWert(e, 0, 'Skull Necklace', zusatz) < -50, 'trifft den gerade beschworenen Bird');
  const mitBird = attrappe({ hand: ['Skull Necklace', 'Frolake', 'Fighting', 'Inventing', 'Charme'] });
  kreatur(mitBird, 0, BIRD);
  assert.ok(Leitplanken.abwurfWert(mitBird, 0, 'Skull Necklace', { type: 'forceDiscard' }) < -50);
  kreatur(mitBird, 0, 'Frolake', 0, 1);   // eine Frolake liegt schon: weitere sind Futter
  // Karten mit Abwurf-Effekt und neue Kreaturen-Namen zuerst
  assert.ok(Leitplanken.abwurfWert(mitBird, 0, 'Glass of Marbles', {}) < 0);
  assert.ok(Leitplanken.abwurfWert(mitBird, 0, 'Frolake', {}) < 0, 'noch keine Frolake in der Ablage');
  mitBird.gs.players[0].discardPile.push('Frolake');
  assert.equal(Leitplanken.abwurfWert(mitBird, 0, 'Frolake', {}), 0);
});

test('Cute Dog nimmt dem Phoenix nicht die Zone des besiegten Birds', () => {
  const e = attrappe({ hand: ['Cute Dog', 'Frolake', 'Fighting'] });
  assert.ok(Leitplanken.abwurfWert(e, 0, 'Cute Dog', { type: 'forceDiscard', costFor: 'Cute Bird' }) >= 80);
  e._phoenixPlatz = { pi: 0, feld: 0, heroIdx: 1, zoneSlot: 0 };
  const dog = { type: 'confirm', title: 'Cute Dog', cancellable: true };
  assert.equal(Leitplanken.antwort(e, 0, dog), null);
  assert.ok(Leitplanken.beansprucht(e, 0, dog));
  delete e._phoenixPlatz;
  kreatur(e, 0, BIRD, 1, 0);
  kreatur(e, 0, 'Frolake', 1, 1);   // die Schlüsselkarten haben ihren Platz schon
  assert.equal(Leitplanken.antwort(e, 0, dog), undefined);
});

test('Freiwilliger Eigenschaden: Bird nur, wenn derselbe Treffer keinen Gegnerhelden besiegt', () => {
  const e = attrappe({ hand: ['Fighting', 'Summoning Magic', 'Inventing', 'Charme'] });
  const bird = kreatur(e, 0, BIRD, 1, 0);
  const wahl = zielwahl(e, bird, 300);
  e.gs.players[1].heroes[0].hp = 250;
  assert.equal(Leitplanken.ziel(e, 0, wahl), undefined, 'Heldenkill möglich → gelernte Werte entscheiden');
  e.gs.players[1].heroes[0].hp = 400;
  assert.deepEqual(Leitplanken.ziel(e, 0, wahl), ['equip-0-1-0']);
});

test('Erzwungene Wahl eigener Ziele ohne Schadensangabe: Bird hinein, Phoenix heraus', () => {
  // Mit Schadensangabe (`damage`/`baseDamage`) entscheidet die allgemeine Rangfolge (`_cpu-eigenschaden.js`, test/cpu-eigenschaden.test.js).
  const e = attrappe();
  const bird = kreatur(e, 0, BIRD, 1, 0);
  const eigeneHelden = [0, 1, 2].map(hi => ({ id: `hero-0-${hi}`, type: 'hero', owner: 0, heroIdx: hi, cardName: e.gs.players[0].heroes[hi].name }));
  const vogel = { id: 'equip-0-1-0', type: 'equip', owner: 0, heroIdx: 1, slotIdx: 0, cardName: BIRD, cardInstance: bird };
  const config = { title: 'Skull Necklace', minRequired: 3, maxTotal: 3, cancellable: false };
  const neu = Leitplanken.zielAnpassen(e, 0, { validTargets: [...eigeneHelden, vogel], config }, ['hero-0-0', 'hero-0-1', 'hero-0-2']);
  assert.ok(neu.includes('equip-0-1-0') && neu.length === 3);
  // Phoenix draußen: er kommt aus der Wahl heraus, wenn es andere Ziele gibt
  const p = attrappe();
  const ph = kreatur(p, 0, PHOENIX, 2, 0);
  const phZiel = { id: 'equip-0-2-0', type: 'equip', owner: 0, heroIdx: 2, slotIdx: 0, cardName: PHOENIX, cardInstance: ph };
  const ohne = Leitplanken.zielAnpassen(p, 0, { validTargets: [...eigeneHelden, phZiel], config: { ...config, minRequired: 1, maxTotal: 1 } }, ['equip-0-2-0']);
  assert.ok(ohne && !ohne.includes('equip-0-2-0'));
});

test('Höchstens ein Phoenix wird gezielt aus dem Deck geholt', () => {
  const e = attrappe({ phoenixStufe: true, deck: [PHOENIX, PHOENIX, PHOENIX, BIRD, 'Cute Dog'] });
  const galerie = { type: 'cardGallery', title: 'Cute Annoyance Mini', cards: [{ name: BIRD, source: 'deck' }, { name: 'Cute Dog', source: 'deck' }, { name: PHOENIX, source: 'deck' }] };
  assert.equal(Leitplanken.antwort(e, 0, galerie).cardName, PHOENIX);
  e.gs.players[0].mainDeck.splice(0, 1);
  assert.notEqual(Leitplanken.antwort(e, 0, galerie).cardName, PHOENIX, 'zweiter Griff gesperrt');
  const hund = { type: 'cardGalleryMulti', title: 'Cute Dog', selectCount: 2, minSelect: 2, cards: [{ name: PHOENIX }, { name: 'Field Cannon' }, { name: 'Gigantisaur Triceras' }] };
  assert.deepEqual(Leitplanken.antwort(e, 0, hund).selectedCards, ['Field Cannon', 'Gigantisaur Triceras']);
});

test('Monia rettet einen eigenen Phoenix immer', () => {
  const e = attrappe({ hand: ['Frolake', 'Fighting', 'Summoning Magic'] });
  e.gs.heroFlags = {};
  kreatur(e, 0, PHOENIX, 0, 1);
  const pd = { type: 'optionPicker', options: [{ id: 'save-all' }, { id: 'decline' }],
    _moniaInfo: { pi: 0, quelleOwner: 1, bilanz: 5, posten: [{ name: PHOENIX, eigen: true, wert: 30, gewinn: 30 }] } };
  assert.deepEqual(Leitplanken.antwort(e, 0, pd), { optionId: 'save-all' });
  assert.equal(Leitplanken.antwort(e, 0, { ...pd, _moniaInfo: { ...pd._moniaInfo, quelleOwner: 0 } }), undefined, 'eigener Effekt');
});

test('Heinz wirft Skull Necklace nicht ab, solange er für den Bird aufgehoben wird', () => {
  const e = attrappe({ hand: ['Skull Necklace', 'Skull Necklace', 'Frolake', 'Fighting'] });
  const pd = { type: 'handPick', title: 'Visionary Genius Heinz', nameLockOnFirstSelect: true, eligibleIndices: [0, 1, 2, 3], maxSelect: 4 };
  const r = Leitplanken.antwort(e, 0, pd);
  assert.ok(r.selectedCards.length > 0 && r.selectedCards.every(c => c.cardName !== 'Skull Necklace'));
  assert.ok(LP.phoenixSucheErlaubt(e, 0));
});

const duennesDeck = (n = 20) => [PHOENIX, PHOENIX, BIRD, ...Array(n - 3).fill('Fighting')];

test('Deck ≤ 25: Zieh-Effekte ruhen, Ausdünn-Abwürfe nur für Phoenix-Futter', () => {
  const e = attrappe({ hand: ['Fighting', 'Frolake', 'Summoning Magic'], deck: duennesDeck() });
  assert.ok(LP.deckDuenn(e, 0));
  assert.ok(Leitplanken.veto(e, 0, { art: 'trank', cardName: 'Elixir of Quickness' }));
  assert.ok(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: 'Populated Island Turtle' }));
  assert.ok(Leitplanken.veto(e, 0, { art: 'karte', cardName: 'Cute Cat' }));
  assert.ok(!Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: 'Gigantisaur Triceras' }), 'Frolake ist ein neuer Kreaturen-Name');
  const inventing = { type: 'forceDiscardCancellable', costFor: 'Inventing', title: 'Inventing Lv2', cancellable: true };
  assert.deepEqual(Leitplanken.antwort(e, 0, inventing), { cardName: 'Frolake', handIndex: 1 });
  e.gs.players[0].discardPile.push('Frolake');
  assert.equal(Leitplanken.antwort(e, 0, inventing), null, 'nichts mehr, was für Phoenix zählt → fertig');
  assert.ok(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: 'Gigantisaur Triceras' }));
  assert.ok(Leitplanken.veto(e, 0, { art: 'heldEffekt', cardName: 'Visionary Genius Heinz', heroIdx: 0 }));
  // Volles Deck: keine Einschränkung
  const voll = attrappe({ hand: ['Fighting', 'Frolake'], deck: duennesDeck(40) });
  assert.ok(!Leitplanken.veto(voll, 0, { art: 'trank', cardName: 'Elixir of Quickness' }));
  assert.equal(Leitplanken.antwort(voll, 0, inventing), undefined);
});

test('Bird wird proaktiv nur getötet, wenn nach dem Bezahlen noch 2 Handkarten bleiben', () => {
  const e = attrappe({ hand: ['Fighting', 'Summoning Magic', 'Inventing', 'Charme'] });
  const bird = kreatur(e, 0, BIRD, 1, 0);
  assert.deepEqual(Leitplanken.ziel(e, 0, zielwahl(e, bird, 300)), ['equip-0-1-0']);
  e.gs.players[0].hand.pop();
  assert.equal(Leitplanken.ziel(e, 0, zielwahl(e, bird, 300)), undefined);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'kreaturEffekt', cardName: 'Field Cannon' }), 0);
});

test('Gerade Handkartenzahl ≥ 2 ist etwas wert', () => {
  const e = attrappe({ hand: ['Frolake', 'Fighting'] });
  assert.ok(LP.bewertung(e, 0) > 0);
  e.gs.players[0].hand.push('Summoning Magic');
  assert.equal(LP.bewertung(e, 0), 0);
  e.gs.players[0].hand = ['Frolake'];
  assert.equal(LP.bewertung(e, 0), 0);
});

test('Phoenix-Wiederbelebung fast immer — nur nicht, wenn die zwei billigsten Karten (gelernt) mehr wert sind', () => {
  const e = attrappe({ hand: ['Frolake', 'Fighting', 'Summoning Magic'] });
  const pd = { type: 'confirm', title: PHOENIX, confirmLabel: '🔥 Revive!', cancellable: true };
  e._cpuEstimateHandValue = () => 40;
  assert.deepEqual(Leitplanken.antwort(e, 0, pd), { confirmed: true });
  assert.ok(Leitplanken.beansprucht(e, 0, pd));
  e._cpuEstimateHandValue = (pi, n) => (n === 'Frolake' ? 120 : 90);
  assert.equal(Leitplanken.antwort(e, 0, pd), null);
});

test('Beschwörbarer Phoenix auf der Hand: kein Mini-/Bird-Vorrang, Mini bezahlt nie mit ihm', () => {
  // Spielgestalter 8.12.2026: Mini warf mit Summoning Magic 3 den Phoenix der Hand ab, um Bird zu holen.
  const e = attrappe({ hand: [PHOENIX, 'Frolake'], phoenixStufe: true });
  const mini = { art: 'heldEffekt', cardName: 'Cute Annoyance Mini', heroIdx: 1 };
  assert.equal(Leitplanken.vorrang(e, 0, mini), 0, 'Mini nicht vorziehen');
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: BIRD }), 0, 'Bird nicht vor dem Phoenix');
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: PHOENIX }), 3);
  assert.ok(!Leitplanken.veto(e, 0, mini), 'Frolake bezahlt die Suche');
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, {}) >= 300, 'Phoenix als Kosten tabu');
  // Sofort-Beschwörung des gesuchten Birds: Frolake ist schon weg, nur noch der Phoenix könnte zahlen → ablehnen.
  e.gs.players[0].hand = [PHOENIX, BIRD];
  assert.equal(Leitplanken.antwort(e, 0, { type: 'confirm', title: 'Cute Annoyance Mini', showCard: BIRD }), null);
  e.gs.players[0].hand = [PHOENIX, BIRD, 'Fighting'];
  assert.deepEqual(Leitplanken.antwort(e, 0, { type: 'confirm', title: 'Cute Annoyance Mini', showCard: BIRD }), { confirmed: true });
  // Nur der Phoenix auf der Hand: Mini ruht.
  e.gs.players[0].hand = [PHOENIX];
  assert.ok(Leitplanken.veto(e, 0, mini));
  // Zweite Kopie: eine davon darf gehen.
  e.gs.players[0].hand = [PHOENIX, PHOENIX, 'Frolake'];
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, {}) < 300);
  // Ohne Stufe 3 ist er (noch) nicht beschwörbar — dann gilt der alte Weg über Bird.
  const ohne = attrappe({ hand: [PHOENIX, 'Frolake', 'Fighting'] });
  assert.ok(!Leitplanken.veto(ohne, 0, mini));
  assert.ok(Leitplanken.abwurfWert(ohne, 0, PHOENIX, {}) < 300);
});

test('Elixir of Quickness ruht bei dünnem Deck und ist dann nur noch Futter', () => {
  const e = attrappe({ hand: ['Elixir of Quickness', 'Frolake'], deck: [PHOENIX, BIRD, ...Array(30).fill('Frolake')] });
  assert.equal(Leitplanken.handwert(e, 0, 'Elixir of Quickness'), undefined, 'volles Deck: der Kartenvorteil zählt');
  e.gs.players[0].mainDeck = [PHOENIX, BIRD, ...Array(20).fill('Frolake')];
  assert.ok(Leitplanken.veto(e, 0, { art: 'trank', cardName: 'Elixir of Quickness' }));
  assert.ok(Leitplanken.handwert(e, 0, 'Elixir of Quickness') < 15);
});

test('Abwurf-Kosten nie mit dem einzigen beschwörbaren Phoenix oder einem trinkbaren Quickness', () => {
  // Messung 8.12.2026: Inventing, Training, Cute Dog und Mini warfen den Phoenix bzw. Quickness als letzte Handkarte ab.
  const voll = [PHOENIX, PHOENIX, BIRD, ...Array(30).fill('Frolake')];
  const inventing = { art: 'faehigkeit', cardName: 'Inventing', heroIdx: 0 };
  const dog = { art: 'kreaturEffekt', cardName: 'Cute Dog', heroIdx: 0 };
  const e = attrappe({ hand: ['Elixir of Quickness'], deck: voll });
  assert.ok(Leitplanken.veto(e, 0, inventing), 'nur Quickness zum Bezahlen');
  assert.ok(Leitplanken.veto(e, 0, dog));
  e.gs.players[0].hand = ['Elixir of Quickness', 'Fighting'];
  assert.ok(!Leitplanken.veto(e, 0, inventing), 'Fighting bezahlt');
  e.gs.players[0].hand = ['Elixir of Quickness'];
  e.gs.players[0].mainDeck = voll.slice(0, 20);
  assert.ok(!Leitplanken.veto(e, 0, inventing), 'dünnes Deck: Quickness ist Futter');

  const p = attrappe({ hand: [PHOENIX], deck: voll, phoenixStufe: true });
  assert.ok(Leitplanken.veto(p, 0, inventing));
  assert.ok(!Leitplanken.veto(p, 0, { art: 'karte', cardName: PHOENIX }), 'den Phoenix selbst nie aufhalten');
  p.gs.players[0].hand = [PHOENIX, BIRD];
  assert.ok(!Leitplanken.veto(p, 0, { art: 'karte', cardName: BIRD }), 'Bird zahlt erst beim Tod');
  p.gs.players[0].hand = [PHOENIX, 'Cute Dog'];
  assert.ok(!Leitplanken.veto(p, 0, { art: 'karte', cardName: 'Training' }), 'Karte nicht auf der Hand, Cute Dog bezahlt');
});

test('Monia schützt andere Creatures nicht mit dem einzigen beschwörbaren Phoenix', () => {
  const e = attrappe({ hand: [PHOENIX, 'Frolake'], phoenixStufe: true });
  e.gs.players[0].supportZones = [[[], [], []], [[], [], []], [[], [], []]];
  const pd = { type: 'optionPicker', options: [{ id: 'save-all' }], _moniaInfo: { pi: 0, quelleOwner: 1, posten: [{ name: 'Cute Dog', eigen: true, gewinn: 30 }] } };
  assert.equal(Leitplanken.antwort(e, 0, pd), null, 'ablehnen');
  assert.ok(Leitplanken.beansprucht(e, 0, pd));
  e.gs.players[0].hand = [PHOENIX, 'Frolake', 'Fighting'];
  assert.notEqual(Leitplanken.antwort(e, 0, pd), null, 'genug andere Karten: Monias eigene Abwägung');
});

test('Freiwillige Zusatz-Abwürfe hören auf, wenn nur noch geschützte Karten übrig sind; Monias zweite Kosten-Karte', () => {
  const e = attrappe({ hand: [PHOENIX, 'Frolake'], phoenixStufe: true });
  const zweiter = { type: 'forceDiscardCancellable', title: 'Inventing', costFor: 'Inventing', eligibleIndices: [0] };
  assert.equal(Leitplanken.antwort(e, 0, zweiter), null, 'nur noch der Phoenix → fertig');
  assert.ok(Leitplanken.beansprucht(e, 0, zweiter));
  assert.notEqual(Leitplanken.antwort(e, 0, { ...zweiter, eligibleIndices: [0, 1] }), null, 'Frolake geht noch');
  // Zwei Phoenix auf der Hand, Monia wählt nacheinander: die zweite Wahl (eine Kopie schon gewählt) schützt den letzten.
  e.gs.players[0].hand = [PHOENIX, PHOENIX, BIRD, 'Skull Necklace'];
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, { eligibleIndices: [0, 1, 2, 3] }) < 300, 'erste Kopie darf gehen');
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, { eligibleIndices: [1, 2, 3] }) >= 300, 'die letzte nicht');
});

test('Phoenix schon in der Ablage: die letzte Kopie der Hand bleibt als Reserve', () => {
  // Spielgestalter 8.12.2026: ein zweiter Phoenix in der Ablage füttert nichts mehr.
  const e = attrappe({ hand: [PHOENIX, 'Frolake'], ablage: [PHOENIX], phoenixStufe: true });
  kreatur(e, 0, PHOENIX);   // einer liegt auf dem Brett
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, {}) >= 60, 'Reserve behalten');
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, {}) > Leitplanken.abwurfWert(e, 0, 'Frolake', {}));
  e.gs.players[0].hand = [PHOENIX, PHOENIX, 'Frolake'];
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, { eligibleIndices: [0, 1, 2] }) < 60, 'die zweite Kopie ist totes Gewicht');
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, { eligibleIndices: [1, 2] }) >= 60, 'die letzte nicht');
  // Ohne Phoenix in der Ablage füttert der Abwurf (neue Kreatur) — wie bisher.
  const f = attrappe({ hand: [PHOENIX, 'Frolake'], phoenixStufe: true });
  kreatur(f, 0, PHOENIX);
  assert.ok(Leitplanken.abwurfWert(f, 0, PHOENIX, {}) < 0);
});

test('Phoenix-Reserve: Aktionen warten, Heinz lässt eine Kopie übrig, Monia zahlt nicht mit ihr', () => {
  const voll = [PHOENIX, BIRD, ...Array(30).fill('Frolake')];
  const e = attrappe({ hand: [PHOENIX], deck: voll, ablage: [PHOENIX] });
  kreatur(e, 0, PHOENIX);
  assert.ok(Leitplanken.veto(e, 0, { art: 'faehigkeit', cardName: 'Inventing', heroIdx: 0 }), 'nur die Reserve zum Bezahlen');
  assert.ok(Leitplanken.abwurfWert(e, 0, PHOENIX, {}) >= 150, 'auch freiwillige Abwürfe (Frolake) hören vor ihr auf');
  // Heinz: zwei Kopien → nur eine geht
  e.gs.players[0].hand = [PHOENIX, PHOENIX, 'Frolake'];
  const heinz = { type: 'handPick', title: 'Visionary Genius Heinz', nameLockOnFirstSelect: true, eligibleIndices: [0, 1, 2], minSelect: 1, maxSelect: 4 };
  const r = Leitplanken.antwort(e, 0, heinz);
  const phoenixe = (r?.selectedCards || []).filter(c => c.cardName === PHOENIX).length;
  assert.ok(phoenixe <= 1, `höchstens eine Kopie (${JSON.stringify(r)})`);
  // Monia: nur Reserve + eine andere Karte → nicht für ein fremdes Ziel
  e.gs.players[0].hand = [PHOENIX, 'Frolake'];
  const pd = { type: 'optionPicker', options: [{ id: 'save-all' }], _moniaInfo: { pi: 0, quelleOwner: 1, posten: [{ name: BIRD, eigen: true, gewinn: 30 }] } };
  assert.equal(Leitplanken.antwort(e, 0, pd), null);
});

test('Heinz antwortet selbst, sobald eine geschützte Karte auf der Hand liegt', () => {
  const e = attrappe({ hand: ['Field Cannon', PHOENIX], deck: [PHOENIX, BIRD, ...Array(30).fill('Frolake')], ablage: [PHOENIX] });
  kreatur(e, 0, PHOENIX);
  const heinz = { type: 'handPick', title: 'Visionary Genius Heinz', nameLockOnFirstSelect: true, eligibleIndices: [0, 1], minSelect: 1, maxSelect: 4 };
  assert.deepEqual(Leitplanken.antwort(e, 0, heinz), { selectedCards: [{ handIndex: 0, cardName: 'Field Cannon' }] });
  e.gs.players[0].hand = [PHOENIX];
  assert.deepEqual(Leitplanken.antwort(e, 0, { ...heinz, eligibleIndices: [0] }), { selectedCards: [] }, 'nur die Reserve: nichts abwerfen');
});

test('Phoenix der Hand bleibt auch, wenn Summoning Magic 3 noch fehlt, aber bald erreichbar ist', () => {
  // Spielgestalter 14.12.2026: „Ja, das ist eine gute Zusatzregel."
  const mitStufe = (lvl, opts) => { const e = attrappe(opts); e.heroSchoolLevel = (s, seite, hi) => (hi === 0 ? lvl : 0); return e; };
  const ohneSM = ['Frolake', BIRD];
  // SM 2 + eine Summoning Magic auf der Hand → bald.
  assert.ok(Leitplanken.abwurfWert(mitStufe(2, { hand: [PHOENIX, 'Summoning Magic', 'Frolake'], deck: ohneSM }), 0, PHOENIX, {}) >= 300);
  // SM 2, keine auf der Hand, aber eine im Deck → bald.
  assert.ok(Leitplanken.abwurfWert(mitStufe(2, { hand: [PHOENIX, 'Frolake'], deck: [...ohneSM, 'Summoning Magic'] }), 0, PHOENIX, {}) >= 300);
  // SM 1 und nur eine Summoning Magic auf der Hand: noch zu weit.
  assert.ok(Leitplanken.abwurfWert(mitStufe(1, { hand: [PHOENIX, 'Summoning Magic', 'Frolake'], deck: [...ohneSM, 'Summoning Magic'] }), 0, PHOENIX, {}) < 300);
  // SM 1 und zwei auf der Hand (bzw. Performance): schließbar.
  assert.ok(Leitplanken.abwurfWert(mitStufe(1, { hand: [PHOENIX, 'Summoning Magic', 'Performance'], deck: ohneSM }), 0, PHOENIX, {}) >= 300);
  // SM 2, aber keine Summoning Magic mehr in Hand oder Deck: nicht bald.
  assert.ok(Leitplanken.abwurfWert(mitStufe(2, { hand: [PHOENIX, 'Frolake'], deck: ohneSM }), 0, PHOENIX, {}) < 300);
});
