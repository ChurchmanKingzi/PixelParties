'use strict';
// Anti Intruder System: beim Ziehen sofort ausspielen (wenn möglich: ≥ 1 Ziel UND Gold), sonst aufdecken und zurückmischen; löscht eine beliebige Creature unaufhaltsam (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/anti-intruder-system');

const CARD = 'Anti Intruder System';

/** Spieler 0 zieht; `meine`/`deren` = Creatures in Slot 0.. von Held 0 (Spieler 0 / 1). Deck von Spieler 0: oben die Karte `oben`. */
function neu({ meine = [], deren = ['Cavalry'], gold = 5, oben = CARD, aktiv = 0 } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => [{ name: n, hp: 500, maxHp: 500, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: aktiv, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, gold, hand: ['Cavalry'], heroes: held('Held A'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [oben, 'Cavalry', 'Cavalry', 'Cavalry'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 0, hand: [], heroes: held('Held B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Cavalry', 'Cavalry', 'Cavalry'], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (name, data) => { events.push({ name, ...data }); };
  e.isPuzzle = true; e._cpuPlayerIdx = 1;
  const logs = []; const log0 = e.log.bind(e); e.log = (typ, d) => { logs.push(typ); return log0(typ, d); };
  const m = meine.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  const d = deren.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  const fragen = [];
  e.promptEffectTarget = async (pi, liste, cfg) => { fragen.push({ pi, liste, cfg }); return [t.waehle ? t.waehle(liste) : liste[0].id]; };
  const t = { e, gs, m, d, events, logs, fragen, waehle: null };
  return t;
}
const ziehe = (t, n = 1) => t.e.actionDrawCards(0, n);
const tot = (t, inst) => !(t.e.cardInstances.includes(inst) && inst.zone === 'support');

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.canActivate(), false);
  assert.equal(S.neverPlayable, true);
  assert.deepEqual(S.activeIn, ['hand']);
  assert.equal(typeof S.hooks.onDraw, 'function');
  assert.equal(typeof S.startingHand.resolve, 'function');
  const cd = require('../data/cards.json');
  const k = cd.find(c => c.name === CARD);
  assert.equal(k.cardType, 'Artifact'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.cost, 2);
  assert.match(k.effect, /^You must play this card immediately when you draw it, if possible\./);
});

test('gezogen, Ziel da, Gold da: sofort ausgespielt — Gegner-Creature gelöscht, Karte in der Ablage, 2 Gold bezahlt', async () => {
  const t = neu();
  await ziehe(t);
  assert.ok(tot(t, t.d[0]), 'Creature ist vom Brett');
  assert.deepEqual(t.gs.players[1].deletedPile, ['Cavalry'], 'gelöscht, nicht abgelegt');
  assert.deepEqual(t.gs.players[1].discardPile, []);
  assert.deepEqual(t.gs.players[0].discardPile, [CARD]);
  assert.ok(!t.gs.players[0].hand.includes(CARD));
  assert.equal(t.gs.players[0].gold, 3);
  const anim = t.events.find(ev => ev.name === 'play_zone_animation');
  assert.equal(anim?.type, 'anti_intruder_arrows');
  assert.equal(anim.targets[0].owner, 1);
});

test('kein Ziel: aufgedeckt, ins Deck zurück, gemischt — Hand, Gold und Ablage unverändert', async () => {
  const t = neu({ deren: [] });
  await ziehe(t);
  assert.ok(!t.gs.players[0].hand.includes(CARD));
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === CARD).length, 1, 'wieder im Deck');
  assert.equal(t.gs.players[0].mainDeck.length, 4);
  assert.equal(t.gs.players[0].gold, 5);
  assert.deepEqual(t.gs.players[0].discardPile, []);
  assert.ok(t.events.some(ev => ev.name === 'card_reveal' && ev.cardName === CARD), 'aufgedeckt');
  assert.ok(t.events.some(ev => ev.name === 'play_pile_transfer' && ev.to === 'deck'), 'fliegt ins Deck');
  assert.ok(t.logs.includes('anti_intruder_shuffled_back'));
});

test('Ziel da, aber zu wenig Gold (1 < 2): zurückgemischt, Creature bleibt', async () => {
  const t = neu({ gold: 1 });
  await ziehe(t);
  assert.ok(!tot(t, t.d[0]));
  assert.equal(t.gs.players[0].gold, 1);
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === CARD).length, 1);
  assert.ok(!t.gs.players[0].hand.includes(CARD));
});

test('genau 2 Gold reichen', async () => {
  const t = neu({ gold: 2 });
  await ziehe(t);
  assert.ok(tot(t, t.d[0]));
  assert.equal(t.gs.players[0].gold, 0);
});

