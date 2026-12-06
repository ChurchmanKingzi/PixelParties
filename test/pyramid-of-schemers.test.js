'use strict';
// Pyramid of Schemers: variabler Goldpreis beim Ausspielen; beide Spieler dürfen einmal pro Zug eine Creature aus ihrer Ablage beschwören
// (Level/Bedingungen wie Necromancy, ohne Negation, mit Summoning Sickness); der Gegner darf jederzeit in seinem Zug den Preis zahlen und die Area ablegen.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/pyramid-of-schemers');

const cards = require('../data/cards.json');
const karte = (n) => (cards.cards || cards).find(c => c.name === n);

const NAME = 'Pyramid of Schemers';

/** Zwei Spieler, je 1 Held mit Summoning Magic Lv`sm`; Spieler 0 ist am Zug (Phase 2). */
function neu({ sm0 = 1, sm1 = 1, gold0 = 30, gold1 = 30, bezahlt = 12 } = {}) {
  const leer = () => [[], [], []];
  const held = (pre, sm) => [
    { name: `${pre}0`, hp: 300, maxHp: 300, atk: 10, baseAtk: 10, statuses: {} },
    { name: null, hp: 0 }, { name: null, hp: 0 },
  ];
  const faehig = (sm) => { const z = [leer(), leer(), leer()]; z[0] = Array.from({ length: Math.min(3, sm) }, () => ['Summoning Magic']).concat([[], [], []]).slice(0, 3); return z; };
  const spieler = (n, pre, sm, gold) => ({
    username: n, socketId: n === 'A' ? null : 's1', hand: [], heroes: held(pre, sm), abilityZones: faehig(sm),
    supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [], gold,
  });
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], areaZones: [[NAME], []], hoptUsed: {},
    players: [spieler('A', 'Ha', sm0, gold0), spieler('B', 'Hb', sm1, gold1)] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {};
  const events = []; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 1; e.showTriggeredEffect = async () => {};
  const inst = e._trackCard(NAME, 0, 'area', -1, -1);
  inst.counters = { ...(inst.counters || {}), _pyramidPaid: bezahlt };
  return { e, gs, events, inst };
}

/** Prompts beantworten: `antw` = { optionPicker, cardGallery, zonePick } (Funktionen oder Werte); protokolliert jede Frage. */
function antworten(t, antw = {}) {
  const fragen = [];
  t.e.promptGeneric = async (pi, cfg) => {
    fragen.push({ pi, cfg });
    const a = antw[cfg.type];
    return typeof a === 'function' ? a(cfg, pi) : a;
  };
  return fragen;
}
const mitCavalry = (t, pi = 0) => { t.gs.players[pi].discardPile.push('Cavalry'); };
const aktivieren = (t, pi) => t.e.activateAreaEffect(pi, 0, NAME);
const eintrag = (t, pi) => t.e.getActivatableAreas(pi).find(a => a.areaName === NAME);

test('Kartendaten: Spell/Area Lv1 Summoning Magic, Text nach Spielgestalter-Vorgabe', () => {
  const k = karte(NAME);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Area'); assert.equal(k.level, 1);
  assert.equal(k.spellSchool1, 'Summoning Magic');
  assert.match(k.effect, /^Pay any amount of Gold when you play this card\./);
  assert.match(k.effect, /once per turn choose a Creature from their discard pile and summon it with one of their Heroes as an additional Action/);
  assert.match(k.effect, /Your opponent may at any time during their turn pay the same amount of Gold you spent to send this card to the discard pile\./);
});

test('Preis: Regler 0…Gold, bezahlt wird VOR dem Platzieren, der Betrag steht auf der Area und als Abzeichen', async () => {
  const t = neu({ gold0: 20 });
  t.e._untrackCard(t.inst.id); t.gs.areaZones[0] = [];   // die vorbereitete Area der Testwelt weg: gespielt wird aus der Hand
  const hand = t.e._trackCard(NAME, 0, 'hand', -1, -1);
  const fragen = antworten(t, { optionPicker: { optionId: '7' } });
  const r = await S.payActivationCost({ _engine: t.e, cardOwner: 0, card: hand, cardName: NAME });
  assert.notEqual(r, false);
  assert.equal(fragen.length, 1);
  const cfg = fragen[0].cfg;
  assert.equal(cfg.renderAs, 'slider'); assert.equal(cfg.sliderMin, 0); assert.equal(cfg.sliderMax, 20); assert.equal(cfg.cancellable, true);
  assert.deepEqual(cfg.options.slice(0, 3).map(o => o.label), ['Pay 0 Gold', 'Pay 1 Gold', 'Pay 2 Gold'], 'aufsteigende Zahlenreihe für den CPU-Lernkanal');
  assert.equal(t.gs.players[0].gold, 13);
  assert.equal(hand.counters._pyramidPaid, 7);
  await S.hooks.onPlay({ _engine: t.e, cardOwner: 0, card: hand, cardZone: 'hand', playedCard: hand, cardName: NAME });
  assert.deepEqual(t.gs.areaZones[0], [NAME]);
  assert.equal(hand.zone, 'area');
  assert.equal(t.e.getAreaBadges()[0], '🪙7');
  assert.equal(t.e.getAreaBadges()[1], null);
});

