'use strict';
// Funde der zweiten Fehlersuche vom 31.12.2026, gespielt als kleine Partien (`runde2-funde.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const spiele = () => new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'runde2-funde.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis : ${err.slice(-1500)}` } }); });
});
const laeufe = spiele();
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('die Hilfsprozesse liefern ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
// je Lauf (nur A tauscht, beide tauschen): [Start vor dem fertigen Tausch, Handkarten beim Start, jede Handkarte hat ihre Instanz]
gleich('Mulligan: die Partie beginnt erst, wenn die neue Hand liegt', 'mulligan', [[null, [5, 5], [true, true]], [null, [5, 5], [true, true]]]);
// immun gegen Freeze/Stun/Negation nach jedem der folgenden 6 Zugwechsel
gleich('Null Zone und Crown: die Creature ist danach nur bis zu ihrem nächsten Zug immun', 'immun', { nullZone: [0, 0, 1, 1, 0, 0], crown: [1, 1, 0, 0, 0, 0] });
// [genommen/gezogen, Ereignisse an den Gegner mit dem Namen, Name im Server-Protokoll]
gleich('Karten aus dem Gegnerdeck und gezogene Potions bleiben dem anderen Spieler verborgen', 'geheim', { 'Infiltration 1': [true, [], true], 'Infiltration 3': [true, [], true], 'Cell Escape': [true, []], 'Finders Keepers': [true, []], potion: [true, []] });
gleich('Teal Fishing Rod bleibt spielbar, wenn Scales of Justice liegt', 'rod', [[true, true], [true, true]]);
gleich('Hulijing als Fun-Fun Circus Clown zählt sich nicht selbst mit', 'clown', [false, true]);
