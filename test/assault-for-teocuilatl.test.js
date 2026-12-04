'use strict';
// Assault for Teocuilatl: Surprise im Kettenfenster um die Aktivierung eines Creature-Effekts (echte Engine, echtes Kettenfenster).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/assault-for-teocuilatl');

const CARD = 'Assault for Teocuilatl';
const HAND_B = ['Cavalry', 'Cannon Tower', 'Spearman', 'Cavalry'];

/** Spieler 0 besitzt die Surprise und `meine` Creatures; Spieler 1 aktiviert den Effekt seiner Creature `deren[0]`. */
function neu({ meine = ['Cavalry', 'Cannon Tower'], deren = ['Cavalry'], handB = HAND_B } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 4, activePlayer: 1, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: 's0', hand: [], heroes: [{ name: 'Held', hp: 400, maxHp: 400, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[CARD], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [...handB], heroes: [{ name: 'Gegner', hp: 600, maxHp: 600, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (name, data) => { events.push({ name, ...data }); };
  e.isPuzzle = true;
  const surprise = e._trackCard(CARD, 0, 'surprise', 0, 0); surprise.faceDown = true;
  const m = meine.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  const d = deren.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  e._canHeroActivateSurprise = () => true;   // Fighting Lv1 des Wirtshelden steht hier nicht zur Prüfung
  const fragen = [];
  const antwort = { aktivieren: true, wahl: 'discard' };
  e.promptGeneric = async (pi, data) => {
    fragen.push({ pi, data });
    if (data.type === 'confirm') return { confirmed: pi === 0 ? antwort.aktivieren : false };
    if (data.type === 'optionPicker') return { optionId: antwort.wahl };
    if (data.type === 'forceDiscard') { const h = gs.players[pi].hand; return { cardName: h[0], handIndex: 0 }; }
    return null;
  };
  return { e, gs, surprise, m, d, fragen, antwort, events };
}

/** Die Aktivierung der Creature `inst` von Spieler 1 — wie `doActivateCreatureEffect` (Kontext + Kette `CreatureEffect`). */
async function aktiviere(t, inst = t.d[0]) {
  t.gs._creatureEffectActivationContext = { activatingInst: inst, activator: inst.controller ?? inst.owner, creatureName: inst.name, heroIdx: inst.heroIdx };
  try {
    return await t.e.executeCardWithChain({ cardName: inst.name, owner: inst.controller ?? inst.owner, heroIdx: inst.heroIdx, cardType: 'CreatureEffect', goldCost: 0, resolve: null, fromBoard: true });
  } finally { delete t.gs._creatureEffectActivationContext; }
}
const lebt = (t, inst) => t.e.cardInstances.includes(inst) && inst.zone === 'support';

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.isSurprise, true);
  assert.equal(S.isReaction, true);
  assert.equal(S.skipPostResolveDiscard, true);
  assert.equal(S.canActivate(), false);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack');
  assert.equal(k.subtype, 'Surprise');
  assert.match(k.effect, /^Activate this Surprise when your opponent activates the effect of a Creature while you control more Creatures than them\./);
});

test('Bedingung: nur mit MEHR Creatures als der Aktivierende (gleich viele genügen nicht)', () => {
  const kette = (t) => ({ chain: [{ isInitialCard: true, cardType: 'CreatureEffect', owner: 1, negated: false }] });
  const ctxSetzen = (t) => { t.gs._creatureEffectActivationContext = { activatingInst: t.d[0] }; };
  const mehr = neu({ meine: ['Cavalry', 'Cannon Tower'], deren: ['Cavalry'] }); ctxSetzen(mehr);
  assert.equal(S.reactionCondition(mehr.gs, 0, mehr.e, kette(mehr)), true, '2 gegen 1');
  const gleich = neu({ meine: ['Cavalry'], deren: ['Cavalry'] }); ctxSetzen(gleich);
  assert.equal(S.reactionCondition(gleich.gs, 0, gleich.e, kette(gleich)), false, '1 gegen 1');
  const weniger = neu({ meine: ['Cavalry'], deren: ['Cavalry', 'Cannon Tower'] }); ctxSetzen(weniger);
  assert.equal(S.reactionCondition(weniger.gs, 0, weniger.e, kette(weniger)), false, '1 gegen 2');
  const keine = neu({ meine: [], deren: ['Cavalry'] }); ctxSetzen(keine);
  assert.equal(S.reactionCondition(keine.gs, 0, keine.e, kette(keine)), false, '0 gegen 1');
});

test('Bedingung: nur auf die Aktivierung einer GEGNERISCHEN Creature, nur Initialglied CreatureEffect, nicht schon negiert', () => {
  const t = neu();
  t.gs._creatureEffectActivationContext = { activatingInst: t.d[0] };
  const link = (extra = {}) => ({ chain: [{ isInitialCard: true, cardType: 'CreatureEffect', owner: 1, negated: false, ...extra }] });
  assert.equal(S.reactionCondition(t.gs, 0, t.e, link()), true);
  assert.equal(S.reactionCondition(t.gs, 0, t.e, link({ owner: 0 })), false, 'eigene Aktivierung');
  assert.equal(S.reactionCondition(t.gs, 0, t.e, link({ cardType: 'Spell' })), false, 'ein Zauber ist kein Creature-Effekt');
  assert.equal(S.reactionCondition(t.gs, 0, t.e, link({ negated: true })), false, 'schon negiert');
  assert.equal(S.reactionCondition(t.gs, 0, t.e, { chain: [] }), false);
  delete t.gs._creatureEffectActivationContext;
  assert.equal(S.reactionCondition(t.gs, 0, t.e, link()), false, 'kein Aktivierungskontext');
});

test('Kontrolle zählt: eine gestohlene Creature zählt beim Dieb, verdeckte Surprises nicht', () => {
  const t = neu({ meine: ['Cavalry'], deren: ['Cavalry', 'Cannon Tower'] });
  t.gs._creatureEffectActivationContext = { activatingInst: t.d[0] };
  const kette = { chain: [{ isInitialCard: true, cardType: 'CreatureEffect', owner: 1, negated: false }] };
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette), false, '1 gegen 2');
  t.d[1].controller = 0;   // Spieler 0 stiehlt die zweite Creature des Gegners: 2 gegen 1
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette), true);
  t.m[0].faceDown = true;  // eine verdeckte Karte zählt nicht: 1 gegen 1
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette), false);
});

