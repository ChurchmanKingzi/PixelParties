'use strict';
// Abandoned Baby Batling (PP MSTR): Kartendaten (en/de/Academy/Art), Reaction-Creature aus der Hand: ein Held, den du kontrollierst, nimmt im Zug des GEGNERS Schaden →
// sofort beschwören (nur durch den GESCHÄDIGTEN Helden, nur wenn er sie beschwören darf), der Schaden steigt um 40; nicht normal beschwörbar (`neverPlayable`).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Abandoned Baby Batling';
const ALLE = require('../data/cards.json');
const root = path.join(__dirname, '..');

function neu(opts = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp = 400) => ({ name: n, hp, maxHp: 400, atk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: opts.aktiv ?? 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [CARD], mainDeck: ['x'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('H0', opts.hp ?? 400), held('H1'), { name: null, hp: 0 }], abilityZones: opts.ab || [[['Summoning Magic'], [], []], [['Summoning Magic'], [], []], [[], [], []]], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: ['y'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  e._trackCard('H0', 0, 'hero', 0, -1); e._trackCard('H1', 0, 'hero', 1, -1); e._trackCard('G0', 1, 'hero', 0, -1);
  e._trackCard(CARD, 0, 'hand', -1, -1);
  const prompts = [];
  e.promptGeneric = async (pi, cfg) => {
    prompts.push(cfg);
    if (cfg.type === 'zonePick') { const z = cfg.zones[opts.zone ?? 0]; return { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx }; }
    return opts.antwort === undefined ? true : opts.antwort;
  };
  return { e, gs, events, prompts, ich: gs.players[0], gegner: gs.players[1] };
}
const feuer = { name: 'Fireball', cardName: 'Fireball', owner: 1, controller: 1, heroIdx: 0, damageType: 'destruction_spell' };
const treffe = (t, hero, betrag = 50) => t.e.actionDealDamage(feuer, hero, betrag, 'destruction_spell');
const aufBrett = (t) => t.e.cardInstances.filter(c => c.name === CARD && c.zone === 'support');

test('Kartendaten: Creature/Reaction, Lv 1, 10 HP, Summoning Magic, PP MSTR, ohne Archetyp; Text en/de/Academy; Kartenbild', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 1); assert.equal(k.hp, 10);
  assert.equal(k.spellSchool1, 'Summoning Magic'); assert.equal(k.setID, 'PP MSTR'); assert.equal(k.archetype, '');
  assert.equal(k.effect, "Immediately summon this Creature when a Hero you control that can summon it takes damage during your opponent's turn by increasing that damage by 40. This Creature must be summoned by the damaged Hero.");
  const de = require('../data/i18n/de-cards.json');
  assert.equal(de[CARD].name, 'Ausgesetztes Baby-Batling'); assert.match(de[CARD].effect, /um 40 erhöhst/); assert.equal(de._gender[CARD], 'n');
  assert.equal(de._gender['Heirloom Flower Rose'], 'w'); assert.equal(de._gender['Heirloom Flower Peony'], 'w');
  for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
    const a = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).find(c => c.n === CARD);
    assert.ok(a, f); assert.equal(a.t, 'Creature'); assert.equal(a.s, 'Reaction'); assert.equal(a.l, 1); assert.equal(a.h, 10); assert.equal(a.set, 'PP MSTR'); assert.equal(a.e, k.effect);
  }
  assert.ok(fs.existsSync(path.join(root, 'data/card-art/native/Abandoned_Baby_Batling.png')));
});

test('Schaden im Zug des Gegners → Batling wird vom geschädigten Helden in dessen freie Support Zone beschworen, der Schaden steigt um 40', async () => {
  const t = neu();
  const hp0 = t.ich.heroes[0].hp;
  await treffe(t, t.ich.heroes[0], 50);
  const b = aufBrett(t);
  assert.equal(b.length, 1, 'Batling steht auf dem Brett');
  assert.equal(b[0].heroIdx, 0, 'beim GESCHÄDIGTEN Helden');
  assert.equal(hp0 - t.ich.heroes[0].hp, 90, '50 + 40');
  assert.ok(!t.ich.hand.includes(CARD), 'aus der Hand');
  assert.equal(t.prompts[0].type, 'confirm');
});

