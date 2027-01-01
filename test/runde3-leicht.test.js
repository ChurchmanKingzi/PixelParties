'use strict';
// Leichte Funde der dritten Fehlersuche (1.1.2027), gespielt als kleine Partien (`runde3-leicht.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'runde3-leicht.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Club of Gobbo schlägt Storm Pianos Schutz durch [ohne, mit Keule: Schaden]', 'keule', [false, true]);
gleich('Bamboo Shield wird gegen Karten ohne Schaden nicht angeboten', 'ohneSchaden', { 'Icy Grave': 0, 'Burning Finger': 1 });
gleich('Polymorph, Intrude, Prophecy of Tempeste: die Grenze gilt beim Umhängen [Hero mit Kopie, anderer eigener Hero, dieselbe Karte dorthin, Hero des Gegners]', 'einmal',
  { Polymorph: [false, true, true, true], Intrude: [false, false, true, true], 'Prophecy of Tempeste': [false, false, true, true] });
gleich('„only summon 1 per turn" sperrt keine Übernahme [beschworen, Grund, Platzieren gesperrt]', 'uebernahme', [true, null, true]);
gleich('Lethe spielt nach einer Niederlage im Gegnerzug keine Reaction [vorher, nachher]', 'lethe', [1, 0]);
gleich('kein weiterer Spell in der Kette auf den eigenen Trial [Silence, Unguarded Gate]', 'trial', { 'Trial of Coolness': [1, 0], Fireball: [1, 1] });
gleich('von Off Duty negierter Front Soldier zählt als Action [auf dem Brett, Zugzähler]', 'offDuty', [false, 2]);
gleich('Stowaway mit vollen eigenen Zonen geht direkt zum Gegner [gespielt, Zone, Kontrolle, Besitzer, Hero negiert]', 'stowaway', [true, 'Stowaway', 1, 0, true]);
gleich('… und bei mehreren möglichen Heroes wählt der Spieler den verhinderten Beschwörer, nur ihn trifft Bleed [Fragen, abbrechbar, angeboten, HP Hero 0, HP Hero 2]', 'offDutyWahl',
  { 0: [1, false, ['hero-1-0', 'hero-1-1', 'hero-1-2'], 350, 400], 2: [1, false, ['hero-1-0', 'hero-1-1', 'hero-1-2'], 400, 350] });
