'use strict';
// Testrunde 7 (2.1.2027): gewonnene, kopierte und geliehene Effekte. Kleine Partien (`kopien-runde7.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'kopien-runde7.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Fiona steigt nur mit einem wirklich angelegten Hero auf, nicht mit einem gewonnenen Effekt', 'fiona', [false, true]);
gleich('Ein gewonnener Hero-Effekt ist keine Karte: Last Second Escape, Metamorphosis of Serket, Reins of The Chariot', 'traeger', { 'Last Second Escape': [false, 0, true, true], 'Metamorphosis of Serket': [false, 0, true, true], Reins: ['Glass Sword', 'Reins of The Chariot'] });
gleich('Geht die per Initiation Ritual angelegte Tempeluna, gehen Lunas und Tempestes Effekte mit; anderswo Gewonnenes bleibt', 'tempeluna', [[3, [], 0], [3, ['Luna, the Flame Fairy'], 1]]);
const kommt = [['Learning'], ['Learning'], [], true];
gleich('Auch als Kopie (Chaos Magic) gibt Teleportal die offene Karte zu Beginn des nächsten eigenen Zuges auf die Hand', 'teleportal', { Teleportal: kommt, 'Chaos Magic': kommt });
gleich('Hulijing fällt, wenn sich die aufliegende Creature selbst besiegt oder opfert; Hockey Genie hat dort keine Zone', 'hulijing', { 'Giant Exploding Skull': [true, 0, 0], 'Rebelliokai Camouflaged Kappa': [true, 0, true], 'Hockey Genie': [false, 400, true] });
gleich('SnowItAll darf ihren Effekt sofort benutzen, wenn eine andere Karte es erlaubt', 'snow', [[true, false], [true, true]]);
gleich('Tushu: die Zone des gelöschten Scroll Tokens zählt für seinen Spell als frei', 'tushu', [[true, true, 'Bird,Cute Cat,Haressassin'], [true, true, 'Bird,Cute Cat']]);
gleich('Gewonnene Fern an einem übernommenen Hero: ein Eintrag im Menü, und er funktioniert', 'fern', [1, true, 'Zamorin, the Spice Rajah']);
