'use strict';
// Entscheidungen des Spielgestalters vom 22.12.2026 zum Set „Rise of Monia". Echte Handler in `rise-of-monia-rulings.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'rise-of-monia-rulings.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const TRIAL = { negiert: true, gezaehlt: true, gesperrt: true };
const FAELLE = [
  ['bunnyHandlimit', 'Cute Bunny: der Abwurf auf das Handlimit erlaubt die Beschwörung, zieht aber keine Karte', { gefragt: true, deck: 3 }],
  ['camera', 'Cute Camera negiert nur Reaktionen, die Spells oder Artifacts sind', { attack: { gefragt: true, camera: false }, potion: { gefragt: true, camera: false }, spell: { gefragt: true, camera: true } }],
  ['placeToterHeld', '„place" braucht keinen lebenden Helden', { zone: ['Cute Phoenix'], hand: 0 }],
  ['krone', 'Cute Crown und Cute Princess Mary gelten auch für Necromancy', { frei: true, krone: false, mary: false, maryCute: true }],
  ['singingHaste', 'Singing darf Creatures mit „Haste" im Beschwörungszug wählen', { ohne: false, mit: true }],
  ['leben', 'das kostenlose Leben geht vor der bezahlten Rückkehr', {
    phoenix: { fragen: 0, hand: 3, zone: ['Cute Phoenix'] }, bird: { fragen: 0, hand: 3, zone: ['Cute Bird'] }, bezahlt: { fragen: 1, hand: 1, zone: ['Cute Phoenix'] } }],
  ['negierterTrial', 'ein negierter Trial sperrt weitere Spells/Attacks und zählt für The Final Trial', {
    'Trial of Dominance': TRIAL, 'Trial of Loyalty': TRIAL, 'Trial of Knowledge': TRIAL, 'Trial of Annoyance': TRIAL, 'Trial of Coolness': TRIAL }],
  ['archeologist', "Sky Archeologist spielt Powder Keg und Smuggler's Pier; ohne freien Platz fizzelt es sichtbar", {
    keg: { liegt: true, fizzle: false, imDeck: false }, kegVoll: { liegt: false, fizzle: true, imDeck: true },
    pier: { liegt: true, fizzle: false, imDeck: false }, pierVoll: { liegt: false, fizzle: true, imDeck: true } }],
  ['clown', 'The Creepy Clown of Heaven: beide Spieler dürfen, auch mit lauter eingefrorenen Helden', { eigen: 'discard', fremd: 'discard' }],
  ['boobyTrap', 'MOE Shield wird gegen eine gegnerische Surprise einmal angeboten und negiert sie', { ja: { fragen: 1, hp: 400, rahmen: 0 }, nein: { fragen: 1, hp: 300, rahmen: 0 } }],
  ['boris', 'Boris: keine seiner Karten kommt auf die gegnerische Hand (Infiltration, Handklau, Salt Worm, Loot the Leftovers)', { ohne: [1, 1, 1, true], mit: [0, 0, 0, false] }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });
