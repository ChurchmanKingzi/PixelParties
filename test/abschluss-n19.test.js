'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n19.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n19.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Krates gegen „a copy of it" (Cecilia) und „a Pawn of Kings" (Bishop of Kings [W]): passend ist nur diese Karte, nichts anderes aus dem Deck', 'kratesKopie', [["Magnetic Glove"], false, ["Magnetic Glove"], ["Pawn of Kings [B]"], []]);
gleich('Xalibur und eine Ability aus derselben Spalte verlassen sie auf einmal: Surprising Opportunity nimmt beide, Last Second Escape mischt beide zurück, Inheritance Ceremony zieht beide um', 'xaliburZusammen', [["Fighting", "Xalibur"], ["Fighting", "Xalibur"], ["Last Second Escape"], ["Xalibur", "Fighting", ""], 50]);
gleich('Surprising Opportunity: liegt eine Ability doppelt in einer Support Zone, darf man beide Kopien nehmen', 'zweiKopien', [2]);
gleich('Hand-Sperre („cannot draw or add cards to your hand"): Surprising Opportunity wird nicht angeboten, The Spawn Mother und Shu\'Chaku holen nichts zurück', 'handSperre', [0, false, 0, false, false, [], 1, true, 1, true, true, ["The Spawn Mother", "Xalibur"]]);
gleich('No Retreat! antwortet auch auf Reactions, die Karten zurückmischen: Last Second Escape (nur mit Karten in den Support Zones) und Cosmic Manipulation', 'noRetreatReaction', [1, 0, ["Bird", "", ""], 0, 100, ["", "", ""], 1, 1, 0, ["Cosmic Manipulation"], ["No Retreat!"]]);
gleich('Ankhota löscht jede Creature, die das Brett verlässt, auch sich selbst: Kidnapping und Capture Net nehmen sie nicht auf die Hand', 'ankhotaSelbst', [["Kidnapping", [], ["Ankhota, the Burier"], ["", "Bird", ""], 400], ["Kidnapping", [], ["Bird"], ["Ankhota, the Burier", "", ""], 410], ["Capture Net", [], ["Ankhota, the Burier"], ["", "Bird", ""], 400]]);
gleich('Eraser Beam besiegt sein Ziel: die Fragen der Vor-Schaden-Reaktionen nennen keine interne Schadenszahl', 'eraserFrage', [["Gon, the Frostbringer is about to be defeated by Eraser Beam! Activate Homerun!?"], ["Gon, the Frostbringer is about to take 150 damage from Fireball! Activate Homerun!?"]]);
gleich('Elixir of Immortality belebt eine über einen übernommenen Hero (The Master\'s Orders) beschworene Creature an ihrem Platz auf der Gegnerseite wieder, unter derselben Kontrolle', 'elixirSeitenfremd', [["The Master's Orders", "Bird", ""], 1, 0, 60]);
