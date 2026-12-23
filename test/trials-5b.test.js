'use strict';
// „Trials and Tribulations": leichte Fehler (23.12.2026), gespielt als kleine Partien (`trials-5b.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-5b.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Divine Gift of Rain: ein Flächenzauber (Flame Avalanche, Cataclysm) fragt nur einmal; ein Nein gilt auch für die Creatures', 'regenEinmal', [1, 1]);
gleich('Unter voller Handsperre sind Divine Gift of the Deepsea und Shapeshift nicht spielbar, die Creature bleibt auf dem Brett', 'deepseaHandsperre', [[false, "Bird", 3], [true, "Bird", 3], [false, "Bird", 3], [true, "Bird", 3]]);
gleich('Cycling Demons: ist das Deck durch Knight of Kings [B] gesperrt, wird nach dem Tod eines Demons nicht gefragt', 'demonDeckZu', [0, 1]);
gleich('Serpentous Demon bietet unter einer Ziehsperre das Ziehen nicht an', 'demonZiehsperre', [[["Serpentous Demon", "", ""], 0, 1], [["Serpentous Demon", "", ""], 1, 3]]);
gleich('Infernous Demon auf dem Platz eines gefallenen Bouldor Demon kann sich selbst treffen; der Gefallene steht nicht mehr zur Wahl', 'infernousSelbst', [[[["equip-0-0-0", "Infernous Demon"]], ["", "", ""]], [[["equip-0-0-0", "Infernous Demon"]], ["", "", ""]]]);
gleich('Splashy Slime und Shiny Slime zählen Tokens ohne Level nicht als Level-0-Creatures', 'slimeTokens', [[8, -1], [4, -1], [4, -1], [4, -1], [0, 1], [0, 0], [0, 0], [0, 0]]);
gleich('Rocky Slime: die Wahl einer Creature ist Pflicht und hat keinen Abbrechen-Knopf', 'rockyPflicht', [false, 2]);
gleich('Hardy Slime und Deepsea Horror Clown: das Spott-Zeichen verschwindet, sobald der Zwang abgelaufen ist', 'spottAnzeige', [[true, true, false, false], [true, true, false, false]]);
gleich('Sparkfly Architect und Red Dragoneer bieten unter Knight of Kings [B] keine Suche an', 'sucheKnight', [0, 2, 0, 2]);
gleich('Rettet Homecoming den sterbenden Hell Fox auf die Hand, bleibt ein älterer Hell Fox in der Ablage liegen', 'fuchsHomecoming', [[true, true, []], [true, true, []]]);
gleich('Fruit Bat, Nosferapple heilt sich auch dann um den zugefügten Schaden, wenn Guardian Angel den Hero sofort wieder voll heilt', 'nosferappleEngel', [120, 400]);
gleich('Psychic Scout schützt nach dem aktuellen Level: Bird auf Level 1 nimmt den vollen Schaden, Bird auf Level 0 nimmt 50 weniger', 'scoutLevel', [20, 70]);
gleich('Pyraga: die Rückfrage nennt die Creature, die ihren Effekt eingesetzt hat', 'pyragaName', ["Lamenting Knight used its effect"]);
gleich('Pyraga: hat die Creature ihren Effekt diesen Zug schon eingesetzt (vor Pyraga oder während Pyraga gefroren war), löst ihr zweiter Einsatz nicht aus', 'pyragaErsterEinsatz', [["Pyraga", 400, 240], ["Pyraga", 400, 240]]);
gleich('Unter Knight of Kings [B] bieten Hulijing und Stellan keine Deckkarten an, Cool Repair ist grau; ohne andere Wahl wird nicht gefragt', 'knightSperre', [[0, 0, true], [1, 1, false]]);
gleich('Stellan: negiert der Gegner die Platzierung mit Off Duty (aus der Hand oder dem Deck), ist der Effekt für diesen Zug verbraucht', 'stellanOffDuty', [[1, ["", "", ""], true, 320], [1, ["", "", ""], true, 320]]);
gleich('Stellan löst auch aus, wenn der Gegner seine HP setzt (Voodoo Curse, Phoenix Bombardment); beim eigenen Voodoo Curse nicht', 'stellanHpSetzen', [[1, ["Bird", "", ""], 100], [1, ["Bird", "", ""], 1], [0, 100]]);
gleich('The Stormblade und Charm of Balance bemerken das HP-Setzen des Gegners ebenso', 'hpSetzenAusruestung', [[1, false, ["stormblade_cycle"]], [1, true, ["charm_of_balance_counter"]]]);
gleich('Stellan nennt in der Auswahl nur die Quellen, die es gibt', 'stellanText', ["Choose 1 Level 0 Creature from your deck to summon onto Stellan, the Calm Cat.", "Choose 1 Level 0 Creature from your hand — or 1 from your deck — to summon onto Stellan, the Calm Cat.", "Choose up to 2 Level 0 Creatures with different names from your hand to summon onto Stellan, the Calm Cat."]);
