'use strict';
// Heirloom Flowers (PP MBS1): Heirloom Flower Rose + Peony — Kartendaten (en/de/Academy/Art), Bloom-Counter, Reihenfolge Auslöser → Counter → (4+: Abschluss, Abbruch) → skalierender Effekt,
// Rose: Counter je Zug und Held höchstens einmal, Dornen 40 × Counter an den Angreifer (Hero/Creature), Vollheilung beider Spieler bei 4+, Heil-Wahl der CPU über den Heil-Kanal;
// Peony: Counter höchstens 2× je Zug, Rundeneinkommen zählt nicht, Abwurf bis 4 Handkarten (Zugspieler zuerst) + 4 Gold je Karte, Ziehen höchstens 2× je Zug;
// Client: Plakette `bloomCounter`, Animationen `heirloom_*` (app-fx-131, Build, Klang).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const ROSE = 'Heirloom Flower Rose', PEONY = 'Heirloom Flower Peony';
const ALLE = require('../data/cards.json');
const root = path.join(__dirname, '..');
const lies = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function neu(opts = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp = 400) => ({ name: n, hp, maxHp: 400, atk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: opts.hand0 || [], mainDeck: Array.from({ length: 12 }, () => 'Deck0'), potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('H0'), held('H1'), { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: opts.hand1 || [], mainDeck: Array.from({ length: 12 }, () => 'Deck1'), potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  e._trackCard('H0', 0, 'hero', 0, -1); e._trackCard('H1', 0, 'hero', 1, -1); e._trackCard('G0', 1, 'hero', 0, -1);
  return { e, gs, events, ich: gs.players[0], gegner: gs.players[1] };
}

/** Rose/Peony als Ausrüstung in die Support Zone von Held `hi` des Spielers `pi` legen. */
function rueste(t, name, pi = 0, hi = 0, slot = 0) {
  t.gs.players[pi].supportZones[hi][slot] = [name];
  return t.e._trackCard(name, pi, 'support', hi, slot);
}
const zauber = { name: 'Fireball', cardName: 'Fireball', owner: 1, controller: 1, heroIdx: 0, damageType: 'destruction_spell' };
const treffe = (t, hero, betrag = 50, quelle = zauber) => t.e.actionDealDamage(quelle, hero, betrag, 'destruction_spell');

// ═══ Karten, Texte, Client ═══
test('Kartendaten: Artifact/Equipment, Archetyp Heirloom Flowers, PP MBS1, Kosten, de + Academy + Art + Vocab', () => {
  for (const [n, kosten, de] of [[ROSE, 8, 'Erbstück-Rose'], [PEONY, 12, 'Erbstück-Pfingstrose']]) {
    const k = ALLE.find(c => c.name === n);
    assert.ok(k, n);
    assert.equal(k.cardType, 'Artifact'); assert.equal(k.subtype, 'Equipment'); assert.equal(k.cost, kosten);
    assert.equal(k.archetype, 'Heirloom Flowers'); assert.equal(k.setID, 'PP MBS1');
    assert.match(k.effect, /Bloom Counter/);
    const d = require('../data/i18n/de-cards.json')[n];
    assert.equal(d.name, de); assert.match(d.effect, /Blütenmarker/);
    for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
      const a = JSON.parse(lies(f)).find(c => c.n === n);
      assert.ok(a, f); assert.equal(a.t, 'Artifact'); assert.equal(a.ar, 'Heirloom Flowers'); assert.equal(a.e, k.effect);
    }
    assert.ok(fs.existsSync(path.join(root, 'data/card-art/native', n.replace(/ /g, '_') + '.png')), 'Kartenbild ' + n);
  }
  assert.equal(require('../data/i18n/de-cards.json')._archetypes['Heirloom Flowers'], 'Erbstückblumen');
});

test('Client: Plakette bloomCounter, Animationen heirloom_* (Datei, Build, Klang), Log-Formatierer', () => {
  assert.match(lies('public/app-fx-96.jsx'), /bloomCounter:\s*'bluete'/);
  assert.match(lies('public/app-board.jsx'), /cc\.bloomCounter > 0/);
  const fx = lies('public/app-fx-131.jsx');
  const shared = lies('public/app-shared.jsx');
  for (const a of ['heirloom_thorns', 'heirloom_petals', 'heirloom_goldrain']) {
    assert.match(fx, new RegExp(`ppFxUeberschreiben\\('${a}'`), a);
    assert.match(shared, new RegExp(`${a}:\\s*\\[`), 'Klang ' + a);
  }
  assert.match(lies('scripts/build.js'), /'app-fx-131'/); assert.match(lies('public/index.html'), /app-fx-131\.js/);
  const board = lies('public/app-board.jsx');
  for (const l of ['heirloom_counter', 'heirloom_rose_thorns', 'heirloom_rose_finish', 'heirloom_peony_finish', 'heirloom_peony_draw']) assert.ok(board.includes(`'${l}'`), l);
});

// ═══ Rose ═══
test('Rose: Schaden an einem eigenen Helden legt einen Counter — je Zug und Held höchstens einmal; der zweite Treffer desselben Helden zählt nicht', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  await treffe(t, t.ich.heroes[0]);
  assert.equal(rose.counters.bloomCounter, 1);
  await treffe(t, t.ich.heroes[0]);
  assert.equal(rose.counters.bloomCounter, 1, 'derselbe Held im selben Zug');
  await treffe(t, t.ich.heroes[1]);
  assert.equal(rose.counters.bloomCounter, 2, 'anderer eigener Held');
  t.gs.turn++;
  await treffe(t, t.ich.heroes[0]);
  assert.equal(rose.counters.bloomCounter, 3, 'neuer Zug');
});

