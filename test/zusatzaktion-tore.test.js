'use strict';
// Wächter (Spielgestalter 14.12.2026) für die zweite Aktion und alle Zusatzaktionen:
//  1. „second Action": gezählt wird die Aktionsfolge der Action Phase — der Bonus (Zhigao, Duigno, Torchure, Clausss, Karian, Reiza …) gilt nur, wenn bisher
//     genau die bezahlte Hauptaktion lief (`engine.zweiteAktionOffen`). Eine freie erste oder zweite Aktion verschwendet ihn.
//  2. Duigno sperrt jede andere Zusatzaktion — „gründlich global abgesichert, damit keine additionals durchs Netz kommen!" (auch Coffee in seiner zweiten Aktion).
//  3. Torchure/Clausss/Karian/Reiza: ihre zweiten Plätze prüfen Duigno und Mission of the Light Brigade („wie bei Punkt 2 mit einem Test zukunftssicher machen!").
//  4. Triumphant Return / Trample Sounds in the Forest unter Sperre: „Besser gar nicht spielbar."
//  5. „place" ist keine Aktion — löst keine Aktions-Zuhörer aus (Bleed, Flashbang, Zugzähler …); Fire Bolts' freiwillige Zusatzaktion bleibt als erste Aktion angeboten.
// Teil A prüft die echte Engine, Teil B scannt die Kartenskripte: jeder Weg zu einer Zusatz-/Zweitaktion muss durch die zentralen Tore oder steht mit Begründung
// in einer der Ausnahmelisten unten.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { secondActionHooks } = require('../cards/effects/_second-action-shared');

const FX = path.join(__dirname, '..', 'cards', 'effects');

// ── Teil A: Engine ───────────────────────────────────────────────────────────────────────────────────────────────

function neu({ phase = 3 } = {}) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 50, statuses: {} });
  const spieler = (username, socketId, hand) => ({
    username, socketId, hand, heroes: [held(username + '1'), held(username + '2'), held(username + '3')], heroesActedThisTurn: [],
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [],
  });
  const gs = { turn: 3, activePlayer: 0, currentPhase: phase, log: [], hoptUsed: {}, players: [spieler('A', null, ['Quick Attack']), spieler('B', 's1', [])] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true;
  e._aktionsfolgeNeu();   // Beginn der Action Phase (`runPhase`)
  return { e, gs, ps: gs.players[0] };
}

// Nachbau des Spielwegs: eine bezahlte Aktion zählt `_actionsPlayedThisPhase` hoch, eine freie/zusätzliche nicht; beide melden `onAnyActionResolved`.
async function aktion(t, { bezahlt, art = 'spell', ...extra }) {
  if (bezahlt) { t.ps._actionsPlayedThisPhase = (t.ps._actionsPlayedThisPhase || 0) + 1; t.ps.heroesActedThisTurn.push(0); }
  await t.e.runHooks('onAnyActionResolved', {
    actionType: art, playerIdx: 0, heroIdx: 0, cardName: 'X', isAdditional: !bezahlt, isInherent: false, isFree: false,
    _skipReactionCheck: true, _missionGebucht: true, ...extra,
  });
}
const SA = { isSecondActionGrant: true };

test('Aktionsfolge: nur [bezahlt] öffnet die zweite Aktion', async () => {
  let t = neu();
  assert.equal(t.e.zweiteAktionOffen(0), false, 'vor der ersten Aktion');
  await aktion(t, { bezahlt: true });
  assert.equal(t.e.zweiteAktionOffen(0), true);
  assert.equal(t.e._isSecondActionGrantAvailable(0, SA), true);
  await aktion(t, { bezahlt: true });
  assert.equal(t.e.zweiteAktionOffen(0), false, 'zweite Aktion benutzt');
  assert.equal(t.e.zweiteAktionVerbraucht(0), true);

  t = neu();
  await aktion(t, { bezahlt: false });
  assert.equal(t.e.zweiteAktionVerbraucht(0), true, 'freie erste Aktion verschwendet den Platz');
  await aktion(t, { bezahlt: true });
  assert.equal(t.e._isSecondActionGrantAvailable(0, SA), false, '[frei, bezahlt]');

  t = neu();
  await aktion(t, { bezahlt: true });
  await aktion(t, { bezahlt: false });
  assert.equal(t.e._isSecondActionGrantAvailable(0, SA), false, '[bezahlt, frei] — keine dritte Aktion mit Bonus');
});

test('Aktionsfolge: Reaktionen, Artefakte und Aktionen in der Main Phase zählen nicht', async () => {
  const t = neu();
  await aktion(t, { bezahlt: false, isReaction: true });
  await aktion(t, { bezahlt: false, art: 'artifact' });
  await aktion(t, { bezahlt: true });
  assert.equal(t.e.zweiteAktionOffen(0), true);
  const u = neu({ phase: 2 });
  await aktion(u, { bezahlt: false });
  u.gs.currentPhase = 3; u.e._aktionsfolgeNeu();
  await aktion(u, { bezahlt: true });
  assert.equal(u.e.zweiteAktionOffen(0), true, 'Main-Phase-Zusatzaktion zählt nicht (Duigno wie Zhigao)');
});

test('Pillar of Light ohne Treffer: die gratis eingetragene Aktion wird nachträglich bezahlt', async () => {
  const t = neu();
  await aktion(t, { bezahlt: false, isInherent: true });
  t.e._aktionsfolgeNachtraeglichBezahlt(0, { eigeneAktionInDieserPhase: true });
  assert.equal(t.e.zweiteAktionOffen(0), true);
});

test('Torchure/Clausss (`_bonusMainActions`): nur als zweite Aktion, nie unter Duigno oder Mission', async () => {
  let t = neu();
  t.ps._bonusMainActions = 1;
  assert.equal(t.e.bonusHauptaktionFrei(0), false, 'vor der Hauptaktion');
  await aktion(t, { bezahlt: true });
  assert.equal(t.e.bonusHauptaktionFrei(0), true);
  assert.equal(t.e.bonusPlatzFuer(0, 1), true);
  t.ps._additionalActionsLockedTurn = t.gs.turn;
  assert.equal(t.e.bonusHauptaktionFrei(0), false, 'Duigno');
  t = neu();
  t.ps._bonusMainActions = 1;
  await aktion(t, { bezahlt: true });
  t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 2;
  assert.equal(t.e.bonusHauptaktionFrei(0), false, 'Mission: die zweite Aktion bezahlt Missions eigener Zuschlag (Ladung)');
  t = neu();
  t.ps._bonusMainActions = 1;
  await aktion(t, { bezahlt: false });
  assert.equal(t.ps._bonusMainActions, 0, 'verschwendet — auch in der Anzeige weg');
});

test('Karian (`bonusActions` mit `zweiteAktion`): nur als zweite Aktion, nie unter Duigno', async () => {
  const t = neu();
  t.ps.bonusActions = { heroIdx: 1, heroOwner: 0, remaining: 1, zweiteAktion: true };
  assert.equal(t.e.bonusAktionFuer(0, 1, 0), false, 'vor der Hauptaktion');
  await aktion(t, { bezahlt: true });
  assert.equal(t.e.bonusAktionFuer(0, 1, 0), true);
  assert.equal(t.e.bonusAktionFuer(0, 0, 0), false, 'anderer Held');
  t.ps._additionalActionsLockedTurn = t.gs.turn;
  assert.equal(t.e.bonusAktionFuer(0, 1, 0), false, 'Duigno');
  assert.equal(t.e.zweiterAktionsplatzOffen(0), false);
});

