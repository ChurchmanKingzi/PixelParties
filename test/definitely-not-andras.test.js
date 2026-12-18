'use strict';
// Definitely not Andras, the Human Weapon: Aufstieg (Andras + Wanted Poster, alle anderen Helden besiegt), Attacks treffen alle gegnerischen Ziele, nie mehr als 100 Schaden, Treffer-Effekte je Ziel, Kugelhagel.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/definitely-not-andras-the-human-weapon');
const AR = require('../cards/effects/_arrows-shared');

const CARD = 'Definitely not Andras, the Human Weapon';
const BASIS = 'Andras, the Human Weapon';
const ALLE = require('../data/cards.json');
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ held = CARD, poster = true, andere = [0, 0] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: [
      { name: held, hp: 400, maxHp: 400, atk: 500, baseAtk: 500, statuses: {} },
      { name: 'I1', hp: andere[0], maxHp: 400, atk: 40, statuses: {} },
      { name: 'I2', hp: andere[1], maxHp: 400, atk: 40, statuses: {} },
    ], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: [0, 1, 2].map(i => ({ name: `G${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} })), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  if (poster) gs.players[0].supportZones[0][0] = ['Wanted Poster'];
  gs.players[1].supportZones[0][0] = ['Archer']; gs.players[1].supportZones[1][1] = ['Cavalry'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.isCpuPlayer = () => true; e.showTriggeredEffect = async () => {};
  const heroInst = e._trackCard(held, 0, 'hero', 0, -1);
  if (poster) e._trackCard('Wanted Poster', 0, 'support', 0, 0);
  const archer = e._trackCard('Archer', 1, 'support', 0, 0), cav = e._trackCard('Cavalry', 1, 'support', 1, 1);
  const erster = { id: 'hero-1-0' };
  e._getCpuTargetResponse = async (liste) => [(liste.find(t => t.id === erster.id) || liste[0]).id];
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push(p); return true; };
  return { e, gs, events, heroInst, archer, cav, erster, fragen, hero: gs.players[0].heroes[0], gegner: gs.players[1] };
}

/** Eine Attack („Attack") spielen: Hauptwurf, danach der Heldenhaken (wie `afterSpellResolved` des Servers). */
async function spieleAttack(t, name = 'Attack') {
  const gs = t.gs, e = t.e;
  gs._spellDamageLog = [];
  const inst = e._trackCard(name, 0, 'hand', 0, -1);
  await e.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: name, zone: 'hand', heroIdx: 0, _skipReactionCheck: true });
  e._untrackCard(inst.id);
  const unique = []; const seen = new Set();
  for (const x of (gs._spellDamageLog || [])) if (!seen.has(x.id)) { seen.add(x.id); unique.push(x); }
  const card = ALLE.find(c => c.name === name);
  await e.runHooks('afterSpellResolved', { heroOwner: 0, spellName: name, spellCardData: card, heroIdx: 0, casterIdx: 0, damageTargets: unique, fremdTreffer: 0, isSecondCast: false, _skipReactionCheck: true });
  delete gs._spellDamageLog;
  return unique;
}

test('Kartendaten: Text (100), Fullart, Art, Skript', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.match(k.effect, /they can never deal more than 100 damage\.$/);
  assert.equal(k.cardType, 'Ascended Hero'); assert.equal(k.startingAbility1, 'Toughness 3');
  assert.equal(require('../data/card-render.json').cards[CARD].f, 'fullartHero');
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Definitely_not_Andras_the_Human_Weapon');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Definitely_not_Andras_the_Human_Weapon.png')));
  assert.match(require('../data/i18n/de-cards.json')[CARD].effect, /100 Schaden verursachen\.$/);
  assert.equal(S.attackSchadenDeckel, 100); assert.equal(S.kugelhagel, true);
});

test('Aufstieg: Andras + Wanted Poster + alle anderen Helden besiegt; sonst nicht', () => {
  const ok = neu({ held: BASIS });
  assert.equal(S.ascensionCondition(ok.gs, 0, 0, ok.e, 0), true);
  const ohne = neu({ held: BASIS, poster: false }); assert.equal(S.ascensionCondition(ohne.gs, 0, 0, ohne.e, 0), false, 'ohne Wanted Poster');
  const lebt = neu({ held: BASIS, andere: [0, 50] });
  assert.equal(S.ascensionCondition(lebt.gs, 0, 0, lebt.e, 0), false, 'ein anderer Held lebt');
  const falsch = neu({ held: 'Alex, Trainer of Heroes' }); assert.equal(S.ascensionCondition(falsch.gs, 0, 0, falsch.e, 0), false, 'falsche Basis');
  const e = ok.e;
  assert.ok(e.getAscendedFormsFor(BASIS).includes(CARD));
  assert.equal(e.isAscensionConditionUnskippable(CARD), true, 'kann nicht ignoriert/ersetzt werden');
});

test('Deckel: Angriffsschaden dieses Helden ist nie über 100 — Held und Kreatur', async () => {
  const t = neu();
  const src = { name: 'Attack', owner: 0, heroIdx: 0, controller: 0 };
  const h = t.gegner.heroes[0];
  await t.e.actionDealDamage(src, h, 500, 'attack');
  assert.equal(h.hp, 300, 'nur 100');
  await t.e.actionDealCreatureDamage(src, t.cav, 500, 'attack', { sourceOwner: 0, canBeNegated: true });
  assert.equal(t.cav.counters._damageTakenAmount, 100, 'Kreatur: höchstens 100');
  const h2 = t.gegner.heroes[1];
  await t.e.actionDealDamage({ name: 'Zauber', owner: 0, heroIdx: 0, controller: 0 }, h2, 500, 'destruction_spell');
  assert.equal(h2.hp, 0, 'Spells sind kein Angriff: kein Deckel');
});

test('Hit all: die Attack trifft ALLE gegnerischen Helden und Kreaturen, je höchstens 100', async () => {
  const t = neu();
  const hp0 = [0, 1, 2].map(i => t.gegner.heroes[i].hp);
  await spieleAttack(t);
  for (let i = 0; i < 3; i++) assert.equal(t.gegner.heroes[i].hp, hp0[i] - 100, `Held ${i}: 100 Schaden`);
  assert.ok(t.archer.counters._damageTakenAmount > 0 && t.archer.counters._damageTakenAmount <= 100, 'Archer getroffen, höchstens 100');
  assert.equal(t.cav.counters._damageTakenAmount, 100, 'Cavalry getroffen, genau 100');
});

test('Kein Hit-all, wenn die Attack nichts getroffen hat', async () => {
  const t = neu();
  const hpVor = t.gegner.heroes.map(h => h.hp);
  const ctx = t.e._createContext(t.heroInst, { spellName: 'Attack', spellCardData: ALLE.find(c => c.name === 'Attack'), heroIdx: 0, casterIdx: 0, heroOwner: 0, damageTargets: [], isSecondCast: false });
  await S.hooks.afterSpellResolved(ctx);
  assert.deepEqual(t.gegner.heroes.map(h => h.hp), hpVor);
});

test('Treffer-Effekt „genau 1 Ziel" läuft je Ziel: Blade of the Frostbringer friert JEDES getroffene Ziel ein', async () => {
  const t = neu();
  t.gs.players[0].supportZones[0][1] = ['Blade of the Frostbringer'];
  t.e._trackCard('Blade of the Frostbringer', 0, 'support', 0, 1);
  await spieleAttack(t);
  const gefroren = t.gegner.heroes.filter(h => h.statuses?.frozen).length;
  assert.equal(gefroren, 3, 'alle drei Helden eingefroren');
  assert.ok(t.archer.counters.frozen || t.archer.zone !== 'support', 'Kreatur ebenfalls');
});

test('Anzeige: der Kugelhagel läuft GENAU EINMAL je Attack (erster Treffer) über alle 5 Ziele, Folgetreffer ohne Bild und Wartezeit', async () => {
  const t = neu();
  t.e.room = { players: [], spectators: [] };
  const waits = []; t.e._delay = async (ms) => { waits.push(ms); };
  await spieleAttack(t);
  const stürme = t.events.filter(([n]) => n === 'play_bullet_storm');
  assert.equal(stürme.length, 1, 'ein Hagel');
  assert.equal(stürme[0][1].targets.length, 5, '3 Helden + 2 Kreaturen');
  assert.equal(stürme[0][1].srcOwner, 0); assert.equal(stürme[0][1].srcHeroIdx, 0);
  assert.equal(waits.filter(ms => ms === AR.KUGELHAGEL_MS).length, 1, 'die Wartezeit nur einmal');
  // Eine zweite Attack bekommt ihren eigenen Hagel
  await spieleAttack(t);
  assert.equal(t.events.filter(([n]) => n === 'play_bullet_storm').length, 2);
});

test('Anzeige: ein normaler Held bekommt nie einen Kugelhagel', async () => {
  const n = neu({ held: 'Alex, Trainer of Heroes' });
  n.e.room = { players: [], spectators: [] };
  await spieleAttack(n);
  assert.equal(n.events.filter(([x]) => x === 'play_bullet_storm').length, 0, 'ein normaler Held: kein Hagel');
});

test('Client: Handler und Klang für `play_bullet_storm`', () => {
  const b = lies('public/app-board.jsx');
  assert.ok(/socket\.on\('play_bullet_storm', onBulletStorm\)/.test(b));
  assert.ok(/socket\.off\('play_bullet_storm', onBulletStorm\)/.test(b));
  assert.ok(/art: 'kugelschwarz'/.test(b), 'schwarze Gewehrkugeln');
});

test('Keine Zielwahl für seine Attacks (Einzelwahl und Whirlwind Strike); ein normaler Held bekommt sie weiter', async () => {
  const t = neu();
  let gefragt = 0;
  t.e._getCpuTargetResponse = async (liste) => { gefragt++; return [liste[0].id]; };
  await spieleAttack(t);
  assert.equal(gefragt, 0, 'Attack: kein Zielwähler');
  const hp = t.gegner.heroes.map(h => h.hp);
  await spieleAttack(t, 'Whirlwind Strike');
  assert.equal(gefragt, 0, 'Whirlwind Strike: kein Zielwähler');
  for (let i = 0; i < 3; i++) assert.ok(t.gegner.heroes[i].hp < hp[i], `Held ${i} von Whirlwind getroffen`);
  assert.ok(t.cav.counters._damageTakenAmount >= 100 && t.archer.counters._damageTakenAmount > 0, 'Kreaturen getroffen');
  // Gegenprobe: ohne den Vertrag wird gefragt
  const n = neu({ held: 'Alex, Trainer of Heroes' });
  let gefragtN = 0;
  n.e._getCpuTargetResponse = async (liste) => { gefragtN++; return [liste[0].id]; };
  n.gs._spellDamageLog = [];
  const inst = n.e._trackCard('Attack', 0, 'hand', 0, -1);
  await n.e.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: 'Attack', zone: 'hand', heroIdx: 0, _skipReactionCheck: true });
  assert.ok(gefragtN > 0, 'ein normaler Held wählt sein Ziel');
});

test('Reverse Prism & Co.: das Nach-Ziel-Fenster bekommt einmal die VOLLE Zielliste (nicht nur das automatisch gewählte Ziel)', async () => {
  const t = neu();
  const gesehen = [];
  const orig = t.e._checkPostTargetHandReactions.bind(t.e);
  t.e._checkPostTargetHandReactions = async (ziele, quelle, opts) => { gesehen.push(ziele.length); return orig(ziele, quelle, opts); };
  await spieleAttack(t);
  assert.ok(gesehen.some(n => n >= 5), `volle Liste (3 Helden + 2 Kreaturen) im Fenster: ${gesehen}`);
  assert.equal(gesehen.filter(n => n >= 5).length, 1, 'genau einmal');
});

test('Quick Attack (side: any): auch hier kein Zielwähler, getroffen wird nur, was der Gegner kontrolliert', async () => {
  const t = neu();
  let gefragt = 0;
  t.e._getCpuTargetResponse = async (liste) => { gefragt++; return [liste[0].id]; };
  t.gs.players[0].supportZones[1][0] = ['Archer'];
  const eigener = t.e._trackCard('Archer', 0, 'support', 1, 0);          // eine EIGENE Kreatur: `side: 'any'` bietet sie an
  const eigeneHp = t.gs.players[0].heroes.map(h => h.hp);
  await spieleAttack(t, 'Quick Attack');
  assert.equal(eigener.counters._damageTakenAmount, undefined, 'eigene Kreatur unberührt');
  assert.equal(gefragt, 0, 'kein Zielwähler');
  for (let i = 0; i < 3; i++) assert.ok(t.gegner.heroes[i].hp < 400, `gegnerischer Held ${i} getroffen`);
  assert.deepEqual(t.gs.players[0].heroes.map(h => h.hp), eigeneHp, 'eigene Helden unberührt');
});

test('Kugelhagel und Folgetreffer: nur Ziele MIT Trefferpunkten — keine Equips, Anhängsel oder Abilities in Support Zonen', () => {
  const t = neu();
  t.gs.players[1].supportZones[2][0] = ['Blade of the Frostbringer'];
  t.e._trackCard('Blade of the Frostbringer', 1, 'support', 2, 0);
  t.gs.players[1].supportZones[2][1] = ['Toughness'];
  t.e._trackCard('Toughness', 1, 'support', 2, 1);
  const ziele = AR.kugelhagelZiele(t.e, 0);
  assert.equal(ziele.length, 5, '3 Helden + 2 Kreaturen, die beiden Karten sind keine Ziele');
  assert.ok(ziele.every(z => z.kind === 'hero' || z.zoneSlot === 0 || z.zoneSlot === 1));
  assert.ok(!ziele.some(z => z.heroIdx === 2 && z.kind === 'creature'), 'nichts unter Held 2');
});

test('Attacks, die eigene ODER gegnerische Ziele treffen können (Midnight Assault): defaulten auf die Gegner, keine Wahl', async () => {
  const t = neu();
  t.gs.players[0].supportZones[1][0] = ['Archer'];
  const eigener = t.e._trackCard('Archer', 0, 'support', 1, 0);
  let gefragt = 0;
  t.e._getCpuTargetResponse = async (liste) => { gefragt++; return [liste[0].id]; };
  await spieleAttack(t, 'Midnight Assault');
  assert.equal(gefragt, 0, 'keine Zielwahl');
  assert.ok(t.archer.zone !== 'support' || (t.archer.counters.currentHp ?? 1) <= 0, 'gegnerische Kreatur besiegt');
  assert.ok(t.cav.zone !== 'support' || (t.cav.counters.currentHp ?? 1) <= 0, 'ALLE gegnerischen Kreaturen besiegt, nicht nur die erste (Attack ohne Schadensprotokoll)');
  assert.ok(eigener.zone === 'support' && !((eigener.counters.currentHp ?? 1) <= 0), 'eigene Kreatur unberührt');
});

test('Folgetreffer fragen nie: eine Wahl im Rumpf nimmt das feste Ziel oder wählt nichts', async () => {
  const t = neu();
  t.gs._zielAutomatik = true; t.gs._zweitzielId = 'hero-1-1';
  const liste = [{ id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }, { id: 'hero-1-1', type: 'hero', owner: 1, heroIdx: 1 }];
  assert.deepEqual(await t.e.promptEffectTarget(0, liste, { title: 'X' }), ['hero-1-1']);
  assert.deepEqual(await t.e.promptEffectTarget(0, [liste[0]], { title: 'X' }), [], 'das feste Ziel wird nicht angeboten: nichts gewählt');
});

// ── Interference: Andras' Attacks treffen ALLE Ziele — jeder Treffer (auch der Hauptwurf) ist „eine Quelle, die andere Ziele zusätzlich trifft" ──
for (const [stufe, erwartet] of [[1, [75, 100, 100]], [2, [0, 100, 100]], [3, [0, 0, 0]]]) {
  test(`Interference ${stufe} schützt gegen Andras' Hit-all (Hauptwurf UND Folgetreffer)`, async () => {
    const t = neu();
    t.hero.atk = 150; t.hero.baseAtk = 150;
    t.gegner.abilityZones[0] = [Array(stufe).fill('Interference'), [], []];
    const hp0 = t.gegner.heroes.map(h => h.hp);
    await spieleAttack(t);
    assert.deepEqual(t.gegner.heroes.map((h, i) => hp0[i] - h.hp), erwartet, `Stufe ${stufe}`);
    assert.equal(t.gs._alleMehrziel, undefined, 'das Mehrziel-Merkmal endet mit dem Schlag');
  });
}

test('Interference: Andras mit nur EINEM gegnerischen Ziel trifft keinen „Mehrziel-Schlag" — voller Schaden', async () => {
  const t = neu();
  t.hero.atk = 150; t.hero.baseAtk = 150;
  t.gegner.heroes[1].hp = 0; t.gegner.heroes[2].hp = 0;                         // nur G0 lebt …
  t.gs.players[1].supportZones = [[[], [], []], [[], [], []], [[], [], []]];    // … und keine Kreaturen
  for (const c of t.e.cardInstances.filter(c => c.owner === 1 && c.zone === 'support')) t.e._untrackCard(c.id);
  t.gegner.abilityZones[0] = [['Interference', 'Interference'], [], []];
  const vor = t.gegner.heroes[0].hp;
  await spieleAttack(t);
  assert.equal(vor - t.gegner.heroes[0].hp, 100, 'einziges Ziel: kein „andere Ziele zusätzlich" — Schaden kommt durch (Deckel 100)');
});
