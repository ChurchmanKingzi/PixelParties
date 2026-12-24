'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-p.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-p.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Null Zone und Anti Magic Zone: der Einsatz-Effekt einer danach beschworenen Creature entfällt (auch im Gegnerzug und bei „place"), eine geheilte bleibt beim Umsetzen geheilt', 'zoneEinsatz', [-1, [true, true], [true, true]]);
gleich('Null Zone und Anti Magic Zone: auch die Cactus Creature, die auf die Karte selbst antwortet, ist negiert', 'zoneCactus', [["support", true], ["support", true]]);
gleich('Null Zone: Creatures, deren `onPlay` eine Dauerwirkung stempelt („unaffected by all cards and effects"), bleiben wie bisher unberührt', 'zoneUnberuehrt', [["Cardinal Beast Baihu", false], ["Land Sharks", true], ["Bird", true]]);
gleich('Dark Deal: Invader fragt den Dark-Deal-Spieler nach dem Ziel, Treffer von Fruit Bat zählen als sein Effekt (Cute Phoenix darf zurückkehren)', 'dealKontrolle', [[0, ["Fireball"], 240, 1, null], [true, "Cute Phoenix"]]);
gleich('Dark Deal: die Kosten zahlt, wer den Effekt aktiviert hat; das Ziel wählt der Dark-Deal-Spieler, der Effekt ist danach verbraucht', 'dealKosten', [["Zira Racer", true, [0], 1, 0, 0, false], ["Gigantisaur Ankylos", true, [0], 1, 0, 0, false], ["Gigantisaur Spinor", true, [0], 3, 0, 0, false], ["Green Dragoneer", true, [0], 0, 1, 0, false], ["Greatmaw Shark", true, [0], 0, 1, 0, false], ["Infected Greatmaw", true, [0], 0, 1, 0, false], ["Metal Harpyformer", true, [0], 1, 0, 0, false], ["Guardian Beast Ji", true, [0], 0, 0, 2, false], ["Guardian Beast She", true, [0], 0, 0, 0, false], ["Cheeky Monkee", true, [0], 0, 0, 0, false]]);
gleich('Dark Deal: bricht der Dark-Deal-Spieler die Zielwahl ab, ist die Aktivierung trotzdem verbraucht; bei Singing und Great Offensive läuft der umgelenkte Effekt für ihn', 'dealVerbraucht', [[400, false], [[0], 1]]);
gleich('Dark Deal darf Creatures, die „unaffected by all / your opponent\'s cards and effects" sind, nicht umlenken (Cardinal Beasts, Golden Wings)', 'dealUnberuehrt', [["Cardinal Beast Zhuque", false, 1], ["Cardinal Beast Baihu", false, 1], ["Haressassin", true, 1], ["Haressassin", false, 0]]);
gleich('Controlled Attack, Love Shot und Tree of Golden Apples prallen an Anti Magic ab, die beiden Spells auch an Energy Aura (die dabei verbraucht wird)', 'kontrollSchutz', [["Controlled Attack", "Anti Magic", false, "Anti Magic"], ["Controlled Attack", "Energy Aura", false, ""], ["Controlled Attack", null, true, ""], ["Love Shot", "Anti Magic", false, "Anti Magic"], ["Love Shot", "Energy Aura", false, ""], ["Tree of Golden Apples", "Anti Magic", false, "Anti Magic"]]);
gleich('Mischief Militia - Chilly Dog: gefroren leiten Johanna, Bubbles und Alleria weiter um, Lizbeth leiht weiter; ohne Dog nicht', 'hundHeroes', [false, false, false, 100, 0, true, true, true, 140, 1, 100]);
gleich('Mischief Militia - Chilly Dog: Dauerwirkungen gefrorener Heroes gelten weiter (Hatusbal, Saint Nicolas, Crestina, Damus, Bakhms Zonen, geliehene Heldenseite)', 'hundDauer', [false, false, 0, false, true, true, true, 1, true, true]);
gleich('Mischief Militia - Chilly Dog: gefrorene Creatures wirken weiter (Greatmaw Siren, Brain Spider, Bomblebee mit Burning Fuse, übernommene Haressassin leuchtet)', 'hundCreatures', [[false, false, 0, false], [true, true, 1, true]]);
gleich('Mischief Militia - Chilly Dog: aufgetaut gilt für eine frisch beschworene Creature wieder der Beschwörungs-Schlaf; gefroren darf sie sofort', 'hundSchlaf', [[true, true], [false, false]]);
gleich('Glass Wall und Creepy Clown in the Box lesen das aktuelle Level der wirkenden Creature (Phatnir mit 7 Karten im Coolness Stack: Stufe 1; Rocky Slime senkt, Burst of Courage hebt)', 'glasWand', [["Phatnir, Prototype of Coolness", 1, true], ["Phatnir, Prototype of Coolness", 2, false], ["Haressassin", 0, true], ["Aggressive Town Guard", 2, false], ["Aggressive Town Guard", 0, true]]);
gleich('Old Couple, Cosmic Manipulation und Living Illusion rechnen mit dem aktuellen Level der gelegten Creature (Thrysh, Robber of Coolness mit einer Karte im Coolness Stack: Stufe 1)', 'brettLevel', [["Thrysh, Robber of Coolness", "Mischief Militia - Chilly Dog", ""], 2, true, 2]);
gleich('Create Illusion: der Gegner zieht so viele Karten, wie die Creature bei ihrer Rückkehr Level hat', 'illusionLevel', [["Haressassin", 2], ["Haressassin", 4]]);
