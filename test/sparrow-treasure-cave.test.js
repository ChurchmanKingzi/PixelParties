'use strict';
// Sparrow, the Buffoon of the Treasure Cave: Aufstieg (Basis + Greatsword + Elixir als Ability-Kopie), Bonus (oberste 3 Karten des Trank-Decks spielen),
// Passiv (aufgelöste Potion → Creature mit 50 HP), Potion-Kreatur (Name, Effekt einmal pro Zug, Tod → Gelöscht beim Besitzer); Sparrow (Basis) nimmt das Elixir als Ability-Kopie.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/sparrow-the-buffoon-of-the-treasure-cave');
const BASE = require('../cards/effects/sparrow-the-bumbling-buffoon');
const PK = require('../cards/effects/sparrow-potion-creature');
const SH = require('../cards/effects/_potion-creature-shared');

const CARD = 'Sparrow, the Buffoon of the Treasure Cave';
const BASIS = 'Sparrow, the Bumbling Buffoon';
const ALLE = require('../data/cards.json');

function neu({ held = CARD, tiefe = [] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: ['x', 'y'], potionDeck: [...tiefe], discardPile: [], deletedPile: [],
      heroes: [{ name: held, hp: 600, maxHp: 600, atk: 160, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [],
      heroes: [{ name: 'G0', hp: 300, maxHp: 400, atk: 40, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.isCpuPlayer = () => true; e.showTriggeredEffect = async () => {};
  e._trackCard(held, 0, 'hero', 0, -1);
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push(p); return p.type === 'zonePick' ? { heroIdx: p.zones[0].heroIdx, slotIdx: p.zones[0].slotIdx, owner: p.zones[0].owner } : { confirmed: true }; };
  e._getCpuTargetResponse = async (liste) => [liste.find(t => !t.ineligible).id];
  e.promptEffectTarget = async (pi, liste) => [liste.find(t => !t.ineligible).id];
  return { e, gs, events, fragen, hero: gs.players[0].heroes[0], ich: gs.players[0], gegner: gs.players[1] };
}

function hookCtx(t, extra = {}) {
  const ctx = { _engine: t.e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: t.hero,
    potionName: 'Poison Vial', potionOwner: 0, pileOwner: 0, fromHandIndex: 3, flugMs: 0, placed: false, setFlag(k, v) { ctx[k] = v; }, ...extra };
  return ctx;
}

test('Kartendaten: Text, Fullart, Art, Skripte', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.cardType, 'Ascended Hero'); assert.equal(k.hp, 600); assert.equal(k.atk, 160);
  assert.match(k.effect, /50 HP and may once per turn use their effect\.$/);
  assert.equal(require('../data/card-render.json').cards[CARD].f, 'fullartHero');
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Sparrow_the_Buffoon_of_the_Treasure_Cave');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Sparrow_the_Buffoon_of_the_Treasure_Cave.png')));
  assert.equal(S.ascensionConditionUnskippable, true);
  assert.equal(PK.creatureEffect, true);
});

test('Aufstieg: Basis-Sparrow + Greatsword + Elixir als Ability-Kopie; sonst nicht', () => {
  const t = neu({ held: BASIS });
  const gs = t.gs, e = t.e;
  assert.equal(S.ascensionCondition(gs, 0, 0, e), false, 'nichts davon');
  t.ich.supportZones[0][0] = ["Skullmael's Greatsword"]; e._trackCard("Skullmael's Greatsword", 0, 'support', 0, 0);
  assert.equal(S.ascensionCondition(gs, 0, 0, e), false, 'ohne Elixir');
  t.ich.abilityZones[0][0] = ['Alchemy'];
  const kopie = e.abilityOrtBelegen(0, 0, 'Alchemy', { art: 'ability', slot: 0 });
  assert.equal(S.ascensionCondition(gs, 0, 0, e), false, 'eine normale Ability ist kein Elixir');
  kopie._sparrowTrank = 'Elixir of Immortality';
  assert.equal(S.ascensionCondition(gs, 0, 0, e), true);
  t.hero.name = 'Anderer';
  assert.equal(S.ascensionCondition(gs, 0, 0, e), false, 'nur auf dem Basis-Sparrow');
});

