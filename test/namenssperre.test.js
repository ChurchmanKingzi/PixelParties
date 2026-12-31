'use strict';
// Eine Namenssperre gilt für jeden Weg ins Spiel (Spielgestalter 31.12.2026), gespielt als kleine Partien (`namenssperre.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const spiele = () => new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'namenssperre.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis : ${err.slice(-1500)}` } }); });
});
const laeufe = spiele();

test('Namenssperre: die Karte kommt auch durch Effekte nicht ins Spiel (beschwören, platzieren, anlegen, Area, Surprise setzen, Hero-Form)', async () => {
  const { 'nur die Hand': hand, ...wege } = await laeufe;
  assert.ok(Object.keys(wege).length >= 17);
  for (const [name, soll] of Object.entries(wege)) assert.deepEqual(soll, [true, false], `${name}: [ohne Sperre, mit Sperre] liegt die Karte`);   // jeder Weg spielt sie ohne Sperre wirklich
  assert.deepEqual(hand, [true, true], 'eine Sperre nur für die Hand (Knight of Kings [W]) lässt den Weg aus dem Deck offen');
});
