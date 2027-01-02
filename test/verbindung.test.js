'use strict';
// Verbindungsverlust, Sätze und Aufgabe am echten Server (`verbindung.spielweg.js`, eigener Prozess): schwere Funde der dritten Fehlersuche (31.12.2026).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'verbindung.spielweg.js')], { env: { ...process.env }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('eine Revanche nach Best-of-3 beginnt bei 0:0 [Satz 1, Stand nach Spiel 1 der Revanche samt Satzende, es geht weiter]', 'revanche', [[2, 0], [[0, 1], false], true]);
gleich('Neuladen zwischen zwei Spielen: Sitze, Side-Deck-Phase und Startspieler-Wahl bleiben, Spiel 2 beginnt [Host, Gast]', 'neuladen', [[2, 2, true, true], [2, 2, true, true]]);
gleich('wer nach der Frist nicht zurück ist, verliert den Satz; der andere behält sein Ergebnis, danach verschwindet der Raum', 'weg', [[1, 'disconnect_timeout', 'finished', false, false], true, [1, 'disconnect_timeout', 'finished', false, false], true]);
gleich('der Gastgeber als Zuschauer geht: die Partie läuft weiter [Raum, room_closed, Zuschauer, neuer Gastgeber, Ergebnis]', 'zuschauer', [true, false, 0, true, false]);
gleich('Tab auf dem Ergebnis eines CPU-Duells zu: der Raum wird nach der Frist abgebaut, bei Rückkehr bleibt er', 'solo', [true, true, false, true, true, true]);
gleich('Skill Test: wer mit offener Zielwahl geht oder nach dem Ausscheiden LEAVE klickt, hält niemanden auf [Zielwahl offen, weiter, Nächster greift an, ausgeschieden]; „your opponent" ist der gewählte Gegner', 'skilltest',
  { surrender_game: [true, true, true, 1], leave_game: [true, true, true, 1], weg: [true, true, true, 0], neuladen: [true, true, true, true], gegnerwahl: ['playerPicker', 0, 0, 3], danach: [3, true, true, true], dauer: [1, [0, 2], [10, 30, 20]],
    butterfly: [[0, 2], [0, 0, 150]], storm: [[], [210, 0, 210]], ausgeschieden: [[1], [1], true] });
gleich('„Start" doppelt oder mitten im Spiel, Zuschauen und Raum verlassen mitten im Spiel [Hände, gleiche Engine, Sitze, Sieger, Grund, room_closed]', 'riegel', [[5, 5], true, 2, 1, 'surrender', false]);
gleich('eine Revanche beginnt mit dem Ausgangsdeck, nicht mit dem Stand nach dem Seitendeck-Tausch [im Satz getauscht, Revanche = Ausgang]', 'ausgangsdeck', [true, true]);
gleich('Doppelklick auf „Confirm" beantwortet die nächste Zielwahl nicht [mit Nummer, ohne Nummer]', 'doppelklick', ['offen', 'beantwortet']);
gleich('Zuschauer nach einem Verbindungsabbruch: aktueller Stand, laufende Kette, kein zweites Passwort; Probezüge der CPU lassen ihn verbunden; Spieler ohne offene Kette: Leiste räumen', 'wiederda',
  { ohnePasswort: false, neu: [true, null], probe: [true, false], zurueck: [77, true], danach: false, spieler: [true, null] });
gleich('Neuladen nach der Mulligan-Antwort fragt nicht noch einmal [vorher, nachher, Gegner]; Startspieler-Wahl: der Gewinner erfährt, wer wählt [Gewinner, Verlierer]', 'entschieden', [[false, true, false], [true, null]]);
gleich('Skill Test: Neuladen in der Vorbereitung führt in den Raum zurück [beim Erstellen, nach dem Neuladen, Phase, Hand]', 'vorbereitung', [false, true, 'prep', true]);
gleich('Single Hero: ein gebannter äußerer Hero kommt nicht ins Side Deck [gebannt, erlaubt]', 'singlehero', [false, true]);
gleich('Doppelklick auf Tutorial/CPU-Duell: je eine Partie; ein zweiter Tab geht zu: der Warteraum bleibt, erst der eigentliche Tab beendet ihn', 'doppeltab', [1, 1, true, false]);
gleich('Aufgabe im Mulligan-Tausch und schnelle Revanche: die neue Partie startet nicht ohne ihren Mulligan [offen, Phase]', 'tausch', [true, 0]);

// ── Testrunde 8 (2.1.2027) ──
gleich('Warteraum: eine kurze Trennung kostet nichts, ein Start wartet, nach der Frist ist der Platz bzw. der Raum weg, und der Zurückgekehrte erfährt es [Sitze während, danach, Gastgeber, verbunden, `wieder`]', 'warteraum',
  { duell: [2, 2, true, true, true], skilltest: [2, 2, true, true, true], platzWeg: [true, 1, true], raumWeg: [false, true, true] });
gleich('Spieler-Passwort gilt auch beim Wechsel vom Zuschauerplatz, aber nur einmal; ein Doppelklick ergibt einen Sitz [gefragt, sitzt, falsch gemeldet, sitzt, richtig, als Zuschauer, wieder am Tisch, neu beigetreten]', 'passwort', [true, 0, true, 0, 1, 1, 1, 1]);
gleich('Revanche und Abbau des Raums nur durch die beiden Spieler, Revanche nur nach entschiedenem Satz', 'revancheSitz', [0, [1, 0], true]);
gleich('Ranked Skill Test: gleiche IP und Gäste zählen nicht gegeneinander, die anderen werten nach ihrem Platz unter den Zählenden [Elo je Platz]', 'eloSkilltest', { frei: [24, 8, -8, -24], ip: [24, 24, -8, -24], gast: [24, 0, -24, null], alle: [null, null, null, null] });
gleich('kaputte Nachrichten, Züge nach Spielende und leere oder erfundene Pflichtziele bewirken nichts [Fehler, Wahl noch offen, richtige Antwort, Phase unverändert]', 'nachrichten', [[], 'offen', true, true]);
