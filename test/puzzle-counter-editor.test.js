'use strict';
// Puzzle-Editor: Counter-Anzahl per Klick auf die Karte (Spielgestalter 19.12.2026). Generischer Mechanismus: das Kartenskript deklariert `puzzleCounters`
// (cards/effects/_puzzle-counters.js), der Editor zeigt ein Feld je Zähler (0 … max), speichert unter `_creatureStatuses[hi-slot][key]` bzw. am Helden, der Server legt sie beim Start auf die Karte.
// Wächter: jede Zähler-Plakette des Bretts (app-fx-96.jsx FELDER_KREATUR/FELDER_HELD) braucht eine Deklaration oder einen der älteren Sondereditoren.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { puzzleCounterMap, puzzleCountersOf } = require('../cards/effects/_puzzle-counters');
const { loadCardEffect } = require('../cards/effects/_loader');

const root = path.join(__dirname, '..');
const lies = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const CARDS = require('../data/cards.json');

test('Heirloom Flowers (Rose, Peony): Bloom Counter 0–3 im Editor, auch für künftige Flowers über dieselbe Deklaration', () => {
  for (const n of ['Heirloom Flower Rose', 'Heirloom Flower Peony']) {
    const d = puzzleCountersOf(n);
    assert.equal(d.length, 1, n);
    assert.equal(d[0].key, 'bloomCounter'); assert.equal(d[0].max, 3); assert.equal(d[0].hero, false);
  }
  // jede Karte des Archetyps, die Bloom Counter trägt, muss deklarieren (Wächter für künftige Flowers)
  for (const c of CARDS.filter(c => c.archetype === 'Heirloom Flowers')) {
    const s = loadCardEffect(c.name);
    const quelltext = fs.readFileSync(path.join(root, 'cards/effects', c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.js'), 'utf8');
    if (/bloomCounter/.test(quelltext)) assert.ok((s.puzzleCounters || []).some(d => d.key === 'bloomCounter'), c.name + ': bloomCounter ohne puzzleCounters');
  }
});

test('Deklarationen sind wohlgeformt (Schlüssel, Beschriftung, Zeichen der Pixel-Emoji-Schrift, Obergrenze); Helden erkennt die Tabelle am Kartentyp', () => {
  const glyphen = JSON.stringify(require('../scripts/pixel-emoji/glyphen.json'));
  const map = puzzleCounterMap();
  assert.ok(Object.keys(map).length >= 6);
  for (const [name, defs] of Object.entries(map)) {
    const karte = CARDS.find(c => c.name === name);
    assert.ok(karte, name);
    const istHeld = String(karte.cardType).split('/').map(x => x.trim()).includes('Hero');
    const keys = new Set();
    for (const d of defs) {
      assert.match(d.key, /^[A-Za-z_][A-Za-z0-9_]*$/, name); assert.ok(!keys.has(d.key), name + ' doppelt'); keys.add(d.key);
      assert.ok(d.label && d.max >= 1 && d.max <= 99, name);
      assert.equal(d.hero, istHeld, name + ': hero-Flag');
      assert.ok(glyphen.includes(d.icon), `${name}: Icon ${d.icon} fehlt in der Pixel-Emoji-Schrift`);
    }
  }
  assert.equal(puzzleCountersOf('Carris, the Time Keeper')[0].max, 2, 'Carris verliert bei 3 Time Countern — höchstens 2 als Ausgangszustand');
  assert.equal(puzzleCountersOf('Carris, the Time Keeper')[0].hero, true);
});

test('Time Bomblebee: gesetzte Bomb Counter schalten den Schutz („kann keinen Schaden nehmen") wie im Spiel', () => {
  const s = loadCardEffect('Time Bomblebee');
  assert.equal(typeof s.puzzleCountersGesetzt, 'function');
  const inst = { counters: { bombCounters: 2 } };
  s.puzzleCountersGesetzt(null, inst);
  assert.equal(inst.counters._damageDestroyImmune, true);
  inst.counters.bombCounters = 0;
  s.puzzleCountersGesetzt(null, inst);
  assert.ok(!inst.counters._damageDestroyImmune);
});

test('Wächter: jede Zähler-Plakette des Bretts ist im Puzzle-Editor einstellbar (Deklaration oder älterer Sondereditor)', () => {
  const quelle = lies('public/app-fx-96.jsx');
  const feld = (name) => {
    const m = quelle.match(new RegExp(`const ${name} = \\{([\\s\\S]*?)\\};`));
    assert.ok(m, name);
    return [...m[1].matchAll(/([A-Za-z_]+):\s*'/g)].map(x => x[1]);
  };
  const deklariert = new Set(Object.values(puzzleCounterMap()).flat().map(d => d.key));
  // ältere Sondereditoren in app-puzzle.jsx (eigene Felder in `openStatEditor`/`saveStats`)
  const aelter = new Set(['bunnyBombCounter', 'skullCounter', 'demonCounter', 'headCounter', 'pythiaCounters', 'changeCounter', 'balance', 'luck', 'preserve', 'applause',
    '_luckCounter', '_evolutionCounters', '_investCounters', '_preyCounters', '_changeCounters']);
  // keine Zähler im Sinn „Counter auf der Karte platzieren": Fähigkeitsliste (Pseudonia), Tageslimit (Monia)
  const keineZaehler = new Set(['_pseudoniaAbsorbiert', '_moniaLadungen']);
  const fehlt = [...feld('FELDER_KREATUR'), ...feld('FELDER_HELD')].filter(k => !deklariert.has(k) && !aelter.has(k) && !keineZaehler.has(k));
  assert.deepEqual(fehlt, [], 'Plakette ohne Editor-Feld — im Kartenskript `puzzleCounters: [{ key, label, icon, max }]` deklarieren: ' + fehlt.join(', '));
  const editor = lies('public/app-puzzle.jsx');
  for (const k of aelter) assert.ok(editor.includes(k), `älterer Sondereditor für ${k} nicht mehr in app-puzzle.jsx`);
});

test('Editor und Server sind verdrahtet: Tabelle per API, Feld je Zähler, Speichern auch bei Ausrüstungen, Start klemmt auf die Obergrenze', () => {
  const editor = lies('public/app-puzzle.jsx');
  assert.match(editor, /api\('\/puzzle-counters'\)/);
  assert.match(editor, /pzZaehlerDefs/);
  assert.match(editor, /gen:' \+ d\.key/, 'Feld je deklariertem Zähler');
  assert.match(editor, /pzBadgeDefs\(PUZZLE_COUNTER_BADGES/, 'Abzeichen auf der Karte');
  assert.match(editor, /pzBadgeDefs\(PUZZLE_HERO_COUNTER_BADGES/, 'Abzeichen am Helden');
  // Ausrüstungen verwerfen sonst alles: die generischen Zähler werden NACH dem Zweig gesetzt
  assert.ok(editor.indexOf('Generische Counter (Skript-Deklaration `puzzleCounters`) — auch bei Ausrüstungen') > editor.indexOf('if (isEquip) {'));
  const server = lies('server.js');
  assert.match(server, /app\.get\('\/api\/puzzle-counters'/);
  assert.match(server, /Math\.min\(d\.max, cs\[d\.key\]\)/);
  assert.match(server, /Math\.min\(d\.max, h\[d\.key\]\)/);
});

test('Editor zeigt Counter wie das Spiel: Zähler-Plaketten (PpZaehlerKreatur / PpZaehlerHeld) mit Hover-Text, Abzeichen nur für Zähler ohne Plakette', () => {
  const editor = lies('public/app-puzzle.jsx');
  assert.match(editor, /<PpZaehlerKreatur cc=\{cs\} cKey=/);
  assert.match(editor, /<PpZaehlerHeld hero=\{hero\} pi=\{si\} i=\{hi\} \/>/);
  assert.match(editor, /className="badge-zaehler-unten"/, 'Heldenreihe wie im Spiel');
  assert.match(editor, /pzOhnePlakette\(/);
  assert.match(lies('public/app-fx-96.jsx'), /root\.PpFx96Felder = \{ kreatur: FELDER_KREATUR, held: FELDER_HELD \}/);
  // das Spiel nutzt dieselben Komponenten an derselben Stelle
  const board = lies('public/app-board.jsx');
  assert.match(board, /<PpZaehlerKreatur cc=\{cc\} cKey=/); assert.match(board, /<PpZaehlerHeld hero=\{hero\}/);
});
