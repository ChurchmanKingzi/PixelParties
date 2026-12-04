'use strict';
// Jack, the Crooked Killer: Zielschutz nach einem Kill (echte Engine, Hook-/Vertragsebene).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const jack = require('../cards/effects/jack-the-crooked-killer');

const JACK = 'Jack, the Crooked Killer';

/** Spieler 0 stellt Jack an Held 0; Spieler 1 ist der Gegner. Spieler 0 ist am Zug (Zug 4). */
function neu({ aktiv = 0 } = {}) {
  const leer = () => [[], [], []];
  const held = (n, name) => [{ name: name || n, hp: 400, maxHp: 400, statuses: {} }, { name: n + '2', hp: 400, maxHp: 400, statuses: {} }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: aktiv, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, gold: 0, hand: [], heroes: held('A', JACK), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 0, hand: [], heroes: held('B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 1;
  e.showTriggeredEffect = async () => {};
  return { e, gs, jackHeld: gs.players[0].heroes[0] };
}
const ctxFuer = (t, extra = {}) => ({ _engine: t.e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, card: {}, source: { name: 'Attack', owner: 0, controller: 0, heroIdx: 0 }, ...extra });
const info = (t, extra = {}) => ({ heroOwner: 0, heroIdx: 0, chooserIdx: 1, sourceData: { cardType: 'Spell' }, cardName: 'Fireball', ...extra });
const eintrag = (t) => (t.jackHeld._targetBlockers || []).find(b => b.card === JACK);

test('Skript und Kartentext', () => {
  const k = require('../data/cards.json').find(c => c.name === JACK);
  assert.equal(k.cardType, 'Hero'); assert.equal(k.hp, 400); assert.equal(k.atk, 100);
  assert.deepEqual([k.startingAbility1, k.startingAbility2], ['Creativity', 'Fighting']);
  assert.deepEqual(jack.activeIn, ['hero']);
  assert.equal(typeof jack.blocksTargeting, 'function'); assert.equal(typeof jack.blocksOwnChoice, 'function');
});

test('Creature besiegt: Schutz nur gegen gegnerische Creature-Effekte, bis zum Beginn des eigenen nächsten Zuges', async () => {
  const t = neu();
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  const b = eintrag(t);
  assert.ok(b); assert.equal(b.alle, false); assert.equal(b.untilTurn, 5);   // eigener Zug 4 → Gegnerzug 5 liegt dazwischen
  const creature = info(t, { sourceData: { cardType: 'Creature' }, cardName: 'Cavalry' });
  assert.equal(t.e.heroBlocksTargeting(0, 0, creature), true, 'Creature-Effekt des Gegners gesperrt');
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t)), false, 'Spell des Gegners nicht');
  assert.equal(t.e.heroBlocksTargeting(0, 0, { ...creature, chooserIdx: 0 }), false, 'eigene Wahl bleibt frei');
  assert.equal(t.e.heroBlocksOwnChoice(0, 0, { ...creature, chooserIdx: 0 }), false);
  // Token mit Creature-Charakter zählt mit
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t, { sourceData: { cardType: 'Token', subtype: 'Creature' } })), true);
  // andere Helden sind nicht geschützt
  assert.equal(t.e.heroBlocksTargeting(0, 1, { ...creature, heroIdx: 1 }), false);
});

test('Frist: Schutz gilt im Gegnerzug (5), nicht mehr ab dem Beginn des nächsten eigenen Zuges (6)', async () => {
  const t = neu();
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  const creature = info(t, { sourceData: { cardType: 'Creature' } });
  t.gs.turn = 5; t.gs.activePlayer = 1;
  assert.equal(t.e.heroBlocksTargeting(0, 0, creature), true);
  t.gs.turn = 6; t.gs.activePlayer = 0;
  assert.equal(t.e.heroBlocksTargeting(0, 0, creature), false);
});

test('Held besiegt: Schutz gegen ALLE Karten und Effekte — auch die eigenen', async () => {
  const t = neu();
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  const b = eintrag(t);
  assert.equal(b.alle, true); assert.equal(b.untilTurn, 5);
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t)), true, 'Spell des Gegners');
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t, { sourceData: { cardType: 'Artifact' } })), true, 'Artifact des Gegners');
  assert.equal(t.e.heroBlocksOwnChoice(0, 0, { ...info(t), chooserIdx: 0 }), true, 'eigene Wahl gesperrt');
  assert.equal(t.e.heroBlocksOwnChoice(0, 1, { ...info(t), heroIdx: 1, chooserIdx: 0 }), false, 'anderer Held frei');
});

test('nur WÄHLEN, nicht TREFFEN: Treffer-Pfad (Boiling Oil …) bleibt unberührt', async () => {
  const t = neu();
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t, { hit: true })), false);
  assert.equal(t.e.heroBlocksOwnChoice(0, 0, { ...info(t, { hit: true }), chooserIdx: 0 }), false);
});