test('Zweiter Held wird geschädigt → er beschwört (nicht der erste)', async () => {
  const t = neu();
  await treffe(t, t.ich.heroes[1], 30);
  const b = aufBrett(t);
  assert.equal(b.length, 1); assert.equal(b[0].heroIdx, 1);
});

test('Nein → keine Beschwörung, kein Zuschlag', async () => {
  const t = neu({ antwort: false });
  const hp0 = t.ich.heroes[0].hp;
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(aufBrett(t).length, 0); assert.equal(hp0 - t.ich.heroes[0].hp, 50); assert.ok(t.ich.hand.includes(CARD));
});

test('Im EIGENEN Zug, bei Schaden an den Gegner, ohne freie Zone des Helden oder bei Held ohne Stufe: keine Frage', async () => {
  // eigener Zug
  let t = neu({ aktiv: 0 });
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(t.prompts.length, 0); assert.equal(aufBrett(t).length, 0);
  // Schaden an den Gegnerhelden
  t = neu();
  await t.e.actionDealDamage({ name: 'Mine', owner: 0, controller: 0, heroIdx: 0, damageType: 'destruction_spell' }, t.gegner.heroes[0], 50, 'destruction_spell');
  assert.equal(t.prompts.length, 0);
  // alle drei Zonen des Helden belegt (die Zonen des ANDEREN Helden sind frei — der Batling darf nur über den geschädigten Helden)
  t = neu();
  for (let z = 0; z < 3; z++) { t.ich.supportZones[0][z] = ['Cavalry']; t.e._trackCard('Cavalry', 0, 'support', 0, z); }
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(t.prompts.length, 0, 'keine freie Zone beim geschädigten Helden');
  // Held ohne Summoning Magic (Lv1 verlangt die Schule)
  t = neu({ ab: [[[], [], []], [[], [], []], [[], [], []]] });
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(t.prompts.length, 0, 'Held kann sie nicht beschwören');
});

test('Gefrorener oder gefallener Held beschwört nicht; Schaden ≤ 0 öffnet kein Fenster', async () => {
  const t = neu();
  t.ich.heroes[0].statuses.frozen = true;
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(t.prompts.length, 0);
  const u = neu();
  await treffe(u, u.ich.heroes[0], 0);
  assert.equal(u.prompts.length, 0);
});

test('Nicht normal beschwörbar: Handspiel als Aktion ist gesperrt (neverPlayable), Handkarte grau', () => {
  const t = neu({ aktiv: 0 });
  t.gs.currentPhase = 3;
  assert.equal(t.e.validateActionPlay(0, CARD, 0, 0, ['Creature'], { zoneSlot: 0 }), null, 'Server lehnt das Handspiel ab');
  assert.equal(require('../cards/effects/_loader').loadCardEffect(CARD).neverPlayable, true);
  const pl = t.e.getHeroPlayableCards(0);
  assert.ok(!(pl.own[0] || []).some(x => (x.name || x) === CARD), 'nicht in der Liste spielbarer Karten');
});

test('CPU: setzt die Reaction ein, außer der ERHÖHTE Schaden (nicht der normale) würde den Helden töten; wählt die erste Zone', () => {
  const s = require('../cards/effects/_loader').loadCardEffect(CARD);
  const frage = (amount, hp) => ({ type: 'confirm', _batling: { amount, hp } });
  for (const eng of [null, { isPuzzle: true }, { isPuzzle: false }]) {
    assert.deepEqual(s.cpuResponse(eng, 'generic', frage(50, 400)), { confirmed: true }, 'überlebt beides');
    assert.deepEqual(s.cpuResponse(eng, 'generic', frage(50, 90)), { confirmed: false }, '50 überlebt, 90 töten');
    assert.deepEqual(s.cpuResponse(eng, 'generic', frage(50, 91)), { confirmed: true }, '90 < 91: überlebt');
    assert.deepEqual(s.cpuResponse(eng, 'generic', frage(100, 90)), { confirmed: true }, 'schon der normale Schaden tötet: der Zuschlag kostet nichts');
  }
  assert.deepEqual(s.cpuResponse(null, 'generic', { type: 'zonePick', zones: [{ owner: 0, heroIdx: 1, slotIdx: 2 }] }), { owner: 0, heroIdx: 1, slotIdx: 2 });
});

