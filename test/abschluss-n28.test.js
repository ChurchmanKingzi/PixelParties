'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n28.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n28.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Javelin Throw: besiegt Booby Trap den Werfer, liegt das geworfene Artifact nur einmal in der Ablage', 'speerDoppelt', [0, ["Blade of the Swamp Witch", "Javelin Throw", "Warhorse"]]);
gleich('Friedhelm wirkt Weapon Storm aus dem Deck: nach der ersten Karte darf er aufhören; das „you may" von Thieving Strike darf er ablehnen', 'friedhelmFertig', [[340, 3, 2], [250, 3, 2]]);
gleich('Truth-Seeing Eye gilt auch für Attacks mit eigener Zielwahl (Ricochet, Ultimate Destroyer Punch, Midnight Assault)', 'augeRicochet', [true, true, true, false, false, false]);
gleich('Übernommener Hero: sein eigenes Truth-Seeing Eye zählt, nicht das des eigenen Heroes auf demselben Platz', 'augeGeliehen', [true, false]);
gleich('Sword in a Bottle: Umleiter werden einmal gefragt, und das Truth-Seeing Eye des Angreifers verhindert die Umleitung', 'flascheUmleitung', [[1, 360], [1, 360]]);
gleich('Clone: die Kopie von Weapon Storm fragt neu, was abgelegt wird, und trifft dasselbe Ziel; ohne etwas zum Ablegen gibt es kein Angebot', 'klonWaffensturm', [[290, 1], [360, 0]]);
gleich('Clone: die Kopie von Ricochet trifft auch die Ziele, die der Gegner gewählt hatte; Duel wird nicht gegen einen anderen Hero kopiert', 'klonZiele', [1, [[396, 360, 390], [320, 380, 394]], 0, [0, 400, 400]]);
gleich('Backstab führt ein Hero des Gegners aus: Nieht, Friedhelm und Taio bieten es nicht an, Invisibility Cloaks freie Ersatz-Action schon', 'backstabAngebot', [false, false, false, true]);
gleich('Übernommener Friedhelm bzw. Sol Rym: eine Action des eigenen Heroes auf demselben Platz verbraucht seine nicht', 'gleicherPlatz', [[0, 1], [0, 1]]);
gleich('Heart-Shaped Bow hält nur gegnerische Surprises auf, Phalanx Pike alle: Attack auf ein eigenes Ziel und Backstab mit dem Träger', 'bogenEigene', [[1, 0, 1], [0, 0, 0]]);
gleich('Schadensvorschau: der Bonus erhöht nur die Schadenszahl, nicht gleiche Zahlen in Rechnung, Gift oder „je Creature"', 'vorschau', ["Deal 100 (50+50) damage (1 × 50).", "Deal 80 (30+50) base ATK damage. Poison target (1 stack = 30 dmg/turn).", "Deal 40 (ATK) + 50 × 0 Creatures = 90 (40+50) damage to a target."]);
gleich('Weapon Storm und Quick Attack mit einem übernommenen Hero starten an ihm, nicht am eigenen Hero auf demselben Platz', 'startGeliehen', [["play_weapon_barrage", 1], ["play_ram_animation", 1]]);
