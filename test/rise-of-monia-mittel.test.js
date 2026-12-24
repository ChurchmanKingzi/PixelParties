'use strict';
// Mittlere Fehler aus dem Playtest des Sets „Rise of Monia" (22.12.2026). Echte Handler in `rise-of-monia-mittel.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'rise-of-monia-mittel.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const FAELLE = [
  ['kratesBoris', 'Krates gegen Boris: der Suchende bekommt die von Krates gewählte Karte, die übrigen werden gelöscht', { ohne: { hand: 1, gegner: 1, geloescht: 1 }, mit: { hand: 1, gegner: 0, geloescht: 2 } }],
  ['knowledge', 'Trial of Knowledge gilt für den Rest der Partie, auch ohne die Karte in der Ablage', { stufe: 0 }],
  ['phoenixKontrolle', 'Cute Phoenix kehrt nach bezahlter Rückkehr unter meiner Kontrolle zurück', { hand: 0, kontrolle: 0 }],
  ['dog', 'Cute Dog: keine Suche unter Handsperre, keine Beschwörung durch einen gefesselten Helden', { frei: true, gesperrt: false, summon: true, webbed: false }],
  ['marketeer', 'Black Marketeer bleibt eine pro Spiel, auch unter The Creepy Clown of Heaven', { liegt: ['Black Marketeer'], nochmal: false }],
  ['charme', 'Forbidden Curse of Aging: Charme zählt nicht mehr', { vor: 1, nach: 0 }],
  ['camera', 'Cute Camera: das Gold der noch offenen Karte ist verplant', { vier: false, acht: true }],
  ['insel', 'Flying Island: Artifact Creatures, Necromancy und Army of the Cute nutzen die Inselzonen, Ausrüstung nicht', { robird: [true, 'Robird'], blade: [false, ''], necro: 'Bird', army: 'Cute Bunny' }],
  ['bogen', 'Heart-Shaped Bow: der Angriff löst Aquatic Shield nicht aus', { ohne: true, mit: false }],
  ['monia', 'Cool Rescuer Monia wird je Aktivierung und bei Stufenänderungen gefragt', { je: [1, 1], stufe: 1 }],
  ['moniaAuftritt', 'Cool Rescuer Monia: beim Retten erst ihr Kartenbild, dann der Dash', { schaden: [['card_reveal', 'play_ram_animation'], 1, 2], zerstoeren: [['card_reveal', 'play_ram_animation'], 1, 2] }],
  ['kidnapping', 'MOE Shield wird gegen Kidnapping angeboten und negiert es', { fragen: 1, liegt: ['Bird'] }],
  ['singing', 'Singing rechnet mit der aktuellen Stufe', { eins: true, zwei: false }],
  ['mini', 'Cute Annoyance Mini beschwört gefesselt nicht zusätzlich', { frei: { zone: ['Cute Bird'], hand: [] }, bound: { zone: [], hand: ['Relic in the Sky', 'Cute Bird'] } }],
  ['liberation', 'Liberation: eine blockierte Creature hält die übrigen nicht zurück', { bird: true, drueben: ['Cute Phoenix'] }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });
