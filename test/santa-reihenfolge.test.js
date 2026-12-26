'use strict';
// Spielgestalter 26.12.2026 (Santa Klaus): „Attack/Spell wählen, Handkarten wählen, Attack/Spell wird dem Gegner gezeigt, Handkarten fliegen und sind übergeben, DANN resolved der Spell/die Attack.“
// Gespielt als kleine Partien (`santa-reihenfolge.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'santa-reihenfolge.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich("Spell mit Ziel (Fireball): gezeigt, übergeben, dann erst Bilder und Schaden", 'spell', [["gezeigt", "gabe", "wirkt"], 2, 2]);
gleich("Attack (Quick Attack): ebenso", 'attack', [["gezeigt", "gabe", "wirkt"], 2, 2]);
gleich("Spell ohne Zielwahl (Armageddon): ebenso, das erste Bild der Karte wartet", 'ohneZiel', [["gezeigt", "gabe", "wirkt"], 2, 3]);
gleich("Spell, der nur zieht (Supply Chain): erst übergeben, dann ziehen (gezogene Karten zahlen nie)", 'ziehen', [["gezeigt", "gabe", "wirkt"], 5, 2]);
gleich("Abbruch der Kartenwahl oder der Zielwahl: nichts gezeigt, nichts übergeben, die Karte bleibt auf der Hand", 'abbruch', [[[], 5, 0], [[], 5, 0]]);
gleich("In der Kette negiert: die zwei gewählten Karten gehen trotzdem", 'negiert', [2, 2]);
gleich("Reaction (Fireshield): erst übergeben, dann ihr Schaden", 'reaction', ["gabe", "gabe", "schaden"]);
gleich("Learning: jeder der beiden Spells zahlt vor seiner eigenen Wirkung", 'learning', [["gabe", "gabe", "schaden", "gabe", "gabe", "schaden"], 4]);
gleich("Ist eine gewählte Karte bis zur Übergabe weg, wählt er Ersatz", 'ersatz', [2, 2, false]);
