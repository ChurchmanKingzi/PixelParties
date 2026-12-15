'use strict';
// Stufen-Regel (Spielgestalter 16.12.2026) — Sweep Gruppe A: „Jeder Spell hat ein originales und ein aktuelles Level; Effekte ohne ausdrückliches ‚original level' schauen
// aufs aktuelle." Castle of the Light Brigade (Support-Magic-Spells −1) dient als Prüfstein: jede umgestellte Stelle muss die gesenkte Stufe sehen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Castle of the Light Brigade';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu(hand = []) {
  const leer = () => [[], [], []];
  const held = (n) => [{ name: n, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [...hand], heroes: held('Held A'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heal', 'Heal', 'Heal', 'Heal'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held('Held B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._trackCard('Held A', 0, 'hero', 0); e._trackCard('Held B', 1, 'hero', 0);
  const t = { e, gs };
  t.castle = (seite = 0) => { gs.areaZones[seite].push(CARD); const i = e._trackCard(CARD, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  return t;
}

test('_area-shared: Area-Tutoren sehen die aktuelle Stufe (Pangaia Lv2 Support Magic: mit Castle Lv1)', () => {
  const { isTutorableArea, effectiveLevel } = require('../cards/effects/_area-shared');
  const t = neu();
  const pangaia = karte('Pangaia, the Dino Domain');
  assert.equal(pangaia.level, 2);
  assert.equal(effectiveLevel(pangaia, t.e, 0), 2);
  assert.equal(isTutorableArea(pangaia, t.e, 0, { maxLevel: 1 }), false, 'ohne Castle: Lv2 > 1');
  t.castle(1);
  assert.equal(effectiveLevel(pangaia, t.e, 0), 1, 'mit Castle (Gegenseite): Lv1');
  assert.equal(isTutorableArea(pangaia, t.e, 0, { maxLevel: 1 }), true, 'mit Castle: Lv1 ≤ 1');
  assert.equal(isTutorableArea(pangaia, t.e, 0, { maxLevel: 1, pileSide: 'discard' }), true, 'auch aus der Ablage');
  assert.equal(isTutorableArea(karte('Smuggler\'s Pier'), t.e, 0), false, 'levellose Area bleibt illegal');
});

test('Albrecht: „draw cards equal to its level" zieht die AKTUELLE Stufe des Double Spells (Energy Drain Lv2, mit Castle Lv1)', async () => {
  const albrecht = require('../cards/effects/albrecht-the-nerd');
  const ED = 'Energy Drain';
  assert.equal(karte(ED).level, 2);
  const lauf = async (mitCastle) => {
    const t = neu([ED]);
    if (mitCastle) t.castle(1);
    const inst = t.e._trackCard('Albrecht, the Nerd', 0, 'support', 0, 0);
    const out = { gezogen: null, frage: null };
    t.e.promptGeneric = async (pi, cfg) => { out.frage = cfg.message; return { confirmed: true }; };
    t.e._confirmSaidYes = () => true;
    t.e.showTriggeredEffect = async () => {};
    t.e.revealToOpponent = () => {};
    t.e.actionDrawCards = async (pi, n) => { out.gezogen = n; };
    await albrecht.hooks.onDraw({ _engine: t.e, cardOwner: 0, playerIdx: 0, card: inst, drawnCardName: ED });
    return out;
  };
  const ohne = await lauf(false);
  assert.equal(ohne.gezogen, 2, 'ohne Castle: Lv2 → 2 Karten');
  const mit = await lauf(true);
  assert.equal(mit.gezogen, 1, 'mit Castle: Lv1 → 1 Karte');
  assert.match(mit.frage, /draw 1 card\b/);
});

test('Albrecht: ein Double Spell, dessen aktuelle Stufe 0 ist, bietet nichts an (Lv1 + Castle)', async () => {
  const albrecht = require('../cards/effects/albrecht-the-nerd');
  const t = neu(['"Deadly Poison"']);   // Lv1, Magic Arts + Support Magic
  const name = t.gs.players[0].hand[0];
  assert.equal(karte(name).level, 1);
  t.castle(1);   // Support Magic: Lv1 → 0
  const inst = t.e._trackCard('Albrecht, the Nerd', 0, 'support', 0, 0);
  let gefragt = 0;
  t.e.promptGeneric = async () => { gefragt++; return { confirmed: true }; };
  await albrecht.hooks.onDraw({ _engine: t.e, cardOwner: 0, playerIdx: 0, card: inst, drawnCardName: name });
  assert.equal(gefragt, 0);
});

test('Ancient Guardian Statue: Handkopie zählt als Zusatzaktion bei AKTUELLER Stufe 0 (Heal Lv1 + Castle = 0), nicht bei Lv2→1', () => {
  const statue = require('../cards/effects/ancient-guardian-statue');
  const prüfe = (spell, mitCastle) => {
    const t = neu([spell]);
    if (mitCastle) t.castle(1);
    const inst = t.e._trackCard('Ancient Guardian Statue', 0, 'support', 0, 0);
    inst.faceDown = false;
    t.gs.players[0]._handStatueLink = { 0: inst.id };
    return statue.handCopyAdditionalAction(t.e, 0, 0, { source: 'Ancient Guardian Statue', instId: inst.id });
  };
  assert.equal(karte('Heal').level, 1);
  assert.equal(prüfe('Heal', false), false, 'ohne Castle: Lv1');
  assert.equal(prüfe('Heal', true), true, 'mit Castle: aktuelle Stufe 0');
  assert.equal(prüfe('Healing Melody', true), false, 'Lv2 − 1 = 1');
});

test('Ancient Guardian Statue: Zugende senkt nicht weiter, wenn die aktuelle Stufe schon 0 ist (Castle)', async () => {
  const statue = require('../cards/effects/ancient-guardian-statue');
  const t = neu(['Heal']);
  t.castle(1);
  const inst = t.e._trackCard('Ancient Guardian Statue', 0, 'support', 0, 0);
  inst.faceDown = false;
  t.gs.players[0]._handStatueLink = { 0: inst.id };
  let gezeigt = 0;
  t.e.showTriggeredEffect = async () => { gezeigt++; };
  await statue.hooks.onTurnEnd({ card: inst, _engine: t.e, activePlayer: 0 });
  assert.equal(gezeigt, 0);
  assert.equal((t.gs.players[0]._handLevelOffsetsTransient || {})[0] || 0, 0);
});

test('Anti Magic (Bubbles-Vorhersage): Spell-Schaden gegen magic_immune Lv1 — Healing Melody Lv2 wird mit Castle zu Lv1 und damit geblockt', async () => {
  const bubbles = require('../cards/effects/bubbles-the-bouncy-bunny');
  const lauf = async (mitCastle) => {
    const t = neu();
    if (mitCastle) t.castle(1);
    const hero = t.gs.players[0].heroes[0];
    hero.hp = 50; hero.buffs = { magic_immune: { level: 1, source: 'Anti Magic' } };
    const inst = t.e._trackCard('Cute Dog', 0, 'support', 0, 0); inst.zone = 'support';
    let warnung = 'unbefragt';
    t.e.promptGeneric = async (pi, cfg) => { warnung = cfg.warning; return { cancelled: true }; };
    t.e._reaktionGesperrt = () => false;
    t.e.schlagTrifftZiel = () => false;
    await bubbles.hooks.beforeCreatureDamageBatch({ _engine: t.e, gameState: t.gs, cardOwner: 0, attachedHero: hero, cardHeroIdx: 0,
      entries: [{ inst, amount: 100, type: 'spell', source: { name: 'Healing Melody', owner: 1 } }] });
    return warnung;
  };
  assert.match(await lauf(false), /defeat/, 'ohne Castle: Lv2 > 1 — der Schaden käme an (tödlich)');
  assert.equal(await lauf(true), undefined, 'mit Castle: Lv1 ≤ 1 — geblockt, keine Todeswarnung');
});

test('CPU-Bilanz: kreaturGeschuetztVor rechnet Anti Magic mit der aktuellen Spell-Stufe', () => {
  const { kreaturGeschuetztVor } = require('../cards/effects/_kreaturen-bilanz');
  const lauf = (mitCastle) => {
    const t = neu();
    if (mitCastle) t.castle(0);
    const inst = t.e._trackCard('Cute Dog', 1, 'support', 0, 0); inst.zone = 'support';
    inst.counters = { ...(inst.counters || {}), buffs: { magic_immune: { level: 1, source: 'Anti Magic' } } };
    return kreaturGeschuetztVor(t.e, { name: 'Healing Melody', owner: 0 }, inst, 'damage', { amount: 50, damageType: 'spell' });
  };
  const ohne = lauf(false), mit = lauf(true);
  assert.notEqual(ohne.grund, 'Anti Magic', 'ohne Castle: Lv2 > Anti-Magic-Stufe 1');
  assert.equal(mit.geschuetzt, true);
  assert.equal(mit.grund, 'Anti Magic', 'mit Castle: Lv1 ≤ 1');
});

test('Beato: „level 1 Spells" gilt für die aktuelle Stufe (Healing Melody Lv2 + Castle)', () => {
  const beato = require('../cards/effects/beato-the-butterfly-witch');
  const t = neu();
  const hm = karte('Healing Melody');
  assert.equal(beato.bypassLevelReq(t.gs, 0, 0, hm, t.e), false);
  t.castle(1);
  assert.equal(beato.bypassLevelReq(t.gs, 0, 0, hm, t.e), true);
  const kreatur = (raw.cards || raw).find(c => c.cardType === 'Creature' && c.level === 1);
  assert.equal(beato.bypassLevelReq(t.gs, 0, 0, kreatur, t.e), true, 'Kreaturen: gedruckte Stufe');
});

test('Quelltexte: umgestellte Skripte lesen die Stufe über die Engine; „original level"-Stellen bleiben markiert', () => {
  for (const [f, muster] of [
    ['_area-shared', /aktuelleStufe/], ['aquanian-orkallion', /aktuelleStufe/], ['aurora-borealis', /aktuelleStufe/], ['albrecht-the-nerd', /aktuelleStufe/],
    ['ancient-guardian-statue', /aktuelleStufe/], ['anti-magic', /aktuelleStufe/], ['beato-the-butterfly-witch', /aktuelleStufe/], ['_kreaturen-bilanz', /aktuelleStufe/],
    ['bubbles-the-bouncy-bunny', /_spellLevelAlsQuelle/],
  ]) assert.match(lies(`cards/effects/${f}.js`), muster, f);
  assert.match(lies('cards/effects/_second-target-shared.js'), /cfg\.stufe === 'original'\s*\?\s*engine\.originalStufe\(spellData\)/);
});