test('nur EIGENE Creature auf dem Brett: man wird gezwungen, sie zu löschen', async () => {
  const t = neu({ meine: ['Cannon Tower'], deren: [] });
  await ziehe(t);
  assert.ok(tot(t, t.m[0]));
  assert.deepEqual(t.gs.players[0].deletedPile, ['Cannon Tower']);
  assert.equal(t.fragen.length, 0, 'mit genau einem Ziel entfällt die Abfrage');
});

test('mehrere Ziele: Zwangswahl (nicht abbrechbar), eigene und fremde Creatures stehen zur Wahl', async () => {
  const t = neu({ meine: ['Cannon Tower'], deren: ['Cavalry', 'Spearman'] });
  t.waehle = (liste) => liste.find(x => x.cardName === 'Spearman').id;
  await ziehe(t);
  assert.equal(t.fragen.length, 1);
  assert.equal(t.fragen[0].liste.length, 3);
  assert.equal(t.fragen[0].cfg.cancellable, false);
  assert.equal(t.fragen[0].cfg.ignoreUntargetable, true);
  assert.equal(t.fragen[0].cfg.ignoreBlinded, true);
  assert.ok(tot(t, t.d[1]));
  assert.ok(!tot(t, t.d[0]) && !tot(t, t.m[0]), 'die anderen bleiben');
});

test('im GEGNERZUG gezogen (activePlayer 1): wird trotzdem sofort ausgespielt', async () => {
  const t = neu({ aktiv: 1 });
  await ziehe(t);
  assert.ok(tot(t, t.d[0]));
  assert.equal(t.gs.players[0].gold, 3);
});

test('Ziehen mehrerer Karten: die Reaktion läuft mitten im Ziehen, die übrigen Karten kommen danach', async () => {
  const t = neu();
  await ziehe(t, 2);
  assert.ok(tot(t, t.d[0]));
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Cavalry').length, 2, 'Cavalry + die zweite gezogene Karte');
});

test('ignoriert Schutz: unwählbar, unbewegbar, Kardinal-Immunität, Zerstörungs-Immunität, Extra Life', async () => {
  const marken = [
    { untargetable_all: true }, { immovable: true }, { _cardinalImmune: true }, { _damageDestroyImmune: true },
    { _stealImmortal: true }, { _extraLife: [{ by: 'Extra Life' }] }, { _extraLife: 1 },
  ];
  for (const m of marken) {
    const t = neu();
    Object.assign(t.d[0].counters, m);
    await ziehe(t);
    assert.ok(tot(t, t.d[0]), `gelöscht trotz ${Object.keys(m)[0]}`);
    assert.deepEqual(t.gs.players[1].deletedPile, ['Cavalry'], `im Deleted Pile (${Object.keys(m)[0]})`);
  }
});

test('Grundlinie: dieselben Schutzmarken halten eine normale Zerstörung auf', async () => {
  for (const m of [{ immovable: true }, { _cardinalImmune: true }, { _damageDestroyImmune: true }, { _stealImmortal: true }]) {
    const t = neu();
    Object.assign(t.d[0].counters, m);
    await t.e.actionDestroyCard({ name: 'Quelle', owner: 0 }, t.d[0]);
    assert.ok(!tot(t, t.d[0]), `normale Zerstörung scheitert an ${Object.keys(m)[0]}`);
  }
});

test('Cute Hydra: die Rettung vor dem Löschen greift nicht', async () => {
  const t = neu({ deren: ['Cute Hydra'] });
  await ziehe(t);
  const lebend = t.e.cardInstances.filter(c => c.zone === 'support' && c.owner === 1);
  assert.equal(lebend.length, 0, 'keine neue Hydra auf dem Brett');
  assert.ok(t.gs.players[1].deletedPile.includes('Cute Hydra'));
  assert.ok(!t.logs.includes('delete_rescued'));
});

test('Extra Life belebt NICHT wieder (Löschen ist kein Besiegen)', async () => {
  const t = neu();
  t.d[0].counters._extraLife = [{ by: 'Extra Life' }];
  await ziehe(t);
  const lebend = t.e.cardInstances.filter(c => c.zone === 'support' && c.owner === 1);
  assert.equal(lebend.length, 0);
  assert.deepEqual(t.gs.players[1].deletedPile, ['Cavalry']);
});

test('Item Lock mit nur dieser Handkarte: nicht spielbar → zurückgemischt', async () => {
  const t = neu();
  t.gs.players[0].hand = [];
  t.gs.players[0].itemLocked = true;
  await ziehe(t);
  assert.ok(!tot(t, t.d[0]), 'Item Lock verlangt eine ANDERE Handkarte');
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === CARD).length, 1);
});

