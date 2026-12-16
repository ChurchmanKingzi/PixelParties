'use strict';
// Castle of the Light Brigade (Spell, Area, Magic Arts Lv2) — „While this Area remains on the board, the levels of all Support Magic Spells are reduced by 1."
// Die Senkung läuft über die zentrale Stufenrechnung (kumulativ, nie unter 0, beide Seiten) und gilt auch für Saya/Klaus, die auf die Stufe eines gewirkten Spells schauen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const script = require('../cards/effects/castle-of-the-light-brigade');
const saya = require('../cards/effects/saya-the-plant-princess');

const CARD = 'Castle of the Light Brigade';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu() {
  const leer = () => [[], [], []];
  const held = (n) => [{ name: n, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [], heroes: held('Saya, the Plant Princess'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held('Held B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._trackCard('Saya, the Plant Princess', 0, 'hero', 0); e._trackCard('Held B', 1, 'hero', 0);
  const t = { e, gs };
  // Castle liegt als Area bei Seite `seite`
  t.castle = (seite = 0) => { gs.areaZones[seite].push(CARD); const i = e._trackCard(CARD, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  t.faehigkeit = (seite, schule, n) => { for (let k = 0; k < n; k++) { gs.players[seite].abilityZones[0][k] = [schule]; e._trackCard(schule, seite, 'ability', 0, k); } };
  return t;
}
const lvl = (t, name, pi = 0) => t.e._applyCardLevelReductions(karte(name), karte(name).level, pi, 0);

test('Kartendaten: Area-Spell Magic Arts Lv2, Text, Kartenbild', () => {
  const c = karte(CARD);
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Area'); assert.equal(c.level, 2); assert.equal(c.spellSchool1, 'Magic Arts');
  assert.equal(c.effect, 'While this Area remains on the board, the levels of all Support Magic Spells are reduced by 1.');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Castle_of_the_Light_Brigade.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Castle_of_the_Light_Brigade');
  assert.equal(script.globalReduceCardLevel, true);
});

test('Support-Magic-Spells sind um 1 niedriger — für BEIDE Seiten; andere Spells und Attacks nicht', () => {
  const t = neu();
  assert.equal(lvl(t, 'Healing Melody'), 2);
  t.castle(0);
  assert.equal(lvl(t, 'Healing Melody', 0), 1, 'eigene Seite');
  assert.equal(lvl(t, 'Healing Melody', 1), 1, 'Gegenseite (Area gehört Spieler 0)');
  assert.equal(lvl(t, 'Energy Drain'), 1, 'Zweischul-Spell mit Support Magic zählt');
  assert.equal(lvl(t, 'Deepsea Treasure'), 1);
  const fremd = raw.find ? (raw.cards || raw).find(c => c.cardType === 'Spell' && c.level >= 2 && c.spellSchool1 !== 'Support Magic' && c.spellSchool2 !== 'Support Magic') : null;
  assert.equal(t.e._applyCardLevelReductions(fremd, fremd.level, 0, 0), fremd.level, 'Spell ohne Support Magic: unverändert');
  const attack = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level >= 1);
  assert.equal(t.e._applyCardLevelReductions(attack, attack.level, 0, 0), attack.level, 'Attacks: unverändert');
});

test('Stufe 0 bleibt 0 (nie negativ), kumulativ mit anderen Senkungen', () => {
  const t = neu();
  t.castle(0);
  assert.equal(t.e._applyCardLevelReductions(karte('Heal'), 0, 0, 0), 0, 'bereits Stufe 0');
  assert.equal(lvl(t, 'Heal'), 0, 'Lv1 − 1 = 0');
  // weitere Senkung auf der Seite (Divine-Gift-Muster) + Castle: Healing Melody Lv2 − 1 − 5 → 0
  t.gs.players[0]._magicLevelReductions = [{ cardName: 'Healing Melody', amount: 5 }];
  assert.equal(lvl(t, 'Healing Melody'), 0);
  t.gs.players[0]._magicLevelReductions = [{ cardName: 'Healing Melody', amount: 1 }];
  assert.equal(t.e._applyCardLevelReductions(karte('Meditation'), 2, 0, 0), 1, 'nur Castle');
  assert.equal(lvl(t, 'Healing Melody'), 0, 'Castle −1 und Rabatt −1 addieren sich: Lv2 → 0');
});

test('Zwei Castles (beide Seiten) senken zweimal', () => {
  const t = neu();
  t.castle(0); t.castle(1);
  assert.equal(lvl(t, 'Healing Melody', 0), 0);
});

test('Die Kopie auf der Hand senkt nichts, die liegende Area schon; weg ist weg', () => {
  const t = neu();
  const hand = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  assert.equal(script.reduceCardLevel(karte('Healing Melody'), t.e, 0, hand), 0);
  assert.equal(lvl(t, 'Healing Melody'), 2);
  const inst = t.castle(0);
  assert.equal(script.reduceCardLevel(karte('Healing Melody'), t.e, 0, inst), 1);
  t.gs.areaZones[0] = []; t.e._untrackCard(inst.id);
  assert.equal(lvl(t, 'Healing Melody'), 2, 'Area entfernt: Stufe wieder normal');
});

test('effectiveCardLevel (Kartenfilter „Spell Lv X oder niedriger") und Spielbarkeit nutzen die Senkung', () => {
  const t = neu();
  assert.equal(t.e.effectiveCardLevel(karte('Healing Melody'), 0, { heroIdx: 0 }), 2);
  t.castle(1);
  assert.equal(t.e.effectiveCardLevel(karte('Healing Melody'), 0, { heroIdx: 0 }), 1);
  // Held mit Support Magic 1 darf den Lv-2-Spell nur mit Castle wirken
  const t2 = neu();
  t2.faehigkeit(0, 'Support Magic', 1);
  assert.equal(t2.e.heroMeetsLevelReq(0, 0, karte('Healing Melody')), false, 'ohne Castle: Support Magic 1 reicht nicht für Lv2');
  t2.castle(1);
  assert.equal(t2.e.heroMeetsLevelReq(0, 0, karte('Healing Melody')), true, 'mit Castle: Lv1');
});

test('Saya: „Level lower than its Support Magic level" liest die WIRKSAME Stufe (Castle senkt Healing Melody Lv2 unter Saya Support Magic 2)', async () => {
  const stufe = async (mitCastle) => {
    const t = neu();
    t.faehigkeit(0, 'Support Magic', 2);
    if (mitCastle) t.castle(1);
    let gefragt = 0;
    const ctx = {
      _engine: t.e, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0, casterIdx: 0, heroIdx: 0, heroOwner: 0,
      spellName: 'Healing Melody', spellCardData: karte('Healing Melody'), attachedHero: t.gs.players[0].heroes[0],
      promptConfirmEffect: async () => { gefragt++; return false; },
    };
    await saya.hooks.afterSpellResolved(ctx);
    return gefragt;
  };
  assert.equal(await stufe(false), 0, 'ohne Castle: Lv2 ≥ Support Magic 2 — kein Angebot');
  assert.equal(await stufe(true), 1, 'mit Castle: Lv1 < 2 — Saya bietet den Zweitguss an');
});

test('Saya/Klaus lesen die Stufe über engine.gewirkteSpellStufe (Merkzettel des Servers, sonst effectiveCardLevel)', () => {
  const t = neu();
  assert.equal(t.e.gewirkteSpellStufe('Healing Melody', karte('Healing Melody'), 0, 0), 2);
  t.gs._gewirkteStufe = { cardName: 'Healing Melody', turn: t.gs.turn, level: 1 };
  assert.equal(t.e.gewirkteSpellStufe('Healing Melody', karte('Healing Melody'), 0, 0), 1, 'Merkzettel gewinnt');
  t.gs._gewirkteStufe.turn = 3;
  assert.equal(t.e.gewirkteSpellStufe('Healing Melody', karte('Healing Melody'), 0, 0), 2, 'alter Merkzettel wird ignoriert');
  assert.match(lies('cards/effects/klaus-the-cult-leader.js'), /gewirkteSpellStufe/);
  assert.match(lies('cards/effects/saya-the-plant-princess.js'), /gewirkteSpellStufe/);
});

test('Hintergrund: Registry-Eintrag und alle Bilddateien liegen vor', () => {
  const src = lies('public/app-areas.jsx');
  assert.match(src, /'Castle of the Light Brigade':\s*\{ tier: 'opaque'/);
  for (const f of src.match(/CLB \+ '([a-z0-9-]+\.png)'/g) || []) {
    const name = f.match(/'([^']+)'/)[1];
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'areas', 'castle-of-the-light-brigade', name)), name);
  }
});

test('„Überall": Spells in Deck, Ablage und im Flug sind ebenfalls um 1 niedriger (spellStufeUeberall / spellStufeImFlug), Nicht-Spells nicht', () => {
  const t = neu();
  const hm = karte('Healing Melody');
  assert.equal(t.e.spellStufeUeberall(hm, 0, 'deck'), 2);
  assert.equal(t.e.spellStufeUeberall(hm, 0, 'discard'), 2);
  assert.equal(t.e.spellStufeImFlug(hm, { name: 'Healing Melody', owner: 1 }, 0), 2);
  t.castle(1);
  assert.equal(t.e.spellStufeUeberall(hm, 0, 'deck'), 1, 'Deck');
  assert.equal(t.e.spellStufeUeberall(hm, 0, 'discard'), 1, 'Ablage');
  assert.equal(t.e.spellStufeUeberall(hm, 1, 'deleted'), 1, 'Löschstapel');
  assert.equal(t.e.spellStufeImFlug(hm, { name: 'Healing Melody', owner: 0 }, 1), 1, 'Spell im Flug (Reaktionsfenster)');
  const kreatur = (raw.cards || raw).find(c => c.cardType === 'Creature' && c.level >= 1);
  assert.equal(t.e.spellStufeUeberall(kreatur, 0, 'deck'), kreatur.level, 'Kreaturen: gedruckte Stufe');
  const ohneSupport = (raw.cards || raw).find(c => c.cardType === 'Spell' && c.level >= 1 && c.spellSchool1 !== 'Support Magic' && c.spellSchool2 !== 'Support Magic');
  assert.equal(t.e.spellStufeUeberall(ohneSupport, 0, 'deck'), ohneSupport.level, 'andere Schulen: unverändert');
});

test('Mana Absorbing Crystal (+1 nur in der Hand) zählt nicht auf Deck-/Ablage-/Flug-Lesungen', () => {
  const t = neu();
  t.gs.players[0].hand = ['Mana Absorbing Crystal'];
  t.e._trackCard('Mana Absorbing Crystal', 0, 'hand', -1, -1);
  const hm = karte('Healing Melody');
  assert.equal(t.e.effectiveCardLevel(hm, 0, {}), 3, 'ohne pileSide: Kristall zählt (Handlesung)');
  assert.equal(t.e.spellStufeUeberall(hm, 0, 'deck'), 2, 'Deck: kein Kristall');
  assert.equal(t.e.spellStufeImFlug(hm, { owner: 0 }, 1), 2, 'Flug: kein Kristall');
});

test('Kartenskripte lesen die Stufe eines Spells aus Deck/Flug über die wirksame Stufe (kein rohes cd.level)', () => {
  for (const [f, muster] of [
    ['ancient-guardian-statue', /spellStufeUeberall/], ['call-for-help', /spellStufeUeberall/], ['chaos-magic', /spellStufeUeberall/], ['time-distortion', /spellStufeUeberall/],
    ['time-tyrant', /spellStufeUeberall/], ['buttap', /spellStufeUeberall/], ['timeless-king-zi', /spellStufeUeberall/], ['cute-dog', /spellStufeUeberall/],
    ['glass-wall', /quellStufe/], ['_quell-stufe', /spellStufeImFlug/], ['test-flight', /spellStufeImFlug/], ['accidental-dodge', /spellStufeImFlug/], ['future-tech-escape-device', /spellStufeImFlug/],
    ['anti-magic-shield', /spellStufeImFlug/], ['tarleinn-the-traveler', /gewirkteSpellStufe/],
  ]) assert.match(lies(`cards/effects/${f}.js`), muster, f);
});

test('Wolflesia: der Filter „Stufe ≤ 3" nutzt die wirksame Stufe (Castle senkt einen Support-Spell Lv4 auf 3)', () => {
  const t = neu();
  const w = require('../cards/effects/wolflesia-the-canine-flower');
  const inst = { id: 'w1', name: 'Wolflesia, the Canine Flower', counters: { attachedHero: 'Rafflesia, the Poison Princess' } };
  let typ = null;
  const lv4 = (raw.cards || raw).find(c => c.cardType === 'Spell' && c.level === 4 && (c.spellSchool1 === 'Support Magic' || c.spellSchool2 === 'Support Magic') && c.spellSchool1 !== 'Decay Magic' && c.spellSchool2 !== 'Decay Magic');
  assert.ok(lv4, 'Testkarte (Support Lv4) vorhanden');
  assert.match(lies('cards/effects/wolflesia-the-canine-flower.js'), /aktuelleStufeFuerFilter\(cardData/);
  const eng = Object.assign(t.e, { registerAdditionalActionType: (id, cfg) => { typ = cfg; }, grantAdditionalAction() {} });
  w.hooks.onTurnStart({ _engine: eng, card: inst });
  assert.ok(typ, 'Filter registriert');
  assert.equal(typ.filter(lv4, { engine: t.e, playerIdx: 0, heroIdx: 0 }), false, 'ohne Castle: Lv4 zu hoch');
  t.castle(0);
  assert.equal(typ.filter(lv4, { engine: t.e, playerIdx: 0, heroIdx: 0 }), true, 'mit Castle: wirksam Lv3');
  assert.equal(typ.filter(lv4), false, 'ohne Kontext: gedruckte Stufe');
});

test('Celia/Shamanic Curse: der +1-Zuschlag liegt NACH der Castle-Senkung und hebt sie auf', () => {
  const t = neu();
  t.castle(0);
  const hm = karte('Healing Melody');
  assert.equal(t.e.effectiveCardLevel(hm, 0, { heroIdx: 0 }), 1);
  t.e._levelZuschlaege = [{ pi: 0, heroIdx: 0, amount: 1, filter: (cd) => cd?.name === 'Healing Melody' }];
  assert.equal(t.e.effectiveCardLevel(hm, 0, { heroIdx: 0 }), 2, '1 (Castle) + 1 (Zuschlag) = gedruckte Stufe 2');
  t.e._levelZuschlaege = [];
});

test('spellStufeImFlug: der Merkzettel (Stufe zum Zeitpunkt der Aktivierung, inkl. Ethan/Kristall) gewinnt; fremder Wirker oder alter Zug nicht', () => {
  const t = neu();
  const hm = karte('Healing Melody');
  t.gs._gewirkteStufe = { cardName: 'Healing Melody', turn: t.gs.turn, pi: 0, level: 1 };
  assert.equal(t.e.spellStufeImFlug(hm, { owner: 0 }, 1), 1, 'Merkzettel (z. B. Ethan −1)');
  t.gs._gewirkteStufe.level = 3;
  assert.equal(t.e.spellStufeImFlug(hm, { owner: 0 }, 1), 3, 'Merkzettel (z. B. Kristall +1)');
  assert.equal(t.e.spellStufeImFlug(hm, { owner: 1 }, 0), 2, 'anderer Wirker: Merkzettel gilt nicht');
  t.gs._gewirkteStufe.turn = t.gs.turn + 5;
  assert.equal(t.e.spellStufeImFlug(hm, { owner: 0 }, 1), 2, 'alter Merkzettel wird ignoriert');
});
