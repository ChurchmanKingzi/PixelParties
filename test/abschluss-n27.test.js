'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n27.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n27.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Secret Spell Book holt eine Creature zurück, die sich selbst beim Gegner hingelegt hat (Plant Golem): mit Platzwahl umgesetzt, ohne sie liegt sie heil drüben und handelt für mich', 'buchHoltGolem', [[[["", "", ""], ["Plant Golem", "", ""], ["", "", ""]], [["", "", ""], ["", "", ""], ["", "", ""]], [true, true, 1, 0]], [[["", "", ""], ["", "", ""], ["", "", ""]], [["", "Plant Golem", ""], ["", "", ""], ["", "", ""]], [false, true, 0, 1]], [[["", "", ""], ["Plant Golem", "", ""], ["", "", ""]], [["", "", ""], ["", "", ""], ["", "", ""]], [true, true, 1, 0]], [[["", "", ""], ["", "", ""], ["", "", ""]], [["", "Plant Golem", ""], ["", "", ""], ["", "", ""]], [false, true, 0, 1]]]);
gleich('Der Kontrollwechsel ohne Umsetzen fragt Cool Rescuer Monia; hat sie bezahlt, bleibt die Creature auch nach abgewehrtem Umsetzen beim Gegner', 'buchUndMonia', [[1, 1, ""], [1, 1, ""]]);
gleich('Rescue Mission ohne Umsetzen: dieselben Regeln (Plant Golem bleibt heil, keine zweite Rosie unter einer Kontrolle)', 'rettungAmPlatz', [["", "Plant Golem", ""], [1, 0], false, 1]);
gleich('Garius, Suspicious Monster und Warrior of Teocuilatl: eine vom Gegner hingelegte Elusive Hind wird geopfert, der Ersatz kommt in genau diese Zone', 'tauschMitHirschkuh', [[["", "Bomb Mite", ""], ["", "", ""]], [["", "Suspicious Monster", ""], ["", "", ""]], [["", "Warrior of Teocuilatl", ""], ["", "", ""]]]);
gleich('Cats of the Pharaoh aus der Ablage ist eine Zusatz-Action des Heroes (Pharaoh bekommt seinen Counter); auch eine negierte Beschwörung sperrt danach das Suchen', 'katzenZusatzaktion', [["Cats of the Pharaoh", 1, true], ["", 1, true]]);
gleich('„All targets on the board": das Gift des Leprochaun Token, die Fläche der Spawn Mother und Lunas Firewall treffen auch Puppets', 'puppetsSindZiele', [[true, true, true], 500, [true, true, true]]);
gleich('Looming Threat ist gesperrt, solange gegnerische Arcane Eyes die ganze Hand aufdecken', 'loomingUnterAugen', [["Arcane Eyes", false, 3], ["Bird", true, 2]]);
gleich('Divine Gift of the Deepsea bietet keine Creature-Tokens an (sie kommen nie auf die Hand)', 'deepseaOhneTokens', [[false, [], ["Leprochaun Token", "", ""]], [true, [["equip-0-0-1"]], ["Leprochaun Token", "Bomb Mite", ""]]]);
gleich('Cloud Pillow verlängert ein nur bis Zugende halbiertes Ziel (Cloud in a Bottle) bis in den Gegnerzug; ein zweites Kissen bleibt ausgeschlossen', 'kissenNachWolke', [[true, false], 300]);
gleich('Der Effekt eines in Piggyfied Hero verwandelten Heroes leuchtet nicht mehr', 'schweinLeuchtetNicht', [["Piggyfied Hero", []], ["Bird", [0]]]);
gleich('Disgruntled Forest Warden nennt den wirklichen Schaden: ohne die Hero-Boni von Frog Race Boat, mit der Verdopplung von Spirit of the Ultimate Gun', 'wardenZahl', [["Deal 150 damage to a target.", 250], ["Deal 300 (150+150) damage to a target.", 100]]);
