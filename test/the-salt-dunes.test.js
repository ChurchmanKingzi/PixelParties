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
    if (p.type === 'handPick') {
      const k = pi === 0 ? 'discard0' : 'discard1';
      const n = Math.min(antwort[k], p.maxSelect); antwort[k] = 0;
      if (n === 0) return { cancelled: true };
      return { selectedCards: Array.from({ length: n }, (_, i) => ({ handIndex: i, cardName: e.gs.players[pi].hand[i] })) };
    }
    return true;
  };
  const picker = [];   // [pi, Zielliste, Konfiguration]
  e.promptEffectTarget = async (pi, ziele, cfg) => {
    if (cfg._waehlbarProbe) { cfg._waehlbarProbe.ids = ziele.map(z => z.id); return []; }
    fragen.push([pi, 'effectTarget']); picker.push([pi, ziele, cfg]);
    const out = [];
    while (out.length < cfg.maxTotal && antwort.ziele.length) { const id = antwort.ziele.shift(); if (ziele.some(z => z.id === id)) out.push(id); }
    return out;
  };
  const ctxEnde = (pi = 0) => e._createContext(area, { cardZone: 'area', activePlayer: pi });
  return { e, gs, alt, neuC, feind, area, fragen, picker, antwort, ereignisse, verzoegert, ctxEnde };
}