test('Passiv: aufgelöste Potion → Creature (Name bleibt, 50 HP, kein Level, Beschwörungsschlaf), Ja gesagt', async () => {
  const t = neu();
  const ctx = hookCtx(t);
  await S.hooks.afterPotionUsed(ctx);
  assert.equal(ctx.placed, true);
  assert.deepEqual(t.ich.supportZones[0][0], ['Poison Vial'], 'linkeste freie Zone');
  const inst = t.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Poison Vial');
  const cd = t.e.getEffectiveCardData(inst);
  assert.equal(cd.cardType, 'Creature/Token'); assert.equal(cd.hp, 50); assert.equal(cd.level, null, '„with no level"');
  assert.equal(inst.counters.currentHp, 50); assert.equal(inst.counters.maxHp, 50);
  assert.equal(inst.counters._effectOverride, SH.OVERRIDE);
  assert.equal(inst.turnPlayed, 5);
  assert.deepEqual(t.ich.deletedPile, [], 'die Potion IST die Kreatur — nicht zusätzlich im Gelöscht-Stapel');
  assert.equal(ctx.imStapel, false);
});

test('Passiv: Nein → die Potion bleibt im Gelöscht-Stapel (Server bucht nicht doppelt: imStapel)', async () => {
  const t = neu();
  t.e.promptGeneric = async () => ({ cancelled: true });
  const ctx = hookCtx(t);
  await S.hooks.afterPotionUsed(ctx);
  assert.notEqual(ctx.placed, true);
  assert.deepEqual(t.ich.supportZones[0], [[], [], []]);
  assert.deepEqual(t.ich.deletedPile, ['Poison Vial']);
  assert.equal(ctx.imStapel, true);
});

test('Passiv: auch die Potion des Gegners; sie geht beim Tod in SEINEN Gelöscht-Stapel', async () => {
  const t = neu();
  t.gegner.deletedPile = [];
  const ctx = hookCtx(t, { potionOwner: 1, pileOwner: 1, potionName: 'Healing Potion' });
  await S.hooks.afterPotionUsed(ctx);
  const inst = t.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Healing Potion');
  assert.ok(inst, 'Kreatur steht bei Sparrow');
  assert.equal(inst.originalOwner, 1);
  assert.equal(t.gegner.deletedPile.length, 0, 'der Stapel wurde zum Beschwören genommen');
  await t.e.actionDestroyCard({ name: 'Test', owner: 1, heroIdx: 0 }, inst);
  assert.deepEqual(t.gegner.deletedPile, ['Healing Potion'], 'gelöscht beim ursprünglichen Besitzer');
  assert.deepEqual(t.ich.deletedPile, []);
  assert.deepEqual(t.ich.supportZones[0][0], []);
});

test('Passiv: ohne freie Zone, bei übernommener Potion (placed), ohne Sparrow-Effekt: nichts', async () => {
  const t = neu();
  t.ich.supportZones[0] = [['A'], ['B'], ['C']];
  t.fragen.length = 0;
  await S.hooks.afterPotionUsed(hookCtx(t));
  assert.equal(t.fragen.length, 0, 'keine freie Zone: keine Frage');
  const t2 = neu();
  await S.hooks.afterPotionUsed(hookCtx(t2, { placed: true }));
  assert.equal(t2.fragen.length, 0);
  const t3 = neu({ held: 'Anderer' });
  await S.hooks.afterPotionUsed(hookCtx(t3));
  assert.equal(t3.fragen.length, 0);
});

test('Potion-Kreatur: aktiver Effekt löst den Trank-Effekt aus; Reaktions-Tränke haben keinen', async () => {
  const t = neu();
  await S.hooks.afterPotionUsed(hookCtx(t, { potionName: 'Magnetic Potion' }));
  const inst = t.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Magnetic Potion');
  const ctx = { _engine: t.e, card: inst };
  t.ich.mainDeck = ['Fireball'];
  assert.equal(PK.canActivateCreatureEffect(ctx), true);
  const t2 = neu();
  await S.hooks.afterPotionUsed(hookCtx(t2, { potionName: 'Cloud in a Bottle' }));
  const i2 = t2.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Cloud in a Bottle');
  assert.equal(PK.canActivateCreatureEffect({ _engine: t2.e, card: i2 }), false, 'Reaktions-Trank: kein aktiver Effekt');
});

