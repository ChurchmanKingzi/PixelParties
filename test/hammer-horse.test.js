'use strict';
// Hammer Horse (Creature, Summoning Magic Lv0, 50 HP) — „Up to 3 times per turn, when you would discard exactly 1 card, you may shuffle that card back into your deck instead and then draw 1 card."
// Echte Engine: die Hand-Abwurf-Primitiven (Einzel-Abwurf, blinder Abwurf, Zwangsabwurf/Kosten) bieten den Ersatz nur bei GENAU 1 Karte an.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Hammer Horse';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);

function neu({ hand = ['Fireball', 'Heal', 'Slow'], deck = ['Teleport', 'Anti Magic', 'Wheels', 'Cure'], pferd = true } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [...hand], heroes: [held('I0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...deck], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: [held('G0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.effectSourceGlow = async () => {};
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  for (const n of hand) e._trackCard(n, 0, 'hand', -1, -1);
  let horse = null;
  if (pferd) { gs.players[0].supportZones[0][0] = [CARD]; horse = e._trackCard(CARD, 0, 'support', 0, 0); }
  const fragen = [];
  e.promptGeneric = async (_pi, d) => {
    fragen.push(d.type);
    if (d.type === 'confirm') return t_antwort.ja ? { confirmed: true, cancelled: false } : { confirmed: false, cancelled: true };
    if (d.type === 'forceDiscard') return { cardName: t_antwort.wahl ?? gs.players[0].hand[0], handIndex: gs.players[0].hand.indexOf(t_antwort.wahl ?? gs.players[0].hand[0]) };
    return { cancelled: true };
  };
  const t_antwort = { ja: true, wahl: null };
  return { e, gs, ereignisse, horse, fragen, antwort: t_antwort };
}
const ps0 = (t) => t.gs.players[0];

test('Kartendaten: Level 0, Text, Kartenbild, Skript geladen', () => {
  const k = karte(CARD);
  assert.equal(k.level, 0); assert.equal(k.hp, 50);
  assert.match(k.effect, /^Up to 3 times per turn, when you would discard exactly 1 card/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Hammer_Horse.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Hammer_Horse');
  assert.ok(require('../cards/effects/_loader').loadCardEffect(CARD), 'Skript wird vom Loader nicht verworfen');
  assert.ok(fs.readFileSync(path.join(__dirname, '..', 'public/academy/cards.json'), 'utf8').includes('"n":"Hammer Horse","t":"Creature","l":0'));
});

test('Einzel-Abwurf (actionDiscardHandCard): Karte zurück ins Deck, 1 gezogen, nichts in der Ablage', async () => {
  const t = neu();
  const ok = await t.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  assert.equal(ok, true);
  assert.deepEqual(ps0(t).discardPile, [], 'nicht abgeworfen');
  assert.equal(ps0(t).hand.length, 3, 'Hand gleich groß: −1 +1');
  assert.ok(!ps0(t).hand.includes('Heal') || ps0(t).hand.filter(n => n === 'Heal').length <= 1);
  assert.equal(ps0(t).mainDeck.length, 4, 'Deck: +1 Heal, −1 gezogen');
  assert.ok(ps0(t).mainDeck.includes('Heal') || ps0(t).hand.includes('Heal'), 'Heal ist im Deck (oder zufällig sofort wieder gezogen)');
  assert.equal(t.horse.counters._hammerHorse.n, 1);
  assert.ok(t.ereignisse.some(([n, d]) => n === 'play_pile_transfer' && d.to === 'deck' && d.cardName === 'Heal'), 'Flug Hand → Deck');
});

test('„may": Ablehnen → normaler Abwurf, Limit unberührt', async () => {
  const t = neu(); t.antwort.ja = false;
  await t.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  assert.deepEqual(ps0(t).discardPile, ['Heal']);
  assert.ok(!t.horse.counters._hammerHorse);
  assert.equal(ps0(t).hand.length, 2);
});

test('Zwangsabwurf/Kosten (actionPromptForceDiscard, 1 Karte): ersetzt; Kosten gelten als bezahlt (zahleAbwurfKosten)', async () => {
  const t = neu(); t.antwort.wahl = 'Slow';
  const r = await t.e.zahleAbwurfKosten(0, 1, { source: 'Test' });
  assert.equal(r.bezahlt, true, 'Hand blieb gleich groß, trotzdem bezahlt');
  assert.deepEqual(ps0(t).discardPile, []);
  assert.equal(ps0(t).hand.length, 3);
  assert.equal(t.horse.counters._hammerHorse.n, 1);
  assert.ok(t.fragen.includes('confirm'));
});

test('Blinder Abwurf (actionDiscardCards, 1 Karte) wird ersetzt', async () => {
  const t = neu();
  await t.e.actionDiscardCards(0, 1, { source: 'Test' });
  assert.deepEqual(ps0(t).discardPile, []);
  assert.equal(ps0(t).hand.length, 3);
});

test('Genau 1: bei 2 Karten (Zwangsabwurf, blind) KEIN Angebot', async () => {
  const t = neu();
  await t.e.actionDiscardCards(0, 2, { source: 'Test' });
  assert.equal(ps0(t).discardPile.length, 2);
  assert.ok(!t.fragen.includes('confirm'));
  const t2 = neu();
  await t2.e.actionPromptForceDiscard(0, 2, { source: 'Test' });
  assert.equal(ps0(t2).discardPile.length, 2);
  assert.ok(!t2.fragen.includes('confirm'));
});

test('Abwurf-Stapel (withDiscardBatch): bei mehreren Karten kein Angebot, bei genau einer schon', async () => {
  const viele = neu({ hand: ['Fireball', 'Heal', 'Slow'] });
  await viele.e.withDiscardBatch(0, { source: 'Test' }, async () => {
    await viele.e.actionDiscardHandCard(0, 'Fireball', null, { source: 'Test' });
    await viele.e.actionDiscardHandCard(0, 'Heal', null, { source: 'Test' });
  });
  assert.deepEqual(ps0(viele).discardPile, ['Fireball', 'Heal']);
  assert.ok(!viele.fragen.includes('confirm'));
  const eine = neu();
  await eine.e.withDiscardBatch(0, { source: 'Test' }, async () => { await eine.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' }); });
  assert.deepEqual(ps0(eine).discardPile, []);
  assert.ok(eine.fragen.includes('confirm'));
});

test('Limit: höchstens 3× pro Zug je Horse, im nächsten Zug wieder frei', async () => {
  const t = neu({ hand: ['Fireball', 'Heal', 'Slow', 'Cure', 'Wheels'], deck: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'] });
  const bleibt = [];
  for (let i = 0; i < 4; i++) {
    const n = ps0(t).hand[0];
    await t.e.actionDiscardHandCard(0, n, 0, { source: 'Test' });
    bleibt.push(ps0(t).discardPile.length);
  }
  assert.deepEqual(bleibt, [0, 0, 0, 1], 'die vierte Karte wird wirklich abgeworfen');
  assert.equal(t.horse.counters._hammerHorse.n, 3);
  t.gs.turn = 6;
  const n = ps0(t).hand[0];
  await t.e.actionDiscardHandCard(0, n, 0, { source: 'Test' });
  assert.equal(ps0(t).discardPile.length, 1, 'neuer Zug: wieder ersetzt');
  assert.equal(t.horse.counters._hammerHorse.n, 1);
});

test('Ohne Horse, mit negierter Horse oder verdeckt: kein Angebot', async () => {
  const t = neu({ pferd: false });
  await t.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  assert.deepEqual(ps0(t).discardPile, ['Heal']); assert.ok(!t.fragen.includes('confirm'));
  const n = neu(); n.horse.counters.negated = 1;
  await n.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  assert.deepEqual(ps0(n).discardPile, ['Heal'], 'negierte Horse wirkt nicht');
});

test('Nur der Kontrolleur: die Horse des Gegners ersetzt MEINEN Abwurf nicht', async () => {
  const t = neu({ pferd: false });
  t.gs.players[1].supportZones[0][0] = [CARD];
  t.e._trackCard(CARD, 1, 'support', 0, 0);
  await t.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  assert.deepEqual(ps0(t).discardPile, ['Heal']);
});

test('Bottled Flame (Abwurfkette, jeder Schritt = genau 1 Karte): Horse ersetzt jeden Abwurf, die Kette läuft weiter', async () => {
  const { runDiscardChain } = require('../cards/effects/_bottled-shared');
  const t = neu({ hand: ['Fireball', 'Heal', 'Slow'], deck: ['A1', 'A2', 'A3', 'A4', 'A5'] });
  // Gegner (Spieler 1) ist der Tranksbesitzer; die Kette beginnt bei Spieler 0 (mit Horse).
  const gegnerHand = ['Cure', 'Wheels', 'Teleport'];
  t.gs.players[1].hand = [...gegnerHand];
  for (const n of gegnerHand) t.e._trackCard(n, 1, 'hand', -1, -1);
  const fragen = []; let schritt = 0;
  t.e.promptGeneric = async (pi, d) => {
    fragen.push([pi, d.type]);
    if (d.type === 'confirm') return { confirmed: true, cancelled: false };
    if (d.type === 'forceDiscardCancellable') {
      schritt++;
      if (schritt > 3) return { cancelled: true };            // 4. Schritt: „Take it!"
      const h = t.gs.players[pi].hand;
      return { cardName: h[0], handIndex: 0 };
    }
    return { cancelled: true };
  };
  const ende = await runDiscardChain(t.e, 1, 'Bottled Flame');
  // Schritt 1: Spieler 0 (Horse) → ersetzt; Schritt 2: Spieler 1 → normal abgeworfen; Schritt 3: Spieler 0 → ersetzt; Schritt 4: Spieler 1 nimmt den Effekt.
  assert.equal(ende, 1, 'Spieler 1 hat „Take it!" gewählt');
  assert.deepEqual(ps0(t).discardPile, [], 'beide Abwürfe von Spieler 0 wurden ersetzt');
  assert.equal(ps0(t).hand.length, 3, 'je −1 +1');
  assert.equal(t.horse.counters._hammerHorse.n, 2, 'zwei Ersatz-Abwürfe');
  assert.equal(t.gs.players[1].discardPile.length, 1, 'Spieler 1 hat keine Horse: normal abgeworfen');
  assert.equal(ps0(t).mainDeck.length, 5, 'Deck: +2 Karten zurück, −2 gezogen');
  assert.equal(fragen.filter(([, ty]) => ty === 'confirm').length, 2, 'zweimal Hammer-Horse-Angebot');
});

test('Bottled Flame: Ablehnen des Angebots → normaler Abwurf', async () => {
  const { runDiscardChain } = require('../cards/effects/_bottled-shared');
  const t = neu({ hand: ['Fireball', 'Heal'] });
  t.gs.players[1].hand = ['Cure']; t.e._trackCard('Cure', 1, 'hand', -1, -1);
  t.e.promptGeneric = async (pi, d) => {
    if (d.type === 'confirm') return { confirmed: false, cancelled: true };
    if (d.type === 'forceDiscardCancellable') return pi === 0 ? { cardName: 'Fireball', handIndex: 0 } : { cancelled: true };
    return { cancelled: true };
  };
  await runDiscardChain(t.e, 1, 'Bottled Flame');
  assert.deepEqual(ps0(t).discardPile, ['Fireball']);
  assert.ok(!t.horse.counters._hammerHorse);
});

test('Hammerschlag: jede Aktivierung schickt Bildschirmwackeln mit dumpfem Schlag-Klang; kein Angebot/Ablehnen = kein Schlag', async () => {
  const t = neu();
  await t.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  const w = t.ereignisse.filter(([n]) => n === 'play_screen_shake');
  assert.equal(w.length, 1);
  assert.equal(w[0][1].intensity, 'medium');
  assert.equal(w[0][1].sfx.name, 'heavy_impact');
  assert.ok(w[0][1].sfx.rate < 0.7, 'tief/dumpf');
  const n = neu(); n.antwort.ja = false;
  await n.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  assert.ok(!n.ereignisse.some(([x]) => x === 'play_screen_shake'), 'abgelehnt: kein Schlag');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'public/sounds/heavy_impact.ogg')));
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'public/app-board.jsx'), 'utf8'), /onScreenShake = \(\{ intensity, sfx \}\)/, 'Client spielt den Begleitklang');
});

test('Potion: geht ins POTION Deck (gemischt) und die Nachziehkarte kommt aus dem Potion Deck', async () => {
  const t = neu({ hand: ['Fireball', 'Acid Vial'], deck: ['M1', 'M2'] });
  ps0(t).potionDeck = ['Bottled Flame', 'Bottled Lightning'];
  const ok = await t.e.actionDiscardHandCard(0, 'Acid Vial', 1, { source: 'Test' });
  assert.equal(ok, true);
  assert.deepEqual(ps0(t).discardPile, [], 'nicht abgeworfen');
  assert.deepEqual(ps0(t).mainDeck, ['M1', 'M2'], 'Main Deck unberührt');
  assert.equal(ps0(t).potionDeck.length, 2, 'Potion Deck: +1 Acid Vial, −1 gezogen');
  assert.equal(ps0(t).hand.length, 2);
  assert.ok(ps0(t).hand.some(n => ['Bottled Flame', 'Bottled Lightning', 'Acid Vial'].includes(n) && n !== 'Acid Vial') || ps0(t).hand.filter(n => n === 'Acid Vial').length === 1, 'eine Potion aus dem Potion Deck gezogen');
  const flug = t.ereignisse.find(([n]) => n === 'play_pile_transfer');
  assert.equal(flug[1].to, 'potionDeck', 'Flug Hand → Potion Deck');
});

test('Potion: bei leerem Potion Deck (nur die zurückgemischte Karte) kommt dieselbe Potion wieder; das Main Deck bleibt unberührt', async () => {
  const t = neu({ hand: ['Fireball', 'Acid Vial'], deck: ['M1', 'M2'] });
  ps0(t).potionDeck = [];
  await t.e.actionDiscardHandCard(0, 'Acid Vial', 1, { source: 'Test' });
  assert.deepEqual(ps0(t).mainDeck, ['M1', 'M2']);
  assert.deepEqual(ps0(t).hand.slice().sort(), ['Acid Vial', 'Fireball']);
  assert.deepEqual(ps0(t).potionDeck, []);
});

test('Nicht-Potion bleibt beim Main Deck (Regression)', async () => {
  const t = neu({ hand: ['Fireball', 'Heal'], deck: ['M1', 'M2'] });
  ps0(t).potionDeck = ['Bottled Flame'];
  await t.e.actionDiscardHandCard(0, 'Heal', 1, { source: 'Test' });
  assert.deepEqual(ps0(t).potionDeck, ['Bottled Flame'], 'Potion Deck unberührt');
  assert.equal(ps0(t).mainDeck.length, 2);
  assert.equal(t.ereignisse.find(([n]) => n === 'play_pile_transfer')[1].to, 'deck');
});
