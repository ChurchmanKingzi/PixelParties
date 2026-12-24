'use strict';
// Mut-Ants (PP MBS1): Königsei, Formikael, Bernsteinfossil, Pflegerin, Larve, Leibgarde, Soldat, Neurotoxic.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const root = path.join(__dirname, '..');
const ALLE = require('../data/cards.json');

const EGG = "Mut-Ant King's Egg";
const KING = 'Formikael, the Mut-Ant King';
const AMBER = 'Mut-Ant Amber Fossil';
const CARE = 'Mut-Ant Caregiver';
const LARVA = 'Mut-Ant Larva';
const GUARD = 'Mut-Ant Royal Guard';
const SOLDIER = 'Mut-Ant Soldier';
const NEURO = 'Neurotoxic Mut-Ant';
const NAMEN = [EGG, KING, AMBER, CARE, LARVA, GUARD, SOLDIER, NEURO];
const CREATUREN = NAMEN.filter(n => n !== KING);

/**
 * Brett mit zwei Spielern. `antwort(prompt, pi)` beantwortet Prompts; `ziel(targets, cfg)` die Zielwahl.
 * Kreaturen: `leg(pi, heroIdx, slot, name, hp?)`.
 */
function neu({ antwort, ziel } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, statuses: {} });
  const spieler = (name, a) => ({ username: name, socketId: name, hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
    heroes: [held(a + '0'), held(a + '1'), { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [spieler('Ich', 'H'), spieler('Gegner', 'G')] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push(p); return antwort ? antwort(p, pi) : (p.type === 'confirm' ? { confirmed: true } : null); };
  e.promptEffectTarget = async (pi, targets, cfg) => { const w = ziel ? ziel(targets, cfg, pi) : null; return w || []; };
  for (const pi of [0, 1]) for (const hi of [0, 1]) e._trackCard(gs.players[pi].heroes[hi].name, pi, 'hero', hi, -1);
  const leg = (pi, hi, si, name, hp) => {
    gs.players[pi].supportZones[hi][si] = [name];
    const inst = e._trackCard(name, pi, 'support', hi, si);
    inst.counters.currentHp = hp ?? (ALLE.find(c => c.name === name)?.hp ?? 100);
    return inst;
  };
  return { e, gs, events, fragen, ich: gs.players[0], gegner: gs.players[1], leg };
}
const quelleGegner = { name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 };
const lebt = (t, inst) => t.e.cardInstances.includes(inst) && inst.zone === 'support';
const schlag = (t, inst, n, typ = 'destruction_spell', quelle = quelleGegner, opts = {}) =>
  t.e.actionDealCreatureDamage(quelle, inst, n, typ, { sourceOwner: quelle.owner, ...opts });
/** Zielwahl: alle angebotenen Ziele mit passendem Namen. */
const waehle = (...namen) => (targets) => namen.map(n => targets.find(x => (x.cardName || '').startsWith(n) || x.id === n)).filter(Boolean).map(x => x.id);

test('Kartendaten: acht Karten in PP MBS1, Archetyp Mut-Ants, Stufen/HP, de/Academy, Platzhalterbild (intern markiert)', () => {
  const daten = Object.fromEntries(NAMEN.map(n => [n, ALLE.find(c => c.name === n)]));
  for (const n of NAMEN) {
    const k = daten[n];
    assert.ok(k, n); assert.equal(k.setID, 'PP MBS1', n); assert.equal(k.archetype, 'Mut-Ants', n); assert.equal(k.skilltestLegal, false, n);
    assert.ok(loadCardEffect(n), n + ' lädt');
  }
  const stufen = { [EGG]: [0, 200], [AMBER]: [3, 80], [CARE]: [1, 30], [LARVA]: [0, 10], [GUARD]: [3, 50], [SOLDIER]: [2, 50], [NEURO]: [2, 30] };
  for (const [n, [lv, hp]] of Object.entries(stufen)) {
    assert.equal(daten[n].level, lv, n); assert.equal(daten[n].hp, hp, n); assert.equal(daten[n].spellSchool1, 'Summoning Magic', n);
    assert.equal(daten[n].subtype, n === GUARD ? 'Surprise' : 'Normal', n);
  }
  const k = daten[KING];
  assert.equal(k.cardType, 'Hero'); assert.equal(k.hp, null); assert.equal(k.atk, null); assert.equal(k.startingAbility1, ''); assert.equal(k.startingAbility2, '');
  assert.match(k.effect, /cannot be one of your starting Heroes/);
  assert.match(k.effect, /with one or more Incubation Counters/);
  assert.match(daten[LARVA].effect, /\n\* .*\n\* /, 'zwei Aufzählungspunkte');
  const de = require('../data/i18n/de-cards.json');
  const idx = require('../data/card-art/index.json');
  for (const n of NAMEN) {
    assert.ok(de[n]?.name && de[n]?.effect, n); assert.ok(de._gender[n], n);
    assert.equal(idx[n].platzhalter, true, n);
    assert.ok(fs.existsSync(path.join(root, 'public/cardgen/art', idx[n].id + '.webp')), n);
    for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
      assert.ok(JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).some(c => c.n === n), f + ' ' + n);
    }
  }
  assert.equal(de._archetypes['Mut-Ants'], 'Mutameisen');
});