test('Zweitaktions-Zuschlag: halten nach [bezahlt], verpuffen nach einer freien zweiten Aktion', async () => {
  const t = neu();
  t.e.registerAdditionalActionType('second_action_test', { isSecondActionGrant: true, allowedCategories: ['spell'], heroRestricted: false });
  const inst = t.e._trackCard('Zhigao, the Heavenly Emperor', 0, 'hero', 0);
  t.e.grantAdditionalAction(inst, 'second_action_test');
  const ctx = { _engine: t.e, card: inst, playerIdx: 0, cardOwner: 0, cardHeroOwner: 0, heroIdx: 0 };
  await aktion(t, { bezahlt: true });
  await secondActionHooks.onAnyActionResolved(ctx);
  assert.equal(t.gs._preventPhaseAdvance, true, 'Phase bleibt offen');
  assert.equal(t.e.zweiterAktionsplatzOffen(0), true);
  delete t.gs._preventPhaseAdvance;
  await aktion(t, { bezahlt: false });
  await secondActionHooks.onAnyActionResolved(ctx);
  assert.equal(inst.counters.aaGrants.second_action_test, 0, 'verpufft');
  assert.notEqual(t.gs._preventPhaseAdvance, true);
});

test('Duigno: Sperre gilt ab dem Verbrauch seines Zuschlags (keine Sofortaktion darin), Rücknahme bei Abbruch', async () => {
  const t = neu();
  t.e.registerAdditionalActionType('second_action_duigno_test', { isSecondActionGrant: true, allowedCategories: ['spell'], heroRestricted: false });
  const d = t.e._trackCard('Duigno, the Flaming Phoenix', 0, 'support', 0, 0);
  t.ps.supportZones[0][0] = ['Duigno, the Flaming Phoenix'];
  t.e.grantAdditionalAction(d, 'second_action_duigno_test');
  await aktion(t, { bezahlt: true });   // Duignos Zuschlag ist die zweite Aktion — die Hauptaktion lief schon (sonst nähme die Sofortaktion sie, „Hauptaktion zuerst")
  t.e.consumeAdditionalAction(0, 'second_action_duigno_test', d.id);
  assert.equal(t.e.zusatzaktionGesperrt(0), true);
  const r = await t.e.performImmediateAction(0, 1, { title: 'Coffee' });
  assert.equal(r.played, false);
  assert.equal(r.gesperrt, true);
  t.e.restoreAdditionalAction(d);
  assert.equal(t.e.additionalActionsLocked(0), false, 'abgebrochene Aktion gibt die Sperre zurück');
});

for (const [name, setzen] of [
  ['Duigno-Sperre', (t) => { t.ps._additionalActionsLockedTurn = t.gs.turn; }],
  ['Mission ohne Ladung', (t) => { t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 0; }],
]) {
  test(`${name}: keine Zusatzaktion kommt durch`, async () => {
    const t = neu({ phase: 2 });
    setzen(t);
    assert.equal(t.e.zusatzaktionGesperrt(0), true);
    assert.equal(t.e.cardHasInherentAction(0, 0, t.e._getCardDB()['Quick Attack'], {}), false, 'inhärente Zusatzaktion');
    assert.deepEqual(t.e.getAdditionalActions(0).filter(a => a.typeId !== 'mission_light_brigade'), [], 'Zuschläge');
    assert.equal(t.e.canPerformImmediateActionAnyHero(0), false);
    assert.equal((await t.e.performImmediateAction(0, 0, { title: 'Coffee' })).played, false, 'Sofortaktion');
    assert.equal(await t.e.summonCreatureWithHooks('Nimble Monkee', 0, 0, 0, { alsZusatzaktion: true, source: 'Test' }), null, 'Beschwörung „as an additional Action"');
    const guss = await t.e._castSpellImmediately(0, 0, 'Quick Attack', { alsZusatzaktion: true, by: 'Test' });
    assert.equal(guss.gesperrt, true, 'Sofort-Guss „as an additional Action"');
    assert.equal(t.ps.hand.includes('Quick Attack'), true, 'nichts bewegt');
    const { eligibleSummonZones } = require('../cards/effects/_summon-eligibility');
    assert.deepEqual(eligibleSummonZones(t.e, 0, 'Nimble Monkee'), [], 'Beschwörungs-Angebot');
    // Ruling 4: Karten, die NUR die Zusatzaktion sind, werden gar nicht erst angeboten.
    const tr = require('../cards/effects/triumphant-return');
    assert.equal(tr.heroRevivedCondition(t.gs, 0, t.e, { controller: 0, hero: t.ps.heroes[1], heroOwner: 0, heroIdx: 1 }), false, 'Triumphant Return');
    const ts = require('../cards/effects/trample-sounds-in-the-forest');
    assert.equal(ts.ascensionReactionCondition(t.gs, 0, t.e), false, 'Trample Sounds in the Forest');
  });
}

// ── Hauptaktion zuerst, „place", Furious Anger (Spielgestalter 14.12.2026) ─────────────────────────────────────────

test('Hauptaktion zuerst: das Prädikat', async () => {
  let t = neu();
  assert.equal(t.e.hauptaktionZuerst(0), true, 'Action Phase, nichts gespielt');
  assert.equal(t.e.hauptaktionZuerst(1), false, 'nicht der aktive Spieler (Reaktion im gegnerischen Zug)');
  t.ps._hauptaktionLaeuft = true;
  assert.equal(t.e.hauptaktionZuerst(0), false, 'eine Aktivierung läuft als Hauptaktion');
  delete t.ps._hauptaktionLaeuft;
  await aktion(t, { bezahlt: true });
  assert.equal(t.e.hauptaktionZuerst(0), false, 'Hauptaktion verbraucht');
  assert.equal(neu({ phase: 2 }).e.hauptaktionZuerst(0), false, 'Main Phase');
  t = neu(); t.gs.skillTest = { exhaustedHeroes: {} };
  assert.equal(t.e.hauptaktionZuerst(0), false, 'Skill Test: eigener Aktionshaushalt');
  // Bei offener Hauptaktion ist die nächste Aktion keine Zusatzaktion — Duigno/Mission sperren sie nicht.
  t = neu();
  t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 0;
  assert.equal(t.e.zusatzaktionGesperrt(0), false);
});

