'use strict';
// The Salt Dunes (Spell Area, Decay Magic Lv0): ohne Area als zusätzliche Aktion (50 Schaden an allen eigenen Zielen), Zugende 40 Schaden an allen Zielen
// (außer in diesem Zug beschworenen Kreaturen), beide Spieler dürfen für Handkarten Ziele verschonen (Zugspieler zuerst).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/the-salt-dunes.js');

const CARD = 'The Salt Dunes';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);

function neu({ hand0 = [], hand1 = [], area0 = true } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [area0 ? [CARD] : [], []], players: [
    { username: 'Ich', socketId: null, hand: [...hand0], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [...hand1], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].supportZones[0][0] = ['Cavalry']; gs.players[0].supportZones[0][1] = ['Cannon Tower'];
  gs.players[1].supportZones[0][0] = ['Loyal Rottweiler'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  const alt = e._trackCard('Cavalry', 0, 'support', 0, 0); alt.turnPlayed = 1;
  const neuC = e._trackCard('Cannon Tower', 0, 'support', 0, 1); neuC.turnPlayed = 5;   // in diesem Zug beschworen
  const feind = e._trackCard('Loyal Rottweiler', 1, 'support', 0, 0); feind.turnPlayed = 1;
  const area = e._trackCard(CARD, 0, 'area', -1, -1);
  const fragen = [];
  const antwort = { discard0: 0, discard1: 0, ziele: [] };   // wie viele Karten wer abwirft; welche Ziele (IDs) in Reihenfolge
  e.promptGeneric = async (pi, p) => {
    fragen.push([pi, p.type]);
    if (p.type === 'forceDiscardCancellable') {
      const k = pi === 0 ? 'discard0' : 'discard1';
      if (antwort[k] > 0) { antwort[k]--; const i = 0; return { cardName: e.gs.players[pi].hand[i], handIndex: i }; }
      return { cancelled: true };
    }
    if (p.type === 'cardGallery') { const id = antwort.ziele.shift(); const c = p.cards.find(x => x.source === id) || p.cards[0]; return { cardName: c.name, source: c.source }; }
    return true;
  };
  const ctxEnde = (pi = 0) => e._createContext(area, { cardZone: 'area', activePlayer: pi });
  return { e, gs, alt, neuC, feind, area, fragen, antwort, ereignisse, verzoegert, ctxEnde };
}

test('Kartendaten: Spell/Area, Lv0, Decay Magic, ohne Archetyp', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Area'); assert.equal(k.level, 0);
  assert.equal(k.spellSchool1, 'Decay Magic');
  assert.match(k.effect, /discards and chooses targets first\.$/);
});

test('inherentAction: nur ohne Area in Kontrolle', () => {
  const t = neu({ area0: false });
  assert.equal(S.inherentAction(t.gs, 0, 0, t.e), true);
  t.gs.areaZones[0] = ['Doom Clock'];
  assert.equal(S.inherentAction(t.gs, 0, 0, t.e), false);
  assert.equal(S.inherentAction(t.gs, 1, 0, t.e), true, 'der Gegner kontrolliert keine Area');
});

test('Zugende: 40 Schaden an Helden und Kreaturen beider Seiten, nicht an in diesem Zug beschworenen Kreaturen', async () => {
  const t = neu();
  const hp = (n) => t.e.creatureCurrentHp(n);
  const a0 = hp(t.alt), f0 = hp(t.feind), n0 = hp(t.neuC);
  await S.hooks.onTurnEnd(t.ctxEnde());
  assert.equal(t.gs.players[0].heroes[0].hp, 560);
  assert.equal(t.gs.players[1].heroes[0].hp, 560);
  assert.equal(hp(t.alt), a0 - 40);
  assert.equal(hp(t.feind), f0 - 40);
  assert.equal(hp(t.neuC), n0, 'frisch beschworene Kreatur bleibt verschont');
  assert.equal(t.fragen.length, 0, 'ohne Handkarten keine Abfrage');
});

test('Schonen: Zugspieler zuerst; je abgeworfener Karte ein Ziel; Geschonte nehmen keinen Schaden', async () => {
  const t = neu({ hand0: ['Fireball'], hand1: ['Fireball', 'Fireball'] });
  t.antwort.discard0 = 1; t.antwort.discard1 = 2;
  t.antwort.ziele = ['hero-0-0', 'hero-1-0', `creature-${t.feind.id}`];
  await S.hooks.onTurnEnd(t.ctxEnde(0));
  assert.equal(t.fragen[0][0], 0, 'der Zugspieler fragt zuerst');
  assert.equal(t.gs.players[0].heroes[0].hp, 600, 'geschont');
  assert.equal(t.gs.players[1].heroes[0].hp, 600, 'geschont');
  assert.equal(t.e.creatureCurrentHp(t.feind), karte('Loyal Rottweiler').hp, 'geschont');
  assert.equal(t.e.creatureCurrentHp(t.alt), karte('Cavalry').hp - 40, 'nicht geschont');
  assert.equal(t.gs.players[0].hand.length, 0); assert.equal(t.gs.players[1].hand.length, 0);
  assert.equal(t.gs.discardPile?.length ?? t.gs.players[0].discardPile.length, 1);
});

test('Schonen: derselbe Zielschutz zählt nicht doppelt — der Zweite sieht das Ziel nicht mehr', async () => {
  const t = neu({ hand0: ['Fireball'], hand1: ['Fireball'] });
  t.antwort.discard0 = 1; t.antwort.discard1 = 1;
  let zweiteListe = null;
  const orig = t.e.promptGeneric;
  let n = 0;
  t.e.promptGeneric = async (pi, p) => { if (p.type === 'cardGallery' && ++n === 2) zweiteListe = p.cards.map(c => c.source); return orig(pi, p); };
  t.antwort.ziele = ['hero-0-0', 'hero-1-0'];
  await S.hooks.onTurnEnd(t.ctxEnde(0));
  assert.ok(zweiteListe && !zweiteListe.includes('hero-0-0'));
});

test('Animation: play_salt_dunes_storm mit Trefferliste und Geschonten, Schaden nach 820 ms', async () => {
  const t = neu({ hand0: ['Fireball'] });
  t.antwort.discard0 = 1; t.antwort.ziele = ['hero-0-0'];
  await S.hooks.onTurnEnd(t.ctxEnde(0));
  const ev = t.ereignisse.filter(([n]) => n === 'play_salt_dunes_storm');
  assert.equal(ev.length, 1);
  const d = ev[0][1];
  assert.equal(d.mode, 'end');
  assert.deepEqual(d.spared, [{ owner: 0, heroIdx: 0, zoneSlot: -1 }]);
  assert.ok(d.hit.some(z => z.owner === 1 && z.heroIdx === 0 && z.zoneSlot === -1));
  assert.ok(!d.hit.some(z => z.owner === 0 && z.heroIdx === 0 && z.zoneSlot === -1), 'Geschonte stehen nicht in der Trefferliste');
  assert.equal(d.ms, 1500);
  assert.ok(t.verzoegert.includes(820));
});

test('Ausspielen ohne Area, Kosten bezahlt: 50 Schaden an ALLEN eigenen Zielen (auch frisch beschworenen), nicht am Gegner; Area liegt danach', async () => {
  const t = neu({ area0: false });
  t.gs.areaZones = [[], []];
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  const c0 = t.e.creatureCurrentHp(t.neuC);
  const ctx = t.e._createContext(inst, { cardZone: 'hand', playedCard: inst, cardOwner: 0, cardHeroIdx: 0 });
  await S.hooks.onPlay(ctx);
  assert.equal(t.gs.players[0].heroes[0].hp, 550);
  assert.equal(t.e.creatureCurrentHp(t.neuC), c0 - 50);
  assert.equal(t.gs.players[1].heroes[0].hp, 600);
  assert.ok(t.gs.areaZones[0].includes(CARD));
  assert.ok(t.ereignisse.some(([n, d]) => n === 'play_salt_dunes_storm' && d.mode === 'cost'));
});

test('Ausspielen ohne Area, Kosten abgelehnt, keine freie Aktion: Spielen wird abgebrochen', async () => {
  const t = neu({ area0: false });
  t.gs.areaZones = [[], []]; t.gs.currentPhase = 2;   // Main Phase: keine reguläre Aktion
  t.e.promptGeneric = async () => false;
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  await S.hooks.onPlay(t.e._createContext(inst, { cardZone: 'hand', playedCard: inst, cardOwner: 0, cardHeroIdx: 0 }));
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.gs.players[0].heroes[0].hp, 600);
  assert.equal(t.gs.areaZones[0].length, 0);
});

