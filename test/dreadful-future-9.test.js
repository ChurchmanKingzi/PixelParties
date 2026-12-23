'use strict';
// Leichte Fehler aus dem Playtest des Sets „Dreadful Future" (22.12.2026), gespielt im echten Spielweg (`dreadful-future-9.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-9.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
test('Visionary Genius Heinz wirft höchstens 4 Karten ab', () => assert.deepEqual(E.heinz, { abgelegt: 4, birds: 2 }));
test('Future Tech Gear reagiert nur auf Karten aus dem Deck', () => assert.deepEqual(E.gear, { deck: [true, 3], geloescht: [true, 0] }));
test('Future Tech Jetpack zählt die Ablage dessen, der den Helden kontrolliert', () => assert.deepEqual(E.jetpack, { kontrolleur: true, brettseite: false }));
test('Future Tech Battery nimmt sich nicht selbst; Copy Device prüft den Zustand nach dem Zurückmischen', () => assert.deepEqual(E.battery, { eine: false, zwei: true, copyDatabase: [true, true], copyBattery: [false, true] }));
test('Future Tech Drone ist nur mit Handkarte und Kopie in der Ablage aktivierbar', () => assert.deepEqual(E.drone, [true, false, false]));
test('Horror Clown bindet den nächsten Zug des Gegners, auch wenn er in dessen Zug erscheint', () => assert.deepEqual(E.clown, { eigener: 1, gegner: 2 }));
test('Deepsea Poltergeister kann auch Smuggler’s Pier wählen', () => assert.deepEqual(E.poltergeister, { angebot: [['area-1-0']], area: [], ablage: ["Smuggler's Pier"] }));
test('Blackport Soldier #55 schützt vor Monstrosity, Deepsea Castle und Shapeshift', () => assert.deepEqual(E.soldat, {
  mit: { frei: [], hand: [], pirate: 'Deepsea Pirate' }, ohne: { frei: ['Deepsea Monstrosity', 'Deepsea Pirate'], hand: ['Deepsea Pirate'], pirate: '' } }));
test('Guardian Beast Shu: nach der Zahlung muss eine Kopie übrig bleiben', () => {
  assert.deepEqual(E.shu, { einzige: false, genug: true, deck: true });
  assert.deepEqual(E.shuAuswahl, { fragen: 2, hand: ['Bird'], geloescht: ['Heal', 'Heal', 'Heal', 'Heal'] });
});
test('Cybug LOCUST nutzt die Zusatzzonen von Flying Island in the Sky', () => assert.deepEqual(E.locust, {
  grundzone: ['Bird', 'Phalanx Pike', 'Flying Island in the Sky', 'Cybug LOCUST', ''], nurInsel: ['Bird', 'Wheels', 'Flying Island in the Sky', '', ''] }));
test('Lunatic Hawk verdoppelt ein von Moana beschworenes Artefakt genau einmal', () => assert.deepEqual(E.hawk, { zyklen: 3, hp: 100, max: 100 }));
test('unspielbare Karten sind ausgegraut statt stumm zurückzukehren', () => assert.deepEqual(E.spielbar, {
  gesperrt: [false, false, false], frei: [true, true, true], blind: [false, true], brainstorming: [false, true] }));
test('Pawn of Kings [W] und [B] haben denselben Namen', () => assert.deepEqual(E.pawn, ['Bird']));
test('gegen Boris lehnt auch der Server Dark Gear ab', () => assert.deepEqual(E.boris, { r: false, zielwahl: false, hand: ['Dark Gear'] }));
test('ein negiertes Artefakt löst seine Kostenbefreiung ein, die von Misfire neu gewährte bleibt', () => assert.deepEqual(E.nullpreis, [0, 1, 1, 1]));
test('Cataclysm trifft auch Puppets', () => assert.deepEqual(E.cataclysm, [200, 100, 100]));
test('Alluring Light: nach einer Reaktion auf die erste Wahl nicht mehr abbrechbar', () => assert.deepEqual(E.alluring, { mit: { wahlen: [true, false], bluff: true }, ohne: { wahlen: [true, true], bluff: false } }));
test('Explosive Drone: der Todesschuss ist Pflicht', () => assert.deepEqual(E.explosiveDrone, { wahlen: [false], schaden: 150 }));
