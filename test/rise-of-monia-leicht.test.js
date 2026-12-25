'use strict';
// Leichte Fehler aus dem Playtest des Sets „Rise of Monia" und Tempeste Moana × Flying Island (22.12.2026). Echte Handler in `rise-of-monia-leicht.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'rise-of-monia-leicht.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => {
  assert.ok(E, r.stderr || r.stdout);
  for (const [name, v] of Object.entries(E)) assert.equal(v.fehler, undefined, `${name}: ${v.fehler}`);
});

const FI = 'Flying Island in the Sky', EQ = 'Pocket Catapult';
const FAELLE = [
  ['moanaUmzug', 'Moana: Equip darf auf die Inselzone und zieht in eine Grundzone, sobald sie nicht mehr aktiv ist', { ok: true, vor: ['Bird', '', FI, EQ, ''], nach: ['Bird', EQ, FI, '', ''], platz: 1 }],
  ['moanaAblage', 'Moana: ohne freie Grundzone wandert das Equip in die Ablage', { vor: EQ, nach: '', ablage: true }],
  ['moanaAttachment', 'Moana: Attachments dürfen auf die Inselzone, ohne sie nicht', { mit: ['Light Ball'], ohne: [] }],
  ['moanaDritte', 'Moana: die dritte Karte des Zuges ist keine Creature und darf nicht auf die Insel', { insel: false, grund: true }],
  ['moanaEnde', 'Moana: wirkt kein Effekt mehr, werden die Creatures wieder gewöhnliche Equips und erwachen mit ihr samt HP; eine zweite oder geerbte wirkende Instanz hält sie wach', {
    allein: { nachher: ['Artifact||false|0'], wiederWach: ['30|50'], ablage: 1 },
    zweite: { nachher: ['Artifact/Creature|50|false|3', 'Artifact/Creature|30|true|0'], wiederWach: ['50|50', '30|50'], ablage: 0 },
    geerbt: { nachher: ['Artifact/Creature|50|false|3', 'Artifact/Creature|30|true|0'], wiederWach: ['50|50', '30|50'], ablage: 0 },
    beideAus: { nachher: ['Artifact||false|0'], wiederWach: ['30|50'], ablage: 1 },
    geerbtAus: { nachher: ['Artifact||false|0'], wiederWach: ['30|50'], ablage: 1 },
    pseudonia: { nachher: ['Artifact/Creature|50|false|3', 'Artifact/Creature|30|true|0'], wiederWach: ['50|50', '30|50'], ablage: 0 },
  }],
  ['cpuInsel', 'Die CPU nutzt die Inselzonen für Creatures und, mit Moana, für Equips/Attachments', { attachment: 'Light Ball', mit: { hi: 0, liegt: EQ }, ohne: { hi: -1, liegt: '' }, creature: true }],
  ['pillow', 'Cloud Pillow ist ausgegraut, wenn schon alles „Cloudy" ist', { frei: true, nurBird: true, alles: false }],
  ['bunnyFrage', 'Cute Bunny fragt je Kopie auf der Hand genau einmal', { fragen: 1, liegt: 'Cute Bunny' }],
  ['mini', 'Cute Annoyance Mini: zwei einzelne Abwürfe, die für Cute Bunny zusammen zählen', { bunny: { hand: 2, fragen: 0, beschworen: true }, horse: { hand: 3, fragen: 2, beschworen: true } }],
  ['cannon', 'Victory Phoenix Cannon fragt nach dem Partieende nichts mehr', { normal: true, ende: 0 }],
  ['ersterZug', 'Negation prallt im ersten Zug an den Creatures des geschützten Spielers ab', { eigen: true, geschuetzt: false }],
  ['knowledgeCurse', 'Trial of Knowledge: Shamanic Curse kann die Stufe nicht erhöhen und wird darum nicht angeboten', { hand: 2, ablage: ['Trial of Dominance'], fluch: 1 }],
  ['orkallion', 'Nach Aquanian Orkallions Area landet der nächste Zauber in der Ablage', { area: ['Doom Clock'], ablage: true }],
];
for (const [fall, text, soll] of FAELLE) test(text, () => { assert.deepEqual(E[fall], soll); });
