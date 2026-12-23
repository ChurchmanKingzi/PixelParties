'use strict';
// „Around the World 1": Entscheidungen des Spielgestalters vom 23.12.2026, gespielt als kleine Partien (`around-world-1-3.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-1-3.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('No Retreat! negiert den Zyklus der Stormblade, „once per turn" bleibt verbraucht', 'klingeNegiert', [1, [], true, 1, 1]);
gleich('The Stormblade ohne Antwort: zwei Karten gemischt', 'klingeOffen', [1, [2], false, 1, 1]);
gleich('No Retreat! negiert den Auslöser von Crescent Moon, die nächste Aktion löst wieder aus', 'mondNegiert', [1, [], true, 1, 2]);
gleich('Crescent Moon ohne Antwort: zwei Karten gemischt', 'mondOffen', [1, [2], false, 1, 2]);
gleich('Der Treffer-Zyklus der Stormblade mischt die Hand des Getroffenen: keine Frage von No Retreat!', 'klingeTreffer', [0, [3]]);
gleich('No Retreat! negiert Bonded Companion Orphy', 'orphy', [1, ['Bird', 'Quick Attack', 'Tea', 'Tea']]);
gleich('No Retreat! negiert den Burn von Priest of Luna, der Preis bleibt bezahlt', 'luna', [1, false, 0]);
gleich('No Retreat! negiert den Schutz von Future Tech Weathercock, der Preis bleibt bezahlt', 'weathercock', [1, 1, [], true]);
gleich('Ushabti: mit negierten Abilities keine Beschwörung, mit nur negiertem Effekt schon', 'ushabti', [true, true, false]);
gleich('Soul Shard Sah als Sleeping Beauty: Wahl, Band, sichtbares Verpuffen, keine Bindung', 'sah', [1, [[0, 1]], ['Sleeping Beauty'], false, 400]);
gleich('Eine gestohlene Creature geht in die Ablage ihres ursprünglichen Besitzers', 'gestohlen', [1, ['Bird'], []]);
test('Die Cardinal Beasts sind nur auf dem Brett unbeeinflusst (Kartentext)', () => {
  const karten = require('../data/cards.json').filter(c => /^Cardinal Beast /.test(c.name));
  assert.equal(karten.length, 4);
  for (const c of karten) assert.match(c.effect, /^This Creature on the board is unaffected by all cards and effects\./);
});