test('Hauptaktion zuerst: Effekt-Zusatzaktion als erste Aktion nimmt die Hauptaktion (bezahlt, keine Ladung, Phase weiter)', async () => {
  const t = neu();
  t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 2;
  const r = await t.e.summonCreatureWithHooks('Nimble Monkee', 0, 1, 0, { alsZusatzaktion: true, source: 'Test' });
  assert.ok(r?.inst, 'beschworen');
  assert.deepEqual(t.e.aktionsfolge(0).map(x => x.bezahlt), [true], 'als bezahlte Hauptaktion eingetragen');
  assert.equal(t.e.zweiteAktionOffen(0), true, 'die zweite Aktion bleibt offen');
  assert.equal(t.ps._missionCharges, 2, 'keine Mission-Ladung');
  assert.deepEqual(t.ps.heroesActedThisTurn, [1]);
  await t.e._runPostChainActions();
  assert.equal(t.gs.currentPhase, 4, 'wie nach jeder Hauptaktion: Main Phase 2');
  // Main Phase: weiter eine Zusatzaktion mit Ladung.
  const u = neu({ phase: 2 });
  u.ps._missionLockTurn = u.gs.turn; u.ps._missionCharges = 2;
  assert.ok((await u.e.summonCreatureWithHooks('Nimble Monkee', 0, 1, 0, { alsZusatzaktion: true, source: 'Test' }))?.inst);
  assert.equal(u.ps._missionCharges, 1, 'Main Phase: eine Ladung');
  assert.deepEqual(u.ps.heroesActedThisTurn, []);
});

test('Hauptaktion zuerst: Beleg — Erstattung nimmt den Zähler zurück, Gussmeldung ist bezahlt', async () => {
  let t = neu();
  const b = t.e.zusatzaktionVorbuchen(0, { heroIdx: 2 });
  assert.equal(b.haupt, true);
  assert.equal(t.ps._actionsPlayedThisPhase, 1, 'läuft: eine Zusatzaktion darin ist wieder eine echte');
  assert.equal(t.e.hauptaktionZuerst(0), false);
  t.e.zusatzaktionErstatten(b);
  t.e.zusatzaktionErstatten(b);
  assert.equal(t.ps._actionsPlayedThisPhase, 0, 'idempotent zurück');
  assert.equal(t.e.hauptaktionZuerst(0), true);
  t = neu();
  await t.e.meldeGussAlsAktion(0, 2, 'Quick Attack', {});
  assert.deepEqual(t.e.aktionsfolge(0).map(x => x.bezahlt), [true]);
  assert.deepEqual(t.ps.heroesActedThisTurn, [2]);
  assert.equal(t.e.zusatzaktionVorbuchen(0, { ohneMission: true }).haupt, undefined, 'Nieht bezahlt sich selbst');
});

test('„place" ist keine Aktion: 500 Piranhas und Deepsea-Tauschplatz', async () => {
  const t = neu({ phase: 2 });
  const cd = t.e._getCardDB();
  assert.equal(t.e.inherentIstPlatzieren('500 Piranhas in a Monster Suit'), true);
  assert.equal(t.e.inherentIstPlatzieren('Deepsea Werewolf'), true);
  assert.equal(t.e.inherentIstPlatzieren('Quick Attack'), false);
  for (const setzen of [(x) => { x.ps._additionalActionsLockedTurn = x.gs.turn; }, (x) => { x.ps._missionLockTurn = x.gs.turn; x.ps._missionCharges = 0; }]) {
    const u = neu({ phase: 2 });
    setzen(u);
    assert.equal(u.e.cardHasInherentAction(0, 0, cd['500 Piranhas in a Monster Suit'], {}), true, 'unter Duigno/Mission spielbar');
    assert.equal(u.e.cardHasInherentAction(0, 0, cd['Quick Attack'], {}), false);
    assert.ok((await u.e.summonCreatureWithHooks('Nimble Monkee', 0, 1, 0, { alsZusatzaktion: true, platzieren: true, source: 'Test' }))?.inst, '`platzieren` übergeht das Tor');
  }
  const a = neu();
  await aktion(a, { bezahlt: true });
  await a.e.runHooks('onAnyActionResolved', { actionType: 'creature', playerIdx: 0, heroIdx: 0, cardName: 'Deepsea Werewolf', isAdditional: false, isInherent: true, isFree: false, platzieren: true, _skipReactionCheck: true, _missionGebucht: true });
  assert.deepEqual(a.e.aktionsfolge(0).map(x => x.bezahlt), [true], 'kein Eintrag');
  assert.equal(a.e.zweiteAktionOffen(0), true, 'verschwendet die zweite Aktion nicht');
  const { eligibleSummonZones } = require('../cards/effects/_summon-eligibility');
  const g = neu({ phase: 2 }); g.ps._additionalActionsLockedTurn = g.gs.turn;
  g.ps.abilityZones[1] = [['Summoning Magic'], ['Summoning Magic'], []];
  assert.deepEqual(eligibleSummonZones(g.e, 0, 'Nimble Monkee'), [], 'als Aktion gesperrt');
  assert.ok(eligibleSummonZones(g.e, 0, 'Nimble Monkee', { platzieren: true }).length > 0, 'als Place angeboten');
});

test('„place" ist nie eine Helden-Aktion: jedes Helden-Tor lässt den Place durch, eine normale Beschwörung nicht', () => {
  // Spielgestalter 14.12.2026: alle Tore und Steuern, die an „ein Hero führt eine Action aus" hängen, gelten für ein Place nicht (eine Stelle: `heldAktionGesperrt`).
  const sperren = {
    'Saint Nicolas ohne Potion': (t) => { t.ps.heroes[1].name = 'Saint Nicolas'; },
    'Plant Golem': (t) => { t.ps.supportZones[1][2] = ['Plant Golem']; t.e._trackCard('Plant Golem', 0, 'support', 1, 2); },
    'Divine Gift of Skill': (t) => { t.ps.heroes[1]._skillLockTurn = t.gs.turn; },
    'Friedhelm/Sol Rym': (t) => { t.ps.heroes[1]._maxActionsPerTurn = 1; t.ps.heroes[1]._actionsThisTurn = 1; },
    "Treasure Hunter's Backpack": (t) => { t.ps.heroes[1]._actionLockedTurn = t.gs.turn; },
    'Berserk': (t) => { t.ps.heroes[1].statuses.berserked = { duration: 1 }; },
  };
  for (const [name, setzen] of Object.entries(sperren)) {
    const t = neu();
    t.ps.hand = ['500 Piranhas in a Monster Suit', 'Nimble Monkee'];
    t.ps.abilityZones[1] = [['Summoning Magic'], [], []];
    t.gs.players[1].supportZones[0][0] = ['Nimble Monkee'];
    t.e._trackCard('Nimble Monkee', 1, 'support', 0, 0);
    assert.ok(t.e.validateActionPlay(0, 'Nimble Monkee', 1, 1, ['Creature'], { zoneSlot: 0 }), `${name}: ohne Sperre beschwörbar`);
    setzen(t);
    const platz = t.e.validateActionPlay(0, '500 Piranhas in a Monster Suit', 0, 1, ['Creature'], { zoneSlot: 0 });
    assert.equal(platz?.istPlatzieren, true, `${name}: der Place geht durch`);
    assert.equal(t.e.validateActionPlay(0, 'Nimble Monkee', 1, 1, ['Creature'], { zoneSlot: 0 }), null, `${name}: die Beschwörung bleibt gesperrt`);
    if (name !== 'Berserk') assert.equal(t.e.heldAktionGesperrt(0, 0, 1), true, `${name}: Helden-Tor`);
    const liste = t.e.getHeroPlayableCards(0)?.own?.[1] || [];
    assert.ok(liste.includes('500 Piranhas in a Monster Suit') && !liste.includes('Nimble Monkee'), `${name}: Spielbarkeitsliste ${JSON.stringify(liste)}`);
  }
  assert.equal(require('../cards/effects/saint-nicolas').canPlayCard({ players: [{ hand: [], heroes: [{ name: 'Saint Nicolas' }] }] }, 0, 0, {}, null, { platzieren: true }), true, 'Saint Nicolas: kein Potion-Tor für einen Place');
});

