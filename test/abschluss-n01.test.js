'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n01.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n01.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Future Tech Gear mahlt erst, wenn der auslösende Effekt fertig ist: Future Tech Lamp und Database behalten alle Karten, „draw 3 cards" mit 4 Karten im Deck ist keine Niederlage; Knight of Kings [B] des Gear-Spielers hält das Mahlen nicht auf', 'gear', [[4, 5], [["Future Tech Gun", "Future Tech Fists"], 5], [null, 4, 0], 4]);
gleich('Rook of Kings [B] schützt auch vor Attacks, die mehrere Ziele einzeln treffen (Ricochet, Ultimate Destroyer Punch, Explosion Toss); Future Tech Weathercock wird gegen Ultimate Destroyer Punch angeboten', 'getrennteTreffer', [[[360, 390, 397], 119], [[280, 400, 400], null], [[400, 400, 400], 120], [[400, 400, 400], 120], [1, 400, ["Future Tech Weathercock", "", ""]], [false, 400, ["Bishop of Kings [B]", "Rook of Kings [B]", "Bird"]]]);
gleich('Heat Wave verbrennt den Rook of Kings [B] nicht mehr selbst, wenn sein Schutz greift (ohne Board of Kings brennt alles)', 'heatWave', [[false, false, false], [true, true, true]]);
gleich('Gegen die Übernahme durch Future Tech Control Device werden Castling, Barrier of Faith und Divine Gift of Rain angeboten; ein Nein lässt sie zu', 'fernsteuerung', [[true, 1, ["", "Future Tech Control Device", "Pawn of Kings [B]"]], [true, 0, ["Castling", "Future Tech Control Device", ""]], [true, 1, ["", "Future Tech Control Device", ""]], [true, 0, ["", "Future Tech Control Device", ""]], [true, 1, ["", "Future Tech Control Device", ""]], [true, 0, ["", "Future Tech Control Device", ""]]]);
gleich('Karten mit gleichem Namen: [B] und [W] sind Kopien voneinander, gezählt und bewegt wird dieselbe Liste (Iterative Testing, Madaga, Mass Multiplication, Riffel, Shanty Harpyformer, Cool Birthday Girl Monia, Grasp the Future, YOU\'RE ALIVE?!)', 'gleicherName', [["Pawn of Kings [W]", "Pawn of Kings [W]", "Iterative Testing"], ["Pawn of Kings [B]", "Pawn of Kings [W]", "Iterative Testing"], [true, true], [true, 2], [true, ["Pawn of Kings [W]", "Pawn of Kings [W]"]], [true, true], [true, "Knight of Kings [B]", ["Knight of Kings [W]"]], true, false, true]);
gleich('Future Tech Mecha Pilot Heinz: eine Future Tech Copy Device, die gerade Future Tech Gun ist, zählt neben einer Gun weder für die HP noch für den Aufstieg als weiteres Artifact (als Bazooka schon)', 'heinzKopie', [0, 100, false, true]);
gleich('Löscht Atta, Speaker of Desires den mit Future Tech Magic Modifier bzw. Divine Gift of Magic aufgedeckten Spell, bleibt eine zweite gleichnamige Handkarte verdeckt und behält ihre Stufe', 'attaModifier', [[true, 1, 0], [true, 2, -1], [true, 1, 0], [true, 2, -3]]);
