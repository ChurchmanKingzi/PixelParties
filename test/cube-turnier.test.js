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

// ── Testrunde 8 (2.1.2027) ──
gleich('kurzer Verbindungsabbruch im Draft und beim Deckbau: der Sitz kommt von selbst zurück, der Draft geht weiter; nach LEAVE nicht [pausiert, danach, Stand, `wieder`]', 'wiederkehr', { draft: [true, false, true, true], bau: [true, true, true], verlassen: [true, false] });
gleich('Draft ohne Timer: fehlen zwei und einer wird entfernt, bleibt er pausiert, bis auch der zweite weg oder zurück ist', 'voteKick', [true, true, false, 2]);
gleich('LEAVE im Turnier: das nächste Match gibt ihm die 60-s-Frist; Raumliste und neue Verbindung führen ins wartende Match, ein anderes Spiel bleibt ungestört', 'verlassen',
  { liste: [true, false, true, true], neu: [true, false, true, true], cpu: [true, true, true], match: [true, true, null] });
gleich('Ergebnisbild eines Turniermatches: keine Revanche, LEAVE führt nur in den Turnierbaum', 'ergebnis', [0, true, true]);
gleich('wer als Zuschauer zu einem laufenden Draft oder Turnier kommt, sieht den Stand und das laufende Match; ein Match allein lässt sich nicht betreten', 'zuschauer', [true, true, true, false]);
gleich('READY doppelt speichert ein Deck; ein gelöschter Cube lässt die Lobby offen und meldet den Grund', 'start', [1, 1, 'lobby', 'waiting', 2, true]);
const ohne = [[0, 0], [0, 0]];
gleich('Ranked Cube Draft: derselbe Elo-Schutz wie im Duell [Elo, Ranked-Partien]', 'elo', { frei: [[24, 1], [-24, 1]], ip: ohne, gast: ohne, fuenfmal: ohne });
gleich('Ranked Cube Draft: geteilte Plätze zählen als Durchschnitt, die Summe bleibt bei null [Elo-Änderung]', 'eloGeteilt', [24, 8, -16, -16]);