test('Kent und die spielerweite Aktionssperre sperren Aktionen, aber KEIN „place" (Spielgestalter 14.12.2026)', () => {
  // „Action-Sperre soll NICHT Place-Effekte verhindern, global, auch für Karten wie Gather Intel!"
  const sperren = { Kent: (t) => { t.ps._playerActionLockedTurn = t.gs.turn; }, actionLocked: (t) => { t.ps.actionLocked = true; } };
  for (const [name, setzen] of Object.entries(sperren)) {
    const t = neu();
    t.ps.hand = ['500 Piranhas in a Monster Suit', 'Nimble Monkee'];
    t.ps.abilityZones[1] = [['Summoning Magic'], [], []];
    t.gs.players[1].supportZones[0][0] = ['Nimble Monkee'];
    t.e._trackCard('Nimble Monkee', 1, 'support', 0, 0);
    assert.equal(t.e.validateActionPlay(0, '500 Piranhas in a Monster Suit', 0, 1, ['Creature'], { zoneSlot: 0 })?.istPlatzieren, true, `${name}: ohne Sperre ein Place`);
    setzen(t);
    assert.equal(t.e.areActionsBlocked(0), true, name);
    assert.equal(t.e.heldAktionGesperrt(0, 0, 1), true, `${name}: Aktions-Tor`);
    assert.equal(t.e.validateActionPlay(0, '500 Piranhas in a Monster Suit', 0, 1, ['Creature'], { zoneSlot: 0 })?.istPlatzieren, true, `${name}: der Place bleibt erlaubt`);
    assert.equal(t.e.validateActionPlay(0, 'Nimble Monkee', 1, 1, ['Creature'], { zoneSlot: 0 }), null, `${name}: die Beschwörung ist gesperrt`);
    assert.deepEqual(t.e.getHeroPlayableCards(0)?.own?.[1] || [], ['500 Piranhas in a Monster Suit'], `${name}: nur der Place ist spielbar`);
  }
});

test('Rangfolge: inhärent frei > enge Gewährung — Client-Feld `inherentFreiPlaetze` (Spielgestalter 14.12.2026)', () => {
  // „Inherently free tops the narrow (granted) Action, which in turn tops the normal Action." Der Client bietet für einen freien Wurf keinen Geber an.
  const t = neu();
  t.ps.hand = ['Elusive Hind', 'Nimble Monkee', 'Archer', 'Deepsea Spores'];
  const frei = t.e.inherentFreiPlaetze(0);
  assert.ok((frei['Elusive Hind'] || []).includes('1:0'), JSON.stringify(frei));
  assert.equal(frei['Nimble Monkee'], undefined, 'normale Kreatur');
  assert.equal(frei['Archer'], undefined, 'freiwillige Zusatzaktion gegen Kosten ist nicht „inhärent frei"');
  assert.equal(frei['Deepsea Spores'], undefined, 'kein Spell');
});

test('Wolflesia: die Gewährung „with this Creature" zahlt nur ihren eigenen Guss (Spielgestalter 14.12.2026)', () => {
  const t = neu();
  t.ps.hand = ['Brilliant Idea'];
  t.ps.mainDeck = ['Quick Attack'];   // Brilliant Idea braucht ein Deck
  const w = t.e._trackCard('Wolflesia, the Canine Flower', 0, 'support', 0, 1); t.ps.supportZones[0][1] = ['Wolflesia, the Canine Flower'];
  w.counters.attachedHero = 'Rafflesia, the Poison Princess';
  require('../cards/effects/wolflesia-the-canine-flower').onAttachHero(t.e, { card: w, _engine: t.e });
  const typ = `creature_spell_cast_${w.id}`;
  assert.equal(t.e._additionalActionTypes[typ]?.kreaturGebunden, true);
  assert.equal(t.e.findAdditionalActionForCard(0, 'Brilliant Idea', 0), null, 'Held der Spalte: kein Geber');
  assert.equal(t.e.engeZusatzaktionFuer(0, 'Brilliant Idea', 0), null, 'kein „Gewährungen zuerst" für den Helden');
  assert.equal(t.e.findAdditionalActionForCard(0, 'Brilliant Idea', 0, 0, { kreaturWirkerId: w.id }), typ, 'Wolflesia wirkt selbst');
  assert.equal(t.e.engeZusatzaktionFuer(0, 'Brilliant Idea', 0, 0, { anbieterId: w.id, kreaturWirkerId: w.id })?.typeId, typ);
  assert.equal(t.e.canBypassCasterRequirementForSpell(0, 0, t.e._getCardDB()['Brilliant Idea'], 'Brilliant Idea'), false, 'kein Stufen-Bypass für den Helden');
  assert.equal(t.e.validateActionPlay(0, 'Brilliant Idea', 0, 0, ['Spell']), null, 'Held ohne Support Magic kann nicht wirken');
  assert.ok(t.e.validateActionPlay(0, 'Brilliant Idea', 0, 0, ['Spell'], { kreaturWirkerId: w.id }), 'Wolflesia wirkt ohne Schule');
  assert.ok(!t.e.getAdditionalActions(0).some(a => a.typeId === typ), 'kein Helden-Geber in der Anzeige');
  assert.deepEqual(t.e.getCreatureSpellCasters(0).map(c => c.creatureInstId), [w.id], 'als Kreatur-Wirker sichtbar');
});

test('Gewährungen zuerst: Enge der Geber und Reihenfolge', () => {
  // Spielgestalter 14.12.2026: in der Action Phase zahlt eine passende enge Gewährung VOR der Hauptaktion, unter mehreren die engste.
  const t = neu();
  t.e.registerAdditionalActionType('zt_weit', { allowedCategories: ['creature', 'spell', 'attack'] });
  t.e.registerAdditionalActionType('zt_kreatur', { allowedCategories: ['creature'] });
  t.e.registerAdditionalActionType('zt_monkee', { allowedCategories: ['creature'], heroRestricted: true, filter: (cd) => cd?.name === 'Nimble Monkee' });
  t.e.registerAdditionalActionType('zt_zweite', { isSecondActionGrant: true, allowedCategories: ['creature', 'spell', 'attack'], filter: () => true });
  assert.equal(t.e.zusatzaktionEnge('zt_weit'), 0, 'kein Typ ausgeschlossen');
  assert.equal(t.e.zusatzaktionEnge('zt_kreatur'), 2);
  assert.equal(t.e.zusatzaktionEnge('zt_monkee'), 5);
  assert.equal(t.e.zusatzaktionEnge('zt_zweite'), 0, 'Zweitaktions-Zuschlag ist nie enger');
  assert.equal(t.e.zusatzaktionEnge('mission_light_brigade'), 0, 'Mission ist nie enger');
  assert.equal(t.e.zusatzaktionEnge({ engerAlsHauptaktion: false, filter: () => true }), 0, 'ausdrücklich');
  const geber = {};
  for (const [typ, zone] of [['zt_weit', 0], ['zt_kreatur', 1], ['zt_monkee', 2]]) {
    geber[typ] = t.e._trackCard('Nimble Monkee', 0, 'support', 1, zone);
    t.e.grantAdditionalAction(geber[typ], typ);
  }
  assert.equal(t.e.findAdditionalActionForCard(0, 'Nimble Monkee', 1), 'zt_monkee', 'die engste zuerst');
  assert.deepEqual(t.e.engeZusatzaktionFuer(0, 'Nimble Monkee', 1), { typeId: 'zt_monkee', anbieterId: geber.zt_monkee.id, enge: 5 });
  assert.equal(t.e.engeZusatzaktionFuer(0, 'Nimble Monkee', 0)?.typeId, 'zt_kreatur', 'heldengebunden: anderer Held → nächstengste');
  assert.equal(t.e.engeZusatzaktionFuer(0, 'Nimble Monkee', 1, 0, { anbieterId: geber.zt_weit.id }), null, 'die weite Gewährung zahlt nie vor der Hauptaktion');
  assert.equal(t.e.findAdditionalActionForCard(0, 'Nimble Monkee', 1, 0, { anbieterId: geber.zt_weit.id }), 'zt_weit', 'Wahl des Spielers bleibt');
  const liste = t.e.getAdditionalActions(0);
  assert.deepEqual(liste.map(a => a.typeId), ['zt_monkee', 'zt_kreatur', 'zt_weit'], 'Anzeige: engste zuerst');
  assert.deepEqual(liste.map(a => a.vorHauptaktion), [true, true, false]);
});

