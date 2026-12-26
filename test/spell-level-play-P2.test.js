'use strict';
// Stufen-Regel (Spielgestalter 16.12.2026) — Durchspiel-Tests Gruppe P2.
// „Jeder Spell hat ein originales und ein aktuelles Level. Das aktuelle beginnt beim originalen, wird aber durch Effekte wie Castle of the Light Brigade (Support-Magic-Spells −1,
// in allen Zonen) oder Ethan, the Prodigy (Spells in BEIDEN Händen −1, nur in der Hand) moduliert. Effekte ohne ausdrückliches ‚original level' schauen IMMER aufs aktuelle."
//
// Anders als die Stichproben in spell-level-sweep-A/B/C und castle-of-the-light-brigade führen diese Tests den ECHTEN Karteneffekt (das Skript in cards/effects/<karte>.js über seine
// Hooks, Filter und Prompts) je einmal OHNE und einmal MIT Modulation aus. Modulatoren: Castle (Area, alle Zonen: Hand, Deck, Ablage, Flug) und Ethan (Kreatur auf dem Brett, nur Hand;
// im Flug/Deck/Ablage wirkt er nicht).
// Karten: Glass Wall, Test Flight, Accidental Dodge, Future Tech Escape Device, Anti Magic Shield, Magic Mirror, Stealth, Divine Gift of Magic, Friendship, Lizbeth,
// Future Tech Magic Modifier, Wolflesia, Iceage, Archibald, Fiedel, Beato.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const CASTLE = 'Castle of the Light Brigade';
const ETHAN = 'Ethan, the Prodigy';
const raw = require('../data/cards.json');
const alle = raw.cards || raw;
const karte = (n) => alle.find(c => c.name === n);
// Doppelspell Decay + Support Magic, Lv2, Reaction: die Datenlage kennt keinen mehr (The Light Brigade Marches ist seit 16.12.2026 ein Normal-Spell, Magic Arts + Support, Lv3) — Dangerous Knowledge wird in DIESEM Prozess entsprechend umgebaut.
Object.assign(karte('Dangerous Knowledge'), { level: 2, subtype: 'Reaction' });

// Testkarten (Datenlage in 'Datenlage' unten geprüft):
//   Healing Melody  Support Magic Lv2 Normal   — mit Castle Lv1, mit Ethan (Hand) Lv1, mit beiden Lv0
//   Heal            Support Magic Lv1 Normal   — mit Castle/Ethan Lv0
//   Cure            Support Magic Lv1 Reaction
const HM = 'Healing Melody';
const HEAL = 'Heal';
const CURE = 'Cure';

