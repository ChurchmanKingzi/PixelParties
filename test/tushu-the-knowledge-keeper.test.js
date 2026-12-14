'use strict';
// Tushu, the Knowledge Keeper: Heldeneffekt (1x/Zug, einer von zwei Punkten).
//  • Vormerken: der NÄCHSTE Normale Spell des Zuges darf nach der Auflösung als „<Spell> Scroll Token" in eine freie Support Zone Tushus.
//  • Zünden: einen Scroll Token löschen und seinen Spell sofort als Zusatzaktion wirken, falls möglich (Abbruch = nichts passiert).
// Echte Engine: `_castSpellImmediately` (dieselbe Auflösung und derselbe Ticket-Weg wie beim Ausspielen).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/tushu-the-knowledge-keeper');

const CARD = 'Tushu, the Knowledge Keeper';
const cards = () => (require('../data/cards.json').cards || require('../data/cards.json'));
const karte = (n) => cards().find(c => c.name === n);

function neu({ hand = [], destruktion = 3 } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [...hand], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: ['X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'X8'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].heroes[0].name = CARD;
  gs.players[0].abilityZones[0][0] = ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'].slice(0, destruktion);
  gs.players[0].abilityZones[0][1] = ['Creativity'];
  gs.players[0].abilityZones[0][2] = ['Wisdom'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard(CARD, 0, 'hero', 0);
  const fragen = [];
  const antworten = { confirm: true, option: null, galerie: null };
  e.promptGeneric = async (pi, d) => {
    fragen.push(d);
    if (d.type === 'confirm') return { confirmed: antworten.confirm };
    if (d.type === 'optionPicker') return antworten.option ? { optionId: antworten.option } : { cancelled: true };
    if (d.type === 'cardGallery') return antworten.galerie ? { cardName: antworten.galerie } : { cancelled: true };
    return { cancelled: true };
  };
  e.wahl = (ziele) => { const z = ziele.find(x => x.owner === 1); return z ? [z.id] : []; };
  e._getCpuTargetResponse = async (ziele) => e.wahl(ziele) || [];
  const wirke = (name) => e._castSpellImmediately(0, 0, name, { fromZone: 'hand', pool: gs.players[0].hand, poolIndex: gs.players[0].hand.indexOf(name), by: 'test', alsZusatzaktion: false });
  const ctx = () => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0 });
  const tokens = () => e.cardInstances.filter(c => c.counters?._scrollToken && c.zone === 'support');
  return { e, gs, events, fragen, antworten, wirke, ctx, tokens };
}

test('Kartendaten: Bullets, Normal Spell, PP MSCH, Skript-Vertrag', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Hero'); assert.equal(k.hp, 400); assert.equal(k.atk, 40); assert.equal(k.setID, 'PP MSCH');
  assert.equal(k.startingAbility1, 'Creativity'); assert.equal(k.startingAbility2, 'Wisdom');
  assert.ok(/\n\* The next time you play a Normal Spell this turn/.test(k.effect), 'echter Listenpunkt, „Normal Spell" (ohne das redundante „Non-Creature", 14.12.2026)');
  assert.ok(/\n\* You may delete a Scroll Token/.test(k.effect));
  assert.ok(!/\n- /.test(k.effect), 'keine Spiegelstriche');
  assert.equal(S.heroEffect, true);
  assert.deepEqual(S.activeIn, ['hero']);
});

test('Vormerken, dann ein Normaler Spell: er wird zum „… Scroll Token" in Tushus freier Zone (keine Ablage, keine Kreatur)', async () => {
  const t = neu({ hand: ['Fireball'] });
  t.antworten.option = 'scroll_place';
  assert.equal(S.canActivateHeroEffect(t.ctx()), true);
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(t.gs.players[0]._tushuScroll.turn, 3);
  await t.wirke('Fireball');
  assert.equal(t.fragen.filter(f => f.type === 'confirm').length, 1, 'genau eine „may"-Frage');
  const tok = t.tokens();
  assert.equal(tok.length, 1);
  assert.equal(tok[0].name, 'Fireball');
  assert.equal(tok[0].heroIdx, 0);
  const cd = t.e.getEffectiveCardData(tok[0]);
  assert.equal(cd.name, 'Fireball Scroll Token');
  assert.equal(cd.cardType, 'Token');
  assert.equal(cd.scrollSpell, 'Fireball');
  assert.equal(t.e.isTokenCard(tok[0]), true);
  assert.ok(!/Creature/.test(cd.cardType), 'zählt nicht als Kreatur');
  assert.equal(t.gs.players[0].discardPile.includes('Fireball'), false, 'ersetzt die Ablage');
  assert.equal(t.gs.players[0].hand.includes('Fireball'), false);
  assert.ok(t.gs.players[0].supportZones[0].some(z => z.includes('Fireball')), 'Name steht in der Support Zone');
  assert.equal(t.gs.players[0]._tushuScroll, undefined, 'Vormerkung verbraucht');
});

