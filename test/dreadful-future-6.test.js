'use strict';
// Mittelschwere Fehler aus dem Playtest des Sets „Dreadful Future" (22.12.2026), gespielt im echten Spielweg (`dreadful-future-6.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-6.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

test('Rückgabe auf die Hand: jeder Weg meldet sich genau einmal bei Siphem und Teppes', () => assert.deepEqual(E.rueckgabewege, {
  spawnMother: [1, 1], captureNetEigene: [1, 1], captureNetFremde: [0, 0], homecoming: [1, 1],
  homecomingVomGegner: [0, 1],   // „whenever YOU return" — Teppes zählt jede Rückgabe
  whiteEye: [1, 1],
  jenny: [1, 1],                 // die gezogene Karte ist Jennys eigene; Teppes hört nur Support Zones
  geloescht: [0, 0],
}));
test('Blood Moon hört Capture Net auf die eigene Creature, Analyzer zählt dieselbe Karte einmal', () => assert.deepEqual(E.bloodMoonUndAnalyzer, { hp: 350, zaehler: 1 }));
test("Shu'Chaku: gelöschte Karten geben keinen Rabatt, der Rabatt gilt genau einem gespielten Artefakt", () => assert.deepEqual(E.shuChaku, {
  normal: [6, 1, 2], vampir: [4, 1, 1], gespielt: [0, 0], negiert: [0, 0], zielend: [0, 0],
}));
test("Rha'Bi: Vampire on Fire darf die zurückkehrenden Karten löschen", () => assert.deepEqual(E.rhabi, {
  normal: { hand: 1, geloescht: 0, schaden: 100, max: 400 }, vampir: { hand: 0, geloescht: 1, schaden: 100, max: 300 },
}));
test('Guardian Beasts: die erste Beschwörung zählt beim Beschwörer und auf jedem Platzierungsweg', () => assert.deepEqual(E.bestienZaehler, { beimBeschwoerer: [true, false, 1, 0], drillSergeant: [0, true] }));
test('Mao: gefrorene und betäubte Bestien sind gesperrt, der Effekt läuft wie eine normale Aktivierung', () => assert.deepEqual(E.mao, {
  normal: { angeboten: true, gesehen: 1, verloren: 0 }, gefroren: { angeboten: false, gesehen: 0, verloren: 0 },
  betaeubt: { angeboten: false, gesehen: 0, verloren: 0 }, blutend: { angeboten: true, gesehen: 1, verloren: 50 },
}));
test('Gou: der Schutz endet zu Beginn des eigenen nächsten Zuges', () => assert.deepEqual(E.gou, { gegnerzug: [true, true], eigenerZug: [false, false] }));