test('Rose: Gegner-Held nimmt Schaden → kein Counter (nur eigene Helden)', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  await t.e.actionDealDamage({ name: 'Mine', owner: 0, controller: 0, heroIdx: 0, damageType: 'destruction_spell' }, t.gegner.heroes[0], 50, 'destruction_spell');
  assert.equal(rose.counters.bloomCounter || 0, 0);
});

test('Rose: Treffer durch gegnerischen Spell → erst Counter, dann Dornen 40 × NEUER Stand an den Angreifer-Helden', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  const hp = t.gegner.heroes[0].hp;
  await treffe(t, t.ich.heroes[0]);
  assert.equal(rose.counters.bloomCounter, 1);
  assert.equal(t.gegner.heroes[0].hp, hp - 40, '40 × 1 Counter');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'heirloom_thorns' && d.owner === 1), 'Dornen-Animation am Angreifer');
  t.gs.turn++;
  await treffe(t, t.ich.heroes[0]);
  assert.equal(rose.counters.bloomCounter, 2);
  assert.equal(t.gegner.heroes[0].hp, hp - 40 - 80, '40 × 2');
});

test('Rose: Statusschaden und Heldeneffekt-Quellen lösen keine Dornen aus (aber der Counter zählt bei Schaden)', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  const hp = t.gegner.heroes[0].hp;
  await t.e.actionDealDamage({ name: 'Poison', owner: 1, controller: 1, heroIdx: 0, damageType: 'status' }, t.ich.heroes[0], 30, 'status');
  assert.equal(rose.counters.bloomCounter, 1, 'jeder Schaden zählt als Counter-Auslöser');
  assert.equal(t.gegner.heroes[0].hp, hp, 'keine Dornen');
});

test('Rose: eigener Schaden an einem eigenen Helden → Counter, aber keine Dornen (Quelle nicht gegnerisch)', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  const hp = t.gegner.heroes[0].hp;
  await t.e.actionDealDamage({ name: 'Fireball', cardName: 'Fireball', owner: 0, controller: 0, heroIdx: 1, damageType: 'destruction_spell' }, t.ich.heroes[0], 50, 'destruction_spell');
  assert.equal(rose.counters.bloomCounter, 1);
  assert.equal(t.gegner.heroes[0].hp, hp);
});

test('Rose: 4. Counter → Abschluss: beide Spieler heilen einen Helden voll, Karte in die Ablage, KEINE Dornen', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  rose.counters.bloomCounter = 3;
  t.ich.heroes[0].hp = 100;           // wird getroffen → 50 weniger → auf 50
  t.gegner.heroes[0].hp = 123;        // Gegner-Held unter Maximum
  const g = t.gegner.heroes[0].hp;
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(t.ich.heroes[0].hp, 400, 'eigener Held voll geheilt');
  assert.equal(t.gegner.heroes[0].hp, 400, 'Gegner heilt auch');
  assert.equal(rose.zone === 'support', false, 'Karte nicht mehr im Support');
  assert.ok(t.ich.discardPile.includes(ROSE));
  assert.ok(g < 400);
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'heirloom_petals'), 'Rosenblätter-Animation');
  assert.ok(!t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'heirloom_thorns'), 'keine Dornen im Abbruch');
});

