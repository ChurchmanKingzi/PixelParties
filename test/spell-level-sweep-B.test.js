'use strict';
// Stufen-Regel (Spielgestalter 16.12.2026), Teil-Sweep B: Effekte, die die Stufe eines SPELLS für eine Spielwirkung lesen, nehmen die AKTUELLE Stufe
// (Castle of the Light Brigade: Support-Magic-Spells −1), nicht die gedruckte. Gedruckt bleibt es nur bei „original level" und bei Kreaturen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const CASTLE = 'Castle of the Light Brigade';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (f) => fs.readFileSync(path.join(__dirname, '..', 'cards', 'effects', f + '.js'), 'utf8');

function neu() {
  const leer = () => [[], [], []];
  const held = (n) => [{ name: n, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [], heroes: held('Saya, the Plant Princess'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held('Held B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._trackCard('Saya, the Plant Princess', 0, 'hero', 0); e._trackCard('Held B', 1, 'hero', 0);
  const t = { e, gs };
  t.castle = (seite = 0) => { gs.areaZones[seite].push(CASTLE); const i = e._trackCard(CASTLE, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  return t;
}

// „Cure": Support Magic Lv1 — mit Castle aktuell Lv0.
test('Testkarte: Cure ist ein Support-Magic-Spell Lv1', () => {
  const c = karte('Cure');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.level, 1); assert.equal(c.spellSchool1, 'Support Magic');
});

test('Divine Gift of Magic: ein Spell, dessen AKTUELLE Stufe 0 ist, ist kein Ziel (Senkung wäre wirkungslos)', () => {
  const script = require('../cards/effects/divine-gift-of-magic');
  const t = neu();
  t.gs.players[0].hand = ['Divine Gift of Magic', 'Cure'];
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), true, 'ohne Castle: Cure Lv1 ist Ziel');
  t.castle(1);
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), false, 'mit Castle: Cure ist Lv0 — kein Ziel');
  t.gs.players[0].hand.push('Healing Melody');   // Support Magic Lv2 → Lv1
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), true, 'Healing Melody ist mit Castle noch Lv1');
});

test('Future Tech Magic Modifier: Spells mit aktueller Stufe 0 sind nicht wählbar', () => {
  const script = require('../cards/effects/future-tech-magic-modifier');
  const t = neu();
  t.gs.players[0].hand = ['Cure'];
  assert.equal(script.canActivate(t.gs, 0, t.e), true);
  t.castle(0);
  assert.equal(script.canActivate(t.gs, 0, t.e), false, 'Cure ist mit Castle Lv0');
  t.gs.players[0].hand.push('Healing Melody');
  assert.equal(script.canActivate(t.gs, 0, t.e), true);
});

test('Invader from the Cosmic Depths: „Lv 0–4 Spell abwerfen" und 80 × Stufe nehmen die aktuelle Stufe der Handkopie', () => {
  const script = require('../cards/effects/invader-from-the-cosmic-depths');
  const t = neu();
  const inst = t.e._trackCard('Invader from the Cosmic Depths', 0, 'support', 0, 0);
  const ctx = { _engine: t.e, card: inst };
  t.gs.players[0].hand = ['Cure'];
  assert.equal(script.canActivateCreatureEffect(ctx), true, 'ohne Castle: Cure Lv1');
  t.castle(1);
  assert.equal(script.canActivateCreatureEffect(ctx), true, 'mit Castle: Cure Lv0 — auch Level 0 darf abgeworfen werden (Nr. 110)');
  t.e._cpuPlayerIdx = 0;
  assert.equal(script.canActivateCreatureEffect(ctx), false, 'die CPU wirft nichts für 0 Schaden ab');
  t.gs.players[0].hand.push('Healing Melody');
  assert.equal(script.canActivateCreatureEffect(ctx), true);
  // Attacks bleiben bei der gedruckten Stufe
  const t2 = neu(); t2.castle(1);
  const atk = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level >= 1 && c.level <= 4);
  t2.gs.players[0].hand = [atk.name];
  const inst2 = t2.e._trackCard('Invader from the Cosmic Depths', 0, 'support', 0, 0);
  assert.equal(script.canActivateCreatureEffect({ _engine: t2.e, card: inst2 }), true, 'Attack: gedruckte Stufe');
});

test('Friendship / Lizbeth / Magic Mirror: Stufe über aktuelleStufe bzw. spellStufeImFlug statt cd.level', () => {
  assert.match(lies('friendship'), /engine\.aktuelleStufeFuerFilter\(cardData/);
  assert.match(lies('lizbeth-the-reaper-of-the-light'), /engine\.aktuelleStufeFuerFilter\(cardData/);
  assert.match(lies('magic-mirror'), /engine\.spellStufeImFlug\(sourceCd, sourceInfo, ownerIdx\)/);
});

test('Magic Mirror: spellStufeImFlug liefert für einen Support-Spell im Flug die um 1 gesenkte Stufe (Pollution Tokens = aktuelle Stufe)', () => {
  const t = neu();
  const hm = karte('Healing Melody');
  assert.equal(t.e.spellStufeImFlug(hm, { name: 'Healing Melody', owner: 1 }, 0), 2);
  t.castle(0);
  assert.equal(t.e.spellStufeImFlug(hm, { name: 'Healing Melody', owner: 1 }, 0), 1);
});

test('Friendship: der Filter nutzt die aktuelle Stufe (Lv-0-Spells brauchen keine Heldenprüfung)', () => {
  const t = neu();
  t.e.abilityStapelEintrag = () => ({ namen: ['Friendship', 'Friendship'] });   // Friendship Lv2: keine Lv1-Beschränkung
  let filter = null;
  t.e.registerAdditionalActionType = (_id, cfg) => { filter = cfg.filter; };
  t.e.grantAdditionalAction = () => {};
  const fr = require('../cards/effects/friendship');
  const ctx = { _engine: t.e, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0, cardOriginalOwner: 0, gameState: t.gs, attachedHero: t.gs.players[0].heroes[0], card: { id: 'x', name: 'Friendship', owner: 0, heroIdx: 0 } };
  const hooks = fr.hooks || {};
  const start = hooks.onGameStart || hooks.onPlay || hooks.onTurnStart;
  assert.ok(start, 'Friendship hat einen Registrierungs-Hook');
  try { start(ctx); } catch { /* nur die Registrierung zählt */ }
  assert.ok(filter, "Filter registriert");
  t.gs.players[0].heroes[0].statuses.frozen = true;           // gefrorener Held: Stufe ≥ 1 verboten …
  assert.equal(filter(karte('Healing Melody'), { heroIdx: 0 }), false, 'Lv2 mit gefrorenem Helden: nicht erlaubt');
  t.castle(1);
  assert.equal(filter(karte('Cure'), { heroIdx: 0 }), true, 'Cure ist mit Castle Lv0: keine Heldenprüfung');
});
