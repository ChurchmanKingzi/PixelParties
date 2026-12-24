'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-c.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-c.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Dark Deepsea God: die Tribut-Summe zählt die originalen Levels — ein erhöhter Bird (0+3) hilft nicht, ein gesenkter Cannon Tower (3−1) schadet nicht', 'tributOriginal', [[false, 400], [true, 250]]);
gleich('Soul Transmigration Ritual: eine von Rocky Slime auf 0 gesenkte Creature zählt als Level 0, eine von 2 auf 1 gesenkte nicht', 'ritualStufe', [["Cavalry", 0, true, true, true], ["Elven Leader", 1, false, false, false]]);
gleich('Great Offensive und Rocky Slime lesen das aktuelle Level: 7 (bzw. 8) Karten im Coolness Stack machen Phatnir auf dem Brett zu Level 1 (0)', 'phatnir', [[5, false, 0], [7, true, 300], [7, ["Phatnir, Prototype of Coolness", "Cavalry"]], [8, ["Cavalry"]]]);
gleich('Knight of Kings [B] sperrt das Deck: Iterative Testing ist grau, Golem Smash bietet keine Karten zum Löschen an, Deepsea Skeleton und Deepsea Witch fragen nicht', 'deckZu', [["Iterative Testing", false, [], 0], ["Golem Smash", true, ["target: Delete 0 cards and deal 80 damage to a target."], 80], ["Deepsea Skeleton", true, [], 0], ["Deepsea Witch", true, [], 0]]);
gleich('„First Magic Arts / Destruction Magic Spell you use this turn" (Kitsune Transformation, Fire Bolts): eine Reaction aus der eigenen Hand zählt als früherer Spell; eine des Gegners nicht', 'ersterSpell', [[true, false], [false, true], [true, true], [true, false], [false, true]]);
gleich('Baut Krates die Suche um, hängen die Folgen an der Karte, die wirklich auf die Hand kam: Perilous Journey (Erlass), Lunatic Cycle - New Moon (Cost 4), Inventing (Namenssperre)', 'krates', [[["Kohta, Master of Super-Killing"], true], [["Layn, Master of Deri's Relic", "Kohta, Master of Super-Killing"], false], [["Quick Attack", "Lunatic Cycle - Crescent Moon"], {"1": 8}], [["Quick Attack", "Quick Attack"], ["Beer", "Quick Attack"]]]);
gleich('Die dauerhafte Stufensenkung (Rocky Slime) gilt in Hand, Deck und Coolness Stack auch für Staff of Illusions, Monster Nest, Create Illusion, Living Illusion, Garius, Soul Shard Ka, The Egg of God, Old Couple …', 'stufenmarke', [[20, true, 0, "The Root of all Evil"], ["Monster Nest", ["Bird", "Chaorc Ruin Mourner"]], ["Create Illusion", ["Bird", "Chaorc Ruin Mourner"]], ["Living Illusion", ["Bird", "Chaorc Ruin Mourner"]], ["Barker", ["Bird", "Elven Leader"]], ["Garius", ["Bird", "Chaorc Ruin Mourner"]], ["Soul Shard Ka", ["Bird", "Elven Leader"]], ["Tamed Primordium", ["Elven Leader"]], ["Glorious Rebirth", true, "Chaorc Ruin Mourner"]]);
gleich('Fairy Queen Crestina wird in jeder Wiederholung der Resource Phase gefragt (Fun-Fun Circus Director), höchstens so oft, wie sie läuft', 'crestinaJedesMal', [[4, 1, 1], [8, 2, 2]]);
gleich('Unter der Ablage-Sperre (The Eye of Ren, Stäbe) ist unspielbar bzw. nicht aktivierbar, was nur aus der eigenen Ablage wirkt oder mit ihr bezahlt — nichts fragt oder kostet umsonst', 'ablageZu', [["Guardian Beast Hou", false, 0, true], ["Guardian Beast Tu", false, 0, true], ["Hockey Genie", false, 0, true], ["The Root of all Evil", false, 0, true], ["Weapon Collecting Wight", false, 0, true], ["Mao, the Vengeful Guardian", false, 0, true], ["Cecilia, the Harrowing Crusader", false, 0, true], ["Thep, the Court Scribe", false, 0, true], ["Necromancy", false, 0, true], ["YOU'RE ALIVE?!", false, 0, true], ["Forceful Revival", false, 0, true]]);
gleich('Dieselbe Sperre: Einsatz- und Auslöse-Effekte, die eine Karte aus der eigenen Ablage holen, fragen nicht erst', 'ablageZuEinsatz', [["Shadowy Slime", 1, 0], ["Shadowy Slime", 0, 2], ["Deepsea Bats", 1, 0], ["Deepsea Bats", 0, 3], ["Deepsea Stein", 1, 0], ["Deepsea Stein", 0, 2], ["Motharch Squire", 1, 0], ["Motharch Squire", 0, 1], ["Cybug CENTIPEDE", 1, false, 0], ["Cybug CENTIPEDE", 0, true, 1]]);
gleich('Abilities in Support Zones (Xal, Xalibur) zählen als angelegte Spell School Abilities: Sarcophagus of Sealed Magic, Cosmic Skeleton, Cosmic Exploding Skull, Spell Shackle, Difficulty Lever, Yukana & Co. — auch beim Skalieren (Forceful Revival)', 'xalSchulen', [180, true, "", 100, [true, ["Fighting+Fighting", "Elven Leader", ""]], [true, 200]]);
gleich('„You cannot summon any more Creatures" gilt auch, wenn Off Duty die Effekt-Beschwörung negiert: Shadowy Slime, Lone Survivor, Tamed Primordium (zwei Beschwörungen)', 'negiertSperrt', [[["Shadowy Slime", "", ""], 0, true], [true, ["", "", ""], 0, true], [["", "Cavalry", ""], 0, true]]);
gleich('Experimentation deckt Smuggler\'s Pier auf: die Area liegt nur in der Area Zone, nicht zusätzlich in der Ablage', 'pierEinmal', [["Smuggler's Pier"], ["Experimentation"], []]);
gleich('Während Experimentation ein Artifact spielt, ist sie selbst keine Handkarte: Wheels, Staff of the Teleporter und Cool Presents bieten sie nicht an', 'experimentSelbst', [["Wheels", false, 1, false, false], ["Staff of the Teleporter", false, 1, false, false], ["Cool Presents", false, 1, false, false]]);
gleich('Dieselbe Sperre bei Auslösern: Resilient Monkee, Grave Worm, Mountain Boars (Area wäre umsonst gelöscht), The Hands of Big Gwen, Skullmael\'s Greatsword und Pyramid of Schemers bieten nichts an', 'ablageZuAusloeser', [[1, 0, 0, 0, false, 0, 0], [0, 1, 1, 1, true, 1, 1]]);
