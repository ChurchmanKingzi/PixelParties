'use strict';
// Salt Ray: überlebt sie Schaden, darf der Besitzer eine Creature aus der Hand als Zusatzaktion beschwören — sie nimmt 80 Schaden, ihre Todes-Effekte sind negiert.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Salt Ray';
const cards = () => (require('../data/cards.json').cards || require('../data/cards.json'));
const karte = (n) => cards().find(c => c.name === n);

function neu({ hand = ['Salt Grappler'], turn = 5 } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [...hand], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].heroes[0].abilityZones = undefined;
  gs.players[0].abilityZones[0] = [['Summoning Magic'], ['Summoning Magic'], []];
  gs.players[0].supportZones[0][0] = [CARD];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard('I0', 0, 'hero', 0);
  e._trackCard('G0', 1, 'hero', 0);
  const w = e._trackCard(CARD, 0, 'support', 0, 0); w.turnPlayed = turn - 1;
  const ereignisse = [];
  e._broadcastEvent = (name, d) => ereignisse.push([name, d]);
  const fragen = [];
  const wahl = { karte: null };   // null = Standard (erste Karte), 'nein' = abbrechen
  e.promptGeneric = async (pi, p) => {
    fragen.push(p);
    if (p.type === 'cardGallery') return wahl.karte === 'nein' ? { cancelled: true } : { cardName: wahl.karte || p.cards[0].name, source: 'hand' };
    if (p.type === 'zonePick') { const z = p.zones[0]; return { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx }; }
    return true;
  };
  const schaden = async (n) => {
    await e.actionDealCreatureDamage({ name: 'Test', owner: 1, heroIdx: 0 }, w, n, 'creature', { sourceOwner: 1, canBeNegated: true });
    await e._flushDeferredReactionSummons();
  };
  const imBrett = (name) => e.cardInstances.find(c => c.name === name && c.zone === 'support' && c.owner === 0);
  return { e, gs, w, fragen, wahl, schaden, imBrett, ereignisse, verzoegert };
}

test('Kartendaten: Creature, Lv1, Decay/Summoning, 50 HP, Archetyp Salt', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 1); assert.equal(k.hp, 50);
  assert.equal(k.spellSchool1, 'Decay Magic'); assert.equal(k.spellSchool2, 'Summoning Magic');
  assert.equal(k.archetype, 'Salt');
  assert.match(k.effect, /that Creature is defeated\.$/);
});

test('Treffer überlebt: Creature aus der Hand wird beschworen und nimmt 80 Schaden', async () => {
  const t = neu();
  const maxHp = karte('Salt Grappler').hp;
  assert.ok(maxHp > 80, 'Testkarte überlebt 80 Schaden');
  await t.schaden(20);
  const hund = t.imBrett('Salt Grappler');
  assert.ok(hund, 'Rottweiler steht auf dem Brett');
  assert.equal(t.e.creatureCurrentHp(hund), maxHp - 80);
  assert.equal(t.gs.players[0].hand.includes('Salt Grappler'), false);
  assert.equal(hund._todEffekteGesperrt, true);
});

test('„may": Abbruch → nichts wird beschworen, kein Schaden', async () => {
  const t = neu(); t.wahl.karte = 'nein';
  await t.schaden(20);
  assert.equal(t.imBrett('Salt Grappler'), undefined);
  assert.deepEqual(t.gs.players[0].hand, ['Salt Grappler']);
});

test('Keine Creature in der Hand: keine Abfrage', async () => {
  const t = neu({ hand: ['Fireball'] });
  await t.schaden(20);
  assert.equal(t.fragen.length, 0);
});

test('Rochen wird besiegt: keine Beschwörung', async () => {
  const t = neu();
  await t.schaden(500);
  assert.equal(t.fragen.length, 0);
  assert.equal(t.imBrett('Salt Grappler'), undefined);
});

test('Schaden 0 / blockiert: keine Auslösung', async () => {
  const t = neu();
  await t.schaden(0);
  assert.equal(t.fragen.length, 0);
});

