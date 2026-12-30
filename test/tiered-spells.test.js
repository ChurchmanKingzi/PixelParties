'use strict';
// Tiered Spells (PP MBS1): neun Spells in drei Reihen; Boni gelten für beide Spieler, stapeln und stehen grün im Kartentext.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const T = require('../cards/effects/_tier-shared');
const Text = require('../public/tier-text.js');

const root = path.join(__dirname, '..');
const ALLE = require('../data/cards.json');
const DE = require('../data/i18n/de-cards.json');
const karte = (n) => ALLE.find(c => c.name === n);

const [SPARK, FLARE, INFERNO, MEND, TOUCH, REVIV, VIRUS, SICK, PLAGUE] = ['Tier 1 - Spark', 'Tier 2 - Flare', 'Tier 3 - Inferno', 'Tier 1 - Mend', 'Tier 2 - Healing Touch', 'Tier 3 - Revivification', 'Tier 1 - Virus', 'Tier 2 - Sickness', 'Tier 3 - Plague'];
const NAMEN = [SPARK, FLARE, INFERNO, MEND, TOUCH, REVIV, VIRUS, SICK, PLAGUE];

function neu({ antwort, ziel } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} });
  const spieler = (name, a) => ({ username: name, socketId: name, hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
    heroes: [held(a + '0'), held(a + '1'), { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [spieler('Ich', 'H'), spieler('Gegner', 'G')] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push([pi, p]); return antwort ? antwort(p, pi) : (p.type === 'confirm' ? { confirmed: true } : null); };
  e.promptEffectTarget = async (pi, targets, cfg) => { const w = ziel ? ziel(targets, cfg, pi) : null; return w || []; };
  for (const pi of [0, 1]) for (const hi of [0, 1]) e._trackCard(gs.players[pi].heroes[hi].name, pi, 'hero', hi, -1);
  const leg = (pi, hi, si, name) => {
    gs.players[pi].supportZones[hi][si] = [name];
    const inst = e._trackCard(name, pi, 'support', hi, si);
    inst.counters.currentHp = karte(name)?.hp ?? 100; inst.counters.maxHp = inst.counters.currentHp;
    return inst;
  };
  /** Den Spell von Held 0 von Spieler `pi` auflösen (ohne Kette). */
  const wirke = async (name, pi = 0) => {
    const inst = e._trackCard(name, pi, 'hand', 0);
    const ctx = e._createContext(inst, {});
    await loadCardEffect(name).hooks.onPlay(ctx);
  };
  return { e, gs, events, fragen, ich: gs.players[0], gegner: gs.players[1], leg, wirke };
}

const hpVon = (t, pi) => t.gs.players[pi].heroes.map(h => h.hp);
const bonus = (t, k) => T.bonus(t.gs, k);

test('Kartendaten: neun Spells, Stufe = Tier, Schulen, de, Academy, Platzhalterbild', () => {
  const idx = require('../data/card-art/index.json');
  const schulen = { 0: ['Destruction Magic', 'Magic Arts'], 1: ['Magic Arts', 'Support Magic'], 2: ['Decay Magic', 'Magic Arts'] };
  NAMEN.forEach((n, i) => {
    const k = karte(n);
    assert.ok(k, n);
    assert.equal(k.level, T.tierVon(n), n);
    assert.deepEqual([k.cardType, k.subtype, k.setID, k.archetype, k.skilltestLegal], ['Spell', 'Normal', 'PP MBS1', 'Tiered Spells', false], n);
    assert.deepEqual([k.spellSchool1, k.spellSchool2], schulen[Math.floor(i / 3)], n);
    assert.ok(loadCardEffect(n)?.nurEigeneZusatzaktion, n + ' lädt');
    assert.ok(DE[n]?.name && DE[n]?.effect && DE._gender[n], n);
    assert.equal(idx[n].platzhalter, true, n);
    assert.ok(fs.existsSync(path.join(root, 'data/card-art/native', idx[n].id + '.png')), n);
    assert.ok(require('../public/cardgen/art.json').a[n], n + ': im Kartenblatt');
    for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) assert.ok(JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).some(c => c.n === n), f + ' ' + n);
  });
});