test('Abgelehnt: „das nächste Mal" ist trotzdem verbraucht — der nächste Spell geht normal in die Ablage', async () => {
  const t = neu({ hand: ['Fireball', 'Fireball'] });
  t.antworten.option = 'scroll_place';
  await S.onHeroEffect(t.ctx());
  t.antworten.confirm = false;
  await t.wirke('Fireball');
  assert.equal(t.tokens().length, 0);
  assert.equal(t.gs.players[0].discardPile.filter(n => n === 'Fireball').length, 1);
  t.antworten.confirm = true;
  await t.wirke('Fireball');
  assert.equal(t.tokens().length, 0, 'zweiter Spell: keine Vormerkung mehr');
  assert.equal(t.gs.players[0].discardPile.filter(n => n === 'Fireball').length, 2);
});

test('Die Vormerkung gilt nur in dem Zug, in dem sie gesetzt wurde', async () => {
  const t = neu({ hand: ['Fireball'] });
  t.antworten.option = 'scroll_place';
  await S.onHeroEffect(t.ctx());
  t.gs.turn = 5;
  await t.wirke('Fireball');
  assert.equal(t.tokens().length, 0);
  assert.equal(t.gs.players[0].discardPile.includes('Fireball'), true);
});

test('Nur Normale Spells zählen: eine Reaction/Area verbraucht die Vormerkung nicht', async () => {
  const t = neu();
  t.gs.players[0]._tushuScroll = { turn: 3, heroIdx: 0, feld: 0 };
  const hook = S.hooks.afterSpellResolved;
  const ticket = { token: null, ablageErwartet: () => true, kannNehmen: () => true, nimm() {} };
  for (const [sub, name] of [['Reaction', 'Fire Wall'], ['Area', 'Acid Rain'], ['Attachment', 'Berserk']]) {
    await hook({ ...t.ctx(), _buddy: ticket, casterIdx: 0, heroIdx: 0, spellName: name, spellCardData: { cardType: 'Spell', subtype: sub } });
    assert.ok(t.gs.players[0]._tushuScroll, `${sub}: Vormerkung bleibt`);
  }
  await hook({ ...t.ctx(), _buddy: ticket, casterIdx: 0, heroIdx: 0, spellName: 'Archer', spellCardData: { cardType: 'Creature', subtype: 'Normal' } });
  assert.ok(t.gs.players[0]._tushuScroll, 'eine Kreatur ist kein Spell');
  await hook({ ...t.ctx(), _buddy: ticket, casterIdx: 1, heroIdx: 0, spellName: 'Fireball', spellCardData: { cardType: 'Spell', subtype: 'Normal' } });
  assert.ok(t.gs.players[0]._tushuScroll, 'der Gegner spielt nicht „du"');
});

test('Zünden: Token löschen, Spell sofort wirken (Zusatzaktion), Karte landet danach in der Ablage', async () => {
  const t = neu({ hand: ['Fireball'] });
  t.antworten.option = 'scroll_place';
  await S.onHeroEffect(t.ctx());
  await t.wirke('Fireball');
  assert.equal(t.tokens().length, 1);
  const hpVorher = t.gs.players[1].heroes[0].hp;
  t.gs.turn = 4;   // neuer Zug: der Einsatz ist wieder frei
  t.gs.players[0].heroes[0].hp = 600;
  t.antworten.option = 'scroll_cast';
  assert.equal(S.canActivateHeroEffect(t.ctx()), true);
  const r = await S.onHeroEffect(t.ctx());
  assert.equal(r, true);
  assert.equal(t.tokens().length, 0, 'Token gelöscht');
  assert.ok(t.gs.players[1].heroes[0].hp < hpVorher, 'Fireball wurde gewirkt');
  assert.equal(t.gs.players[0].deletedPile.includes('Fireball'), false, 'der Spell wurde aus dem Gelöscht-Stapel gewirkt');
  assert.equal(t.gs.players[0].discardPile.filter(n => n === 'Fireball').length, 1, 'danach in der Ablage');
});

