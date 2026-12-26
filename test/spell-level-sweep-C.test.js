'use strict';
// Stufen-Regel (Spielgestalter 16.12.2026), Sweep Gruppe C: „Effekte, die nicht ausdrücklich ‚original level' sagen, schauen IMMER aufs aktuelle Level."
// Mit Castle of the Light Brigade auf dem Brett (Support-Magic-Spells −1) zählen Stealth (Spell im Flug), Trapping und Sabrina mit der AKTUELLEN Stufe.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const stealth = require('../cards/effects/stealth');
const trapping = require('../cards/effects/trapping');
const sabrina = require('../cards/effects/sabrina-the-psychic-witch');

const CASTLE = 'Castle of the Light Brigade';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);

function neu() {
  const leer = () => [[], [], []];
  const held = (n, m) => [{ name: n, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: m, hp: m ? 400 : 0, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [], heroes: held('Held A', 'Held A2'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held('Held B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._trackCard('Held A', 0, 'hero', 0); e._trackCard('Held A2', 0, 'hero', 1); e._trackCard('Held B', 1, 'hero', 0);
  const t = { e, gs };
  t.castle = (seite = 0) => { gs.areaZones[seite].push(CASTLE); const i = e._trackCard(CASTLE, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  t.faehigkeit = (seite, heroIdx, name, n) => { for (let k = 0; k < n; k++) { gs.players[seite].abilityZones[heroIdx][0].push(name); } e._trackCard(name, seite, 'ability', heroIdx, 0); };
  return t;
}

test('Datenlage: Healing Melody ist ein Support-Magic-Spell Lv2', () => {
  const c = karte('Healing Melody');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.level, 2); assert.equal(c.spellSchool1, 'Support Magic');
});

test('Stealth: ein Spell im Flug zählt mit seiner AKTUELLEN Stufe (Castle −1)', () => {
  const t = neu();
  t.faehigkeit(0, 0, 'Stealth', 1);                                // Stealth Lv1 schützt Held 0 von A, Held 1 ist ein anderes wählbares Ziel
  const info = { heroOwner: 0, heroIdx: 0, chooserIdx: 1, sourceData: karte('Healing Melody') };
  assert.equal(stealth.stealthLevel(t.e, 0, 0), 1);
  assert.equal(stealth.blocksTargeting(t.gs, t.e, { ...info }), false, 'Lv2-Spell: Stealth 1 deckt ihn nicht');
  t.castle(1);
  assert.equal(stealth.blocksTargeting(t.gs, t.e, { ...info }), true, 'mit Castle ist er Lv1: Stealth 1 deckt ihn');
  // Attack bleibt unverändert (gedruckte/wirksame Attack-Stufe, Castle senkt nur Support-Magic-Spells)
  const attack = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level === 2);
  assert.equal(stealth.blocksTargeting(t.gs, t.e, { ...info, sourceData: attack }), false);
});

test('Sabrina: die Stufe der Surprise im Deck ist die aktuelle (Castle −1) — ein Lv1-Opfer reicht jetzt für eine Lv2-Support-Surprise', () => {
  const t = neu();
  require('../cards/effects/aquatic-shield').canTelekinesisActivate = () => true;   // einzige Lv2-Support-Surprise; Sabrina bietet sie sonst nicht mehr an (ohne Wirkung, Entscheidung 236), hier geht es nur um die Stufe
  const surprise = (raw.cards || raw).find(c => c.cardType === 'Spell' && (c.subtype || '').toLowerCase() === 'surprise' && c.level === 2 && c.spellSchool1 === 'Support Magic')
    || karte('Aquatic Shield');
  assert.ok(surprise);
  // Opfer: eine Lv1-Kreatur auf Held 0
  const crea = (raw.cards || raw).find(c => c.cardType === 'Creature' && c.level === 1 && !c.subtype?.match(/Artifact/));
  t.gs.players[0].mainDeck = [surprise.name];
  t.gs.players[0].supportZones[0][0] = [crea.name];
  const inst = t.e._trackCard(crea.name, 0, 'support', 0, 0); inst.zone = 'support'; inst.turnPlayed = 0;
  const ctx = { _engine: t.e, cardOwner: 0, cardHeroIdx: 0 };
  const vorher = sabrina.canActivateHeroEffect(ctx);
  t.castle(0);
  const nachher = sabrina.canActivateHeroEffect(ctx);
  assert.equal(vorher, false, `${surprise.name} Lv2 > Kreatur Lv1`);
  assert.equal(nachher, true, `${surprise.name}: mit Castle liegt die Surprise auf Lv1, die Lv1-Kreatur genügt`);
});

test('Trapping: das Mana Absorbing Crystal (+1 nur für Spells in der Hand) verteuert Surprises im DECK nicht; Castle senkt sie', () => {
  const t = neu();
  const lv1 = (raw.cards || raw).find(c => c.cardType === 'Spell' && (c.subtype || '').toLowerCase() === 'surprise' && c.level === 1 && c.spellSchool1 === 'Magic Arts' && !c.spellSchool2);
  const lv2s = (raw.cards || raw).find(c => c.cardType === 'Spell' && (c.subtype || '').toLowerCase() === 'surprise' && c.level === 2 && c.spellSchool1 === 'Support Magic' || c.name === 'Aquatic Shield');
  const ctx = { _engine: t.e, cardHeroOwner: 0, cardHeroIdx: 0, cardController: 0, cardOwner: 0 };
  // Castle: Lv2-Support-Surprise im Deck zählt als Lv1
  t.gs.players[0].mainDeck = [lv2s.name];
  assert.equal(trapping.canFreeActivate(ctx, 1), false, 'Lv2 > 1');
  t.castle(1);
  assert.equal(trapping.canFreeActivate(ctx, 1), true, 'Castle: Lv2 − 1 = 1 ≤ 1');
  // Crystal in der Hand: Deck-Karte bleibt Lv1
  const t2 = neu();
  t2.gs.players[0].mainDeck = [lv1.name];
  t2.gs.players[0].hand = ['Mana Absorbing Crystal'];
  const crystal = t2.e._trackCard('Mana Absorbing Crystal', 0, 'hand', -1, -1);
  const ctx2 = { _engine: t2.e, cardHeroOwner: 0, cardHeroIdx: 0, cardController: 0, cardOwner: 0 };
  assert.equal(t2.e.effectiveCardLevel(karte(lv1.name), 0), 2, 'Gegenprobe: ohne Stapel-Angabe zählt der Handzuschlag des Kristalls');
  assert.equal(t2.e.aktuelleStufe(karte(lv1.name), 0, { pileSide: 'deck' }), 1, 'Deck: kein Handzuschlag');
  assert.equal(trapping.canFreeActivate(ctx2, 1), true);
});

test('Planet in a Bottle: die Galerie zeigt die AKTUELLE Stufe der Area je Fundort (Castle auf der Gegenseite; Handzuschlag nur in der Hand)', async () => {
  const planet = require('../cards/effects/planet-in-a-bottle');
  const t = neu();
  const area = 'Cottage at the Forest\'s Edge';              // Support-Magic-Area Lv1: mit Castle Lv0
  assert.equal(karte(area).level, 1);
  t.gs.players[0].mainDeck = [area];
  t.castle(1);
  let galerie = null;
  t.e.promptGeneric = async (pi, p) => { galerie = p.cards; return { cancelled: true }; };
  await planet.resolve(t.e, 0);
  assert.ok(galerie, 'Galerie wurde angeboten');
  const eintrag = galerie.find(g => g.name === area);
  assert.ok(eintrag, 'Area im Deck ist wählbar');
  assert.equal(eintrag.level, 0, 'Lv1 − 1 (Castle) = 0');
});
