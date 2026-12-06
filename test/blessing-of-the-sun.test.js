'use strict';
// Blessing of the Sun: Hand-Reaktion gegen Karten/Effekte des Gegners, die eine Ability des Spielers betreffen (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/blessing-of-the-sun');
const Ladybug = require('../cards/effects/cybug-ladybug');

const NAME = 'Blessing of the Sun';
const cards = require('../data/cards.json');
const karte = (n) => (cards.cards || cards).find(c => c.name === n);

/** Spieler 0 = Segen (Hand), Ability-Zonen von Held 0: Zone 0 = Support Magic (Wirker), Zone 1 = Fighting ×2, Zone 2 = Leadership. Spieler 1 = Gegner. */
function neu({ hand = [NAME], antwort = true, gegnerHand = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = () => [0, 1, 2].map(i => ({ name: i === 0 ? 'Held' : null, hp: i === 0 ? 400 : 0, maxHp: 400, atk: 0, baseAtk: 0, statuses: {} }));
  const ab0 = [[['Support Magic', 'Support Magic'], ['Fighting', 'Fighting'], ['Leadership']], leer(), leer()];
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], players: [
    { username: 'Ich', socketId: null, hand: [...hand], heroes: hs(), abilityZones: ab0, supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's1', hand: [...gegnerHand], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  const fragen = [];
  e.promptGeneric = async (pi, cfg) => { fragen.push({ pi, cfg }); return antwort; };
  e._confirmSaidYes = (r) => !!r && !r.cancelled;
  const t = { e, gs, fragen };
  t.sm = [0, 1].map(i => e._trackCard('Support Magic', 0, 'ability', 0, 0));
  t.fight = [0, 1].map(() => e._trackCard('Fighting', 0, 'ability', 0, 1));
  t.lead = [e._trackCard('Leadership', 0, 'ability', 0, 2)];
  return t;
}
const gegnerQuelle = { name: 'The Yeeting', owner: 1 };

test('Kartendaten: Spell/Reaction, Level 0, Text ohne Abwurf-Zusatz', () => {
  const k = karte(NAME);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 0);
  assert.equal(k.effect, "Play this card immediately when 1 or more of your Abilities would be affected by an opponent's card or effect. Negate any effects that card or effect would have on your Abilities.");
  assert.equal(S.isAbilityShieldReaction, true);
});

test('Zerstören durch den Gegner: Segen gespielt → Ability bleibt, Karte in der Ablage', async () => {
  const t = neu();
  await t.e.actionDestroyCard(gegnerQuelle, t.lead[0]);
  assert.equal(t.lead[0].zone, 'ability', 'Ability bleibt liegen');
  assert.equal(t.gs.players[0].hand.length, 0);
  assert.deepEqual(t.gs.players[0].discardPile, [NAME]);
  assert.equal(t.fragen.length, 1);
  assert.equal(t.fragen[0].pi, 0);
});

test('Ablehnen: Ability wird entfernt, Karte bleibt auf der Hand', async () => {
  const t = neu({ antwort: false });
  await t.e.actionDestroyCard(gegnerQuelle, t.lead[0]);
  assert.notEqual(t.lead[0].zone, 'ability');
  assert.deepEqual(t.gs.players[0].hand, [NAME]);
  assert.equal(t.fragen.length, 1);
});

test('Eigene Karte / eigener Effekt: keine Frage, Ability geht wie gewohnt', async () => {
  const t = neu();
  await t.e.actionDestroyCard({ name: 'Eigene Quelle', owner: 0 }, t.lead[0]);
  assert.equal(t.fragen.length, 0);
  assert.notEqual(t.lead[0].zone, 'ability');
  assert.deepEqual(t.gs.players[0].hand, [NAME]);
});

test('Ohne Segen auf der Hand: keine Frage, normales Entfernen', async () => {
  const t = neu({ hand: [] });
  await t.e.actionDestroyCard(gegnerQuelle, t.lead[0]);
  assert.equal(t.fragen.length, 0);
  assert.notEqual(t.lead[0].zone, 'ability');
});

test('Ein Effekt, mehrere Abilities: EINE Frage, alle Wirkungen dieser Karte prallen ab; nach der Auflösung gilt der Schutz nicht mehr', async () => {
  const t = neu({ hand: [NAME, NAME] });
  await t.e.actionDestroyCard(gegnerQuelle, t.lead[0]);
  await t.e.actionDestroyCard(gegnerQuelle, t.fight[1]);
  assert.equal(t.fragen.length, 1, 'zweite Wirkung derselben Karte: kein neues Fenster');
  assert.equal(t.fight[1].zone, 'ability');
  assert.deepEqual(t.gs.players[0].hand, [NAME], 'nur EINE Kopie verbraucht');
  await t.e._flushSurpriseDrawChecks();
  await t.e.actionDestroyCard(gegnerQuelle, t.fight[1]);
  assert.equal(t.fragen.length, 2, 'neue Auflösung: neue Frage');
  assert.equal(t.fight[1].zone, 'ability');
  assert.deepEqual(t.gs.players[0].hand, []);
});

test('Abgelehnt gilt für die ganze Auflösung (keine zweite Frage), danach wird wieder gefragt', async () => {
  const t = neu({ antwort: false });
  await t.e.actionDestroyCard(gegnerQuelle, t.lead[0]);
  await t.e.actionDestroyCard(gegnerQuelle, t.fight[1]);
  assert.equal(t.fragen.length, 1);
  await t.e._flushSurpriseDrawChecks();
  const z = neu({ antwort: false });
  await z.e.actionDestroyCard(gegnerQuelle, z.lead[0]);
  await z.e._flushSurpriseDrawChecks();
  await z.e.actionDestroyCard(gegnerQuelle, z.fight[1]);
  assert.equal(z.fragen.length, 2);
});

test('Eigenes Fenster (mitEigenemTorFenster): ein ausgelöster Einzeleffekt beginnt ohne fremden Schutz', async () => {
  const t = neu({ hand: [NAME, NAME] });
  await t.e.actionDestroyCard(gegnerQuelle, t.lead[0]);
  await t.e.mitEigenemTorFenster(async () => { await t.e.actionDestroyCard(gegnerQuelle, t.fight[1]); });
  assert.equal(t.fragen.length, 2);
  assert.equal(t.gs.players[0].hand.length, 0);
  assert.equal(t.gs._blessingSchild[0], true, 'äußerer Schutz bleibt erhalten');
});

test('Abwerfen/Bewegen (Fire Bomb, Cybug LADYBUG: sendBoardCardToDiscard / discardAbilityTopCopy) und Quelle als Name + Besitzer', async () => {
  const t = neu();
  const ziel = t.e.getAbilityTargets(0).find(z => z.cardName === 'Fighting');
  await t.e.discardAbilityTopCopy(ziel, { source: 'Cybug LADYBUG', sourceOwner: 1 });
  assert.equal(t.fight[1].zone, 'ability');
  assert.equal(t.fragen.length, 1);
  assert.deepEqual(t.gs.players[0].discardPile, [NAME]);
});

test('Cybug LADYBUG: Segen hebt die Negation auf und schützt auch vor dem Abwurf', async () => {
  const t = neu({ gegnerHand: ['Magic Amethyst'] });
  t.e.promptEffectTarget = async (pi, ziele) => ziele.find(z => z.owner === 0)?.id;
  const ctx = { _engine: t.e, cardOwner: 1 };
  const r = await Ladybug.onSurpriseActivate(ctx, { activatorIdx: 0, cardName: 'Fighting', heroIdx: 0, zoneIdx: 1, heroOwner: 0 });
  assert.equal(r.negateEffect, false, 'Aktivierung läuft durch');
  assert.equal(t.fragen.length, 1);
  assert.equal(t.fight[1].zone, 'ability', 'gewählte Ability des Segen-Spielers bleibt');
  assert.deepEqual(t.gs.players[0].discardPile, [NAME]);
});

test('Cybug LADYBUG ohne Segen: Negation wie gehabt', async () => {
  const t = neu({ hand: [], gegnerHand: ['Magic Amethyst'] });
  t.e.promptEffectTarget = async (pi, ziele) => ziele.find(z => z.owner === 0)?.id;
  const r = await Ladybug.onSurpriseActivate({ _engine: t.e, cardOwner: 1 }, { activatorIdx: 0, cardName: 'Fighting', heroIdx: 0, zoneIdx: 1, heroOwner: 0 });
  assert.equal(r.negateEffect, true);
});
