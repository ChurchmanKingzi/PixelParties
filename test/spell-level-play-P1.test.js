'use strict';
// Stufen-Regel (Spielgestalter 16.12.2026) — Durchspiel-Tests Gruppe P1: „Jeder Spell hat ein originales und ein aktuelles Level; Effekte ohne ausdrückliches ‚original level'
// schauen aufs aktuelle." Hier läuft jeweils der ECHTE Karteneffekt (Skript in cards/effects/<karte>.js) einmal ohne und einmal mit Modulation:
//   · Castle of the Light Brigade (Area; Support-Magic-Spells −1, in ALLEN Zonen: Deck, Ablage, Flug, Hand),
//   · Ethan, the Prodigy (Kreatur auf dem Brett; Spells in BEIDEN Händen −1, nur in der Hand — nie im Deck/in der Ablage).
// Vorhandene Stichproben (sweep-A/B/C, castle-of-the-light-brigade) werden ergänzt, nicht wiederholt.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const CASTLE = 'Castle of the Light Brigade';
const ETHAN = 'Ethan, the Prodigy';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
// Doppelspell Decay + Support Magic Lv2: die Datenlage kennt keinen mehr (The Light Brigade Marches ist seit 16.12.2026 Magic Arts + Support, Lv3) — Dangerous Knowledge (Decay + Support, Lv1) wird in DIESEM Prozess auf Lv2 gehoben.
const LBM = 'Dangerous Knowledge';
let lbmHoch = false;   // nur WÄHREND der beiden Klaus-Tests (die anderen Tests brauchen Dangerous Knowledge als gedruckte Lv1)
const mitLBM = async (fn) => { const k = karte(LBM); const alt = k.level; k.level = 2; lbmHoch = true; try { return await fn(); } finally { k.level = alt; lbmHoch = false; } };

