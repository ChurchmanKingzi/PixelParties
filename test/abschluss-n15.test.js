'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n15.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n15.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Traveler from the Future: jede Kopie der Starthand wird zum Beschwören angeboten, auch wenn die vorige schon auf dem Brett liegt; Anti Intruder System ebenso', 'starthandKopien', [[1, 1, 0], [2, 2, 0], [4, 4, 0], [0, 0, 0]]);
gleich('Magic Mirror: spiegelt er Love Shot oder Finders Keepers, bleibt eine dabei gezogene echte Karte gleichen Namens auf der Hand', 'spiegelZieht', [["Love Shot", 2, 2, true], ["Bird", 1, 1, true]]);
gleich('Quest of the Chosen One: auf einen Hero ohne Abilities gezogen, wirft sie in der Main Phase nicht die Abilities des Wirkers ab, und dort leuchten nur Heroes mit Abilities', 'questZiel', [[2, 1, [0], 3, ["", "", ""], true], [3, 1, [0, 1, 2], 3, ["", "Quest of the Chosen One", ""], false], [2, 0, [0], 0, ["Quest of the Chosen One", "", ""], false]]);
gleich('Ghostly Warning und Atta: „in spite of any negative status effects" gilt auch für Blinded und Androphobia — der zurückkehrende Spell darf gegnerische Ziele wählen', 'geistGeblendet', [[null, 3, [1, 0]], ["blinded", 3, [1, 0]], ["androphobia", 3, [1, 0]], ["Atta, Speaker of Desires", 3]]);
gleich('„You may then immediately …" bleibt ablehnbar, auch wenn der Spell erzwungen gewirkt wird (Time Distortion, Ghostly Warning): Finders Keepers, Spider Dance', 'freiwilligBleibt', [["Finders Keepers", [["Finders Keepers", true]]], ["Spider Dance", [["Spider Dance", true]]]]);
gleich('Omikron: Dauerwirkungen seiner Illusion gelten, sobald die Negation endet (Royal Corgi: Handlimit 10, Doomed Town Guard: Schutzschirm)', 'illusionDauer', [[7, 10], [true, true], [false, true]]);
gleich('Frolake: unter einer Hand- oder Ziehsperre (Navigation 1/2) sagt die Frage, dass gerade nicht gezogen wird', 'frolakeSperre', ["You cannot draw cards right now! You may still discard any number of cards. (4 in hand)", "Discard any number of cards, then draw until you have 4. (5 in hand)"]);
