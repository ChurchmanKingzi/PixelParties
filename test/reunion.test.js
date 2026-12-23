'use strict';
// Reunion (Spell, Support Magic Lv1) — „You can only play this card while you control no Creatures. Choose up to 4 Creatures with different names from your discard or Deleted pile
// whose combined levels do not exceed 1/2/3 and place them into the Support Zones of any Heroes you control, but negate their effects until the end of the turn."
// Echte Engine: Spielbedingung, Stufen-Budget (Support-Magic-Stufe des Anwenders, mind. 1), verschiedene Namen, beide Stapel, place in beliebige eigene Helden (auch KO), Negation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const reunion = require('../cards/effects/reunion');

const CARD = 'Reunion';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ sm = 1, ablage = [], geloescht = [], helden = 2, ko = [], feld = [] } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} });
  const hs = [held('I0', 600), helden > 1 ? held('I1', 600) : { name: null, hp: 0 }, { name: null, hp: 0 }];
  for (const i of ko) { hs[i].hp = 0; }
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [CARD], heroes: hs,
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [...ablage], deletedPile: [...geloescht], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: [held('G0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  for (let i = 0; i < sm; i++) gs.players[0].abilityZones[0][0].push('Support Magic');
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.effectSourceGlow = async () => {};
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  if (helden > 1) e._trackCard('I1', 0, 'hero', 1);
  e._trackCard(CARD, 0, 'hand', -1, -1);
  feld.forEach(([n, h, s]) => { gs.players[0].supportZones[h][s] = [n]; e._trackCard(n, 0, 'support', h, s); });
  const t = { e, gs, ereignisse, galerie: null, wahl: null, zonen: [], zonenFragen: [], zonenWahl: [] };
  e.promptGeneric = async (_pi, d) => {
    if (d.type === 'cardGalleryMulti') {
      t.galerie = d;
      const namen = typeof t.wahl === 'function' ? t.wahl(d) : t.wahl;
      if (!namen) return { cancelled: true };
      return { cancelled: false, selectedCards: namen, selectedIndices: namen.map(n => d.cards.findIndex(k => k.name === n)) };
    }
    return { cancelled: true };
  };
  return t;
}
const ps0 = (t) => t.gs.players[0];
function ctx(t, extra = {}) {
  return {
    _engine: t.e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, cardZone: 'hand', card: { id: 1 }, playedCard: { id: 1 },
    promptZonePick: async (zonen, cfg) => {
      t.zonenFragen.push({ zonen, cfg });
      const w = t.zonenWahl.shift();
      if (w === 'cancel') return { cancelled: true };
      const z = w ? zonen.find(x => x.heroIdx === w[0] && x.slotIdx === w[1]) : zonen[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : { cancelled: true };
    },
    ...extra,
  };
}
const spiele = async (t) => { await reunion.hooks.onPlay(ctx(t)); };
const aufFeld = (t) => t.e.cardInstances.filter(c => c.zone === 'support' && c.owner === 0);
const stapel = (t) => t.gs.players[0];

test('Kartendaten: Text, Kartenbild, Skript, Übersetzung', () => {
  const k = karte(CARD);
  assert.match(k.effect, /discard or Deleted pile whose combined levels do not exceed 1\/2\/3/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Reunion.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Reunion');
  assert.ok(require('../cards/effects/_loader').loadCardEffect(CARD), 'Skript wird vom Loader nicht verworfen');
  assert.match(require('../data/i18n/de-cards.json')[CARD]?.effect || JSON.stringify(require('../data/i18n/de-cards.json')[CARD]), /gelöscht/);
});

test('Spielbedingung: nur ohne eigene Creature (verdeckte Karten und Gegner-Creatures zählen nicht)', () => {
  const t = neu({ ablage: ['Hammer Horse'] });
  assert.equal(reunion.spellPlayCondition(t.gs, 0, t.e), true);
  const leer = neu();
  assert.equal(reunion.spellPlayCondition(leer.gs, 0, leer.e), false, 'nichts zum Beschwören da');
  const t2 = neu({ feld: [['Cute Bird', 0, 0]] });
  assert.equal(reunion.spellPlayCondition(t2.gs, 0, t2.e), false);
  const t3 = neu({ ablage: ['Hammer Horse'], feld: [['Cute Bird', 0, 0]] });
  t3.e.cardInstances.find(c => c.name === 'Cute Bird').faceDown = true;
  assert.equal(reunion.spellPlayCondition(t3.gs, 0, t3.e), true, 'verdeckt = keine Creature');
  const t4 = neu({ ablage: ['Hammer Horse'] });
  t4.gs.players[1].supportZones[0][0] = ['Cute Bird']; t4.e._trackCard('Cute Bird', 1, 'support', 0, 0);
  assert.equal(reunion.spellPlayCondition(t4.gs, 0, t4.e), true, 'Gegner-Creature egal');
});

test('onPlay: kontrolliert inzwischen eine Creature → Fehlschlag (Karte bleibt)', async () => {
  const t = neu({ ablage: ['Hammer Horse'], feld: [['Cute Bird', 0, 0]] });
  t.wahl = ['Hammer Horse'];
  await spiele(t);
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.galerie, null);
});

test('Budget 1 (Support Magic Lv1): ein Lv-1-Creature oder VIER verschiedene Lv-0-Creatures', async () => {
  const t = neu({ sm: 1, ablage: ['Hammer Horse', 'Sacred Cattle', 'Cheering Rabbit', 'Inconspicuous Lawn Gnome', 'Cute Bird', 'Sparkfly Worker'] });
  t.wahl = ['Hammer Horse', 'Sacred Cattle', 'Cheering Rabbit', 'Inconspicuous Lawn Gnome'];
  await spiele(t);
  assert.equal(t.galerie.maxBudget, 1);
  assert.notEqual(t.gs._spellCancelled, true);
  assert.deepEqual(aufFeld(t).map(c => c.name).sort(), ['Cheering Rabbit', 'Hammer Horse', 'Inconspicuous Lawn Gnome', 'Sacred Cattle']);
  assert.deepEqual(stapel(t).discardPile.sort(), ['Cute Bird', 'Sparkfly Worker']);
});

test('Budget je Support-Magic-Stufe: Lv0 → 1, Lv2 → 2, Lv3+ → 3 (gedeckelt)', async () => {
  for (const [sm, cap] of [[0, 1], [1, 1], [2, 2], [3, 3], [4, 3]]) {
    const t = neu({ sm, ablage: ['Cute Bird'] });
    t.wahl = null; await spiele(t);
    assert.equal(t.galerie.maxBudget, cap, `sm ${sm}`);
  }
});

test('Galerie: nur Creatures bis zum Budget, je Name einmal, Ablage UND Deleted mit Herkunft', async () => {
  const t = neu({ sm: 2, ablage: ['Cute Bird', 'Cute Bird', 'Fireball', 'Cavalry', 'Hammer Horse'], geloescht: ['Sparkfly Worker', 'Hammer Horse'] });
  t.wahl = null; await spiele(t);
  const namen = t.galerie.cards.map(k => k.name);
  assert.equal(new Set(namen).size, namen.length, 'je Name einmal');
  assert.ok(namen.includes('Cute Bird') && namen.includes('Hammer Horse') && namen.includes('Sparkfly Worker'));
  assert.ok(!namen.includes('Fireball'), 'Spells nicht');
  const hh = t.galerie.cards.find(k => k.name === 'Hammer Horse');
  assert.equal(hh.source, 'discard', 'gleiche Stufe → Ablage zuerst');
  assert.equal(t.galerie.cards.find(k => k.name === 'Sparkfly Worker').source, 'deleted');
  assert.equal(t.gs._spellCancelled, true, 'Abbruch der Wahl → Zauber abgebrochen');
});

test('Budget wird durchgesetzt: Summe der Stufen > Budget → Fehlschlag, nichts gelegt', async () => {
  const t = neu({ sm: 1, ablage: ['Cute Bird', 'Sparkfly Worker'] });
  t.wahl = ['Cute Bird', 'Sparkfly Worker'];
  await spiele(t);
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(aufFeld(t).length, 0);
  assert.deepEqual(stapel(t).discardPile, ['Cute Bird', 'Sparkfly Worker']);
});

test('Support Magic 2: zwei Lv-1-Creatures verschiedener Namen, eine aus Deleted — Stapel verlieren genau diese Karten', async () => {
  const t = neu({ sm: 2, ablage: ['Cute Bird'], geloescht: ['Sparkfly Worker'] });
  t.wahl = ['Cute Bird', 'Sparkfly Worker'];
  await spiele(t);
  assert.notEqual(t.gs._spellCancelled, true);
  assert.deepEqual(aufFeld(t).map(c => c.name).sort(), ['Cute Bird', 'Sparkfly Worker']);
  assert.deepEqual(stapel(t).discardPile, []);
  assert.deepEqual(stapel(t).deletedPile, []);
});

test('„place": Negation bis Zugende (negated + Buff mit Frist), eigene Effekte laufen nicht', async () => {
  const t = neu({ sm: 1, ablage: ['Hammer Horse'] });
  t.wahl = ['Hammer Horse'];
  await spiele(t);
  const inst = aufFeld(t)[0];
  assert.ok(inst.counters.negated, 'negiert');
  assert.ok(inst.counters.negated_placement);
  const buff = (inst.counters.buffs || {}).reunion_negated;
  assert.ok(buff, 'Frist-Buff vorhanden');
  assert.equal(buff.expiresAtTurn, t.gs.turn + 1);
  assert.equal(buff.expiresForPlayer, 1, 'fällt zu Beginn des nächsten Zuges des Gegners');
  assert.deepEqual(buff.clearCountersOnExpire, ['negated', 'negated_placement']);
});

test('place geht auch in KO-/tote Helden und in Helden, die nicht der Anwender sind', async () => {
  const t = neu({ sm: 1, helden: 2, ko: [1], ablage: ['Hammer Horse'] });
  t.wahl = ['Hammer Horse']; t.zonenWahl = [[1, 0]];
  await spiele(t);
  const inst = aufFeld(t)[0];
  assert.equal(inst.heroIdx, 1, 'beim KO-Helden gelandet');
  assert.ok(t.zonenFragen[0].zonen.some(z => z.heroIdx === 1), 'KO-Held bietet freie Zonen an');
  assert.ok(t.zonenFragen[0].zonen.some(z => z.heroIdx === 0));
});

test('Zonenwahl abbrechen → ganzer Zauber abgebrochen, nichts gelegt, Stapel unberührt', async () => {
  const t = neu({ sm: 1, ablage: ['Hammer Horse', 'Sacred Cattle'] });
  t.wahl = ['Hammer Horse', 'Sacred Cattle']; t.zonenWahl = ['cancel'];
  await spiele(t);
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(aufFeld(t).length, 0);
  assert.deepEqual(stapel(t).discardPile, ['Hammer Horse', 'Sacred Cattle']);
});

test('place = Beschwörung: zählt für „Creatures beschworen", Animationen werden gesendet (Ankunft je Creature, Familie ab 2)', async () => {
  const t = neu({ sm: 1, ablage: ['Hammer Horse', 'Sacred Cattle', 'Cheering Rabbit'] });
  t.wahl = ['Hammer Horse', 'Sacred Cattle', 'Cheering Rabbit'];
  await spiele(t);
  assert.equal(t.gs._beschworenDiesenZug.n, 3, 'drei Platzierungen = drei Beschwörungen');
  const typen = t.ereignisse.filter(([n]) => n === 'play_zone_animation').map(([, d]) => d.type);
  assert.equal(typen.filter(x => x === 'reunion_arrival').length, 3, 'je Creature ein Willkommen');
  assert.equal(typen.filter(x => x === 'reunion_family').length, 3, 'Schlussszene auf allen drei Zonen');
  assert.ok(t.ereignisse.findIndex(([, d]) => d?.type === 'reunion_family') > t.ereignisse.findLastIndex(([, d]) => d?.type === 'reunion_arrival') - 1);
});

test('Eine einzelne Creature: nur ihr eigenes Willkommen, keine Familienszene', async () => {
  const t = neu({ sm: 1, ablage: ['Hammer Horse'] });
  t.wahl = ['Hammer Horse'];
  await spiele(t);
  const typen = t.ereignisse.filter(([n]) => n === 'play_zone_animation').map(([, d]) => d.type);
  assert.ok(!typen.includes('reunion_family'));
});

test('Keine Kandidaten → Fehlschlag ohne Frage', async () => {
  const t = neu({ sm: 1, ablage: ['Fireball'] });
  await spiele(t);
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.galerie, null);
});

test('Verdrahtung: Animationsmodul, Klänge, Build-Liste, Index, Zugfristen-Wächter, Herkunftsabzeichen', () => {
  const js = lies('public/app-fx-110.jsx');
  assert.match(js, /ppFxUeberschreiben\('reunion_arrival'/);
  assert.match(js, /ppFxUeberschreiben\('reunion_family'/);
  assert.match(lies('public/app-shared.jsx'), /reunion_arrival: \[/);
  assert.match(lies('public/app-shared.jsx'), /reunion_family: \[/);
  assert.match(lies('scripts/build.js'), /'app-fx-110'/);
  assert.match(lies('public/index.html'), /app-fx-110\.js/);
  assert.match(lies('scripts/checks/check-zugfristen.js'), /'reunion'/);
  assert.match(lies('public/app-board.jsx'), /'DELETED'/);
});