test('Rose: die Heil-Wahl ist als Heilung gekennzeichnet (CPU-Heil-Kanal) und die Wahl gilt', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  rose.counters.bloomCounter = 3;
  t.ich.heroes[0].hp = 100; t.ich.heroes[1].hp = 200;
  let cfg = null;
  t.e.promptEffectTarget = async (pi, ziele, c) => { if (pi === 0) { cfg = c; return [ziele.find(z => z.heroIdx === 1).id]; } return [ziele[0].id]; };
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(cfg.isHealing, true);
  assert.equal(t.ich.heroes[1].hp, 400, 'gewählter Held voll');
  assert.equal(t.ich.heroes[0].hp, 50, 'der andere bleibt unverändert');
});

test('Rose: Dornen treffen die Kreatur, wenn ein Creature-Effekt trifft', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  const kreatur = '3-Headed Giant';
  const ki = (() => { t.gegner.supportZones[0][0] = [kreatur]; return t.e._trackCard(kreatur, 1, 'support', 0, 0); })();
  ki.counters = ki.counters || {};
  const hp0 = ki.counters.currentHp ?? null;
  const q = { name: kreatur, cardName: kreatur, cardInstance: ki, owner: 1, controller: 1, heroIdx: 0, damageType: 'creature' };
  let getroffen = 0;
  const alt = t.e.actionDealCreatureDamage.bind(t.e);
  t.e.actionDealCreatureDamage = async (s, k, b, ...r) => { if (k === ki) getroffen += b; return alt(s, k, b, ...r); };
  await t.e.actionDealDamage(q, t.ich.heroes[0], 50, 'creature');
  assert.equal(rose.counters.bloomCounter, 1);
  assert.equal(getroffen, 40, 'Dornen gehen an die Kreatur');
  void hp0;
});

// ═══ Peony ═══
test('Peony: Gold durch einen Effekt legt einen Counter (höchstens 2× je Zug), Rundeneinkommen zählt nicht', async () => {
  const t = neu(); const p = rueste(t, PEONY);
  await t.e.actionGainGold(0, 2, { source: 'X' });
  assert.equal(p.counters.bloomCounter, 1);
  await t.e.actionGainGold(1, 3, { source: 'X' });
  assert.equal(p.counters.bloomCounter, 2, 'Gold beider Spieler zählt');
  await t.e.actionGainGold(0, 2, { source: 'X' });
  assert.equal(p.counters.bloomCounter, 2, 'dritter Treffer im selben Zug zählt nicht');
  t.gs.turn++;
  await t.e.actionGainGold(0, 1, { source: 'X', _isResourceGain: true });
  assert.equal(p.counters.bloomCounter, 2, 'Rundeneinkommen zählt nicht');
});

test('Peony: Ziehen — der Spieler mit dem Gold zieht so viele Karten wie Counter liegen, höchstens 2× je Zug', async () => {
  const t = neu(); const p = rueste(t, PEONY);
  p.counters.bloomCounter = 1;
  const h0 = t.ich.hand.length, h1 = t.gegner.hand.length;
  await t.e.actionGainGold(0, 2, { source: 'X' });   // Counter → 2, ziehen 2
  assert.equal(p.counters.bloomCounter, 2);
  assert.equal(t.ich.hand.length, h0 + 2);
  await t.e.actionGainGold(1, 2, { source: 'X' });   // Counter → 3, ziehen 3 (Gegner)
  assert.equal(p.counters.bloomCounter, 3);
  assert.equal(t.gegner.hand.length, h1 + 3);
  const h0b = t.ich.hand.length;
  await t.e.actionGainGold(0, 2, { source: 'X' });   // kein Counter und kein Ziehen mehr
  assert.equal(p.counters.bloomCounter, 3);
  assert.equal(t.ich.hand.length, h0b);
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'heirloom_goldrain'));
});