test('TRUE DAMAGE (Acid Vial & Co.: nicht senkbar, aber erhöhbar): Batling wird auch dort beschworen, der Schaden steigt um 40', async () => {
  const t = neu();
  const hp0 = t.ich.heroes[0].hp;
  await t.e.actionDealTrueDamage({ name: 'Acid Vial', cardName: 'Acid Vial', owner: 1, controller: 1, heroIdx: 0 }, t.ich.heroes[0], 150, { type: 'other' });
  assert.equal(aufBrett(t).length, 1, 'beschworen');
  assert.equal(aufBrett(t)[0].heroIdx, 0);
  assert.equal(hp0 - t.ich.heroes[0].hp, 190, '150 + 40');
  assert.equal(t.prompts[0].type, 'confirm');
});

test('Puzzle-CPU über den echten Standard-Responder: setzt Batling ein; lehnt ab, wenn erst der erhöhte Schaden tötet (True Damage wie Acid Vial)', async () => {
  const fahre = async (hp) => {
    const t = neu({ hp });
    delete t.e.promptGeneric;
    t.e.isPuzzle = true; t.e._cpuPlayerIdx = 0;
    await t.e.actionDealTrueDamage({ name: 'Acid Vial', cardName: 'Acid Vial', owner: 1, controller: 1, heroIdx: 0 }, t.ich.heroes[0], 100, { type: 'other' });
    return { t, hp: t.ich.heroes[0].hp };
  };
  let r = await fahre(400);
  assert.equal(aufBrett(r.t).length, 1, 'überlebt 140: beschworen'); assert.equal(r.hp, 400 - 140);
  r = await fahre(120);   // 100 überlebt (20 HP), 140 würde töten → ablehnen
  assert.equal(aufBrett(r.t).length, 0, 'CPU lehnt ab'); assert.equal(r.hp, 20, 'nur der normale Schaden');
  assert.ok(r.t.ich.hand.includes(CARD), 'Karte bleibt auf der Hand');
});

test('„Cannot be increased" (Doomsday Bomb & Co.): Batling wird nicht angeboten, der Schaden bleibt unerhöht; andere Treffer unverändert', async () => {
  let t = neu();
  const hp0 = t.ich.heroes[0].hp;
  await t.e.actionDealDamage(feuer, t.ich.heroes[0], 50, 'destruction_spell', { cannotBeIncreased: true });
  assert.equal(t.prompts.length, 0, 'keine Frage'); assert.equal(aufBrett(t).length, 0); assert.ok(t.ich.hand.includes(CARD));
  assert.equal(hp0 - t.ich.heroes[0].hp, 50);
  // dasselbe über den Flächenweg wie die Doomsday Bomb (dealDamageToTargets mit trefferOpts)
  t = neu();
  await t.e.dealDamageToTargets({ name: 'Future Tech Doomsday Bomb', owner: 1, heroIdx: 0 }, [{ type: 'hero', owner: 0, heroIdx: 0 }],
    { damage: 50, damageType: 'artifact', sourceName: 'Future Tech Doomsday Bomb', istFlaeche: true, hitDelay: 0, trefferOpts: { cannotBeIncreased: true } });
  assert.equal(t.prompts.length, 0, 'auch über dealDamageToTargets keine Frage'); assert.equal(aufBrett(t).length, 0);
  assert.equal(t.ich.heroes[0].hp, 350);
  // ohne die Klammer wie bisher
  t = neu();
  await t.e.actionDealDamage(feuer, t.ich.heroes[0], 50, 'destruction_spell');
  assert.equal(aufBrett(t).length, 1);
});
