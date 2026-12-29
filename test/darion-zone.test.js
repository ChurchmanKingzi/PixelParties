'use strict';
// Fehlermeldung 29.12.2026: Scepter of The Empress und Fern, the Liberated Fairy kamen mit den Artifacts in Darions gemeinsamer Zone nicht zurecht.
// Gespielt als kleine Partien (`darion-zone.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'darion-zone.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Scepter of The Empress in Darions Zone: findet die Cap neben sich und löst sie aus (Scepter liegt unten)", 'scepterVorn', [true, true, null, 1]);
gleich("… ebenso, wenn sie mitten im Stapel liegt", 'scepterMitte', [true, true, null, 1]);
gleich("… Artifacts bei Darion und an einem anderen Hero stehen zusammen zur Wahl", 'scepterZwei', ["equip-0-0-0", "equip-0-1-0"]);
gleich("Fern, the Liberated Fairy legt sich zu Darions Artifacts dazu und löst sich wieder: die übrigen bleiben liegen und aktivierbar", 'fernAnlegen', [true, ["Vampiric Sword+Slippery Skates+Fern, the Liberated Fairy", "", ""], true, "Fern, the Liberated Fairy", ["Vampiric Sword+Slippery Skates", "", ""], ["Slippery Skates"]]);
gleich("… und ein später angelegtes Artifact kommt zu ihr in dieselbe Zone", 'fernLeer', ["Fern, the Liberated Fairy+Slippery Skates", "", ""]);
gleich("Aufstieg zu Fern: drei Artifacts in Darions einer Zone bezahlen ihn", 'aufDrei', [true, "Fern, the Liberated Fairy", ["Cap of The Fool", "Slippery Skates", "Vampiric Sword"], []]);
gleich("… aus vier wählt der Spieler drei", 'aufVier', [true, "Fern, the Liberated Fairy", ["Cap of The Fool", "Staff of The Magician", "Vampiric Sword"], ["Slippery Skates"]]);
gleich("… zwei bei Darion, eines an einem anderen Hero", 'aufGemischt', [true, "Fern, the Liberated Fairy", ["Cap of The Fool", "Slippery Skates", "Vampiric Sword"], []]);
gleich("… aus dem Stapel zu wenig genommen: der Rest wird nachgefragt", 'aufRest', [true, "Fern, the Liberated Fairy", ["Cap of The Fool", "Staff of The Magician", "Vampiric Sword"], ["Slippery Skates"]]);
gleich("… Abbruch kostet nichts", 'aufAbbruch', [true, "Fern, the Ship Slave", [], ["Vampiric Sword+Slippery Skates+Cap of The Fool"]]);
gleich("… zwei Artifacts reichen nicht", 'aufZwei', [false, "Fern, the Ship Slave", [], ["Vampiric Sword+Slippery Skates"]]);
gleich("… ohne Darion unverändert", 'aufNormal', [true, "Fern, the Liberated Fairy", ["Cap of The Fool", "Slippery Skates", "Vampiric Sword"], []]);