test('Peony: 4. Counter → Abbruch ohne Ziehen; beide werfen bis 4 Handkarten ab, 4 Gold je EIGENER abgeworfener Karte, Karte in die Ablage', async () => {
  const t = neu({ hand0: ['a', 'b', 'c', 'd', 'e', 'f'], hand1: ['p', 'q', 'r', 's', 't', 'u', 'v'] });
  const p = rueste(t, PEONY);
  p.counters.bloomCounter = 3;
  const reihe = [];
  t.e.actionPromptForceDiscard = async (pi, n) => { reihe.push(pi); const ps = t.gs.players[pi]; for (let i = 0; i < n; i++) ps.discardPile.push(ps.hand.pop()); };
  const g0 = t.ich.gold, g1 = t.gegner.gold;
  await t.e.actionGainGold(0, 1, { source: 'X' });
  assert.deepEqual(reihe, [0, 1], 'Zugspieler zuerst');
  assert.equal(t.ich.hand.length, 4); assert.equal(t.gegner.hand.length, 4);
  assert.equal(t.ich.gold - g0, 1 + 2 * 4, 'eigenes Gold + 2 Karten × 4');
  assert.equal(t.gegner.gold - g1, 3 * 4, '3 Karten × 4');
  assert.ok(t.ich.discardPile.includes(PEONY));
  assert.equal(t.ich.hand.length, 4, 'kein Ziehen bei 4+');
});

test('Peony: das Abschluss-Gold löst die Pfingstrose selbst nicht erneut aus', async () => {
  const t = neu({ hand0: ['a', 'b', 'c', 'd', 'e', 'f'] });
  const p = rueste(t, PEONY);
  p.counters.bloomCounter = 3;
  t.e.actionPromptForceDiscard = async (pi, n) => { const ps = t.gs.players[pi]; for (let i = 0; i < n; i++) ps.discardPile.push(ps.hand.pop()); };
  await t.e.actionGainGold(0, 1, { source: 'X' });
  assert.equal(p.counters.bloomCounter, 4, 'nicht weitergezählt');
});

test('Rose: Treffer OHNE Schaden (z. B. Debuff): Nach-Fenster merkt vor, am Ende der Auflösung feuern die Dornen mit dem aktuellen Stand — ohne neuen Counter', async () => {
  const t = neu(); const rose = rueste(t, ROSE);
  rose.counters.bloomCounter = 2;
  const { loadCardEffect } = require('../cards/effects/_loader');
  const s = loadCardEffect(ROSE);
  const ziele = [{ type: 'hero', owner: 0, heroIdx: 0 }];
  const info = { damageType: 'destruction_spell' };
  assert.equal(s.postTargetBoardNachCondition(t.gs, 0, t.e, ziele, zauber, rose, info), true);
  assert.equal(s.postTargetBoardNachCondition(t.gs, 1, t.e, ziele, zauber, rose, info), false, 'nur der Kontrolleur der Rose');
  assert.equal(s.postTargetBoardNachCondition(t.gs, 0, t.e, ziele, { ...zauber, owner: 0, controller: 0 }, rose, info), false, 'eigene Quelle zählt nicht');
  await s.postTargetBoardNachResolve(t.e, 0, ziele, zauber, rose, info);
  const hp = t.gegner.heroes[0].hp;
  await t.e.runHooks('afterSpellResolved', {});
  assert.equal(rose.counters.bloomCounter, 2, 'ohne Schaden kein Counter');
  assert.equal(t.gegner.heroes[0].hp, hp - 80, '40 × 2 Dornen');
  await t.e.runHooks('afterSpellResolved', {});
  assert.equal(t.gegner.heroes[0].hp, hp - 80, 'Vormerkung verbraucht');
});

