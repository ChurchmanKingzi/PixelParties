'use strict';
// Schwere Funde der dritten Fehlersuche (31.12.2026), gespielt als kleine Partien (`runde3-regeln.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'runde3-regeln.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Crimson Web am gegnerischen Hero: bleibt beim Tod meines Heroes derselben Spalte, geht mit dem gefesselten Hero [Zone, Instanzen, gefesselt, Ablage]', 'netz', { 'mein Hero 1': [1, 1, true, 0], 'mein Hero 2': [1, 1, true, 0], 'der gefesselte': [0, 0, false, 1] });
gleich('Idej Sword - Onima: wählbar sind die Ability Zones, wie der Client sie kennt; ein Stapel zweimal; ohne Wahl keine Frage [Fragen, Kennungen, Wisdom, Training]', 'onima', { 'zweimal Stapel': [2, true, 2, 0], 'je eine': [1, true, 1, 1], 'nur zwei': [0, true, 2, 0] });

// Karten in der Bildmitte entstehen im Client aus einem einmaligen Ereignis; nach einem Neuladen muss die offene Pflichtfrage sie nachbauen können — also ihre Karten mittragen.
test('Birthday Present, Timeless King Zi und Spice Mortar: die Frage trägt ihre Karten, der Client baut die Anzeige daraus nach', () => {
  const lies = (d) => require('node:fs').readFileSync(path.join(__dirname, '..', d), 'utf8');
  for (const [k, typ] of [['birthday-present', 'birthdayPresentPick'], ['timeless-king-zi', 'birthdayPresentPick'], ['spice-mortar', 'deckPeekPick']]) assert.match(lies(`cards/effects/${k}.js`), new RegExp(`type: '${typ}',[\\s\\S]{0,120}?cards:`), k);
  const brett = lies('public/app-board.jsx');
  for (const typ of ['birthdayPresentPick', 'deckPeekPick']) assert.match(brett, new RegExp(`mittenFrage\\.type === '${typ}'`), typ);
  for (const f of ['firstChoicePending', 'sideDeck']) assert.match(brett, new RegExp(`gameState\\.${f}`), f);
});
