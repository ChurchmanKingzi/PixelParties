'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mu.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mu.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Vampire on Fire gegen Sculpture Theft: die gestohlene Creature kommt vom Brett (Hinzufügen) und liegt danach im Gelöscht-Stapel ihres BESITZERS; Charme nimmt aus der Hand (kein Hinzufügen, 17.12.), dort öffnet sich nichts', 'diebstahlGeloescht', {"sculpture": [["Rocky Slime"], [], false, "", ["Vampire on Fire"], 0], "charme": [["Vampire on Fire"], true, 0]});
gleich('Hell Circles: kommt das erneute Spielen nicht zustande, liegt die Karte wieder bei den gelöschten, auch neben einer zweiten Kopie (nichts verschwindet, kein Absturz)', 'hoellenkreisZurueck', [[1, false, 1, 0], [1, false, 2, 0]]);
gleich('White Sacrificial Bull als Heilziel (Entscheidungen 152 und 178 zusammen): verletzt ist er für Lamenting Knight und Magic Cobalt ein legales Ziel, mit vollen HP nicht; allein reicht er, damit die Karte leuchtet', 'bullHeilziel', [[100, false, [], 100, 0], [40, true, [["White Sacrificial Bull"]], 90, 1]]);
gleich('Schaden aus einer Quelle ohne Kartennamen (Statusticks, Opfer): das Zielfenster der Fizzle-Regel darf daran nicht scheitern', 'quelleOhneName', [50, "", true, 0]);