// ─── Königsei ───
test('Königsei: nur 1 pro Spiel, auch durch Platzieren', async () => {
  const t = neu();
  t.ich.hand.push(EGG, EGG); t.gegner.hand.push(EGG);
  assert.ok(await t.e.actionPlaceCreature(EGG, 0, 0, 0));
  assert.equal(await t.e.actionPlaceCreature(EGG, 0, 1, 0), null, 'zweite Kopie');
  assert.equal(loadCardEffect(EGG).canSummon({ _engine: t.e, cardOwner: 0 }), false);
  assert.ok(await t.e.actionPlaceCreature(EGG, 1, 0, 0), 'der Gegner hat sein eigenes Limit');
});

test('Königsei: nur Schaden besiegt es — weder Zerstören noch Opfern noch Ablegen; Formikael darf opfern', async () => {
  const t = neu();
  const ei = t.leg(0, 0, 0, EGG);
  await t.e.actionDestroyCard({ name: 'Sun Beam', owner: 1 }, ei);
  assert.ok(lebt(t, ei), 'Zerstören');
  assert.equal(await t.e.opfereKreatur(ei, { name: 'Temple', owner: 0 }), false); assert.ok(lebt(t, ei), 'Opfern');
  assert.ok(!t.e.getSacrificableCreatures(0).some(c => c.inst === ei), 'kein Opferkandidat');
  await t.e.actionMoveCard(ei, 'discard', -1, -1, {});
  assert.ok(lebt(t, ei), 'Ablegen');
  await schlag(t, ei, 500);
  assert.ok(!lebt(t, ei), 'Schaden besiegt es');
});

test('Königsei: Schaden ist nicht negierbar, aber senkbar; Effekte nicht negierbar, nie unwählbar', async () => {
  const t = neu();
  const ei = t.leg(0, 0, 0, EGG);
  ei.counters.negated = true;
  assert.equal(t.e.isCreatureEffectSuppressed(ei), false, 'Effekte nicht negierbar');
  // Tor-Schild (Negation) hält nicht, ein Senkungs-Haken schon
  t.e.gs._defendingTheGate = { 0: true };
  ei.counters.buffs = { cloudy: { damageMultiplier: 0.5 } };
  await schlag(t, ei, 100);
  assert.equal(ei.counters.currentHp, 150, 'halbiert, nicht negiert');
  ei.counters.untargetable_all = true;
  assert.equal(t.e._boardGuardsCreatureChoice(ei, 1), false);
  const ziele = [{ id: 'equip-0-0-0', type: 'equip', owner: 0, heroIdx: 0, slotIdx: 0, cardName: EGG, cardInstance: ei }];
  delete t.e.promptEffectTarget;   // die echte Zielwahl (selbst gebaute Liste); die Frage an den Client bleibt offen
  t.e.promptEffectTarget(1, ziele, {}).catch(() => {});
  await new Promise(r => setImmediate(r));
  assert.ok(!ziele[0].ineligible, 'bleibt wählbar');
});