test('Freiwillige Zusatzaktion („zahle X, dann additional"): `zusatzaktionAngebotOffen` nur, wenn die Hauptaktion zahlt', () => {
  // Spielgestalter 14.12.2026 (Fire Bolts): kein 200er-Angebot, wenn ein anderer Effekt den Guss bezahlt oder Zusatzaktionen gesperrt sind.
  const t = neu();
  const mit = (quelle, extra) => { const z = t.e.spielBezahlungSetzen(0, 'Fire Bolts', quelle, extra); try { return t.e.zusatzaktionAngebotOffen(0, 0, 'Fire Bolts'); } finally { z(); } };
  assert.equal(mit('haupt'), true);
  for (const q of ['gewaehrung', 'bonus', 'inhaerent', 'platzieren', 'reaktion', 'effekt']) assert.equal(mit(q), false, q);
  assert.equal(t.e.zusatzaktionAngebotOffen(0, 0, 'Fire Bolts'), false, 'ohne laufendes Spiel');
  assert.equal(t.e.zusatzaktionAngebotOffen(0, 0, 'Fire Bolts', { vorschau: true }), true, 'Vorschau: Hauptaktion offen');
  const z = t.e.spielBezahlungSetzen(0, 'Cool Rescue', 'haupt');
  assert.equal(t.e.spielBezahlung(0, 'Fire Bolts'), null, 'Stempel gilt nur für seine Karte');
  z();
  assert.equal(t.gs._spielBezahlung, undefined, 'Rücknahme');
  t.ps._additionalActionsLockedTurn = t.gs.turn;
  assert.equal(mit('haupt'), false, 'Duigno');
  const u = neu(); u.ps._missionLockTurn = u.gs.turn; u.ps._missionCharges = 2;
  const zu = u.e.spielBezahlungSetzen(0, 'Fire Bolts', 'haupt');
  assert.equal(u.e.zusatzaktionAngebotOffen(0, 0, 'Fire Bolts'), false, 'Mission, auch mit Ladungen');
  zu();
});

test('Furious Anger: einzige Wirkung ist die Zusatzaktion — unter Sperre nicht spielbar', () => {
  const fa = require('../cards/effects/furious-anger');
  const info = { ownerIdx: 0, sourceOwner: 1, fromZone: 'surprise' };
  const t = neu({ phase: 2 });
  assert.equal(fa.boardSentToDiscardCondition(t.gs, 0, t.e, info), true);
  t.ps._additionalActionsLockedTurn = t.gs.turn;
  assert.equal(fa.boardSentToDiscardCondition(t.gs, 0, t.e, info), false, 'Duigno');
  const u = neu({ phase: 2 }); u.ps._missionLockTurn = u.gs.turn; u.ps._missionCharges = 0;
  assert.equal(fa.boardSentToDiscardCondition(u.gs, 0, u.e, info), false, 'Mission ohne Ladung');
});

