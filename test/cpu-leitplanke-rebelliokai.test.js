'use strict';
// Spielgestalter 28.12.2026 („Grand Rebellion"): Champion früh, wenn mehrere Rebelliokai in die Ablage kommen; Slash/Firebreath und Oni sind gleichwertig (Oni gegen langsame Decks);
// Kappa sucht fehlende Namen, zuerst den zur Attack/zum Spell auf der Hand; erst ein Kirin in die Ablage, dann aufheben; Windstorm auf die Karte, von der der Gegner am meisten hat.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-rebelliokai');
const Buch = require('../cards/effects/_ertragsbuch');

const R = (n) => `Rebelliokai ${n}`;
const [BAKU, KAPPA, KIRIN, KITSUNE, ONI, TENGU, TANUKI] = ['Backup Bakus', 'Camouflaged Kappa', 'Courtly Kirin', 'Kind Kitsune', 'Oblivious Oni', 'Terror Tengu', 'Timid Tanuki'].map(R);
const ALLE = [BAKU, KAPPA, KIRIN, KITSUNE, ONI, TENGU, TANUKI];
const SLASH = 'Kappa Sword Slash', FIRE = 'Kirin Firebreath', WIND = 'Tengu Windstorm', ESCAPE = 'Tanuki Escape', GLASS = 'Glass of Marbles', BOX = 'Mystery Box', STEROIDS = 'Giga Steroids', SM = 'Summoning Magic', INV = 'Inventing';
const CHAMPION = 'Champion, the Stormbringer', MAGENTA = 'Cute Nerd Magenta', JOHANNA = 'Johanna, Crusader of Light';
const DECK = [...Array(6).fill(ALLE).flat(), GLASS, BOX, SLASH, FIRE, ESCAPE];

/** brett/feind: [Held, Slot, Karte]; sm: Heroes mit Summoning Magic. */
function lage({ hand = [], abl = [], hp = [450, 500, 350], geg = [400, 400, 400], gegHelden = ['Ingo, the Boogey Man', 'Cooldin, King of Coolness', 'Alice, the Puppeteer Girl'], brett = [], feind = [], sm = [1], deck = DECK, turn = 5, phase = 3, gold = 8 } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 500, atk: 40, baseAtk: 40, statuses: {}, buffs: {} })), abilityZones: [leer(), leer(), leer()],
    supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], heroesActedThisTurn: [], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold });
  const gs = { turn, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, [JOHANNA, CHAMPION, MAGENTA], hp, deck), seite('Gegner', [], gegHelden, geg, ['Quick Attack', 'Fighting', 'Juice'])] };
  gs.players[0].discardPile = [...abl];
  gs.players[0].abilityZones = [[['Fighting'], ['Support Magic'], []], [['Fighting'], ['Toughness'], []], [['Charme'], ['Creativity'], []]];
  for (const i of sm) gs.players[0].abilityZones[i][2] = [SM];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {}; e._cpuPlayerIdx = 0;
  const lege = (s, [h, z, n]) => { gs.players[s].supportZones[h][z] = [n]; return e._trackCard(n, s, 'support', h, z); };
  brett.forEach(x => lege(0, x)); feind.forEach(x => lege(1, x));
  e.lege = lege;
  return e;
}
const wirft = (o) => LP.championWahl(lage(o), 0).map(x => x.n);
const frage = (o, title, cards) => LP.antwort(lage(o), 0, { type: 'cardGallery', title, cards: cards.map(name => ({ name })) })?.cardName;

test('gilt für Rebelliokai-Decks, auch ohne diesen Decknamen', () => {
  assert.equal(LP.gilt(lage(), 0), true);
  assert.equal(LP.gilt(lage(), 1), false);
});

test('Champion: neue Namen, Glass und Ballast weg, Finisher bleiben; Vorrang nur mit mehreren neuen Rebelliokai vor dem Slash', () => {
  const l = wirft({ hand: [KAPPA, KITSUNE, ONI, SLASH, FIRE, GLASS, BOX] });
  assert.ok([KAPPA, KITSUNE, ONI, GLASS, BOX].every(n => l.includes(n)) && !l.includes(SLASH) && !l.includes(FIRE), l.join());
  assert.deepEqual(new Set(wirft({ hand: [KITSUNE, KITSUNE, SLASH] })), new Set([KITSUNE]), 'eine zweite Kopie zählt nicht als neuer Name, ist aber Futter');
  const voll = lage({ hand: [BAKU, KITSUNE, ONI, TANUKI, GLASS, SLASH], abl: [KAPPA, KIRIN, TENGU] }), leer = lage({ hand: [KITSUNE, SLASH, FIRE], abl: [KITSUNE, KAPPA, KIRIN, TENGU, ONI] });
  const v = (e, a) => LP.vorrang(e, 0, a), champ = { art: 'heldAktion', cardName: CHAMPION, heroIdx: 1 }, slash = { art: 'karte', cardName: SLASH, zusatz: false };
  assert.ok(v(voll, champ) > v(voll, slash));
  assert.ok(v(leer, champ) < v(leer, slash));
});

