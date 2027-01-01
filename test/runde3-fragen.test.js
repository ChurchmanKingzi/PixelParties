'use strict';
// Die Regelentscheidungen der dritten Fehlersuche (Spielgestalter 1.1.2027), gespielt als kleine Partien (`runde3-fragen.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'runde3-fragen.spielweg.js')], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('beide Decks leer und beide ziehen: der Karten-Wirker gewinnt; nur das eigene leer: er verliert [Sieger, Grund]', 'gleichstand',
  { 'The Sacred Jewel': [[0, 'draw_resolved'], [1, 'deck_out']], Draw: [[0, 'draw_resolved'], [1, 'deck_out']] });
gleich('Paraseed Zombie ersetzt die Niederlage auch gegen Acid Vial [HP, Zone, Hinweis „cannot be …"]', 'paraseed', { 'Acid Vial': [1, 'Paraseed', false], Fireball: [1, 'Paraseed', false] });
gleich('Tempeste und Prophecy of Tempeste nehmen unter Storm Piano Schaden; versteinert ruht Tempestes Effekt [Schaden]', 'tempeste', { 'andere+Piano': false, 'Tempeste+Piano': true, 'Prophecy+Piano': true, 'Tempeste versteinert': false });
gleich('Overheat wählt den Hero nicht: nur „would be hit"-Surprises werden angeboten', 'overheat', { Jumpscare: 0, 'Spike Trap': 0, 'Booby Trap': 1, Firewall: 1 });
gleich('Gerrymander entscheidet beim „you may" im Ausspielen [gefragt; gelöschte Karten bzw. Ablage gesperrt]', 'gerrymander',
  { 'Golem Smash yes': [1, 1], 'Golem Smash no': [1, 0], 'The Eye of Ren yes': [1, false], 'The Eye of Ren no': [1, true] });
gleich('nach abgelehntem Reaktionsfenster ist die Wahl eines aktiven Effekts Pflicht [Gegner gefragt, abbrechbar, benutzt]', 'aktivPflicht',
  { Creature: [1, false, true], Hero: [1, false, true], Ability: [1, false, true], 'Creature ohne Reaction': [0, true, true], 'Ability ohne Reaction': [0, true, true] });
gleich('Winged Haressassin: Fireball auf genau ein Ziel zählt als „exactly one" [ein Ziel, zwei Ziele]', 'einZiel', [true, false]);
const alle = ['0/0', '0/1', '0/2', '1/0', '1/1', '1/2'];
gleich('Reaction-Creatures: der Spieler wählt die Zone unter allen freien seiner möglichen Beschwörer [angebotene Plätze, gelandet]', 'beschwoerer',
  { 'Rebelliokai Courtly Kirin': [6, '1/2'], 'Front Soldier': [alle.slice(1), '1/2'], 'Chaorc Rider Warg': [alle, '1/2'], 'Doomed Town Guard': [alle, '1/2'], 'Explosive Drone': [alle, '1/2'] });
