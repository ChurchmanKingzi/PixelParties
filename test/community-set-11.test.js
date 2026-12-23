'use strict';
// Leichte Funde des Community-Sets, gespielt als kleine Partien (`community-set-11.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-11.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Effekte ohne Nutzen sind nicht anklickbar', 'leereKlicks', { harpy: false, diver: false, mite: false });
gleich('Karten ohne mögliche Wirkung sind ausgegraut und werden abgelehnt', 'ausgegraut', { doom3: [true, false], doom4: [false, true], guardian: [false, false], illusion: [true, false] });
gleich('Divine Awakening: ein per Golden Apple geliehener Hero ist kein Träger', 'erwachen', true);
gleich('Petrification Break mit einem übernommenen, betäubten Hero', 'versteinert', ['Petrification Break', false]);
gleich('Monster Nest legt auch Drei-Zonen-Creatures', 'nest', ['Populated Island Turtle', '_ZoneBlocked', '_ZoneBlocked']);
gleich('Charm of Balance mit 8 Handkarten geht sofort in die Ablage', 'charm', [true, false]);
gleich('Blood-Soaked Coin zahlt auch bei der heilenden Hydra', 'hydra', 30);
gleich('Giga Steroids: ein Hero-Effekt als zweite Aktion beendet die Action Phase', 'steroide', [3, 4]);
gleich('Sword in a Bottle: nur eines pro Zug, auch nach Verpuffen oder mit 0 Attack', 'schwert', [true, false, true, false]);
gleich('Dark Deal wird auf dieselbe Aktivierung nur einmal angeboten', 'darkDeal', 1);
gleich('Chasing the Legend wird unter Hand-Sperre nicht angeboten', 'legende', 'Chasing the Legend');
gleich('Lawn Gnome behält seine Zugsperre bei Homecoming', 'gnom', [true, false]);
gleich('Gobbo zahlt auch für Jump in the River', 'gobbo', 200);
gleich('Hand of Death: „the user“ ist der Skeleton Priest, nicht sein Hero', 'handDesTodes', [false, true]);
gleich('Luck zieht auch bei gespielten Ascended Heroes', 'luck', ['Stormkissed Waflav', true, 2]);
gleich('Elana zählt eine mit Skulltop Castle markierte Karte nicht mit', 'skulltop', ['3', '4']);
gleich('Abgebrochene Area-Aktivierung steht nicht im Kampflog', 'pier', 0);
gleich('Box Spider bietet unter Knight of Kings [B] keine Suche an', 'box', 0);
gleich('Wiederbelebung: Paraseed Control hält 100 HP, Rick darf über das Maximum', 'belebt', [100, 600, 400]);
gleich('Elven Rider reagiert auf jede besiegte Elven', 'rider', ['Elven Rider', 0]);
gleich('Pseudonia mit gewonnenem Heinz-Effekt zählt angelegte Ausrüstung sofort', 'pseudonia', 100);
gleich('Jungle Wall negiert das Selbstlöschen von Hell Fox', 'hellFox', ['gelöscht', 'gelöscht', 'Ablage', 'Ablage']);
