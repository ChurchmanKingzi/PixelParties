'use strict';
// Unwarranted Burst of Courage: Level einer eigenen Kreatur bis Zugende erhöhen (1/2/3 = Summoning Magic), zählt als zusätzliche Aktion — echte Engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/unwarranted-burst-of-courage');

const CARD = 'Unwarranted Burst of Courage';

function neu({ magie = 2, kreaturen = ['Cavalry'] } = {}) {
  const leer = () => [[], [], []];
  const abZone = leer(); abZone[0] = Array.from({ length: magie }, () => 'Summoning Magic');
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: 's0', hand: [CARD], heroes: [{ name: 'Held', hp: 400, maxHp: 400, atk: 60, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [abZone, leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 300, statuses: {} }], abilityZones: [leer()], supportZones: [leer()], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  const events = [];
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {};
  e._broadcastEvent = (n, d) => events.push([n, d]);
  const insts = kreaturen.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  // Ability-Instanzen für die Zählung (Summoning Magic)
  for (let k = 0; k < magie; k++) e._trackCard('Summoning Magic', 0, 'ability', 0, 0);
  return { e, gs, events, insts };
}

const ctxFuer = (e, gs) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: gs.players[0].heroes[0] });
const wahlErste = (e, betrag) => {
  e.promptEffectTarget = async (pi, ziele) => [ziele[0].id];
  e.promptGeneric = async (pi, p) => (p.type === 'optionPicker' ? { optionId: String(betrag) } : { confirmed: true });
};
const lvl = (e, inst) => e.effectiveCardLevel(null, 0, { heroIdx: 0, inst });

test('Skript-Vertrag: Zusatzaktion, Normal-Zauber, Summoning Magic', () => {
  assert.equal(S.inherentAction, true);
  const cd = require('../data/cards.json');
  const karte = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(karte.subtype, 'Normal');
  assert.equal(karte.spellSchool1, 'Summoning Magic');
  assert.match(karte.effect, /This counts as an additional Action\./);
});

test('spellPlayCondition: ohne eigene Kreatur nicht spielbar, mit schon', () => {
  const a = neu({ kreaturen: [] });
  assert.equal(S.spellPlayCondition(a.gs, 0, a.e), false);
  const b = neu();
  assert.equal(S.spellPlayCondition(b.gs, 0, b.e), true);
});

test('Summoning Magic 2: Wahl +2 → Level steigt um 2, auch für effectiveCardLevel (Garius & Co.) und kreaturLevelJetzt', async () => {
  const { e, gs, insts } = neu({ magie: 2 });
  wahlErste(e, 2);
  const basis = lvl(e, insts[0]);
  assert.equal(basis, 1);
  await S.hooks.onPlay(ctxFuer(e, gs));
  assert.equal(insts[0].counters.level, 2);
  assert.equal(lvl(e, insts[0]), 3);
  assert.equal(e.kreaturLevelJetzt(insts[0]), 3);
  assert.equal(gs._spellCancelled, undefined);
});

test('Summoning Magic 1: genau +1 ohne Mengenfrage; Summoning Magic 3+ bietet höchstens +3', async () => {
  const a = neu({ magie: 1 });
  let gefragt = false;
  a.e.promptEffectTarget = async (pi, ziele) => [ziele[0].id];
  a.e.promptGeneric = async () => { gefragt = true; return { optionId: '1' }; };
  await S.hooks.onPlay(ctxFuer(a.e, a.gs));
  assert.equal(gefragt, false);
  assert.equal(a.insts[0].counters.level, 1);

  const b = neu({ magie: 3 });
  let optionen = null;
  b.e.promptEffectTarget = async (pi, ziele) => [ziele[0].id];
  b.e.promptGeneric = async (pi, p) => { optionen = p.options.map(o => o.id); return { optionId: '3' }; };
  await S.hooks.onPlay(ctxFuer(b.e, b.gs));
  assert.deepEqual(optionen, ['1', '2', '3']);
  assert.equal(b.insts[0].counters.level, 3);
});

test('Zugende: die Erhöhung fällt ab, eine frühere Stufenänderung (Rocky Slime) bleibt', async () => {
  const { e, gs, insts, events } = neu({ magie: 2 });
  insts[0].counters.level = -1;                       // dauerhafte Senkung
  wahlErste(e, 2);
  await S.hooks.onPlay(ctxFuer(e, gs));
  assert.equal(insts[0].counters.level, 1);
  e._zugendeLevelZurueck();
  assert.equal(insts[0].counters.level, -1);
  assert.equal(insts[0].counters._levelBisZugende, undefined);
  const popups = events.filter(([n]) => n === 'level_change').map(([, d]) => d.delta);
  assert.deepEqual(popups, [2, -2]);
});

test('Zwei Erhöhungen im selben Zug summieren sich und fallen gemeinsam ab', async () => {
  const { e, insts } = neu();
  await e.levelBisZugende(insts[0], 1);
  await e.levelBisZugende(insts[0], 2);
  assert.equal(insts[0].counters.level, 3);
  assert.equal(lvl(e, insts[0]), 4);
  e._zugendeLevelZurueck();
  assert.equal(insts[0].counters.level, undefined);
  assert.equal(lvl(e, insts[0]), 1);
});

test('Abbruch der Kreaturenwahl oder der Mengenwahl: Karte bleibt auf der Hand (`_spellCancelled`), kein Level', async () => {
  const a = neu({ magie: 2 });
  a.e.promptEffectTarget = async () => [];
  await S.hooks.onPlay(ctxFuer(a.e, a.gs));
  assert.equal(a.gs._spellCancelled, true);
  assert.equal(a.insts[0].counters.level, undefined);

  const b = neu({ magie: 2 });
  b.e.promptEffectTarget = async (pi, ziele) => [ziele[0].id];
  b.e.promptGeneric = async () => ({ cancelled: true });
  await S.hooks.onPlay(ctxFuer(b.e, b.gs));
  assert.equal(b.gs._spellCancelled, true);
  assert.equal(b.insts[0].counters.level, undefined);
});

test('Bild: courage_burst auf der Zone der Kreatur mit der Stufenzahl', async () => {
  const { e, gs, events } = neu({ magie: 2 });
  wahlErste(e, 2);
  await S.hooks.onPlay(ctxFuer(e, gs));
  const a = events.find(([n, d]) => n === 'play_zone_animation' && d.type === 'courage_burst');
  assert.ok(a);
  assert.equal(a[1].stufen, 2);
  assert.equal(a[1].zoneSlot, 0);
});

test('Synergie Garius: Mit der erhöhten Stufe findet er ein Ersatz-Wesen, das vorher zu hoch war', async () => {
  const G = require('../cards/effects/garius-the-great-reformer');
  const { e, gs, insts } = neu({ magie: 1, kreaturen: ['Cavalry'] });
  gs.players[0].heroes[0].name = 'Garius, the Great Reformer';
  insts[0].turnPlayed = 1;                           // nicht in diesem Zug beschworen
  gs.players[0].mainDeck = ['Ankhota, the Burier'];  // Level 2, anderer Name
  const ctx = { _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: gs.players[0].heroes[0] };
  assert.equal(G.canActivateHeroEffect(ctx), false, 'Lv 1 opfern → nur Lv ≤ 1 im Deck');
  await e.levelBisZugende(insts[0], 1);
  assert.equal(G.canActivateHeroEffect(ctx), true, 'Lv 1 + 1 = Lv 2 → Ankhota (Lv 2) ist erlaubt');
  e._zugendeLevelZurueck();
  assert.equal(G.canActivateHeroEffect(ctx), false);
});