test('Kartendaten: Spell/Area, Lv0, Decay Magic, Archetyp Salt', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Area'); assert.equal(k.level, 0);
  assert.equal(k.spellSchool1, 'Decay Magic'); assert.equal(k.archetype, 'Salt');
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

test('Schonen: Zugspieler zuerst; ALLE Karten auf einmal abwerfen, dann genauso viele Ziele auf einmal wählen; Geschonte nehmen keinen Schaden', async () => {
  const t = neu({ hand0: ['Fireball'], hand1: ['Fireball', 'Fireball'] });
  t.antwort.discard0 = 1; t.antwort.discard1 = 2;
  t.antwort.ziele = ['hero-0-0', 'hero-1-0', 'equip-1-0-0'];
  await S.hooks.onTurnEnd(t.ctxEnde(0));
  assert.deepEqual(t.fragen.map(f => f.join(':')), ['0:handPick', '0:effectTarget', '1:handPick', '1:effectTarget'], 'je Spieler EINE Abwurf- und EINE Zielwahl');
  assert.equal(t.picker[0][2].maxTotal, 1); assert.equal(t.picker[1][2].maxTotal, 2);
  assert.equal(t.picker[1][2].minRequired, 2);
  assert.equal(t.gs.players[0].heroes[0].hp, 600, 'geschont');
  assert.equal(t.gs.players[1].heroes[0].hp, 600, 'geschont');
  assert.equal(t.e.creatureCurrentHp(t.feind), karte('Loyal Rottweiler').hp, 'geschont');
  assert.equal(t.e.creatureCurrentHp(t.alt), karte('Cavalry').hp - 40, 'nicht geschont');
  assert.equal(t.gs.players[0].hand.length, 0); assert.equal(t.gs.players[1].hand.length, 0);
  assert.equal(t.gs.players[0].discardPile.length, 1); assert.equal(t.gs.players[1].discardPile.length, 2);
});

test('Schonen: derselbe Zielschutz zählt nicht doppelt — der Zweite sieht das Ziel nicht mehr', async () => {
  const t = neu({ hand0: ['Fireball'], hand1: ['Fireball'] });
  t.antwort.discard0 = 1; t.antwort.discard1 = 1;
  t.antwort.ziele = ['hero-0-0', 'hero-1-0'];
  await S.hooks.onTurnEnd(t.ctxEnde(0));
  assert.ok(!t.picker[1][1].some(z => z.id === 'hero-0-0'));
});

test('Schonen: Auswahl wie Book of Doom (Ziel-Picker, keine Galerie); höchstens so viele Karten wie wählbare Ziele', async () => {
  const t = neu({ hand0: ['Fireball', 'Fireball', 'Fireball', 'Fireball', 'Fireball', 'Fireball'] });
  t.antwort.discard0 = 99; t.antwort.ziele = ['hero-0-0', 'hero-1-0', 'equip-0-0-0', 'equip-0-0-1', 'equip-1-0-0'];
  await S.hooks.onTurnEnd(t.ctxEnde(0));
  assert.ok(!t.fragen.some(f => f[1] === 'cardGallery'));
  // Kandidaten: 2 Helden + Cavalry + Rottweiler (Cannon Tower ist neu) = 4 → höchstens 4 Karten
  assert.equal(t.picker[0][2].maxTotal, 4);
  assert.equal(t.gs.players[0].hand.length, 2);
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
  t.gs._spellWasInherent = true;   // als Zusatzaktion klassifiziert (server.js), nicht über die Hauptaktion
  t.e.spielBezahlungSetzen(0, CARD, 'inhaerent');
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

test('Ausspielen: die Karte erscheint in der Area-Zone, sobald der Salzsturm angekommen ist — VOR dem Schaden', async () => {
  const t = neu({ area0: false });
  t.gs.areaZones = [[], []];
  t.gs._spellWasInherent = true;   // als Zusatzaktion klassifiziert (server.js), nicht über die Hauptaktion
  t.e.spielBezahlungSetzen(0, CARD, 'inhaerent');
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  const reihenfolge = [];
  const origPlace = t.e.placeArea.bind(t.e);
  t.e.placeArea = async (...a) => { reihenfolge.push(['area', t.gs.players[0].heroes[0].hp]); return origPlace(...a); };
  const ctx = t.e._createContext(inst, { cardZone: 'hand', playedCard: inst, cardOwner: 0, cardHeroIdx: 0 });
  await S.hooks.onPlay(ctx);
  assert.deepEqual(reihenfolge, [['area', 600]], 'beim Platzieren ist noch kein Schaden gefallen');
  assert.equal(t.gs.players[0].heroes[0].hp, 550);
  assert.equal(t.gs.areaZones[0].filter(n => n === CARD).length, 1, 'genau einmal platziert');
});

test('Ausspielen ohne Area, Kosten abgelehnt, keine freie Aktion: Spielen wird abgebrochen', async () => {
  const t = neu({ area0: false });
  t.gs.areaZones = [[], []]; t.gs.currentPhase = 2;   // Main Phase: keine reguläre Aktion
  t.e.spielBezahlungSetzen(0, CARD, 'inhaerent');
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
  t.gs._spellWasInherent = true;   // als Zusatzaktion klassifiziert (server.js), nicht über die Hauptaktion
  t.e.spielBezahlungSetzen(0, CARD, 'inhaerent');
  t.e.promptGeneric = async () => false;
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  await S.hooks.onPlay(t.e._createContext(inst, { cardZone: 'hand', playedCard: inst, cardOwner: 0, cardHeroIdx: 0 }));
  assert.equal(t.gs._spellForcesActionConsume, true);
  assert.equal(t.gs.players[0].heroes[0].hp, 600);
  assert.ok(t.gs.areaZones[0].includes(CARD));
});

// ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion der Action Phase
// zahlt die Hauptaktion („Hauptaktion zuerst") — die Frage bleibt: „Ja" = 50 Schaden und Zusatzaktion (Hauptaktion frei), „Nein" = Hauptaktion ohne Schaden.
for (const ja of [true, false]) {
  test(`Ausspielen als erste Aktion (Hauptaktion zahlt), „${ja ? 'Ja' : 'Nein'}"`, async () => {
    const t = neu({ area0: false });
    t.gs.areaZones = [[], []];
    t.e.spielBezahlungSetzen(0, CARD, 'haupt');
    const fragen = [];
    t.e.promptGeneric = async (pi, p) => { fragen.push(p); return ja ? { confirmed: true } : null; };
    const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
    await S.hooks.onPlay(t.e._createContext(inst, { cardZone: 'hand', playedCard: inst, cardOwner: 0, cardHeroIdx: 0 }));
    assert.equal(fragen.length, 1);
    assert.equal(t.gs.players[0].heroes[0].hp, ja ? 550 : 600);
    assert.equal(t.gs._spellFreeAction === true, ja, 'Zusatzaktion nur bei „Ja"');
    assert.notEqual(t.gs._spellForcesActionConsume, true);
    assert.ok(t.gs.areaZones[0].includes(CARD));
  });
}

test('Ausspielen als erste Aktion unter Duigno: keine Frage, kein Schaden', async () => {
  const t = neu({ area0: false });
  t.gs.areaZones = [[], []];
  t.e.spielBezahlungSetzen(0, CARD, 'haupt');
  t.gs.players[0]._additionalActionsLockedTurn = t.gs.turn;
  let fragen = 0;
  t.e.promptGeneric = async () => { fragen++; return { confirmed: true }; };
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  await S.hooks.onPlay(t.e._createContext(inst, { cardZone: 'hand', playedCard: inst, cardOwner: 0, cardHeroIdx: 0 }));
  assert.equal(fragen, 0);
  assert.equal(t.gs.players[0].heroes[0].hp, 600);
  assert.notEqual(t.gs._spellFreeAction, true);
});

test('CPU: wirft nur ab, wenn ein eigenes Ziel sonst sterben würde; wählt zuerst bedrohte eigene Ziele', () => {
  const e = { _cpuPlayerIdx: 0, gs: { players: [{ hand: ['A', 'B', 'C'], heroes: [{ name: 'A', hp: 300 }] }] } };
  assert.deepEqual(S.cpuResponse(e, 'generic', { title: CARD, type: 'handPick', cpuBedroht: 0, eligibleIndices: [0, 1, 2] }), { cancelled: true });
  assert.deepEqual(S.cpuResponse(e, 'generic', { title: CARD, type: 'handPick', cpuBedroht: 2, eligibleIndices: [0, 1, 2] }), { selectedCards: [{ handIndex: 2, cardName: 'C' }, { handIndex: 1, cardName: 'B' }] });
  const ziele = [{ id: 'a', _eigen: false }, { id: 'b', _eigen: true }, { id: 'c', _eigen: true, _cpuBedroht: true }];
  assert.deepEqual(S.cpuResponse(e, 'effectTarget', { validTargets: ziele, config: { title: CARD, maxTotal: 2 } }), ['c', 'b']);
  assert.equal(S.cpuResponse(e, 'generic', { title: CARD, type: 'confirm' }), true);
  e.gs.players[0].heroes[0].hp = 55;
  assert.equal(S.cpuResponse(e, 'generic', { title: CARD, type: 'confirm' }), false);
});