function neu({ hand = [], deck = [], discard = [], heldA = 'Held A', heldB = 'Held B' } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => [{ name: n, hp: 400, maxHp: 500, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }];   // verletzt: Heilungen brauchen ein legales Ziel (Entscheidung 178)
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [...hand], heroes: held(heldA), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...deck], discardPile: [...discard], deletedPile: [] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held(heldB), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  if (lbmHoch) Object.assign(e._getCardDB()[LBM], { level: 2 });   // wie oben (jede Engine liest ihre eigene Kopie)
  e._trackCard(heldA, 0, 'hero', 0); e._trackCard(heldB, 1, 'hero', 0);
  gs.players[1].abilityZones[0][2] = ['Fighting']; e._trackCard('Fighting', 1, 'ability', 0, 2);   // Memory Wipe braucht eine Ability beim Gegner, sonst ist er nicht spielbar
  const t = { e, gs };
  // Castle liegt als Area bei Seite `seite` (senkt Support-Magic-Spells überall um 1, beide Seiten)
  t.castle = (seite = 1) => { gs.areaZones[seite].push(CASTLE); const i = e._trackCard(CASTLE, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  // Ethan auf dem Brett (Support-Zone von Held 0 der Seite `seite`): Spells in beiden Händen −1, nur in der Hand
  t.ethan = (seite = 1, slot = 0) => { const i = e._trackCard(ETHAN, seite, 'support', 0, slot); i.zone = 'support'; return i; };
  t.faehigkeit = (seite, schule, n) => { for (let k = 0; k < n; k++) { gs.players[seite].abilityZones[0][k] = [schule]; e._trackCard(schule, seite, 'ability', 0, k); } };
  // Instanz eines Brettspiels (Kreatur/Held-Skript) mit echtem Kontext
  t.ctx = (inst, extra = {}) => e._createContext(inst, { ...extra });
  return t;
}

test('Harness: Castle senkt Healing Melody (Lv2) überall, Ethan nur in der Hand (beide Seiten)', () => {
  const t = neu({ hand: ['Healing Melody'] });
  const hm = karte('Healing Melody');
  assert.equal(hm.level, 2);
  assert.equal(t.e.aktuelleStufe(hm, 0, { handIdx: 0 }), 2);
  t.ethan(1);
  assert.equal(t.e.aktuelleStufe(hm, 0, { handIdx: 0 }), 1, 'Ethan: Hand −1');
  assert.equal(t.e.aktuelleStufe(hm, 1, { handIdx: 0 }), 1, 'Ethan wirkt für BEIDE Hände (Wert bei Seite 1)');
  assert.equal(t.e.aktuelleStufe(hm, 0, { pileSide: 'deck' }), 2, 'Ethan: nicht im Deck');
  assert.equal(t.e.aktuelleStufe(hm, 0, { pileSide: 'flug' }), 2, 'Ethan: nicht im Flug');
  t.castle(1);
  assert.equal(t.e.aktuelleStufe(hm, 0, { pileSide: 'deck' }), 1, 'Castle: Deck −1');
  assert.equal(t.e.aktuelleStufe(hm, 0, { pileSide: 'discard' }), 1, 'Castle: Ablage −1');
  assert.equal(t.e.aktuelleStufe(hm, 0, { handIdx: 0 }), 0, 'Castle + Ethan: Hand −2');
});

// ─────────────────────────────────────────────────────────────────────────────
// Call for Help — „Choose a level 2 or lower Spell from your deck or hand and play it immediately as an additional Action"
// ─────────────────────────────────────────────────────────────────────────────
async function callForHelp(t, { stage = null } = {}) {
  const script = require('../cards/effects/call-for-help');
  const e = t.e;
  const inst = e._trackCard('Call for Help', 0, 'hand', 0, -1);
  t.gs.players[0]._lastCreatureDefeatedTurn = t.gs.turn;
  const out = { angebot: null, gewirkt: null };
  e.promptSpellAuswahl = async (pi, cfg) => { out.angebot = cfg.cards.map(c => `${c.source}:${c.name}`).sort(); const w = stage ? cfg.cards.find(c => `${c.source}:${c.name}` === stage) : cfg.cards[0]; return w ? { cardName: w.name, source: w.source } : { cancelled: true }; };
  e._castSpellImmediately = async (pi, hi, name, o) => { out.gewirkt = { name, fromZone: o.fromZone, poolIndex: o.poolIndex }; return { cancelled: false }; };
  assert.equal(script.spellPlayCondition(t.gs, 0), true);
  await script.hooks.onPlay(t.ctx(inst, { playedCard: inst }));
  return out;
}

test('Call for Help: Handkopie Lv3 ist mit Ethan (Hand −1) wählbar, ohne Ethan nicht; die Deckkopie bleibt bei Lv3 (Ethan wirkt nur in der Hand)', async () => {
  const LV3 = 'Memory Wipe';
  assert.equal(karte(LV3).level, 3);
  assert.equal(karte(LV3).subtype, 'Normal');
  // ohne Modulation: nichts wählbar
  const t0 = neu({ hand: [LV3], deck: [LV3] });
  const o0 = await callForHelp(t0);
  assert.equal(o0.angebot, null, 'Lv3 in Hand und Deck > 2: kein Angebot');
  // mit Ethan: nur die Handkopie (aktuelle Handstufe 2); die Deckkopie bleibt Lv3
  const t1 = neu({ hand: [LV3], deck: [LV3] });
  t1.ethan(1);
  const o1 = await callForHelp(t1);
  assert.deepEqual(o1.angebot, [`hand:${LV3}`], 'Ethan: Handkopie Lv3 − 1 = 2 wählbar, Deckkopie nicht');
  assert.deepEqual(o1.gewirkt, { name: LV3, fromZone: 'hand', poolIndex: 0 }, 'und wird wirklich aus der Hand gewirkt');
  // Ethan wirkt auch auf die Hand des Gegenspielers — hier der Ethan der EIGENEN Seite
  const t2 = neu({ hand: [LV3], deck: [] });
  t2.ethan(0);
  assert.deepEqual((await callForHelp(t2)).angebot, [`hand:${LV3}`], 'Ethan auf der eigenen Seite');
});

test('Call for Help: zwei gleichnamige Handkopien — gewirkt wird die, die wirklich Lv ≤ 2 hat (Handrabatt nur auf der zweiten)', async () => {
  const LV3 = 'Memory Wipe';
  const t = neu({ hand: [LV3, LV3] });
  t.gs.players[0]._handLevelOffsets = { 1: -1 };   // nur die Kopie an Platz 1 ist um 1 gesenkt (z. B. Rocky Slime)
  const o = await callForHelp(t);
  assert.deepEqual(o.angebot, [`hand:${LV3}`]);
  assert.deepEqual(o.gewirkt, { name: LV3, fromZone: 'hand', poolIndex: 1 }, 'Kopie 1 (aktuelle Stufe 2), nicht die erste (Stufe 3)');
});

test('Call for Help: Mana Absorbing Crystal (+1 nur in der Hand) macht eine Lv2-Handkopie unwählbar, die Deckkopie bleibt Lv2', async () => {
  const LV2 = 'Healing Melody';
  const t = neu({ hand: [LV2, 'Mana Absorbing Crystal'], deck: [LV2] });
  const o = await callForHelp(t);
  assert.deepEqual(o.angebot, [`deck:${LV2}`], 'Hand: Lv2 + 1 = 3 > 2; Deck: Lv2');
  const t2 = neu({ hand: [LV2], deck: [LV2] });
  assert.deepEqual((await callForHelp(t2)).angebot, [`deck:${LV2}`, `hand:${LV2}`].sort(), 'ohne Kristall: beide wählbar');
});

test('Call for Help: Castle senkt die Deckkopie (Mission of the Light Brigade Lv4 → 3 bleibt über der Grenze); eine Senkung auf der Karte selbst (Divine-Gift-Muster) holt eine Lv3-Deckkopie unter 3', async () => {
  const t = neu({ deck: ['Mission of the Light Brigade'] });
  t.castle(1);
  assert.equal(t.e.spellStufeUeberall(karte('Mission of the Light Brigade'), 0, 'deck'), 3, 'Castle senkt die Deckkopie (Lv4 → 3)');
  assert.equal((await callForHelp(t)).angebot, null, 'aber 3 > 2: nicht wählbar');
  const LV3 = 'Memory Wipe';
  const t2 = neu({ deck: [LV3] });
  assert.equal((await callForHelp(t2)).angebot, null);
  const t3 = neu({ deck: [LV3] });
  t3.gs.players[0]._magicLevelReductions = [{ cardName: LV3, amount: 1 }];
  const o3 = await callForHelp(t3);
  assert.deepEqual(o3.angebot, [`deck:${LV3}`], 'Senkung der Deckkopie auf 2: wählbar');
  assert.deepEqual(o3.gewirkt, { name: LV3, fromZone: 'deck', poolIndex: 0 });
});

const logs = (e, typ) => e.actionLog.filter(l => l.type === typ);

// ─────────────────────────────────────────────────────────────────────────────
// Chaos Magic — „reveal … until you reveal a level-3-or-lower NORMAL Spell …; if you reveal 5 cards before that, discard your entire hand"
// ─────────────────────────────────────────────────────────────────────────────
async function chaosMagic(t) {
  const script = require('../cards/effects/chaos-magic');
  const e = t.e;
  const inst = e._trackCard('Chaos Magic', 0, 'hand', 0, -1);
  e.kannSofortWirken = () => false;                       // der gefundene Spell soll nur „gefunden" werden (er fizzelt sichtbar) — hier zählt das AUFDECKEN
  e.zeigeFizzle = async () => {};
  e.meldeDeckGeloescht = async () => {};
  await script.hooks.onPlay(t.ctx(inst, { playedCard: inst }));
  return { gefunden: logs(e, 'chaos_magic_become').map(l => l.spell), aufgedeckt: logs(e, 'chaos_magic_reveal').map(l => `${l.card}:${l.qualifies}`), fizzle: logs(e, 'chaos_magic_fizzle').map(l => l.reason), hand: [...t.gs.players[0].hand], geloescht: [...t.gs.players[0].deletedPile] };
}

test('Chaos Magic: ein Lv4-Support-Spell im Deck qualifiziert erst mit Castle (Lv4 − 1 = 3 ≤ 3); ohne Castle zählen 5 Aufdeckungen → Hand weg', async () => {
  const M = 'Mission of the Light Brigade';   // Normal, Support Magic Lv4
  assert.equal(karte(M).level, 4);
  const deck = () => [M, M, M, M, M, M];
  const ohne = await chaosMagic(neu({ hand: ['Heal', 'Heal'], deck: deck() }));
  assert.deepEqual(ohne.gefunden, [], 'ohne Castle: Lv4 qualifiziert nie');
  assert.equal(ohne.aufgedeckt.length, 5);
  assert.ok(ohne.aufgedeckt.every(s => s === `${M}:false`));
  assert.deepEqual(ohne.fizzle, ['no_spell_in_5']);
  assert.deepEqual(ohne.hand, [], 'die ganze Hand wird abgeworfen');
  assert.equal(ohne.geloescht.length, 5, 'alle fünf aufgedeckten Karten gelöscht');

  const t = neu({ hand: ['Heal', 'Heal'], deck: deck() });
  t.castle(1);
  const mit = await chaosMagic(t);
  assert.deepEqual(mit.gefunden, [M], 'mit Castle: Lv3 → der erste Aufgedeckte qualifiziert');
  assert.deepEqual(mit.aufgedeckt, [`${M}:true`], 'Aufdecken endet beim ersten Treffer');
  assert.deepEqual(mit.hand, ['Heal', 'Heal'], 'die Hand bleibt');
  assert.equal(mit.geloescht.length, 1);
});

test('Chaos Magic: Ethan (nur Hand) ändert die Aufdeck-Stufe im Deck nicht — Lv4 bleibt unqualifiziert', async () => {
  const M = 'Mission of the Light Brigade';
  const t = neu({ hand: ['Heal'], deck: [M, M, M, M, M, M] });
  t.ethan(1);
  const o = await chaosMagic(t);
  assert.deepEqual(o.gefunden, []);
  assert.deepEqual(o.fizzle, ['no_spell_in_5']);
});

test('Chaos Magic: ein Lv3-Spell (Memory Wipe) qualifiziert ohne Modulation, ein Lv4 nicht; Castle senkt nur Support-Magic', async () => {
  const t = neu({ deck: ['Memory Wipe'] });
  assert.deepEqual((await chaosMagic(t)).gefunden, ['Memory Wipe']);
  const t2 = neu({ deck: ['Memory Wipe'] });
  t2.castle(1);
  assert.deepEqual((await chaosMagic(t2)).gefunden, ['Memory Wipe'], 'Castle ändert hier nichts (kein Support Magic)');
});

// ─────────────────────────────────────────────────────────────────────────────
// Time Distortion — „Flip the top 3 cards … choose a level 3 or lower Normal, Area, or Attachment Spell among them … perform it as an additional Action"
// ─────────────────────────────────────────────────────────────────────────────
async function timeDistortion(t, wahl = null) {
  const script = require('../cards/effects/time-distortion');
  const e = t.e;
  const inst = e._trackCard('Time Distortion', 0, 'hand', 0, -1);
  const out = { galerie: null, gewirkt: null };
  e.zeigeFizzle = async () => {};
  e.promptGeneric = async (pi, cfg) => {
    out.galerie = cfg.cards.map(c => `${c.name}:${c.selectable}`);
    const ok = cfg.cards.filter(c => c.selectable);
    const w = (wahl && ok.find(c => c.name === wahl)) || ok[0];
    return { cardName: w.name, source: w.source };
  };
  e._castSpellImmediately = async (pi, hi, name, o) => { out.gewirkt = { name, fromZone: o.fromZone }; return { cancelled: false }; };
  await script.hooks.onPlay(t.ctx(inst, { playedCard: inst }));
  out.fizzle = logs(e, 'time_distortion_fizzle').length;
  out.nachher = [...t.gs.players[0].mainDeck];
  return out;
}

test('Time Distortion: Lv4-Support-Spell oben im Deck ist erst mit Castle wählbar (Lv4 − 1 = 3); ohne Castle fizzelt die Karte und alle Karten gehen zurück ins Deck', async () => {
  const M = 'Mission of the Light Brigade';
  const o0 = await timeDistortion(neu({ deck: [M, 'Heal', 'Heal', 'Heal'] }), M);
  // Heal (Lv1) ist wählbar, Mission nicht: bei nur EINEM wählbaren Spell wird er ohne Rückfrage genommen
  assert.equal(o0.galerie, null, 'ohne Castle: nur Heal wählbar → ohne Rückfrage');
  assert.deepEqual(o0.gewirkt, { name: 'Heal', fromZone: 'deck' });

  const o1 = await timeDistortion(neu({ deck: [M, 'Memory Wipe', 'Heal', 'Heal'] }), M);
  assert.deepEqual(o1.galerie, [`${M}:false`, 'Memory Wipe:true', 'Heal:true'], 'ohne Castle: Mission (Lv4) ist abgedunkelt');
  assert.notEqual(o1.gewirkt.name, M);

  const t2 = neu({ deck: [M, 'Memory Wipe', 'Heal', 'Heal'] });
  t2.castle(1);
  const o2 = await timeDistortion(t2, M);
  assert.deepEqual(o2.galerie, [`${M}:true`, 'Memory Wipe:true', 'Heal:true'], 'mit Castle: Mission ist Lv3 und wählbar');
  assert.equal(o2.gewirkt.name, M, 'und wird wirklich gewirkt');
});

test('Time Distortion: nur Lv4-Support-Spells oben → ohne Castle Fizzle (alles zurück im Deck), mit Castle wird einer gewirkt', async () => {
  const M = 'Mission of the Light Brigade';
  const o0 = await timeDistortion(neu({ deck: [M, M, M, 'Heal'] }));
  assert.equal(o0.fizzle, 1);
  assert.equal(o0.gewirkt, null);
  assert.deepEqual(o0.nachher, [M, M, M, 'Heal'], 'alle drei aufgedeckten Karten liegen wieder im Deck');
  const t1 = neu({ deck: [M, M, M, 'Heal'] });
  t1.castle(1);
  const o1 = await timeDistortion(t1);
  assert.equal(o1.fizzle, 0);
  assert.equal(o1.gewirkt.name, M);
});

test('Time Distortion: Ethan (nur Hand) macht den Lv4-Spell im Deck NICHT wählbar', async () => {
  const M = 'Mission of the Light Brigade';
  const t = neu({ deck: [M, M, M, 'Heal'] });
  t.ethan(1);
  const o = await timeDistortion(t);
  assert.equal(o.fizzle, 1);
});

// ─────────────────────────────────────────────────────────────────────────────
// Time Tyrant — „reveal the top card of your deck and then shuffle it back. If it was an Attack, Spell or Creature, draw cards equal to its level"
// ─────────────────────────────────────────────────────────────────────────────
async function timeTyrant(t) {
  const script = require('../cards/effects/time-tyrant');
  const e = t.e;
  const inst = e._trackCard('Time Tyrant', 0, 'support', 0, 2);
  inst.zone = 'support';
  const ctx = t.ctx(inst);
  assert.equal(script.canActivateCreatureEffect(ctx), true);
  const handVorher = t.gs.players[0].hand.length;
  const r = await script.onCreatureEffect(ctx);
  assert.equal(r, true);
  const l = logs(e, 'time_tyrant').pop();
  return { gezogen: t.gs.players[0].hand.length - handVorher, level: l.level, aufgedeckt: l.revealed };
}

test('Time Tyrant: aufgedeckter Support-Spell (Healing Melody Lv2) zieht ohne Castle 2 Karten, mit Castle 1; Ethan (nur Hand) ändert nichts', async () => {
  const HM = 'Healing Melody';
  const deck = () => [HM, HM, HM, HM, HM, HM];
  const ohne = await timeTyrant(neu({ deck: deck() }));
  assert.deepEqual(ohne, { gezogen: 2, level: 2, aufgedeckt: HM });
  const t = neu({ deck: deck() });
  t.castle(1);
  assert.deepEqual(await timeTyrant(t), { gezogen: 1, level: 1, aufgedeckt: HM }, 'Castle: aktuelle Stufe 1 im Deck');
  const te = neu({ deck: deck() });
  te.ethan(1);
  assert.deepEqual(await timeTyrant(te), { gezogen: 2, level: 2, aufgedeckt: HM }, 'Ethan wirkt nur in der Hand, nicht im Deck');
});

test('Time Tyrant: Stufe-1-Support-Spell + Castle → Stufe 0 → es wird nichts gezogen; Creatures und Nicht-Support-Spells behalten ihre gedruckte Stufe', async () => {
  const t = neu({ deck: ['Heal', 'Heal', 'Heal'] });
  t.castle(1);
  assert.deepEqual(await timeTyrant(t), { gezogen: 0, level: 0, aufgedeckt: 'Heal' });
  const kreatur = (raw.cards || raw).find(c => c.cardType === 'Creature' && c.level === 2 && !c.subtype?.includes?.('Token'));
  const t2 = neu({ deck: [kreatur.name, kreatur.name, kreatur.name, kreatur.name] });
  t2.castle(1);
  assert.deepEqual(await timeTyrant(t2), { gezogen: 2, level: 2, aufgedeckt: kreatur.name }, 'Creature: gedruckt');
  const t3 = neu({ deck: ['Memory Wipe', 'Memory Wipe', 'Memory Wipe', 'Memory Wipe', 'Memory Wipe'] });
  t3.castle(1);
  assert.deepEqual(await timeTyrant(t3), { gezogen: 3, level: 3, aufgedeckt: 'Memory Wipe' }, 'Decay-Spell: Castle wirkt nicht');
});

// ─────────────────────────────────────────────────────────────────────────────
// Buttap — „reveal the top card of your deck. If it is an Attack, Spell or Creature, … deal damage equal to 50 times the revealed card's level, max 200"
// ─────────────────────────────────────────────────────────────────────────────
async function buttap(t) {
  const script = require('../cards/effects/buttap');
  const e = t.e;
  const inst = e._trackCard('Buttap', 0, 'support', 0, 2);
  inst.zone = 'support';
  const ctx = t.ctx(inst);
  const out = { schaden: null, beschreibung: null };
  ctx.promptMultiTarget = async (cfg) => { out.beschreibung = cfg.description; out.schaden = cfg.baseDamage; return [{ type: 'hero', owner: 1, heroIdx: 0, cardName: 'Held B' }]; };
  ctx.dealDamage = async (hero, n) => { out.getroffen = n; hero.hp -= n; return { dealt: n }; };
  assert.equal(script.canActivateCreatureEffect(ctx), true);
  assert.equal(await script.onCreatureEffect(ctx), true);
  out.hpB = t.gs.players[1].heroes[0].hp;
  return out;
}

test('Buttap: 50 × aktuelle Stufe des aufgedeckten Spells — Healing Melody (Lv2) 100 Schaden, mit Castle 50; Ethan ändert nichts (Deck)', async () => {
  const HM = 'Healing Melody';
  const deck = () => [HM, HM, HM];
  const ohne = await buttap(neu({ deck: deck() }));
  assert.equal(ohne.schaden, 100); assert.equal(ohne.hpB, 300);
  assert.match(ohne.beschreibung, /level 2\).*100 damage/);
  const t = neu({ deck: deck() });
  t.castle(1);
  const mit = await buttap(t);
  assert.equal(mit.schaden, 50); assert.equal(mit.hpB, 350);
  assert.match(mit.beschreibung, /level 1\).*50 damage/);
  const te = neu({ deck: deck() });
  te.ethan(1);
  assert.equal((await buttap(te)).schaden, 100, 'Ethan: nur Hand');
});

