'use strict';
// Jede Karte, die selbst etwas in eine Support Zone legt, fragt nach der Zone (Spielgestalter 1.1.2027; `zonenwahl-karten.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'zonenwahl-karten.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
test('jede Karte fragt nach der Support Zone und legt genau dorthin [mehrere angeboten, dort gelandet]', async () => {
  const erg = await laeufe;
  assert.ok(Object.keys(erg).length > 30);
  for (const [karte, r] of Object.entries(erg)) assert.deepEqual(r, [true, true], karte);
});