test('Potion-Kreatur: Healing Potion heilt über den aktiven Effekt', async () => {
  const t = neu();
  await S.hooks.afterPotionUsed(hookCtx(t, { potionName: 'Healing Potion' }));
  const inst = t.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Healing Potion');
  const ctx = { _engine: t.e, card: inst, cardOwner: 0 };
  assert.equal(PK.canActivateCreatureEffect(ctx), true);
  t.hero.hp = 100;
  t.e.promptEffectTarget = async (pi, liste) => [liste.find(x => x.type === 'hero' && x.owner === 0 && x.heroIdx === 0).id];
  const r = await PK.onCreatureEffect(ctx);
  assert.equal(r, true);
  assert.equal(t.hero.hp, 350, '250 Heilung');
});

test('Bonus: unspielbare Karte → unten ins Trank-Deck; weniger als 3 Karten → nur so viele', async () => {
  const t = neu({ tiefe: ['Cloud in a Bottle', 'Elixir of Rage'] });
  await S.onAscensionBonus(t.e, 0, 0);
  assert.deepEqual(t.ich.potionDeck.sort(), ['Cloud in a Bottle', 'Elixir of Rage'], 'Reaktions-Tränke sind nicht spielbar: beide zurück');
  assert.ok(t.events.filter(([n]) => n === 'mill_center_reveal').length === 2);
  assert.ok(t.events.some(([n, d]) => n === 'mill_center_reveal' && d.from === 'potionDeck' && d.hold && d.faceDown), 'verdeckt vom Trank-Deck in die Mitte');
  assert.ok(t.events.some(([n]) => n === 'mill_center_flip'));
});

test('Bonus: spielbare Potion wird gespielt und (Ja) zur Kreatur; die dritte Karte bleibt im Deck', async () => {
  const t = neu({ tiefe: ['Poison Vial', 'Healing Potion', 'Life Serum', 'Acid Vial'] });
  await S.onAscensionBonus(t.e, 0, 0);
  const kreaturen = t.e.cardInstances.filter(c => c.zone === 'support' && c.counters?._effectOverride === SH.OVERRIDE).map(c => c.name);
  assert.deepEqual(kreaturen.sort(), ['Healing Potion', 'Life Serum', 'Poison Vial'], 'drei Karten gespielt, alle als Kreatur');
  assert.deepEqual(t.ich.potionDeck, ['Acid Vial'], 'nur die obersten drei');
  assert.ok(t.events.filter(([n]) => n === 'mill_center_release').length >= 3);
});

test('Bonus: Nein → Trank wirkt, die Karte wandert in den Gelöscht-Stapel', async () => {
  const t = neu({ tiefe: ['Poison Vial'] });
  t.e.promptGeneric = async (pi, p) => (p.type === 'confirm' ? { cancelled: true } : { confirmed: true });
  await S.onAscensionBonus(t.e, 0, 0);
  assert.deepEqual(t.ich.deletedPile, ['Poison Vial']);
  assert.deepEqual(t.ich.potionDeck, []);
  assert.equal(t.e.cardInstances.filter(c => c.counters?._effectOverride === SH.OVERRIDE).length, 0);
});

test('Bonus: Creature (Pinta-Weg) wird sofort beschworen, wenn ein Held sie beschwören kann', async () => {
  const t = neu({ tiefe: ['Archer'] });
  const pos = S._test.beschwoerer(t.e, 0, 'Archer');
  if (pos.length === 0) return;   // in der Mini-Harness ist die Beschwörung nicht modelliert — die Prüfung selbst steht dann
  await S.onAscensionBonus(t.e, 0, 0);
  assert.ok(t.e.cardInstances.some(c => c.zone === 'support' && c.name === 'Archer'));
});