test('Königsei: max HP −50 nur bei echtem Heilen/Erhöhen, nie unter 1', async () => {
  const t = neu();
  const ei = t.leg(0, 0, 0, EGG);
  await t.e.actionHealCreature({ name: 'Heal', owner: 0 }, ei, 40);
  assert.equal(ei.counters.maxHp ?? 200, 200, 'bei vollen HP passiert nichts');
  ei.counters.currentHp = 100;
  await t.e.actionHealCreature({ name: 'Heal', owner: 0 }, ei, 40);
  assert.equal(ei.counters.maxHp, 150); assert.equal(ei.counters.currentHp, 140);
  t.e.increaseMaxHp(ei, 50);   // +50 → 200/190, dann −50
  assert.equal(ei.counters.maxHp, 150); assert.equal(ei.counters.currentHp, 150);
  for (let i = 0; i < 5; i++) t.e.increaseMaxHp(ei, 1);
  assert.equal(ei.counters.maxHp, 1, 'nie unter 1'); assert.equal(ei.counters.currentHp, 1);
});

test('Königsei: auch direktes Umsetzen von HP zählt als Zuwachs (Steam Dwarf Brewer)', () => {
  const t = neu();
  const ei = t.leg(0, 0, 0, EGG);
  ei.counters.currentHp = 100;
  require('../cards/effects/_steam-dwarf-shared').setCreatureHp(t.e, ei, 200);
  assert.equal(ei.counters.maxHp, 150);
  assert.equal(ei.counters.currentHp, 150);
});

test('Königsei: am eigenen Zugende 1 Brutmarker', async () => {
  const t = neu();
  const ei = t.leg(0, 0, 0, EGG);
  await t.e.runHooks('onTurnEnd', { turn: 5, activePlayer: 0 });
  assert.equal(ei.counters.incubationCounter, 1);
  t.gs.activePlayer = 1;
  await t.e.runHooks('onTurnEnd', { turn: 6, activePlayer: 1 });
  assert.equal(ei.counters.incubationCounter, 1, 'nicht im Zug des Gegners');
});

// ─── Formikael ───
async function koenig(t, { brut = 4, heroIdx = 0 } = {}) {
  const ei = t.leg(0, heroIdx === 0 ? 1 : 0, 0, EGG);
  ei.counters.incubationCounter = brut;
  t.ich.hand.push(KING);
  const r = await t.e.performAscension(0, heroIdx, KING, t.ich.hand.indexOf(KING), {});
  return { r, ei };
}

test('Formikael: nur mit Ei ab 1 Brutmarker; erbt Abilities/HP/ATK, Ei geopfert, Counter wandern, +50 HP je Marker, kein Zugende', async () => {
  const t = neu();
  t.ich.hand.push(KING);
  assert.equal(loadCardEffect(KING).ascensionCondition(t.gs, 0, 0, t.e), false, 'ohne Ei');
  const ei0 = t.leg(0, 1, 2, EGG);
  assert.equal(loadCardEffect(KING).ascensionCondition(t.gs, 0, 0, t.e), false, 'Ei ohne Marker');
  t.e._untrackCard(ei0.id); t.ich.supportZones[1][2] = [];
  t.ich.hand.length = 0;
  t.ich.heroes[0].hp = 300; t.ich.abilityZones[0][0] = ['Fighting'];
  const { r, ei } = await koenig(t, { brut: 2 });
  assert.equal(r.success, true); assert.equal(r.skipEndPhase, false);
  const h = t.ich.heroes[0];
  assert.equal(h.name, KING); assert.equal(h.hp, 300 + 100); assert.equal(h.maxHp, 400 + 100); assert.equal(h.atk, 40);
  assert.deepEqual(t.ich.abilityZones[0][0], ['Fighting']);
  assert.equal(h._incubationCounters, 2);
  assert.ok(!lebt(t, ei), 'Ei weg');
  assert.ok(t.ich.discardPile.includes(EGG));
  assert.equal(t.e.getAscensionSkipTargets(0)[0], undefined);
});

