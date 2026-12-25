'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n09.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n09.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Cybugs: liegt der Treibstoff auf der Hand UND im Deck, wählt der Spieler, welche Kopie gelöscht wird; ohne zweite Quelle keine Frage', 'cybugTreibstoff', [[1, 1, 0, ["Wheels"]], [1, 0, 1, ["Wheels"]], [0, 0, 0, ["Wheels"]]]);
gleich('Lunar Eclipse: auch zwischen gleichnamigen „Lunatic Cycle"-Karten an verschiedenen Heroes wählt der Spieler, welcher seine verliert; am selben Hero keine Frage', 'eclipseGleicherMond', [[1, ["Lunatic Cycle - Full Moon", ""]], [0, ["Lunatic Cycle - Full Moon", ""]]]);
gleich('Lunatic Golem ab 4 Cycles: nur der Schaden am Hero wird negiert, Freeze von Icebolt und der Stun von Neurotoxic Mut-Ant kommen an', 'golemNurSchaden', [[400, true], [400, true]]);
gleich('War Counselors neben Minocrete: Auswahl, Zielwahl und Thebinxans Ansage nennen den verdoppelten, gedeckelten Schaden, der dann auch ankommt', 'counselorAnzeige', ["🔥 Deal 300 damage", "Deal 300 (220+80) damage — 5 × your 44 Gold.", "🔥 Strike! (300)", 600, "⚔️ Gon, the Frostbringer — 300", "Deal 300 (180+120) damage — Gon, the Frostbringer's Attack stat.", "⚔️ Strike! (300)", 300, ", all your targets take 100 damage.", 200]);
gleich('Calamitusk: Ruin Mourners Rabatt gilt nur „in your hand": mit Summoning Magic 2 ist nur die Handkopie beschwörbar, die Kopie im Deck erst mit Stufe 3', 'calaMournerDeck', [["Chaorc Cannon Fodder@deck", "Chaorc Ruin Mourner@hand"], "Chaorc Ruin Mourner", ["Chaorc Cannon Fodder@deck", "Chaorc Ruin Mourner@hand", "Chaorc Ruin Mourner@deck"], "Chaorc Ruin Mourner"]);
gleich('„Up to N times per turn": Mut-Ant Soldier, Great Immortal Hydra, Hammer Horse, Pyraga, Sparrow und Tryse zeigen ihre restlichen Auslösungen', 'ladungen', [[["support", 3, 3]], [["support", 3, 3]], [["support", 3, 3]], [["support", 4, 4]], 390, [[["hero", 0, 1, 2], ["hero", 1, 2, 2]], 3]]);
