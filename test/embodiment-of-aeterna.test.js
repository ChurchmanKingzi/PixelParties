'use strict';
// Embodiment of Aeterna (Creature, Summoning Magic Lv9, 250 HP) — immer aufgedeckt in der Hand; jede Ankunft einer Creature AUS DER ABLAGE (Beschwören UND Platzieren, beider Spieler;
// Wiederbeleben ohne Hooks nicht) senkt ihre Stufe in der Hand um 1; aktiver Effekt: Lv ≤3 aus der Ablage beider Spieler platzieren, danach darf sie sofort ihren Einmal-pro-Zug-Effekt nutzen.
// Echte Engine: Zonen-Eintritt über die Hook-Kette, echte Ablage-Wege (`summonFromDiscard` summon/place/revive, Necromancy, Monster in a Bottle).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/embodiment-of-aeterna');

const CARD = 'Embodiment of Aeterna';
const KREATUR = 'Burning Skeleton';   // Level 1, Summoning Magic
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ hand0 = [CARD], hand1 = [], ablage0 = [KREATUR], ablage1 = [] } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [...hand0], heroes: [held('I0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [...ablage0], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [...hand1], heroes: [held('G0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [[['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [...ablage1], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e.promptGeneric = async () => ({ cancelled: true });
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  return { e, gs, ereignisse };
}
const stufe = (t, pi = 0, idx = 0) => t.e.effectiveCardLevel(karte(CARD), pi, { handIdx: idx });
const senkungen = (t) => t.ereignisse.filter(([n, d]) => n === 'play_hand_card_animation' && d.animType === 'hand_level_down').length;

test('Kartendaten: Text, Kartenbild, Deutsch, Skript-Flags', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 9); assert.equal(k.hp, 250);
  assert.match(k.effect, /^This card is always revealed while it is in your hand\./);
  assert.match(k.effect, /by the number of Creatures summoned for as long as it remains in your hand/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Embodiment_of_Aeterna.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Embodiment_of_Aeterna');
  assert.match(require('../data/i18n/de-cards.json')[CARD].effect, /^Diese Karte ist immer aufgedeckt/);
  assert.ok(lies('academy/src/generated/cards.json').includes('This card is always revealed while it is in your hand.'));
  assert.ok(lies('public/academy/cards.json').includes('This card is always revealed while it is in your hand.'));
  assert.equal(S.revealOnEnterHand, true); assert.equal(S.revealAlwaysInHand, true); assert.equal(S.creatureEffect, true);
});

test('Stufensenkung: Beschwören aus MEINER Ablage senkt um 1 (Animation wie Great Vanguard Demon)', async () => {
  const t = neu();
  assert.equal(stufe(t), 9);
  const r = await t.e.summonFromDiscard(0, 0, KREATUR, 0, 0, { mode: 'summon', source: 'Test' });
  assert.ok(r?.inst, 'Beschwörung gelang');
  assert.equal(stufe(t), 8);
  assert.equal(senkungen(t), 1);
});

test('Stufensenkung: Platzieren aus der Ablage zählt (Spielgestalter: „place" ist Beschwörung)', async () => {
  const t = neu();
  const r = await t.e.summonFromDiscard(0, 0, KREATUR, 0, 0, { mode: 'place', source: 'Test', placeOpts: { countAsSummon: true, animationType: 'summon', fireHooks: true } });
  assert.ok(r?.inst, 'Platzierung gelang');
  assert.equal(stufe(t), 8, 'place aus der Ablage senkt');
});

test('Stufensenkung: Wiederbeleben ohne Hooks (revive) zählt NICHT', async () => {
  const t = neu();
  const r = await t.e.summonFromDiscard(0, 0, KREATUR, 0, 0, { mode: 'revive', source: 'Test' });
  assert.ok(r?.inst);
  assert.equal(stufe(t), 9);
  assert.equal(senkungen(t), 0);
});

test('Stufensenkung: Beschwören aus der HAND (keine Ablage) zählt nicht', async () => {
  const t = neu({ hand0: [CARD, KREATUR] });
  const inst = t.e._trackCard(KREATUR, 0, 'support', 0, 0);
  t.gs.players[0].supportZones[0][0] = [KREATUR];
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: inst, toZone: 'support', toHeroIdx: 0, cardOwner: 0, _summonedFromPile: 'hand' });
  assert.equal(stufe(t), 9);
});

test('Stufensenkung: Umsetzen (_isMove) und verdeckt gesetzte Karten zählen nicht', async () => {
  const t = neu();
  const inst = t.e._trackCard(KREATUR, 0, 'support', 0, 0);
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: inst, toZone: 'support', toHeroIdx: 0, cardOwner: 0, _isMove: true, ...t.e.ablageHookExtras() });
  assert.equal(stufe(t), 9);
});

test('Stufensenkung: JEDER Spieler zählt — beide Spieler beschwören aus ihrer Ablage, beide Aeternas in beiden Händen sinken', async () => {
  const t = neu({ hand0: [CARD], hand1: [CARD], ablage0: [KREATUR], ablage1: [KREATUR] });
  await t.e.summonFromDiscard(0, 0, KREATUR, 0, 0, { mode: 'summon', source: 'Test' });
  assert.equal(stufe(t, 0), 8); assert.equal(stufe(t, 1), 8, 'auch die Aeterna des Gegners sieht MEINE Ablage-Beschwörung');
  await t.e.summonFromDiscard(1, 1, KREATUR, 0, 0, { mode: 'summon', source: 'Test' });
  assert.equal(stufe(t, 0), 7); assert.equal(stufe(t, 1), 7);
});

test('Stufensenkung: aus der ABLAGE DES GEGNERS beschworen zählt nicht („from their discard pile")', async () => {
  const t = neu({ ablage0: [], ablage1: [KREATUR] });
  const r = await t.e.summonFromDiscard(0, 1, KREATUR, 0, 0, { mode: 'place', source: 'Test', placeOpts: { countAsSummon: true, animationType: 'summon', fireHooks: true } });
  assert.ok(r?.inst);
  assert.equal(stufe(t), 9);
});

test('Stufensenkung: mehrere Creatures nacheinander = Summe; mehrere Kopien sinken zugleich; höchstens bis Stufe 0', async () => {
  const t = neu({ hand0: [CARD, 'X', CARD], ablage0: Array(11).fill(KREATUR) });
  t.gs.players[0].heroes[1] = { name: 'I1', hp: 600, maxHp: 600, atk: 40, baseAtk: 40, statuses: {} };
  t.gs.players[0].heroes[2] = { name: 'I2', hp: 600, maxHp: 600, atk: 40, baseAtk: 40, statuses: {} };
  t.gs.players[0].abilityZones[1][0] = ['Summoning Magic', 'Summoning Magic', 'Summoning Magic'];
  t.gs.players[0].abilityZones[2][0] = ['Summoning Magic', 'Summoning Magic', 'Summoning Magic'];
  let ok = 0;
  for (let h = 0; h < 3; h++) for (let s = 0; s < 3; s++) {
    const r = await t.e.summonFromDiscard(0, 0, KREATUR, h, s, { mode: 'place', source: 'Test', placeOpts: { countAsSummon: true, animationType: 'summon', fireHooks: true } });
    if (r?.inst) ok++;
    if (ok === 3) { assert.equal(stufe(t, 0, 0), 6); assert.equal(stufe(t, 0, 2), 6, 'zweite Kopie sinkt zugleich'); }
  }
  assert.equal(ok, 9);
  assert.equal(stufe(t, 0, 0), 0, 'neun Beschwörungen: 9 → 0');
  const vor = senkungen(t);
  const x = t.e._trackCard(KREATUR, 0, 'support', 0, 0);
  await t.e.runHooks('onCardEnterZone', { _engine: t.e, enteringCard: x, toZone: 'support', toHeroIdx: 0, cardOwner: 0, ...t.e.ablageHookExtras() });
  assert.equal(stufe(t, 0, 0), 0, 'bleibt bei 0');
  assert.equal(senkungen(t), vor, 'kein weiterer Senkungs-Effekt bei Stufe 0');
  assert.ok(t.gs.players[0]._handLevelOffsetsTransient[0] >= -9, 'kein verstecktes Guthaben');
});

test('Stufensenkung: Kopie verlässt die Hand → Senkung verfällt (neue Kopie steht wieder auf Stufe 9)', async () => {
  const t = neu();
  await t.e.summonFromDiscard(0, 0, KREATUR, 0, 0, { mode: 'summon', source: 'Test' });
  assert.equal(stufe(t), 8);
  t.gs.players[0].hand = [];
  t.gs.players[0]._handLevelOffsetsTransient = {};
  t.gs.players[0].hand = [CARD];
  assert.equal(stufe(t), 9);
});

test('Crestinas Vorrat: Kopie im Vorrat sinkt über die Instanz', async () => {
  const t = neu({ hand0: [] });
  const v = t.e._trackCard(CARD, 0, 'creationZone', 0, 0);
  t.e.isCreationZoneUsable = () => true;
  t.gs.players[0].creationZone = [CARD];
  await t.e.summonFromDiscard(0, 0, KREATUR, 0, 0, { mode: 'summon', source: 'Test' });
  assert.equal(v.counters._vorratStufe, -1);
  assert.equal(t.e.effectiveCardLevel(karte(CARD), 0, {}), 8);
});

const kopf = (log) => async (_pi, d) => {
  log?.push(d.type);
  if (d.type === 'cardGallery') { const c = d.cards[0]; return { cardName: c.name, source: c.source }; }
  if (d.type === 'zonePick') return { heroIdx: d.zones[0].heroIdx, slotIdx: d.zones[0].slotIdx, owner: d.zones[0].owner };
  return { confirmed: true, cancelled: false };
};

test('Echter Weg: Monster in a Bottle (Platzieren aus der Ablage) senkt — aus der HAND gespielt nicht', async () => {
  const MIB = require('../cards/effects/monster-in-a-bottle');
  const t = neu();   // KREATUR liegt in MEINER Ablage
  t.e.promptGeneric = kopf();
  const r = await MIB.resolve(t.e, 0);
  assert.ok(!r?.cancelled, 'Monster in a Bottle lief');
  assert.equal(t.gs.players[0].supportZones[0].flat().includes(KREATUR), true, 'Kreatur steht auf dem Brett');
  assert.equal(stufe(t), 8, 'aus der Ablage platziert → −1');
  const t2 = neu({ hand0: [CARD, KREATUR], ablage0: [] });   // nur eine Handkopie
  t2.e.promptGeneric = kopf();
  await MIB.resolve(t2.e, 0);
  assert.equal(t2.gs.players[0].supportZones[0].flat().includes(KREATUR), true);
  assert.equal(stufe(t2), 9, 'aus der Hand platziert → keine Senkung');
});

test('Echter Weg: Necromancy (Beschwören aus der Ablage) senkt', async () => {
  const N = require('../cards/effects/necromancy');
  const t = neu();
  t.gs.players[0].abilityZones[0][0] = ['Necromancy', 'Necromancy', 'Necromancy'];
  t.gs.players[0].abilityZones[0][1] = ['Summoning Magic'];
  const ab = t.e._trackCard('Necromancy', 0, 'ability', 0, 0);
  t.e.promptGeneric = kopf();
  const ctx = t.e._createContext(ab);
  const r = await N.onFreeActivate(ctx, 3);
  assert.ok(r !== false, "Necromancy lief: " + JSON.stringify(t.gs.log.slice(-3)));
  assert.equal(t.gs.players[0].supportZones[0].flat().includes(KREATUR), true);
  assert.equal(stufe(t), 8);
});

/** Aeterna steht auf dem Brett (Held 0, Slot 2), eine weitere Kopie liegt auf der Hand. */
function mitAeternaAufDemBrett(opts) {
  const t = neu({ hand0: [CARD], ...opts });
  t.gs.players[0].supportZones[0][2] = [CARD];
  const inst = t.e._trackCard(CARD, 0, 'support', 0, 2);
  inst.turnPlayed = 1;
  return { ...t, inst, ctx: t.e._createContext(inst) };
}

test('Aktiver Effekt: nur aktivierbar mit Stufe-≤3-Creature in irgendeiner Ablage und freier Zone', () => {
  const leer = mitAeternaAufDemBrett({ ablage0: [], ablage1: [] });
  assert.equal(S.canActivateCreatureEffect(leer.ctx), false, 'beide Ablagen leer');
  const lv4 = (raw.cards || raw).find(c => c.cardType === 'Creature' && c.level === 4)?.name;
  const hoch4 = mitAeternaAufDemBrett({ ablage0: [lv4], ablage1: [] });
  assert.equal(S.canActivateCreatureEffect(hoch4.ctx), false, 'nur Stufe 4');
  const meine = mitAeternaAufDemBrett({ ablage0: [KREATUR], ablage1: [] });
  assert.equal(S.canActivateCreatureEffect(meine.ctx), true, 'eigene Ablage');
  const fremde = mitAeternaAufDemBrett({ ablage0: [], ablage1: [KREATUR] });
  assert.equal(S.canActivateCreatureEffect(fremde.ctx), true, 'gegnerische Ablage');
});

