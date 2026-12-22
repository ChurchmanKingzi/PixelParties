'use strict';
// Behobene mittlere Fehler des Community-Sets (Playtest 22.12.2026), gespielt als kleine Partien (`community-set-4.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-4.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Sorin: nicht blutende Ziele bleiben auch von Betäubung verschont', 'sorin', { blutet: true, blutetNicht: false });
gleich('Bishop of Kings [B] überschreibt keine fremde Negierung', 'bishop', { vor: [true, true, true], nach: [true, false, false] });
gleich('Queen of Kings [B] schützt unabhängig von der Reihenfolge', 'queen', { nz: [false, false] });
const ganz = ['Rook of Kings [B]', 'Bird', 'Bird', 400];
gleich('Rook of Kings [B] gegen die Exploding Skulls und Bomb Mite', 'rook', { giant: ganz, cosmic: ganz, mite: ganz });
gleich('Trial of Dominance: ein Massentod, ein Doom Counter', 'trial', { uhr: 1, weg: true });
gleich('Pawn of Kings [B] schützt die Doom Clock in der Zone des Gegners', 'pawnUhr', 'Doom Clock');
gleich('Analyzer: ein Counter je Effekt', 'analyzer', { mana: 1, lampe: 1, klau: 1 });
gleich('Kent: Sperre nur beim Überziehen, Kredit für Effektkosten', 'kent', { aktion: true, alch: true, gold: -3 });
gleich('Dajan: negiertes Artifact verbraucht das Gratis-Recht', 'dajan', { vor: true, nach: false, negiert: true });
gleich('Toughness an Xalibur: Bonus endet mit dem Träger', 'toughness', { mit: 100, nach: 0 });
gleich('The Cosmic Depths und Arrival: Sperren gelten', 'tiefen', { frei: 'Analyzer from the Cosmic Depths', hatusbal: '', knight: '', kent: '', arrival: false });
gleich('Missing Parts: mehrere je Zug, jede Kopie einmal', 'missing', { liegt: ['Debt-O-Tron Model Missing Parts', 'Debt-O-Tron Model Missing Parts', ''], r: [true, true, false] });
gleich('Invader Token trifft eine übernommene Creature', 'token', 70);
