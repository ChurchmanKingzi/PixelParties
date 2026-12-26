'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n07.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n07.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Arrow Slit antwortet nur auf „Arrow" Artifacts: nicht auf Magic Topaz (der sonst doppelt wirkt und zweimal vorliegt)', 'slitTopaz', [1, false, 120]);
gleich('Breakthrough und Mine! Mine! Mine! nehmen nach der Wahl Pfeile ohne Schadensbezug (Rainbow\'s Arrow, Racket Arrow)', 'pfeileOhneTarget', [[1, 3, "Bird"], [2, 1, ""], [1, 4, "Bird"], [2, 2, ""]]);
gleich('You! Help! und Blood Rock richten beim Spielen keinen Schaden an: Angelfeather Arrow wird nicht angeboten (an Expedition schon, Entscheidung 216), Rainbow\'s Arrow erst nach der Wahl', 'pfeileOhneSchaden', [["You! Help!", true, 1, false, false], ["You! Help!", true, 0, true, true], ["Expedition", false, 1, false, false], ["Expedition", true, 0, true, true], ["Blood Rock", true, 1, false, false], ["Blood Rock", true, 1, false, false]]);
gleich('Muscle Training und Unlikely Encounter, denen Rainbow\'s Arrow die Karte aus dem Deck wegzieht, sind gespielt und kommen nicht zurück auf die Hand', 'pfeilKeinAbbruch', [[false, true, true], [false, true, true]]);
gleich('Attack als Zusatzaktion (Overflowing Chalice) und über Love Shot: erst das Ziel, dann die Pfeile — ein Abbruch der Zielwahl kostet keinen Pfeil', 'sofortPfeile', [["Overflowing Chalice", 0, true, false, false, 120], ["Love Shot", 0, true, false, false, 120], ["Overflowing Chalice", 1, "nie", true, true, 0], ["Love Shot", 1, "nie", true, true, 0]]);
gleich('The Eighth Circle of Hell, Intrude, Cybug CENTIPEDE: das Mitziehen ist selbst ein Zug durch einen Effekt — sein Gegner darf darauf mit einer Eighth bzw. CENTIPEDE antworten', 'circleZug', [[1, 0], [6, 3], 0, 1, [3, 2], ["1The Eighth Circle of Hell", "1Intrude", "0The Eighth Circle of Hell"], [4, 2], 0, [0, 2], ""]);
gleich('The Third Circle of Hell: die gewählte Area wird direkt gespielt und kommt nie auf die Hand (Skeleton Demon schweigt); bei mehreren möglichen Heroes wird der Wirker gewählt', 'drittesKreisSpiel', [[["The Fourth Circle of Hell"], 0, 0, 1, 6, 3], [["The Fourth Circle of Hell"], 0, 1, 1, 6, 3]]);
gleich('Golden Arrow wird nur angeboten, wenn die Attack genau 1 Ziel trifft (Whirlwind Strike, Ricochet, Ultimate Destroyer Punch: nicht)', 'goldenEinZiel', [["Whirlwind Strike", 0, 0], ["Whirlwind Strike", 0, 0], ["Whirlwind Strike", 1, 6], ["Ricochet", 0, 0], ["Ultimate Destroyer Punch", 0, 0]]);
gleich('Pfeile, Darges Bonus und Elixir of Strength gehören zum Schaden, den Johanna halbiert und den Brachion, Mean Cute Cat & Co. in ihrer Frage nennen; er kommt am Ersatzziel nicht noch einmal dazu', 'pfeilUmleiter', [["Angelfeather Arrow", "Zam", 60, 60, null, -5, false, ["60", "120"]], ["Angelfeather Arrow", "Zam", 0, 0, 120, -5, false, ["120", "1"]], ["Angelfeather Arrow", "Bow", 85, 85, null, -5, false, ["85", "170"]], ["Angelfeather Arrow", "Bow", 0, 0, 170, -5, false, ["170", "1"]], ["Golden Arrow", "Zam", 30, 30, null, 6, true, ["30", "60"]], ["Golden Arrow", "Zam", 0, 0, 60, 6, true, ["60", "1"]], ["Flame Arrow", 1, 110, 220, null, -5, false, ["220", "110"]], ["Flame Arrow", 1, 0, 0, 220, -5, false, ["220", "1"]]]);
gleich('Wird der Schaden auf eine Creature umgelenkt (Gigantisaur Brachion, Mean Cute Cat), gelten Burn und Poison der Pfeile und der Freeze von Elixir of Cold nur dem gewählten Hero', 'pfeilStatusUmgeleitet', [["Flame Arrow", "burned", "", 0], ["Poisoned Arrow", "poisoned", "", 0], ["Hydra Blood Arrow", "poisoned", "", 0], ["Elixir of Cold", "frozen", "", 0], ["Flame Arrow", "burned", "", 70], ["Poisoned Arrow", "poisoned", "", 70], ["Hydra Blood Arrow", "poisoned", "", 0], ["Elixir of Cold", "frozen", "", 60]]);
gleich('Gigantisaur Raptoren holt King Trex auch bei vollem Brett: er nimmt den Platz des geopferten Gigantisaurs; eine zweite Kopie bleibt auf der Hand', 'raptorenTrex', [["Gigantisaur King Trex", "Bird", 1, ["Gigantisaur Raptoren"]], 4, ["Gigantisaur Raptoren", "Gigantisaur King Trex", 1, ["Gigantisaur Stegon"]]]);
