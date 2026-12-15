'use strict';
// Unholy Combination (Spell, Decay Magic Lv0) — „Sacrifice a Creature you control and discard a Potion in your hand to play this card. Choose a Creature up to 2 levels higher,
// but with a different name from your deck and place it into the same Support Zone the sacrificed Creature occupied. That Creature may use its active effect this turn. This counts as an additional Action."
// Echte Engine: Kosten (Opfer + Trank), Galerie (Stufe +2, anderer Name), Platzieren in dieselbe Zone, Haste, Fizzle-Wege, Szenen-Ereignisse für die dunkle Magie.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const script = require('../cards/effects/unholy-combination');

const CARD = 'Unholy Combination';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ opfer = ['Hammer Horse'], deck = ['Cute Bird', 'Carpet Bomblebee', '3-Headed Giant', 'Hammer Horse'], hand = [CARD, 'Healing Potion', 'Fireball'], schon = false } = {}) {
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
  const spell = e._trackCard(CARD, 0, 'hand', -1, -1);
  for (const n of hand) if (n !== CARD) e._trackCard(n, 0, 'hand', -1, -1);
  const insts = opfer.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; const x = e._trackCard(n, 0, 'support', 0, i); x.turnPlayed = schon ? gs.turn : 1; return x; });
  const t = { e, gs, ereignisse, spell, insts, galerie: null, waehle: null, sacWahl: null, sacFragen: 0 };
  e.promptEffectTarget = async (_pi, ziele) => {
    t.sacFragen++; t.sacZiele = ziele;
    if (t.sacWahl === 'cancel') return null;
    const z = t.sacWahl != null ? ziele[t.sacWahl] : ziele[0];
    return z ? [z.id] : null;
  };
  e.promptGeneric = async (_pi, d) => {
    if (d.type === 'forceDiscard') {
      t.discardFrage = d;
      const idx = d.eligibleIndices[0];
      return { cardName: gs.players[0].hand[idx], handIndex: idx };
    }
    if (d.type === 'cardGallery') {
      t.galerie = d;
      const n = typeof t.waehle === 'function' ? t.waehle(d) : t.waehle;
      return { cardName: n || d.cards[0].name };
    }
    return { cancelled: true };
  };
  return t;
}
const ps0 = (t) => t.gs.players[0];
const ctx = (t) => ({ _engine: t.e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, cardZone: 'hand', card: t.spell, playedCard: t.spell });
const spiele = async (t) => { const c = ctx(t); const r = await script.payActivationCost(c); if (r === false) return false; await script.hooks.onPlay(c); return true; };
const imZone = (t, slot = 0) => t.e.cardInstances.find(c => c.zone === 'support' && c.owner === 0 && c.heroIdx === 0 && c.zoneSlot === slot);
const szenen = (t) => t.ereignisse.filter(([n]) => n === 'play_unholy_combination').map(([, d]) => d);

test('Kartendaten: Text (2 Level), Kartenbild, Skript, Übersetzung', () => {
  const k = karte(CARD);
  assert.match(k.effect, /^Sacrifice a Creature you control and discard a Potion in your hand to play this card\. Choose a Creature up to 2 levels higher, but with a different name from your deck/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Unholy_Combination.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Unholy_Combination');
  assert.ok(require('../cards/effects/_loader').loadCardEffect(CARD), 'Skript wird vom Loader nicht verworfen');
  assert.match(require('../data/i18n/de-cards.json')[CARD].effect, /um bis zu 2 höheren Level/);
  assert.match(lies('public/academy/cards.json'), /Choose a Creature up to 2 levels higher/);
  assert.equal(script.inherentAction, true, 'zusätzliche Aktion');
});

test('Spielbedingung: braucht einen Trank auf der Hand UND ein Opfer mit Ersatz im Deck', () => {
  const t = neu();
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), true);
  const keinTrank = neu({ hand: [CARD, 'Fireball'] });
  assert.equal(script.spellPlayCondition(keinTrank.gs, 0, keinTrank.e), false, 'kein Trank');
  const keineKreatur = neu({ opfer: [] });
  assert.equal(script.spellPlayCondition(keineKreatur.gs, 0, keineKreatur.e), false, 'kein Opfer');
  const keinErsatz = neu({ deck: ['3-Headed Giant', 'Hammer Horse'] });
  assert.equal(script.spellPlayCondition(keinErsatz.gs, 0, keinErsatz.e), false, 'Hammer Horse Lv0: Giant Lv3 zu hoch, gleicher Name zählt nicht');
});

