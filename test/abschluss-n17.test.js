'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n17.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n17.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Sacred Cattle: am eigenen Zugende geopfert (Gloomy Village) hält der Stun des eigenen Ziels bis zum Ende des NÄCHSTEN eigenen Zuges, wie bei einem Tod in der Main Phase', 'cattleZugende', [["Ende", [6, true, true], [7, true, false], [8, false, false], [9, false, false]], ["Main", [6, true, false], [7, true, false], [8, false, false], [9, false, false]]]);
gleich('Elixir of Recovery: beliebig viele Ziele (hier 9)', 'elixirNeun', [0, 0, 0, 2]);
gleich('Enhanced Guard Dog antwortet auf Audience with a hostile King (die oberste Form ginge in die Ablage); angenommen bleibt der Hero aufgestiegen', 'dogGegenAudience', [[1, "Diamond, the Bulwark of Peace", 600, [], ["Audience with a hostile King"], 4, true], [1, "Diamond, the Keeper of Peace", 400, ["Diamond, the Bulwark of Peace"], ["Audience with a hostile King"], 4, false]]);
gleich('Ein Berserked Hero beschwört auch per Effekt nichts: Skullmael\'s Greatsword, Necromancy, Cute Bunny, Soul Shard Ka, Psychic Scout (Gegenprobe ohne Berserk)', 'berserkBeschwoert', [[true, true, true, 2, true], [false, false, false, 1, false]]);
gleich('Crash Landing negiert das Artifact: Rain Viola, Thunder Trumpet und Storm Piano lösen in der Ablage nicht aus; Rücknahmen laufen weiter (ATK). Gegenprobe ohne Crash Landing (zerstört)', 'crashNegiert', [["Rain Viola", true, ["Rain Viola"], false, 400, false, 0], ["Rain Viola", false, ["Rain Viola"], true, 400, false, 0], ["Thunder Trumpet", true, ["Thunder Trumpet"], false, 400, false, 0], ["Thunder Trumpet", false, ["Thunder Trumpet"], false, 320, false, 0], ["Storm Piano", true, ["Storm Piano"], false, 400, false, 0], ["Storm Piano", false, ["Storm Piano"], false, 400, true, 0], ["Club of Gobbo", true, ["Club of Gobbo"], false, 400, false, 0], ["Club of Gobbo", false, ["Club of Gobbo"], false, 400, false, 0]]);
gleich('[B] und [W] sind Kopien derselben Karte: Heinz wirft beide ab, Alice lässt sie eine Zone teilen (auch nacheinander einzeln wieder verlassen)', 'gleicherName', [[5, ["Pawn of Kings [B]", "Pawn of Kings [W]", "Pawn of Kings [B]"]], [true, true, ["Pawn of Kings [B]+Pawn of Kings [W]", "Bird", "Bird"]], [["Pawn of Kings [B]", "Bird", "Bird"], ["Pawn of Kings [W]"]]]);