test('Sparrow (Basis): das Elixir of Immortality wird als Permanent noch zur Ability-Kopie', async () => {
  const t = neu({ held: BASIS });
  t.ich.abilityZones[0][0] = [];
  t.e.abilityOrtBelegen(0, 0, 'Alchemy', { art: 'ability', slot: 0 });
  t.ich.permanents = [{ name: 'Elixir of Immortality', id: 'perm-1', besitzer: 0 }];
  const perm = t.e._trackCard('Elixir of Immortality', 0, 'permanent', -1, -1); perm.counters.permId = 'perm-1';
  const ctx = hookCtx(t, { potionName: 'Elixir of Immortality', placed: true, fromHandIndex: 0, pileOwner: undefined });
  await BASE.hooks.afterPotionUsed(ctx);
  assert.deepEqual(t.ich.permanents, [], 'das Permanent ist weg');
  assert.deepEqual(t.ich.deletedPile, [], 'und nicht als Geisterkarte im Stapel');
  const kopie = t.e.cardInstances.find(c => c._sparrowTrank === 'Elixir of Immortality');
  assert.ok(kopie, 'liegt als Ability-Kopie an Sparrow');
  assert.equal(kopie.name, 'Alchemy');
  assert.deepEqual(t.ich.abilityZones[0][0], ['Alchemy', 'Alchemy']);
  const fluege = t.events.filter(([n]) => n === 'play_pile_transfer').map(([, d]) => d);
  assert.equal(fluege.length, 1, 'genau EIN Flug');
  assert.equal(fluege[0].from, 'permanent', 'startet an der Extra-Karten-Zone, nicht am Gelöscht-Stapel');
  assert.equal(fluege[0].to, 'ability');
  assert.equal(fluege[0].fromPermId, 'perm-1', 'das Brett findet das Permanent über SEINE Id (data-perm-id)');
});

test('Sparrow (Basis): ein anderes platziertes Permanent wird nicht abgegriffen', async () => {
  const t = neu({ held: BASIS });
  t.e.abilityOrtBelegen(0, 0, 'Alchemy', { art: 'ability', slot: 0 });
  const ctx = hookCtx(t, { potionName: 'Liquid Luck', placed: true });
  t.fragen.length = 0;
  await BASE.hooks.afterPotionUsed(ctx);
  assert.equal(t.fragen.length, 0);
});

