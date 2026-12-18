'use strict';
// Undead Guardian Angel: von Necromancy beschworen → Bonus-Leben des zugehörigen Helden (nächste Niederlage: volle Heilung statt Tod, danach verbraucht), nur solange die Kreatur lebt und in seiner Zone steht.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/undead-guardian-angel');

const CARD = 'Undead Guardian Angel';

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp: 300, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's2', hand: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.promptGeneric = async () => true;
  const kreatur = (pi, hi, slot, name, nekro = true) => { gs.players[pi].supportZones[hi][slot] = [name]; const i = e._trackCard(name, pi, 'support', hi, slot); if (nekro) i.counters._summonedByNecromancy = true; return i; };
  return { e, gs, events, kreatur };
}
const toedlich = (t, hero, owner = 1) => t.e.actionDealDamage({ name: 'Fireball', owner, controller: owner, heroIdx: 0 }, hero, 9999, 'attack');

test('Kartentext, Level 2, HP 150, Art und Skript', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.level, 2); assert.equal(k.hp, 150);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Undead_Guardian_Angel');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Undead_Guardian_Angel.png')));
  assert.equal(S.bypassNecromancyNegation, true, 'Necromancy negiert diese Kreatur nicht');
  assert.equal(typeof S.hooks.onHeroKO, 'function');
});

test('Von Necromancy beschworen: der Held fällt NICHT, sondern wird voll geheilt; der Effekt ist danach verbraucht', async () => {
  const t = neu();
  const uga = t.kreatur(0, 0, 0, CARD);
  const held = t.gs.players[0].heroes[0];
  await toedlich(t, held);
  assert.equal(held.hp, 400, 'volle Heilung auf max HP');
  assert.equal(uga.counters._ugaVerbraucht, true);
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'undead_guardian_revival'), 'dunkle Nekromantie statt Engel');
  assert.ok(!t.events.some(([n]) => n === 'play_guardian_angel'));
  await toedlich(t, held);
  assert.ok(held.hp <= 0, 'zweiter Tod: kein Schutz mehr');
});

test('Nicht von Necromancy beschworen (Hand/andere Wege): kein Effekt', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD, false);
  const held = t.gs.players[0].heroes[0];
  await toedlich(t, held);
  assert.ok(held.hp <= 0);
});

test('Gilt nur für den ZUGEHÖRIGEN Helden der Spalte', async () => {
  const t = neu();
  t.kreatur(0, 1, 0, CARD);                                     // steht bei Held 1
  const held0 = t.gs.players[0].heroes[0];
  await toedlich(t, held0);
  assert.ok(held0.hp <= 0, 'Held 0 hat keinen Schutz');
  const held1 = t.gs.players[0].heroes[1];
  await toedlich(t, held1);
  assert.equal(held1.hp, 400, 'Held 1 wird gerettet');
});

test('Nur solange die Kreatur lebt und in der Support Zone steht — entfernt: das Bonus-Leben ist weg', async () => {
  const t = neu();
  const uga = t.kreatur(0, 0, 0, CARD);
  await t.e.actionDestroyCard({ name: 'Fireball', owner: 1, controller: 1 }, uga, { sourceOwner: 1 });
  const held = t.gs.players[0].heroes[0];
  await toedlich(t, held);
  assert.ok(held.hp <= 0, 'Kreatur weg → kein Schutz');
});

test('Gefroren/betäubt/negiert (nicht durch Necromancy): der Effekt ruht und bleibt liegen', async () => {
  const t = neu();
  const uga = t.kreatur(0, 0, 0, CARD); uga.counters.stunned = 1;
  const held = t.gs.players[0].heroes[0];
  await toedlich(t, held);
  assert.ok(held.hp <= 0, 'betäubt: kein Schutz');
  assert.equal(uga.counters._ugaVerbraucht, undefined, 'nicht verbraucht');
});

test('Ein anderer Retter war schneller (Held lebt schon): der Effekt bleibt liegen', async () => {
  const t = neu();
  const uga = t.kreatur(0, 0, 0, CARD);
  const held = t.gs.players[0].heroes[0];
  held.hp = 50;
  await S.hooks.onHeroKO({ _engine: t.e, card: uga, hero: held });
  assert.equal(uga.counters._ugaVerbraucht, undefined);
  assert.equal(held.hp, 50);
});

test('Necromancy negiert die Kreatur nicht (Skript-Vertrag)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'cards', 'effects', 'necromancy.js'), 'utf8');
  assert.match(src, /bypassNecromancyNegation === true/);
});

