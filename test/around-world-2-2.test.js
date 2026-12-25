'use strict';
// „Around the World 2": die Regel-Entscheidungen des Spielgestalters (23.12.2026), gespielt als kleine Partien (`around-world-2-2.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-2-2.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('„as if you played it from your hand" — The Master\'s Plan antwortet', 'masterPlan', [[true, true, 1], [true, 0, "", 2]]);
gleich('Baihu wählt auch Stunned Ziele, der längere Timer gilt', 'baihu', [[3, true], 400, [3, true]]);
gleich('Ghuanjun nach einem Spell', 'ghuanjun', [[1, 3, true, 3], [0, 4, 4]]);
gleich('Tushu löscht auch gegnerische Scroll Tokens', 'tushu', ["Fireball", "", [], ["Fireball"], true]);
gleich('Champion, the Eye of the Storm vor Smug Coin', 'auge', [[60, "Smug Coin"], [1, ""]]);
gleich('zwei Tempestes — der Spieler wählt, welche er löscht', 'tempeluna', [["Tempeluna", "", "Tempeste"], ["Tempeluna", "Tempeste", ""]]);
gleich('gestohlene Laki löst Luck Counter auch ohne eigenen Tri Fecta/Tri Ad ein; mit Tri fragt nur der Held (einmal)', 'laki', [[1, 0, true, false], [1, 0, true, false], [1, 0, true, false]]);
gleich('Begin the Race! — jeder Held darf ausgelassen werden', 'rennen', [[3, [0, 1, 0], false], [3, [0, 0, 0], true]]);
gleich('auch aus dem Potion Deck gespielte Potions zählen (Colored Snow, Potion Launcher) — die nächste ist die zweite für Local Idol; der Effekt einer Sparrow-Potion-Creature zählt nicht', 'zaehlung', [0, 1, 2, 2]);
gleich('Spice Mortar — die Potion ist Pflicht, und nur eine der obersten 10', 'moerser', [["Bird", "Magnetic Potion"], ["Bird", "Magnetic Potion"], ["Bird", "Magnetic Potion"]]);
gleich('Colored Snow — Creature beschwören, Spell wirken, Artifact spielen, jeweils mit Kosten; Unmögliches wird gelöscht', 'schnee', [["Bird", 1, false, false, 24, true], ["Blue-Ice Dragon", 1, false, false, 24, [["Blue-Ice Dragon", "", "Bird"], 1]], ["Blue-Ice Dragon", 1, false, true, 24, 0], ["Icebolt", 1, true, false, 24, 280], ["Treasure Chest", 1, true, false, 34, 1], ["Snake Race Boat", 1, false, false, 12, true], ["Snake Race Boat", 1, false, true, 4, 0], ["Fireball", 1, false, true, 24, 0]]);
gleich('Nimble Monkee reserviert ihre Zone; Criminal Monkee kann an die Bezahlung nur gekettet werden, wenn noch eine andere frei ist', 'nimble', [[["Nimble Monkee"], 4, ["Criminal Monkee", "Quick Attack"]], [["Nimble Monkee", "Criminal Monkee"], 0, ["Quick Attack"]]]);
gleich('Dive Bomblebee darf die gegnerische Area wählen — sie geht unter das Deck', 'bomblebee', [1, [], "Gloomy Village"]);
gleich('zwei Rider Wargs — nur einer reagiert, danach gilt die Creature als geopfert (auch für Core Explosion)', 'rider', [1, ["Chaorc Rider Warg"], 80]);
gleich('Calamitusk — das eigene Opfer senkt Ruin Mourner schon für die Aktivierbarkeit', 'calamitusk', [[["Chaorc Ruin Mourner"], 1], [["Bird"], 0]]);
gleich('Cannon Fodder, frisch: opferbar; negiert: nicht', 'fodder', [1, 0]);
gleich('unter Moana gilt der Kontrolleur der CREATURE (Trumpet am übernommenen Helden schießt für den, der sie führt); an einem geliehenen Helden angelegt gehört sie dem Übernehmer', 'moana', [[0, [0]], [1, [1]], [1, 0, true]]);
gleich('nur der Schaden wird umgeleitet → Freeze/Stun treffen das ursprüngliche Ziel (Hero und Creature); Martyry leitet alles um → der Neue nimmt beides', 'umleiten', [[[200, []], [100, ["frozen"]], ["voll", false]], [[200, []], [100, ["stunned"]], ["voll", false]], [[200, []], [100, []], [150, true]], [[220, ["frozen"]], [100, []], ["voll", false]], [[100, []], [220, ["frozen"]], ["voll", false]]]);
gleich('ein negierter Treffer (Idej Projection, Homerun!, Accidental Dodge) löst keine Treffer-Effekte des Angreifers aus; ohne Negation schon', 'negiert', [["", [[true, 1], [true, 1], [true, 2]]], ["Projection", [[false, 0], [false, 0], [false, 0]]], ["Homerun!", [[false, 0], [false, 0], [false, 0]]], ["Accidental Dodge", [[false, 0], [false, 0], [false, 0]]]]);
gleich('Kogarasu zählt auch den Spell, den der Hero vor dem Ausrüsten gewirkt hat; ohne Schwert bleibt der zweite erlaubt', 'kogarasu', [[["Idej Sword - Kogarasu"], 1], [[], 0]]);
gleich('Koperniko — Suche durch ein Artifact: Zusatzkarte; durch eine Attack (Unlikely Encounter): nein', 'koperniko', [[true, ["Quick Attack", "Bird", "Cute Bird"]], [false, ["Unlikely Encounter", "Quick Attack"]]]);
gleich('The Sacred Jewel — „No": gespielt, ohne Wirkung in die Ablage; „Yes": beide ziehen', 'jewel', [[1, 0, ["The Sacred Jewel"]], [2, 1, ["The Sacred Jewel"]]]);
gleich('Terror Tengu — alles auf einmal wählen, gleichzeitig beschwören (Oni zählt die Ablage VOR der Entnahme), dann Zugende; ein zweiter Tengu beendet den Zug nicht zu früh', 'tengu', [[["Terror Tengu", "Backup Bakus", "Camouflaged Kappa", "Oblivious Oni"], 4, true, 2, 1], [["Terror Tengu"], null, true, 1, 0], [["Terror Tengu", "Terror Tengu", "Backup Bakus", "Camouflaged Kappa"], 4, true, 2, 2]]);
gleich('Pollution Piranha auf die Hand zurück: sie selbst ist nicht löschbar; ohne andere Karte entfällt das Löschen', 'piranha', [[["Pollution Piranha"], null, []], [["Pollution Piranha"], ["Bird"], ["Bird"]], [["Pollution Piranha", "Pollution Piranha"], ["Bird", "Pollution Piranha"], ["Bird"]]]);
gleich('Off Duty auch gegen Artifact Creatures — zurück ins Deck, ihr Preis ist bezahlt', 'offDuty', [1, [], true, ["Off Duty"], 34]);
gleich('Elixir of Rage auch für einen gegnerischen Hero (eigener Zug des Gegners); Tool Freezer: doppelter Cost der Karte, auch wenn sie gratis gespielt wurde', 'rage', [[1, 59, 0], [300, 100, 0], [0, 0, 2]]);
gleich('Tool Freezer kostet das Doppelte der Karte, auch wenn sie gratis gespielt wurde', 'freezer', [[34, 30, 0], [34, 30, 0]]);
gleich('Undurdle ohne Summoning Magic: mindestens Level 1', 'undurdle', [[["Bird", "Cavalry"], ["Cavalry"]], [["Bird", "Cavalry"], ["Cavalry"]]]);
gleich('Chilly Wizard und sein Hero: solange der Wizard einen Status trägt, behält ihn der Hero — gegen Heilung und Ablauf; danach endet er mit ihm', 'wizard', [[[true, true], [true, true], [true, false]], [[[true, true], [true, true]], [true, true], [true, true], [true, true]], [3, 0], [3, 1], [true, false]]);
gleich('leeres Hauptdeck → keine reinen Such-Karten; leeres Potion Deck → keine reinen Potion-Such-/-Ziehkarten; Spice Mortar sucht im Deck des Gegners', 'leeresDeck', [["Amazing Finding", true], ["Divine Gift of Creation", true], ["Masterpiece", true], ["Trial of Loyalty", true], ["Doom Prophecy", true], ["Chaos Magic", true], ["Time Distortion", true], ["Potion of Greed", true], ["Alchemic Journal", true], ["Spice Mortar", false]]);