test('Grün im Kartentext: jede Verstärkung greift in Englisch und Deutsch und nennt die richtige Summe', () => {
  const erwartet = { [FLARE]: '(140', [INFERNO]: '{+250+}', [TOUCH]: '160', [REVIV]: '{+230+}', [SICK]: '{+3 ', [PLAGUE]: '2 ' };
  for (const [n, wert] of Object.entries(erwartet)) {
    assert.equal(Text.tierText(n, karte(n).effect, 0, false), karte(n).effect, n + ': ohne Bonus unverändert');
    for (const [text, de] of [[karte(n).effect, false], [DE[n].effect, true]]) {
      const t = Text.tierText(n, text, 2, de);
      assert.notEqual(t, text, `${n} ${de ? 'de' : 'en'}: Ersetzung greift`);
      assert.ok(t.includes('{+') && t.includes(wert), `${n}: ${t}`);
    }
  }
  Text.setzeBoni({ flare: 1 });
  assert.equal(Text.dateiZahl('Tier 2 Flare'), 1);
  assert.equal(Text.dateiZahl('Tier 1 Spark'), 0);
  Text.setzeBoni(null);
});

test('Zusätzliche Action nur durch den eigenen Effekt: Tier 1 als erster Tier-Spell, Tier 3 nach Tier 1 und 2, nie durch Gewährungen', () => {
  const t = neu();
  const frei = (n, pi = 0) => t.e.cardHasInherentAction(pi, 0, karte(n));
  assert.equal(frei(SPARK), true);
  assert.equal(frei(FLARE), false, 'Tier 2 nie');
  assert.equal(frei(INFERNO), false, 'ohne Tier 1 und 2 keine zusätzliche Action');
  T.merke(t.e, 0, SPARK); t.ich.spellsPlayedThisTurn = 1;
  assert.equal(frei(MEND), false, 'nicht mehr der erste Tier-Spell');
  assert.equal(frei(SPARK, 1), true, 'der Gegner zählt für sich');
  t.gs.turn = 7; T.merke(t.e, 0, TOUCH); t.gs.turn = 9; t.ich.spellsPlayedThisTurn = 0;
  for (const n of [INFERNO, REVIV, PLAGUE]) assert.equal(frei(n), true, n);
  t.ich.spellsPlayedThisTurn = 1;   // ein anderer Spell davor zählt nicht
  assert.equal(frei(INFERNO), true);
  T.merke(t.e, 0, VIRUS);
  assert.equal(frei(INFERNO), false, 'schon ein Tier-Spell in diesem Zug');
  t.ich.heroes[0].statuses = {}; t.ich._silenceBonusSpell = t.gs.turn; t.ich._spellLockTurn = t.gs.turn;
  assert.equal(t.e.zusatzaktionVonAussen(0, 0, karte(SPARK)), false);
  for (const n of NAMEN) assert.equal(t.e.findAdditionalActionForCard(0, n, 0), null, n);
});

test('Spark: 50 Schaden, Bonus für alle Flare-Kopien; gezählt wird auch ein negierter Spell', async () => {
  const t = neu({ ziel: (z) => [z.find(x => x.owner === 1 && x.type === 'hero').id] });
  await t.wirke(SPARK);
  assert.equal(hpVon(t, 1)[0], 350);
  assert.equal(bonus(t, 'flare'), 1);
  await t.e.zaehleAlsArt('spell', { pi: 0, heroIdx: 0, name: SPARK, karte: true });
  assert.equal(T.benutzt(t.gs, 0)[1], 1);
});