test('Kettenfenster: Surprise wird angeboten, Wahl „Discard 2 cards" → Effekt negiert, 2 Karten weg, Creature bleibt', async () => {
  const t = neu();
  t.antwort.wahl = 'discard';
  const r = await aktiviere(t);
  assert.equal(r.negated, true, 'die Aktivierung ist negiert (der Server überspringt onCreatureEffect)');
  const angebot = t.fragen.find(f => f.pi === 0 && f.data.type === 'confirm');
  assert.ok(angebot, 'der Surprise-Besitzer wird gefragt');
  assert.equal(angebot.data.title, CARD);
  const wahl = t.fragen.find(f => f.pi === 1 && f.data.type === 'optionPicker');
  assert.ok(wahl, 'der Gegner bekommt eine Wahl');
  assert.deepEqual(wahl.data.options.map(o => o.label), ['Discard 2 cards', 'Let Cavalry fall']);
  assert.equal(wahl.data.cancellable, false);
  assert.equal(t.gs.players[1].hand.length, HAND_B.length - 2, 'zwei Karten abgeworfen');
  assert.equal(t.gs.players[1].discardPile.length, 2);
  assert.ok(lebt(t, t.d[0]), 'die Creature bleibt stehen');
  assert.equal(t.gs.players[0].surpriseZones[0].length, 0, 'die Surprise ist verbraucht');
});

test('Kettenfenster: Wahl „Let Cavalry fall" → Effekt negiert, Creature besiegt, kein Abwurf', async () => {
  const t = neu();
  t.antwort.wahl = 'fall';
  const r = await aktiviere(t);
  assert.equal(r.negated, true);
  assert.equal(t.gs.players[1].hand.length, HAND_B.length, 'nichts abgeworfen');
  assert.ok(!lebt(t, t.d[0]), 'die Creature ist besiegt');
  assert.ok(t.gs.players[1].discardPile.includes('Cavalry'), 'sie liegt in der Ablage ihres Besitzers');
});

test('Bild: Schwarm startet an der Surprise, Abwurf läuft zur Hand und trägt mit flightStyle „assault"', async () => {
  const t = neu();
  t.antwort.wahl = 'discard';
  await aktiviere(t);
  const sw = t.events.filter(x => x.name === 'play_assault_swarm');
  assert.deepEqual(sw.map(x => x.phase), ['start', 'hand', 'end']);
  assert.equal(sw[0].from.owner, 0);
  assert.equal(sw[0].target.owner, 1);
  assert.equal(sw[1].handOwner, 1);
  const fluege = t.events.filter(x => x.name === 'play_pile_transfer' && x.from === 'hand');
  assert.equal(fluege.length, 2, 'beide Abwürfe fliegen');
  assert.ok(fluege.every(x => x.flightStyle === 'assault'));
});

test('Bild: fällt die Creature, trägt der Schwarm sie mit flightStyle „assault" (keine Hand-Phase)', async () => {
  const t = neu();
  t.antwort.wahl = 'fall';
  await aktiviere(t);
  const sw = t.events.filter(x => x.name === 'play_assault_swarm');
  assert.deepEqual(sw.map(x => x.phase), ['start', 'end']);
  const flug = t.events.find(x => x.name === 'play_pile_transfer' && x.from === 'support');
  assert.ok(flug && flug.flightStyle === 'assault');
});

