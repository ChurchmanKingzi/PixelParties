'use strict';
// Testrunde 4 (1.1.2027), mittlere Funde: Schutz und Angebote gelten der Karte, auf die geantwortet wird, nicht jedem Effekt, der mitten darin dazukommt; dazu Creature-Reaktionen, Flächen-Schutz und
// Kartenverbleib. Gespielt als kleine Partien (`schutz-je-quelle.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'schutz-je-quelle.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

const mite = [0, [300, 300, 300]];
gleich('Schutz gegen Fireball: die Explosion der Bomb Mite trifft den geschützten Hero trotzdem [nicht angeboten, HP]', 'bombMite',
  { '-': [0, [150, 300, 300]], 'Test Flight': mite, 'Barrier of Faith': mite, 'Accidental Dodge': mite, Castling: mite, 'Reverse Prism': mite });
gleich('Schutz gegen eine Attack hält auch deren Pfeil ab', 'pfeil', { '-': [0, 310, 'burned'], 'Test Flight': [0, 400, ''], 'Barrier of Faith': [0, 400, ''] });
gleich('Bamboo Shield, Spectral Armor, Sculpture Guards: fremder Schaden dazwischen verbraucht den Schutz nicht [HP Hero 1, 2]', 'marke', {
  'Bamboo Shield false': [0, [250, 400]], 'Bamboo Shield true': [0, [250, 325]], 'Spectral Armor false': [0, [250, 325]], 'Spectral Armor true': [0, [250, 250]],
  'Sculpture Guards false': [0, [250, 400]], 'Sculpture Guards true': [0, [250, 325]] });
gleich('Ein Nein gegen den Fireball sperrt Bamboo Shield und Sculpture Guards nicht gegen die Bomb Mite [Fragen]', 'nein', { 'Bamboo Shield': 4, 'Sculpture Guards': 3 });
gleich('Cool Birthday Girl Monia, Defending the Gate: jeder Effekt einer Auflösung bekommt sein eigenes Angebot [HP, Fragen]', 'tor', {
  'Cool Birthday Girl Monia ja,nein': [120, 2], 'Cool Birthday Girl Monia nein,ja': [100, 2], 'Cool Birthday Girl Monia nein,nein': [20, 2],
  'Defending the Gate ja,nein': [120, 1], 'Defending the Gate nein,ja': [100, 2], 'Defending the Gate nein,nein': [20, 2] });
gleich('Ambush the Scout wird auch nach einer Kette angeboten', 'ambush', { 0: [0, true], 1: [0, true] });
gleich('The Master\'s Plan antwortet nicht auf eine ausgelöste Surprise', 'masterPlan', [["The Master's Plan"], 400]);
gleich('Racket Arrow fragt Defending the Gate', 'racket', [0, 'Cannon Tower']);
gleich('Queen of Kings [B]: Frost Rune negiert den Effekt der Creature daneben nicht', 'queen', { false: [0, false], true: [0, true] });
gleich('Preserving Puppet Vinny schützt jede Creature, deren Counter bezahlt ist', 'vinny', Object.fromEntries(['Iceage', 'Mass Routing'].map(s => [s, ['Skeleton Reaper', 'Cute Dog', 'Preserving Puppet Vinny']])));
gleich('Key bekommt auch eine gestohlene Reaction aus dem Handfenster', 'key', { false: [0, '0:hand', 250], true: [0, '0:hand', 250] });
gleich('Spider Silk Bridge liegt nach dem Tod ihres Trägers genau einmal in der Ablage', 'bruecke', [[], 1, 0, false]);
gleich('MOE Shield wird gegen Toxic Trap an einer Creature angeboten und wirkt', 'toxicTrap', [0, false]);
gleich('Ein Front Soldier als Antwort im eigenen Zug lässt die „second Action" offen', 'zweite', { false: [0, true], true: [0, true] });
gleich('Off Duty mischt einen Front Soldier aus dem Handfenster ins Deck', 'offDuty', [0, '0:mainDeck']);
gleich('Nasty Prank: der angebotene Schutz wirkt', 'prank', { '-': [0, 'pranked'], 'Test Flight': [0, ''], 'Barrier of Faith': [0, ''] });