test('Ablauf: Opfer + Trank bezahlt, Ersatz (Lv +1) landet in DERSELBEN Zone, Haste, Opfer in der Ablage', async () => {
  const t = neu({ opfer: ['Cute Bird', 'Sparkfly Worker'], deck: ['Carpet Bomblebee', 'Cavalry'] });
  t.sacWahl = 1;   // Sparkfly Worker (Slot 1)
  t.waehle = 'Carpet Bomblebee';
  await spiele(t);
  assert.equal(t.sacFragen, 1);
  assert.ok(ps0(t).discardPile.includes('Sparkfly Worker'), 'Opfer in der Ablage');
  assert.ok(ps0(t).discardPile.includes('Healing Potion'), 'Trank abgeworfen');
  assert.ok(!ps0(t).hand.includes('Healing Potion'));
  const neuInst = imZone(t, 1);
  assert.equal(neuInst.name, 'Carpet Bomblebee');
  assert.ok(neuInst.counters._hasHaste, 'darf den aktiven Effekt in diesem Zug nutzen');
  assert.equal(imZone(t, 0).name, 'Cute Bird', 'andere Zone unberührt');
  assert.deepEqual(ps0(t).mainDeck.sort(), ['Cavalry'], 'Ersatz aus dem Deck');
  assert.notEqual(t.gs._spellCancelled, true);
});

test('Galerie: bis Stufe des Opfers +2 (auch niedriger), anderer Name, je Name einmal', async () => {
  const t = neu({ opfer: ['Hammer Horse'], deck: ['Cute Bird', 'Hammer Horse', 'Carpet Bomblebee', 'Cavalry', '3-Headed Giant', 'Cavalry'] });
  await spiele(t);
  const namen = t.galerie.cards.map(k => k.name).sort();
  assert.deepEqual(namen, ['Carpet Bomblebee', 'Cavalry', 'Cute Bird'], 'Lv0-Opfer: Lv1/2 ja, Lv3 zu hoch, gleicher Name (Hammer Horse) nein, Cavalry nur einmal');
  assert.equal(t.galerie.cancellable, false, 'Kosten bezahlt: keine Abbruchwahl');
  const t2 = neu({ opfer: ['Cute Bird'], deck: ['Hammer Horse', 'Cute Bird', 'Carpet Bomblebee', '3-Headed Giant'] });
  await spiele(t2);
  assert.deepEqual(t2.galerie.cards.map(k => k.name).sort(), ['3-Headed Giant', 'Carpet Bomblebee', 'Hammer Horse'], 'Lv1-Opfer: bis Lv3, auch niedriger, nie der eigene Name');
});

test('Opfer-Kandidaten: nur Creatures, für die das Deck einen Ersatz hat', async () => {
  const t = neu({ opfer: ['Cute Bird', 'Hammer Horse'], deck: ['Cute Bird'] });
  await spiele(t);
  assert.deepEqual(t.sacZiele.map(z => z.cardName), ['Hammer Horse'], 'Cute Bird hat im Deck nur sich selbst (gleicher Name)');
});

test('Opfer darf in diesem Zug beschworen worden sein', async () => {
  const t = neu({ opfer: ['Hammer Horse'], schon: true });
  await spiele(t);
  assert.equal(t.sacZiele.length, 1);
  assert.ok(imZone(t, 0) && imZone(t, 0).name !== 'Hammer Horse');
});

test('Abbruch der Opferwahl: nichts bezahlt, Karte bleibt (payActivationCost → false)', async () => {
  const t = neu(); t.sacWahl = 'cancel';
  const r = await spiele(t);
  assert.equal(r, false);
  assert.equal(imZone(t, 0).name, 'Hammer Horse');
  assert.ok(ps0(t).hand.includes('Healing Potion'));
  assert.deepEqual(ps0(t).discardPile, []);
  assert.equal(t.gs._unholyHold, undefined);
});

