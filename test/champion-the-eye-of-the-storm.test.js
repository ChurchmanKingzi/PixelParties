'use strict';
// Champion, the Eye of the Storm (Ascended Hero, 700 HP, 120 ATK): Aufstieg auf einen „Champion, the Stormbringer" mit „The Stormblade", der mindestens einmal wiederbelebt wurde;
// ignoriert max-HP-Senkungen (überschreibt Resuscitation Potion) und heilt beim Aufstieg voll; Schadensfenster: der Kontrolleur eines Ziels darf Handkarten zurück ins Deck mischen
// (−50 je Karte, je Ziel einzeln, danach nicht weiter senkbar) — echte Engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/champion-the-eye-of-the-storm');

const CARD = 'Champion, the Eye of the Storm';
const BASIS = 'Champion, the Stormbringer';
const KLINGE = 'The Stormblade';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ hand = [CARD], deck = ['D1', 'D2', 'D3', 'D4', 'D5'], klinge = true, wiederbelebt = 1, aufgestiegen = false, gegnerHand = ['G1', 'G2', 'G3'] } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 4, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: hand.slice(), heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: deck.slice(), discardPile: [], deletedPile: [], potionDeck: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: gegnerHand.slice(), heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['E1', 'E2', 'E3', 'E4'], discardPile: [], deletedPile: [], potionDeck: [], gold: 0 } ] };
  gs.players[0].heroes[0] = { name: aufgestiegen ? CARD : BASIS, hp: aufgestiegen ? 700 : 400, maxHp: aufgestiegen ? 700 : 400, atk: 90, baseAtk: 90, statuses: {}, wiederbelebtAnzahl: wiederbelebt };
  if (klinge) gs.players[0].supportZones[0][0] = [KLINGE];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {}; e.effectSourceGlow = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e.executeCardWithChain = async () => ({ negated: false });
  e._trackCard(aufgestiegen ? CARD : BASIS, 0, 'hero', 0); e._trackCard('I1', 0, 'hero', 1); e._trackCard('G0', 1, 'hero', 0); e._trackCard('G1', 1, 'hero', 1);
  if (klinge) e._trackCard(KLINGE, 0, 'support', 0, 0);
  for (const n of hand) e._trackCard(n, 0, 'hand', -1, -1);
  for (const n of gegnerHand) e._trackCard(n, 1, 'hand', -1, -1);
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  const fragen = []; const antwort = { karten: null };   // karten: (pi, p) → Anzahl zu mischender Karten
  e.promptGeneric = async (pi, p) => {
    fragen.push([pi, p]);
    if (p.type === 'handPick') {
      const n = antwort.karten ? antwort.karten(pi, p) : 0;
      const h = gs.players[pi].hand;
      const wahl = (p.eligibleIndices || h.map((_, i) => i)).slice(0, n).map(i => ({ cardName: h[i], handIndex: i }));
      return { selectedCards: wahl };
    }
    return true;
  };
  return { e, gs, ereignisse, fragen, antwort, verzoegert, held: gs.players[0].heroes[0], ps0: gs.players[0], ps1: gs.players[1] };
}
const quelle = { name: 'Test Fireball', owner: 1, heroIdx: 0 };

test('Kartendaten: Ascended Hero, 700 HP, 120 ATK, Resistance 3 / Toughness 3, Text, Kartenbild, Formlinie', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Ascended Hero'); assert.equal(k.hp, 700); assert.equal(k.atk, 120);
  assert.equal(k.startingAbility1, 'Resistance 3'); assert.equal(k.startingAbility2, 'Toughness 3');
  assert.match(k.effect, /ignore any effect that would reduce its max HP and heal its HP completely\./);
  assert.match(k.effect, /Damage reduced that way cannot be reduced by other effects\.$/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Champion_the_Eye_of_the_Storm.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Champion_the_Eye_of_the_Storm');
  assert.ok(!require('../data/card-art/vorbereitet.json').karten[CARD], 'nicht mehr „vorbereitet"');
  assert.ok(require('../cards/effects/_loader').loadCardEffect(CARD));
  assert.match(require('../data/i18n/de-cards.json')[CARD].effect, /verringern würde und heile seine LP vollständig\./);
  const eng = new GameEngine({ gameState: { players: [] } }, null, () => {});
  assert.ok(eng.getAscendedFormsFor(BASIS).includes(CARD), 'Formlinie: Basis ist Champion, the Stormbringer');
});