test('Flare: nur mit 4 Zielen; +30 je Spark nur gegen Gegnerziele; danach kein Schaden mehr', async () => {
  const t = neu({ ziel: (z) => z.filter(x => !x.ineligible).slice(0, 4).map(x => x.id) });
  const s = loadCardEffect(FLARE);
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), true, '4 Heroes');
  t.gegner.heroes[1].hp = 0;
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), false, 'nur 3 Ziele');
  t.gegner.heroes[1].hp = 400;
  t.gs.tierBoni = { flare: 2 };
  await t.wirke(FLARE);
  assert.deepEqual(hpVon(t, 0).slice(0, 2), [320, 320], 'eigene: 80');
  assert.deepEqual(hpVon(t, 1).slice(0, 2), [260, 260], 'Gegner: 80 + 2×30');
  assert.equal(bonus(t, 'inferno'), 1);
  assert.equal(t.ich._keinSchaden, true);
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), false);
  const vorher = t.ich.heroes[0].hp + t.gegner.heroes[0].hp;
  await t.e.actionDealDamage({ name: 'Fireball', owner: 0, heroIdx: 0 }, t.gegner.heroes[0], 100, 'destruction_spell');
  await t.e.actionDealDamage({ name: 'Fireball', owner: 0, heroIdx: 0 }, t.ich.heroes[0], 100, 'destruction_spell');
  assert.equal(t.ich.heroes[0].hp + t.gegner.heroes[0].hp, vorher, 'weder eigene noch gegnerische Ziele');
});

test('Inferno: immer spielbar; Schaden verteilt in Zehnern, +50 je Flare', async () => {
  let alloc = null;
  const t = neu({ antwort: (p) => (p.type === 'damageSplit' ? { alloc: alloc(p) } : null) });
  const s = loadCardEffect(INFERNO);
  assert.equal(s.spellPlayCondition(t.gs, 0), true, 'auch ohne Tier 1 und 2');
  t.gs.tierBoni = { inferno: 1 };
  alloc = (p) => { assert.equal(p.total, 200); return { [p.targets[0].id]: 95, [p.targets[1].id]: 105 }; };
  await t.wirke(INFERNO);
  assert.equal(t.gs._spellCancelled, true, 'keine Zehner → nichts');
  delete t.gs._spellCancelled;
  alloc = (p) => Object.fromEntries(p.targets.filter(x => x.seite === 'opp').map((x, i) => [x.id, i ? 40 : 160]));
  await t.wirke(INFERNO);
  assert.deepEqual(hpVon(t, 1).slice(0, 2), [240, 360]);
  assert.deepEqual(hpVon(t, 0).slice(0, 2), [400, 400]);
});

test('Mend und Healing Touch: Statusentfernung beider Seiten, je Mend 80 Heilung pro gereinigtem Held', async () => {
  const t = neu({
    antwort: (p) => (p.type === 'statusSelect' ? { selectedStatuses: p.statuses.map(x => x.key) } : null),
    ziel: (z) => [z[0].id],
  });
  for (const pi of [0, 1]) { t.gs.players[pi].heroes[0].hp = 100; t.gs.players[pi].heroes[0].statuses = { burned: true }; }
  await t.wirke(MEND);
  await t.wirke(MEND);
  assert.equal(bonus(t, 'touch'), 2);
  t.ich.heroes[0].hp = 100; t.gegner.heroes[0].hp = 100;
  await t.wirke(TOUCH);
  assert.ok(!t.ich.heroes[0].statuses.burned && !t.gegner.heroes[0].statuses.burned);
  assert.equal(t.ich.heroes[0].hp, 260, '2 × 80');
  assert.equal(t.gegner.heroes[0].hp, 260);
  assert.equal(bonus(t, 'reviv'), 1);
});

