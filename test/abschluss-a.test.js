'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-a.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-a.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Frozen, Stunned, Bound und Negated zählen in den Zügen des Kontrolleurs: ein dauerhaft übernommener Hero setzt seinen nächsten Zug aus wie jeder eigene', 'dauer', [["Heavy Hit", ["stunned"], false, ["immune"]], ["Heavy Hit", ["stunned"], false, ["immune"]], ["Iceage", ["frozen"], false, ["immune"]], ["Iceage", ["frozen"], false, ["immune"]], ["Skeleton Death Knight", ["bound"], false, ["immune"]], ["Skeleton Death Knight", ["bound"], false, ["immune"]]]);
gleich('Dieselbe Regel für eine Creature auf fremder Brettseite; ein nur bis Zugende geliehener Hero bleibt bis zum Ende des Zugs seines Besitzers gefroren', 'dauerCreature', [[true, true, false], [true, true, false], [true, null, false]]);
gleich('Icy Slime friert einen übernommenen Hero bis zum Ende des eigenen nächsten Zugs ein', 'icySlime', [[true, true, true, false], [true, true, true, false]]);
gleich('Future Tech Doomsday Bomb: „your opponent" ist der Gegner dessen, der den ausgerüsteten Hero gerade führt — auch an einem übernommenen Hero oder nach einem Trägerwechsel', 'bombe', [[[[50, 50, 50], [50, 50, 50]], true], [[[0, 80, 0], [0, 0, 0]], false], [[[50, 50, 50], [50, 50, 50]], 2], [[[0, 0, 0], [0, 80, 0]], 1]]);
gleich('Ausrüstung an einem übernommenen Hero behält ihre Wirkung, wenn am gleichen Platz der eigenen Seite eine andere Karte geht (ATK, Status-Schutz, Zusatzzonen)', 'abgang', [["Club of Gobbo", [30, 3, true], [30, 3, true], false, true], ["Sacred Hammer of the Volcano", [30, 3, true], [30, 3, true], false, true], ["Phalanx Pike", [30, 3, true], [30, 3, true], false, true], ["Lunatic Cycle - Gibbous Moon", [0, 3, true], [0, 3, true], false, false], ["Flying Island in the Sky", [0, 5, true], [0, 5, true], false, true]]);
gleich('Arthor bleibt aufstiegsbereit, wenn neben Legendary Sword und Summoning Circle eine andere Karte eine Support Zone verlässt', 'arthor', [true, false, true, false]);
gleich('Ghoul Guard: es zählt der Spieler der Attack, nicht die Brettseite des Angreifers (übernommener Hero, eigener abgegebener Hero, Backstab)', 'ghoul', [[3, 1], [1, 0], [3, 0]]);
gleich('Backstab ist die Attack seines Spielers: Jumpscare und Spider Avalanche reagieren; Monia Bot lenkt auch die Attack eines übernommenen Heroes um', 'gegnerkarte', [["Spider Avalanche", true], ["Jumpscare", true], [50, 400]]);
gleich('Fireshield antwortet auch auf die eigene Creature, die der Gegner gerade geliehen hat — nicht auf eine, die man selbst führt', 'feuerschild', [true, true, 0, true]);
gleich('Zwei nimmt Abilities von Heroes, die der Gegner führt, und legt sie auf Heroes, die man selbst führt', 'zwei', [[[["ability-1-1-0"], ["ability-0-0-0", "ability-0-1-0", "ability-1-0-0"]], [[["Luck"], ["Magic Arts"], []], [["Thieving+Performance"], [], []]]], [[["ability-0-1-0", "ability-1-0-0", "ability-1-1-0"]], [[["Luck+Performance"], ["Magic Arts"], []], [["Thieving"], [], []]]]]);
gleich('Inheritance Ceremony hängt Karten auch zwischen eigenen und übernommenen Heroes um (nicht an Charme Lv3-geschützte Zonen)', 'erbe', [[false, true, ["Club of Gobbo", "Energy Aura", ""], ["", "", ""], [30, 0]], [false, true, ["", "", ""], ["Club of Gobbo", "Energy Aura", ""], [0, 30]]]);
gleich('Slippery Pengu und Slippery Ice: „your Heroes" sind die Heroes, die man führt — ein abgegebener Nachbar zählt nicht, übernommene Nachbarn schon', 'rutschen', [[["", "", ""], ["Slippery Pengu", "", ""], ["Bird", "", ""]], false, [true, [["", "", ""], ["Bird", "", ""], ["", "", ""]], 0]]);
gleich('The Second Circle of Hell: die gelöschte Karte wird auch angeboten, wenn nur ein übernommener Hero sie wirken kann, und er wirkt sie', 'kreis', [1, ["The Second Circle of Hell"], []]);
gleich('Kann nur ein übernommener Hero eine Karte nutzen, ist sie spielbar statt grau (Capture, Treasure Theft, YOU\'RE ALIVE?!, Create Secret Room, Raise the Minions!, Muscle Training, Army of the Cute, Mehrzonen-Creatures)', 'nurUebernommener', [["Capture", true, false, true], ["Treasure Theft", true, false, true], ["YOU'RE ALIVE?!", true, false, true], ["Create Secret Room", true, false, true], ["Raise the Minions!", true, false, true], ["Muscle Training", true, false, true], ["Army of the Cute", true, false, true], ["Land Sharks", true, false, true], ["Populated Island Turtle", true, false, true]]);
gleich('Future Tech Organnon, Hymn of Rebirth und Create Secret Room lesen die Abilities des übernommenen Nutzers, nicht die des eigenen Heroes am gleichen Platz', 'nutzerStufe', [["Future Tech Organnon", "Nutzer", true, true], ["Future Tech Organnon", "eigener", false, false], ["Hymn of Rebirth", "Nutzer", true, true], ["Hymn of Rebirth", "eigener", false, false], ["Create Secret Room", "Nutzer", true, true], ["Create Secret Room", "eigener", false, false]]);
gleich('Idej Projector und Initiation Ritual nehmen auch übernommene Heroes; die Karte gehört weiter ihrem Besitzer', 'anUebernommene', [[true, ["Idej Projection", "", ""], 0], [true, ["Gon, the Frostbringer", "", ""], "", null, ["Fighting", "Fighting", "Fighting"], 1], [true, ["Gon, the Frostbringer", "", ""], "", 0]]);
gleich('Weitere Karten nach Kontrolle statt Brettseite: Ultimate Destroyer Punch (Stufe), Treasure Hunter\'s Backpack, Stowaway (Beschwörer), Detection, Cactus Creature, The Weather Orchestra, Cosmic Manipulation', 'weitere', [[1, 0, 1], [true, ["Club of Gobbo", "", ""]], [true, false], [true, ["", "", ""], ["Pure Advantage Camel"]], [["hero-0-0", "hero-0-2", "equip-1-0-0"], true, false], ["Crocodile Race Boat", "", ""], 2]);
gleich('Heart-Shaped Bow, Grave Worm und Mana Beacon prüfen den übernommenen Hero selbst, nicht den eigenen Hero am gleichen Platz', 'bogenUndWurm', [1, [1, "Grave Worm"], ["handPick", ["Rain of Death"]]]);
gleich('Liberation und Memory Blast holen die eigene Creature in eine Zone eines Heroes zurück, den man führt — auch eines übernommenen, nie eines abgegebenen', 'heimholen', [["Liberation", 0, true, 1, 0, 0], ["Liberation", 1, false, 1, 1, 1], ["Memory Blast", 0, true, 1, 0, 0], ["Memory Blast", 1, true, 1, 1, 1]]);
