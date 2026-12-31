'use strict';
// Die sechs schweren Fehler der Pool-Prüfung vom 31.12.2026, gespielt als kleine Partien (`schwere-funde.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'schwere-funde.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
// [Ability, negiert?, Heilung beim Tod des Bird, Gold zum nächsten Zug, Ability-Instanzen auf dem Brett]
gleich('Eine beim Anlegen negierte Ability (Flesh-Eating Swarm Trap) wirkt nicht aus der Ablage weiter', 'negierteAbility', [['Magic Arts', true, 0, 4, 1], ['Wealth', true, 0, 4, 1], ['Wealth', false, 0, 8, 2], ['Cannibalism', true, 0, 4, 1], ['Cannibalism', false, 40, 4, 2]]);
const W = 'Waflav, the Metamorphing Monstrosity';
gleich('The Throne Robber und Waflav wechseln auch als übernommener Hero ganz: neue Form mit ihren Passiven, Instanz mit neuem Namen', 'formGestohlen', [[true, true, 100], [W, W], [true, true, 100], [W, W]]);
// je Gestalt: zurückverwandelt?, Stempel am eigenen Hero / am Shapeshifter (während der Gestalt), dann beide nach dem Ablauf. Stellen: Einzelziel, Aktionsgrenze, Level-Freiheit, Immunität
gleich('Ein übernommener Shapeshifter stempelt sich selbst, nicht den eigenen Hero am gleichen Platz; nach dem Ablauf ist beides sauber', 'gestaltGestohlen', ['1000', '0100', '0010', '0001'].map(s => [true, '0000', s, '0000', '0000']));
gleich('Initiation Ritual: verlässt die angelegte Hero-Karte den Träger, gehen alle ihre Stempel und ATK-/HP-Boni mit', 'ritualVerlust', ['Beato', 'Beato', 'Ida', 'Grand Inquisitor Karian', 'Rescued Damsel Cecilia', 'Friedhelm', 'Taio', 'Toras', 'Fiedel', 'Future Tech Mecha Pilot Heinz', 'Broghan'].map(n => [n, true, true]));
gleich('Der Name einer gezogenen Karte geht nicht an den Gegner (Aktionslog), das Protokoll des Servers behält ihn', 'ziehenGeheim', [true, 1, 1, false, 'Icebolt']);
// [Karte, ohne Crown, mit Crown]
gleich('Crown of The Emperor: die negierte Karte wirkt für den Rest des Zuges wirklich nicht', 'kroneNegiert', [['Interference', 0, 80], ['Energy Aura', 0, 150], ['Smug Coin', 1, 0], ['Stoneskin', false, true], ['Petrification Break', false, true],
  ['Communication Device', true, false], ['Shipwrecked', true, false], ['Diver Helmet', true, false], ['Terror', true, false], ['Jungle Wall', true, false], ['The White Eye', true, false]]);
