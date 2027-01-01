'use strict';
// Testrunde 4 (1.1.2027), leichte Funde, dazu die Regel: der Effekt einer besiegten Creature entfällt nur, wenn er auch negiert ist. Kleine Partien (`ketten-feinheiten.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'ketten-feinheiten.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Der Effekt einer besiegten Creature entfällt nur, wenn er negiert ist (Queen of Kings [B] verhindert es) [Creature, HP Ziel]', 'besiegt', {
  'Rolling Boulder false': [0, '-', 400], 'Booby Trap false': [0, '-', 400], 'Rolling Boulder true': [0, '-', 250], 'Booby Trap true': [0, '-', 250] });
gleich('Front Soldier behält seine gewählte Zone im Gegenfenster und kommt nie auf die Hand zurück', 'zone', { 1: [0, [], false], 3: [0, ['012', '01'], false] });
gleich('Ein Front Soldier in der Kette zählt bei Sol Rym als seine Action', 'eineAction', { '-': [], 'Sol Rym, the Thunder Djinn': ['Unguarded Gate'] });
gleich('Verschwindet das letzte Ziel in der Kette, ist die Karte verbraucht', 'ohneZiel', { Disarm: [0, '0:discardPile'], 'Fake Legendary Sword': [0, '0:discardPile'] });
gleich('Elixir of Rage: die Reihenfolge mit einer zweiten Karte ändert nichts [HP, ATK]', 'rage', {
  'Elixir of Rage > Spectral Armor': ['', 25, 125], 'Spectral Armor > Elixir of Rage': ['', 25, 125], 'Elixir of Rage > Inverted Levitation': ['', 250, 50], 'Elixir of Rage > Escape': ['Escape', 1, 149], 'Elixir of Rage': ['', 1, 149] });
gleich('Auch der reine Status einer Surprise löst „is hit by a Spell" aus, genau einmal', 'status', { 'Toxic Trap': [1, 0], 'Frost Rune': [1, 0], 'Crimson Web': [1, 0] });
gleich('Eine negierte Potion löscht die gleichnamige Karte in der Ablage nicht mit', 'potion', [0, '1:discardPile,1:deletedPile']);
gleich('REVENGE!!! und Crash Landing fragen Front Soldier nur einmal', 'doppelt', { 'REVENGE!!!': [0, 1], 'Crash Landing': [0, 1] });
gleich('Monia Bot: „cannot be reduced" gilt der umgeleiteten Attack [erlittener Schaden]', 'stempel', { false: [0, 130], true: [0, 150] });
gleich('Reverse Prism: Anti-Magnet und Challenge lenken die Wahl des Gegners nicht um', 'prisma', [['Anti-Magnet'], 0, [250, 400, 400]]);
gleich('Ein verpuffter Chaorc Ruin Mourner negiert Sacrifice to Divinity nicht', 'mourner', [true, 1, 400]);
gleich('Local Idol antwortet genau auf die zweite Potion, auch mitten in der ersten', 'idol', { 'Punch in the Box > Elixir of Rage': [0, 1], 'Cloud in a Bottle > Punch in the Box > Elixir of Rage': [0, 1], 'Elixir of Rage': [0, 0] });
gleich('Nimmt Hunting die Paraseed, gibt es keine Zonenfrage an ihren Besitzer', 'hunting', [0, 0, true]);
gleich('Cute Camera lässt keinen Rahmen offen', 'kamera', [0, 250, 0]);