test('Champion in Zug 1: die CPU darf, wenn ihr der eigene Abwurf nützt', () => {
  const C = require('../cards/effects/champion-the-stormbringer'), geht = (hand) => { const e = lage({ hand, turn: 1 }); e.gs.firstTurnProtectedPlayer = 1; e.isCpuPlayer = () => true; e.ersterZugGeschuetzt = () => true; return C.canActivateHeroEffect({ _engine: e, cardOwner: 0 }); };
  assert.equal(geht([KAPPA, KITSUNE, SLASH]), true);
  assert.equal(geht([GLASS, SLASH]), true);
  assert.equal(geht([SLASH, 'Fighting']), false);
});

test('Magenta: nie eine Rebelliokai Creature aus dem Deck, zuerst Mystery Box', () => {
  assert.equal(frage({}, MAGENTA, [KAPPA, SLASH, BOX, ESCAPE]), BOX);
  assert.equal(frage({}, MAGENTA, [KAPPA, ONI, ESCAPE]), ESCAPE);
});

test('Camouflaged Kappa: der Name zur Karte auf der Hand zuerst, Kitsune für einen Finisher in der Ablage, sonst ein fehlender Name', () => {
  assert.equal(frage({ hand: [FIRE], abl: [KITSUNE] }, KAPPA, [...ALLE, GLASS]), KIRIN);
  assert.equal(frage({ hand: [], abl: [SLASH, KAPPA, BAKU] }, KAPPA, [...ALLE, GLASS]), KITSUNE);
  const n = frage({ hand: [SLASH], abl: [KITSUNE, BAKU, KIRIN] }, KAPPA, [...ALLE, GLASS]);
  assert.ok([ONI, TENGU, TANUKI].includes(n), n);
});

test('Courtly Kirin: der erste in die Ablage, ein weiterer bleibt gegen aktive Hero-Effekte', () => {
  const w = (abl, gegHelden) => LP.behalten(lage({ hand: [KIRIN], abl, ...(gegHelden ? { gegHelden } : {}) }), 0, KIRIN);
  assert.ok(w([]) < 40);
  assert.ok(w([KIRIN]) >= 40);
});

test('Terror Tengu: nur mit Oni oder zwei nützlichen Creatures; Oni verliert gegen schnelle Decks an Wert', () => {
  const wert = (o) => LP.tenguWert(lage({ hand: [TENGU], ...o }), 0);
  assert.equal(wert({ abl: [BAKU] }), 0);
  assert.equal(wert({ abl: [KIRIN, KITSUNE] }), 0);
  assert.ok(wert({ abl: [KAPPA, TANUKI, BAKU] }) > 0);
  const langsam = wert({ abl: [KAPPA, TANUKI, BAKU, KITSUNE, ONI] }), schnell = wert({ abl: [KAPPA, TANUKI, BAKU, KITSUNE, ONI], hp: [100, 200, 100] });
  assert.ok(langsam > schnell, `${langsam} > ${schnell}`);
  const a = LP.antwort(lage({ hand: [], abl: [KAPPA, TANUKI, BAKU, KITSUNE, ONI] }), 0, { type: 'cardGalleryMulti', title: TENGU, selectCount: 3, cards: [BAKU, KAPPA, KITSUNE, ONI, TANUKI].map(name => ({ name })) });
  assert.deepEqual(a, { selectedCards: [ONI, TANUKI, KAPPA] });
  assert.equal(LP.veto(lage({ hand: [TENGU], abl: [KIRIN] }), 0, { art: 'karte', cardName: TENGU, zusatz: false }), true);
});

test('Giga Steroids: nur mit einer anderen lohnenden Aktion vor Champion', () => {
  const v = (o) => LP.veto(lage(o), 0, { art: 'artefakt', cardName: STEROIDS });
  assert.equal(v({ hand: [STEROIDS, SLASH, BAKU, KITSUNE, GLASS], abl: [KAPPA, KIRIN, TENGU, ONI] }), false);
  assert.equal(v({ hand: [STEROIDS, BAKU, KITSUNE, GLASS], abl: [KAPPA, KIRIN, TENGU, ONI], sm: [] }), true);
});