test('Buttap: Stufe-1-Support-Spell + Castle = Stufe 0 → keine Zielwahl, kein Schaden; Spell ohne Support Magic bleibt bei der gedruckten Stufe; Deckel 200', async () => {
  const t = neu({ deck: ['Heal', 'Heal'] });
  t.castle(1);
  const o = await buttap(t);
  assert.equal(o.schaden, null, 'Lv0: es gibt nichts zu verteilen — die Zielwahl entfällt');
  assert.equal(o.hpB, 400);
  const t2 = neu({ deck: ['Mission of the Light Brigade', 'Heal'] });   // Lv4 → mit Castle 3 → 150 statt 200
  assert.equal((await buttap(t2)).schaden, 200);
  const t3 = neu({ deck: ['Mission of the Light Brigade', 'Heal'] });
  t3.castle(1);
  assert.equal((await buttap(t3)).schaden, 150, 'Lv4 − 1 = 3 → 150');
  const t4 = neu({ deck: ['Memory Wipe', 'Heal'] });
  t4.castle(1);
  assert.equal((await buttap(t4)).schaden, 150, 'Decay Lv3: Castle wirkt nicht');
});

// ─────────────────────────────────────────────────────────────────────────────
// Timeless King Zi — „reveal 3 Spells with different names whose total levels do not exceed 6 from your deck. Opponent chooses 1, Zi performs it"
// ─────────────────────────────────────────────────────────────────────────────
const DREI_LV3 = ['Castling', 'Gigalopolis, the Mega-City', 'Guardian Angel'];   // alle Support Magic Lv3 (Attachment/Area/Attachment — keine Surprise/Reaction)

function zi(t) {
  const script = require('../cards/effects/timeless-king-zi');
  const inst = t.e.cardInstances.find(c => c.name === 'Timeless King Zi' && c.zone === 'hero' && c.owner === 0);
  return { script, ctx: (x = {}) => t.ctx(inst, x) };
}

test('Timeless King Zi: drei Lv3-Support-Spells (Σ 9) sind ohne Castle kein gültiges Trio, mit Castle (Σ 6) schon — Aktivierbarkeit', () => {
  for (const n of DREI_LV3) assert.equal(karte(n).level, 3, n);
  const t0 = neu({ heldA: 'Timeless King Zi', deck: [...DREI_LV3] });
  assert.equal(zi(t0).script.canActivateHeroEffect(zi(t0).ctx()), false, 'ohne Castle: 3 + 3 + 3 > 6');
  const t1 = neu({ heldA: 'Timeless King Zi', deck: [...DREI_LV3] });
  t1.castle(1);
  assert.equal(zi(t1).script.canActivateHeroEffect(zi(t1).ctx()), true, 'mit Castle: 2 + 2 + 2 = 6');
  const t2 = neu({ heldA: 'Timeless King Zi', deck: [...DREI_LV3] });
  t2.ethan(1);
  assert.equal(zi(t2).script.canActivateHeroEffect(zi(t2).ctx()), false, 'Ethan wirkt nur in der Hand, nicht im Deck');
});

