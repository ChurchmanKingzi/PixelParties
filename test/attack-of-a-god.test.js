'use strict';
// Attack of a God: alle Areas ablegen, danach 200 × Anzahl Attack-Schaden auf EIN Ziel (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/attack-of-a-god');

const CARD = 'Attack of a God';

function neu({ areas = [], gegner = [] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], areaZones: [[], []], players: [
    { username: 'A', socketId: null, hand: [CARD], heroes: [{ name: 'Held', hp: 400, maxHp: 400, statuses: {} }, { name: 'Held2', hp: 300, maxHp: 300, statuses: {} }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['X1', 'X2'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 900, maxHp: 900, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  const instanzen = areas.map(([pi, name]) => { gs.areaZones[pi].push(name); return e._trackCard(name, pi, 'area'); });
  const deren = gegner.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  return { e, gs, instanzen, deren };
}
const ctxFuer = (e, gs, ziel) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, cardZone: 'hand', card: { id: 1 }, playedCard: { id: 1 }, attachedHero: gs.players[0].heroes[0],
  promptDamageTarget: ziel });
const heldZiel = (owner = 1, heroIdx = 0) => async () => ({ type: 'hero', owner, heroIdx, cardName: 'Gegner' });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.neverMultiTarget, true);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack');
  assert.match(k.effect, /^You can only use this Attack while there's at least 1 Area in play\./);
  assert.match(k.effect, /200 damage times the number of Areas sent to it\. This Attack can never hit more than 1 target\.$/);
});

test('spellPlayCondition: nur spielbar, solange mindestens eine Area im Spiel ist (eigene oder gegnerische)', () => {
  const ohne = neu();
  assert.equal(S.spellPlayCondition(ohne.gs, 0, ohne.e), false);
  const eigene = neu({ areas: [[0, 'Acid Rain']] });
  assert.equal(S.spellPlayCondition(eigene.gs, 0, eigene.e), true);
  const fremde = neu({ areas: [[1, 'Acid Rain']] });
  assert.equal(S.spellPlayCondition(fremde.gs, 0, fremde.e), true, 'auch die Area des Gegners zählt');
});

test('Ohne Area (z. B. dazwischen weg) → Karte wird nicht gespielt, nichts passiert', async () => {
  const t = neu();
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, heldZiel()));
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.gs.players[1].heroes[0].hp, 900);
});

test('Alle Areas (eigene + gegnerische) gehen in die Ablage ihres Besitzers, dann 200 × Anzahl Schaden', async () => {
  const t = neu({ areas: [[0, 'Acid Rain'], [1, 'Barrel Home'], [1, 'Blood Rock']] });
  const ereignisse = []; t.e._broadcastEvent = (typ, d) => ereignisse.push([typ, d]);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, heldZiel()));
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'area').length, 0, 'keine Area mehr im Spiel');
  assert.ok(t.gs.players[0].discardPile.includes('Acid Rain'), 'eigene Area in MEINE Ablage');
  assert.ok(t.gs.players[1].discardPile.includes('Barrel Home') && t.gs.players[1].discardPile.includes('Blood Rock'), 'gegnerische Areas in IHRE Ablage');
  assert.equal(t.gs.players[1].heroes[0].hp, 900 - 600, '3 × 200 Schaden');
  const typen = ereignisse.map(([typ, d]) => typ === 'play_zone_animation' ? d.type : typ);
  const iSturz = typen.indexOf('god_strike'), iEinschlag = typen.indexOf('udp_impact');
  assert.ok(iSturz >= 0 && iEinschlag > iSturz, 'Quetzahuitl stürzt, dann der Einschlag');
  assert.ok(typen.includes('play_screen_shake'));
});

