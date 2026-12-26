'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mf.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mf.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Reality Crack bringt Board of Kings: kein Opfer, und Reality Crack geht in die Ablage (es kam auf die Hand zurück); auch Temple of Sacrifice verlangt dann nichts', 'crackBrett', [[["Board of Kings"], false, true, "Bird", 0], [["Board of Kings"], false, true, "Pawn of Kings [B]", 0], [["Temple of Sacrifice"], false, true, "Bird", 0]]);
gleich('Hat die Ancient Guardian Statue den Spell freigestellt, kostet seine eigene Zusatzaktions-Klausel nichts: Quest of the Chosen One lässt die Abilities liegen, Gate to the Armory beendet den Zug nicht, Board of Kings verlangt kein Opfer', 'vonAussenFrei', [["Quest of the Chosen One", true, 5, 9, "Pawn of Kings [B]", []], ["Gate to the Armory", true, 5, 9, "Pawn of Kings [B]", ["Gate to the Armory"]], ["Board of Kings", true, 5, 9, "Pawn of Kings [B]", []]]);
gleich('The Sixth Circle of Hell übernimmt keinen Hero, solange der Gegner Boris hat; ohne Boris schon', 'sechsterKreis', [[0, false, 0], [0, true, 1]]);
gleich('Board of Kings: die Deckung ist nicht rekursiv (Pawn–Knight–Rook: nur der Pawn ist wählbar), und ein Pollution Token deckt niemanden', 'deckung', [["Pawn of Kings [B]"], ["Knight of Kings [B]"], ["Coreling"], ["Bird"]]);
gleich('Pollution Tokens und Puppets zählen nicht als Creature: Polymorph ist damit keine Zusatzaktion, Anti Intruder System findet kein Ziel', 'tokenKeineCreature', [["Pollution Token", false], ["Bird", true]]);
gleich('Mit Skulltop Castle geholte Karten sind keine Mischkosten (The Cosmic Depths grau, Cosmic Manipulation und Staff of the Teleporter bieten sie nicht an)', 'skulltopMischen', [false, ["", "", ""], [2, 3]]);
gleich('The Cosmic Depths: auch eine Creature auf der Hand macht die Area benutzbar — zurückgemischt ist sie suchbar', 'tiefenHand', [true, "Skeleton Archer", 1]);
gleich('Ritual Chamber: Stufe 3 holt auch Ifrit, Brachion und Artifact Creatures; unter einer Ablage-Sperre (Knight of Kings [B]) stehen 3 und 5 nicht zur Wahl', 'ritual', ["13", "13", "13", "135", "1"]);
gleich('Ziehsperre oder leeres Deck: The Bonegrinder, Chaorc Corpse Cannibal und Pillar of Light fragen nicht nach einem Zug, der nicht stattfindet', 'keinZug', [1, 1, 0, 0, 0, 0]);
gleich('Barrel Home: der Spieler am Zug legt zuerst ab', 'fassFolge', [[0, 1], [1, 0]]);
gleich('Kents Kredit gilt auch für War Council Gathering Place, den Preis von Pyramid of Schemers und Tool Freezer', 'kredit', [1, 25, 1]);
gleich('Gigalopolis lässt sich nicht entfernen: Mountain Boars, Excavator Bucket, Spirit of the Barbarian Sword und Feral haben mit ihr allein keine Area als Preis oder Ziel', 'gigalopolis', [false, false, 1, false, 1, true, true, 0, true, 0]);
gleich('Sperre der Gegnerhand (Slow, Spreading Rumor): der Hand-Teil jedes Effekts entfällt — Skeleton Skull Bat, Magic Amber und I Found You! sind grau, Trap Sabotage, Thieving Strike, Draw und Champion lassen die Hand in Ruhe', 'handsperre', [2, 2, 2, 2, 2, 2, 2, 2, "Quick Attack,Quick Attack,Quick Attack", 3, 3, 3, 3, 3, 3, 3, 3, "Bird,Heal,Booby Trap"]);
gleich('Cleansing of the Land: die geholte Area wird wirklich gespielt — der Gegner darf reagieren, Wisdom und Smuggler\'s Pier (5 Gold) werden bezahlt, sie zählt als Spell', 'cleansing', [["Wowhalla, the Hall of the Cool"], 2, 2, [], true, 11, ["Smuggler's Pier"], 0, 4, [], 1]);
gleich('Gate to the Armory: dieselbe Karte in Deck und Ablage steht zweimal zur Wahl; aus der Ablage geholt meldet sich Bamboo Shield (ebenso bei Chaorc Friendly Fireballer der Bamboo Staff)', 'ruestkammer', [["deck", "discard"], false, true, 1]);
gleich('Staff of Illusions und Divine Gift of the Deepsea: liegt die Creature in Deck und Hand, steht jede Quelle zur Wahl', 'zweiQuellen', [["Bird/deck", "Bird/hand"], false, true, "Bird", ["Bird/deck", "Bird/hand"], false, "Bird"]);
gleich('Cool Rescue: die vom Coolness Stack genommene Karte gilt als auf die Hand hinzugefügt (Skeleton Demon des Gegners antwortet)', 'coolRescue', [[true, 0], [true, 1]]);
gleich('Erste Runde: beim geschützten Gegner wird nichts platziert, gelöscht oder weggemischt (Doom Prophecy, Arrival from the Cosmic Depths, Divine Gift of Forgetting, Rain of Death, Detection)', 'ersteRunde', [["Doom Prophecy", true, true], ["Arrival from the Cosmic Depths", true, true], ["Divine Gift of Forgetting", true, true], ["Rain of Death", true, true], ["Detection", true, true]]);
gleich('Je Wirker geprüft: Reunion (Support-Magic-Stufe reicht), Search for the Leader, Trial of Coolness und Inheritance Ceremony (nicht der Nutzer selbst) leuchten nur beim passenden Hero', 'jeWirker', [[1], false, [], [], [1]]);
gleich('Ohne Frozen Ziel, ohne andere Handkarte bzw. nur gegen Starting Abilities: Ice Sculpture Garden, Tanuki Escape und Divine Gift of Forgetting sind nicht spielbar', 'nutzlos', [false, true, false, true, false, true]);
gleich('Senkt Divine Gift of Magic genau eine Handkopie, nehmen Victory Phoenix Cannon (Folgezauber) und Reality Crack diese Kopie, nicht die erste', 'gesenkteKopie', [2, {}, 0, {}]);