test('Timeless King Zi: ohne Castle keine Galerie (Σ ≥ 7); mit Castle trägt sie die AKTUELLEN Stufen (Budget), das Trio wird angenommen, zwei Spells gelöscht, der gewählte gewirkt', async () => {
  const lauf = async (mitCastle) => {
    const t = neu({ heldA: 'Timeless King Zi', deck: [...DREI_LV3, 'Heal'] });
    if (mitCastle) t.castle(1);
    const { script, ctx } = zi(t);
    const out = { galerie: null, budget: null, wirken: null };
    t.e.kannSofortWirken = (pi, hi, name) => { out.wirken = name; return false; };   // der gewählte Spell soll nur „angetreten" werden (fizzelt) — es geht um Galerie/Budget/Prüfung
    t.e.zeigeFizzle = async () => {};
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'cardGalleryMulti') { out.galerie = Object.fromEntries(cfg.cards.map(c => [c.name, c.level])); out.budget = cfg.maxBudget; return { selectedCards: [...DREI_LV3] }; }
      if (cfg.type === 'birthdayPresentPick') return { cardName: DREI_LV3[1] };
      return {};
    };
    const r = await script.onHeroEffect(ctx());
    out.ergebnis = r; out.deck = [...t.gs.players[0].mainDeck]; out.geloescht = [...t.gs.players[0].deletedPile]; out.ablage = [...t.gs.players[0].discardPile];
    return out;
  };
  const ohne = await lauf(false);
  assert.equal(ohne.galerie, null, 'ohne Castle: kleinstes Trio 1 + 3 + 3 = 7 > 6 — gar keine Galerie');
  assert.equal(ohne.ergebnis, false, 'Aktion wird erstattet');
  assert.equal(ohne.wirken, null);
  assert.equal(ohne.deck.length, 4, 'nichts verlässt das Deck');
  const mit = await lauf(true);
  assert.deepEqual(mit.galerie, { 'Castling': 2, 'Gigalopolis, the Mega-City': 2, 'Guardian Angel': 2, 'Heal': 0 }, 'Galerie zeigt die Castle-Stufen');
  assert.equal(mit.budget, 6);
  assert.equal(mit.ergebnis, true);
  assert.equal(mit.wirken, DREI_LV3[1], 'Zi tritt den vom Gegner gewählten Spell an');
  assert.deepEqual(mit.geloescht.sort(), [DREI_LV3[0], DREI_LV3[2]].sort(), 'die beiden anderen werden gelöscht');
  assert.deepEqual(mit.deck, ['Heal']);
});

test('Timeless King Zi: Heal (Lv1, mit Castle Lv0) zählt im Budget mit seiner aktuellen Stufe 0 — Trio 3 + 3 + Heal ist mit Castle (2 + 2 + 0) gültig, ohne Castle (3 + 3 + 1 = 7) nicht', async () => {
  const trio = ['Castling', 'Guardian Angel', 'Heal'];
  for (const [mitCastle, erwartet] of [[false, false], [true, true]]) {
    const t = neu({ heldA: 'Timeless King Zi', deck: [...trio] });
    if (mitCastle) t.castle(1);
    const { script, ctx } = zi(t);
    t.e.kannSofortWirken = () => false; t.e.zeigeFizzle = async () => {};
    t.e.promptGeneric = async (pi, cfg) => cfg.type === 'cardGalleryMulti' ? { selectedCards: [...trio] } : { cardName: trio[0] };
    assert.equal(await script.onHeroEffect(ctx()), erwartet, mitCastle ? 'mit Castle gültig' : 'ohne Castle ungültig (Σ 7)');
  }
});

test('Timeless King Zi: die Budgetprüfung NACH der Wahl rechnet mit der aktuellen Stufe — eine (manipulierte) Wahl über 6 wird verworfen, weil Memory Wipe (Decay) nicht von Castle gesenkt wird', async () => {
  // Memory Wipe ist Decay Lv3 (Castle senkt nicht): Castling 2 + Guardian Angel 2 + Memory Wipe 3 = 7 > 6 → verworfen; Heal (0) statt Memory Wipe → 4 ✓
  const lauf = async (dritter) => {
    const t = neu({ heldA: 'Timeless King Zi', deck: ['Castling', 'Guardian Angel', dritter, 'Heal', 'Heal'] });
    t.castle(1);
    const { script, ctx } = zi(t);
    t.e.kannSofortWirken = () => false; t.e.zeigeFizzle = async () => {};
    t.e.promptGeneric = async (pi, cfg) => cfg.type === 'cardGalleryMulti' ? { selectedCards: ['Castling', 'Guardian Angel', dritter] } : { cardName: 'Castling' };
    return script.onHeroEffect(ctx());
  };
  assert.equal(await lauf('Memory Wipe'), false, 'Σ 2 + 2 + 3 = 7 (Castle senkt Memory Wipe nicht)');
  assert.equal(await lauf('Heal'), true, 'Σ 2 + 2 + 0 = 4');
});

// ─────────────────────────────────────────────────────────────────────────────
// Cute Dog — „discard up to 2 cards from hand to search your deck for that many Lv 3+ Spells OR Creatures with different names"
// ─────────────────────────────────────────────────────────────────────────────
async function cuteDog(t, wahl = null) {
  const script = require('../cards/effects/cute-dog');
  const e = t.e;
  const inst = e._trackCard('Cute Dog', 0, 'support', 0, 2);
  inst.zone = 'support';
  const ctx = t.ctx(inst);
  const out = { moeglich: script.canActivateCreatureEffect(ctx), galerie: null, gesucht: null };
  if (!out.moeglich) return out;
  e.promptGeneric = async (pi, cfg) => {
    if (cfg.type === 'forceDiscard' || cfg.type === 'forceDiscardCancellable') return cfg.type === 'forceDiscard' ? { cardName: t.gs.players[pi].hand[0], handIndex: 0 } : { cancelled: true };
    if (cfg.type === 'cardGalleryMulti') {
      out.galerie = Object.fromEntries(cfg.cards.map(c => [c.name, c.level]));
      const n = wahl || cfg.cards.slice(0, cfg.selectCount).map(c => c.name);
      return { selectedCards: n };
    }
    return {};
  };
  e.aufdeckTutorEreignis = async () => ({ geloescht: [], fensterGezeigt: true });
  e.actionAddCardFromDeckToHand = async (pi, name) => { const ps = t.gs.players[pi]; const i = ps.mainDeck.indexOf(name); if (i < 0) return false; ps.mainDeck.splice(i, 1); ps.hand.push(name); out.gesucht = name; return true; };
  e.meldeHandZugangAusStapel = async () => {};
  out.ergebnis = await script.onCreatureEffect(ctx);
  return out;
}

test('Cute Dog: Lv3-Support-Spells im Deck sind ohne Castle Tutor-Ziel, mit Castle (Lv2) nicht mehr — Aktivierbarkeit und Galerie', async () => {
  const deck = () => ['Castling', 'Guardian Angel'];
  const ohne = await cuteDog(neu({ hand: ['Heal'], deck: deck() }));
  assert.equal(ohne.moeglich, true);
  assert.deepEqual(ohne.galerie, { 'Castling': 3, 'Guardian Angel': 3 });
  assert.equal(ohne.gesucht, 'Castling');
  const t = neu({ hand: ['Heal'], deck: deck() });
  t.castle(1);
  const mit = await cuteDog(t);
  assert.equal(mit.moeglich, false, 'mit Castle: Lv3 − 1 = 2 < 3 — nichts zu suchen');
  assert.equal(mit.galerie, null);
});

test('Cute Dog: Lv4-Support-Spell (Mission of the Light Brigade) bleibt mit Castle Ziel (Lv3), die Galerie zeigt die aktuelle Stufe 3; Ethan (nur Hand) ändert die Deckstufe nicht', async () => {
  const M = 'Mission of the Light Brigade';
  const t = neu({ hand: ['Heal'], deck: [M, 'Castling'] });
  t.castle(1);
  const mit = await cuteDog(t);
  assert.equal(mit.moeglich, true);
  assert.deepEqual(mit.galerie, { [M]: 3 }, 'Castling (Lv2) fällt heraus, Mission (Lv3) bleibt, Anzeige = aktuelle Stufe');
  const te = neu({ hand: ['Heal'], deck: ['Castling', 'Guardian Angel'] });
  te.ethan(1);
  assert.deepEqual((await cuteDog(te)).galerie, { 'Castling': 3, 'Guardian Angel': 3 }, 'Ethan: nicht im Deck');
});

test('Cute Dog: Spells ohne Support Magic (Decay Lv3) und Creatures sind von Castle unberührt', async () => {
  const t = neu({ hand: ['Heal'], deck: ['Memory Wipe'] });
  t.castle(1);
  assert.deepEqual((await cuteDog(t)).galerie, { 'Memory Wipe': 3 });
});

// ─────────────────────────────────────────────────────────────────────────────
// Ancient Guardian Statue — „choose any level 4 or lower Spell from your deck …; at the end of each of your turns the Spell's level is reduced by 1; if reduced to 0 by this effect, use it as an additional Action"
// (Castle-Stichproben stehen in spell-level-sweep-A; hier: Ethan/Kristall in der Hand, Deckfilter, Zugende mit Ethan)
// ─────────────────────────────────────────────────────────────────────────────
function statue(t) {
  const inst = t.e._trackCard('Ancient Guardian Statue', 0, 'support', 0, 0);
  inst.zone = 'support'; inst.faceDown = false;
  return inst;
}