test('Rose: EIN Treffer mit Schaden = EINMAL Dornen (Nach-Fenster meldet ihn vorab, afterDamage bedient ihn, das Ende der Auflösung feuert nicht nochmal)', async () => {
  const { loadCardEffect } = require('../cards/effects/_loader');
  const s = loadCardEffect(ROSE);
  const info = { damageType: 'destruction_spell' };
  const ziele = [{ type: 'hero', owner: 0, heroIdx: 0 }];
  const dornen = (t) => t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'heirloom_thorns').length;

  // Reihenfolge der Engine: Nach-Fenster → Schaden (afterDamage) → Ende der Auflösung
  let t = neu(); let rose = rueste(t, ROSE);
  rose.counters.bloomCounter = 1;
  await s.postTargetBoardNachResolve(t.e, 0, ziele, zauber, rose, info);
  const hp = t.gegner.heroes[0].hp;
  await treffe(t, t.ich.heroes[0]);
  await t.e.runHooks('afterSpellResolved', {});
  await t.e.runHooks('onAnyActionResolved', {});
  assert.equal(dornen(t), 1, 'Nach-Fenster zuerst');
  assert.equal(t.gegner.heroes[0].hp, hp - 80, '40 × 2 (Counter dieses Treffers mitgezählt) genau einmal');

  // umgekehrte Reihenfolge: Schaden zuerst, Nach-Fenster-Meldung danach
  t = neu(); rose = rueste(t, ROSE);
  rose.counters.bloomCounter = 1;
  await treffe(t, t.ich.heroes[0]);
  await s.postTargetBoardNachResolve(t.e, 0, ziele, zauber, rose, info);
  await t.e.runHooks('afterSpellResolved', {});
  assert.equal(dornen(t), 1, 'Schaden zuerst');

  // zwei echte Treffer in EINER Auflösung (Mehrfachtreffer): zweimal Dornen
  t = neu(); rose = rueste(t, ROSE);
  rose.counters.bloomCounter = 1;
  await s.postTargetBoardNachResolve(t.e, 0, ziele, zauber, rose, info);
  await s.postTargetBoardNachResolve(t.e, 0, ziele, zauber, rose, info);
  await treffe(t, t.ich.heroes[0]); await treffe(t, t.ich.heroes[0]);
  await t.e.runHooks('afterSpellResolved', {});
  assert.equal(dornen(t), 2, 'zwei Treffer, zwei Dornen');
});

test('Verwelken: eine Flower, die bei 4+ Countern eingeht, verwelkt auf ihrem Platz (flightStyle welken, app-fx-66 stil welk) — Rose und Peony', async () => {
  const welken = (t) => t.events.filter(([n, d]) => n === 'play_pile_transfer' && d.flightStyle === 'welken' && d.from === 'support');
  // Rose
  let t = neu(); const rose = rueste(t, ROSE);
  rose.counters.bloomCounter = 3;
  await treffe(t, t.ich.heroes[0], 50);
  assert.equal(welken(t).length, 1, 'Rose');
  assert.equal(welken(t)[0][1].cardName, ROSE); assert.equal(welken(t)[0][1].to, 'discard');
  // Peony
  t = neu({ hand0: ['a', 'b', 'c', 'd', 'e', 'f'] }); const p = rueste(t, PEONY);
  p.counters.bloomCounter = 3;
  t.e.actionPromptForceDiscard = async (pi, n) => { const ps = t.gs.players[pi]; for (let i = 0; i < n; i++) ps.discardPile.push(ps.hand.pop()); };
  await t.e.actionGainGold(0, 1, { source: 'X' });
  assert.equal(welken(t).length, 1, 'Peony');
  assert.equal(welken(t)[0][1].cardName, PEONY);
  // sonstige Abgänge bleiben beim normalen Flug (kein flightStyle)
  t = neu(); const r2 = rueste(t, ROSE);
  await t.e.sendBoardCardToDiscard(r2, {});
  assert.equal(welken(t).length, 0);
});

test('Verwelken, Client: Stil „welk" in app-fx-66 (Welkkante, Blätter, Rosenblatt-Essenz, Klang), Handler erkennt flightStyle welken', () => {
  const fx = lies('public/app-fx-66.jsx');
  assert.match(fx, /o\.stil === 'welk'/); assert.match(fx, /kind: 'blatt'/); assert.match(fx, /stil: o\.stil/);
  assert.match(fx, /playSFX\('elem_wind'/, 'Klang');
  assert.match(lies('public/app-board.jsx'), /flightStyle === 'einaescherung' \|\| flightStyle === 'welken'/);
  assert.match(lies('public/app-board.jsx'), /stil: flightStyle === 'welken' \? 'welk' : undefined/);
  const engine = lies('cards/effects/_engine.js');
  assert.match(engine, /if \(opts\.flightStyle === 'welken'\) welkT0 = Date\.now\(\);/);
});
