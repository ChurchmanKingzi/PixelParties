'use strict';
// Regelentscheidungen vom 1.1.2027 (Reactions, Kette, Magic Mirror). Kleine Partien (`regeln-runde4.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'regeln-runde4.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Eine Reaction antwortet nur auf die oberste Karte der Kette (Tool Freezer wird nicht noch einmal angeboten)', 'oberste', { false: [0, 1], true: [0, 1] });
gleich('Pfeile lassen sich weiter auf der eigenen Attack stapeln', 'pfeile', [0, true, 'burned']);
gleich('Front Soldier gegen Burning Fuse kostet die Hauptaktion nicht', 'hauptaktion', [0, 3, true, 0]);
gleich('Nimmt Front Soldier die letzte Zone, fizzelt die Creature in die Ablage und die Action ist verbraucht', 'letzteZone', [0, 'Front Soldier', true, false, 4]);
gleich('Magic Mirror kopiert Surprises und Reactions, ohne eine Karte zu hinterlassen [HP, Status, Karten]', 'spiegel', {
  'Booby Trap': [0, [650, 900, 100], '', 0], 'Frost Rune': [0, [750, 900, 100], 'frozen', 0], 'Tharxian Horse': [0, [600, 900, 100], '', 0], 'Crimson Web': [0, [750, 900, 100], 'webbed', 0],
  Fireshield: [0, [600, 900, 100], '', 0], 'Corpse Explosion': [0, [850, 850, 0], '', 0], 'Nasty Prank': [0, [750, 900, 100], 'pranked', 0] });
gleich('Reverse Prism: Anti-Magnet, Challenge und Martyry lenken die Wahl des Gegners um', 'prisma', Object.fromEntries(['Anti-Magnet', 'Challenge', 'Martyry'].map(n => [n, [0, [900, 750, 900]]])));
gleich('Jumpscare betäubt auch, wenn der Auslöser danach negiert wird', 'jumpscare', [0, [900, 900, 900], 'stunned']);
gleich('Der Rückstoß von Fireshield löst Booby Trap aus, Punch in the Box (Potion) nicht', 'rueckstoss', { Fireshield: ['', 650], 'Punch in the Box': ['Booby Trap', 750] });