test('Ancient Guardian Statue: Zugende mit Ethan — Healing Melody (Lv2, Hand mit Ethan = 1) fällt durch die Statue auf 0 und wird Zusatzaktion; ohne Ethan reicht ein Schritt nur auf 1', async () => {
  const script = require('../cards/effects/ancient-guardian-statue');
  const lauf = async (mitEthan) => {
    const t = neu({ hand: ['Healing Melody'] });
    if (mitEthan) t.ethan(1);
    const inst = statue(t);
    t.gs.players[0]._handStatueLink = { 0: inst.id };
    t.e.showTriggeredEffect = async () => {};
    await script.hooks.onTurnEnd({ card: inst, _engine: t.e, activePlayer: 0 });
    return { stufe: t.e.aktuelleStufe(karte('Healing Melody'), 0, { handIdx: 0 }), marke: !!(t.gs.players[0]._handZusatzaktion || {})[0],
      zusatz: script.handCopyAdditionalAction(t.e, 0, 0, { source: 'Ancient Guardian Statue', instId: inst.id }), abzug: (t.gs.players[0]._handLevelOffsetsTransient || {})[0] || 0 };
  };
  assert.deepEqual(await lauf(false), { stufe: 1, marke: false, zusatz: false, abzug: -1 }, 'ohne Ethan: Lv2 → 1');
  assert.deepEqual(await lauf(true), { stufe: 0, marke: true, zusatz: true, abzug: -1 }, 'mit Ethan: aktuelle Stufe 1 → durch die Statue 0 → Zusatzaktion');
});

test('Ancient Guardian Statue: schon durch Ethan auf aktuelle Stufe 0 (Heal Lv1) — die Statue senkt nicht weiter und setzt keine Marke; Zusatzaktion gilt aber nur bei Marke/Stufe 0', async () => {
  const script = require('../cards/effects/ancient-guardian-statue');
  const t = neu({ hand: ['Heal'] });
  t.ethan(1);
  const inst = statue(t);
  t.gs.players[0]._handStatueLink = { 0: inst.id };
  let gezeigt = 0;
  t.e.showTriggeredEffect = async () => { gezeigt++; };
  assert.equal(t.e.aktuelleStufe(karte('Heal'), 0, { handIdx: 0 }), 0);
  await script.hooks.onTurnEnd({ card: inst, _engine: t.e, activePlayer: 0 });
  assert.equal(gezeigt, 0);
  assert.equal((t.gs.players[0]._handZusatzaktion || {})[0], undefined, 'keine Marke: Stufe 0 kam nicht von der Statue');
  // Die Prüfung der Marke selbst (engine → Skript) liest die Handstufe: Ethan fällt weg → keine Zusatzaktion
  assert.equal(script.handCopyAdditionalAction(t.e, 0, 0, { source: 'Ancient Guardian Statue', instId: inst.id }), true, 'Stufe 0 (Ethan)');
  t.e._untrackCard(t.e.cardInstances.find(c => c.name === ETHAN).id);
  assert.equal(script.handCopyAdditionalAction(t.e, 0, 0, { source: 'Ancient Guardian Statue', instId: inst.id }), false, 'Ethan weg: Heal wieder Lv1 — keine Zusatzaktion');
});

test('Ancient Guardian Statue: Mana Absorbing Crystal (+1 in der Hand) hebt eine Lv0-Kopie auf aktuelle Stufe 1 — keine Zusatzaktion', () => {
  const script = require('../cards/effects/ancient-guardian-statue');
  const prüfe = (hand) => {
    const t = neu({ hand });
    const inst = statue(t);
    t.gs.players[0]._handStatueLink = { 0: inst.id };
    return script.handCopyAdditionalAction(t.e, 0, 0, { source: 'Ancient Guardian Statue', instId: inst.id });
  };
  assert.equal(karte('Mana Beacon').level, 0);
  assert.equal(prüfe(['Mana Beacon']), true, 'Lv0 ohne Kristall');
  assert.equal(prüfe(['Mana Beacon', 'Mana Absorbing Crystal']), false, 'Kristall: aktuelle Stufe 1');
});

test('Ancient Guardian Statue: die Spell-Galerie beim Beschwören filtert nach der aktuellen DECK-Stufe (Lv9 „Chosen One" wird mit −5 zum Lv4-Kandidaten; Castle hebt Lv4-Support nicht über die Grenze)', async () => {
  const script = require('../cards/effects/ancient-guardian-statue');
  const CH = 'You are the Chosen One!!!';
  assert.equal(karte(CH).level, 9);
  const lauf = async ({ reduktion = 0, castle = false, ethan = false } = {}) => {
    const t = neu({ deck: [CH, 'Mission of the Light Brigade', 'Memory Wipe'] });
    if (reduktion) t.gs.players[0]._magicLevelReductions = [{ cardName: CH, amount: reduktion }];
    if (castle) t.castle(1);
    if (ethan) t.ethan(1);
    const inst = statue(t);
    const ctx = t.ctx(inst, { cardZone: 'support' });
    let angebot = null;
    ctx.promptCardGallery = async (cards) => { angebot = cards.map(c => c.name).sort(); return { cardName: 'Memory Wipe' }; };
    t.e.actionAddCardFromDeckToHand = async (pi, name) => { const ps = t.gs.players[pi]; ps.mainDeck.splice(ps.mainDeck.indexOf(name), 1); ps.hand.push(name); return true; };
    t.e.revealHandCopy = () => {}; t.e.summonEffektFizzelt = () => {};
    await script.hooks.onPlay(ctx);
    return { angebot, verknuepft: t.gs.players[0]._handStatueLink };
  };
  assert.deepEqual((await lauf()).angebot, ['Memory Wipe', 'Mission of the Light Brigade'], 'Lv9 nicht wählbar');
  assert.deepEqual((await lauf({ reduktion: 5 })).angebot, [CH, 'Memory Wipe', 'Mission of the Light Brigade'].sort(), 'Lv9 − 5 = 4: wählbar');
  assert.deepEqual((await lauf({ reduktion: 4 })).angebot, ['Memory Wipe', 'Mission of the Light Brigade'], 'Lv9 − 4 = 5: noch nicht');
  assert.deepEqual((await lauf({ castle: true })).angebot, ['Memory Wipe', 'Mission of the Light Brigade'], 'Castle: Lv4 → 3 weiterhin ≤ 4');
  assert.deepEqual((await lauf({ ethan: true })).angebot, ['Memory Wipe', 'Mission of the Light Brigade'], 'Ethan: Deck unberührt, Lv9 bleibt draußen');
  const v = (await lauf()).verknuepft;
  assert.ok(v && v[0], 'die gesuchte Kopie hängt an der Statue');
});

// ─────────────────────────────────────────────────────────────────────────────
// Saya, Klaus, Tarleinn — Effekte auf die Stufe des GEWIRKTEN Spells (`engine.gewirkteSpellStufe`).
// Der Server merkt die Stufe der Handkopie vor der Entnahme (`gs._gewirkteStufe`, `effectiveCardLevel(…, { heroIdx, handIdx })`) — das ahmen die Tests nach (`gewirkt`).
// ─────────────────────────────────────────────────────────────────────────────
function gewirkt(t, name, handIdx) {
  t.gs._gewirkteStufe = { cardName: name, turn: t.gs.turn, level: t.e.effectiveCardLevel(karte(name), 0, { heroIdx: 0, handIdx }) };
}
const heldInst = (t, name) => t.e.cardInstances.find(c => c.name === name && c.zone === 'hero' && c.owner === 0);

test('Saya: „level lower than its Support Magic level" — Healing Melody Lv2 vs. Support Magic 2: Angebot nur mit Castle ODER Ethan (Hand −1); mit Merkzettel des Servers wie ohne', async () => {
  const saya = require('../cards/effects/saya-the-plant-princess');
  const lauf = async ({ castle = false, ethan = false, merkzettel = false } = {}) => {
    const t = neu({ heldA: 'Saya, the Plant Princess', hand: ['Healing Melody'] });
    t.faehigkeit(0, 'Support Magic', 2);
    if (castle) t.castle(1);
    if (ethan) t.ethan(1);
    if (merkzettel) gewirkt(t, 'Healing Melody', 0);
    let gefragt = 0;
    const ctx = t.ctx(heldInst(t, 'Saya, the Plant Princess'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: 'Healing Melody', spellCardData: karte('Healing Melody') });
    ctx.promptConfirmEffect = async () => { gefragt++; return false; };
    await saya.hooks.afterSpellResolved(ctx);
    return gefragt;
  };
  for (const merkzettel of [false, true]) {
    assert.equal(await lauf({ merkzettel }), 0, `Lv2 ≥ 2: kein Angebot (Merkzettel ${merkzettel})`);
    assert.equal(await lauf({ castle: true, merkzettel }), 1, `Castle: Lv1 < 2 (Merkzettel ${merkzettel})`);
    assert.equal(await lauf({ ethan: true, merkzettel }), 1, `Ethan: Handstufe 1 < 2 (Merkzettel ${merkzettel})`);
  }
});

