'use strict';
// FLUG-WAHRHEIT FÜR ALLE KARTEN (Spielgestalter 16.12.2026: „korrekte Flug-Animation von wo auch immer zu wohin auch immer" soll für künftige Karten einfach und fehlerfrei sein): jede Spell-, Attack- und
// Artifact-Karte wird als eigene und als fremde Handkarte gespielt (`flug-wahrheit-karten.spielweg.js`); jeder Flug muss in dem Stapel (und bei dem Besitzer) enden, in dem die Karte danach liegt, und die
// Selbstprüfung der Engine (`_flugAbweichungen`) darf nichts melden. Eine neue Karte, die einen falschen Flug sendet — etwa ein fremdes Blatt in die eigene statt in die Besitzer-Ablage —, fällt hier auf.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'flug-wahrheit-karten.spielweg.js')], { encoding: 'utf8', timeout: 240000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + (r.stderr || '').slice(-2000));
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));

test('Kein Spell/Attack/Artifact sendet einen Flug zum falschen Stapel oder Besitzer (eigene und fremde Handkarte)', () => {
  const falsch = [];
  for (const [k, v] of Object.entries(E)) {
    if (v.skip || !v.ziel || !v.ziel.length || !v.fluege.length) continue;
    const ok = v.fluege.every(f => { const [, b] = f.split('>'); return v.ziel.includes(b); });
    if (!ok) falsch.push(`${k}: liegt in ${v.ziel.join(',')}, Flüge ${v.fluege.join(' ; ')}`);
  }
  assert.deepEqual(falsch, []);
});

test('Selbstprüfung der Engine: keine Abweichung zwischen vorhergesagtem und wirklichem Ziel', () => {
  const abw = Object.entries(E).filter(([, v]) => (v.abw || []).length).map(([k, v]) => `${k}: ${JSON.stringify(v.abw)}`);
  assert.deepEqual(abw, []);
});

test('Der Lauf prüft wirklich etwas: genug Karten wurden gespielt und endeten in einem Stapel — eigene wie fremde', () => {
  const gespielt = (h) => Object.entries(E).filter(([k, v]) => k.endsWith('|' + h) && v.ziel && v.ziel.length).length;
  assert.ok(gespielt('eigen') >= 100, 'eigene: ' + gespielt('eigen'));
  assert.ok(gespielt('fremd') >= 100, 'fremde: ' + gespielt('fremd'));
  // fremde Karten landen beim BESITZER (Gegner-Ablage / -Gelöscht), nicht beim Spieler
  const beimBesitzer = Object.entries(E).filter(([k, v]) => k.endsWith('|fremd') && v.ziel && v.ziel.some(z => z.endsWith('@1'))).length;
  assert.ok(beimBesitzer >= 80, 'fremde beim Besitzer: ' + beimBesitzer);
});