function neu({ held0 = 'Held A', held1 = 'Held B', held0b = null, hand = [] } = {}) {
  const leer = () => [[], [], []];
  const held = (n, m = null) => [{ name: n, hp: 400, maxHp: 500, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, m ? { name: m, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} } : { name: null, hp: 0 }, { name: null, hp: 0 }];   // verletzt: Heilungen brauchen ein legales Ziel (Entscheidung 178)
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [...hand], heroes: held(held0, held0b), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held(held1), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  Object.assign(e._getCardDB()['Dangerous Knowledge'], { level: 2, subtype: 'Reaction' });   // jede Engine liest ihre eigene Kopie (siehe oben)
  e._trackCard(held0, 0, 'hero', 0); e._trackCard(held1, 1, 'hero', 0);
  if (held0b) e._trackCard(held0b, 0, 'hero', 1);
  const t = { e, gs };
  // Modulatoren
  t.castle = (seite = 1) => { gs.areaZones[seite].push(CASTLE); const i = e._trackCard(CASTLE, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  t.ethan = (seite = 1) => { const i = e._trackCard(ETHAN, seite, 'support', 0, 0); i.zone = 'support'; gs.players[seite].supportZones[0][0] = [ETHAN]; return i; };
  // `n` Kopien einer Ability auf den Helden `heroIdx` (Zone `zi`), als echte Instanzen
  t.faehigkeit = (seite, heroIdx, name, n, zi = 0) => {
    const stapel = gs.players[seite].abilityZones[heroIdx][zi];
    for (let k = 0; k < n; k++) { stapel.push(name); e._trackCard(name, seite, 'ability', heroIdx, zi); }
  };
  t.ablage = (seite, name, n = 1) => { for (let k = 0; k < n; k++) gs.players[seite].discardPile.push(name); };
  // Hero-Ziel für ein Post-Target-Fenster
  t.ziel = (seite, heroIdx = 0) => ({ type: 'hero', owner: seite, heroIdx, cardName: gs.players[seite].heroes[heroIdx].name, id: `hero-${seite}-${heroIdx}` });
  return t;
}
// Szenarien, die jede Karte durchläuft: ohne / Castle / Ethan / beide
const MOD = {
  ohne: () => {},
  castle: (t) => t.castle(1),
  ethan: (t) => t.ethan(1),
  beide: (t) => { t.castle(1); t.ethan(1); },
};
const L = (t, name, opts) => t.e.aktuelleStufe(karte(name), 0, opts);

// ═══════════════════════════════════════════════════════════════
test('Datenlage: Testkarten haben die erwarteten gedruckten Stufen und Schulen', () => {
  const sup = (n) => { const c = karte(n); return c.cardType === 'Spell' && (c.spellSchool1 === 'Support Magic' || c.spellSchool2 === 'Support Magic'); };
  assert.ok(sup(HM) && karte(HM).level === 2);
  assert.ok(sup(HEAL) && karte(HEAL).level === 1);
  assert.ok(sup(CURE) && karte(CURE).level === 1);
  assert.equal(karte('Glass Wall').level, 1); assert.equal(karte('Test Flight').level, 1);
  assert.equal(karte('Iceage').level, 3); assert.equal(karte('Wolflesia, the Canine Flower').cardType, 'Creature');
});

test('Modulatoren: Castle wirkt in Hand, Deck, Ablage und im Flug (−1), Ethan nur in der Hand (−1); beide addieren sich', () => {
  const lauf = (mod) => {
    const t = neu({ hand: [HM] }); MOD[mod](t);
    return [L(t, HM, { handIdx: 0 }), L(t, HM, { pileSide: 'deck' }), L(t, HM, { pileSide: 'discard' }), L(t, HM, { pileSide: 'flug' })];
  };
  assert.deepEqual(lauf('ohne'), [2, 2, 2, 2]);
  assert.deepEqual(lauf('castle'), [1, 1, 1, 1]);
  assert.deepEqual(lauf('ethan'), [1, 2, 2, 2], 'Ethan: nur in der Hand');
  assert.deepEqual(lauf('beide'), [0, 1, 1, 1]);
});

// ═══════════════════════════════════════════════════════════════
//  REAKTIONEN GEGEN EINEN SPELL IM FLUG (Quelle: Healing Melody Lv2 des Gegners). Im Flug zählt Castle (alle Zonen), Ethan NICHT (nur Hand).
// ═══════════════════════════════════════════════════════════════
const QUELLE = { name: HM, owner: 1 };            // gegnerischer Spell im Flug

test('Glass Wall (Surprise Lv1, „level 1 or lower"): löst gegen Healing Melody Lv2 nur mit Castle aus; Ethan ändert im Flug nichts', () => {
  const gw = require('../cards/effects/glass-wall');
  const trigger = (mod, quelle = HM) => {
    const t = neu(); MOD[mod](t);
    return gw.surpriseTrigger(t.gs, 0, 0, { cardName: quelle, owner: 1, heroIdx: 0, damageType: 'spell' }, t.e);
  };
  assert.equal(trigger('ohne'), false, 'ohne Modulation: Lv2 > 1');
  assert.equal(trigger('castle'), true, 'Castle: aktuelle Stufe 1 ≤ 1');
  assert.equal(trigger('ethan'), false, 'Ethan wirkt nur in der Hand, nicht auf den Spell im Flug');
  assert.equal(trigger('beide'), true);
  assert.equal(trigger('ohne', HEAL), true, 'Gegenprobe: Heal ist ohnehin Lv1');
  // Spells anderer Schulen und Attacks bleiben unberührt: Castle senkt sie nicht
  const ma2 = alle.find(c => c.cardType === 'Spell' && c.level === 2 && c.spellSchool1 === 'Magic Arts' && !c.spellSchool2 && c.subtype === 'Normal');
  const atk2 = alle.find(c => c.cardType === 'Attack' && c.level === 2);
  assert.equal(trigger('castle', ma2.name), false, `${ma2.name}: kein Support Magic`);
  assert.equal(trigger('castle', atk2.name), false, `${atk2.name}: Attack, Castle senkt nur Spells`);
});

test('Test Flight (Reaktion): Magic-Arts-2-Held weicht Healing Melody Lv2 nur mit Castle aus (Stufe 2 < MA 2 erst bei aktueller Stufe 1); Ethan wirkt im Flug nicht — samt Resolve', async () => {
  const tf = require('../cards/effects/test-flight');
  const lauf = async (mod) => {
    const t = neu({ hand: ['Test Flight'] }); t.faehigkeit(0, 0, 'Magic Arts', 2); MOD[mod](t);
    const ziele = [t.ziel(0)];
    const info = { postTarget: true, targetedHeroes: ziele, sourceCard: QUELLE, damageType: 'spell' };
    const bedingung = tf.postTargetCondition(t.gs, 0, t.e, ziele, QUELLE, { damageType: 'spell' });
    const wirker = tf.reactionCasterAllowed(t.gs, 0, 0, t.e, info, 0);
    let immun = null;
    if (bedingung) { await tf.postTargetResolve(t.e, 0, ziele, QUELLE, { casterIdx: 0, casterSeite: 0 }); immun = t.e.hasEffectImmunity(0, 0, QUELLE); }
    return { bedingung, wirker, immun };
  };
  const ohne = await lauf('ohne');
  assert.deepEqual(ohne, { bedingung: false, wirker: false, immun: null }, 'ohne: Quelle Lv2, MA 2 reicht nicht (strikt höher nötig)');
  const castle = await lauf('castle');
  assert.deepEqual(castle, { bedingung: true, wirker: true, immun: true }, 'Castle: aktuell Lv1 < MA 2 → der Held wird immun');
  assert.equal((await lauf('ethan')).bedingung, false, 'Ethan: im Flug keine Wirkung');
  assert.equal((await lauf('beide')).bedingung, true);
});

test('Accidental Dodge (Reaktion): Luck-1-Held weicht Healing Melody Lv2 nur mit Castle aus (Stufe ≤ Luck); samt Resolve (Immunität)', async () => {
  const ad = require('../cards/effects/accidental-dodge');
  const lauf = async (mod) => {
    const t = neu({ hand: ['Accidental Dodge'] }); t.faehigkeit(0, 0, 'Luck', 1); MOD[mod](t);
    const ziele = [t.ziel(0)];
    const bedingung = ad.postTargetCondition(t.gs, 0, t.e, ziele, QUELLE, { damageType: 'spell' });
    const wirker = ad.reactionCasterAllowed(t.gs, 0, 0, t.e, { postTarget: true, targetedHeroes: ziele, sourceCard: QUELLE, damageType: 'spell' }, 0);
    let immun = null;
    if (bedingung) { await ad.postTargetResolve(t.e, 0, ziele, QUELLE, { casterIdx: 0, casterSeite: 0 }); immun = t.e.hasEffectImmunity(0, 0, QUELLE); }
    return { bedingung, wirker, immun };
  };
  assert.deepEqual(await lauf('ohne'), { bedingung: false, wirker: false, immun: null });
  assert.deepEqual(await lauf('castle'), { bedingung: true, wirker: true, immun: true });
  assert.equal((await lauf('ethan')).bedingung, false, 'Ethan: im Flug keine Wirkung');
  assert.equal((await lauf('beide')).bedingung, true);
});

test('Future Tech Escape Device: „Stufe ≤ Zahl der Kopien in der Ablage" — 1 Kopie reicht gegen Healing Melody Lv2 nur mit Castle', async () => {
  const fted = require('../cards/effects/future-tech-escape-device');
  const lauf = async (mod, kopien) => {
    const t = neu({ hand: ['Future Tech Escape Device'] }); t.ablage(0, 'Future Tech Escape Device', kopien); MOD[mod](t);
    const ziele = [t.ziel(0)];
    const bedingung = fted.postTargetCondition(t.gs, 0, t.e, ziele, QUELLE, { damageType: 'spell' });
    let immun = null;
    if (bedingung) { await fted.postTargetResolve(t.e, 0, ziele, QUELLE); immun = t.e.hasEffectImmunity(0, 0, QUELLE); }
    return { bedingung, immun };
  };
  assert.equal((await lauf('ohne', 1)).bedingung, false, '1 Kopie < Lv2');
  assert.equal((await lauf('ohne', 2)).bedingung, true, '2 Kopien ≥ Lv2');
  assert.deepEqual(await lauf('castle', 1), { bedingung: true, immun: true }, 'Castle: aktuell Lv1 ≤ 1 Kopie');
  assert.equal((await lauf('castle', 0)).bedingung, false, '0 Kopien decken nur Stufe-0-Quellen; Lv1 bleibt zu hoch');
  assert.equal((await lauf('ethan', 1)).bedingung, false, 'Ethan: im Flug keine Wirkung');
  assert.equal((await lauf('beide', 1)).bedingung, true);
  // Heal Lv1 → mit Castle Lv0: schon 0 Kopien decken die Quelle
  const t = neu(); t.castle(1);
  assert.equal(fted.postTargetCondition(t.gs, 0, t.e, [t.ziel(0)], { name: HEAL, owner: 1 }, { damageType: 'spell' }), true, 'Heal Lv1 − Castle = Lv0 ≤ 0 Kopien');
});

test('Anti Magic Shield: negiert einen gegnerischen Spell nur, wenn Magic Arts ≥ aktuelle Stufe — MA 1 deckt Healing Melody Lv2 nur mit Castle; negiert ganz', async () => {
  const ams = require('../cards/effects/anti-magic-shield');
  const lauf = async (mod, ma) => {
    const t = neu({ hand: ['Anti Magic Shield'] }); t.faehigkeit(0, 0, 'Magic Arts', ma); MOD[mod](t);
    const ziele = [t.ziel(0)];
    const bedingung = ams.postTargetCondition(t.gs, 0, t.e, ziele, QUELLE, { damageType: 'spell' });
    const res = bedingung ? await ams.postTargetResolve(t.e, 0, ziele, QUELLE) : null;
    return { bedingung, res };
  };
  assert.equal((await lauf('ohne', 1)).bedingung, false, 'MA 1 < Lv2');
  assert.equal((await lauf('ohne', 2)).bedingung, true, 'MA 2 ≥ Lv2');
  assert.deepEqual(await lauf('castle', 1), { bedingung: true, res: { effectNegated: true } }, 'Castle: aktuell Lv1 ≤ MA 1 → negiert den ganzen Spell');
  assert.equal((await lauf('ethan', 1)).bedingung, false, 'Ethan: im Flug keine Wirkung');
  assert.equal((await lauf('beide', 1)).bedingung, true);
  // eigener Spell wird nie negiert
  const t = neu(); t.faehigkeit(0, 0, 'Magic Arts', 3); t.castle(1);
  assert.equal(ams.postTargetCondition(t.gs, 0, t.e, [t.ziel(0)], { name: HM, owner: 0 }, { damageType: 'spell' }), false);
});

test('Magic Mirror (Surprise Lv3): Pollution Tokens = AKTUELLE Stufe des negierten Spells im Flug (Healing Melody 2 → mit Castle 1; Heal 1 → mit Castle 0 = keine); Ethan ändert nichts', async () => {
  const mm = require('../cards/effects/magic-mirror');
  const { POLLUTION_TOKEN } = require('../cards/effects/_pollution-shared');
  const lauf = async (mod, spell) => {
    const t = neu({ hand: ['Magic Mirror'] }); MOD[mod](t);
    t.e.areActionsBlocked = () => true;   // nur die Kopie entfällt (Aktionssperre, im Kartentext vorgesehen) — Negation und Tokens laufen echt
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    const info = { cardName: spell, owner: 1, heroIdx: 0, damageType: 'spell' };
    const ausgeloest = mm.surpriseTrigger(t.gs, 0, 0, info, t.e);
    const res = await mm.onSurpriseActivate(ctx, info);
    const tokens = t.gs.players[0].supportZones.flat().filter(z => (Array.isArray(z) ? z[0] : z) === POLLUTION_TOKEN).length;
    return { ausgeloest, negiert: !!res?.effectNegated, tokens };
  };
  assert.deepEqual(await lauf('ohne', HM), { ausgeloest: true, negiert: true, tokens: 2 }, 'Lv2 → 2 Tokens');
  assert.deepEqual(await lauf('castle', HM), { ausgeloest: true, negiert: true, tokens: 1 }, 'Castle: aktuelle Stufe 1 → 1 Token');
  assert.equal((await lauf('ethan', HM)).tokens, 2, 'Ethan: im Flug keine Wirkung');
  assert.equal((await lauf('beide', HM)).tokens, 1);
  assert.equal((await lauf('ohne', HEAL)).tokens, 1, 'Heal Lv1 → 1 Token');
  assert.deepEqual(await lauf('castle', HEAL), { ausgeloest: true, negiert: true, tokens: 0 }, 'Castle: Heal ist Lv0 → keine Tokens, der Spell wird trotzdem negiert');
});

test('Stealth (Ability): Stealth 1 schützt den Helden vor Healing Melody Lv2 nur, wenn die AKTUELLE Stufe ≤ 1 ist (Castle); Ethan wirkt im Flug nicht; über engine.heroBlocksTargeting', () => {
  const lauf = (mod, stealth, spell = HM) => {
    const t = neu({ held0b: 'Held A2' }); t.faehigkeit(0, 0, 'Stealth', stealth); MOD[mod](t);
    // so baut der Zielwähler die Anfrage (cardInstance = die gerade wirkende Spell-Karte des Gegners)
    return t.e.heroBlocksTargeting(0, 0, { sourceData: karte(spell), damageType: 'destruction_spell', cardName: spell, chooserIdx: 1, source: { name: spell, owner: 1 } });
  };
  assert.equal(lauf('ohne', 1), false, 'Lv2 > Stealth 1: Held wählbar');
  assert.equal(lauf('ohne', 2), true, 'Stealth 2 deckt Lv2');
  assert.equal(lauf('castle', 1), true, 'Castle: aktuell Lv1 ≤ Stealth 1 → Held nicht wählbar');
  assert.equal(lauf('ethan', 1), false, 'Ethan: Spell im Flug, nicht in der Hand');
  assert.equal(lauf('beide', 1), true);
  assert.equal(lauf('castle', 1, HEAL), true, 'Heal Lv1 ist ohnehin gedeckt');
  // Anti-Lock bleibt: ohne anderen wählbaren Helden greift der Schutz nicht, auch mit Castle
  const t = neu(); t.faehigkeit(0, 0, 'Stealth', 1); t.castle(1);
  assert.equal(t.e.heroBlocksTargeting(0, 0, { sourceData: karte(HM), damageType: 'destruction_spell', cardName: HM, chooserIdx: 1, source: { name: HM, owner: 1 } }), false, 'einziger Held: Stealth ruht');
});

test('Divine Gift of Magic: wählbar sind nur Spells mit AKTUELLER Stufe ≥ 1 (Picker über das echte onPlay); der Rabatt gilt der gewählten Kopie', async () => {
  const dgm = require('../cards/effects/divine-gift-of-magic');
  const DGM = 'Divine Gift of Magic';
  const lauf = async (mod, hand, wahlIdx) => {
    const t = neu({ hand }); MOD[mod](t);
    let frage = null;
    t.e.promptGeneric = async (pi, cfg) => { frage = cfg; return wahlIdx == null ? { cancelled: true } : { cardName: hand[wahlIdx], handIndex: wahlIdx }; };
    t.e.aufdeckEreignis = async () => {};
    const spielbar = dgm.spellPlayCondition(t.gs, 0, t.e);
    const inst = t.e._trackCard(DGM, 0, 'hand', -1, -1);
    await dgm.hooks.onPlay({ _engine: t.e, gameState: t.gs, cardOwner: 0, card: inst });
    return { t, spielbar, eligible: frage?.eligibleIndices || null, abbruch: !!t.gs._spellCancelled, offset: (t.gs.players[0]._handLevelOffsetsTransient || {}) };
  };
  const hand = [DGM, CURE, HM, 'Cure'];
  const ohne = await lauf('ohne', hand, 2);
  assert.deepEqual(ohne.eligible, [1, 2, 3], 'ohne: Cure Lv1, Healing Melody Lv2, Cure Lv1 — alle ≥ 1');
  assert.deepEqual(ohne.offset, { 2: -3 }, 'die gewählte Kopie bekommt −3');
  assert.equal(L(ohne.t, HM, { handIdx: 2 }), 0, 'Lv2 − 3 → 0 (nie unter 0)');
  const castle = await lauf('castle', hand, 2);
  assert.deepEqual(castle.eligible, [2], 'Castle: beide Cure sind Lv0 (Senkung wäre wirkungslos) — nur Healing Melody (aktuell Lv1)');
  const ethan = await lauf('ethan', hand, 2);
  assert.deepEqual(ethan.eligible, [2], 'Ethan (Hand): dasselbe');
  assert.equal(ethan.spielbar, true);
  const beide = await lauf('beide', hand, null);
  assert.equal(beide.spielbar, false, 'Castle + Ethan: alles Lv0 — die Karte ist nicht spielbar (kein Leerlauf)');
  assert.deepEqual(beide.eligible, null, 'es wird gar kein Picker geöffnet');
  assert.equal(beide.abbruch, true, 'onPlay bricht sauber ab');
  // Nicht-Support-Spell bleibt wählbar, auch wenn Castle liegt
  const ma = alle.find(c => c.cardType === 'Spell' && c.level === 1 && c.spellSchool1 === 'Magic Arts' && !c.spellSchool2 && c.subtype === 'Normal').name;
  assert.deepEqual((await lauf('castle', [DGM, ma], 1)).eligible, [1], `${ma}: Castle senkt nur Support Magic`);
  const ethanMa = await lauf('ethan', [DGM, ma], 1);
  assert.equal(ethanMa.spielbar, false, `${ma} Lv1: Ethan senkt jeden Spell in der Hand auf 0 — Divine Gift of Magic nicht spielbar`);
});

// Eigene Hilfe: Friendship-Zusatzaktion über den echten onPlay registrieren und die Hand-Kandidaten über die echte Engine-Abfrage lesen.
async function friendshipKandidaten(t, level = 1, supportMagic = 0) {
  const fr = require('../cards/effects/friendship');
  if (supportMagic) t.faehigkeit(0, 0, 'Support Magic', supportMagic, 0);
  t.faehigkeit(0, 0, 'Friendship', level, 1);
  const inst = t.e.cardInstances.find(c => c.name === 'Friendship' && c.owner === 0);
  await fr.hooks.onPlay(t.e._createContext(inst, {}));
  const typen = t.e.getAdditionalActions(0).filter(a => a.typeId.startsWith('friendship_support'));
  return typen.flatMap(a => a.eligibleHandCards).sort();
}

test('Friendship (Support-Magic-Zusatzaktion): ein Spell ohne Support-Magic-Stufe ist nur mit AKTUELLER Stufe 0 (Castle/Ethan) wirkbar — über die echte Zusatzaktions-Abfrage', async () => {
  const hand = [CURE, HM, HEAL];
  const lauf = async (mod, sm) => { const t = neu({ hand }); MOD[mod](t); return friendshipKandidaten(t, 1, sm); };
  assert.deepEqual(await lauf('ohne', 0), [], 'Held ohne Support Magic: kein Spell mit Stufe ≥ 1 wirkbar');
  assert.deepEqual(await lauf('castle', 0), ['Cure', 'Heal'], 'Castle: Cure/Heal aktuell Lv0 → ohne Heldenprüfung wirkbar; Healing Melody Lv1 nicht');
  assert.deepEqual(await lauf('ethan', 0), ['Cure', 'Heal'], 'Ethan (Hand): dasselbe');
  assert.deepEqual(await lauf('beide', 0), ['Cure', HEAL, HM].sort(), 'Castle + Ethan: auch Healing Melody Lv0');
  // Held mit Support Magic 1: Healing Melody Lv2 braucht die Senkung
  assert.deepEqual(await lauf('ohne', 1), ['Cure', 'Heal'], 'Support Magic 1: Lv1-Spells ja, Healing Melody Lv2 nein');
  assert.deepEqual(await lauf('castle', 1), ['Cure', 'Heal', HM].sort(), 'Castle: Healing Melody aktuell Lv1 ≤ Support Magic 1');
  assert.deepEqual(await lauf('ethan', 1), ['Cure', 'Heal', HM].sort(), 'Ethan: dasselbe, nur in der Hand');
});

test('Friendship: der Filter liest die Stufe JE HANDKOPIE (Ethan/Divine-Gift-Rabatt einer einzelnen Kopie öffnet die Zusatzaktion)', async () => {
  // zwei Kopien Healing Melody (Lv2), Held ohne Support Magic: keine passt …
  const t = neu({ hand: [HM, HM] });
  assert.deepEqual(await friendshipKandidaten(t, 1, 0), []);
  // … bis EINE Kopie per Handrabatt (Divine Gift of Magic, −3) auf aktuell Lv0 fällt
  t.gs.players[0]._handLevelOffsetsTransient = { 1: -3 };
  assert.equal(L(t, HM, { handIdx: 1 }), 0); assert.equal(L(t, HM, { handIdx: 0 }), 2);
  const fr = require('../cards/effects/friendship');
  const inst = t.e.cardInstances.find(c => c.name === 'Friendship');
  await fr.hooks.onPlay(t.e._createContext(inst, {}));
  const kand = t.e.getAdditionalActions(0).filter(a => a.typeId.startsWith('friendship_support')).flatMap(a => a.eligibleHandCards);
  assert.deepEqual(kand, [HM], 'die rabattierte Kopie genügt');
});

test('Lizbeth (geliehene Friendship-Zusatzaktion): der Filter liest die AKTUELLE Stufe je Handkopie; ohne Support Magic nur Stufe 0 (Castle/Ethan) — echter onTurnStart und Engine-Abfrage', async () => {
  const lizbeth = require('../cards/effects/lizbeth-the-reaper-of-the-light');
  const hand = [CURE, HM, HEAL];
  const lauf = async (mod, sm) => {
    const t = neu({ held0: 'Lizbeth, the Reaper of the Light', hand }); MOD[mod](t);
    t.faehigkeit(1, 0, 'Friendship', 1, 0);                    // Friendship liegt beim GEGNER, Lizbeth leiht sie
    if (sm) t.faehigkeit(0, 0, 'Support Magic', sm, 0);        // optional eigene Support Magic
    const inst = t.e.cardInstances.find(c => c.name === 'Lizbeth, the Reaper of the Light' && c.zone === 'hero');
    await lizbeth.hooks.onTurnStart(t.e._createContext(inst, {}));
    return t.e.getAdditionalActions(0).filter(a => a.typeId === 'lizbeth_borrowed_friendship').flatMap(a => a.eligibleHandCards).sort();
  };
  assert.deepEqual(await lauf('ohne', 0), [], 'Lizbeth ohne Support Magic: nichts mit Stufe ≥ 1');
  assert.deepEqual(await lauf('castle', 0), ['Cure', 'Heal'], 'Castle: Cure/Heal aktuell Lv0');
  assert.deepEqual(await lauf('ethan', 0), ['Cure', 'Heal'], 'Ethan: dasselbe in der Hand');
  assert.deepEqual(await lauf('beide', 0), ['Cure', HEAL, HM].sort(), 'beide: auch Healing Melody Lv0');
  assert.deepEqual(await lauf('ohne', 1), ['Cure', 'Heal'], 'Support Magic 1: Healing Melody Lv2 nein');
  assert.deepEqual(await lauf('castle', 1), ['Cure', 'Heal', HM].sort(), 'Castle: Healing Melody aktuell Lv1 ≤ 1');
});

test('Future Tech Magic Modifier: wählbar sind nur Spells mit AKTUELLER Stufe ≥ 1; der Abzug (Kopien in der Ablage) trifft die gewählte Kopie — echtes resolve', async () => {
  const ftmm = require('../cards/effects/future-tech-magic-modifier');
  const FTMM = 'Future Tech Magic Modifier';
  const lauf = async (mod, wahlIdx, kopien = 1) => {
    const t = neu({ hand: [CURE, HM] }); t.ablage(0, FTMM, kopien); MOD[mod](t);
    let frage = null;
    t.e.promptGeneric = async (pi, cfg) => { frage = cfg; return wahlIdx == null ? { cancelled: true } : { cardName: t.gs.players[0].hand[wahlIdx], handIndex: wahlIdx }; };
    t.e.aufdeckEreignis = async () => {};
    const kann = ftmm.canActivate(t.gs, 0, t.e);
    const res = kann ? await ftmm.resolve(t.e, 0) : null;
    return { t, kann, eligible: frage?.eligibleIndices || null, res };
  };
  const ohne = await lauf('ohne', 1);
  assert.deepEqual(ohne.eligible, [0, 1], 'ohne: Cure Lv1 und Healing Melody Lv2 wählbar');
  assert.equal(L(ohne.t, HM, { handIdx: 1 }), 1, '1 Kopie in der Ablage: Lv2 − 1');
  assert.equal(L(ohne.t, CURE, { handIdx: 0 }), 1, 'die andere Karte bleibt unberührt');
  const castle = await lauf('castle', 1);
  assert.deepEqual(castle.eligible, [1], 'Castle: Cure ist Lv0 — nicht wählbar (Senkung wäre wirkungslos)');
  assert.equal(L(castle.t, HM, { handIdx: 1 }), 0, 'Castle −1 und Abzug −1 addieren sich: Lv2 → 0');
  const ethan = await lauf('ethan', 1);
  assert.deepEqual(ethan.eligible, [1]);
  assert.equal(L(ethan.t, HM, { handIdx: 1 }), 0, 'Ethan −1 und Abzug −1: Lv2 → 0');
  const beide = await lauf('beide', null);
  assert.equal(beide.kann, false, 'Castle + Ethan: Healing Melody ist schon Lv0, Cure auch — nichts zu senken, die Karte ist nicht aktivierbar');
  // mit 0 Kopien in der Ablage bleibt die Karte ein reiner „Aufdecken"-Zug, die Stufe ändert sich nicht
  const leer = await lauf('castle', 1, 0);
  assert.equal(L(leer.t, HM, { handIdx: 1 }), 1, '0 Kopien: nur die Castle-Senkung');
});

test('Wolflesia (Zusatzaktion „Decay/Support Spell Stufe ≤ 3"): Lv4-Spells sind nur mit AKTUELLER Stufe ≤ 3 wirkbar — Castle trifft nur Support, Ethan jede Hand-Kopie; echter Spell-Wirker-Sammler', async () => {
  const wolf = require('../cards/effects/wolflesia-the-canine-flower');
  const MISSION = 'Mission of the Light Brigade';   // Support Magic Lv4
  const ANDRO = 'Androphobia';                      // Decay Magic Lv4 (Reaction) — kein Support
  const lauf = async (mod, hand, offsets, reaction = false) => {
    const t = neu({ hand }); MOD[mod](t);
    if (!reaction) t.e._getCardDB()[ANDRO].subtype = 'Normal';   // hier nur als Decay-Spell der Stufe 4 (Reactions wirkt Wolflesia nicht von der Hand, s. u.)
    if (offsets) t.gs.players[0]._handLevelOffsetsTransient = offsets;
    const inst = t.e._trackCard('Wolflesia, the Canine Flower', 0, 'support', 0, 1); inst.zone = 'support';
    inst.counters.attachedHero = 'Rafflesia, the Poison Princess'; inst.counters.currentHp = 100;
    await wolf.hooks.onTurnStart({ _engine: t.e, card: inst });
    const c = t.e.getCreatureSpellCasters(0).find(x => x.cardName === 'Wolflesia, the Canine Flower');
    return c ? c.eligibleHandCards.slice().sort() : null;
  };
  assert.equal(karte(MISSION).level, 4); assert.equal(karte(ANDRO).level, 4);
  const hand = [MISSION, ANDRO, HM];
  assert.deepEqual(await lauf('ohne', hand), [HM], 'ohne: Lv4 zu hoch, Healing Melody Lv2 ok');
  assert.deepEqual(await lauf('castle', hand), [HM, MISSION].sort(), 'Castle: Mission (Support) aktuell Lv3 → ja; Androphobia (Decay) bleibt Lv4');
  assert.deepEqual(await lauf('ethan', hand), [ANDRO, HM, MISSION].sort(), 'Ethan: jede Kopie in der Hand −1 → beide Lv3');
  assert.deepEqual(await lauf('beide', hand), [ANDRO, HM, MISSION].sort());
  assert.deepEqual(await lauf('ethan', hand, null, true), [HM, MISSION].sort(), 'als Reaction nie angeboten — der Server nähme sie nicht an');
  // je Kopie: zwei Mission, nur EINE per Handrabatt gesenkt
  assert.deepEqual(await lauf('ohne', [MISSION, MISSION]), []);
  assert.deepEqual(await lauf('ohne', [MISSION, MISSION], { 1: -1 }), [MISSION], 'die rabattierte Kopie genügt');
  // Nicht-Decay/Support-Spells bleiben ausgeschlossen, egal wie niedrig
  const destr = alle.find(c => c.cardType === 'Spell' && c.level === 1 && c.spellSchool1 === 'Destruction Magic' && !c.spellSchool2).name;
  assert.deepEqual(await lauf('ethan', [destr]), [], `${destr}: Destruction Magic, kein Decay/Support`);
});

test('Iceage: „treat this Spell\'s level as 4" — die GEDRUCKTE Stufe wird auf 4 gesetzt, Castle/Ethan wirken danach: Spielbarkeit (Stufe-4-Angebot) und Anzeige im echten onPlay', async () => {
  const ice = require('../cards/effects/iceage');
  assert.equal(karte('Iceage').level, 3);
  // Held A: Decay Magic 2 + Magic Arts 1 → „kombinierte" Schulstufe 3: Iceage (Lv3) ja, Lv4 nein
  const lauf = async (mod, { decay = 2, ma = 1, stark = true } = {}) => {
    const t = neu({ hand: ['Iceage'] }); t.faehigkeit(0, 0, 'Decay Magic', decay, 0); t.faehigkeit(0, 0, 'Magic Arts', ma, 1); MOD[mod](t);
    let frage = null;
    t.e.promptGeneric = async (pi, cfg) => { frage = cfg; return stark ? { confirmed: true } : { cancelled: true }; };
    t.e.statusHitSurpriseWindow = async () => ({});
    t.e.kreaturenVorab = async () => {};
    const inst = t.e._trackCard('Iceage', 0, 'hand', 0, -1);
    const ctx = t.e._createContext(inst, {}); ctx.cardHeroIdx = 0; ctx.cardOwner = 0;
    await ice.hooks.onPlay(ctx);
    const frozen = t.gs.players[1].heroes[0].statuses?.frozen;
    return { t, frage, dauer: frozen ? (frozen.duration ?? frozen.turnsLeft ?? frozen.turns ?? frozen) : null };
  };
  const ohne = await lauf('ohne');
  assert.equal(ohne.frage, null, 'ohne: Held kann Stufe 4 nicht wirken → kein Angebot, 1 Zug Frost');
  assert.ok(ohne.dauer, 'Gegner ist eingefroren');
  const dauerOhne = JSON.stringify(ohne.dauer);

  const castle = await lauf('castle');
  assert.equal(castle.frage, null, 'Castle: Iceage ist Decay + Magic Arts, nicht Support Magic — keine Änderung');

  const ethan = await lauf('ethan');
  assert.ok(ethan.frage, 'Ethan (Hand): „Stufe 4" wird aktuell 3 → der Held kann sie wirken → Angebot');
  assert.equal(ethan.frage.confirmLabel, '❄️ Level 3', 'Anzeige: gedruckt 4, Ethan −1 danach = 3');
  assert.equal(ethan.frage.cancelLabel, 'Level 2', 'Anzeige: normale Fassung aktuell 3 − 1 = 2');
  assert.notEqual(JSON.stringify(ethan.dauer), dauerOhne, 'bestätigt: Frost 2 statt 1 Zug');

  // Ohne Modulation, aber mit genug Schule: Anzeige 4 / 3
  const stark = await lauf('ohne', { decay: 2, ma: 2 });
  assert.equal(stark.frage.confirmLabel, '❄️ Level 4'); assert.equal(stark.frage.cancelLabel, 'Level 3');
  // abgelehnt: Dauer bleibt die kurze
  const abgelehnt = await lauf('ethan', { stark: false });
  assert.equal(JSON.stringify(abgelehnt.dauer), dauerOhne, 'abgelehnt: 1 Zug');
  // Der Merkzettel des Servers (`_gewirkteStufe`) gewinnt für die aktuelle Anzeige der normalen Fassung
  const t = neu({ hand: ['Iceage'] }); t.faehigkeit(0, 0, 'Decay Magic', 2, 0); t.faehigkeit(0, 0, 'Magic Arts', 2, 1);
  t.gs._gewirkteStufe = { cardName: 'Iceage', turn: t.gs.turn, level: 1 };   // z. B. Handrabatt vor der Entnahme
  let frage = null; t.e.promptGeneric = async (pi, cfg) => { frage = cfg; return { cancelled: true }; };
  t.e.statusHitSurpriseWindow = async () => ({}); t.e.kreaturenVorab = async () => {};
  const inst = t.e._trackCard('Iceage', 0, 'hand', 0, -1); const ctx = t.e._createContext(inst, {});
  await ice.hooks.onPlay(ctx);
  assert.equal(frage.cancelLabel, 'Level 1', 'gemerkte aktuelle Stufe der gewirkten Kopie');
});

test('Archibald (Abwurf-Zusatzaktion mit Stufe +1): Eligibility und Anzeige „Level becomes N" folgen der AKTUELLEN Stufe nach der +1-Setzung (Castle)', async () => {
  const arch = require('../cards/effects/archibald-the-archmage');
  const lauf = async (mod, spell, wisdom = 2) => {
    const t = neu({ held0: 'Archibald, the Archmage', hand: ['Cure', 'Cure', 'Cure'] }); t.faehigkeit(0, 0, 'Wisdom', wisdom, 0); MOD[mod](t);
    t.gs.players[0].discardPile.push(spell);
    let frage = null;
    t.e.promptSpellAuswahl = async (pi, cfg) => { frage = cfg; return false; };   // Spieler lehnt ab — es geht um Angebot und Anzeige
    const inst = t.e.cardInstances.find(c => c.name === 'Archibald, the Archmage' && c.zone === 'hero');
    const ctx = t.e._createContext(inst, { _fromHand: true, playerIdx: 0, discardedCardName: spell });
    await arch.hooks.onDiscard(ctx);
    return frage;
  };
  assert.equal(karte(HEAL).level, 1); assert.equal(karte(HM).level, 2);
  // Heal Lv1 → gedruckt +1 = 2
  assert.match((await lauf('ohne', HEAL)).message, /\(Level becomes 2\.\)/, 'ohne: Lv1 +1 = 2');
  assert.match((await lauf('castle', HEAL)).message, /\(Level becomes 1\.\)/, 'Castle: gedruckt Lv2 (nach +1), Castle −1 = 1');
  // Healing Melody Lv2 → gedruckt +1 = 3: für Wisdom 2 zu hoch; mit Castle aktuell 2 → gedeckt
  assert.equal(await lauf('ohne', HM), null, 'ohne: Lv3 > Wisdom 2 — kein Angebot');
  assert.match((await lauf('castle', HM)).message, /\(Level becomes 2\.\)/, 'Castle: Lv3 − 1 = 2 — jetzt gedeckt, Angebot');
  // Ethan zählt in der Ablage nicht: Castle + Ethan = nur die Castle-Senkung (Anzeige 2, nicht 1)
  assert.match((await lauf('beide', HM)).message, /\(Level becomes 2\.\)/, 'Castle + Ethan: Ethan wirkt auf die Ablage-Karte nicht');
  assert.equal(await lauf('ethan', HM), null, 'nur Ethan: Lv3 > Wisdom 2 — kein Angebot (Ablage ist nicht die Hand)');
  assert.equal(await lauf('castle', CURE), null, 'Cure ist eine Reaction, keine Normal Spell — nie ein Angebot');
});

test('Archibald: ein in der ABLAGE liegender Spell wird von Ethan (nur Hand) nicht gesenkt — Angebot und Anzeige müssen übereinstimmen', async () => {
  const arch = require('../cards/effects/archibald-the-archmage');
  const t = neu({ held0: 'Archibald, the Archmage', hand: ['Cure', 'Cure', 'Cure'] }); t.faehigkeit(0, 0, 'Wisdom', 2, 0); t.ethan(1);
  t.gs.players[0].discardPile.push(HM);
  let frage = null;
  t.e.promptSpellAuswahl = async (pi, cfg) => { frage = cfg; return false; };
  const inst = t.e.cardInstances.find(c => c.name === 'Archibald, the Archmage' && c.zone === 'hero');
  await arch.hooks.onDiscard(t.e._createContext(inst, { _fromHand: true, playerIdx: 0, discardedCardName: HM }));
  // Die Karte liegt in der Ablage: aktuelle Stufe (Ethan wirkt nicht) = 2, nach +1 = 3 > Wisdom 2 → kein Angebot.
  assert.equal(L(t, HM, { pileSide: 'discard' }), 2, 'Gegenprobe: in der Ablage ist Healing Melody für Ethan Lv2');
  assert.equal(frage, null, 'Ethan senkt den Spell in der Ablage nicht — kein Angebot');
});

test('Fiedel („Reaction Spells zählen für die Schulprüfung als ein Level niedriger"): der Heldenstempel ist gedruckt −1 (absolut), Castle und Ethan senken danach zusätzlich — echter onGameStart und heroMeetsLevelReq', async () => {
  const fiedel = require('../cards/effects/fiedel-the-mercenary-mage');
  const FIEDEL = 'Fiedel, the Mercenary Mage';
  const SILENCE = 'Silence';                            // Decay Magic Lv2, Reaction
  const RUSTY = 'Rusty Touch';                          // Decay Magic Lv3, Reaction
  const LBM = 'Dangerous Knowledge';                    // Decay + Support Magic, hier Lv2 / Reaction (siehe oben)
  for (const [n, lv] of [[SILENCE, 2], [RUSTY, 3], [LBM, 2]]) { assert.equal(karte(n).level, lv); assert.equal(karte(n).subtype, 'Reaction'); }
  const spielbar = async (mod, { fiedelAn, decay, spell }) => {
    const t = neu({ held0: fiedelAn ? FIEDEL : 'Held A', hand: [spell] });
    if (decay) t.faehigkeit(0, 0, 'Decay Magic', decay, 0);
    MOD[mod](t);
    if (fiedelAn) { const inst = t.e.cardInstances.find(c => c.name === FIEDEL && c.zone === 'hero'); await fiedel.hooks.onGameStart(t.e._createContext(inst, {})); }
    return t.e.heroMeetsLevelReq(0, 0, karte(spell), { handIdx: 0 });
  };
  // Silence Lv2, Held mit Decay 1
  assert.equal(await spielbar('ohne', { fiedelAn: false, decay: 1, spell: SILENCE }), false, 'ohne Fiedel: Lv2 > Decay 1');
  assert.equal(await spielbar('ohne', { fiedelAn: true, decay: 1, spell: SILENCE }), true, 'Fiedel: Reaction zählt als Lv1');
  assert.equal(await spielbar('ohne', { fiedelAn: true, decay: 0, spell: SILENCE }), false, 'Fiedel mit Decay 0: Lv1 ist noch zu hoch');
  // Ethan senkt die Hand-Kopie ZUSÄTZLICH zum Stempel: Lv2 −1 (Fiedel) −1 (Ethan) = 0
  assert.equal(await spielbar('ethan', { fiedelAn: true, decay: 0, spell: SILENCE }), true, 'Fiedel + Ethan: Lv0 — auch ohne Decay spielbar');
  assert.equal(await spielbar('ethan', { fiedelAn: false, decay: 0, spell: SILENCE }), false, 'nur Ethan: Lv1 > Decay 0');
  // Rusty Touch Lv3: Stempel 2, Ethan 1 → Decay 1 genügt (Stempel bleibt gedruckt −1, wird NICHT aus der aktuellen Stufe berechnet)
  assert.equal(await spielbar('ohne', { fiedelAn: true, decay: 1, spell: RUSTY }), false, 'Fiedel: Lv2 > Decay 1');
  assert.equal(await spielbar('ethan', { fiedelAn: true, decay: 1, spell: RUSTY }), true, 'Fiedel + Ethan: Lv3 −1 −1 = 1 ≤ Decay 1');
  // Castle trifft Support-Reactions zusätzlich: Dangerous Knowledge (Decay + Support, hier Lv2) → Stempel 1 → Castle 0
  assert.equal(await spielbar('ohne', { fiedelAn: true, decay: 0, spell: LBM }), false, 'Fiedel: Lv1 > 0');
  assert.equal(await spielbar('castle', { fiedelAn: true, decay: 0, spell: LBM }), true, 'Fiedel + Castle (Support): Lv2 −1 −1 = 0');
  assert.equal(await spielbar('castle', { fiedelAn: false, decay: 0, spell: LBM }), false, 'nur Castle: Lv1 > 0');
  // Der Stempel selbst bleibt gedruckt −1, auch wenn Castle liegt (kein Doppelabzug im Stempel)
  const t = neu({ held0: FIEDEL }); t.castle(1);
  const inst = t.e.cardInstances.find(c => c.name === FIEDEL && c.zone === 'hero');
  await fiedel.hooks.onGameStart(t.e._createContext(inst, {}));
  assert.equal(t.gs.players[0].heroes[0].levelOverrideCards[LBM], 1, 'Stempel = gedruckt (2) − 1');
  assert.equal(t.gs.players[0].heroes[0].levelOverrideCards[RUSTY], 2);
});

test('Beato (kann alle „level 1"-Spells und -Kreaturen): „level 1" = AKTUELLE Stufe — Castle/Ethan machen Lv2 zu Lv1 (Spielbarkeit über den echten onGameStart-Stempel); Kreaturen bleiben gedruckt', async () => {
  const beato = require('../cards/effects/beato-the-butterfly-witch');
  const BEATO = 'Beato, the Butterfly Witch';
  const lauf = async (mod, spellOderKreatur) => {
    const t = neu({ held0: BEATO, hand: [spellOderKreatur] }); MOD[mod](t);
    const inst = t.e.cardInstances.find(c => c.name === BEATO && c.zone === 'hero');
    await beato.hooks.onGameStart(t.e._createContext(inst, {}));
    assert.deepEqual(t.gs.players[0].heroes[0].bypassLevelReq, { maxLevel: 1, types: ['Spell', 'Creature'] });
    return {
      engine: t.e.heroMeetsLevelReq(0, 0, karte(spellOderKreatur), { handIdx: 0 }),
      vertrag: beato.bypassLevelReq(t.gs, 0, 0, karte(spellOderKreatur), t.e),
    };
  };
  assert.deepEqual(await lauf('ohne', HM), { engine: false, vertrag: false }, 'Healing Melody Lv2: nein');
  assert.deepEqual(await lauf('castle', HM), { engine: true, vertrag: true }, 'Castle: aktuell Lv1 → Beato kann sie');
  assert.equal((await lauf('ethan', HM)).engine, true, 'Ethan (Hand): aktuell Lv1');
  // Lv3-Spell (Support): Castle → 2 (nein), Castle + Ethan → 1 (ja)
  const lv3 = 'Castling';   // Support Magic Lv3 Attachment
  assert.equal(karte(lv3).level, 3);
  assert.equal((await lauf('castle', lv3)).engine, false, 'Lv3 − Castle = 2');
  assert.equal((await lauf('beide', lv3)).engine, true, 'Lv3 − Castle − Ethan = 1');
  // Stufe-1-Spells bleiben selbstverständlich spielbar; Lv-2-Kreatur wird von Castle/Ethan nicht gesenkt
  assert.equal((await lauf('ohne', HEAL)).engine, true);
  const kreatur2 = alle.find(c => c.cardType === 'Creature' && c.level === 2).name;
  assert.equal((await lauf('beide', kreatur2)).engine, false, `${kreatur2}: Creature Lv2 bleibt Lv2 (Castle/Ethan senken nur Spells)`);
});

// ═══════════════════════════════════════════════════════════════
//  GEGENFALL: „original level"-Karten bleiben bei der GEDRUCKTEN Stufe (kein Castle/Ethan)
// ═══════════════════════════════════════════════════════════════
test('Ethan, the Prodigy („Spell with an original level of 4 or higher"): löst nach der gedruckten Stufe aus — Castle (Mission Lv4 → aktuell 3) ändert nichts; ein Lv3-Spell löst nie aus', async () => {
  const ethan = require('../cards/effects/ethan-the-prodigy');
  const MISSION = 'Mission of the Light Brigade';       // Support Magic Lv4
  const lauf = async (mod, spell) => {
    const t = neu({ hand: [ETHAN] }); t.faehigkeit(0, 0, 'Summoning Magic', 1, 0); MOD[mod === 'castle' ? 'castle' : 'ohne'](t);
    let gefragt = 0;
    t.e.promptGeneric = async (pi, cfg) => { gefragt++; return false; };   // Spieler lehnt ab — es geht nur um das Angebot
    const inst = t.e._trackCard(ETHAN, 0, 'hand', -1, -1);
    const ctx = t.e._createContext(inst, { spellName: spell, spellCardData: karte(spell), casterIdx: 0, heroIdx: 0, heroOwner: 0 });
    await ethan.hooks.afterSpellResolved(ctx);
    return gefragt;
  };
  assert.equal(karte(MISSION).level, 4);
  assert.equal(await lauf('ohne', MISSION), 1, 'Lv4: Angebot');
  assert.equal(await lauf('castle', MISSION), 1, 'Castle: aktuell Lv3, aber original Lv4 → Angebot bleibt');
  assert.equal(await lauf('ohne', 'Castling'), 0, 'Lv3: kein Angebot');
  assert.equal(await lauf('castle', 'Castling'), 0, 'Lv3 (Castle: aktuell 2): kein Angebot');
  // Ein gegnerischer Ethan senkt Mission in der Hand auf aktuell 3 — „original level 4" bleibt trotzdem erfüllt
  const t = neu({ hand: [ETHAN, MISSION] }); t.faehigkeit(0, 0, 'Summoning Magic', 1, 0); t.ethan(1);
  assert.equal(t.e.aktuelleStufe(karte(MISSION), 0, { handIdx: 1 }), 3, 'Gegenprobe: aktuell 3');
  let gefragt = 0; t.e.promptGeneric = async () => { gefragt++; return false; };
  const inst = t.e._trackCard(ETHAN, 0, 'hand', -1, -1);
  await ethan.hooks.afterSpellResolved(t.e._createContext(inst, { spellName: MISSION, spellCardData: karte(MISSION), casterIdx: 0, heroIdx: 0, heroOwner: 0 }));
  assert.equal(gefragt, 1, 'mit gegnerischem Ethan (aktuell 3) fragt die zweite Ethan-Kopie trotzdem');
});

test('Difficulty Lever („Spell with an original level of 3 or lower"): die GEDRUCKTE Stufe entscheidet — Castle/Ethan machen einen Lv4-Spell nicht wählbar', () => {
  const lever = require('../cards/effects/difficulty-lever');
  const MISSION = 'Mission of the Light Brigade';       // Support Magic Lv4
  const lauf = (mod, spell) => {
    const t = neu({ hand: [spell] }); t.faehigkeit(0, 0, 'Magic Arts', 1, 0); MOD[mod](t);
    return lever.canActivate(t.gs, 0, t.e);
  };
  assert.equal(lauf('ohne', HEAL), true, 'Kontrolle: Heal (gedruckt Lv1, Support Magic fehlt dem Helden) ist wählbar');
  assert.equal(lauf('ohne', MISSION), false, 'gedruckt Lv4 > 3');
  assert.equal(lauf('castle', MISSION), false, 'Castle: aktuell 3, gedruckt aber 4 — bleibt nicht wählbar');
  assert.equal(lauf('beide', MISSION), false, 'Castle + Ethan: aktuell 2, gedruckt 4');
  assert.equal(lauf('beide', HEAL), true, 'ein Lv1-Spell bleibt wählbar, auch wenn er aktuell Lv0 ist');
});

test('Friendship: ein GEFRORENER Held darf nur Spells mit aktueller Stufe 0 wirken — Castle/Ethan öffnen die Zusatzaktion für Cure/Heal (die Stufenprüfung im Filter selbst, nicht nur heroMeetsLevelReq)', async () => {
  const fr = require('../cards/effects/friendship');
  const lauf = async (mod, hand) => {
    const t = neu({ hand }); t.faehigkeit(0, 0, 'Friendship', 2, 1); MOD[mod](t);   // Friendship 2: keine „Support-Spell schon gewirkt"-Sperre
    const inst = t.e.cardInstances.find(c => c.name === 'Friendship');
    await fr.hooks.onPlay(t.e._createContext(inst, {}));
    t.gs.players[0].heroes[0].statuses.frozen = { duration: 1 };   // erst NACH der Registrierung einfrieren
    const f = t.e._additionalActionTypes['friendship_support_0'].filter;
    const ok = (name, handIdx) => f(karte(name), { engine: t.e, playerIdx: 0, heroIdx: 0, handIdx });
    return { cure: ok(CURE, hand.indexOf(CURE)), hm: ok(HM, hand.indexOf(HM)), heal: ok(HEAL, hand.indexOf(HEAL)) };
  };
  const hand = [CURE, HM, HEAL];
  assert.deepEqual(await lauf('ohne', hand), { cure: false, hm: false, heal: false }, 'ohne: gefrorener Held, alle Stufe ≥ 1');
  assert.deepEqual(await lauf('castle', hand), { cure: true, hm: false, heal: true }, 'Castle: Cure/Heal aktuell Lv0 — Healing Melody Lv1 bleibt gesperrt');
  assert.deepEqual(await lauf('ethan', hand), { cure: true, hm: false, heal: true }, 'Ethan: dasselbe');
  assert.deepEqual(await lauf('beide', hand), { cure: true, hm: true, heal: true }, 'beide: auch Healing Melody Lv0');
});
