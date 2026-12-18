'use strict';
// Charme Lv1 („choose an Ability attached to an opponent's Hero and use it as if it was attached to this Hero") in Runde 1 gegen den Erste-Runden-Geschützten.
// Spielgestalter 18.12.2026: wurde angeboten, die Wahl der gegnerischen Ability (Adventurousness in der Action-Phase) verpuffte danach stumm und Charme war
// verbraucht — es soll gar nicht erst angeboten werden. Echter Handler `doActivateFreeAbility` (server.js) in einem eigenen Prozess (`charme-erste-runde.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'charme-erste-runde.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Runde 1, Action-Phase: Charme Lv1 nicht angeboten, Aktivierung abgelehnt, nichts verbraucht', () => {
  assert.equal(E.r1Aktion.angeboten, false);
  assert.equal(E.r1Aktion.ok, false);
  assert.equal(E.r1Aktion.gold, 0);
  assert.equal(E.r1Aktion.charmeVerbraucht, false);
});

test('Runde 1, Main-Phase: ebenso nicht angeboten', () => {
  assert.equal(E.r1Main.angeboten, false);
  assert.equal(E.r1Main.charmeVerbraucht, false);
});

test('Später: Charme leiht Adventurousness aus wie bisher (+10 Gold)', () => {
  assert.equal(E.spaeterAktion.angeboten, true);
  assert.equal(E.spaeterAktion.ok, true);
  assert.equal(E.spaeterAktion.gold, 10);
  assert.equal(E.spaeterAktion.charmeVerbraucht, true);
});
