'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n14.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n14.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Verzögerte Spells (Atta, Ghostly Warning) und Kreise der Hölle: kommt der Guss nicht zustande, liegt die Karte wieder im Gelöscht-Stapel, auch neben einer zweiten Kopie', 'verzoegertKopie', [[["Overcharge", "Overcharge"], 0], [["Overcharge"], 1], [["Overcharge"], 0], [true, 2, ["Overcharge", "Overcharge"]]]);
gleich('Verzögerte Spells achten ihre eigene Bedingung: Outbreak nur mit einem angeschlagenen Hero, Betrayal zahlt nichts ohne mögliches Ziel', 'verzoegertBedingung', [["Outbreak", 400, 0, ["", "", ""], ["Outbreak"]], ["Outbreak", 300, 0, ["", "", ""], ["Outbreak"]], ["Betrayal", 400, 0, ["", "", ""], ["Betrayal"]], ["Betrayal", 400, 1, ["Bird", "", ""], ["Betrayal"]]]);
gleich('Nomus Zusatzkarte ist ein eigener Zug durch einen Effekt, auch zum Rundenziehen: Codumbus darf sie ersetzen, Intrude negieren, Skeleton Demon reagiert', 'nomuZusatz', [[["Mimic", "Cavalry", "Icebolt", "Bird"], 400, 0], [["Mimic"], 400, 0], [["Mimic"], 400, 1], [["Mimic", "Cavalry"], 350, 1], [["Mimic"], 400, 0]]);
gleich('Teleport: „when this Hero performs …" gilt dem Hero, der ihn gewirkt hat, nicht dem, der jetzt auf seinem Platz steht (Güldefaber)', 'teleportWirker', [[1, 10], [0, 0]]);
gleich('True Form: der Klick in der Main Phase bietet den Aktions-Effekt der Form nur an, wenn eine Action da ist — sonst geht es gleich zurück', 'formMenue', [[2, true, [], "Gon, the Frostbringer"], [3, true, ["Güldefaber, the King of Dwarfs", "Transform back"], "Güldefaber, the King of Dwarfs"]]);
gleich('Bad Birthday Girl Cecilia: nennt der Gegner 0 Gold, bekommt sie die Karte auch unter einer Gold-Sperre (Golden Arrow)', 'ceciliaNull', [["0", true, true, 28, 14], ["5", true, false, 28, 14]]);
gleich('Boulder in a Bottle ist EINE gespielte Karte: Luck zieht einmal, Liquid Luck sucht einmal, auch wenn die Potion zur Creature wird; Gegenprobe: vom Potion Deck gelegt (Tuscan Mystic)', 'boulderEinmal', [["Luck", 2, true], ["Liquid Luck", 1, true], ["Mystic", 0, true]]);
gleich('Redirecting Aura darf auch Flächen von Creatures und Blind Destruction umlenken („would be hit by an opponent\'s Spell or Creature effect"): der Hero mit der Aura bleibt heil, der Nachbar bekommt beide Treffer', 'auraFlaechen', [[true, 1, 400, 380, 390], [true, 1, 400, 200, 300], [true, 1, 400, 200, 300], [true, 1, 400, 300, 400], [true, 1, 400, 100, 250], [true, 1, 400, 280, 340]]);