test('Saya: ein Spell ohne Support Magic (Memory Wipe, Decay) gibt nie ein Angebot — auch nicht, wenn Ethan ihn senkt', async () => {
  const saya = require('../cards/effects/saya-the-plant-princess');
  const t = neu({ heldA: 'Saya, the Plant Princess', hand: ['Memory Wipe'] });
  t.faehigkeit(0, 'Support Magic', 3);
  t.ethan(1);
  let gefragt = 0;
  const ctx = t.ctx(heldInst(t, 'Saya, the Plant Princess'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: 'Memory Wipe', spellCardData: karte('Memory Wipe') });
  ctx.promptConfirmEffect = async () => { gefragt++; return false; };
  await saya.hooks.afterSpellResolved(ctx);
  assert.equal(gefragt, 0);
});

test('Klaus: Spell-Stufe 1 (Accusation, Decay) lässt eine Lv0-Kreatur zu; mit Ethan (Spell in der Hand: aktuell Lv0) qualifiziert nichts mehr; Castle ändert hier nichts (kein Support Magic)', async () => {
  const klaus = require('../cards/effects/klaus-the-cult-leader');
  const SP = 'Accusation';
  assert.equal(karte(SP).level, 1);
  assert.equal(karte('Time Tyrant').level, 0);
  const lauf = async ({ ethan = false, castle = false } = {}) => {
    const t = neu({ heldA: 'Klaus, the Cult Leader', hand: [SP, 'Time Tyrant'] });
    if (ethan) t.ethan(1);
    if (castle) t.castle(1);
    gewirkt(t, SP, 0);                      // der Server rechnet die Stufe der Handkopie VOR der Entnahme
    t.gs.players[0].hand.splice(0, 1);      // der gewirkte Spell hat die Hand verlassen
    let angebot = null;
    t.e.promptGeneric = async (pi, cfg) => { angebot = cfg.cards.map(c => c.name); return { cancelled: true }; };
    await klaus.hooks.afterSpellResolved(t.ctx(heldInst(t, 'Klaus, the Cult Leader'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: SP, spellCardData: karte(SP) }));
    return angebot;
  };
  assert.deepEqual(await lauf(), ['Time Tyrant'], 'Lv0 < Lv1');
  assert.deepEqual(await lauf({ castle: true }), ['Time Tyrant'], 'Castle: Accusation ist kein Support-Magic-Spell');
  assert.equal(await lauf({ ethan: true }), null, 'Ethan: aktuelle Stufe des Spells 0 → „Lv0 spell → nothing qualifies"');
});

test('Klaus: Castle senkt einen Decay/Support-Doppelspell (Dangerous Knowledge, hier Lv2 → 1): Lv1-Kreatur nicht mehr wählbar; Exorcism (Lv1 → 0): gar kein Angebot', () => mitLBM(async () => {
  const klaus = require('../cards/effects/klaus-the-cult-leader');
  const lauf = async (spell, castle) => {
    const t = neu({ heldA: 'Klaus, the Cult Leader', hand: ['Cute Dog'] });
    if (castle) t.castle(1);
    gewirkt(t, spell, undefined);
    t.gs._gewirkteStufe.level = t.e.effectiveCardLevel(karte(spell), 0, { heroIdx: 0 });   // Reaction/Normal aus dem Server: Handkopie schon entnommen
    let angebot = null;
    t.e.promptGeneric = async (pi, cfg) => { angebot = cfg.cards.map(c => c.name); return { cancelled: true }; };
    const ctx = t.ctx(heldInst(t, 'Klaus, the Cult Leader'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: spell, spellCardData: karte(spell) });
    await klaus.hooks.afterSpellResolved(ctx);
    return angebot;
  };
  assert.deepEqual(await lauf(LBM, false), ['Cute Dog'], 'ohne Castle: Lv1 < 2');
  assert.equal(await lauf(LBM, true), null, 'mit Castle: Lv1 < 1 gilt nicht');
  assert.equal(await lauf('Exorcism', false), null, 'Exorcism Lv1: Lv1 < 1 gilt nicht');
  assert.equal(await lauf('Exorcism', true), null, 'Exorcism mit Castle: Lv0 — nichts qualifiziert');
}));

test('Klaus: ohne Merkzettel (Fallback über effectiveCardLevel) gilt dieselbe wirksame Stufe — Lv1-Kreatur < Lv2 ohne Castle, nicht mit Castle (Spell Lv1)', () => mitLBM(async () => {
  const klaus = require('../cards/effects/klaus-the-cult-leader');
  const lauf = async (castle) => {
    const t = neu({ heldA: 'Klaus, the Cult Leader', hand: ['Cute Dog'] });   // ohne gs._gewirkteStufe
    if (castle) t.castle(1);
    let angebot = null;
    t.e.promptGeneric = async (pi, cfg) => { angebot = cfg.cards.map(c => c.name); return { cancelled: true }; };
    await klaus.hooks.afterSpellResolved(t.ctx(heldInst(t, 'Klaus, the Cult Leader'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: LBM, spellCardData: karte(LBM) }));
    return angebot;
  };
  assert.deepEqual(await lauf(false), ['Cute Dog']);
  assert.equal(await lauf(true), null);
}));

test('Tarleinn: Heilung 40 / 80 / 150 nach der AKTUELLEN Stufe des gewirkten Spells — Healing Melody (Lv2): 80, mit Castle 40, mit Ethan 40 (Merkzettel und Fallback)', async () => {
  const lauf = async ({ spell = 'Healing Melody', castle = false, ethan = false, merkzettel = true } = {}) => {
    const tarleinn = require('../cards/effects/tarleinn-the-traveler');
    const t = neu({ heldA: 'Tarleinn the Traveler', hand: [spell] });
    t.faehigkeit(0, 'Support Magic', 1); t.gs.players[0].abilityZones[0][1] = ['Destruction Magic'];
    if (castle) t.castle(1);
    if (ethan) t.ethan(1);
    if (merkzettel) gewirkt(t, spell, 0);
    let beschr = null;
    t.e.promptEffectTarget = async (pi, targets, cfg) => { beschr = cfg.description; return []; };
    await tarleinn.hooks.afterSpellResolved(t.ctx(heldInst(t, 'Tarleinn the Traveler'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: spell, spellCardData: karte(spell) }));
    return beschr;
  };
  for (const merkzettel of [true, false]) {
    assert.equal(await lauf({ merkzettel }), 'Heal a target you control by 80.', `Lv2 → 80 (Merkzettel ${merkzettel})`);
    assert.equal(await lauf({ castle: true, merkzettel }), 'Heal a target you control by 40.', `Castle → Lv1 → 40 (Merkzettel ${merkzettel})`);
    assert.equal(await lauf({ ethan: true, merkzettel }), 'Heal a target you control by 40.', `Ethan → Lv1 → 40 (Merkzettel ${merkzettel})`);
  }
  assert.equal(await lauf({ spell: 'Memory Wipe', castle: true }), 'Heal a target you control by 150.', 'Decay Lv3: Castle wirkt nicht');
  assert.equal(await lauf({ spell: 'Memory Wipe', ethan: true }), 'Heal a target you control by 80.', 'Ethan: Lv3 → 2 → 80');
  assert.equal(await lauf({ spell: 'Mission of the Light Brigade', castle: true }), 'Heal a target you control by 150.', 'Lv4 − 1 = 3 → 150');
});

