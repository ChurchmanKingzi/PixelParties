'use strict';
// PP SOD: mittlere Fehler (23.12.2026), gespielt als kleine Partien (`sod-3.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'sod-3.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("???, the Shapeshifter: erst der Hammer, dann Layn → der Aufstieg ist bereit", 'hammerDannLayn', [false, ["Layn, Defender of Deri", true], "Layn, Master of Deri's Relic"]);
gleich("???, the Shapeshifter: wandert die angelegte Gestalt zu einem anderen Hero, endet die Verwandlung sofort", 'gestaltWandert', ["Layn, Defender of Deri", ["???, the Shapeshifter", "Layn, Defender of Deri"], true, false]);
gleich("Javelin Throw wirft auch einen angelegten Hero", 'javelin', [true, "???, the Shapeshifter", true, true]);
gleich("Jean reagiert auf Karten, die Soul Shard Ren und Cool Birthday Girl Monia aus dem Deck ablegen", 'jean', [[1, 3], [1, 3]]);
gleich("Hammer Throw: die Artefakt-Sperre gilt nur im nächsten Zug des Getroffenen", 'hammerThrow', [false, [6, true], [7, false], [8, false], [9, false]]);
gleich("Tharxian Horse: Beschwörungssperre, Off Duty und Kosten beim Beschwörer", 'horse', [["normal", 2], ["Off Duty", 1, 1], ["Grinning Cat", 1], ["Kosten", 200, 400, 2]]);
gleich("Defending the Gate: jeder Effekt aus Great Offensive bekommt sein eigenes Fenster", 'torSpaeter', [[2, 70], [2, 20]]);
gleich("Front Soldier annulliert Spearman nicht", 'frontSoldier', [1, 0, 400]);
gleich("Field Standard: Creatures unter besiegten Heroes und auf der Gegnerseite sind wählbar", 'fieldStandard', [[true, 1], [true, 1]]);
gleich("Furious Anger: eigene Kopie der zerstörenden Karte, Surprise eines übernommenen Heroes, gestohlene Creature, Ausrüstung unter Tempeste Moana", 'furiousAnger', [["Kopie", [1]], ["Surprise", 0, [0]], ["Surprise", 1, [1]], ["gestohlen", 0, [0]], ["Moana", "Artifact/Creature", [1]]]);
gleich("Spike Trap: Boris verzichtet einmal auf beide Abwürfe", 'spikeBoris', [1, 3, true]);
gleich("Spy in the Enemy's Camp reagiert auf Artifact-Creatures", 'spy', [true, 1]);
gleich("Mass Routing nimmt die von Tempeste Moana verwandelte Ausrüstung mit", 'massRouting', [true, true, false]);
gleich("Siege: Masterpiece bleibt spielbar, Deepsea Treasure und Birthday Present nicht", 'siege', [["Masterpiece", true, ["Spike Trap"]], ["Deepsea Treasure", true, 2], ["Birthday Present", true, 2], ["Masterpiece", true, ["Spike Trap"]], ["Deepsea Treasure", false, 0], ["Birthday Present", false, 0]]);
