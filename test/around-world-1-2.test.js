'use strict';
// „Around the World 1": mittlere Fehler (23.12.2026), gespielt als kleine Partien (`around-world-1-2.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-1-2.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Unguarded Gate gegen Elusive Hind', 'gateHind', [1, '||']);
gleich('Unguarded Gate gegen Cool Rescuer Monia: Kosten bezahlt, kein Schutz', 'gateMonia', [1, '||', false]);
gleich('Unguarded Gate gegen Diamond: ihr Preis bleibt bezahlt, die Creature fällt', 'gateDiamond', [1, '||', 370]);
gleich('Unguarded Gate gegen Idej Projection', 'gateIdej', [1, 250]);
gleich('Unguarded Gate gegen Boots of Hermes: die Surprise wirkt', 'gateHermes', [1, 1, 400]);
gleich('Unguarded Gate gegen Man-Eater Birds: keine Wirkung, keine Beschwörung', 'gateBirds', [1, 'Cannon Tower||', '||', ['Man-Eater Birds'], true]);
gleich('Eine negierte Rebelliokai Courtly Kirin geht in die Ablage, ihre Abwurfkosten sind bezahlt', 'kirin', [1, ['Rebelliokai Backup Bakus', 'Rebelliokai Courtly Kirin'], []]);
gleich('Temple of Sacrifice: ein Opfer von drei Zielen zugleich fragt einmal', 'temple', 1);
gleich('True Form: der neue Beherrscher darf zurückverwandeln, die Karte kehrt zum Besitzer heim', 'trueForm', ['Kazena, the Storming Rebel', true, 'Echo, Child of the Salt Dunes', true, false]);
gleich('Schaden an „all Heroes" trifft auch den White Sacrificial Bull', 'bullFlaeche', [[340, 340, 340], 40, null]);
gleich('Goldify richtet sich nach dem aktuellen Level der Creature', 'goldify', [[false, 0], [false, 5], [true, 0]]);
gleich('Warrior of Teocuilatl negiert die ganze Karte auf der Creature, auch nicht negierbaren Schaden (Nr. 92)', 'warrior', [[1, 120], [1, 120]]);
gleich('Pharaohs Pflichtopfer endet auch bei ungültigen Antworten', 'pharaoh', ['||', 0]);
gleich('Living Illusion ist nur mit einer passenden Creature im Deck spielbar', 'illusion', [[false, true], [true, false]]);