test('Preis: Abbruch gibt false zurück (Karte bleibt auf der Hand, nichts bezahlt); ohne Gold keine Frage, Preis 0', async () => {
  const t = neu({ gold0: 20 });
  const hand = t.e._trackCard(NAME, 0, 'hand', -1, -1);
  antworten(t, { optionPicker: { cancelled: true } });
  assert.equal(await S.payActivationCost({ _engine: t.e, cardOwner: 0, card: hand }), false);
  assert.equal(t.gs.players[0].gold, 20);
  const t2 = neu({ gold0: 0 });
  const h2 = t2.e._trackCard(NAME, 0, 'hand', -1, -1);
  const fragen = antworten(t2, {});
  await S.payActivationCost({ _engine: t2.e, cardOwner: 0, card: h2 });
  assert.equal(fragen.length, 0);
  assert.equal(h2.counters._pyramidPaid, 0);
});

test('Besitzer: Klick gibt NUR den Summon — keine Auswahl; Held/Zone/Creature aus der Ablage, Summoning Sickness, Zusatzaktion', async () => {
  const t = neu(); mitCavalry(t);
  assert.equal(eintrag(t, 0).canActivate, true);
  const fragen = antworten(t, { cardGallery: (cfg) => ({ cardName: 'Cavalry' }), zonePick: (cfg) => ({ heroIdx: cfg.zones[0].heroIdx, slotIdx: cfg.zones[0].slotIdx, owner: cfg.zones[0].owner }) });
  const gemeldet = [];
  t.e.meldeBeschwoerungAlsAktion = async (...a) => { gemeldet.push(a); };
  assert.equal(await aktivieren(t, 0), true);
  assert.ok(!fragen.some(f => f.cfg.type === 'optionPicker'), 'keine Wahl Summon/Pay Up für den Besitzer');
  assert.ok(fragen.some(f => f.cfg.type === 'cardGallery'));
  const onBoard = t.gs.players[0].supportZones.flat(2);
  assert.ok(onBoard.includes('Cavalry'), 'Cavalry liegt auf dem Brett');
  assert.deepEqual(t.gs.players[0].discardPile, [], 'aus der Ablage genommen');
  const inst = t.e.cardInstances.find(c => c.name === 'Cavalry' && c.zone === 'support');
  assert.ok(inst, 'Instanz getrackt');
  assert.equal(inst.turnPlayed, t.gs.turn, 'frisch beschworen → Summoning Sickness (Spielzug als turnPlayed)');
  assert.equal(gemeldet.length, 1, 'als Zusatzaktion gemeldet');
  assert.equal(t.gs.hoptUsed[`pyramid-of-schemers:${t.inst.id}:0`], 3, 'Einmal pro Zug und Spieler');
  assert.equal(eintrag(t, 0).canActivate, false, 'zweiter Summon in dieser Runde nicht möglich');
});

test('Einmal pro Zug: auch mit weiteren Creatures in der Ablage nur eine Beschwörung; im nächsten Zug wieder frei', async () => {
  const t = neu(); t.gs.players[0].discardPile.push('Cavalry', 'Cavalry');
  antworten(t, { cardGallery: { cardName: 'Cavalry' }, zonePick: (cfg) => ({ heroIdx: cfg.zones[0].heroIdx, slotIdx: cfg.zones[0].slotIdx, owner: cfg.zones[0].owner }) });
  assert.equal(await aktivieren(t, 0), true);
  assert.equal(await aktivieren(t, 0), false);
  assert.equal(t.gs.players[0].discardPile.length, 1);
  t.gs.turn = 5;   // nächster eigener Zug
  assert.equal(eintrag(t, 0).canActivate, true);
});

test('Abbruch in der Zonenwahl verbraucht das Einmal-pro-Zug nicht', async () => {
  const t = neu(); mitCavalry(t);
  antworten(t, { cardGallery: { cardName: 'Cavalry' }, zonePick: null });
  await aktivieren(t, 0);
  assert.equal(t.gs.hoptUsed[`pyramid-of-schemers:${t.inst.id}:0`], undefined);
  assert.deepEqual(t.gs.players[0].discardPile, ['Cavalry']);
});