test('Truth-Seeing Eye / ignoreUntargetable heben den Schutz auf', async () => {
  const t = neu();
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t, { _truthSeeingEye: true })), false);
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t, { ignoreUntargetable: true })), false);
});

test('HART: auch wenn Jack das letzte legale Ziel ist — Eigenwahl und Gegnerwahl bleiben gesperrt', async () => {
  const t = neu();
  t.gs.players[0].heroes[1].hp = 0; t.gs.players[0].heroes[1].name = null;   // Jack ist der einzige Held
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  const alleZiele = [{ type: 'hero', owner: 0, heroIdx: 0 }];
  assert.equal(t.e.heroBlocksTargeting(0, 0, info(t, { allTargets: alleZiele })), true);
  assert.equal(t.e.heroBlocksOwnChoice(0, 0, { ...info(t, { allTargets: alleZiele }), chooserIdx: 0 }), true);
});

test('Zielwähler der Engine: Jack in Betriebsart „alle" ist für die eigene Zielwahl ausgegraut (promptEffectTarget-Filter)', async () => {
  const t = neu();
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  assert.equal(t.e.heroBlocksOwnChoice(0, 0, { sourceData: { cardType: 'Spell' }, cardName: 'Cure', chooserIdx: 0 }), true);
});

test('„instead": erst Creature, dann Held im selben Zug → Betriebsart wird auf „alle" angehoben, nie zurück', async () => {
  const t = neu();
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  assert.equal(eintrag(t).alle, false);
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  assert.equal(eintrag(t).alle, true);
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  assert.equal(eintrag(t).alle, true, 'ein späterer Creature-Kill senkt die Betriebsart nicht');
  assert.equal((t.jackHeld._targetBlockers || []).filter(b => b.card === JACK).length, 1);
});

test('ein abgelaufener Eintrag beerbt nicht die alte Betriebsart', async () => {
  const t = neu();
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  t.gs.turn = 8; t.gs.activePlayer = 0;   // lange danach
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  assert.equal(eintrag(t).alle, false); assert.equal(eintrag(t).untilTurn, 9);
});

test('Kill im Gegnerzug (z. B. Gegenschlag): Schutz endet schon mit dem Beginn des nächsten eigenen Zuges', async () => {
  const t = neu({ aktiv: 1 });
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  assert.equal(eintrag(t).untilTurn, 4);
});

test('die Todesquelle muss Jack selbst sein (anderer Held / Creature aus seiner Spalte lösen nicht aus)', async () => {
  const t = neu();
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 }, source: { name: 'Attack', owner: 0, controller: 0, heroIdx: 1 } }));
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 }, source: { name: 'Cavalry', owner: 0, controller: 0, heroIdx: 0 } }));
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1], source: { name: 'Attack', owner: 1, controller: 1, heroIdx: 0 } }));
  assert.equal(eintrag(t), undefined);
});

test('auch ein eigener Held / eine eigene Creature als Opfer zählt („a target")', async () => {
  const t = neu();
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 0, controller: 0 } }));
  assert.ok(eintrag(t));
});

test('Nebel-Animation (jack_fog) beim Erreichen eines Zustands — nicht bei bloßer Auffrischung', async () => {
  const t = neu();
  const events = [];
  t.e._broadcastEvent = (typ, d) => events.push([typ, d]);
  const fog = () => events.filter(([typ, d]) => typ === 'play_zone_animation' && d.type === 'jack_fog');
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  assert.equal(fog().length, 1, 'erster Schutz: Nebel');
  assert.deepEqual([fog()[0][1].owner, fog()[0][1].heroIdx, fog()[0][1].zoneSlot], [0, 0, -1]);
  await jack.hooks.onCreatureDeath(ctxFuer(t, { creature: { name: 'Cavalry', owner: 1, controller: 1 } }));
  assert.equal(fog().length, 1, 'gleicher Zustand nur aufgefrischt: kein neuer Nebel');
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  assert.equal(fog().length, 2, 'Anhebung auf „alle": neuer Nebel');
  await jack.hooks.onHeroKO(ctxFuer(t, { hero: t.gs.players[1].heroes[1] }));
  assert.equal(fog().length, 2, 'schon „alle": kein neuer Nebel');
});

test('Nebel-Animation: Klang vorhanden, Modul eingebunden', () => {
  const fs = require('node:fs'), path = require('node:path');
  const R = path.join(__dirname, '..');
  assert.match(fs.readFileSync(path.join(R, 'public/app-shared.jsx'), 'utf8'), /jack_fog:\s*\[/);
  assert.match(fs.readFileSync(path.join(R, 'public/index.html'), 'utf8'), /app-fx-84\.js/);
  assert.match(fs.readFileSync(path.join(R, 'scripts/build.js'), 'utf8'), /'app-fx-84'/);
  assert.match(fs.readFileSync(path.join(R, 'public/app-board.jsx'), 'utf8'), /'jack_fog'\]\);/);
  for (const n of ['elem_wind', 'elem_dark']) assert.ok(fs.existsSync(path.join(R, 'public/sounds', n + '.ogg')), n);
});
