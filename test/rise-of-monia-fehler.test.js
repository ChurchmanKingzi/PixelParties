'use strict';
// Schwere Fehler aus dem Playtest des Sets „Rise of Monia" (22.12.2026). Echte Handler in `rise-of-monia-fehler.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'rise-of-monia-fehler.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const FAELLE = [
  ['finalTrial', 'The Final Trial: eine Zusatzaktion davor zählt als Aktion', { erste: true, nachZusatzaktion: false }],
  ['performanceToughness', 'Performance auf Toughness: erst HP, dann 50 Schaden — kein Zwischentod', { hp: 100, besiegt: false }],
  ['bunny', 'Cute Bunny zieht bei zwei Karten in einem Vorgang, nicht bei einer', { zwei: { hand: 2, ablage: 2 }, eine: { hand: 2, ablage: 1 } }],
  ['liberation', 'Liberation holt nur Creatures zurück', { creature: true, fluch: false }],
  ['extraLeben', 'Trial of Coolness: Extra Life rettet auch, wenn alle Helden in einem Schlag fallen', { hp: [0, 400, 0], ende: 0 }],
  ['ohneExtraLeben', 'ohne Extra Life endet die Partie genau einmal', { ende: 1 }],
  ['phoenixGhazma', 'Cute Phoenix verdoppelt sich nicht, wenn er gelöscht statt abgelegt wurde', { zone: ['Cute Phoenix'], anzahl: 1 }],
  ['insel', 'Flying Island: die richtige Creature fällt, Cute Bird fragt nicht für eine verschwindende Zone', { basis: 'support', insel: 'discard', zonen: 3, fragen: 0, hand: 2, phoenixe: 1 }],
  ['moeShieldEinmal', 'MOE Shield fragt je Karte nur einmal', { fragen: 1 }],
  ['cloudPillow', 'Cloud Pillow trifft die gewählte Creature, nicht die am gleichen Platz gegenüber', { angeboten: true, eigen: false, fremd: true }],
  ['singingKappa', 'Singing: die Kosten der gewählten Creature werden bezahlt', { angebot: ['equip-1-0-0'], kappa: 'discard', ablageB: ['Rebelliokai Camouflaged Kappa'] }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });
