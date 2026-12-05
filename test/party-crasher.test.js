'use strict';
// Party Crasher: Post-Target-Reaktion — wählt der Gegner mit Karte/Effekt einen EIGENEN Helden, wird sie negiert und der Held bekommt ATK-Schaden (echte Engine, Zielfenster-Hub).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/party-crasher');

const CARD = 'Party Crasher';

function neu({ hand = [CARD] } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, hp, atk) => [0, 1, 2].map(i => (i < namen.length ? { name: namen[i], hp, maxHp: hp, atk, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], players: [
    { username: 'Gegner', socketId: null, hand: [], heroes: hs(['G1', 'G2'], 300, 40),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Ich', socketId: 's1', hand: [...hand], heroes: hs(['H1', 'H2'], 400, 70),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], nachAktion = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 1;
  e._canHeroActivateSurprise = () => true;            // Schulen/Level sind hier nicht Thema
  e.promptGeneric = async () => true;                 // „Activate!" bestätigen
  e._rxCastWirkerWaehlen = async () => true;
  e.performImmediateActionAnyHero = async (pi, cfg) => { nachAktion.push([pi, cfg]); return { played: false }; };
  return { e, gs, events, nachAktion };
}
const wahl = (gs, owner, heroIdx) => ({ type: 'hero', owner, heroIdx, cardName: gs.players[owner].heroes[heroIdx].name, id: `hero-${owner}-${heroIdx}` });
const quelle = (name, owner = 0, extra = {}) => ({ name, owner, controller: owner, heroIdx: 0, zone: 'hand', ...extra });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.isPostTargetReaction, true);
  assert.equal(S.negatesWholeCard, true);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 3);
  assert.match(k.effect, /additional Action/);
  assert.match(k.effect, /chooses one of their own Heroes/);   // „chooses": nur bei echter Wahl (Engine `_waehltZielKarte`)
  assert.equal(S.canActivate(), false);
});

test('postTargetCondition: nur wenn der GEGNER einen EIGENEN Helden wählt', () => {
  const t = neu();
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [wahl(t.gs, 0, 1)], quelle('Healing Melody')), true, 'Gegner heilt eigenen Helden');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [wahl(t.gs, 1, 0)], quelle('Fireball')), false, 'Gegner wählt MEINEN Helden');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [wahl(t.gs, 1, 0)], quelle('Healing Melody', 1)), false, 'eigene Quelle');
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [], quelle('Healing Melody')), false, 'kein Ziel');
  t.gs.players[0].heroes[1].hp = 0;
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [wahl(t.gs, 0, 1)], quelle('Healing Melody')), false, 'gefallener Held zählt nicht');
});

test('postTargetCondition: ein vom Gegner geklauter Held zählt für den Kontrolleur', () => {
  const t = neu();
  t.gs.players[0].heroes[0].charmedBy = 1;          // ich kontrolliere G1 → der Gegner wählt keinen seiner eigenen
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [wahl(t.gs, 0, 0)], quelle('Healing Melody')), false);
  assert.equal(S.postTargetCondition(t.gs, 1, t.e, [wahl(t.gs, 0, 1)], quelle('Healing Melody')), true);
});

test('Zielfenster-Hub: die Reaktion negiert die Karte, schadet dem gewählten Helden um die ATK des Wirkers', async () => {
  const t = neu();
  const res = await t.e._checkPostTargetHandReactions([wahl(t.gs, 0, 1)], quelle('Healing Melody'), { damageType: 'normal', dealsDamage: false, ausZielwahl: true });
  assert.equal(res?.effectNegated, true);
  assert.equal(t.gs.players[0].heroes[1].hp, 300 - 70, 'G2 bekommt 70 (ATK von H1)');
  assert.equal(t.gs.players[0].heroes[0].hp, 300);
  assert.deepEqual(t.gs.players[1].hand, [], 'Karte aus der Hand');
  assert.ok(t.gs.players[1].discardPile.includes(CARD), 'Karte in der Ablage');
  const typen = t.events.filter(([n]) => n === 'play_zone_animation').map(([, d]) => d.type);
  assert.ok(typen.includes('quick_slash'));
  assert.ok(t.events.some(([n]) => n === 'play_ram_animation'));
});

test('Hand ohne Party Crasher / eigene Wahl des Gegners auf MEINEN Helden: keine Reaktion', async () => {
  const a = neu({ hand: [] });
  assert.equal((await a.e._checkPostTargetHandReactions([wahl(a.gs, 0, 1)], quelle('Healing Melody'), {}))?.effectNegated, undefined);
  const b = neu();
  assert.equal((await b.e._checkPostTargetHandReactions([wahl(b.gs, 1, 0)], quelle('Fireball'), {}))?.effectNegated, undefined);
  assert.deepEqual(b.gs.players[1].hand, [CARD]);
});

test('Zusätzliche Aktion: nur wenn die negierte Karte als AKTION gespielt wurde', async () => {
  // Spell aus der Hand des Gegners (Aktion)
  const t = neu();
  t.gs.players[0]._resolvingCard = { name: 'Healing Melody', nth: 1 };
  await t.e._checkPostTargetHandReactions([wahl(t.gs, 0, 1)], quelle('Healing Melody'), {});
  assert.equal(t.e._postChainActions.length, 1);
  await t.e._postChainActions[0]();
  assert.equal(t.nachAktion.length, 1);
  assert.equal(t.nachAktion[0][0], 0, 'der Gegner (Spieler 0) darf');
  assert.equal(t.nachAktion[0][1].cancellable, true, '„may": abbrechbar');

  // Effekt einer liegenden Kreatur / eines Helden (keine Karte aus der Hand): keine Aktion
  const u = neu();
  await u.e._checkPostTargetHandReactions([wahl(u.gs, 0, 1)], quelle('Healing Melody'), {});
  assert.equal(u.e._postChainActions.length, 0);
  assert.equal(u.gs.players[0].heroes[1].hp, 300 - 70, 'Schaden und Negation gelten trotzdem');
});

test('Mehrere gewählte eigene Helden des Gegners: der Reagierende wählt einen', async () => {
  const t = neu();
  let gefragt = null;
  t.e.promptEffectTarget = async (pi, liste, cfg) => { gefragt = { pi, n: liste.length, cfg }; return [liste[1].id]; };
  const res = await t.e._checkPostTargetHandReactions([wahl(t.gs, 0, 0), wahl(t.gs, 0, 1)], quelle('Mass Heal'), {});
  assert.equal(res?.effectNegated, true);
  assert.equal(gefragt.pi, 1); assert.equal(gefragt.n, 2);
  assert.equal(t.gs.players[0].heroes[0].hp, 300);
  assert.equal(t.gs.players[0].heroes[1].hp, 230);
});