// Spielweg (server.js): Hand-Spiele über die echten Handler, in einem eigenen Prozess (der Server bleibt sonst am Leben).
test('Spielweg: Quick Attack nimmt zuerst die Hauptaktion, Gewährungen zahlen davor, 500 Piranhas (place) ist keine Helden-Aktion, Fire Bolts nur über die Hauptaktion', () => {
  const { spawnSync } = require('child_process');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'zusatzaktion-tore.spielweg.js')], { encoding: 'utf8', timeout: 120000, env: { ...process.env, PP_ST_SIM: '1' } });
  const zeile = (r.stdout || '').split('\n').find(z => z.startsWith('ERGEBNIS '));
  assert.ok(zeile, 'kein Ergebnis:\n' + (r.stdout || '') + (r.stderr || ''));
  const e = JSON.parse(zeile.slice(9));
  assert.deepEqual(e.quickAttack, { gespielt: true, folge: [true], gehandelt: [0], phase: 3, zuschlagOffen: true });
  assert.deepEqual(e.piranhas, { gespielt: true, aufBrett: true, folge: [true], phase: 3, zweiteOffen: true, missionLadungen: 1 });
  // ★ Gewährungen zuerst (Spielgestalter 14.12.2026): ein enger Geber (nur Kreaturen) zahlt VOR der Hauptaktion — frei, Phase bleibt, Ladung verbraucht.
  assert.deepEqual(e.geber, { gespielt: true, folge: [false], phase: 3, geberLadung: 0 });
  // Fire Bolts: der 200er-Weg nur über die Hauptaktion — über eine enge Gewährung, als zweite Aktion über einen Zuschlag, unter Mission oder Duigno: keine Frage, 50 Rückstoß.
  assert.deepEqual(e.fbGewaehrung, { gespielt: true, fragen: [], folge: [false], phase: 3, hpHeld0: 550, ladung: 0 });
  assert.deepEqual(e.fbMission, { gespielt: true, fragen: [], folge: [true], phase: 4, hpHeld0: 550, missionLadungen: 2 });
  assert.deepEqual(e.fbDuigno, { gespielt: true, fragen: [], folge: [true], phase: 4, hpHeld0: 550 });
  assert.deepEqual(e.fbZweite, { gespielt: true, fragen: [], folge: [true, false], phase: 3, hpHeld0: 550, zuschlag: 0 });
  // „place" ist keine Helden-Aktion: Saint Nicolas ohne Potion und Plant Golem lassen den Place durch, Saint Nicolas nimmt keine Potion dafür; eine normale
  // Beschwörung desselben Helden bleibt gesperrt (mit Potion: erlaubt, dann mit Steuer).
  assert.deepEqual(e.platz_nicolas, { piranhas: true, aufBrett: true, steuer: 0, hand: ['Nimble Monkee'], folge: [], monkeeErlaubt: false });
  assert.deepEqual(e.platz_nicolasPotion, { piranhas: true, aufBrett: true, steuer: 0, hand: ['Nimble Monkee', 'Acid Vial'], folge: [], monkeeErlaubt: true });
  assert.deepEqual(e.platz_golem, { piranhas: true, aufBrett: true, steuer: 0, hand: ['Nimble Monkee'], folge: [], monkeeErlaubt: false });
  // „place" löst nichts aus, was auf Aktionen hört (Spielgestalter 14.12.2026): kein Bleed, kein Flashbang, kein Zugzähler, kein `onActionUsed`.
  assert.deepEqual(e.piranhasAusloeser, { hpHeld0: 400, zugZaehler: 0, flashbangScharf: true, aktionsMeldungen: 0 });
  // Fire Bolts als erste Aktion: Wahl angeboten (Gerrymander kann umleiten); „Ja" lässt die Hauptaktion offen, „Nein" zahlt sie.
  assert.deepEqual(e.fireBoltsJa, { gespielt: true, fragen: [{ pi: 0, umleitung: true }], folge: [false], hauptaktionFrei: true, gehandelt: [], phase: 3, hpHeld0: 400 });
  assert.deepEqual(e.fireBoltsNein, { gespielt: true, fragen: [{ pi: 0, umleitung: true }], folge: [true], hauptaktionFrei: false, gehandelt: [0], phase: 4, hpHeld0: 550 });
  // ★★ Rangfolge (Spielgestalter 14.12.2026: „Inherently free tops the narrow (granted) Action"): Quick Attack / Elusive Hind lassen eine passende enge Gewährung
  // unberührt — Action Phase: die Hauptaktion zahlt (wie vor „Gewährungen zuerst"); Main Phase: frei.
  assert.deepEqual(e.rang_quick3, { gespielt: true, ladung: 1, folge: [true], gehandelt: [0] });
  assert.deepEqual(e.rang_quick2, { gespielt: true, ladung: 1, folge: [], gehandelt: [] });
  assert.deepEqual(e.rang_hind3, { gespielt: true, ladung: 1, folge: [true], gehandelt: [1], frei10: true });
  assert.deepEqual(e.rang_hind2, { gespielt: true, ladung: 1, folge: [], gehandelt: [], frei10: true });
  // ★ Wolflesia „with this Creature": der normale Guss des Helden ihrer Spalte nimmt die Hauptaktion bzw. ist in der Main Phase nicht möglich — ihre Gewährung bleibt;
  // wirkt SIE (viaCreatureInstId), zahlt ihre Gewährung (Action Phase: Hauptaktion bleibt offen).
  assert.deepEqual(e.wolf_heldAP, { gespielt: true, ladung: 1, folge: [true], gehandelt: [0], hand: ['Nimble Monkee'] });
  assert.deepEqual(e.wolf_heldMP, { gespielt: false, ladung: 1, folge: [], gehandelt: [], hand: ['Brilliant Idea'] });
  assert.deepEqual(e.wolf_viaAP, { gespielt: true, ladung: 0, folge: [false], gehandelt: [], hand: ['Nimble Monkee'] });
  assert.deepEqual(e.wolf_viaMP, { gespielt: true, ladung: 0, folge: [], gehandelt: [], hand: ['Nimble Monkee'] });
  // ★ Weder Kent/Chalice (Spieler-Aktionssperre) noch Plant Golem (Helden-Sperre) verhindern den Place.
  assert.deepEqual(e.sperre_kent, { gespielt: true, liste: ['500 Piranhas in a Monster Suit'] });
  assert.deepEqual(e.sperre_chalice, { gespielt: true, liste: ['500 Piranhas in a Monster Suit'] });
  assert.deepEqual(e.sperre_golem, { gespielt: true, liste: ['500 Piranhas in a Monster Suit'] });
  // ★ Temple of Sacrifice: „No Sacrifice" nur im Hauptaktions-Fall (dann spielt die Hauptaktion Temple ohne Opfer); Main Phase: Standard („Cancel"), die Karte bleibt auf der Hand.
  assert.deepEqual(e.temple_haupt, { knopf: 'No Sacrifice', folge: [true], imSpiel: true });
  assert.deepEqual(e.temple_main, { knopf: null, folge: [], imSpiel: false });
});

test('„place" löst keine Aktions-Zuhörer aus: Bleed, Flashbang, Zugzähler, Aktionsfolge — Madame Guillotine hört „places a Creature"', async () => {
  // Spielgestalter 14.12.2026: „Auch diese sollen entfallen; 'place' gilt nicht als Action und wird auch von keinem Hero ausgeführt, Bleed würde hier sowieso keinen Sinn ergeben."
  const t = neu();
  t.ps.heroes[0].statuses.bleeding = { duration: 3 };
  const fb = t.e._trackCard('Flashbang', 1, 'deleted', -1, -1);
  fb.counters = { flashbangTargetIdx: 0, flashbangArmedTurn: t.gs.turn };
  const gemeldet = [];
  const _impl = t.e._runHooksImpl.bind(t.e);
  t.e._runHooksImpl = async (name, ctx) => { gemeldet.push(name); return _impl(name, ctx); };
  const ctx = { actionType: 'creature', playerIdx: 0, heroIdx: 0, cardName: 'Deepsea Werewolf', isAdditional: false, isInherent: true, isFree: false, platzieren: true, _skipReactionCheck: true, _missionGebucht: true };
  for (const haken of ['onActionUsed', 'onAdditionalActionUsed', 'onAnyActionResolved']) await t.e.runHooks(haken, { ...ctx });
  assert.equal(t.ps.heroes[0].hp, 400, 'kein Bleed-Schaden');
  assert.equal(t.ps._actionsPlayedThisTurn || 0, 0, 'kein Zugzähler (The Master\'s Key, Mission)');
  assert.equal(fb.counters.flashbangArmedTurn, t.gs.turn, 'Flashbang bleibt scharf');
  assert.deepEqual(t.e.aktionsfolge(0), [], 'keine Aktionsfolge');
  assert.deepEqual(gemeldet, ['onCreaturePlaceResolved'], 'kein Aktions-Zuhörer, nur die Place-Meldung');
  assert.equal(t.e._bleedTriggersForAction(ctx), false);
  // Madame Guillotine (Gegner) zählt den Place als „places a Creature".
  const mg = require('../cards/effects/madame-guillotine-the-great-equalizer');
  assert.equal(typeof mg.hooks.onCreaturePlaceResolved, 'function');
  // Gegenprobe: dieselbe Meldung als Aktion löst Bleed und Flashbang aus.
  const u = neu();
  u.ps.heroes[0].statuses.bleeding = { duration: 3 };
  await u.e.runHooks('onAnyActionResolved', { ...ctx, platzieren: undefined });
  assert.equal(u.ps.heroes[0].hp, 350, 'eine echte Aktion blutet');
  assert.equal(u.ps._actionsPlayedThisTurn, 1);
});