test('Aktiver Effekt: Creature aus der GEGNERISCHEN Ablage → in meine Zone, Stufe der Handkopie bleibt (nicht MEINE Ablage), Effekt darf sofort genutzt werden', async () => {
  const t = mitAeternaAufDemBrett({ ablage0: [], ablage1: [KREATUR] });
  const gesehen = [];
  t.e.promptGeneric = async (_pi, d) => {
    gesehen.push(d);
    if (d.type === 'cardGallery') { const c = d.cards[0]; return { cardName: c.name, source: c.source }; }
    if (d.type === 'zonePick') return { heroIdx: d.zones[0].heroIdx, slotIdx: d.zones[0].slotIdx, owner: d.zones[0].owner };
    if (d.type === 'confirm') return { confirmed: true, cancelled: false };
    return { cancelled: true };
  };
  const reakt = [];
  t.e.reactivateCreatureEffect = async (inst, pi, o) => { reakt.push({ name: inst.name, pi, o }); return true; };
  const ok = await S.onCreatureEffect(t.ctx);
  assert.equal(ok, true);
  const gal = gesehen.find(d => d.type === 'cardGallery');
  assert.equal(gal.cards[0].source, 'discard_opp'); assert.equal(gal.cards[0].labelSide, 'opp');
  assert.deepEqual(t.gs.players[1].discardPile, [], 'Karte verließ die gegnerische Ablage');
  const steht = t.e.cardInstances.find(i => i.name === KREATUR && i.zone === 'support');
  assert.ok(steht, 'Kreatur steht auf dem Brett');
  assert.equal(steht.controller ?? steht.owner, 0, 'gehört dem Wirker');
  assert.equal(stufe(t), 9, 'aus der gegnerischen Ablage: „from their discard pile" trifft nicht zu');
  assert.equal(reakt.length, 1); assert.equal(reakt[0].name, KREATUR); assert.equal(reakt[0].o.stempeln, true);
  assert.ok(t.ereignisse.some(([n, d]) => n === 'play_zone_animation' && d.type === 'aeterna_summon'), 'Beschwörungs-Animation');
});

test('Aktiver Effekt: „may" — Ablehnen nutzt den Effekt nicht; Abbrechen der Wahl verbraucht nichts', async () => {
  const t = mitAeternaAufDemBrett({ ablage0: [KREATUR], ablage1: [] });
  t.e.promptGeneric = async (_pi, d) => {
    if (d.type === 'cardGallery') return { cardName: d.cards[0].name, source: d.cards[0].source };
    if (d.type === 'zonePick') return { heroIdx: d.zones[0].heroIdx, slotIdx: d.zones[0].slotIdx, owner: d.zones[0].owner };
    return { confirmed: false, cancelled: true };
  };
  let n = 0; t.e.reactivateCreatureEffect = async () => { n++; return true; };
  assert.equal(await S.onCreatureEffect(t.ctx), true);
  assert.equal(n, 0, 'abgelehnt');
  assert.ok(t.e.cardInstances.some(i => i.name === KREATUR && i.zone === 'support'), 'Kreatur steht trotzdem');

  const t2 = mitAeternaAufDemBrett({ ablage0: [KREATUR], ablage1: [] });
  t2.e.promptGeneric = async () => ({ cancelled: true });
  assert.equal(await S.onCreatureEffect(t2.ctx), false, 'abgebrochen → Aktivierung unverbraucht');
  assert.deepEqual(t2.gs.players[0].discardPile, [KREATUR]);
});

test('Aktiver Effekt: Gigantisaur Brachion (kann nicht aus der Ablage zurück) wird nicht angeboten', () => {
  const t = mitAeternaAufDemBrett({ ablage0: ['Gigantisaur Brachion'], ablage1: [] });
  assert.equal(S.canActivateCreatureEffect(t.ctx), false);
});