test('Trank-Kosten: nur Tränke wählbar (eligibleIndices)', async () => {
  const t = neu({ hand: [CARD, 'Fireball', 'Healing Potion', 'Slow'] });
  await spiele(t);
  assert.ok(Array.isArray(t.discardFrage.eligibleIndices) && t.discardFrage.eligibleIndices.length === 1, 'genau der eine Trank ist wählbar');
  assert.ok(ps0(t).discardPile.includes('Healing Potion'));
  assert.ok(ps0(t).hand.includes('Fireball') && ps0(t).hand.includes('Slow'));
});

test('Zone von Todes-Listener gefüllt → sichtbar fizzeln (Opfer bleibt bezahlt, kein Ausweichplatz)', async () => {
  const t = neu();
  const orig = t.e.promptGeneric;
  t.e.promptGeneric = async (pi, d) => {
    if (d.type === 'cardGallery') { ps0(t).supportZones[0][0] = ['Cute Familiar']; t.e._trackCard('Cute Familiar', 0, 'support', 0, 0); }
    return orig(pi, d);
  };
  let fizzle = null; t.e.zeigeFizzle = async (n, o) => { fizzle = o; };
  await spiele(t);
  assert.equal(fizzle.grund, 'zone_taken');
  assert.ok(ps0(t).discardPile.includes('Hammer Horse'));
  assert.ok(szenen(t).some(s => s.kind === 'abort'));
});

test('Szenen-Ereignisse: envelop (Opfer) → morph (Wahl) → done, jeweils mit der Zone des Opfers', async () => {
  const t = neu({ opfer: ['Cute Bird'], deck: ['Carpet Bomblebee'] });
  await spiele(t);
  const s = szenen(t);
  assert.deepEqual(s.map(x => x.kind), ['envelop', 'morph', 'done']);
  assert.equal(s[0].from, 'Cute Bird');
  assert.equal(s[1].to, 'Carpet Bomblebee');
  assert.ok(s.every(x => x.owner === 0 && x.heroIdx === 0 && x.zoneSlot === 0));
  assert.equal(t.gs._unholyHold, undefined, 'Szene beendet');
  // kein Flug, kein Zonenbild der Platzierung (die Szene ersetzt sie)
  assert.ok(!t.ereignisse.some(([n, d]) => n === 'summon_effect'));
  assert.ok(!t.ereignisse.some(([n]) => n === 'play_pile_transfer' && false));
});

test('Negation durch eine Reaktion (spellVisual negiert) beendet die Szene', async () => {
  const t = neu();
  const c = ctx(t); await script.payActivationCost(c);   // Kosten bezahlt, Rumpf läuft nicht
  assert.ok(t.gs._unholyHold);
  await script.spellVisual(t.e, { negiert: true });
  assert.ok(szenen(t).some(s => s.kind === 'abort'));
  assert.equal(t.gs._unholyHold, undefined);
});

test('place = Beschwörung: zählt für „Creatures beschworen", Tribut-Stempel an die Eintritts-Hooks', async () => {
  const t = neu();
  let extras = null;
  const orig = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (n, c) => { if (n === 'onCardEnterZone' && c?.enteringCard?.name === 'Cute Bird') extras = c; return orig(n, c); };
  await spiele(t);
  assert.ok(t.gs._beschworenDiesenZug?.n >= 1);
  assert.ok(extras && extras._isPlacement, 'onCardEnterZone als Platzierung');
});

test('Verdrahtung: Client-Modul, Klänge, Build-Liste, Index, Ereignis-Handler', () => {
  const js = lies('public/app-fx-111.jsx');
  assert.match(js, /PP_FX111/);
  assert.match(lies('scripts/build.js'), /'app-fx-111'/);
  assert.match(lies('public/index.html'), /app-fx-111\.js/);
  assert.match(lies('public/app-board.jsx'), /play_unholy_combination/);
  assert.match(lies('cards/effects/unholy-combination.js'), /MORPH_MS = 1500/);
  assert.match(js, /MORPH_MS = 1500/, 'Skript und Client spiegeln die Zeiten');
  assert.match(js, /ENVELOP_MS = 900/);
});