test('Revivification: der Gegner wählt, 150 + 40 je Touch; beim nächsten Besiegen samt Abilities gelöscht', async () => {
  let gesperrt = null;
  const t = neu({ ziel: (z, cfg, pi) => {
    assert.equal(pi, 1, 'der Gegner wählt');
    // so, wie der Server die offene Frage sieht: `cancel_potion` fragt `_abbruchGesperrt`
    t.gs.potionTargeting = { ownerIdx: pi, config: cfg };
    gesperrt = t.e._abbruchGesperrt(pi) && cfg.minRequired === 1;
    t.gs.potionTargeting = null;
    return [z[1].id];
  } });
  for (const hi of [0, 1]) { t.ich.heroes[hi].hp = 0; t.ich.heroes[hi]._koProcessed = true; }
  t.ich.heroes.push();
  t.ich.heroes[2] = { name: 'H2', hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} };
  t.e._trackCard('H2', 0, 'hero', 2, -1);
  t.ich.abilityZones[1] = [['Fighting'], [], []];
  t.e._trackCard('Fighting', 0, 'ability', 1, 0);
  t.gs.tierBoni = { reviv: 1 };
  const s = loadCardEffect(REVIV);
  T.merke(t.e, 0, SPARK); T.merke(t.e, 0, FLARE);
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), true);
  const inst = t.e._trackCard(REVIV, 0, 'hand', 2);
  await s.hooks.onPlay(t.e._createContext(inst, {}));
  const h = t.ich.heroes[1];
  assert.equal(gesperrt, true, 'Pflichtwahl: kein Abbruch');
  assert.equal(t.e._zwangGilt(1), false, 'der Zwang endet mit der Wahl');
  assert.deepEqual([h.hp, h.maxHp, h._tierDoomed], [190, 190, true]);
  await t.e.actionDealDamage({ name: 'Fireball', owner: 1 }, h, 999, 'destruction_spell');
  assert.equal(t.ich.heroes[1].name, null, 'gelöscht');
  assert.ok(t.ich.deletedPile.includes('H1') && t.ich.deletedPile.includes('Fighting'), JSON.stringify(t.ich.deletedPile));
});

test('Virus und Sickness: 1 + je Virus 1 abwerfen (Rest vom Deck), nachziehen nur Handkarten', async () => {
  const t = neu({
    antwort: (p) => (p.type === 'confirm' ? { confirmed: true } : null),
    ziel: (z) => [z.find(x => x.owner === 1).id],
  });
  await t.wirke(VIRUS);
  await t.wirke(VIRUS);
  assert.equal(t.gegner.heroes[0].statuses.poisoned.stacks, 2);
  assert.equal(bonus(t, 'sickness'), 2);
  t.gegner.hand.push('Fireball'); t.e._trackCard('Fireball', 1, 'hand');
  t.gegner.mainDeck.push('Heal', 'Heal', 'Heal', 'Heal');
  t.e.actionPromptForceDiscard = async (pi, n) => { for (let i = 0; i < n; i++) t.gegner.discardPile.push(t.gegner.hand.pop()); };
  await t.wirke(SICK);
  assert.equal(t.gegner.discardPile.filter(n => n === 'Fireball').length, 1, 'aus der Hand');
  assert.equal(t.gegner.discardPile.filter(n => n === 'Heal').length, 2, 'Rest vom Deck');
  assert.equal(t.gegner.hand.length, 1, 'nachziehen nur für die Handkarte');
  assert.equal(bonus(t, 'plague'), 1);
});

test('Plague: ohne Status nicht spielbar; mit Bonus erst Gift auf jedes Ziel, dann Startphasen-Schaden', async () => {
  const t = neu();
  const s = loadCardEffect(PLAGUE);
  T.merke(t.e, 0, VIRUS); T.merke(t.e, 0, SICK);
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), false);
  t.gs.tierBoni = { plague: 2 };
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), true);
  t.leg(1, 0, 0, 'Mut-Ant Caregiver');
  await t.wirke(PLAGUE);
  assert.equal(t.gegner.heroes[0].statuses.poisoned.stacks, 2);
  assert.deepEqual(hpVon(t, 1).slice(0, 2), [340, 340], '2 Stapel × 30');
  assert.deepEqual(hpVon(t, 0).slice(0, 2), [400, 400], 'eigene nicht');
});