test('Beschwörung per Necromancy: der Held zeigt das untote Bonus-Leben (dunkle Nekromantie); von der Hand beschworen: keine Animation', async () => {
  const t = neu();
  const uga = t.kreatur(0, 0, 0, CARD);
  await S.hooks.onPlay({ _engine: t.e, card: uga, playedCard: uga, _summonedByNecromancy: true });
  const a = t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'undead_bonus_life');
  assert.equal(a.length, 1);
  assert.deepEqual([a[0][1].owner, a[0][1].heroIdx, a[0][1].zoneSlot], [0, 0, -1], 'auf dem Helden der Spalte');
  const u = neu(); const hand = u.kreatur(0, 0, 0, CARD, false);
  await S.hooks.onPlay({ _engine: u.e, card: hand, playedCard: hand });
  assert.equal(u.events.filter(([n, d]) => d && d.type === 'undead_bonus_life').length, 0);
});

test('Abzeichen „Grants <Held> an extra life" und Puzzle-Editor-Schalter „Summoned by Necromancy" sind verdrahtet (Brett, Editor, Server-Lader)', () => {
  const lies = (f) => fs.readFileSync(path.join(__dirname, '..', ...f), 'utf8');
  const shared = lies(['public', 'app-shared.jsx']);
  assert.match(shared, /cardName === 'Undead Guardian Angel' && \(c\._summonedByNecromancy \|\| s\._summonedByNecromancy\) && !\(c\._ugaVerbraucht \|\| s\._ugaVerbraucht\)/, 'Abzeichen nur ohne verbrauchtes Leben');
  assert.match(shared, /Grants \$\{wirtName \|\| 'its Hero'\} an extra life/);
  assert.match(lies(['public', 'app-board.jsx']), /wirtName=\{p\?\.heroes\?\.\[i\]\?\.name\}/, 'das Brett reicht den Heldennamen der Spalte durch');
  const editor = lies(['public', 'app-puzzle.jsx']);
  assert.match(editor, /key: '_summonedByNecromancy', label: '💀 Summoned by Necromancy'.*scope: 'undeadGuardianAngel'/, 'Editor-Schalter');
  assert.match(editor, /cardName=\{cards\[0\]\} wirtName=\{p\.heroes\?\.\[hi\]\?\.name\}/, 'der Editor zeigt dasselbe Abzeichen');
  assert.match(lies(['server.js']), /inst\.name === 'Undead Guardian Angel' && cs\._summonedByNecromancy\) inst\.counters\._summonedByNecromancy = true/, 'Server-Lader setzt die Necromancy-Marke');
});

test('Held-Abzeichen: `hero._undeadLife` folgt dem Brett (gesetzt solange das Bonus-Leben liegt, weg nach Verbrauch/Entfernen)', async () => {
  const { abgleichen } = require('../cards/effects/_undead-life-shared');
  const t = neu();
  const uga = t.kreatur(0, 0, 0, CARD);
  const held = t.gs.players[0].heroes[0], anderer = t.gs.players[0].heroes[1];
  abgleichen(t.e);
  assert.equal(held._undeadLife, true); assert.equal(anderer._undeadLife, undefined, 'nur der Held der Spalte');
  t.e.sync = GameEngine.prototype.sync;                          // der echte Abgleich läuft über `sync()`
  uga.counters._ugaVerbraucht = true; abgleichen(t.e);
  assert.equal(held._undeadLife, undefined, 'verbraucht: Marke weg');
  uga.counters._ugaVerbraucht = false; abgleichen(t.e);
  assert.equal(held._undeadLife, true);
  await t.e.actionDestroyCard({ name: 'Fireball', owner: 1, controller: 1 }, uga, { sourceOwner: 1 });
  abgleichen(t.e);
  assert.equal(held._undeadLife, undefined, 'Kreatur weg: Marke weg');
  const u = neu(); u.kreatur(0, 0, 0, CARD, false); abgleichen(u.e);
  assert.equal(u.gs.players[0].heroes[0]._undeadLife, undefined, 'nicht per Necromancy beschworen: keine Marke');
});

test('Held-Abzeichen ist in Brett, Editor und Badge-Komponente verdrahtet', () => {
  const lies = (f) => fs.readFileSync(path.join(__dirname, '..', ...f), 'utf8');
  assert.match(lies(['public', 'app-shared.jsx']), /Has an additional life thanks to Undead Guardian Angel/);
  assert.match(lies(['public', 'app-board.jsx']), /_undeadLife: hero\._undeadLife/);
  assert.match(lies(['public', 'app-puzzle.jsx']), /_undeadLife: \(players\[si\]/);
  assert.match(lies(['cards', 'effects', '_engine.js']), /_undead-life-shared'\)\.abgleichen\(this\)/);
});
