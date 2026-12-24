'use strict';
// Surprise-Creatures: nur verdeckt setzen, nur aus der verdeckten Lage beschwören — echte Partien (`surprise-kreaturen.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'surprise-kreaturen.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Offen aus der Hand: in keiner Phase spielbar, und der Server lehnt ab", 'hand', [2, 3, 4].map(p => [p, [], false, false, 4, ""]));
gleich("Verdeckt setzen geht weiter", 'setzen', [true, ["Pure Advantage Camel"], ""]);
gleich("Kein fremder Effekt beschwört oder platziert sie aus Hand, Deck oder Ablage", 'effekte', [[false, false, false], [true, true, true], false, false, ["Pure Advantage Camel", "Bird"], ["", "", ""]]);
gleich("Necromancy bietet sie nicht an, gewöhnliche Creatures schon", 'necromancy', [[false, ""], [true, "Bird"]]);
gleich("Mischief Invasion bietet den Banner Bearer nicht an", 'invasion', [false, true]);
gleich("Die Aktivierung legt sie weiter aufs Feld", 'verdeckt', ["Jumper Spider", []]);
gleich("Eine verdeckt eingelagerte Ushabti-Creature darf beschworen werden", 'ushabti', true);
gleich("Extra Life holt die besiegte Creature weiter zurück", 'extraLife', ["Pure Advantage Camel", []]);