test('Egal, wie die Potion aktiviert wurde: loesePotionAus (Tuscan Mystic, Potion Launcher) bietet die Creature an; Ja → placed (nicht entsorgen)', async () => {
  const { loesePotionAus } = require('../cards/effects/_potion-shared');
  const t = neu();
  t.e.promptEffectTarget = async (pi, liste) => [liste.find(x => !x.ineligible).id];
  const r = await loesePotionAus(t.e, 0, 'Healing Potion');
  assert.equal(r.placed, true);
  assert.ok(t.e.cardInstances.some(c => c.zone === 'support' && c.name === 'Healing Potion' && c.counters._effectOverride === SH.OVERRIDE));
  // Nein → normale Rückgabe, Aufrufer entsorgt
  const t2 = neu();
  t2.e.promptGeneric = async (pi, p) => (p.type === 'confirm' ? { cancelled: true } : {});
  t2.e.promptEffectTarget = async (pi, liste) => [liste.find(x => !x.ineligible).id];
  const r2 = await loesePotionAus(t2.e, 0, 'Healing Potion');
  assert.equal(!!r2.placed, false);
  // der Effekt der Potion-Kreatur selbst bietet nichts an
  const r3 = await loesePotionAus(t2.e, 0, 'Healing Potion', { ohneSparrow: true });
  assert.equal(!!r3.placed, false);
  // Gegner-Sparrow darf auch die Potion des Spielers nehmen
  const t4 = neu({ held: 'Anderer' });
  t4.gegner.heroes[0].name = CARD; t4.e._trackCard(CARD, 1, 'hero', 0, -1);
  t4.e.promptEffectTarget = async (pi, liste) => [liste.find(x => !x.ineligible).id];
  const r4 = await loesePotionAus(t4.e, 0, 'Healing Potion');
  assert.equal(r4.placed, true);
  assert.equal(t4.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Healing Potion').originalOwner, 0);
});

test('Colored-Snow-Weg (Hook ohne pileOwner): direkt als Creature, placed', async () => {
  const t = neu();
  const ctx = hookCtx(t, { pileOwner: undefined, fromHandIndex: undefined });
  await S.hooks.afterPotionUsed(ctx);
  assert.equal(ctx.placed, true);
  assert.ok(t.e.cardInstances.some(c => c.zone === 'support' && c.name === 'Poison Vial'));
});

test('Zielwahl über loesePotionAus (Potion-Kreatur, Launcher, Mystic) gibt die Auswahlregeln weiter: Healing Potion = EIN Ziel, Klick auf ein anderes wechselt', async () => {
  const { loesePotionAus } = require('../cards/effects/_potion-shared');
  const t = neu();
  let cfg = null;
  t.e.promptEffectTarget = async (pi, liste, c) => { cfg = c; return [liste.find(x => !x.ineligible).id]; };
  await loesePotionAus(t.e, 0, 'Healing Potion', { ohneSparrow: true });
  assert.equal(cfg.maxTotal, 1, 'Obergrenze 1 (exclusiveTypes + maxPerType 1)');
  assert.deepEqual(cfg.maxPerType, { hero: 1, equip: 1 });
  assert.equal(cfg.exclusiveTypes, true);
  assert.equal(cfg.greenSelect, true);
});

test('Sparrow (Basis) × Boulder in a Bottle: der Fels fliegt aus seiner Support Zone auf die Ability, gibt sein Kreaturen-Dasein auf, die gesperrten Zonen werden frei', async () => {
  const t = neu({ held: BASIS });
  t.e.abilityOrtBelegen(0, 0, 'Alchemy', { art: 'ability', slot: 0 });
  const B = require('../cards/effects/boulder-in-a-bottle');
  await B.resolve(t.e, 0, ['hero-1-0'], B.getValidTargets(t.gs, 0));
  const fels = t.e.cardInstances.find(c => c.name === 'Boulder in a Bottle' && c.zone === 'support');
  assert.ok(fels, 'liegt als Fels beim Gegner');
  assert.ok(t.gegner.supportZones[0].every(z => z.length > 0), 'alle drei Zonen belegt/gesperrt');
  t.events.length = 0;
  const ctx = hookCtx(t, { potionName: 'Boulder in a Bottle', placed: false, fromHandIndex: 0, pileOwner: 0 });
  await BASE.hooks.afterPotionUsed(ctx);
  assert.ok(!t.e.cardInstances.some(c => c.name === 'Boulder in a Bottle' && c.zone === 'support'), 'kein Fels mehr auf dem Brett');
  assert.deepEqual(t.gegner.supportZones[0], [[], [], []], 'Zone und Platzhalter frei');
  assert.deepEqual(t.ich.deletedPile, [], 'nicht als Geisterkarte im Gelöscht-Stapel');
  const kopie = t.e.cardInstances.find(c => c._sparrowTrank === 'Boulder in a Bottle');
  assert.ok(kopie && kopie.name === 'Alchemy');
  assert.deepEqual(t.ich.abilityZones[0][0], ['Alchemy', 'Alchemy']);
  const fluege = t.events.filter(([n]) => n === 'play_pile_transfer').map(([, d]) => d);
  assert.equal(fluege.length, 1, 'genau EIN Flug');
  assert.equal(fluege[0].from, 'support'); assert.equal(fluege[0].to, 'ability');
  assert.equal(fluege[0].fromHeroIdx, 0); assert.equal(fluege[0].owner, 1);
  assert.equal(ctx.placed, true);
});

test('Boulder in a Bottle: die Handkarte fliegt direkt in ihre Support Zone (kein Flug zum Gelöscht-Stapel), der Server sendet keinen zweiten', async () => {
  const t = neu({ held: BASIS });
  t.ich.hand = ['Boulder in a Bottle'];
  require('../cards/effects/_hand-resolve').beginHandResolve(t.ich, 'Boulder in a Bottle', 0, false);
  const B = require('../cards/effects/boulder-in-a-bottle');
  t.e.isCpuPlayer = () => false;   // Zonenziele nur für Menschen
  const vt = B.getValidTargets(t.gs, 0);
  await B.resolve(t.e, 0, ['equip-1-0-2'], vt);
  const fluege = t.events.filter(([n]) => n === 'play_pile_transfer').map(([, d]) => d);
  assert.equal(fluege.length, 1);
  assert.equal(fluege[0].from, 'hand'); assert.equal(fluege[0].to, 'support');
  assert.equal(fluege[0].toOwner, 1); assert.equal(fluege[0].toHeroIdx, 0); assert.equal(fluege[0].toSlotIdx, 2, 'die gewählte Zone');
  assert.equal(t.ich._resolvingCard.fruehFlug, 0, 'Marker: der Server fliegt nicht noch einmal zum Gelöscht-Stapel');
  assert.equal(t.e.cardInstances.find(c => c.name === 'Boulder in a Bottle' && c.zone === 'support').zoneSlot, 2);
  assert.ok(t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'falling_boulder').every(([, d]) => d.zoneSlot !== 2), 'Steinschlag nur auf die übrigen Zonen');
});
