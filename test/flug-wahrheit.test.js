'use strict';
// FLUG-WAHRHEIT (Spielgestalter 16.12.2026, Skulltop Castle: „Surprise fliegt zu meinem Discard und erscheint dann im gegnerischen Deleted Pile" — und ähnlich schon v1224/v1225): der Client bekommt
// `play_pile_transfer`-Flüge VOR dem Stapel-Push und muss ihnen vertrauen; nennen sie ein falsches Ziel, fliegt die Karte zum falschen Stapel. Dieser Test vergleicht für Kartensorte × Abgangsweg × Herkunft
// (eigen / fremd / Skulltop-markiert) jeden gesendeten Flug mit dem TATSÄCHLICHEN Ziel (Stapel + Besitzer) und verlangt: kein falscher Flug. Wege ganz ohne Flug (direktes `actionMoveCard`) überlässt der Client
// seiner Zustands-Erkennung (state-abgeleitet, also per Konstruktion richtig); Hand-Wege (Abwerfen, Zauber spielen) prüfen ebenfalls das Ziel „deleted" für markierte Karten.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');
const { zaehle, BASIS } = require('../scripts/checks/check-flug-ziel-literal');
const fs = require('fs');

const r = spawnSync(process.execPath, [path.join(__dirname, 'flug-wahrheit.spielweg.js')], { encoding: 'utf8', timeout: 240000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));

test('Kein falscher Flug: jeder gesendete Flug endet dort, wo die Karte wirklich landet (Stapel UND Besitzer)', () => {
  const falsch = [], fehler = [];
  for (const [k, v] of Object.entries(E)) {
    if (v.fehler && !v.ziel) { fehler.push(k + ': ' + String(v.fehler).slice(0, 120)); continue; }
    if (!v.ziel.length || !v.fluege.length) continue;
    const ok = v.fluege.every(f => { const [, b] = f.split('>'); const [to, ow] = b.split('@'); return v.ziel.includes(to + '@' + ow); });
    if (!ok) falsch.push(`${k}: tatsächlich ${v.ziel.join(',')} | Flüge ${v.fluege.join(' ; ')}`);
  }
  assert.deepEqual(fehler, [], 'Szenen ohne Ergebnis');
  assert.deepEqual(falsch, [], 'Flug zum falschen Stapel/Besitzer');
});

test('Die Matrix ist vollständig: jede nicht ausgeführte Kombination ist bekannt (Surprise-Zone kennt kein „ablegen")', () => {
  const unbewegt = Object.entries(E).filter(([, v]) => v.ziel && !v.ziel.length).map(([k]) => k).sort();
  assert.deepEqual(unbewegt, ['surprise|ablegen|eigen', 'surprise|ablegen|fremd', 'surprise|ablegen|markiert']);
  assert.ok(Object.keys(E).length >= 60, 'Szenenzahl: ' + Object.keys(E).length);
});

test('Skulltop-markierte Karten: Flug UND Ziel sind „deleted" beim Besitzer — Brett, Hand, Zauber, Area', () => {
  for (const [k, v] of Object.entries(E)) {
    if (!k.endsWith('|markiert') || !v.ziel.length) continue;
    if (k.includes('|bounce_hand|')) { assert.deepEqual(v.ziel, ['hand@0'], k); continue; }
    assert.deepEqual(v.ziel, ['deleted@1'], k);
    for (const f of v.fluege) assert.equal(f.split('>')[1], 'deleted@1', k + ' Flug ' + f);
  }
});

test('Ratchet: keine neuen handgeschriebenen Flugziele „discard" (engine.ablageEndziel + toOwner benutzen)', () => {
  const basis = JSON.parse(fs.readFileSync(BASIS, 'utf8'));
  const neu = Object.entries(zaehle()).filter(([f, n]) => n > (basis[f] || 0)).map(([f, n]) => `${f}: ${n} (Grundlinie ${basis[f] || 0})`);
  assert.deepEqual(neu, [], 'Neues handgeschriebenes Flugziel — `engine.ablageEndziel(besitzer, name)` + `toOwner` benutzen (Kopf von scripts/checks/check-flug-ziel-literal.js)');
});
