'use strict';
// Opfer-Auftritt (Spielgestalter 31.12.2026): die Comic-Tafel vor JEDER Beschwörung, für die Creatures geopfert wurden — genau einmal, vor der Landung, bei beiden Spielern; ohne Opfer nie.
// Engine: cards/effects/_opfer-auftritt.js (gespielt in `opfer-auftritt.spielweg.js`, eigener Prozess); Bild: public/app-fx-153.jsx.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const W = path.join(__dirname, '..');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'opfer-auftritt.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : {};

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(zeile, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v.fehler && !v.errs, `${k}: ${v.fehler || v.errs}`);
});
for (const [k, name, opfer] of [['blackThorn', 'Black-Thorn Dragon', 'White Dragoneer'], ['blueIce', 'Blue-Ice Dragon', 'Bird + Bird'], ['foresta', 'Foresta, the Guard', 'Bird + Bird'], ['white', 'White Dragoneer', 'Icy Dragonegg'],
  ['monster', 'Suspicious Monster', 'Bird'], ['archer', 'Archer of Teocuilatl', 'Bird'], ['eiGottes', 'The Egg of God', 'Bird']]) {
  test(`${name}: erst die Tafel mit den Opfern, dann die Landung, bei beiden Spielern`, () => {
    const soll = [`tafel ${name} <- ${opfer}`, `landet ${name}`];
    assert.deepEqual(E[k].ich, soll); assert.deepEqual(E[k].gegner, soll);
  });
}
test('Loyal Rottweiler (Opfer durch einen Effekt): ebenso', () => assert.deepEqual(E.rottweiler.ich, ['tafel <- Loyal Rottweiler', 'landet']));
test('ohne Opfer keine Tafel', () => assert.deepEqual(E.ohneOpfer.ich, ['landet Bird']));

test('in Simulationen nie, eine zweite gleichnamige Beschwörung wieder', async () => {
  const { zeigen, nachholen } = require('../cards/effects/_opfer-auftritt');
  const l = [], e = { gs: { turn: 3 }, _broadcastEvent: (n, d) => l.push(d.cardName), _delay: async () => {} }, inst = (id) => ({ id, name: 'Black-Thorn Dragon', zone: 'support', owner: 0 });
  await zeigen({ ...e, _inMctsSim: true }, 'Black-Thorn Dragon', 0, { _tributePaid: true });
  await zeigen(e, 'Black-Thorn Dragon', 0, {});
  assert.equal(l.length, 0);
  for (let i = 1; i <= 2; i++) {
    const c = inst(i);
    await zeigen(e, 'Black-Thorn Dragon', 0, { _tributePaid: true }); await zeigen(e, 'Black-Thorn Dragon', 0, { _tributePaid: true });
    await nachholen(e, 'onPlay', { _tributePaid: true, playedCard: c }); await nachholen(e, 'onCardEnterZone', { _tributePaid: true, enteringCard: c });
    assert.equal(l.length, i);
  }
  await nachholen(e, 'onPlay', { _tributePaid: true, playedCard: inst(3) });
  assert.equal(l.length, 3, 'wer sich selbst legt, wird beim Betreten nachgeholt');
});

test('Client: Modul eingetragen, Ereignis angebunden, Unterzeile nennt die Opfer', () => {
  for (const d of ['scripts/build.js', 'public/index.html']) assert.ok(fs.readFileSync(path.join(W, d), 'utf-8').includes('app-fx-153'), d);
  const brett = fs.readFileSync(path.join(W, 'public/app-board.jsx'), 'utf-8');
  assert.match(brett, /socket\.on\('play_sacrifice_summon', onOpferAuftritt\)/); assert.match(brett, /socket\.off\('play_sacrifice_summon', onOpferAuftritt\)/);
  const vm = require('node:vm'), f = { ppFilmStift: {} }; f.window = f; vm.createContext(f); vm.runInContext(fs.readFileSync(path.join(W, 'public/app-fx-153.jsx'), 'utf-8'), f);
  const z = (...o) => f.ppFx153Zeile(o)[0];
  assert.equal(z(), 'SACRIFICE SUMMON'); assert.equal(z('White Dragoneer'), 'SACRIFICED WHITE DRAGONEER'); assert.equal(z('Bird', 'Ifrit'), 'SACRIFICED BIRD + IFRIT'); assert.equal(z('Bird', 'Bird'), 'SACRIFICED 2× BIRD'); assert.equal(z('A', 'B', 'C'), 'SACRIFICED 3 CREATURES');
});