test('Level/Bedingungen wie bei Necromancy: ohne Summoning Magic Lv1 gibt es keinen Kandidaten; Lv2-Creature braucht Lv2', async () => {
  const t = neu({ sm0: 0 }); mitCavalry(t);
  assert.equal(eintrag(t, 0).canActivate, false, 'Held ohne die Schule kann Lv1 nicht beschwören');
  const t2 = neu({ sm0: 1 }); t2.gs.players[0].discardPile.push('Ankhota, the Burier');
  assert.equal(eintrag(t2, 0).canActivate, false, 'Lv2 mit Summoning Magic 1 nicht');
  const t3 = neu({ sm0: 2 }); t3.gs.players[0].discardPile.push('Ankhota, the Burier');
  assert.equal(eintrag(t3, 0).canActivate, true, 'mit Summoning Magic 2 schon');
  const t4 = neu(); t4.gs.players[0].discardPile.push('Hook-Up Haunting');
  assert.equal(eintrag(t4, 0).canActivate, true, 'Lv1-Creature ok');
});

test('Gesperrte Beschwörung (summonLocked) und gefrorener Held: kein Summon', async () => {
  const t = neu(); mitCavalry(t); t.gs.players[0].summonLocked = true;
  assert.equal(eintrag(t, 0).canActivate, false);
  const t2 = neu(); mitCavalry(t2); t2.gs.players[0].heroes[0].statuses.frozen = { duration: 2 };
  assert.equal(eintrag(t2, 0).canActivate, false);
});

test('Gegner (Spieler 1) im eigenen Zug: Auswahl mit BEIDEN Optionen, wenn Summon und Pay Up gültig sind', async () => {
  const t = neu(); mitCavalry(t, 1); t.gs.activePlayer = 1;
  assert.equal(eintrag(t, 1).canActivate, true);
  const fragen = antworten(t, { optionPicker: { cancelled: true } });
  await t.e.activateAreaEffect(1, 0, NAME);   // Abbruch der Wahl
  const cfg = fragen[0].cfg;
  assert.deepEqual(cfg.options.map(o => o.id), ['summon', 'pay']);
  assert.match(cfg.options[1].label, /12 Gold/);
  assert.equal(cfg.cancellable, true);
  assert.equal(t.gs.players[1].gold, 30, 'Abbruch kostet nichts');
  assert.deepEqual(t.gs.areaZones[0], [NAME]);
});

test('Gegner: nur „Pay Up", wenn keine taugliche Creature in der Ablage — und auch dann wird gefragt', async () => {
  const t = neu(); t.gs.activePlayer = 1;
  const fragen = antworten(t, { optionPicker: { optionId: 'pay' } });
  assert.equal(await t.e.activateAreaEffect(1, 0, NAME), true);
  assert.deepEqual(fragen[0].cfg.options.map(o => o.id), ['pay']);
  assert.equal(t.gs.players[1].gold, 18, '12 Gold bezahlt');
  assert.deepEqual(t.gs.areaZones[0], [], 'Area weg');
  assert.deepEqual(t.gs.players[0].discardPile, [NAME], 'in die Ablage ihres Besitzers');
});

test('Gegner: nur „Summon", wenn das Gold nicht reicht', async () => {
  const t = neu({ gold1: 11 }); mitCavalry(t, 1); t.gs.activePlayer = 1;
  const fragen = antworten(t, { optionPicker: { optionId: 'summon' }, cardGallery: { cardName: 'Cavalry' }, zonePick: (cfg) => ({ heroIdx: cfg.zones[0].heroIdx, slotIdx: cfg.zones[0].slotIdx, owner: cfg.zones[0].owner }) });
  assert.equal(await t.e.activateAreaEffect(1, 0, NAME), true);
  assert.deepEqual(fragen[0].cfg.options.map(o => o.id), ['summon']);
  assert.ok(t.gs.players[1].supportZones.flat(2).includes('Cavalry'), 'der Gegner beschwört aus SEINER Ablage mit SEINEM Helden');
  assert.deepEqual(t.gs.areaZones[0], [NAME], 'die Area bleibt');
  assert.equal(t.gs.hoptUsed[`pyramid-of-schemers:${t.inst.id}:1`], 3);
  assert.equal(t.gs.hoptUsed[`pyramid-of-schemers:${t.inst.id}:0`], undefined, 'der Summon des Besitzers bleibt frei');
});

