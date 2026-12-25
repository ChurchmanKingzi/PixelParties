'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mg.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mg.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Barrier of Faith: eine Wirkerwahl der Engine, deren Hero die Kosten bestimmt (Support Magic 1/3), und der Wisdom-Abwurf fällt nur einmal an', 'barriere', [[[["Activate Barrier of Faith with Zamorin, the Spice Rajah. Send 3 Abilities.", "Activate Barrier of Faith with Lord Mithuru, the Rotten Mastermind. Send 1 Ability."]], 3, 400], [[["Activate Barrier of Faith with Zamorin, the Spice Rajah. Send 3 Abilities.", "Activate Barrier of Faith with Lord Mithuru, the Rotten Mastermind. Send 1 Ability."]], 1, 400], [1, 400]]);
gleich('Dive Down: kein Angebot für einen Hero, der keine Spells benutzen darf (Polymorph); dafür mit Wisdom (1 Abwurf) und Stufensenkung (Forbidden Grimoire)', 'abtauchen', [[1, 2, true], [0, 2, false], [1, 1, true], [1, 2, true]]);
gleich('Divine Gift of Edge wird im Gegnerzug nur zwischen den Phasen angeboten, nicht nach jeder Karte', 'klinge', [0, 1]);
gleich('Idol of Crestina: unter der Suchsperre (Cats of the Pharaoh) nicht angeboten; gespielt sperrt es in dieser Resource Phase auch freiwillige Auslöser (Albrecht zieht nicht, Golden Ladybug gibt nichts)', 'idol', [[0, 24, 2], [true, 0, 0, 20], [false, 1, 1, 28]]);
gleich('Rusting Crystal verdoppelt auch Anti Intruder System (mit 3 Gold unbezahlbar: zurück ins Deck); Cute Camera wird nur angeboten, wenn der doppelte Preis bezahlbar ist', 'rost', [[2, ""], [4, ""], [0, "Bird"], 0, 1]);
gleich('Ultimate Destroyer Punch: vor dem Schaden am Hero der Creature werden Barrier of Faith und Accidental Dodge angeboten und halten ihn ab', 'wurf', [["Barrier of Faith", 1, "", 400], ["Accidental Dodge", 1, "", 400]]);
gleich('Giant Exploding Skull: Divine Gift of Rain wird vor der Explosion angeboten und rettet nur die eigenen Creatures', 'schaedel', [[1, ["", "", ""], ["Bird", "Cavalry", ""]], [1, ["", "", ""], ["", "", ""]]]);
gleich('Anti Magic Shield wirkt nur der getroffene Hero selbst, und nur seine Magic-Arts-Stufe zählt; Stubborn Getaway nur der Hero, dessen Attack gerettet wird; Cure nur, wer ein anderes Ziel hat', 'nutzer', [[1, 0, 400], [0, 0, 280], [1, 0, 360], [0, 0, 300]]);
gleich('Ein Nein gilt für alle Kopien: Zielfenster (MOE Shield …), Kreaturen-Nachfenster (Golden Wings) und Reaktionen, die sich über einen eigenen Hook anbieten (Boots of Hermes, Front Soldier, Rider Warg …)', 'einNein', [["MOE Shield", 1], ["Accidental Dodge", 1], ["Golden Wings", 1], ["Divine Gift of the Guardian", 1], ["Chaorc Rider Warg", 1], ["Doomed Town Guard", 1], ["Explosive Drone", 1], ["Elven Rider", 1], ["Abandoned Baby Batling", 1]]);
gleich('… auch bei Boots of Hermes und Front Soldier gegen eine Surprise: eine Frage trotz drei Kopien', 'einNeinSurprise', [["Boots of Hermes", 1], ["Front Soldier", 1]]);
gleich('Flesh-Eating Swarm Trap und Party Crasher: nur eine Karte, die genau EINEN Hero und nichts anderes wählt, löst sie aus — und nach einem Nein fragt dieselbe Heldenwahl nicht noch einmal', 'genauEiner', [["Flesh", "Heal", 1], ["Flesh", "Healing Potion", 1], ["Flesh", "Cloud Pillow", 1], ["Flesh", "Sword in a Bottle", 0], ["Flesh", "Alluring Light", 0], ["Flesh", "Javelin Throw", 0], ["Flesh", "Fire Bolts", 0], ["Party", "Heal", 1], ["Party", "Healing Potion", 1], ["Party", "Cloud Pillow", 1], ["Party", "Sword in a Bottle", 0], ["Party", "Alluring Light", 0], ["Party", "Javelin Throw", 0], ["Party", "Fire Bolts", 0]]);
gleich('Abilities sind keine Targets: MOE Shield und Divine Gift of Rain antworten nicht auf Divine Gift of Forgetting und Rain of Death', 'keineTargets', [["Divine Gift of Forgetting", "MOE Shield", 0, 1], ["Divine Gift of Forgetting", "Divine Gift of Rain", 0, 1], ["Rain of Death", "MOE Shield", 0, 1], ["Rain of Death", "Divine Gift of Rain", 0, 1]]);
gleich('Piercer of Heavens darf negiert werden: Anti Magic Shield, MOE Shield, Barrier of Faith und Divine Gift of Rain werden nach der Zielwahl angeboten', 'himmelsbohrer', [["Anti Magic Shield", 1, 400], ["MOE Shield", 1, 400], ["Divine Gift of Rain", 1, ""], ["Barrier of Faith", 1, 150]]);
gleich('Schutzkarten werden für einen Hero, der diesen Treffer schon ganz abgewehrt hat, nicht mehr angeboten; Cloud in a Bottle (wirkt den Rest des Zuges) weiter', 'schonGeschuetzt', [["Accidental Dodge", "Cloud in a Bottle"], 400, ["cloudy"], 99]);
gleich('Androphobia: Karten und Effekte, für deren Pflichtwahl dem Hero nichts bleibt, leuchten nicht (ohne Creature auch keine gewöhnliche Attack); auch kein Anhängsel an einen anderen Hero; I Found You! ist ohne Ziel trotzdem gespielt', 'androphobie', [["Heal", "Divine Gift of Coolness", "Chain Lightning", "I Found You!"], true, [false, 0], ["Attack", "Heal", "Divine Gift of Coolness", "Chain Lightning", "I Found You!"], false]);
gleich('Heart of Ice: auch eine Creature, die den Träger nur mit einem Status trifft (Burning Skeleton), wird Frozen; mit Schaden wie bisher', 'eisherz', [["Burning Skeleton", true, false, 400, true], ["Elven Archer", true, false, 350, false]]);
gleich('Animal Training übernimmt eine von Tempeste Moana erweckte Ausrüstung: ihr ATK-Bonus ruht bis zum Zugende und kommt danach zurück', 'gezaehmt', [["Club of Gobbo", "", ""], 0, 30, 30]);
gleich('Deepsea Reaper darf sich selbst wählen: auch allein auf dem Feld wird gefragt', 'schnitter', [[1, [["equip-0-0-0"]], ""], [1, [], "Deepsea Reaper"]]);
gleich('Bottomless Sand Hole: eine Creature, die statt der Rückkehr auf die Hand gelöscht wird, gilt nicht als besiegt (Chasing the Legend mit Cute Bird); wirklich besiegt löst sie aus', 'sandloch', [["Chasing the Legend", 0, true], ["Icebolt", 1, true]]);
gleich('Gemeinsam als Kosten geopferte Creatures lösen füreinander nicht aus, egal auf welchem Platz (Ferocious Jaguar Warrior u. a.)', 'opferpaar', [["Ferocious Jaguar Warrior", 0, 400, 1], ["Ferocious Jaguar Warrior", 0, 400, 1], ["Chaorc Corpse Cannibal", 0, 400, 1], ["Chaorc Corpse Cannibal", 0, 400, 1], ["Chaorc Friendly Fireballer", 0, 400, 1], ["Chaorc Friendly Fireballer", 0, 400, 1], ["Chaorc Ruin Mourner", 0, 400, 1], ["Chaorc Ruin Mourner", 0, 400, 1], ["Greatmaw Remora", 0, 400, 1], ["Greatmaw Remora", 0, 400, 1]]);
