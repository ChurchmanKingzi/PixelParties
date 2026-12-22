'use strict';
// Objektblätter der begehbaren Karte (public/academy/assets/map, gebaut von academy/tools/mapgen/build.py → sheets.py):
// Die Sprites liegen nach Gruppen auf mehreren Blättern (world.json › sheets), jede Karte lädt nur ihre. Geprüft wird, dass
// world.json und die Dateien zusammenpassen, kein Blatt die Texturgrenze schwacher Geräte überschreitet und keine Karte
// mehr als eine Handvoll Blätter braucht. Bei Rot: python3 academy/tools/mapgen/build.py
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'public', 'academy', 'assets', 'map');
const W = JSON.parse(fs.readFileSync(path.join(DIR, 'world.json'), 'utf8'));
const VERSIONS = ['', 'p0', 'p1', 'p3', 'p4', 'in_dusk', 'in_night'], PHASE = ['p0', 'p1', '', 'p3', 'p4'];
const file = (s, v) => 'obj_' + s.id + (v ? '_' + v : '') + '.png';
const size = (f) => { const b = fs.readFileSync(path.join(DIR, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('jedes Blatt liegt in allen sieben Fassungen vor, höchstens 8192 px hoch, und sonst liegt kein Objektblatt im Ordner', () => {
  assert.ok(Array.isArray(W.sheets) && W.sheets.length > 1, 'world.json ohne sheets');
  const want = new Set();
  for (const s of W.sheets) for (const v of VERSIONS) {
    const f = file(s, v); want.add(f);
    assert.ok(fs.existsSync(path.join(DIR, f)), f + ' fehlt');
    const [w, h] = size(f);
    assert.deepEqual([w, h], s.size[v], f + ': Größe passt nicht zu world.json');
    assert.ok(w <= 4096 && h <= 8192, f + ' ist zu groß (' + w + '×' + h + ')');
  }
  const stray = fs.readdirSync(DIR).filter(f => /^(obj_|objects).*\.png$/.test(f) && !want.has(f));
  assert.deepEqual(stray, [], 'überzählige Objektblätter');
});

test('jedes Sprite nennt sein Blatt und liegt in jeder Fassung ganz darauf', () => {
  assert.equal(W.ometa.length, W.names.length);
  const check = (rows, v, what) => rows.forEach((m, i) => {
    const s = W.sheets[m[11]];
    assert.ok(Number.isInteger(m[11]) && s, what + ' ' + W.names[i] + ': keine Blattnummer');
    assert.ok(m[0] >= 0 && m[1] >= 0 && m[0] + m[2] <= s.size[v][0] && m[1] + m[3] <= s.size[v][1], what + ' ' + W.names[i] + ' ragt über ' + file(s, v) + ' hinaus');
  });
  check(W.ometa, '', 'ometa'); check(W.ometa, 'in_dusk', 'ometa'); check(W.ometa, 'in_night', 'ometa');
  W.ometaP.forEach((rows, p) => { assert.equal(rows.length, W.names.length); check(rows, PHASE[p], 'ometaP[' + p + ']'); rows.forEach((m, i) => assert.equal(m[11], W.ometa[i][11], W.names[i] + ': Blatt je Tageszeit verschieden')); });
});

test('keine Karte braucht mehr als vier Blätter, und keins der Reserveblätter (rest…)', () => {
  for (const [id, M] of Object.entries(W.maps)) {
    const objs = M.objs.concat(...Object.values(M.states || {}).map(st => (st.drop || []).concat(st.add || [])));
    const need = [...new Set(objs.map(o => W.ometa[o[0]][11]))].map(s => W.sheets[s].id);
    assert.ok(need.length <= 4, id + ' braucht ' + need.join(', '));
    assert.ok(!need.some(s => /^rest/.test(s)), id + ' zeigt ein Sprite aus einem Reserveblatt: ' + need.join(', '));
  }
});

test('zur Laufzeit geschnittene Stücke (Front des Deckshauses, Rettungsboote) laden das Nachmittagsblatt, auch wenn ein Modul die Tageszeit-Tabellen verlängert', () => {
  const ctx = { window: {}, document: {}, console }; require('vm').runInNewContext(fs.readFileSync(path.join(DIR, '..', '..', 'engine.js'), 'utf8'), ctx);
  const kinds = (D, i) => [...ctx.window.CalderaMap.sheetKinds(D, i)], n = W.names.length;
  const D = { ometaP: W.ometaP.map(rows => rows.slice()) };
  assert.deepEqual(kinds(D, 0), [true, false], 'gewöhnliches Sprite: nur die Fassung der Tageszeit');
  assert.deepEqual(kinds(D, n), [false, true], 'Stück ohne eigene Zeilen: nur das Nachmittagsblatt');
  D.ometaP.forEach(rows => { rows[n + 5] = rows[0]; });                 // wie das Pinnbrett in 71-q-viktor-likeness.js
  assert.deepEqual(kinds(D, n), [false, true], 'verlängerte Tabellen ändern daran nichts');
  assert.deepEqual(kinds(D, n + 5), [true, false]);
});
