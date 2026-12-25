'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n03.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n03.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Cute Bunny: unter einer Sperre der Zusatzaktionen und an einem Hero, der keine Action mehr haben darf, wird sie nicht angeboten und geht nie verloren', 'bunnySperre', [[1, 1, "Cute Bunny"], [0, 1, ""], [0, 1, ""]]);
gleich('Pink Sky und Anti Magic Zone: Defending the Gate schützt die eigenen Creatures, Cool Birthday Girl Monia wird je Creature gefragt (wie bei Null Zone)', 'himmelTor', [["Pink Sky", 1, 0, false], ["Pink Sky", 0, 1, false], ["Anti Magic Zone", 1, 0, false], ["Anti Magic Zone", 0, 1, false]]);
gleich('Eine übernommene Maho beschwört nur eine Double Creature je Zug als Zusatzaktion; ihre Suche zeigt das Deck nicht in Ziehreihenfolge', 'mahoUebernommen', [true, false, 2, ["Iceage", "Icebolt", "Overheat"]]);
gleich('Cute Cat, die Wildur auf den Coolness Stack legt, ist nicht in die Ablage gekommen: kein Mahlen — die nächste Katze im selben Zug mahlt', 'katzeWildur', [["Abwurf", 1, 1], ["Abwurf", 1, 5], ["Mühle", 1, 1], ["Tod zu zweit", 1, 5]]);
gleich('Ein mitten im Zug übernommener Wildur legt die erste Karte dieses Zuges, die in die Ablage ginge, auf den eigenen Coolness Stack', 'wildurUebernommen', ["Cute Conversion", ["Heal"]]);
gleich('Bifab: legt Hipdall die gewählte Karte vom Deck auf den Stack, wird nach dem Preis neu gewählt', 'bifabHipdall', [["Quick Attack", "Bifab, Bridge to Coolness", "Icebolt"], "Fireball", [true, false]]);
gleich('Cute Familiar, die beim Tod gelöscht wurde (Ghazma), bringt am Zugende keine andere Kopie aus der Ablage zurück', 'familiarGeloescht', [["Cute Familiar", ["Cute Familiar"], []], ["", ["Cute Familiar"], ["Cute Familiar"]]]);
gleich('Galerien aus dem Deck (Lolki, Prophecy of Coolness, Cooldin …) stehen nie in Ziehreihenfolge; angesehene oberste Karten (Enigma) schon', 'galerieFolge', [["Archer", "Bird", "Castle of the Light Brigade", "Heal", "The Cosmic Depths", "Wowhalla, the Hall of the Cool"], ["Archer", "Bird", "Castle of the Light Brigade", "Heal", "The Cosmic Depths", "Wowhalla, the Hall of the Cool"], ["Castle of the Light Brigade", "The Cosmic Depths", "Wowhalla, the Hall of the Cool"], ["Heal", "The Cosmic Depths", "Heal", "Wowhalla, the Hall of the Cool", "Heal"]]);
gleich('Doctor Fester: ein Hero, der nicht bluten kann (Johanna schützt ihn), beschwört ihn nur mit seiner normalen Action', 'festerSchutz', [[true, 1, "Doctor Fester", 3, true], [false, 0, "Doctor Fester", 4, false]]);
gleich('Phatnir und Gigantisaur Spinor: die Zielwahl nennt den Schaden samt Zuschlag (Spirit of the Ultimate Gun)', 'vorschauGun', [["Deal 600 (300+300) damage", 600], ["deal 100 (50+50) damage", 100]]);
gleich('Cute Phoenix zählt auch Artifact Creatures der Ablage (Powder Keg)', 'phoenixKeg', 100);
gleich('Cute Hydra: die Rettungsfrage nennt den Coolness Stack lesbar', 'hydraText', "Cute Hydra would be deleted from your Coolness Stack");
gleich('Mystery Box, Rain Viola, Storm Piano, Thunder Trumpet: von Wildur auf den Coolness Stack gelegt, sind sie nicht in die Ablage gekommen und lösen nicht aus', 'wildurAndere', [["Mystery Box", true, 1], ["Rain Viola", true, 0, 250, 400, false], ["Storm Piano", true, 0, 250, 400, false], ["Thunder Trumpet", true, 0, 250, 400, false], ["Mystery Box", false, 3], ["Rain Viola", false, 1, 250, 400, true], ["Storm Piano", false, 0, 400, 400, true], ["Thunder Trumpet", false, 0, 250, 320, true]]);