test('Formikael: je 4 Marker ein Mut-Ant aus dem Deck in eine freie Zone (Royal Guard nicht, Ei nicht ein zweites Mal)', async () => {
  const hpBeiAbfrage = [];
  const t = neu({ antwort: (p) => {
    if (p.type !== 'cardGallery') return p.type === 'zonePick' ? { heroIdx: p.zones[0].heroIdx, slotIdx: p.zones[0].slotIdx } : { confirmed: true };
    hpBeiAbfrage.push(t.ich.heroes[0].maxHp);
    return { cardName: SOLDIER };
  } });
  t.ich.mainDeck.push(SOLDIER, SOLDIER, GUARD, EGG);
  t.ich._mutAntEiBeschworen = true;
  const { r } = await koenig(t, { brut: 8 });
  assert.equal(r.success, true);
  assert.equal(t.ich.supportZones[0].filter(z => z[0] === SOLDIER).length, 2, 'zweimal platziert');
  const galerien = t.fragen.filter(p => p.type === 'cardGallery');
  assert.deepEqual(galerien[0].cards.map(c => c.name), [SOLDIER], 'weder Royal Guard noch das verbrauchte Ei');
  assert.equal(t.ich.heroes[0].maxHp, 400 + 400);
  assert.deepEqual(hpBeiAbfrage, [800, 800], 'die Bonus-HP stehen schon bei den Platzier-Abfragen');
});

test('Formikael: entfernt Wirts-Spezifisches, behält Normales; nie wieder herunternehmbar', async () => {
  const t = neu();
  const cardDB = t.e._getCardDB();
  assert.ok(cardDB["Crusader's Cutlass"]);
  const crus = t.leg(0, 0, 0, "Crusader's Cutlass");
  const normal = t.leg(0, 0, 1, 'Legendary Sword of a Barbarian King');
  const verdeckt = t.leg(0, 0, 2, 'Cybug BEE'); verdeckt.faceDown = true;
  t.ich.surpriseZones[0] = ['Booby Trap'];
  t.ich.heroes[0]._evolutionCounters = 3; t.ich.heroes[0].statuses.burned = { stacks: 1 };
  await koenig(t, { brut: 1 });
  const h = t.ich.heroes[0];
  assert.equal(h.name, KING);
  assert.equal(t.ich.supportZones[0][0].length, 0, 'Crusader-Waffe gelöscht'); assert.ok(t.ich.deletedPile.includes("Crusader's Cutlass"));
  assert.deepEqual(t.ich.supportZones[0][1], ['Legendary Sword of a Barbarian King'], 'normales Equip bleibt');
  assert.equal(t.ich.supportZones[0][2].length, 0, 'verdeckte Surprise-Kreatur gelöscht');
  assert.deepEqual(t.ich.surpriseZones[0], ['Booby Trap'], 'Surprise Zone bleibt');
  assert.equal(h._evolutionCounters, undefined); assert.ok(h.statuses.burned, 'Status bleibt');
  assert.ok(lebt(t, normal)); void crus;
  assert.equal((await t.e.performDescend(0, 0)).success, false);
});

test('Formikael: +10 Schaden je Marker nur für eigene „Mut-Ant"-Creatures, ruht bei Frost', async () => {
  const t = neu();
  t.ich.heroes[0].name = KING; t.ich.heroes[0]._incubationCounters = 3;
  t.e.cardInstances.find(c => c.zone === 'hero' && c.owner === 0 && c.heroIdx === 0).name = KING;
  const soldat = t.leg(0, 1, 0, SOLDIER);
  const hero = t.gegner.heroes[0];
  await t.e.actionDealDamage(soldat, hero, 10, 'creature');
  assert.equal(400 - hero.hp, 40);
  const gk = t.leg(1, 0, 0, 'Mummy Maker Machine', 500);
  await schlag(t, gk, 10, 'creature', soldat);
  assert.equal(gk.counters.currentHp, 460);
  await t.e.actionDealDamage({ name: 'Cute Cat', owner: 0, controller: 0, heroIdx: 0 }, hero, 10, 'creature');
  assert.equal(400 - hero.hp, 50, 'fremde Quelle ohne Bonus');
  t.ich.heroes[0].statuses.frozen = { duration: 1 };
  await t.e.actionDealDamage(soldat, hero, 10, 'creature');
  assert.equal(400 - hero.hp, 60, 'eingefroren: kein Bonus');
});