test('Ausspielen ohne Area, Kosten abgelehnt, Action Phase: normale Aktion zahlt (kein Schaden)', async () => {
  const t = neu({ area0: false });
  t.gs.areaZones = [[], []];
  t.e.promptGeneric = async () => false;
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  await S.hooks.onPlay(t.e._createContext(inst, { cardZone: 'hand', playedCard: inst, cardOwner: 0, cardHeroIdx: 0 }));
  assert.equal(t.gs._spellForcesActionConsume, true);
  assert.equal(t.gs.players[0].heroes[0].hp, 600);
  assert.ok(t.gs.areaZones[0].includes(CARD));
});

test('CPU: wirft nur ab, wenn ein eigenes Ziel sonst sterben würde', () => {
  const e = { _cpuPlayerIdx: 0, gs: { players: [{ heroes: [{ name: 'A', hp: 300 }] }] } };
  assert.equal(S.cpuResponse(e, 'generic', { title: CARD, type: 'forceDiscardCancellable', cpuBedroht: 0 }), null);
  assert.equal(S.cpuResponse(e, 'generic', { title: CARD, type: 'forceDiscardCancellable', cpuBedroht: 2 }), undefined);
  assert.deepEqual(S.cpuResponse(e, 'generic', { title: CARD, type: 'cardGallery', cards: [{ name: 'X', source: 'a' }, { name: 'Y', source: 'b', cpuBedroht: true }] }), { cardName: 'Y', source: 'b' });
  assert.equal(S.cpuResponse(e, 'generic', { title: CARD, type: 'confirm' }), true);
  e.gs.players[0].heroes[0].hp = 55;
  assert.equal(S.cpuResponse(e, 'generic', { title: CARD, type: 'confirm' }), false);
});