async function milbe(flag) {
  // Bomb Mite (1 HP): fällt sie durch einen GEGNERISCHEN Effekt, trifft ihr Rückschlag 100 Schaden auf alle eigenen Helden.
  const t = neu({ hand: [] });
  const m = t.e._trackCard('Bomb Mite', 0, 'support', 0, 1); m.turnPlayed = 4;
  if (flag) m._todEffekteGesperrt = true;
  await t.e.actionDealCreatureDamage({ name: 'Test', owner: 1, heroIdx: 0 }, m, 5, 'creature', { sourceOwner: 1, canBeNegated: true });
  await t.e._flushDeferredReactionSummons();
  return t.gs.players[0].heroes[0].hp;
}

test('Todes-Effekt der Creature: ohne Merker löst er aus (Bomb Mite −100), mit Merker nicht', async () => {
  assert.equal(await milbe(false), 500, 'Kontrolle: Rückschlag trifft den eigenen Helden');
  assert.equal(await milbe(true), 600, 'mit Merker: Todes-Effekt negiert');
});

test('wallSperrtTod: nur der EIGENE Todes-Zuhörer der markierten Instanz entfällt', () => {
  const { wallSperrtTod } = require('../cards/effects/_jungle-shared');
  const { e } = neu();
  const fake = { id: 77, _todEffekteGesperrt: true };
  assert.equal(wallSperrtTod(e, fake, { instId: 77, controller: 0 }), true);
  assert.equal(wallSperrtTod(e, fake, { instId: 99, controller: 0 }), false);
  assert.equal(wallSperrtTod(e, { id: 78 }, { instId: 78, controller: 0 }), false);
});

test('Merker wird gesetzt, bevor der Schaden fällt (auch der Tod dadurch ist gesperrt)', async () => {
  const t = neu({ hand: ['Loyal Pinpom'] });   // 30-HP-Creature stirbt an 80
  const hp = karte('Loyal Pinpom')?.hp;
  if (!hp || hp > 80) return;   // Testkarte nicht geeignet
  let merker = null;
  const orig = t.e.actionDealCreatureDamage.bind(t.e);
  t.e.actionDealCreatureDamage = async (q, ziel, ...r) => {
    if (ziel.name === 'Loyal Pinpom') merker = ziel._todEffekteGesperrt;
    return orig(q, ziel, ...r);
  };
  t.wahl.karte = 'Loyal Pinpom';
  await t.schaden(20);
  assert.equal(merker, true);
});

test('CPU: nur HP-starke Creature (> 80) wird beschworen', () => {
  const sc = require('../cards/effects/salt-ray.js');
  const e = { _getCardDB: () => ({ A: { hp: 60 }, B: { hp: 200 } }) };
  assert.equal(sc.cpuResponse(e, 'generic', { title: CARD, type: 'cardGallery', cards: [{ name: 'A', source: 'hand' }] }), null);
  assert.deepEqual(sc.cpuResponse(e, 'generic', { title: CARD, type: 'cardGallery', cards: [{ name: 'A', source: 'hand' }, { name: 'B', source: 'hand' }] }), { cardName: 'B', source: 'hand' });
});

test('Animation: play_salt_ray_summon von der Rochen-Zone zur neuen Creature, Schaden erst nach 800 ms, Rest bis 1000 ms', async () => {
  const t = neu();
  await t.schaden(20);
  const ev = t.ereignisse.filter(([n]) => n === 'play_salt_ray_summon');
  assert.equal(ev.length, 1);
  const d = ev[0][1];
  assert.deepEqual(d.from, { owner: 0, heroIdx: 0, zoneSlot: 0 });
  const hund = t.imBrett('Salt Grappler');
  assert.deepEqual(d.to, { owner: 0, heroIdx: hund.heroIdx, zoneSlot: hund.zoneSlot });
  assert.equal(d.ms, 1000);
  const i = t.verzoegert.indexOf(800);
  assert.ok(i >= 0 && t.verzoegert.includes(200), 'wartet 800 ms bis zum Treffer, dann den Rest');
});

test('Animation: ohne Beschwörung kein Ereignis', async () => {
  const t = neu(); t.wahl.karte = 'nein';
  await t.schaden(20);
  assert.equal(t.ereignisse.filter(([n]) => n === 'play_salt_ray_summon').length, 0);
});
