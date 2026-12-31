'use strict';
// Mittlere Funde der dritten Fehlersuche (31.12.2026), gespielt als kleine Partien (`runde3-mittel.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'runde3-mittel.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Terror: ein negierter Creature-Effekt zählt nicht, auch wenn das Zugende schon auf ihn wartete [am Zug]', 'terror', { 'Spearman yes': 0, 'Spearman no': 1, 'Rolling Boulder yes': 0, 'Rolling Boulder no': 1 });
gleich('Zusatzaktion eines Heroes mit vollen Support Zones: „into a Support Zone of a Hero your opponent controls" geht direkt dorthin [Zone, Kontrolle, Besitzer, noch auf der Hand, eigene Zonen]', 'voll',
  { 'Hot Skull Potato': [['Hot Skull Potato'], 1, 0, false, 3], 'Plant Golem': [['Plant Golem'], 1, 0, false, 3], 'Elusive Hind': [['Elusive Hind'], 1, 0, false, 3] });
gleich('Unguarded Gate wird nur gegen Negationen angeboten [Fragen, Fireball trifft]', 'gate', { Fireball: [0, true], Silence: [1, true] });
gleich('Saint Nicolas: eine Potion bezahlt nur eine Reaction derselben Kette [übergebene Potions, gespielte Reactions]', 'doppelt', { '1 Potion': [1, 1], '2 Potions': [2, 2] });
gleich('Gerrymander entscheidet jedes „may" [gefragt, Folgefrage(n), abbrechbar]', 'gerry', { 'Cleansing yes': [1, true, false], 'Reaper yes': [1, 3, false], 'Cleansing no': [1, false, null], 'Reaper no': [1, 1, null] });
gleich('White Sacrificial Bull zählt als Hero: Quetzahuitl kommt erst, wenn er als Letzter fällt [gefragt, steigt herab]', 'bull', { 'Hero fällt, Bull steht': [false, false], 'Bull fällt zuletzt': [true, true] });
gleich('Piggyfied Boris schützt nicht mehr [Creature gestohlen]', 'stumm', { Boris: false, Piggyfied: true });
