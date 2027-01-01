'use strict';
// Testrunde 6 (1.1.2027): die CPU überlegt auf dem echten Spiel. Kleine Partien gegen sie (`cpu-ueberlegen.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'cpu-ueberlegen.spielweg.js')], { encoding: 'utf-8', timeout: 180000 });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Spectral Armor der CPU halbiert Burn, statt ihn verschwinden zu lassen [HP, dasselbe Hero-Objekt, hat simuliert]', 'armor', [270, true, true]);
gleich('The Root of all Evil: ein Abwurf der CPU löscht genau eine Creature [Hand, Ablage, gelöscht]', 'wurzel', [3, 4, 1]);
gleich('gedachter Schaden löst Salt Worm und Salt Shark nicht aus [getroffen, Warteschlange, unverändert]', 'salt', [2, 0, true]);
gleich('Control Monitors wird gegen Magnetic Glove der CPU angeboten, noch in derselben Main Phase', 'monitors', [true, 2]);
gleich('Heirloom Flower Rose wirkt gegen den Angriff der CPU [Bloom Counter, HP des Angreifers]', 'rose', [1, 360]);
gleich('ein nur erwogener Flächenschlag macht niemanden todgeweiht: kein zweiter Albrecht [Creatures im Gedanken, Vormerkungen, Schlag im Schlag erbt, gespielt]', 'todgeweiht', [0, 0, true, false]);
gleich('die CPU besiegt ihren letzten Hero nicht selbst; eine harmlose Alternative spielt sie [lebt, gespielt]', 'selbst', {
  'Fire Bolts 50': [true, ''], 'Cataclysm 100': [true, ''], 'Alluring Light 40': [true, ''], 'Fire Bolts+Bird 50': [true, 'Bird,Fire Bolts'], 'Fire Bolts 300': [true, 'Fire Bolts'] });
gleich('Cold Coffin und Forbidden Curse of Aging der CPU treffen den Gegner', 'coffin', { 'Cold Coffin': [0], 'Forbidden Curse of Aging': [0] });
gleich('Doctor Fester lässt bluten, Ghoul Guard und Sacred Cattle wählen richtig', 'festers', [1, ['equip-1-1'], ['equip-1-1'], ['hero-0-0']]);
gleich('Shamanic Curse nur, wenn die höhere Stufe den Spell verhindert [noch auf der Hand, Schaden genommen]', 'curse', { 2: [false, false], 3: [true, true] });
gleich('die Vorausschau kennt Hand, verdeckte Surprises und Deckreihenfolge nicht [unabhängig vom echten Stand, verschiedene Würfe, zurückgesetzt]', 'verdeckt', [true, true, true]);
