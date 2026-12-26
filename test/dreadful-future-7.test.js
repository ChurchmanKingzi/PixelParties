'use strict';
// Mittelschwere Fehler aus dem Playtest des Sets „Dreadful Future" (22.12.2026), Paket 2, gespielt im echten Spielweg (`dreadful-future-7.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-7.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
// [erste Kopie, zweite Kopie, die einzige Kopie umhängen]
test('„only 1" bei Laser Cannon, Gear und Stormblade gilt für jeden Ausrüst-Weg, nicht fürs Umhängen', () => assert.deepEqual(E.einmalAusruestung, { cannon: [true, false, true], gear: [true, false, true], klinge: [true, false, true] }));
test('Deepsea Idol („negate all effects“) hält auch Schaden auf, der nicht negiert werden kann', () => assert.deepEqual(E.idol, { ohne: { gefragt: 1, dummyWeg: false, voegel: [120, 120] }, club: { gefragt: 1, dummyWeg: false, voegel: [120, 120] } }));
test('Iterative Testing: im selben Zug kein zweites Mal spielbar', () => assert.deepEqual(E.iterative, { vorher: true, nachher: false }));
test('Dark Gear: nur gegnerische Creatures sperren die Karte', () => assert.deepEqual(E.darkGear, { equip: true, creature: false }));
test('Ifrit kommt nur aus der Hand', () => assert.deepEqual(E.ifrit, { hand: true, ablage: false }));
test('Crescent Moon und Stormblade hören nur auf ihren Träger', () => assert.deepEqual(E.traeger, { mond: [true, false], klinge: [true, false] }));
test("The Master's Spy: Boris verhindert den ganzen Tausch", () => assert.deepEqual(E.spy, { normal: [['Juice'], ['Bird']], boris: [['Bird'], ['Juice']] }));
test('RHINOCEROS sieht Attachments, CENTIPEDE das Ziehen aus dem Potion Deck', () => assert.deepEqual(E.cybugs, { rhino: 1, centipede: 1 }));
test("Skullmael's Greatsword zählt auch ein „defeat“ ohne Schaden durch eine Attack des Trägers", () => assert.deepEqual(E.greatsword, { traeger: true, anderer: false }));
