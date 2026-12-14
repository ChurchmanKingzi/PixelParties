'use strict';
// CPU und Kreatur-Wirker (Spielgestalter 14.12.2026): Wolflesias Gewährung zahlt nur Spells, die SIE wirkt („use … with this Creature as an additional Action").
// Die CPU muss den Guss über sie selbst wählen (`viaCreatureInstId`), ihre Gewährung verbrauchen und in der Action Phase die Hauptaktion für den Helden-Zug
// offen lassen. Spielweg über die echten Handler in einem eigenen Prozess (der geladene Server hält sonst Zeitgeber offen).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

test('CPU wirkt einen passenden Spell über Wolflesia: ihre Gewährung zahlt, die Hauptaktion bleibt für den Helden', () => {
  const { spawnSync } = require('child_process');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'cpu-kreatur-wirker.spielweg.js')], { encoding: 'utf8', timeout: 120000, env: { ...process.env, PP_ST_SIM: '1' } });
  const zeile = (r.stdout || '').split('\n').find(z => z.startsWith('ERGEBNIS '));
  assert.ok(zeile, 'kein Ergebnis:\n' + (r.stdout || '') + (r.stderr || ''));
  const e = JSON.parse(zeile.slice(9));
  // Action Phase: Brilliant Idea genau einmal, mit Wolflesia als Wirkerin; ihre Ladung ist weg.
  assert.equal(e.ap.vorher, 1);
  assert.deepEqual(e.ap.gussWege, [{ karte: 'Brilliant Idea', via: e.ap.wolfId }]);
  assert.equal(e.ap.nachher, 0, 'Wolflesias Gewährung verbraucht');
  assert.ok(e.ap.ablage.includes('Brilliant Idea'));
  // Der Guss war frei (erste Aktion unbezahlt), danach hat Held 1 Nimble Monkee mit der Hauptaktion beschworen.
  assert.equal(e.ap.monkee, true, 'Nimble Monkee mit der Hauptaktion beschworen');
  assert.deepEqual(e.ap.folge, [false, true]);
  assert.deepEqual(e.ap.gehandelt, [1]);
  // Main Phase: derselbe Guss läuft dort ebenfalls über ihre Gewährung.
  assert.deepEqual(e.mp, { vorher: 1, nachher: 0, ablage: ['Brilliant Idea'] });
});