test('Albrecht (Ethan): „draw cards equal to its level" — Double Spell in der Hand ist mit Ethan eine Stufe niedriger (Energy Drain Lv2 → 1 Karte; Lv1 → 0: kein Angebot)', async () => {
  const albrecht = require('../cards/effects/albrecht-the-nerd');
  const lauf = async (spell, mitEthan, weg = 'onDraw') => {
    const t = neu({ hand: [spell], deck: ['Heal', 'Heal', 'Heal', 'Heal'] });
    if (mitEthan) t.ethan(1);
    const inst = t.e._trackCard('Albrecht, the Nerd', 0, 'support', 0, 1);
    const out = { gezogen: null, gefragt: 0 };
    t.e.promptGeneric = async () => { out.gefragt++; return { confirmed: true }; };
    t.e._confirmSaidYes = () => true; t.e.showTriggeredEffect = async () => {}; t.e.revealToOpponent = () => {};
    t.e.actionDrawCards = async (pi, n) => { out.gezogen = n; };
    const ctx = t.ctx(inst, { playerIdx: 0, drawnCardName: spell, addedCardName: spell });
    await (weg === 'onDraw' ? albrecht.hooks.onDraw(ctx) : albrecht.hooks.onCardAddedToHand(ctx));
    return out;
  };
  for (const weg of ['onDraw', 'onCardAddedToHand']) {
    assert.equal((await lauf('Energy Drain', false, weg)).gezogen, 2, `${weg}: ohne Ethan Lv2`);
    assert.equal((await lauf('Energy Drain', true, weg)).gezogen, 1, `${weg}: mit Ethan Lv1`);
    const lv1 = await lauf('"Deadly Poison"', true, weg);
    assert.equal(lv1.gefragt, 0, `${weg}: Lv1 − 1 = 0 → kein Angebot`);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Anti Magic — Wirken (X = Support-Magic-Stufe des Wirkers; „Detach all other Spells up to level X") und Immunität gegen Spell-Schaden nach AKTUELLER Stufe
// ─────────────────────────────────────────────────────────────────────────────
async function antiMagic(t, { drop = 2 } = {}) {
  const script = require('../cards/effects/anti-magic');
  const e = t.e;
  const inst = e._trackCard('Anti Magic', 0, 'hand', 0, -1);
  t.gs.players[0].hand.push('Anti Magic');
  t.gs._attachmentHeroIdx = 0; t.gs._attachmentZoneSlot = drop; t.gs._attachmentOwner = 0;   // Drop-Hinweis des Servers: Held 0, Zone `drop`
  e.actionAddBuff = async (hero, owner, hi, key, data) => { hero.buffs[key] = { ...data }; };
  const ctx = t.ctx(inst, { playedCard: inst, cardZone: 'hand' });
  ctx.cardZone = 'hand';
  await script.hooks.onPlay(ctx);
  const hero = t.gs.players[0].heroes[0];
  return { immun: hero.buffs.magic_immune?.level ?? null, zonen: t.gs.players[0].supportZones[0].map(z => z[z.length - 1] || null), platziert: !!t.gs._spellPlacedOnBoard };
}
const haengeAn = (t, name, slot) => { t.gs.players[0].supportZones[0][slot] = [name]; const i = t.e._trackCard(name, 0, 'support', 0, slot); i.zone = 'support'; return i; };

test('Anti Magic: „Detach all other Spells up to level X" — ein angehängter Support-Spell der Stufe 2 bleibt bei X = 1 liegen, wird mit Castle (aktuell Lv1) abgelöst; ein Decay-Anhängsel Lv2 bleibt auch mit Castle', async () => {
  assert.equal(karte('Light Ball').level, 2); assert.equal(karte('Berserk').level, 2);   // Light Ball: Support Magic, Berserk: Decay Magic (beides Attachments)
  const lauf = async ({ castle = false, ethan = false } = {}) => {
    const t = neu({});
    t.faehigkeit(0, 'Support Magic', 1);
    if (castle) t.castle(1);
    if (ethan) t.ethan(1);
    haengeAn(t, 'Light Ball', 0);
    haengeAn(t, 'Berserk', 1);
    return antiMagic(t, { drop: 2 });
  };
  const ohne = await lauf();
  assert.equal(ohne.immun, 1, 'X = Support-Magic-Stufe 1');
  assert.deepEqual(ohne.zonen, ['Light Ball', 'Berserk', 'Anti Magic'], 'ohne Castle: Lv2 > 1, nichts wird abgelöst');
  const mit = await lauf({ castle: true });
  assert.equal(mit.immun, 1);
  assert.deepEqual(mit.zonen, [null, 'Berserk', 'Anti Magic'], 'mit Castle: Light Ball (Lv2 − 1 = 1 ≤ X) wird abgelöst, Berserk (Decay) bleibt');
  const eth = await lauf({ ethan: true });
  assert.deepEqual(eth.zonen, ['Light Ball', 'Berserk', 'Anti Magic'], 'Ethan wirkt nur auf Spells in der Hand, nicht auf angehängte');
});

test('Anti Magic: Immunität — Spell-Schaden einer Lv2-Quelle gegen magic_immune Lv1 kommt ohne Castle an, mit Castle (Flug-Stufe 1) nicht; eine in der Hand mit Ethan gesenkte Quelle (Merkzettel des Servers) ebenfalls nicht', async () => {
  const lauf = async ({ castle = false, ethan = false } = {}) => {
    const t = neu({ hand: ['Healing Melody'] });
    if (castle) t.castle(1);
    if (ethan) t.ethan(1);
    const hero = t.gs.players[1].heroes[0];
    hero.buffs = { magic_immune: { level: 1, source: 'Anti Magic', sourceOwner: 0 } };
    if (ethan) { t.gs._gewirkteStufe = { cardName: 'Healing Melody', turn: t.gs.turn, level: t.e.effectiveCardLevel(karte('Healing Melody'), 0, { heroIdx: 0, handIdx: 0 }) }; }
    const r = await t.e.actionDealDamage({ name: 'Healing Melody', owner: 0, heroIdx: 0 }, hero, 50, 'spell');
    return { hp: hero.hp, dealt: r?.dealt };
  };
  assert.equal((await lauf()).hp, 350, 'ohne Modulation: Lv2 > 1 — 50 Schaden');
  assert.equal((await lauf({ castle: true })).hp, 400, 'Castle: aktuelle Stufe 1 ≤ 1 — geblockt');
  assert.equal((await lauf({ ethan: true })).hp, 400, 'Ethan (Handkopie Lv1, Merkzettel) ≤ 1 — geblockt');
});

test('Anti Magic: ein Decay-Spell der Stufe 2 bleibt auch mit Castle Lv2 (> magic_immune Lv1) — sein Schaden kommt an', async () => {
  const t = neu({});
  t.castle(1);
  const hero = t.gs.players[1].heroes[0];
  hero.buffs = { magic_immune: { level: 1, source: 'Anti Magic', sourceOwner: 0 } };
  await t.e.actionDealDamage({ name: 'Icy Grave', owner: 0, heroIdx: 0 }, hero, 50, 'spell');
  assert.equal(karte('Icy Grave').level, 2);
  assert.equal(hero.hp, 350);
});

// ─────────────────────────────────────────────────────────────────────────────
// Bubbles the Bouncy Bunny — Todeswarnung rechnet die Anti-Magic-Immunität nach der AKTUELLEN Stufe der Quelle vor (Castle: sweep-A; hier Ethan/Merkzettel, Gegenfälle)
// ─────────────────────────────────────────────────────────────────────────────
async function bubbles(t, { quelle = 'Healing Melody', quelleOwner = 1, merkzettelHand = null, immunStufe = 1 } = {}) {
  const script = require('../cards/effects/bubbles-the-bouncy-bunny');
  const e = t.e;
  const hero = t.gs.players[0].heroes[0];
  hero.hp = 50; hero.buffs = { magic_immune: { level: immunStufe, source: 'Anti Magic' } };
  const inst = e._trackCard('Cute Dog', 0, 'support', 0, 0); inst.zone = 'support';
  if (merkzettelHand != null) t.gs._gewirkteStufe = { cardName: quelle, turn: t.gs.turn, level: e.effectiveCardLevel(karte(quelle), quelleOwner, { handIdx: merkzettelHand }) };
  let warnung = 'unbefragt';
  e.promptGeneric = async (pi, cfg) => { warnung = cfg.warning; return { cancelled: true }; };
  e._reaktionGesperrt = () => false;
  await script.hooks.beforeCreatureDamageBatch({ _engine: e, gameState: t.gs, cardOwner: 0, attachedHero: hero, cardHeroIdx: 0,
    entries: [{ inst, amount: 100, type: 'spell', source: { name: quelle, owner: quelleOwner } }] });
  return warnung;
}

test('Bubbles: Quelle aus der gegnerischen HAND mit Ethan (Merkzettel Lv1) wird von Anti Magic Lv1 geblockt — keine Todeswarnung; ohne Ethan (Lv2) kommt der Schaden (tödlich) an', async () => {
  const t0 = neu({});
  t0.gs.players[1].hand = ['Healing Melody'];
  assert.match(await bubbles(t0, { merkzettelHand: 0 }), /defeat/, 'ohne Ethan: Lv2 > 1');
  const t1 = neu({});
  t1.gs.players[1].hand = ['Healing Melody'];
  t1.ethan(0);
  assert.equal(await bubbles(t1, { merkzettelHand: 0 }), undefined, 'mit Ethan: Handstufe 1 ≤ 1 — geblockt');
});

test('Bubbles: Gegenfälle — ein Decay-Spell der Stufe 2 wird auch mit Castle nicht geblockt; ein Lv1-Spell ohne Castle schon', async () => {
  const t = neu({});
  t.castle(1);
  assert.match(await bubbles(t, { quelle: 'Icy Grave' }), /defeat/, 'Icy Grave (Decay Lv2): Castle wirkt nicht');
  assert.equal(await bubbles(neu({}), { quelle: 'Heal' }), undefined, 'Heal (Lv1) ≤ 1: geblockt, auch ohne Castle');
});

// ─────────────────────────────────────────────────────────────────────────────
// „original level"-Gegenfälle: gedruckte Stufe bleibt (Ethan-Auslöser, Quellcode-Marker der Karten, die ausdrücklich „original level" sagen)
// ─────────────────────────────────────────────────────────────────────────────
test('Ethan: der Auslöser „original level 4 or higher" liest die GEDRUCKTE Stufe — ein Lv4-Spell löst ihn aus, auch wenn Castle ihn aktuell auf 3 senkt; ein Lv3-Spell löst ihn nicht aus', async () => {
  const ethan = require('../cards/effects/ethan-the-prodigy');
  const lauf = async ({ castle = false, spell = 'Mission of the Light Brigade' } = {}) => {
    const t = neu({ hand: [ETHAN] });
    t.faehigkeit(0, 'Summoning Magic', 1);   // Ethan ist Summoning Magic Lv1
    if (castle) t.castle(1);
    const handInst = t.e._trackCard(ETHAN, 0, 'hand', -1, -1);
    handInst.zone = 'hand';
    let gefragt = 0;
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'confirm') gefragt++; return false; };
    await ethan.hooks.afterSpellResolved(t.ctx(handInst, { casterIdx: 0, spellName: spell, spellCardData: karte(spell) }));
    return gefragt;
  };
  assert.equal(await lauf(), 1, 'Lv4 gedruckt');
  assert.equal(await lauf({ castle: true }), 1, 'Castle senkt Mission auf 3, der Auslöser zählt trotzdem die gedruckte 4');
  assert.equal(await lauf({ spell: 'Memory Wipe' }), 0, 'Lv3 gedruckt: kein Auslöser');
  assert.equal(await lauf({ castle: true, spell: 'Memory Wipe' }), 0);
});

test('Ethan: sein Hand-Abzug wirkt nicht außerhalb der Hand und nicht auf Nicht-Spells; Kartenanzeige: aktuelle Handstufe', () => {
  const t = neu({ hand: ['Healing Melody', 'Heal'] });
  t.ethan(1);
  const attack = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level >= 1);
  assert.equal(t.e.aktuelleStufe(attack, 0, { handIdx: 0 }), attack.level, 'Attacks: keine Senkung');
  assert.equal(t.e.aktuelleStufe(karte('Healing Melody'), 0, { pileSide: 'discard' }), 2, 'Ablage');
  assert.equal(t.e.aktuelleStufe(karte('Healing Melody'), 0, { handIdx: 0 }), 1);
  assert.equal(t.e.aktuelleStufe(karte('Heal'), 0, { handIdx: 1 }), 0, 'Lv1 → 0, nie negativ');
  assert.equal(t.e.originalStufe(karte('Healing Melody')), 2, 'originalStufe bleibt gedruckt');
});

test('Difficulty Lever („original level of 3 or lower"): Mission of the Light Brigade (gedruckt Lv4) bleibt unwählbar, auch wenn Castle oder Ethan sie aktuell auf Lv3 senken; Memory Wipe (Lv3) bleibt wählbar', async () => {
  const lever = require('../cards/effects/difficulty-lever');
  const M = 'Mission of the Light Brigade';
  const lauf = async ({ castle = false, ethan = false } = {}) => {
    const t = neu({ hand: [M, 'Memory Wipe'] });
    if (castle) t.castle(1);
    if (ethan) t.ethan(1);
    let galerie = null;
    t.e.promptSpellAuswahl = async (pi, cfg) => { galerie = cfg.cards.map(c => `${c.name}:${c.level}`); return { cancelled: true }; };
    await lever.resolve(t.e, 0);
    return galerie;
  };
  assert.deepEqual(await lauf(), ['Memory Wipe:3'], 'ohne Modulation');
  assert.deepEqual(await lauf({ castle: true }), ['Memory Wipe:3'], 'Castle: Mission aktuell 3, gedruckt 4 — bleibt draußen');
  assert.deepEqual(await lauf({ ethan: true }), ['Memory Wipe:3'], 'Ethan: Handstufe 3 (gedruckt 4) — bleibt draußen; Anzeige der Galerie = gedruckte Stufe');
  const t = neu({ hand: [M] }); t.castle(1);
  assert.equal(lever.canActivate(t.gs, 0, t.e), false, 'nur der Lv4-Spell auf der Hand: nichts zu wählen');
});

test('Bartas („original level is lower than this Hero DM level"): Energy Drain (gedruckt Lv2) löst bei Destruction Magic 2 keinen Zweitwurf aus — auch nicht, wenn Castle ihn aktuell auf Lv1 senkt; ein gedruckter Lv1-Spell schon', async () => {
  const bartas = require('../cards/effects/bomb-berserker-bartas');
  const lauf = async ({ spell, dm, castle = false }) => {
    const t = neu({ heldA: 'Bomb Berserker Bartas' });
    t.faehigkeit(0, 'Destruction Magic', dm);
    t.gs.players[1].heroes[1] = { name: 'Held B2', hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} };
    if (castle) t.castle(1);
    t.e.zweitwurfHatLegalesZiel = async () => true;
    let gefragt = 0;
    const ctx = t.ctx(heldInst(t, 'Bomb Berserker Bartas'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: spell, spellCardData: karte(spell), damageTargets: [{ id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }] });
    ctx.promptConfirmEffect = async () => { gefragt++; return false; };
    await bartas.hooks.afterSpellResolved(ctx);
    return gefragt;
  };
  assert.equal(karte('Energy Drain').level, 2); assert.equal(karte('Holy Selection').level, 1);
  assert.equal(await lauf({ spell: 'Energy Drain', dm: 2 }), 0, 'Lv2 ≥ DM 2');
  assert.equal(await lauf({ spell: 'Energy Drain', dm: 2, castle: true }), 0, 'Castle senkt aktuell auf 1 — der Text sagt „original level": weiter kein Angebot');
  assert.equal(await lauf({ spell: 'Energy Drain', dm: 3, castle: true }), 1, 'DM 3 > gedruckt 2: Angebot');
  assert.equal(await lauf({ spell: 'Holy Selection', dm: 2 }), 1, 'gedruckt Lv1 < 2: Angebot');
});

