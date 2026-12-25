'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n21.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n21.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Chaos Magic: auch ein Spell, den ein Effekt wirken ließ (Folgezauber von Victory Phoenix Cannon), gilt als aufgelöst und wird nicht noch einmal angenommen', 'chaosGemerkt', [5, 5]);
gleich('Chaos Magic und der Spell, zu dem sie wird, sind EIN Spell: Arthor und Santa Klaus lösen einmal aus, Tarleinn und Taio fragen einmal, Clone kopiert den gefundenen Spell, Cheering Rabbit verstärkt ihn', 'chaosEinSpell', [1, 5, 1, 1, [0, 1], 150]);
gleich('Ist bei einer Mehrfachwahl nur 1 Ziel erlaubt (Ida, zweiter Treffer von Bartas), sagt die Frage das auch; der Knopf nennt den Schaden je Ziel', 'einZielText', [[1, "Choose 1 target your opponent controls — deal 100 damage to it.", "💥 Explode! (100)"], [3, "Choose up to 3 targets your opponent controls — deal 100 damage to each.", "💥 Explode! (100)"], [2, "Choose 2 different targets (or as many as possible). Deal 100 damage to each.", "🔥 Strike! (100 each)"], [1, "Choose 1 target. Deal 100 damage to it.", "🔥 Strike! (100)"]]);
gleich('Alice zählt als Spell der Stufe ihres Destruction-Magic-Levels: Tarleinn heilt mit Level 3 um 150, mit Level 2 um 80', 'aliceStufe', [250, 180]);
gleich('Dichotomy halbiert auch einen Treffer, den Tempeste schon auf 0 gesenkt hätte (ihr Abzug gilt nicht zusätzlich); ein Bonus und Shrinks Verdopplung zählen unabhängig davon, wer zuerst lauscht', 'dichotomyTempeste', [50, 150, 40, 100]);
gleich('Rocket Sneeze: nach der ersten Kopie darf beim nächsten Ziel derselben Karte die zweite gespielt werden; ein Nein gilt für die ganze Karte', 'sneezeZweiKopien', [[2, [300, 300, 250]], [1, [350, 350, 350]]]);
gleich('Explosion Toss antwortet auch, wenn der Gegner die besiegte Creature mit Hunting in seine Support Zone holt', 'huntingToss', [1, ["", "", ""], 200, ["Explosion Toss", "Haressassin"]]);
gleich('Der Rückstoß von Fireshield auf eine angreifende Creature ist negierbar wie der von Firewall (Divine Gift of the Guardian)', 'fireshieldNegierbar', [250, ["Haressassin", "", ""], ["Divine Gift of the Guardian"]]);