// ─── Bernsteinfossil ───
test('Bernsteinfossil: ohne Formikael wird jeder Schaden 0 (True Damage geht durch), mit ihm nimmt es Schaden', async () => {
  const t = neu();
  const a = t.leg(0, 0, 0, AMBER);
  await schlag(t, a, 50);
  assert.equal(a.counters.currentHp, 80);
  await t.e.actionDealTrueDamage(quelleGegner, a, 30, { type: 'other' });
  assert.equal(a.counters.currentHp, 50, 'unreduzierbar');
  assert.equal(loadCardEffect(AMBER).canActivateCreatureEffect({ _engine: t.e, cardOwner: 0 }), false);
  t.ich.heroes[0].name = KING;
  await schlag(t, a, 20);
  assert.equal(a.counters.currentHp, 30);
  assert.equal(loadCardEffect(AMBER).canActivateCreatureEffect({ _engine: t.e, cardOwner: 0 }), true);
});

test('Bernsteinfossil: genau 2 verschiedene Ziele, eines davon darf es selbst sein', async () => {
  const t = neu({ ziel: waehle(AMBER, 'G0') });
  t.ich.heroes[0].name = KING;
  const a = t.leg(0, 1, 0, AMBER);
  const s = loadCardEffect(AMBER);
  const ctx = t.e._createContext(a, {});
  assert.equal(await s.onCreatureEffect(ctx), true);
  assert.equal(a.counters.currentHp, 70);
  assert.equal(t.gegner.heroes[0].hp, 390);
});

// ─── Pflegerin ───
test('Pflegerin: beschwört ein Königsei aus dem Deck als Zusatzaktion; füttert es einmal je Zug', async () => {
  const t = neu({ antwort: (p) => p.type === 'cardGallery' ? { cardName: EGG, source: 'deck' } : (p.type === 'zonePick' ? { heroIdx: p.zones[0].heroIdx, slotIdx: p.zones[0].slotIdx } : { confirmed: true }) });
  t.ich.mainDeck.push(EGG); t.ich.hand.push(CARE);
  await t.e.actionPlaceCreature(CARE, 0, 0, 0);
  const ei = t.e.cardInstances.find(c => c.name === EGG && c.zone === 'support');
  assert.ok(ei, 'Ei beschworen');
  const care = t.e.cardInstances.find(c => c.name === CARE && c.zone === 'support');
  await loadCardEffect(CARE).onCreatureEffect(t.e._createContext(care, {}));
  assert.equal(ei.counters.incubationCounter, 1);
});

// ─── Larve ───
test('Larve: Zugbeginn — Pflichtopfer, dann Ameise in dieselbe Zone', async () => {
  const t = neu({ antwort: (p) => p.type === 'optionPicker' ? { optionId: 'creature' } : (p.type === 'cardGallery' ? { cardName: SOLDIER } : null) });
  const l = t.leg(0, 0, 1, LARVA);
  t.leg(0, 1, 0, EGG);
  t.ich.mainDeck.push(SOLDIER, LARVA, GUARD);
  await t.e.runHooks('onTurnStart', { turn: 5, activePlayer: 0 });
  assert.ok(!lebt(t, l), 'Larve geopfert'); assert.deepEqual(t.ich.supportZones[0][1], [SOLDIER]);
});

test('Larve: nur ein Effekt möglich → der wird genommen; keiner → ohne Wirkung geopfert', async () => {
  const t = neu();
  const l = t.leg(0, 0, 1, LARVA);
  const ei = t.leg(0, 1, 0, EGG);
  await t.e.runHooks('onTurnStart', { turn: 5, activePlayer: 0 });
  assert.equal(ei.counters.incubationCounter, 2); assert.ok(!lebt(t, l));
  const u = neu();
  const l2 = u.leg(0, 0, 1, LARVA);
  await u.e.runHooks('onTurnStart', { turn: 5, activePlayer: 0 });
  assert.ok(!lebt(u, l2)); assert.ok(u.ich.discardPile.includes(LARVA));
});