test('weniger als 2 Handkarten: keine Wahl, die Creature wird besiegt', async () => {
  const t = neu({ handB: ['Spearman'] });
  const r = await aktiviere(t);
  assert.equal(r.negated, true);
  assert.equal(t.fragen.filter(f => f.data.type === 'optionPicker').length, 0, 'es gibt keine Wahl');
  assert.equal(t.gs.players[1].hand.length, 1, 'die eine Handkarte bleibt');
  assert.ok(!lebt(t, t.d[0]));
});

test('leere Hand: ebenfalls keine Wahl, die Creature wird besiegt', async () => {
  const t = neu({ handB: [] });
  await aktiviere(t);
  assert.equal(t.fragen.filter(f => f.data.type === 'optionPicker').length, 0);
  assert.ok(!lebt(t, t.d[0]));
});

test('genau 2 Handkarten: die Wahl besteht, Abwurf leert die Hand', async () => {
  const t = neu({ handB: ['Cavalry', 'Cannon Tower'] });
  t.antwort.wahl = 'discard';
  await aktiviere(t);
  assert.equal(t.fragen.filter(f => f.data.type === 'optionPicker').length, 1);
  assert.equal(t.gs.players[1].hand.length, 0);
  assert.ok(lebt(t, t.d[0]));
});

test('Besitzer lehnt die Aktivierung ab: nichts passiert, die Surprise bleibt verdeckt', async () => {
  const t = neu();
  t.antwort.aktivieren = false;
  const r = await aktiviere(t);
  assert.ok(!r || r.negated !== true, 'nicht negiert');
  assert.equal(t.gs.players[1].hand.length, HAND_B.length);
  assert.ok(lebt(t, t.d[0]));
  assert.equal(t.gs.players[0].surpriseZones[0][0], CARD);
});

test('Bedingung nicht erfüllt (gleich viele Creatures): die Surprise wird gar nicht angeboten', async () => {
  const t = neu({ meine: ['Cavalry'], deren: ['Cavalry'] });
  const r = await aktiviere(t);
  assert.ok(!r || r.negated !== true);
  assert.equal(t.fragen.filter(f => f.pi === 0).length, 0, 'keine Frage an den Besitzer');
  assert.equal(t.gs.players[0].surpriseZones[0][0], CARD);
});

test('eigene Aktivierung löst die Surprise nicht aus', async () => {
  const t = neu();
  t.gs.activePlayer = 0;
  const eigene = t.m[0];
  t.gs._creatureEffectActivationContext = { activatingInst: eigene };
  const kette = { chain: [{ isInitialCard: true, cardType: 'CreatureEffect', owner: 0, negated: false }] };
  assert.equal(S.reactionCondition(t.gs, 0, t.e, kette), false);
});

test('Auflösung: schon negierte Aktivierung (z. B. durch Spearman) → die Karte fizzelt, kein Abwurf, keine Wahl', async () => {
  const t = neu();
  t.gs._creatureEffectActivationContext = { activatingInst: t.d[0] };
  const chain = [{ isInitialCard: true, cardType: 'CreatureEffect', owner: 1, negated: true }, { cardName: CARD, owner: 0 }];
  const r = await S.resolve(t.e, 0, null, null, chain, 1);
  assert.equal(r, false);
  assert.equal(t.fragen.length, 0);
  assert.ok(lebt(t, t.d[0]));
});

test('Auflösung: die Creature ist nicht mehr auf dem Brett → fizzelt', async () => {
  const t = neu();
  t.gs._creatureEffectActivationContext = { activatingInst: t.d[0] };
  t.d[0].zone = 'discard';
  const chain = [{ isInitialCard: true, cardType: 'CreatureEffect', owner: 1, negated: false }, { cardName: CARD, owner: 0 }];
  assert.equal(await S.resolve(t.e, 0, null, null, chain, 1), false);
  assert.equal(chain[0].negated, false, 'nichts negiert');
});

test('CPU: nimmt die Aktivierung an; die Wahl folgt `_cpuOptionId`', () => {
  assert.deepEqual(S.cpuResponse({}, 'generic', { type: 'confirm', title: CARD }), { confirmed: true });
  assert.deepEqual(S.cpuResponse({}, 'generic', { type: 'optionPicker', title: CARD, _cpuOptionId: 'fall' }), { optionId: 'fall' });
  assert.equal(S.cpuResponse({}, 'generic', { type: 'confirm', title: 'Anderes' }), undefined);
});

test('CPU-Gegner: volle Hand → Abwurf, schmale Hand + schwache Creature → Creature fällt', async () => {
  const voll = neu({ handB: ['Cavalry', 'Cannon Tower', 'Spearman', 'Cavalry', 'Cannon Tower', 'Spearman'] });
  await aktiviere(voll);
  assert.equal(voll.fragen.find(f => f.data.type === 'optionPicker').data._cpuOptionId, 'discard');
  const schmal = neu({ handB: ['Cavalry', 'Cannon Tower'] });
  await aktiviere(schmal);
  assert.equal(schmal.fragen.find(f => f.data.type === 'optionPicker').data._cpuOptionId, 'fall');
});