test('Bedingung: Stormbringer + Stormblade + mindestens einmal wiederbelebt', () => {
  const ok = neu();
  assert.equal(S.ascensionCondition(ok.gs, 0, 0, ok.e, 0), true);
  assert.equal(S.ascensionConditionLive, true);
  assert.equal(S.ascensionCondition(neu({ klinge: false }).gs, 0, 0, neu({ klinge: false }).e, 0), false, 'ohne Stormblade');
  const nie = neu({ wiederbelebt: 0 });
  assert.equal(S.ascensionCondition(nie.gs, 0, 0, nie.e, 0), false, 'nie wiederbelebt');
  const falsch = neu(); falsch.held.name = 'Alex, Trainer of Heroes';
  assert.equal(S.ascensionCondition(falsch.gs, 0, 0, falsch.e, 0), false, 'falsche Basis');
  const gegner = neu(); gegner.gs.players[1].supportZones[0][0] = [KLINGE]; gegner.ps0.supportZones[0][0] = []; Object.assign(gegner.e.cardInstances.find(c => c.name === KLINGE), { owner: 1, controller: 1 });
  assert.equal(S.ascensionCondition(gegner.gs, 0, 0, gegner.e, 0), false, 'die Klinge des GEGNERS zählt nicht');
});

test('Wiederbelebungs-Zähler je Held: jede Wiederbelebung (hier Resuscitation-artig) bucht am Helden', async () => {
  const t = neu({ wiederbelebt: 0 });
  t.held.hp = 0;
  const ok = await t.e.actionReviveHero(0, 0, 50, { maxHpCap: 50, source: 'Resuscitation Potion' });
  assert.equal(ok, true);
  assert.equal(t.held.wiederbelebtAnzahl, 1);
  assert.equal(t.held.maxHp, 50); assert.equal(t.held.maxHpCapped, 50);
  assert.equal(S.ascensionCondition(t.gs, 0, 0, t.e, 0), true, 'jetzt aufstiegsbereit');
  assert.equal(t.gs.players[0].heroes[1].wiederbelebtAnzahl, undefined, 'andere Helden unberührt');
});

test('Aufstieg überschreibt Resuscitation Potion: Obergrenze fällt, max HP 700, HP voll geheilt', async () => {
  const t = neu();
  t.held.hp = 50; t.held.maxHp = 50; t.held.maxHpCapped = 50;
  const r = await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(r.success, true);
  assert.equal(t.held.name, CARD);
  assert.equal(t.held.maxHpCapped, undefined, 'feste Obergrenze gestrichen');
  assert.equal(t.held.maxHp, 700); assert.equal(t.held.hp, 700);
  assert.deepEqual(t.ps0.hand, [], 'Karte kam vom Hand');
});

test('Aufstieg ohne Potion: HP werden ebenfalls voll geheilt (angeschlagener Held)', async () => {
  const t = neu();
  t.held.hp = 120;
  await t.e.performAscension(0, 0, CARD, 0, {});
  assert.equal(t.held.maxHp, 700); assert.equal(t.held.hp, 700);
});

test('Ohne Stormblade / nie wiederbelebt: kein Aufstieg, Karte bleibt auf der Hand', async () => {
  for (const o of [{ klinge: false }, { wiederbelebt: 0 }]) {
    const t = neu(o);
    const r = await t.e.performAscension(0, 0, CARD, 0, {});
    assert.equal(r.success, false);
    assert.deepEqual(t.ps0.hand, [CARD]); assert.equal(t.held.name, BASIS);
  }
});

test('Ignoriert max-HP-Senkungen: Karteneffekt mit Quelle prallt ab, Buchhaltung ohne Quelle bleibt; feste max HP einer Wiederbelebung gelten nicht', async () => {
  const t = neu({ aufgestiegen: true });
  assert.equal(t.e.heroIgnoresMaxHpReduction(t.held), true);
  assert.equal(t.e.decreaseMaxHp(t.held, 200, { sourceOwner: 1, source: 'Test' }), 0, 'Effekt mit Quelle: ignoriert');
  assert.equal(t.held.maxHp, 700);
  assert.equal(t.e.decreaseMaxHp(t.held, 100), 100, 'Buchhaltung ohne Quelle (Toughness-Abgang) bleibt');
  assert.equal(t.held.maxHp, 600);
  t.held.maxHp = 700;
  assert.equal(await t.e.actionSetHeroHp(t.held, { maxHp: 50, hp: 50 }, { source: 'Test', sourceOwner: 1 }), true);
  assert.equal(t.held.maxHp, 700, 'kleineres Maximum ignoriert'); assert.equal(t.held.hp, 50, 'die HP-Angabe gilt');
  t.held.hp = 0;
  await t.e.actionReviveHero(0, 0, 50, { maxHpCap: 50, source: 'Resuscitation Potion' });
  assert.equal(t.held.hp, 50); assert.equal(t.held.maxHp, 700); assert.equal(t.held.maxHpCapped, undefined, 'keine feste Obergrenze');
  const normal = neu(); normal.held.hp = 0;
  await normal.e.actionReviveHero(0, 0, 50, { maxHpCap: 50, source: 'Resuscitation Potion' });
  assert.equal(normal.held.maxHp, 50, 'ein gewöhnlicher Held behält die Potion-Obergrenze');
});