test('Starthand: gezogen zählt — ohne Ziel wird aufgedeckt und zurückgemischt', async () => {
  const t = neu({ deren: [] });
  t.gs.players[0].mainDeck = ['Cavalry', 'Cavalry'];
  t.gs.players[0].hand = [CARD, 'Cavalry'];
  await t.e.processStartingHandDraw(0, [...t.gs.players[0].hand]);
  assert.ok(!t.gs.players[0].hand.includes(CARD));
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === CARD).length, 1);
});

test('Starthand mit Ziel (Test-Brett): wird sofort ausgespielt', async () => {
  const t = neu();
  t.gs.players[0].mainDeck = ['Cavalry', 'Cavalry'];
  t.gs.players[0].hand = [CARD, 'Cavalry'];
  await t.e.processStartingHandDraw(0, [...t.gs.players[0].hand]);
  assert.ok(tot(t, t.d[0]));
  assert.deepEqual(t.gs.players[0].discardPile, [CARD]);
});

test('eine Karte auf der Hand, die NICHT gezogen wurde, bleibt unberührt und ist nie spielbar', async () => {
  const t = neu();
  t.gs.players[0].hand.push(CARD);
  t.e.runHooks('onDraw', { playerIdx: 0, drawnCard: { id: -1 }, drawnCardName: 'Cavalry' });
  assert.ok(t.gs.players[0].hand.includes(CARD));
  assert.equal(S.canActivate(t.gs, 0, t.e), false);
});

test('CPU-Wahl: die wertvollste GEGNER-Creature; nur ohne Gegner-Ziel die wertloseste eigene', () => {
  const t = neu({ meine: ['Cavalry'], deren: ['Cavalry', 'Cannon Tower'] });
  const liste = S.ziele(t.e);
  const r = S.cpuResponse(t.e, 'effectTarget', { validTargets: liste, config: { title: CARD }, playerIdx: 0 });
  assert.equal(r.length, 1);
  const w = liste.find(x => x.id === r[0]);
  assert.equal(t.e.kontrolleurVon(w.cardInstance), 1, 'Gegner-Creature');
  const nurEigene = neu({ meine: ['Cavalry', 'Cannon Tower'], deren: [] });
  const l2 = S.ziele(nurEigene.e);
  const r2 = S.cpuResponse(nurEigene.e, 'effectTarget', { validTargets: l2, config: { title: CARD }, playerIdx: 0 });
  assert.equal(r2.length, 1);
});

test('Erstrunden-Schonung: Creatures des geschützten Spielers sind legale Ziele — die Pfeile fliegen, der Effekt prallt ab', async () => {
  const t = neu();
  t.gs.firstTurnProtectedPlayer = 1;
  assert.equal(S.ziele(t.e).length, 1, 'bleibt wählbar');
  await ziehe(t);
  assert.ok(!tot(t, t.d[0]), 'Creature bleibt stehen');
  assert.deepEqual(t.gs.players[1].deletedPile, []);
  assert.deepEqual(t.gs.players[0].discardPile, [CARD], 'die Karte ist gespielt');
  assert.equal(t.gs.players[0].gold, 3, 'Kosten bezahlt');
  assert.ok(t.events.some(ev => ev.name === 'play_zone_animation' && ev.type === 'anti_intruder_arrows'), 'Animation läuft');
  assert.ok(t.logs.includes('anti_intruder_bounced'));
});

test('Ziehflug zuerst: die Karte wird sichtbar auf die Hand gesynct und der Flug abgewartet, erst dann wird sie ausgespielt', async () => {
  const t = neu();
  const ablauf = [];
  t.e.sync = () => { ablauf.push(t.gs.players[0].hand.includes(CARD) ? 'sync:in-hand' : 'sync'); };
  t.e._delay = async (ms) => { ablauf.push('warte:' + ms); };
  const bc0 = t.e._broadcastEvent;
  t.e._broadcastEvent = (name, data) => { if (name === 'play_pile_transfer') ablauf.push('spielen'); return bc0(name, data); };
  await ziehe(t);
  const iSync = ablauf.indexOf('sync:in-hand'), iSpiel = ablauf.indexOf('spielen');
  assert.ok(iSync >= 0 && iSpiel > iSync, 'erst Sync mit der Karte auf der Hand, dann Ausspielen: ' + ablauf.join(','));
  assert.ok(ablauf.slice(iSync, iSpiel).some(x => /^warte:[1-9]\d{2,}$/.test(x)), 'Flug wird abgewartet: ' + ablauf.join(','));
});