// ─── Leibgarde ───
test('Leibgarde: Surprise bei Schaden an einem eigenen Mut-Ant, −50 und aufs Brett; auch bei Eigenschaden', async () => {
  const t = neu();
  t.ich.surpriseZones[0] = [GUARD];
  t.e._trackCard(GUARD, 0, 'surprise', 0, 0);
  t.ich.abilityZones[0][0] = ['Summoning Magic', 'Summoning Magic', 'Summoning Magic'];
  const a = t.leg(0, 0, 0, SOLDIER);
  await t.e.actionDealCreatureDamage({ name: 'Cyclson', owner: 0, controller: 0, heroIdx: 0 }, a, 80, 'creature', { sourceOwner: 0 });
  assert.equal(a.counters.currentHp, 20, '80 − 50');
  assert.ok(t.ich.supportZones[0].some(z => z[0] === GUARD), 'Garde im Feld');
});

test('Royal Guard: True Damage (Acid Vial, Rockfall) wird nicht gesenkt, normaler Schaden schon — an Creature wie Hero', async () => {
  for (const [wahr, hero, soll] of [[true, false, 250], [false, false, 300], [true, true, 250], [false, true, 300]]) {
    const t = neu();
    t.ich.abilityZones[0][0] = ['Summoning Magic', 'Summoning Magic', 'Summoning Magic'];
    t.ich.surpriseZones[0] = [GUARD];
    t.e._trackCard(GUARD, 0, 'surprise', 0, 0);
    if (hero) t.ich.heroes[1].name = KING;
    const inst = t.leg(0, 1, 0, SOLDIER, 400), quelle = { name: wahr ? 'Acid Vial' : 'Fireball', owner: 1, controller: 1, heroIdx: wahr ? -1 : 0 };
    const ziel = hero ? t.ich.heroes[1] : inst;
    if (wahr) await t.e.actionDealTrueDamage(quelle, ziel, 150, { type: 'potion' });
    else if (hero) await t.e.actionDealDamage(quelle, ziel, 150, 'destruction_spell');
    else await schlag(t, inst, 150);
    assert.equal(hero ? ziel.hp : inst.counters.currentHp, soll, JSON.stringify([wahr, hero]));
    assert.ok(t.ich.supportZones[0].some(z => z[0] === GUARD), 'Garde im Feld');
  }
});

test('Leibgarde: kann ihr Hero gerade nicht beschwören, löst sie gar nicht aus (Spielgestalter 24.12.2026, wie jede Surprise-Creature)', () => {
  const darf = (vorbereiten) => {
    const t = neu();
    t.ich.surpriseZones[0] = [GUARD];
    t.ich.abilityZones[0][0] = ['Summoning Magic', 'Summoning Magic', 'Summoning Magic'];
    vorbereiten?.(t);
    return t.e._canHeroActivateSurprise(0, 0, GUARD, { reaktor: 0 });
  };
  assert.equal(darf(), true);
  assert.equal(darf(t => { for (let s = 0; s < 3; s++) t.leg(0, 0, s, SOLDIER); }), false, 'keine freie Support Zone');
  assert.equal(darf(t => { t.ich.abilityZones[0][0] = ['Summoning Magic']; }), false, 'Stufe fehlt');
  assert.equal(darf(t => { t.ich.heroes[0].statuses.frozen = true; }), false, 'gefroren');
  assert.equal(darf(t => { t.ich.heroes[0].statuses.stunned = true; }), false, 'betäubt');
  assert.equal(darf(t => { t.ich.summonLocked = true; }), false, 'Beschwörungsverbot');
});

test('Leibgarde: fremde Ziele lösen nicht aus', () => {
  const t = neu();
  const g = loadCardEffect(GUARD)._test.eigenerMutAnt;
  const fremd = t.leg(0, 1, 0, 'Longclaw');
  assert.equal(g(t.e, 0, { kind: 'creature', owner: 0, heroIdx: 1, inst: fremd }), false);
  const eigen = t.leg(0, 1, 1, SOLDIER);
  assert.equal(g(t.e, 0, { kind: 'creature', owner: 0, heroIdx: 1, inst: eigen }), true);
  assert.equal(g(t.e, 1, { kind: 'creature', owner: 0, heroIdx: 1, inst: eigen }), false);
});