test('Negierter Eye: ignoriert nichts mehr und öffnet kein Schadensfenster', async () => {
  const t = neu({ aufgestiegen: true });
  t.e._isHeroEffectSilenced = (seite, hi) => seite === 0 && hi === 0;
  assert.equal(t.e.heroIgnoresMaxHpReduction(t.held), false);
  await t.e.actionDealDamage(quelle, t.gs.players[0].heroes[1], 100, 'other', {});
  assert.ok(!t.fragen.some(([, p]) => p.type === 'handPick'), 'kein Fenster');
  assert.equal(t.gs.players[0].heroes[1].hp, 500);
});

test('Schadensfenster: der Kontrolleur mischt 2 Karten zurück → Schaden −100, nichts gezogen, Karten im Deck', async () => {
  const t = neu({ hand: ['H1', 'H2', 'H3'], aufgestiegen: true });
  t.antwort.karten = () => 2;
  const ziel = t.gs.players[0].heroes[1];
  await t.e.actionDealDamage(quelle, ziel, 150, 'other', {});
  assert.equal(ziel.hp, 600 - 50, '150 − 2×50 = 50 Schaden');
  assert.equal(t.ps0.hand.length, 1, 'zwei Karten weg, keine gezogen');
  assert.equal(t.ps0.mainDeck.length, 7);
  assert.ok(t.ps0.mainDeck.includes('H1') && t.ps0.mainDeck.includes('H2'));
  const f = t.fragen.filter(([, p]) => p.type === 'handPick');
  assert.equal(f.length, 1); assert.equal(f[0][0], 0, 'Kontrolleur des Ziels wird gefragt');
  assert.equal(f[0][1].maxSelect, 3, 'gedeckelt auf ⌈150/50⌉ = 3');
  assert.equal(f[0][1].minSelect, 0, '„may": auch 0 Karten sind erlaubt');
  assert.equal(f[0][1].showCardLeft, ziel.name, 'Karte des geschützten Ziels links neben dem Infokasten');
  assert.match(require('fs').readFileSync(require('path').join(__dirname, '..', 'public', 'app-board.jsx'), 'utf8'), /ep\.showCardLeft && CARDS_BY_NAME\[ep\.showCardLeft\]; return c \? \(<div className="panel-zielwahl-vorschau"/, 'handPick-Panel zeigt showCardLeft');
});

test('Wahl 0 Karten oder keine Handkarten: Schaden unverändert', async () => {
  const t = neu({ hand: ['H1'], aufgestiegen: true });
  const ziel = t.gs.players[0].heroes[1];
  t.antwort.karten = () => 0;
  await t.e.actionDealDamage(quelle, ziel, 100, 'other', {});
  assert.equal(ziel.hp, 500); assert.equal(t.ps0.hand.length, 1);
  const leer = neu({ hand: [], aufgestiegen: true });
  await leer.e.actionDealDamage(quelle, leer.gs.players[0].heroes[1], 100, 'other', {});
  assert.equal(leer.gs.players[0].heroes[1].hp, 500);
  assert.ok(!leer.fragen.some(([, p]) => p.type === 'handPick'), 'ohne Handkarten keine Frage');
});

test('Gilt für JEDES Ziel: auch der Gegner (dessen Kontrolleur wird gefragt), kein Fenster bei Schaden 0', async () => {
  const t = neu({ aufgestiegen: true });
  t.antwort.karten = (pi) => (pi === 1 ? 1 : 0);
  const ziel = t.gs.players[1].heroes[0];
  await t.e.actionDealDamage({ name: 'Test', owner: 0, heroIdx: 0 }, ziel, 100, 'other', {});
  const f = t.fragen.filter(([, p]) => p.type === 'handPick');
  assert.equal(f.length, 1); assert.equal(f[0][0], 1, 'der Gegner kontrolliert das Ziel');
  assert.equal(ziel.hp, 550); assert.equal(t.ps1.hand.length, 2);
  assert.ok(t.ps1.mainDeck.length === 5);
});

test('Unreduzierbarer Schaden („cannot be reduced") öffnet kein Fenster', async () => {
  const t = neu({ hand: ['H1', 'H2'], aufgestiegen: true });
  t.antwort.karten = () => 2;
  const ziel = t.gs.players[0].heroes[1];
  await t.e.actionDealTrueDamage(quelle, ziel, 100, { type: 'other' });
  assert.ok(!t.fragen.some(([, p]) => p.type === 'handPick'));
  assert.equal(ziel.hp, 500);
});

test('Je Ziel einzeln: zwei Treffer = zwei Fenster, jedes mit eigener Kartenzahl', async () => {
  const t = neu({ hand: ['H1', 'H2', 'H3', 'H4'], aufgestiegen: true });
  const zahlen = [2, 1]; t.antwort.karten = () => zahlen.shift();
  const a = t.gs.players[0].heroes[1], b = t.gs.players[0].heroes[0];
  b.hp = 600; b.maxHp = 700;
  await t.e.actionDealDamage(quelle, a, 100, 'other', {});
  await t.e.actionDealDamage(quelle, t.gs.players[1].heroes[0], 100, 'other', {});
  assert.equal(t.fragen.filter(([, p]) => p.type === 'handPick').length, 2);
  assert.equal(a.hp, 600, '100 − 2×50 = 0 Schaden');
});

test('CPU-Hinweis: nur bei tödlichem Schaden, den die Karten abwenden (_cpuSchadenNoetig)', async () => {
  const t = neu({ hand: ['H1', 'H2', 'H3'], aufgestiegen: true });
  const ziel = t.gs.players[0].heroes[1];
  t.antwort.karten = () => 0;
  await t.e.actionDealDamage(quelle, ziel, 100, 'other', {});
  ziel.hp = 100;
  await t.e.actionDealDamage(quelle, ziel, 150, 'other', {});   // 100 HP, 150 Schaden: 2 Karten (→ 50) retten
  ziel.hp = 100;
  await t.e.actionDealDamage(quelle, ziel, 400, 'other', {});   // nicht zu retten (3 Karten höchstens 150)
  const h = t.fragen.filter(([, p]) => p.type === 'handPick').map(([, p]) => p._cpuSchadenNoetig);
  assert.deepEqual(h, [0, 2, 0]);
});

test('Animation: Sturmwind-Blase um das Ziel vor dem Kartenflug, Dauer = app-fx-108', async () => {
  const t = neu({ hand: ['H1', 'H2'], aufgestiegen: true });
  t.antwort.karten = () => 2;
  const ziel = t.gs.players[0].heroes[1];
  await t.e.actionDealDamage(quelle, ziel, 100, 'other', {});
  const b = t.ereignisse.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'eye_storm_bubble');
  assert.equal(b.length, 1);
  assert.deepEqual([b[0][1].owner, b[0][1].heroIdx, b[0][1].zoneSlot], [0, 1, -1]);
  const fx = lies('public/app-fx-108.jsx');
  assert.match(fx, new RegExp(`PP_FX108_DAUER = ${b[0][1].duration};`), 'Serverdauer = Leinwanddauer');
  assert.match(fx, /ppFxUeberschreiben\('eye_storm_bubble'/);
  assert.match(lies('public/app-shared.jsx'), /eye_storm_bubble: \[/, 'Klänge eingetragen (Ton-Regel)');
  assert.match(lies('scripts/build.js'), /'app-fx-108'/);
  assert.match(lies('public/index.html'), /app-fx-108\.js/);
  assert.ok(t.ereignisse.findIndex(([n]) => n === 'play_zone_animation') >= 0);
  assert.ok(t.verzoegert.includes(300), 'Aufbauzeit der Blase vor dem ersten Kartenflug');
});

test('Kreaturen als Ziel: der Kontrolleur der Kreatur wird gefragt, der Schaden sinkt, die Kreatur überlebt', async () => {
  const t = neu({ hand: ['H1', 'H2', 'H3'], aufgestiegen: true });
  t.gs.players[0].supportZones[0][1] = ['Hammer Horse'];
  const kr = t.e._trackCard('Hammer Horse', 0, 'support', 0, 1);
  kr.counters = { ...(kr.counters || {}), currentHp: 100, maxHp: 100 };
  t.antwort.karten = () => 1;
  await t.e.actionDealCreatureDamage(quelle, kr, 120, 'other', { sourceOwner: 1 });
  const f = t.fragen.filter(([, p]) => p.type === 'handPick');
  assert.equal(f.length, 1); assert.equal(f[0][0], 0);
  assert.equal(kr.counters.currentHp, 30, '120 − 50 = 70 Schaden');
  assert.equal(t.ps0.hand.length, 2);
  assert.equal(f[0][1]._cpuSchadenNoetig, 1, 'tödlich ohne Karte → die CPU braucht 1 Karte (120 ≥ 100 → ⌈21/50⌉ = 1)');
  const b = t.ereignisse.find(([n, d]) => n === 'play_zone_animation' && d.type === 'eye_storm_bubble');
  assert.ok(b && b[1].zoneSlot === 1 && b[1].heroIdx === 0, 'Blase um die Kreatur (Zone des Ziels)');
});