test('Pay Up bleibt nach dem Summon möglich (der Summon verbraucht nur sich selbst) — und in JEDER Phase des eigenen Zuges, der Summon nur in den Main Phases', async () => {
  const t = neu(); mitCavalry(t, 1); t.gs.activePlayer = 1;
  t.gs.hoptUsed[`pyramid-of-schemers:${t.inst.id}:1`] = t.gs.turn;   // Summon dieser Runde schon genutzt
  for (const ph of [1, 2, 3, 4, 5]) {
    t.gs.currentPhase = ph;
    const eint = eintrag(t, 1);
    assert.ok(eint && eint.canActivate, `Phase ${ph}: Pay Up möglich`);
    assert.equal(eint.exhausted, false);
  }
  t.gs.currentPhase = 3;
  const fragen = antworten(t, { optionPicker: { optionId: 'pay' } });
  assert.equal(await t.e.activateAreaEffect(1, 0, NAME), true);
  assert.deepEqual(fragen[0].cfg.options.map(o => o.id), ['pay'], 'in der Action Phase kein Summon im Angebot');
  assert.deepEqual(t.gs.areaZones[0], []);
  const t2 = neu(); mitCavalry(t2, 0); t2.gs.currentPhase = 3;
  assert.equal(eintrag(t2, 0).canActivate, false, 'Besitzer: Summon nur in den Main Phases');
});

test('Kein Pay Up für den Besitzer; kein Pay Up außerhalb des eigenen Zuges; Goldsperre verhindert Pay Up', async () => {
  const t = neu(); t.gs.currentPhase = 4;
  assert.equal(eintrag(t, 0).canActivate, false, 'Besitzer ohne Creature: nichts zu tun');
  assert.deepEqual(t.e.getActivatableAreas(1), [], 'nicht am Zug → keine Einträge');
  const t2 = neu(); t2.gs.activePlayer = 1; t2.e.goldSpendBlocked = () => true;
  assert.equal(eintrag(t2, 1).canActivate, false, 'Goldsperre');
});

test('Pay Up mit Preis 0 kostet nichts; reicht das Gold nicht, ist die Option nicht da', async () => {
  const t = neu({ bezahlt: 0, gold1: 0 }); t.gs.activePlayer = 1;
  antworten(t, { optionPicker: { optionId: 'pay' } });
  assert.equal(await t.e.activateAreaEffect(1, 0, NAME), true);
  assert.equal(t.gs.players[1].gold, 0);
  assert.deepEqual(t.gs.areaZones[0], []);
  const t2 = neu({ gold1: 5 }); t2.gs.activePlayer = 1;
  assert.equal(eintrag(t2, 1).canActivate, false, '5 < 12');
});

test('CPU-Antworten: als Gegner Summon bevorzugt; Pay Up nur günstig und mit „Futter" beim Besitzer', () => {
  const t = neu(); mitCavalry(t, 0);
  const opts = (...ids) => ({ type: 'optionPicker', title: NAME, options: ids.map(id => ({ id })) });
  assert.deepEqual(S.cpuResponse(t.e, 'generic', opts('summon', 'pay')), { optionId: 'summon' });
  t.gs.players[1].gold = 30; t.inst.counters._pyramidPaid = 8;
  assert.deepEqual(S.cpuResponse(t.e, 'generic', opts('pay')), { optionId: 'pay' });
  t.inst.counters._pyramidPaid = 25;
  assert.equal(S.cpuResponse(t.e, 'generic', opts('pay')), undefined, 'zu teuer');
  assert.equal(S.cpuResponse(t.e, 'generic', { ...opts('x'), renderAs: 'slider' }), undefined, 'Preisregler: Lernkanal');
});

test('Einmal pro Zug JE PYRAMID: liegt je eine Pyramid pro Seite, beschwört jeder Spieler mit beiden je einmal (nicht öfter pro Instanz)', async () => {
  const t = neu(); t.gs.players[0].discardPile.push('Cavalry', 'Cavalry');
  t.gs.areaZones[1] = [NAME];
  const inst1 = t.e._trackCard(NAME, 1, 'area', -1, -1); inst1.counters = { _pyramidPaid: 4 };
  const wahl = { optionPicker: { optionId: 'summon' }, cardGallery: { cardName: 'Cavalry' }, zonePick: (cfg) => ({ heroIdx: cfg.zones[0].heroIdx, slotIdx: cfg.zones[0].slotIdx, owner: cfg.zones[0].owner }) };
  antworten(t, wahl);
  const eint = () => t.e.getActivatableAreas(0).filter(a => a.areaName === NAME).map(a => a.canActivate);
  assert.deepEqual(eint(), [true, true], 'beide Pyramids aktivierbar');
  assert.equal(await t.e.activateAreaEffect(0, 0, NAME), true);
  assert.deepEqual(eint(), [false, true], 'die eigene Pyramid ist verbraucht, die gegnerische noch frei');
  assert.equal(t.gs.players[0].supportZones.flat(2).filter(n => n === 'Cavalry').length, 1);
  await t.e.activateAreaEffect(0, 1, NAME);
  assert.equal(t.gs.players[0].supportZones.flat(2).filter(n => n === 'Cavalry').length, 2, 'mit der zweiten Pyramid ein zweiter Summon');
  assert.deepEqual(eint(), [false, true], 'beide Summons verbraucht; an der gegnerischen Pyramid bleibt Pay Up');
  assert.equal(t.gs.players[0].discardPile.length, 0);
});