test('Abilities: Inventing auf Magenta stapeln, Summoning Magic auf die anderen', () => {
  const e = lage({ sm: [], phase: 2 }), v = (cardName, heroIdx) => LP.veto(e, 0, { art: 'faehigkeitAnlegen', cardName, heroIdx });
  assert.deepEqual([v(INV, 0), v(INV, 2), v(SM, 2), v(SM, 1)], [true, false, true, false]);
});

test('Das Deck einteilen: dünnes Deck und volle Hand ziehen nicht mehr', () => {
  const viele = [SLASH, FIRE, WIND, ONI, TENGU, SM], ab = [KAPPA, KIRIN, TENGU, ONI, TANUKI];
  assert.equal(LP.ziehenOk(lage({ hand: viele, abl: ab }), 0, 3), false);
  assert.equal(LP.ziehenOk(lage({ hand: [SLASH], abl: ab, deck: DECK.slice(0, 14) }), 0, 2), true);
  assert.equal(LP.ziehenOk(lage({ hand: viele, abl: ab, deck: DECK.slice(0, 14) }), 0, 1), false);
  assert.equal(LP.veto(lage({ hand: viele, abl: ab }), 0, { art: 'kreaturEffekt', cardName: TANUKI }), true);
  assert.ok(wirft({ hand: [...ALLE], deck: DECK.slice(0, 14) }).length <= 2);
});

test('Backup Bakus bleibt liegen, wenn sonst Onis Schwelle oder die Stufe des Slash fehlt', () => {
  const k = (o) => LP.antwort(lage({ phase: 2, ...o }), 0, { type: 'confirm', title: BAKU });
  assert.deepEqual(k({ hand: [ONI], abl: [BAKU, KAPPA, KIRIN, TENGU, KITSUNE] }), { cancelled: true });
  assert.equal(k({ hand: [ONI], abl: [BAKU, KAPPA, KIRIN, TENGU, KITSUNE, TANUKI] }), undefined);
});

test('Ertragsbuch: was eine Karte wirklich bringt, zählt; Gathering Storm ist auch frisch gelegt wertvoll', () => {
  const e = lage({ feind: [[0, 0, 'Vinepire'], [1, 0, 'Gathering Storm'], [2, 0, 'Vinepire']] }), [a, sturm, b] = e.cardInstances.filter(c => c.owner === 1 && c.zone === 'support');
  assert.ok(Buch.verlust(e, sturm) > 1.5 * Buch.verlust(e, a), `${Buch.verlust(e, sturm)} / ${Buch.verlust(e, a)}`);
  const vorher = Buch.verlust(e, a);
  Buch.ausSchaden(e, { name: 'Vinepire', owner: 1 }, 600, 0);
  assert.ok(Buch.verlust(e, a) > vorher + 50);
  assert.ok(Buch.verlust(e, b) > vorher + 50, 'gleichnamige Karten teilen sich den Ertrag');
  const x = lage(); x._inMctsSim = true; Buch.ausSchaden(x, { name: 'Vinepire', owner: 1 }, 600, 0); assert.equal(x._ertragsbuch, undefined, 'nie aus Rollouts');
});

test('Tengu Windstorm (jede CPU): das ertragreichste gegnerische Ziel, unter das Deck', () => {
  const W = require('../cards/effects/tengu-windstorm'), e = lage({ brett: [[0, 0, ONI]], feind: [[0, 0, 'Vinepire'], [1, 0, 'Gathering Storm']] });
  const validTargets = e.cardInstances.filter(c => c.zone === 'support').map(c => ({ id: c.name, owner: c.owner, _cardInstance: c }));
  assert.deepEqual(W.cpuResponse(e, 'effectTarget', { validTargets }), ['Gathering Storm']);
  assert.deepEqual(W.cpuResponse(e, 'generic', { type: 'optionPicker', options: [{ id: 'top' }, { id: 'bottom' }] }), { optionId: 'bottom' });
  assert.equal(LP.veto(lage({ hand: [WIND], abl: [TENGU] }), 0, { art: 'karte', cardName: WIND, zusatz: true }), true, 'ohne lohnendes Ziel bleibt sie auf der Hand');
});

test('Charme (jede CPU): leiht Premonition nicht in Main Phase 1 — sie beendete den Zug', () => {
  const Ch = require('../cards/effects/charme'), geht = (phase) => { const e = lage({ phase, turn: 5 }); e.gs.players[1].abilityZones[0][0] = ['Premonition']; const i = e._trackCard('Premonition', 1, 'ability', 0, 0); void i; e.isCpuPlayer = (p) => p === 0;
    return Ch.canFreeActivate({ _engine: e, players: e.gs.players, cardOwner: 0, cardHeroIdx: 2 }, 1); };
  assert.equal(geht(2), false);
  assert.equal(geht(4), true);
});
