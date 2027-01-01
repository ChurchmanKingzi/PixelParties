'use strict';
// Testrunde 4 (1.1.2027): Negation, Schutz und Reaktionsfenster mitten in einer Auflösung. Gespielt als kleine Partien (`negation-kette.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'negation-kette.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Bakhm oder Smugness mitten im eigenen Spell negiert: der Spell wirkt weiter [HP Wirker, HP Gegner]', 'ausgeloest', {
  'Bakhm false': [[300, 400, 400], [250, 250, 400]], 'Bakhm true': [[400, 400, 400], [250, 250, 400]],
  'Smugness false': [[100, 400, 400], [250, 250, 250]], 'Smugness true': [[400, 400, 400], [250, 250, 250]] });
gleich('Crimson Web, im Trefferfenster negiert, liegt in der Ablage statt offen in der Surprise Zone [Zone, Ablage, HP]', 'crimsonWeb',
  { 'MOE Shield': [0, true, 250], 'Anti Magic Shield': [0, true, 250], 'Divine Gift of Rain': [0, true, 250] });
gleich('Spike Trap, von Magic Mirror negiert, negiert den Fireball darunter nicht mehr; die Kopie des Mirrors trifft mit 200 (Regelentscheidung 1.1.2027)', 'spikeTrap', { 'Spike Trap false': [400, 400, 400], 'Spike Trap true': [50, 250, 400] });
gleich('Cool Rescuer Monia: der bezahlte Schutz übersteht Fireshield mitten in der Karte [Fragen, Creature, Reaction gespielt]', 'monia', { false: [1, 'Lunatic Golem', true], true: [1, 'Lunatic Golem', true] });
gleich('Schaden und Tod durch eine Reaction öffnen das gleiche Fenster wieder (Rocket Sneeze → Last Second Escape; Core Explosion → Core Explosion)', 'fenster',
  { rocketSneeze: [true, true], coreExplosion: [1, 0] });
