'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-w.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-w.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Coffee, Attack mit Legendary Sword of a Barbarian King, Compulsory Body Swap: nimmt die gewährte Creature den Platz einer anderen ein (Deepsea-Tausch, Suspicious Monster), geht die gewährende Karte normal in die Ablage', 'aeussereBleibt', [["Coffee", "Suspicious Monster", true, 1, 2], ["Coffee", "Deepsea Skeleton", true, 1, 2], ["Coffee", "500 Piranhas in a Monster Suit", true, 1, 2], ["Attack", "Suspicious Monster", true, 1, 2], ["Attack", "Deepsea Skeleton", true, 1, 2], ["Attack", "500 Piranhas in a Monster Suit", true, 1, 2], ["Compulsory Body Swap", "Suspicious Monster", true, 1, 2], ["Compulsory Body Swap", "Deepsea Skeleton", true, 1, 2], ["Compulsory Body Swap", "500 Piranhas in a Monster Suit", true, 1, 2]]);
gleich('Compulsory Body Swap bietet sich in seiner eigenen Folgeaktion nie selbst an, auch nicht als Zusatzaktion gewirkt (Coffee, You are the Chosen One!!!)', 'tauschNichtEndlos', [["Coffee", 0], ["You are the Chosen One!!!", 0]]);
gleich('Taio: eine Folgekarte, die sich anlegt (Alliance, Dichotomy of Luna and Tempeste) oder auf die Hand zurückkehrt (Rocket Fist), entscheidet nur über sich selbst; die auslösende Karte geht in die Ablage', 'taioFolgekarte', [["Fire Bolts", "Alliance", ["Quick Attack"], ["Fire Bolts"], true], ["Attack", "Dichotomy of Luna and Tempeste", ["Quick Attack"], ["Attack"], true], ["Burning Finger", "Rocket Fist", ["Rocket Fist", "Quick Attack"], ["Burning Finger"], false]]);
gleich('Live Show, The Light Brigade Marches als Zusatzaktion: weder die Karte selbst noch die Karte, die sie gewährt, ist wählbar', 'keineEigeneKarte', [["Coffee", "Live Show", ["Bird", "Cute Bird"], 1, 1], ["You are the Chosen One!!!", "Live Show", ["Bird", "Cute Bird"], 1, 1], ["Coffee", "The Light Brigade Marches", ["Bird", "Cute Bird"], 1, 1], ["You are the Chosen One!!!", "The Light Brigade Marches", ["Bird", "Cute Bird"], 1, 1]]);
gleich('Pollution Tokens als Kosten eines als Zusatzaktion gewirkten Spells (Null Zone): der Spell ist keine Handkarte mehr — 2 Token, Handlimit 5, 7 weitere Karten: 2 Löschungen', 'tokenKosten', [["Coffee", 2, 5, false], ["You are the Chosen One!!!", 2, 5, false], ["Learning", 2, 5, false]]);
gleich('Acid Rain: ein als Zusatzaktion gewirkter Spell zählt nicht als Handkarte, bezahlt sich nie selbst, und der Spell, der Acid Rain ins Spiel brachte, wird nicht bestraft', 'saurerRegen', [0, [], [["Acid Rain"], 0]]);
gleich('Learning: eine Karte, die sich selbst früh ablegt (Mass Multiplication, Live Show), liegt danach genau einmal in der Ablage; ein von Ghostly Warning negierter Spell wird gelöscht', 'lernen', [["Mass Multiplication", 1, 1], ["Live Show", 1, 1], [["Fire Bolts"], ["Icebolt"]]]);
gleich('Finders Keepers, Cell Escape u. a. legen als Zusatzaktion nur sich selbst früh ab; die Karte, die sie gewährt, löst noch auf und liegt nicht in der Ablage', 'fruehAblegen', [["Finders Keepers", ["Finders Keepers"], 1, true]]);
gleich('Guardian Beast Hu, Ellie, Cute Familiar: führt ein Hero die gewährte Action aus, ist ER der Angreifer (Booby Trap, Frost Rune) und „the user" (Hand of Death), nicht die Creature', 'heldGreiftAn', [["Hu", "Booby Trap", true, false, false, 860], ["Hu", "Frost Rune", true, false, true, 900], ["Ellie", "Booby Trap", true, false, false, 850], ["Ellie", "Frost Rune", true, false, false, 875], ["Familiar", "Booby Trap", true, false, false, 860], ["Familiar", "Frost Rune", true, false, true, 900], true]);
gleich('Skeleton Wizard wirkt Live Show und hat eine zweite auf der Hand: nur die gewirkte geht in die Ablage; Cooldin: eine von Lunar Eclipse negierte Area wird gelöscht', 'weitereWege', [[["Live Show", "Quick Attack", "Heal"], ["Live Show"], 2], [[], ["Slippery Ice"], []]]);
gleich('Archibald wirkt eine abgeworfene Karte aus der Ablage: Meditation mischt sich nicht selbst ins Deck, ein von Ghostly Warning negierter Spell wird gelöscht', 'archibald', [["Meditation", ["Fireball"], 1, false, true], ["Icebolt", null, 1, false, true]]);
