'use strict';
// Testrunde 5 (1.1.2027): Funde im Duell. Kleine Partien (`regeln-runde5.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'regeln-runde5.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Deepsea-Tausch: nimmt Front Soldier die freigemachte Zone, geht die Creature in die Ablage, nicht auf die Hand', 'opferZone', [0, 'Front Soldier', true, false]);
gleich('Magic Mirror: die Kopie einer Surprise kostet keine Wisdom-Abwürfe', 'spiegel', { 'Spike Trap': [0, 4], 'Frost Rune': [0, 4] });
gleich('Castling gegen Cataclysm hält das Freeze eines dabei besiegten Heli Troopers nicht auf', 'fremderStatus', [0, 900, 'frozen']);
gleich('Defending the Gate gegen Bomb Arrow lässt die Attack selbst durch', 'torJeKarte', [0, 810]);
gleich('Preserving Puppet Vinny fragt nur gegen Fireball, nicht gegen die eigene Golden Wings', 'golden', [0, 1, 900]);
gleich('Emergency Spell Armor rettet auch vor Rockfall', 'armor', [0, 1, 1]);
gleich('Nach Lockes Effekt gilt Locke nicht weiter als wirkende Karte', 'quelle', [true, null]);
gleich('Hulijing: die Änderung des HP-Maximums gilt nach dem Zurückverwandeln für sein eigenes (400 + 380)', 'hulijing', [200, 500, 200, 780]);
gleich('Umsetzen auf derselben Seite ist keine Übernahme, Übernehmen keine Beschwörung (Sentient Bomb Golems)', 'umsetzen', [0, 1, true, false]);
gleich('Nach Bamboo Shield bieten Johanna und Gigantisaur Brachion keine Umleitung an', 'umleiten', [0, 0, [900, 900]]);
gleich('Ein Nein zu Preserving Puppet Vinny gilt genau der einen Karte', 'vinny', [1, 2]);
gleich('Bamboo Shield wird gegen Petrifier (kein Schaden) nicht angeboten', 'schadenlos', [0, 'stunned']);
gleich('Alchemic Journal: die gesuchte Potion ist auf der Hand erfasst', 'instanz', [2, 2]);
gleich('Smug Coin und Elixir of Rage retten auch vor Schaden, der nicht gesenkt oder negiert werden kann (Surefire Shot lässt keine Reaction zu)', 'mindestens1', {
  'Rockfall+Smug Coin': [1, 80, true], 'Rockfall+Elixir of Rage': [1, 139, true], 'Acid Vial+Smug Coin': [1, 80, true], 'Acid Vial+Elixir of Rage': [1, 139, true],
  'Surefire Shot+Smug Coin': [1, 80, true], 'Surefire Shot+Elixir of Rage': [0, 80, false] });
gleich('Aquatic Shield auf 0: Poison und Stun derselben Karte treffen trotzdem', 'aquatic', { 'Blow of the Venom Snake': [0, 900, 'poisoned'], 'Heavy Hit': [0, 900, 'stunned'] });
gleich('Reverse Trap negiert auch die Kopie einer Reaction; eine Karte zum Nehmen gibt es nicht', 'umkehrKopie', [0, 0, 1, [], 750]);
gleich('Balloons wird gegen die Kopie von Magic Mirror nicht angeboten', 'ballons', [0, 0, 780, 'frozen']);