// ─── Soldat ───
test('Soldat: je getroffenem Mut-Ant ein Schlag, höchstens 3 je Zug; 0-Schaden zählt nicht', async () => {
  const t = neu({ ziel: waehle('G0') });
  const s = t.leg(0, 0, 0, SOLDIER);
  const amber = t.leg(0, 0, 1, AMBER);
  const hero = t.gegner.heroes[0];
  await schlag(t, amber, 30);
  assert.equal(400 - hero.hp, 0, '0 Schaden löst nicht aus');
  const g1 = t.leg(0, 1, 0, CARE, 30), g2 = t.leg(0, 1, 1, NEURO, 30), g3 = t.leg(0, 1, 2, LARVA, 10);
  await t.e.processCreatureDamageBatch([g1, g2, g3].map(inst => ({ inst, amount: 5, type: 'destruction_spell', source: quelleGegner, sourceOwner: 1, canBeNegated: true })));
  assert.equal(400 - hero.hp, 30, 'drei Auslöser');
  await schlag(t, g1, 5);
  assert.equal(400 - hero.hp, 30, 'Deckel 3');
  t.gs.turn++;
  await schlag(t, g1, 5);
  assert.equal(400 - hero.hp, 40, 'neuer Zug');
  void s;
});

test('Soldat: schlägt auch zurück, wenn er selbst an dem Schaden stirbt', async () => {
  const t = neu({ ziel: waehle('G0') });
  const s = t.leg(0, 0, 0, SOLDIER);
  await schlag(t, s, 200);
  assert.ok(!lebt(t, s));
  assert.equal(t.gegner.heroes[0].hp, 390);
});

test('Soldat: Schaden an einem Mut-Ant-Hero (Formikael) löst aus', async () => {
  const t = neu({ ziel: waehle('G0') });
  t.ich.heroes[0].name = KING;
  t.e.cardInstances.find(c => c.zone === 'hero' && c.owner === 0 && c.heroIdx === 0).name = KING;
  t.leg(0, 1, 0, SOLDIER);
  await t.e.actionDealDamage(quelleGegner, t.ich.heroes[0], 10, 'destruction_spell');
  assert.equal(t.gegner.heroes[0].hp, 390);
});

// ─── Neurotoxic ───
test('Neurotoxic: 10 Schaden und Stun; danach kann Schaden an den EIGENEN Zielen nicht gesenkt/negiert werden; verfällt zu Beginn des nächsten eigenen Zuges', async () => {
  const t = neu({ ziel: waehle('G0') });
  const n = t.leg(0, 0, 0, NEURO);
  const amber = t.leg(0, 0, 1, AMBER);
  assert.equal(await loadCardEffect(NEURO).onCreatureEffect(t.e._createContext(n, {})), true);
  assert.equal(t.gegner.heroes[0].hp, 390);
  assert.ok(t.gegner.heroes[0].statuses.stunned);
  assert.ok(!t.gegner.heroes[0].statuses.poisoned);
  await schlag(t, amber, 30);
  assert.equal(amber.counters.currentHp, 50, 'Bernsteinschutz aufgehoben');
  t.gs.activePlayer = 1; t.gs.turn = 6;
  t.e._schutzAufhebungVerfallen();
  assert.equal(t.e.schadensSchutzAufgehoben(0), true, 'im Zug des Gegners noch aktiv');
  t.gs.activePlayer = 0; t.gs.turn = 7;
  t.e._schutzAufhebungVerfallen();
  assert.equal(t.e.schadensSchutzAufgehoben(0), false);
});

test('Neurotoxic mit Formikael: zusätzlich 1 Gift, und der Schutz der GEGNER fällt statt des eigenen', async () => {
  const t = neu({ ziel: waehle('G0') });
  t.ich.heroes[0].name = KING;
  const n = t.leg(0, 1, 0, NEURO);
  await loadCardEffect(NEURO).onCreatureEffect(t.e._createContext(n, {}));
  assert.equal(t.gegner.heroes[0].statuses.poisoned.stacks, 1);
  assert.equal(t.e.schadensSchutzAufgehoben(1), true); assert.equal(t.e.schadensSchutzAufgehoben(0), false);
});
