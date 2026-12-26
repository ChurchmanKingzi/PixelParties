'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-p3.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-p3.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Entscheidung 184: Paraseed-Gift liegt als eigener Stapel neben sonstigem Gift; geht die Paraseed, geht nur ihr Stapel, das übrige Gift ist danach wieder heilbar', 'giftGetrennt', [[0, [1, 1, true], [370, 370], [1, 1, true], null, null], [2, [3, 1, true], [310, 310], [3, 1, true], [2, 0, false], null]]);
gleich('Ebenso unter Stinky Stables, bei unentfernbarem Gift (Venom Infusion mit Decay Magic 3) und wenn die Paraseed ruht statt geht', 'giftGesperrt', [["Stinky Stables", [3, 1, true], [2, 0, false], [2, 0, false]], ["", [3, 1, true], [2, 0, true], [2, 0, true]], ["", [3, 1, true], [2, 0, false], [3, 1, true]]]);
gleich('Zwei Paraseeds halten zwei Stapel, jede nur ihren; neues Gift kommt dazu und bleibt, wenn beide gehen', 'giftJeParaseed', [[2, 2, true, 1], [4, 2, true, 0], [3, 1, true, 0], [2, 0, false, 0]]);
gleich('Eine besiegte Paraseed nistet beim vergifteten Angreifer: ihr Stapel kommt dazu, der Tick (ein Treffer) zählt alle und senkt die max HP einmal um den ganzen Betrag; Paraseed Greenhouse trägt nur ihren Stapel zum neuen Hero', 'giftNistet', [[[3, 1], null, null], "Paraseed", [250, 310], true, [[2, 0], [1, 1], null]]);
gleich('Resistance fängt an einem Hero mit Paraseed weiter fremdes Gift ab, aber nur die neuen Stapel; das Paraseed-Gift und schon liegendes Gift bleiben', 'giftResistance', [[[1, 1], [1, 1], 1], [[2, 1], [2, 1], 1], [[1, 0], [1, 0], 1]]);
gleich('Chilly Wizard überträgt sein Gift zusätzlich zum Paraseed-Gift; geht er, bleibt der Stapel der Paraseed, und umgekehrt', 'giftWizard', [[[3, 1], [2, 0]], [[3, 1], [1, 1]]]);
gleich('Entscheidung 210: unter Petrification Break schadet auch schon vorhandener Burn und Poison nicht mehr (die Status bleiben liegen), ebenso unter Gibbous Moon, Johanna und Light Ball, bei Creatures unter Light Ball; Stoneskin hält nur neue ab', 'unberuehrt', [["Petrification Break", 400, 2], ["negative_status_immune", 400, 2], ["Johanna, Crusader of Light", 400, 2], ["Light Ball", 400, 2], ["Stoneskin", 280, 2], ["", 280, 2], ["Creature", true, 0], ["Creature", false, 30]]);
gleich('Ebenso der echte Ablauf: ein betäubter, vergifteter Hero nutzt Petrification Break und nimmt zu Beginn seines nächsten Zuges keinen Schaden; Bleed nach der eigenen Aktion schadet auch nicht', 'petrificationBreak', [[[true, 280, false], 280, 280, ["bleeding", "burned", "poisoned"]], [[null, 280, true], 160, 110, ["bleeding", "burned", "poisoned"]]]);
gleich('Entscheidung 163: nach Lockes Negierung ist auch eine Creature bis zu ihrem nächsten Zug immun; Locke negiert sie nicht in zwei aufeinanderfolgenden Zügen, danach wieder. Heroes wie bisher', 'lockeImmun', [["equip-1-0-0", [true, false, true]], ["hero-1-0", [true, false, true]]]);
gleich('Entscheidung 162: Zhuque darf einen brennenden Hero wählen, solange eine seiner Creatures noch nicht brennt; brennen schon alle, nicht mehr', 'zhuqueBrennt', [[2, 1, true, [true, true]], [2, 2, false, [true, true]], [0, 0, false, []]]);
gleich('Entscheidung 183: schon Gefrorene sind für Icy Grave, Divine Gift of Biseria, Instant Cryo Stasis und Icy Slime wählbar, und es gilt der längere Frost (nie addiert, nie verkürzt, auch nicht durch Gons Zusatzrunde)', 'laengererFrost', [["Icy Grave", "hero", 3, true, 3, null], ["Icy Grave", "hero", 2, true, 3, null], ["Icy Grave", "kreatur", 3, true, 3, null], ["Icy Grave", "hero", 1, true, 2, null], ["Icy Grave", "hero", 3, true, 3, null], ["Icy Grave", "kreatur", 1, true, 2, null], ["Icy Grave", "kreatur", 3, true, 3, null], ["Divine Gift of Biseria", "hero", 1, true, 3, null], ["Divine Gift of Biseria", "kreatur", 2, true, 3, null], ["Divine Gift of Biseria", "hero", 5, true, 5, null], ["Instant Cryo Stasis", "kreatur", 1, true, 9999, null], ["Instant Cryo Stasis", "kreatur", 9999, false, 9999, null], ["Snowstorm Mischief", "kreatur", 1, true, 2, null], ["Icy Slime", "hero", 1, true, 1, 0], ["Icy Slime", "kreatur", 3, true, 3, null]]);
gleich('Ebenso an Grand Inquisitor Karian (ihr Frost liegt still, zählt aber): Icy Grave verkürzt einen längeren Frost nicht', 'frostKarian', [[3, false, 3], [1, false, 2]]);
gleich('Water Golem hält sich an dieselbe Immunität: eine eben erst frei gewordene Creature negiert er erst wieder, wenn ihr nächster Zug begonnen hat', 'golemImmun', [[0, true, false], [1, false, true]]);
