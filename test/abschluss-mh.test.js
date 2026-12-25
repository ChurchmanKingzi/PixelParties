'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mh.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mh.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Legendary Explorer Dajan rechnet den Preis eines Equips an seinem Träger: Idej Sword am eigenen Lord 0 (auch ohne Gold wählbar), Possessed Blade × Abilities, Tsu\'Ki −10, Fern halbiert', 'dajanPreis', [[true, "Idej Sword - Kogarasu", 0], [true, "Possessed Blade of Sinister Vengeance", 14], [true, "Lunatic Cycle - New Moon", 0], [true, "Vampiric Sword", 20]]);
gleich('Fern halbiert auch, was Lolek und Darion zum halben Preis anlegen (50 → 13)', 'fernUndHalberPreis', [13, 13]);
gleich('Fiona bekommt ihre 20 Gold auch von Decisive Defeat, Forbidden Curse of Aging, Stowaway und Weakening Crystal, ebenso wenn sie schon negiert noch einmal negiert wird', 'fiona', [[["negated"], 20], [["aged"], 20], [["negated"], 20], 20, 20]);
gleich('„That Hero\'s effects are negated" (Locke) legt Friendship, Learning und Biomancy nicht still', 'lockeUndAbilities', [[true, true, 2], [1, "Healing Potion"]]);
gleich('Ist nur sein EFFEKT negiert, kann ein Hero handeln: Muscle Training, Victory Phoenix Cannon (Folgezauber), Love Shot auf ihn', 'nurEffektNegiert', [true, 500, true]);
gleich('… ebenso die Wiederholung mit Idej Sword - Kunagi, Difficulty Lever und Chaos-Diamond; Lizbeth leiht sich weiter die Abilities eines Heroes, dessen Effekt negiert ist', 'nurEffektNegiert2', [["", "", ""], 300, 250]);
gleich('Saint Nicolas ersetzt nur das Löschen: Sparrow und Biomancy werden immer zuerst gefragt, egal wer links steht; lehnen sie ab, geht die Potion an den Gegner', 'nicolasZuletzt', [[true, [], [], 0], [true, [], [], 0], [true, [], [], 1], [true, ["Healing Potion"], [], 1]]);
gleich('Quetzahuitl erbt keine Dauer-Eigenschaften des gelöschten Heroes: auf Naos Platz heilt sie nicht über das Maximum, auf Toras\' Platz trifft Whirlwind Strike zwei Ziele', 'quetzahuitlErbt', [[200, 0], [200, 2]]);
gleich('Tri Ad („These effects cannot be negated") lässt sich auch negiert, betäubt oder gefroren auf die Hand zurücknehmen', 'triAdNegiert', [[true, true, true, true], [true, true, true, true], [true, true, true, true]]);
gleich('Vollwertige Zusatzzonen (Declare the Winner) zählen auch für Riffels Effekt, Criminal Monkees Non-Fungible Monkee und Inheritance Ceremony', 'zusatzzonen', [[true, ["Glass Sword", "Vampiric Sword", "Warhorse", "Future Tech Gun", ""]], [true, ["Criminal Monkee", "Vampiric Sword", "Warhorse", "Non-Fungible Monkee", ""]], [["", "", "", "", ""], ["Warhorse", "", ""]]]);
gleich('Golden Ladybug hält der aktivierten Surprise-Creature nur dann den Platz frei, wenn es der letzte ist — Zusatzzonen zählen mit', 'ladybug', [[["Warhorse", "Vampiric Sword", "Pure Advantage Camel"], true], [["Warhorse", "Vampiric Sword", "Golden Ladybug", "Pure Advantage Camel", ""], false]]);
gleich('Nao heilt auch von genau vollen HP aus darüber hinaus: Cannibalism und Mana-Consuming Blade', 'naoVoll', [550, 350]);
gleich('Epic Entrance, Party Crasher und Expeditions verzögerter Schlag treffen genau 1 Ziel: Warhorse und The Master\'s Sword erhöhen sie', 'warhorse', [["Warhorse", 200, 100, 100], ["The Master's Sword", 200, 100, 100]]);
gleich('Thunder Trumpet und Rain Viola lösen nicht aus, wenn sie statt in die Ablage auf die Hand gehen (Shu\'Chaku; Spirit of the Shattered Trident, auch wenn der Hero fällt)', 'instrumenteAufDieHand', [[true, 0, 400], [["Bird", "Thunder Trumpet"], 400], [true, 0, 400], [["Bird", "Rain Viola"], 400]]);
gleich('The White Eye fragt auch, wenn ein Flächen-Spell genau 1 Ziel trifft; bei zwei Zielen nicht', 'whiteEyeFlaeche', [["Boiling Oil", 1, 2], ["Iceage", 1, 2], ["Butterfly Cloud", 1, 2], ["Chain Lightning", 1, 2], ["Boiling Oil", 0, 3], ["Boiling Oil", 0, 3]]);
gleich('Missing People, Sculpture Theft und Gold Trap melden den Abgang allen: Non-Fungible Monkee zahlt 4 Gold, Blood Moon under the Sea trifft, Elven Rider wird angeboten', 'abgangFuerAlle', [4, "Elven Rider", [true, 4, 350]]);
gleich('Future Tech Weathercock wird angeboten, sobald weitere Ziele feststehen: Ricochet, zweites Ziel von Andras und Bartas, Definitely not Andras; beim ersten Ziel von Andras und bei Einzelzielen nicht', 'weathercock', [["Gon, the F", 0, 1, 400], ["Gon, the F", 1, 1, 400], ["Andras, th", 1, 1, 400], ["Andras, th", 0, 0, 300], ["Bomb Berse", 1, 1, 400], ["Definitely", 0, 1, 400], ["Gon, the F", 0, 0, 300]]);
gleich('Lunatic Cycle - New Moon: „that card\'s Cost becomes 4" wird von Rusting Crystal verdoppelt (8), nicht der gedruckte Preis', 'newMoon', [[["Quick Attack"], true, 4], [["Rusting Crystal", "Quick Attack"], true, 8]]);
gleich('Crocodile Race Boat zählt jedes Ziel, das sein Hero in diesem Zug besiegt hat, auch die vor dem Anlegen', 'crocodile', [[2, false, false], [3, false, true]]);
gleich('Phalanx Pike: Attacks des Trägers lösen gar keine Surprises aus, auch nicht die eigene Aquatic Spear; Heart-Shaped Bow hält nur die des Gegners auf', 'phalanx', [["", true, 270], ["Phalanx Pike", false, 350], ["Heart-Shaped Bow, the Final Proof of Cuteness", true, 270]]);