test('Fire Bolts: freiwillige Zusatzaktion bleibt angeboten (keine Hauptaktions-Auslassung)', () => {
  // Spielgestalter 14.12.2026: „Fire Bolts, wenn als erster eigene Destruction-Spell von einem ausreichend mächtigen Nutzer gecastet, soll die Additional-Version für 200 Recoil anbieten!"
  const fb = require('../cards/effects/fire-bolts');
  assert.equal(fb.freiwilligeZusatzaktion, true);
  assert.doesNotMatch(ohneKommentare(fs.readFileSync(path.join(FX, 'fire-bolts.js'), 'utf8')).join('\n'), /spielNimmtHauptaktion/, 'Fire Bolts überspringt seine Wahl nicht');
  const t = neu();
  t.gs._spellFreeAction = true;
  assert.equal(t.e.freiwilligeZusatzaktionGewaehlt('Fire Bolts'), true);
  assert.equal(t.e.freiwilligeZusatzaktionGewaehlt('Cool Rescue'), false, 'nur ausdrücklich erklärte Karten');
  delete t.gs._spellFreeAction;
  assert.equal(t.e.freiwilligeZusatzaktionGewaehlt('Fire Bolts'), false, 'nur nach „Ja"');
});

test('CPU: Aktionsplanung liest die Hauptaktion über das Engine-Prädikat', () => {
  // Spielgestalter 14.12.2026 („Ja, unbedingt anpassen"): solange die Hauptaktion unbenutzt ist, nimmt jede Aktion sie — die CPU fährt nach einem Gratis-Spiel davor
  // (Fire Bolts mit Zusatzaktion, „place") einen weiteren Durchgang der Action Phase und wertet das im Rollout mit.
  const cpu = ohneKommentare(fs.readFileSync(path.join(FX, '_cpu.js'), 'utf8')).join('\n');
  assert.match(cpu, /function hauptaktionNochFrei\([^)]*\)\s*\{[^}]*engine\.hauptaktionZuerst/);
  assert.match(cpu, /\|\| \(!!_apLetzterDurchgang && hauptaktionNochFrei\(engine, cpuIdx\)\)/, 'Combo-Schleife der Action Phase');
  assert.doesNotMatch(cpu, /_cpuAPFreePlay = true[^\n]*heroesActedThisTurn|heroesActedThisTurn[^\n]*\)\.length === 0\) engine\._cpuAPFreePlay/, 'kein Handzähler für das Gratis-Spiel');
});

test('ohne Sperre bleiben Triumphant Return und Trample Sounds spielbar', () => {
  const t = neu();
  t.ps.abilityZones[1][0] = ['Fighting'];   // der wiederbelebte Hero kann Quick Attack wirken (ohne mögliche Action wird die Karte nicht angeboten)
  assert.equal(require('../cards/effects/triumphant-return').heroRevivedCondition(t.gs, 0, t.e, { controller: 0, hero: t.ps.heroes[1], heroOwner: 0, heroIdx: 1 }), true);
  assert.equal(require('../cards/effects/trample-sounds-in-the-forest').ascensionReactionCondition(t.gs, 0, t.e), true);
  t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 1;
  assert.equal(require('../cards/effects/trample-sounds-in-the-forest').ascensionReactionCondition(t.gs, 0, t.e), true, 'Mission mit Ladung: die Aktion kostet eine Ladung');
});

// ── Teil B: statischer Scan ───────────────────────────────────────────────────────────────────────────────────────

const dateien = fs.readdirSync(FX).filter(f => f.endsWith('.js') && f !== '_engine.js');
const quelle = Object.fromEntries(dateien.map(f => [f, fs.readFileSync(path.join(FX, f), 'utf8')]));
const ohneKommentare = (src) => src.split('\n').map(z => z.replace(/^\s*(\/\/|\*|\/\*).*$/, '').replace(/\s\/\/.*$/, ''));

function fundstellen(re, { nur } = {}) {
  const out = [];
  for (const f of nur || dateien) {
    ohneKommentare(quelle[f]).forEach((z, i) => { if (re.test(z)) out.push(`${f}:${i + 1}`); });
  }
  return out;
}
const dateiAus = (stelle) => stelle.split(':')[0];
function pruefe(stellen, erlaubt, was) {
  const fremd = stellen.filter(s => !erlaubt[dateiAus(s)]);
  assert.deepEqual(fremd, [], `${was} — über die zentralen Tore führen oder mit Begründung in die Ausnahmeliste dieses Tests:\n  ${fremd.join('\n  ')}`);
  for (const f of Object.keys(erlaubt)) assert.ok(quelle[f], `Ausnahmeliste nennt eine Datei, die es nicht mehr gibt: ${f}`);
}

test('Scan: kein Zweitaktions-Bonus wird von Hand über Phasen-/Zugzähler bestimmt', () => {
  const erlaubt = {
    'learning.js': 'Buchhaltung des Nachgusses wie im Spielweg (`=== 2` verbraucht `_bonusMainActions`), keine Verfügbarkeitsprüfung',
    'grand-inquisitor-karian.js': 'Skill Test hat keine Aktionsfolge — dort bleibt die alte Zählung',
  };
  pruefe(fundstellen(/_actionsPlayedThis(Phase|Turn)\s*(\|\|\s*0\)\s*)?(===|>=|>|<=|<)\s*[12]\b/), erlaubt,
    'Zweite Aktion über `_actionsPlayedThisPhase/-Turn` statt `engine.zweiteAktionOffen`');
});

test('Scan: Bonus-Plätze (`_bonusMainActions`, `bonusActions`) nur über `bonusPlatzFuer`/`bonusHauptaktionFrei`/`bonusAktionFuer`', () => {
  const erlaubt = {
    'ghuanjun-the-undead-martial-artist.js': 'eigene Kombo (Attack-Filter `allowedTypes`, Zählung); ob der Platz nutzbar ist, entscheidet der Spielweg über `bonusAktionFuer`',
    'grand-inquisitor-karian.js': 'eigenes Leben des Bonus (halten/verfallen), Nutzbarkeit über `bonusAktionFuer` (`zweiteAktion: true`)',
    'learning.js': 'Verbrauch von `_bonusMainActions` beim Nachguss (Buchhaltung)',
    '_cpu.js': 'Bewertungs-Heuristik (MCTS aus/an), keine Spielbarkeit',
  };
  pruefe(fundstellen(/(_bonusMainActions|bonusActions\??\.remaining)\s*(\|\|\s*0\)\s*)?>\s*0/), erlaubt, 'Bonus-Platz von Hand geprüft');
  // Wer einen Platz SCHREIBT, steht hier — jeder neue Schreiber wird bewusst geprüft (Duigno/Mission sperren über die Engine-Prädikate).
  const schreiber = {
    'clausss-the-no-nonsense-cultist.js': '`_bonusMainActions = 1` (zweite Aktion dieser Action Phase)',
    'ghuanjun-the-undead-martial-artist.js': 'Kombo: zwei Attacks als Zusatzaktionen',
    'grand-inquisitor-karian.js': 'zweite Aktion mit `zweiteAktion: true`',
  };
  pruefe(fundstellen(/(_bonusMainActions|\bbonusActions)\s*=\s*(\{|[1-9])/), schreiber, 'Neuer Schreiber eines Bonus-Platzes');
});

