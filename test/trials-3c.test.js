'use strict';
// „Trials and Tribulations": mittlere Fehler (23.12.2026), gespielt als kleine Partien (`trials-3c.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-3c.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Doomed Pirate: verlässt er das Brett, bekommt der verfluchte Hero seine Attack auch dann zurück, wenn Teleport ihn verschoben hat', 'piratTeleport', [[40, 0, 50], [40, 50, 0], [40, 50, 40]]);
gleich('Festive Werz: Kents Kredit zählt für die wählbaren Kosten mit, auch wenn das eigene Gold allein nicht für eine Stufe reicht', 'werzKredit', [[["0", "5", "10", "15", "20"], 5, 20], [["0", "5", "10", "15", "20"], 5, 20], [["0", "5"], 2, 5]]);
gleich('Candlestick Squire: ein unheilbarer Brand bezahlt die Zusatzaktion nicht, und ein gewebbter Hero beschwört ihn nicht', 'squire', [[true, false, false], [false, false, true], true, 0, [1, 0, 0]]);
gleich('Angler Angel erhöht auch Glasowts nicht verringerbaren Schaden gegen Heroes um 50, genau wie gegen Creatures', 'angler', [250, 250, 200, 200]);
gleich('Bubbles zieht nur, wenn der umgelenkte Schaden sie wirklich besiegt: nicht mit Guardian Angel, aber auch bei sofortiger Wiederbelebung (Elixir)', 'bubbles', [[false, 7], [false, 7], [true, 1], [true, 1], [true, 7], [true, 7]]);
gleich('Wavilion: +100 Attack genau dann, wenn die Attack ihr Ziel besiegt, auch ohne Schaden; ein von Guardian Angel gerettetes Ziel zählt nicht', 'wavilion', [100, 0, 100, 100, 100, 0]);
gleich('Vinepire heilt um den halben Schaden: auch wenn Fireshield antwortet, in Duel auf beiden Seiten und unter einem übernommenen Hero', 'vinepire', [[350, 300, [50, null]], [250, 300, [50, null]], [225, 310], [225, 310], [150, 300]]);
gleich('Shroomasaur: zieht 1 Karte, wenn eine eigene Karte sie vom Brett ins Deck mischt oder auf die Hand nimmt; auf gegnerische Karten hin nicht', 'shroomWeg', [[["", "", ""], 1], [["", "", ""], 0], [["", "", ""], 1]]);
gleich('Shroomasaur mit dem Zusatznamen „Sparkfly Queen" genießt den Schutz des Sparkfly Attendant wie die echte Queen', 'shroomQueen', [["Sparkfly Queen", null, 0], ["Shroomasaur", "Sparkfly Queen", 0], ["Shroomasaur", "Bird", 30]]);
gleich('Hulijing: ihr Platzieren ist eine Beschwörung, Off Duty wird angeboten und negiert es (der Effekt ist verbraucht)', 'hulijingPlatz', [[true, 0, true, 120, [], false], [true, 1, false, 400, [], false]]);
gleich('Hulijing als Creature ist Ziel für „choose a Creature and defeat it" (Burned Contract, Goldify, Midnight Assault, Ultimate Destroyer Punch), sonst nicht', 'hulijingZiel', [["Burned Contract", ["equip-1-0-0", "hero-0-0"], 0], ["Burned Contract", ["equip-1-0-0"], 400], ["Goldify", ["equip-1-0-0", "hero-0-0"], 0], ["Goldify", ["equip-1-0-0"], 400], ["Midnight Assault", ["hero-0-0", "equip-1-0-0"], 0], ["Midnight Assault", ["equip-1-0-0"], 400], ["Ultimate Destroyer Punch", ["hero-0-0"], 0], ["Ultimate Destroyer Punch", 0, 400]]);
gleich('Stellan löst auch aus, wenn der gegnerische Effekt ihn selbst einfriert oder negiert; war er es schon vorher, nicht', 'stellan', [["Icy Slime", true, ["frozen"]], ["Sparky Slime", true, ["negated"]], ["Icy Grave", true, ["frozen"]], ["Icy Slime", false, ["negated", "frozen"]]]);
gleich('Cool Repair: Rusting Crystal verdoppelt auch den halbierten Preis', 'reparatur', [[true, 3], [true, 3], [true, 6], [false, 0]]);
gleich('Cloak of Edge ist auf dem Brett kein Artifact: Fake Legendary Sword, Overheat und Disarm finden sie nicht, ein echtes Artifact schon', 'cloakKeinArtifact', [["Fake Legendary Sword", "Cloak of Edge", false, "Cloak of Edge"], ["Fake Legendary Sword", "Smug Coin", true, ""], ["Overheat", "Cloak of Edge", false, "Cloak of Edge"], ["Overheat", "Smug Coin", true, ""], ["Disarm", "Cloak of Edge", false, "Cloak of Edge"], ["Disarm", "Smug Coin", true, ""]]);
gleich('Cloak of Edge zählt als Ability: gesperrt bei negiertem Hero, Ragnarock kann auf sie reagieren und wirft sie ab, Lizbeth leiht sie', 'cloakAbility', [[1, true, 60], [0, false, 40], [true, 40, ["Cloak of Edge"], false], [[[1, true]], true, 20, "Cloak of Edge", false], [0, false]]);
gleich('Grand Feast heilt alle eigenen Ziele, auch eine Creature in der Zone eines besiegten Heroes', 'festmahl', [180, 0, 90, 90]);
gleich('REVENGE!!!: ein besiegter und sofort wiederbelebter Hero zählt als besiegtes Ziel', 'rache', [[true, true], [false, true]]);
gleich('Reiza betäubt und vergiftet auch eine gegnerisch kontrollierte Creature, die einem selbst gehört (Plant Golem)', 'reiza', [1, 0, true, true, true]);