test('Die Zielwahl kennt die richtige Summe und schließt den Wirker-Helden aus', async () => {
  const t = neu({ areas: [[0, 'Acid Rain'], [1, 'Barrel Home']] });
  let cfg = null;
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, async (c) => { cfg = c; return { type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' }; }));
  assert.equal(cfg.baseDamage, 400);
  assert.equal(cfg.cancellable, false, 'Pflichtwahl, die Areas sind schon weg');
  assert.equal(cfg.condition({ type: 'hero', owner: 0, heroIdx: 0 }), false);
  assert.equal(cfg.condition({ type: 'hero', owner: 0, heroIdx: 1 }), true, 'andere eigene Helden sind erlaubt');
  assert.equal(cfg.condition({ type: 'hero', owner: 1, heroIdx: 0 }), true);
});

test('Ziel ist eine Creature → sie nimmt den Schaden', async () => {
  const t = neu({ areas: [[0, 'Acid Rain']], gegner: ['Cavalry'] });
  const inst = t.deren[0];
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, async () => ({ type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardName: 'Cavalry', cardInstance: inst })));
  assert.ok(!t.e.cardInstances.includes(inst) || inst.zone !== 'support', '200 Schaden besiegen die Creature');
});

test('Treffer im Zielfenster NEGIERT → kein Schaden, aber die Areas sind trotzdem weg', async () => {
  const t = neu({ areas: [[0, 'Acid Rain'], [1, 'Barrel Home']] });
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, async () => { t.gs._spellNegatedByEffect = true; return null; }));
  assert.equal(t.gs.players[1].heroes[0].hp, 900);
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'area').length, 0);
});

test('Schaden wird NEGIERT (Damage Immune) → kein Schaden, Areas weg', async () => {
  const t = neu({ areas: [[0, 'Acid Rain']] });
  t.gs.players[1].heroes[0].buffs = { damage_immune: { damageMultiplier: 0, appliedTurn: 1 } };
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, heldZiel()));
  assert.equal(t.gs.players[1].heroes[0].hp, 900);
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'area').length, 0);
});

test('Karte wird im Kettenfenster NEGIERT → die Areas bleiben liegen, kein Schaden (echter Sofort-Guss)', async () => {
  const t = neu({ areas: [[0, 'Acid Rain']] });
  t.gs.players[0].abilityZones[0][0] = ['Fighting'];
  t.e._getCpuTargetResponse = async (ziele) => { const z = ziele.find(x => x.type === 'hero' && x.owner === 1); return z ? [z.id] : []; };
  const wirken = () => t.e._castSpellImmediately(0, 0, CARD, { fromZone: 'hand', pool: [CARD], poolIndex: 0, by: 'test', alsZusatzaktion: true, ohneWisdom: true });
  t.e.performKettenfenster = async () => ({ negated: true });
  await wirken();
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'area').length, 1, 'Area bleibt');
  assert.equal(t.gs.players[1].heroes[0].hp, 900);
  t.e.performKettenfenster = async () => ({ negated: false });   // Gegenprobe: ohne Negation wirkt sie komplett (echte Zielwahl)
  await wirken();
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'area').length, 0);
  assert.equal(t.gs.players[1].heroes[0].hp, 700, '1 × 200');
});

test('Eine unentfernbare Area bleibt liegen und zählt nicht', async () => {
  const t = neu({ areas: [[0, 'Acid Rain'], [1, 'Barrel Home']] });
  t.e.areaUnentfernbar = (inst) => inst.name === 'Barrel Home';
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, heldZiel()));
  assert.equal(t.gs.players[1].heroes[0].hp, 900 - 200, 'nur die eine wirklich abgeräumte Area zählt');
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'area').length, 1);
});

test('Wirker-Held besiegt → es passiert nichts (die Karte wird nicht gespielt)', async () => {
  const t = neu({ areas: [[0, 'Acid Rain']] });
  t.gs.players[0].heroes[0].hp = 0;
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, heldZiel()));
  assert.equal(t.gs.players[1].heroes[0].hp, 900);
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'area').length, 1);
});
