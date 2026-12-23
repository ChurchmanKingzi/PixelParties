'use strict';
// „you may discard/heal/delete X to summon this Creature as an additional Action": der Preis fällt vor dem Reaktionsfenster (W4b, `kostenVorFenster`), gespielt als kleine Partien.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'kosten-vor-fenster.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
// Je Karte vier Partien (Main Phase negiert, Action Phase „Special" negiert, „Normal" negiert, „Special" gelandet), je Partie fünf Ziffern: Preis bezahlt, auf dem Brett, im Deck,
// Ersatzaktion angeboten, Hauptaktion verbraucht. Doctor Fester und Slave Trader: ein zweiter Hero bzw. eine Handkarte kann die Ersatzaktion einlösen.
gleich('Off Duty: der Preis einer Zusatzbeschwörung bleibt bezahlt, die Hauptaktion bleibt dafür erhalten', 'alle', {
  "Archer": "10100 10100 00101 11000",
  "Big Gwen Guard": "10100 10100 00101 11000",
  "Candlestick Squire": "10100 10100 00101 11000",
  "Doctor Fester": "10100 10100 00111 11000",
  "Mountain Boars": "10100 10100 00101 11000",
  "Pet Snake": "10100 10100 00101 11000",
  "Potion Juggler": "10100 10100 00101 11000",
  "Sky Archeologist": "10100 10100 00101 11000",
  "Slave Trader": "10100 10100 00111 11000",
  "Super Fan": "10100 10100 00101 11000",
  "Waitress": "10100 10100 00101 11000",
  "Brain Spider": "10100 10100 00101 11000",
  "Diamond Spider": "10100 10100 00101 11000",
  "Box Spider": "10100 10100 00101 11000",
  "Crimson Skull Spider": "10100 10100 00101 11000",
  "Spirit of the Shattered Trident": "10100 10100 00101 11000"
});
gleich('Kostenwahl abgebrochen: nichts bezahlt, die Karte bleibt auf der Hand, der Gegner wird nicht gefragt', 'abbruch', Object.fromEntries(['Archer', 'Pet Snake', 'Waitress', 'Super Fan', 'Brain Spider'].map(n => [n, [false, true, 0]])));