test('Scan: jeder Zweitaktions-Zuschlag hängt am gemeinsamen Halten/Verpuffen', () => {
  const stellen = fundstellen(/isSecondActionGrant:\s*true/).filter(s => dateiAus(s) !== '_second-action-shared.js');
  const ohne = [...new Set(stellen.map(dateiAus))].filter(f => !/\.\.\.secondActionHooks\b/.test(quelle[f]));
  assert.deepEqual(ohne, [], 'registriert `isSecondActionGrant` ohne `...secondActionHooks` (Halten/Verpuffen über `zweiteAktionOffen`)');
  assert.deepEqual(fundstellen(/secondActionOfTurn/).filter(s => dateiAus(s) !== '_second-action-shared.js'), [],
    '`secondActionOfTurn` ist abgelöst (Spielgestalter 14.12.2026: gezählt wird die Action Phase)');
  assert.match(quelle['_second-action-shared.js'], /onAnyActionResolved:\s*async/);
  assert.match(quelle['_second-action-shared.js'], /zweiteAktionOffen/);
});

test('Scan: Effekt-Zusatzaktionen (Guss/Beschwörung „as an additional Action") gehen durch ein Tor', () => {
  const tore = /zusatzaktionGesperrt|kannSofortWirken|effektGussErlaubt|eligibleSummonZones|zusatzaktionVorbuchen|heroActionLocked/;   // `heroActionLocked` (_summon-eligibility) fragt `zusatzaktionGesperrt`
  const erlaubt = {
    'hipdall-protector-of-coolness.js': 'Coolness-Stack: gesperrt zentral in `engine.actionPlayTopOfCoolnessStack`',
  };
  const melder = [...new Set(fundstellen(/meldeGussAlsAktion\(|meldeBeschwoerungAlsAktion\(/).map(dateiAus))];
  const ohne = melder.filter(f => !tore.test(quelle[f]) && !erlaubt[f]);
  assert.deepEqual(ohne, [], 'meldet eine Zusatzaktion ohne Tor (`zusatzaktionGesperrt`/`kannSofortWirken`/`effektGussErlaubt`/`eligibleSummonZones`)');

  // Jeder Sofort-Guss einer Karte ist entweder eine Zusatzaktion (dann `alsZusatzaktion`/`pruefenZusatz` → Tor in `_castSpellImmediately`) oder hier begründet.
  const gussErlaubt = {
    'friedhelm-the-misled-avenger.js': 'Heldeneffekt mit Aktionskosten — der Guss ist die bezahlte Aktion selbst, keine Zusatzaktion',
    'sparrow-the-buffoon-of-the-treasure-cave.js': 'Aufstiegs-Bonus „Play the top 3 cards of your Potion Deck, if possible" — ein Effekt ohne Aktion (kein „as an additional Action"); Wirker per `kannSofortWirken` geprüft',
  };
  const ohneFlagge = [];
  for (const f of dateien) {
    if (f.startsWith('_engine')) continue;
    const z = quelle[f].split('\n');
    z.forEach((zeile, i) => {
      if (!/_castSpellImmediately\(/.test(zeile) || /^\s*(\/\/|\*)/.test(zeile)) return;
      const block = z.slice(i, i + 16).join('\n');
      if (!/alsZusatzaktion|pruefenZusatz/.test(block) && !gussErlaubt[f]) ohneFlagge.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(ohneFlagge, [], 'Sofort-Guss ohne `alsZusatzaktion`/`pruefenZusatz` — Zusatzaktion kennzeichnen oder begründet in `gussErlaubt`');
});

test('Scan: Reaktionen, die NUR eine Zusatzaktion sind, fragen die Sperre in ihrer Bedingung', () => {
  const ohne = dateien.filter(f => /isHeroRevivedReaction:\s*true|isAscensionReaction:\s*true/.test(quelle[f])
    && /performImmediateAction/.test(quelle[f]) && !/zusatzaktionGesperrt/.test(quelle[f]));
  assert.deepEqual(ohne, [], 'unter Duigno/Mission ohne Ladung „besser gar nicht spielbar"');
});

test('Scan: Kreaturen, deren Handspiel ein „place" ist, sind als Place markiert (keine Aktion)', () => {
  // Spielgestalter 14.12.2026: „Nur Effekte, die ausdrücklich 'place' sagen, gelten NICHT als verbrauchte Action." Eine Kreatur, die sich laut Text selbst
  // platziert („… to place this Creature …", „Place this Creature …") und dafür eine inhärente Regel hat, braucht die Place-Marke (`inherentIstPlatzieren`).
  const { loadCardEffect } = require('../cards/effects/_loader');
  const db = require('../data/cards.json');
  const karten = Array.isArray(db) ? db : Object.values(db);
  const { e } = neu();
  const ohne = [];
  const gefunden = [];
  for (const c of karten) {
    if (c.cardType !== 'Creature' || !/\bplace this Creature\b/i.test(c.effect || '')) continue;
    const sc = loadCardEffect(c.name);
    if (!sc || sc.inherentAction == null) continue;
    gefunden.push(c.name);
    if (!e.inherentIstPlatzieren(sc)) ohne.push(c.name);
  }
  assert.ok(gefunden.includes('500 Piranhas in a Monster Suit') && gefunden.includes('Deepsea Werewolf'), 'Scan findet die bekannten Place-Kreaturen');
  assert.deepEqual(ohne, [], 'Place-Kreatur ohne Marke `inherentIstPlatzieren`/`inherentAction.platzieren`');
});

test('Scan: die zentralen Tore stehen in Engine und Spielweg', () => {
  const eng = fs.readFileSync(path.join(FX, '_engine.js'), 'utf8');
  const rumpf = (kopf) => { const i = eng.indexOf('\n' + kopf); assert.ok(i >= 0, kopf); return eng.slice(i, eng.indexOf('\n  }\n', i)); };   // genau diese Methode: Kopf und schließende Klammer am Zeilenanfang (2 Leerzeichen)
  assert.match(rumpf('  async performImmediateAction('), /this\._sofortAktion\(/);   // reicht nur durch
  assert.match(rumpf('  async _sofortAktion('), /_sofortaktionGesperrt/);
  assert.match(rumpf('  async performImmediateActionAnyHero('), /this\._sofortAktionBeliebigerHeld\(/);
  assert.match(rumpf('  async _sofortAktionBeliebigerHeld('), /_sofortaktionGesperrt/);
  assert.match(rumpf('  async _castSpellImmediately('), /this\._sofortGuss\(/);
  assert.match(rumpf('  async _sofortGuss('), /zusatzaktionGesperrt/);
  assert.match(rumpf('  async summonCreatureWithHooks('), /zusatzaktionGesperrt/);
  assert.match(rumpf('  _isSecondActionGrantAvailable('), /zweiteAktionOffen[\s\S]*fremderZusatzBonusGesperrt/);
  assert.match(rumpf('  cardHasInherentAction('), /zusatzaktionGesperrt/);
  assert.match(rumpf('  getAdditionalActions('), /additionalActionsLocked/);
  // Spielweg: kein Bonus-Platz von Hand — nur der Verbrauch (`=== 2 && … _bonusMainActions …`) darf den Zähler lesen.
  const srv = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8').split('\n');
  const vonHand = srv.map((z, i) => [z, i + 1]).filter(([z]) => /_bonusMainActions\s*\|\|\s*0\)\s*>\s*0/.test(z) && !/_actionsPlayedThisPhase === 2 &&/.test(z) && !/^\s*\/\//.test(z));
  assert.deepEqual(vonHand.map(([, n]) => `server.js:${n}`), [], 'server.js: Bonus-Platz von Hand statt `engine.bonusPlatzFuer`');
});