test('Zünden, aber in der Zielwahl abgebrochen: nichts ist passiert (Token liegt wieder da, Einsatz frei)', async () => {
  const t = neu({ hand: ['Fireball'] });
  t.antworten.option = 'scroll_place';
  await S.onHeroEffect(t.ctx());
  await t.wirke('Fireball');
  const slot = t.tokens()[0].zoneSlot;
  t.gs.turn = 4;
  t.antworten.option = 'scroll_cast';
  t.e.wahl = () => { t.e.gs._spellCancelled = true; return []; };
  const hp = t.gs.players[1].heroes[0].hp;
  const r = await S.onHeroEffect(t.ctx());
  assert.equal(r, false, 'kein Einsatz verbraucht');
  assert.equal(t.tokens().length, 1, 'Token ist zurück');
  assert.equal(t.tokens()[0].zoneSlot, slot, 'auf demselben Platz');
  assert.equal(t.gs.players[1].heroes[0].hp, hp);
  assert.equal(t.gs.players[0].deletedPile.includes('Fireball'), false);
  assert.equal(t.gs.players[0].discardPile.includes('Fireball'), false);
});

test('„Falls möglich": kann Tushu den Spell nicht wirken (Stufe zu niedrig), ist der Punkt nicht wählbar und nichts wird gelöscht', async () => {
  const t = neu({ hand: ['Boiling Oil'] });
  t.antworten.option = 'scroll_place';
  await S.onHeroEffect(t.ctx());
  await t.wirke('Boiling Oil');
  t.gs.turn = 4;
  t.gs.players[0].hand = ['Boiling Oil'];
  t.gs.players[0].abilityZones[0][0] = [];          // keine Destruction Magic mehr
  // alle freien Zonen belegen: Vormerken ist dann auch nicht möglich
  for (let z = 0; z < 3; z++) if (!t.gs.players[0].supportZones[0][z].length) t.gs.players[0].supportZones[0][z] = ['Archer'];
  assert.equal(t.e.getHeroEligibleActionCards(0, 0, null, {}).includes('Boiling Oil'), false, 'ohne Destruction Magic fehlt die Stufe');
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'weder Vormerken (keine freie Zone) noch Zünden (nicht wirkbar)');
  t.antworten.option = 'scroll_cast';
  assert.equal(await S.onHeroEffect(t.ctx()), false);
  assert.equal(t.tokens().length, 1, 'Token bleibt liegen');
});

test('Verlässt ein Scroll Token das Brett anders als durch Tushus Löschen (Zerstören), liegt die Karte in der ABLAGE ihres Besitzers', async () => {
  const t = neu({ hand: ['Fireball'] });
  t.antworten.option = 'scroll_place';
  await S.onHeroEffect(t.ctx());
  await t.wirke('Fireball');
  const tok = t.tokens()[0];
  await t.e.actionDestroyCard({ name: 'test', owner: 1 }, tok);
  assert.equal(t.tokens().length, 0);
  assert.equal(t.gs.players[0].discardPile.filter(n => n === 'Fireball').length, 1);
  assert.equal(t.gs.players[0].deletedPile.includes('Fireball'), false);
});

test('Ohne Scroll Token löst der Klick auf Tushu direkt Punkt 1 aus — kein Auswahlfenster (14.12.2026)', async () => {
  const t = neu({ hand: ['Fireball'] });
  t.antworten.option = null;   // würde das Auswahlfenster abbrechen
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(t.fragen.filter(f => f.type === 'optionPicker').length, 0, 'keine Auswahl');
  assert.equal(t.gs.players[0]._tushuScroll.turn, 3);
});

test('Puzzle-Editor: ein Normal Spell in Tushus Support Zone wird zum Scroll Token, anderes bleibt unberührt', () => {
  const t = neu();
  t.gs.players[0].supportZones[0][1] = ['Fireball'];
  const inst = t.e._trackCard('Fireball', 0, 'support', 0, 1);
  assert.equal(S.puzzleSupportKarte(t.e, inst), true);
  assert.equal(t.e.getEffectiveCardData(inst).name, 'Fireball Scroll Token');
  assert.equal(t.tokens().length, 1);
  const kreatur = t.e._trackCard('Archer', 0, 'support', 0, 2);
  assert.equal(S.puzzleSupportKarte(t.e, kreatur), false);
  assert.ok(!kreatur.counters._scrollToken);
});