test('Grisgar (Text: level is lower = AKTUELLE Stufe): Dangerous Knowledge (gedruckt Lv1) gegen Decay Magic 1 — Castle (aktuell Lv0) öffnet das Angebot', async () => {
  const grisgar = require('../cards/effects/grisgar-emissary-of-the-demon-lord');
  const cfgSrc = require('fs').readFileSync(require('path').join(__dirname, '..', 'cards', 'effects', 'grisgar-emissary-of-the-demon-lord.js'), 'utf8');
  assert.match(cfgSrc, /zweitzielAngebot/);
  const lauf = async (castle, dm = 1) => {
    const t = neu({ heldA: 'Grisgar, Emissary of the Demon Lord' });
    t.faehigkeit(0, 'Decay Magic', dm);
    t.gs.players[1].heroes[1] = { name: 'Held B2', hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} };
    if (castle) t.castle(1);
    t.e.zweitwurfHatLegalesZiel = async () => true;
    let gefragt = 0;
    const ctx = t.ctx(heldInst(t, 'Grisgar, Emissary of the Demon Lord'), { casterIdx: 0, heroIdx: 0, heroOwner: 0, spellName: 'Dangerous Knowledge', spellCardData: karte('Dangerous Knowledge'), damageTargets: [{ id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }] });
    ctx.promptConfirmEffect = async () => { gefragt++; return false; };
    await grisgar.hooks.afterSpellResolved(ctx);
    return gefragt;
  };
  assert.equal(karte('Dangerous Knowledge').level, 1);
  assert.equal(await lauf(false), 0, 'gedruckt Lv1 ≥ Decay Magic 1');
  assert.equal(await lauf(true), 1, 'Castle: aktuell 0 < Decay Magic 1 — Angebot (Grisgars Text sagt nur level, nicht original level)');
  assert.equal(await lauf(true, 2), 1, 'Kontrolle: Decay Magic 2 > gedruckt 1 — Angebot (der Test ist also nicht aus anderem Grund still)');
});

// ─────────────────────────────────────────────────────────────────────────────
// (Engine-Lücke, behoben: `_spellLevelAlsQuelle` fällt ohne Merkzettel auf die aktive Seite zurück, Sofort-Güsse setzen den Merkzettel selbst)
// `engine._isHeroSpellProtected(hero, spellName)` (Anti-Magic-Tor für NICHT-Schadens-Wirkungen: Status, Buffs, Heilung, Anlegen von Anhängseln) fragt `_spellLevelAlsQuelle(name)` OHNE Quelle.
// Ohne Merkzettel `gs._gewirkteStufe` (den setzt nur `server.js doPlaySpell`) fällt es auf die GEDRUCKTE Stufe zurück — bei Sofort-Güssen (Call for Help, Time Distortion, Chaos Magic,
// Zi, Difficulty Lever: `_castSpellImmediately`) und Zweitgüssen (Saya, Bartas) sieht Anti Magic die Castle-Senkung dann nicht, obwohl der Schadenspfad (`source.owner` bekannt) sie sieht.
// ─────────────────────────────────────────────────────────────────────────────
test('Anti Magic (Nicht-Schaden-Tor): ein Spell ohne Merkzettel zählt mit seiner AKTUELLEN Stufe (Castle: Healing Melody Lv1 ≤ magic_immune Lv1)', () => {
  const t = neu({});
  t.castle(1);
  const hero = t.gs.players[1].heroes[0];
  hero.buffs = { magic_immune: { level: 1, source: 'Anti Magic', sourceOwner: 0 } };
  assert.equal(t.e._isHeroSpellProtected(hero, 'Healing Melody'), true);
});
