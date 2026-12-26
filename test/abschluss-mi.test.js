'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mi.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mi.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Eine Zielwahl verlangt nie mehr Ziele, als wählbar sind: Dance of the Flame Pillars bleibt unter Butterfly Cloud, über Time Distortion (ohne Abbruch) und mit einem Blinded Nutzer bestätigbar und trifft alle wählbaren', 'tanzBestaetigbar', [[[5, 5, true], [[400, 300, 300], [250, 250, 250]]], [[5, 5, false], [[400, 300, 300], [250, 250, 250]]], [[3, 3, true], [[300, 300, 300], [400, 400, 400]]]]);
gleich('Guardian Beasts löschen nur so viele Karten, wie Ziele wählbar sind', 'tierZiele', [["Guardian Beast Hou", 6, [6, 6], 6], ["Guardian Beast She", 3, [3, 6], 3]]);
gleich('Spontaneous Reappearance holt Karten aus der Ablage: Jennys Deck-Sperre lässt sie wirken', 'spontanNachJenny', [1, ["Fireball", "Haste", "Quick Attack"], ["Spontaneous Reappearance"]]);
gleich('Aus Crestinas Vorrat gespielt zählt die Karte selbst nicht zur Hand: Voice in your Head und Supply Chain ziehen bis 7, Mana Beacon bietet jede Handkarte an, Horn in a Bottle auch ein zweites Horn', 'ausDemVorrat', [["Voice in your Head", 2, true, 7], ["Voice in your Head", 7, false, 7], ["Supply Chain", 2, true, 7], ["Supply Chain", 7, false, 7], ["Beacon", 2], true, ["Beacon", 1], true, ["Horn", 2]]);
gleich('„until your hand contains 7 cards": eine Karte, die gerade selbst noch auflöst, ist keine Handkarte mehr (Barkeeper über die Zusatzaktion von Compulsory Body Swap: danach wirklich 7)', 'barkeeperFuellt', [["Barkeeper", "", ""], 7]);
gleich('Mana Beacon ist grau, wenn sie nichts tauschen kann und ihr Nutzer keinen Pollution-Spell wirken könnte', 'beaconGrau', [[false, false, 3], [true, true, 4]]);
gleich('Triumphant Return wird nur angeboten und Overflowing Chalice ist nur spielbar, wenn die geschenkte Action möglich ist', 'geschenkteAction', [[true, true], [false, false]]);
gleich('[B] und [W] gehören nicht zum Namen: True Form (auch beim Zurückverwandeln), Brainstorming, Layn und Terror behandeln beide Farben als denselben Namen', 'farbeKeinName', [[false, false], [true, ["Brainstorming"]], ["Knight of Kings [B]", "Knight of Kings [W]"], 1]);
gleich('Blinded Nutzer: ohne wählbares EIGENES Ziel sind diese Karten grau (Client und Server), mit eigenem Ziel spielbar', 'blindGrau', [["Frost Breaker", false, false, true], ["Disarm", false, false, true], ["Overheat", false, false, true], ["Divine Gift of Death", false, false, true], ["Hymn of Rebirth", false, false, true], ["Refreshing Night", false, false, true], ["Goldify", false, false, true], ["Pusher", false, false, true], ["Midnight Assault", false, false, true]]);
gleich('Ist die Wirkung schon im Gange, ist eine Karte ohne wählbares Ziel gespielt und kommt nicht auf die Hand zurück (I Found You! nach dem Abwurf, Nutzer Blinded)', 'bezahltIstGespielt', [true, false, ["Fireball"]]);
gleich('Memory Blast: der Spieler wählt die Zone, in die seine zurückgeholte Creature kommt', 'blastZone', [[false, 3], [["", "", ""], ["", "", ""], ["", "Bird", ""]]]);
gleich('Petrifier und Petrifying Potion wirken auch auf schon Stunned Ziele: 3 Züge Stunned ohne Schaden; löst die Potion sich, gilt der alte Stun mit seiner Restdauer weiter', 'versteinern', [[[true, 0], [true, 0], [true, 0], [true, 0], [true, 0], [true, 0]], [[true, 0], [true, 0], [true, 0], [true, 0], [true, 0], [true, 0]], [1, false], false]);
gleich('Calm Diatribe ist auch in Main Phase 2 spielbar: die zweite Action gibt es im nächsten Zug', 'calmMain2', [true, true, 3, true]);
gleich('Rain of Death und Divine Gift of Forgetting: Starting Abilities sind die des ursprünglichen Heroes, auch unter True Form und als Gestalt von ???, the Shapeshifter', 'startAbilities', [["Hulijing, the Foxdemon", "Elana, the Rocky Rebel", "Rain of Death", ["Diplomacy", "Magic Arts"]], ["Hulijing, the Foxdemon", "Elana, the Rocky Rebel", "Divine Gift of Forgetting", ["Diplomacy", "Magic Arts"]], ["???, the Shapeshifter", "Elana, the Rocky Rebel", "Rain of Death", ["Infiltration", "Infiltration"]]]);
gleich('Refreshing Night, Meteor Crash und Cottage at the Forest\'s Edge lassen sich in der Zielwahl abbrechen; der Abbruch verbraucht nichts', 'abbrechbar', [true, true, true, true, true, 0, 100]);
gleich('Trial of Coolness: ist der Nutzer selbst das einzige eigene Ziel, ist die Karte grau', 'trialNutzer', [[false, false], [true, true]]);
gleich('Ein Hero unter Metamorphosis of Serket kann nicht zurück: für Divine Gift of Equality, Divine Gift of Death und Resuscitation Potion ist er kein Ziel', 'serketGesperrt', [["Divine Gift of Equality", true, false, false, 400], ["Divine Gift of Death", true, false, false, 400], ["Resuscitation Potion", true, "-", false, 400]]);
gleich('Memory Wipe: ein Hero ohne Abilities ist kein wählbares Ziel', 'wipeZiele', [["hero-1-0"], []]);
gleich('Boris verbietet nur das Nehmen: Thieving Strike und I Found You! bleiben spielbar (Schaden, Abwurf; das Artifact bleibt in der Ablage), Liberation holt weiter eigene Creatures, Very Special Prisoner ist nicht gesperrt', 'borisTeil', [["Thieving Strike", true, 60, ["Quick Attack"], 2, []], ["I Found You!", true, 60, ["Quick Attack"], 0, ["Quick Attack"]], ["I Found You!", true, 0, ["Quick Attack"], 0, ["Vampiric Sword"]], [], ["Very Special Prisoner", "Quick Attack", "Bird"]]);
gleich('Blinded Creature bzw. Hero: aktive Effekte, die nur beim Gegner ein Ziel hätten, sind nicht aktivierbar', 'blindEffekte', [["Glasowt", false, true], ["Hammer Skeleton", false, true], ["Mischief Militia - Bear Rider", false, true], ["Mischief Militia - Thaw Blader", false, true], ["The Weather Orchestra", false, true], ["Heragas, the Monster Slayer", false, true], ["Bad Birthday Girl Cecilia", false, true], ["Zwei, the Lucky Thief", false, true]]);
