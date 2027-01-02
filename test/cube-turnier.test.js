'use strict';
// Cube-Turnier am echten Server (`cube-turnier.spielweg.js`, eigener Prozess): Testrunde 7 (2.1.2027).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'cube-turnier.spielweg.js')], { env: { ...process.env }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));
const MAIN = { Fireball: 1, 'Infinitely Reproducing Slime': 59 };

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('das abgegebene Deck gilt das ganze Turnier, auch wenn die Zeile in der Deckliste geändert oder gelöscht wird; Skins daraus wirken weiter [PUT, DELETE, je Spieler: Heroes, Starting Abilities, Main Deck, Side Deck, Skins]', 'deck',
  [200, 200, [true, true, MAIN, ['Heal'], { 'Gon, the Frostbringer': 'Test' }], [true, true, MAIN, ['Heal'], {}]]);
gleich('Side Decking im Best of 3 des Turniers: das nächste Spiel nimmt das getauschte Deck', 'seitendeck', [[{ Heal: 1, 'Infinitely Reproducing Slime': 59 }, ['Fireball']], [MAIN, ['Heal']]]);
gleich('wer vor einem Match weg ist, hat dieselbe Frist wie im Match: danach gewinnt der andere und das Turnier geht weiter; Rückkehr hebt sie auf', 'frist',
  { weg: [true, true], zurueck: [true, false, false, true, 'tournament'], vorher: [1, true] });
gleich('„Bonus per Pick" 0 bleibt 0; zu klein wird zur Grenze, Unsinn zum Standard [Bonus, Pack-Zeit]', 'zeiten', [[0, 30], [5, 15]]);
gleich('Zufallsdeck nach Ablauf der Deckbau-Zeit ist immer erlaubt; Gabby, the Pirate Zombie nur mit ihrer Partnerin, Potions nicht ohne Nicolas, Balta nicht ohne Asar; ein Pool mit zwei Heroes verlangt zwei', 'auto',
  [[], false, true, false, '"Balta, the Ancestral Student" needs "Asar, the Ancestral Mentor" as one of your Starting Heroes.', true]);
gleich('zwei Aufgaben des Satzes im selben Moment werten ihn einmal [Elo, Ranked-Partien]', 'doppelt', [[984, 1], [1016, 1]]);
