'use strict';
// Wächter „Flug in die Hand nennt seinen Handplatz" (Spielgestalter 16.12.2026, Homecoming: „Karte, die in die Hand fliegt, fliegt zur Mitte des Containers" — schon öfter vorgekommen).
// Der Client löst das Flugziel „hand" nur über `toHandIdx` (+ `finalHandSize`) auf den richtigen Handplatz auf; ohne sie zielt er auf die MITTE des Handbereichs.
//  1. statisch (scripts/checks/check-hand-flug-ziel.js): kein Flug-Literal `to: 'hand'` / `_pileFlight(…, 'hand', …)` ohne Platz; Flüge mit variablem Ziel nur in der Grundlinie;
//  2. Selbsttest: der Prüfer erkennt den alten Fehler (Homecoming-/White-Eye-Weg ohne Platz);
//  3. Lauf: jeder Abgangsweg einer Kreatur in die Hand (Schadenstod, Zerstören, Bounce mit Rückkehr-Marke) sendet einen Flug MIT Handplatz.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { pruefe, pruefeText, BASIS } = require('../scripts/checks/check-hand-flug-ziel');

test('Statisch: jeder Flug in die Hand nennt toHandIdx; neue Flüge mit variablem Ziel brauchen eine Prüfung (Grundlinie)', () => {
  const { verstoesse, dyn } = pruefe();
  assert.deepEqual(verstoesse, [], 'Flug in die Hand ohne Handplatz — toHandIdx (hand.length - 1 nach dem Einfügen) + finalHandSize mitgeben, sonst fliegt die Karte zur Mitte des Handbereichs');
  const basis = JSON.parse(fs.readFileSync(BASIS, 'utf8'));
  const neu = Object.entries(dyn).filter(([f, n]) => n > (basis[f] || 0)).map(([f, n]) => `${f}: ${n} (Grundlinie ${basis[f] || 0})`);
  assert.deepEqual(neu, [], 'Neuer Flug mit variablem Ziel: kann es „hand" sein? Dann toHandIdx mitgeben; danach `node scripts/checks/check-hand-flug-ziel.js --write`');
});

test('Selbsttest des Prüfers: erkennt den Fehler, lässt korrekte Flüge durch', () => {
  const schlecht = "this._broadcastEvent('play_pile_transfer', { owner: o, cardName: n, from: 'discard', to: 'hand' });";
  assert.equal(pruefeText(schlecht).verstoesse.length, 1, 'to: hand ohne toHandIdx');
  const mehrzeilig = "engine._broadcastEvent('play_pile_transfer', {\n  owner: pi, cardName: n,\n  from: 'support', to: 'hand',\n  fromHeroIdx: 0, fromSlotIdx: 1,\n});";
  assert.equal(pruefeText(mehrzeilig).verstoesse.length, 1, 'mehrzeilig, Quellfelder statt Zielplatz');
  assert.equal(pruefeText("engine._pileFlight(pi, n, 'deck', 'hand', { finalHandSize: 3 });").verstoesse.length, 1, '_pileFlight ohne Platz');
  assert.equal(pruefeText("engine._pileFlight(pi, n, 'deck', 'hand');").verstoesse.length, 1, '_pileFlight ganz ohne Zusatz');
  assert.equal(pruefeText("engine._pileFlight(pi, n, 'hand', 'deleted', { fromHandIdx: 2 });").verstoesse.length, 0, 'Flug AUS der Hand ist kein Flug in die Hand');
  const gut = "engine._broadcastEvent('play_pile_transfer', { owner: o, cardName: n, from: 'discard', to: 'hand', toHandIdx: h.length - 1, finalHandSize: h.length });";
  assert.deepEqual(pruefeText(gut).verstoesse, []);
  assert.deepEqual(pruefeText("e._broadcastEvent('play_pile_transfer', { cardName: n, from: 'hand', to: 'hand', zielLayout: 'x' });").verstoesse, [], 'zielLayout reicht');
  assert.deepEqual(pruefeText("// { cardName: n, from: 'discard', to: 'hand' }").verstoesse, [], 'Kommentare zählen nicht');
  assert.equal(pruefeText("e._broadcastEvent('play_pile_transfer', { cardName: n, from: 'x', to: pile });").dynamisch, 1, 'variables Ziel wird gezählt');
});

test('Lauf: jeder Abgangsweg einer Kreatur in die Hand sendet einen Flug MIT Handplatz (nie auf die Handmitte)', () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'hand-flug-ziel.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
  const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
  if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
  const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
  for (const [k, x] of Object.entries(E)) {
    assert.ok(!x.fehler, k + ': ' + x.fehler);
    for (const f of x.fluege) assert.ok(f.idx != null || f.layout != null, `${k}: Flug ${f.von}→hand (${f.name}) ohne Handplatz — der Client zielte auf die Mitte des Handbereichs`);
  }
  // die drei Kreatur-Wege fliegen tatsächlich (nicht nur stumm), mit dem richtigen Platz
  for (const k of ['schadenstodMarke', 'zerstoerenMarke', 'bounce']) { assert.equal(E[k].fluege.length, 1, k + ': genau ein Flug in die Hand'); assert.ok(E[k].hand.includes('Bird'), k + ': Karte liegt in der Hand'); }
  assert.equal(E.schadenstodMarke.fluege[0].idx, 0); assert.equal(E.schadenstodMarke.fluege[0].groesse, 1); assert.equal(E.bounce.fluege[0].idx, 1, 'Bounce: Platz hinter der vorhandenen Karte');
});
