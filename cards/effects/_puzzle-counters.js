// ═══════════════════════════════════════════
//  PUZZLE-EDITOR: Counter auf Karten (generisch)
//
//  Spielgestalter 19.12.2026: „Im Puzzle-Editor sollte man für alle Flowers ihre aktuelle Counter-Anzahl zwischen 0 und 3 einstellen können — generell für JEDE KARTE, die Counter auf sich
//  platzieren kann, die jeweilige Counter-Anzahl, immer per Klick auf die Karte selbst."
//
//  EINE Deklaration im Kartenskript genügt, Editor und Puzzle-Start lesen sie von dort:
//
//      puzzleCounters: [{ key: 'bloomCounter', label: 'Bloom Counters', icon: '🌹', max: 3 }],
//
//  • `key`   Feld, in dem das Skript zählt — bei Kreaturen/Ausrüstungen/Anhängseln `inst.counters[key]`, bei HELDEN (cardType Hero) das Feld am Heldenobjekt (`hero[key]`).
//  • `label` Text im Editor (Feld und Abzeichen), `icon` ein Zeichen der Pixel-Emoji-Schrift (kein neues Emoji nehmen, sonst Schrift neu bauen), `max` Obergrenze (Vorgabe 99).
//  • Optional `puzzleCountersGesetzt(engine, inst)` im Skript: läuft nach dem Setzen der Editor-Werte (z. B. Time Bomblebee: Schutz, solange Counter liegen).
//  Gespeichert wird im Editor unter `_creatureStatuses[hi-slot][key]` (Support-Karten) bzw. `hero[key]` (Helden); `server.js` (`createPuzzleGame`) legt sie beim Start auf die Karte.
//  Der Editor holt die Tabelle über `GET /api/puzzle-counters`. Wächter: `test/puzzle-counter-editor.test.js` — jede Zähler-Plakette des Bretts (`FELDER_KREATUR`/`FELDER_HELD` in app-fx-96.jsx)
//  braucht entweder eine solche Deklaration oder einen der älteren Sondereditoren (Liste im Test).
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const MAX_VORGABE = 99;
let _cache = null;

/** @returns {{[cardName: string]: Array<{key:string,label:string,icon:string,max:number,hero:boolean}>}} */
function puzzleCounterMap(cardArray) {
  if (_cache) return _cache;
  const karten = cardArray || require('../../data/cards.json');
  const out = {};
  for (const c of karten) {
    let s = null;
    try { s = loadCardEffect(c.name); } catch (_) { s = null; }
    if (!s || !Array.isArray(s.puzzleCounters) || s.puzzleCounters.length === 0) continue;
    const hero = String(c.cardType || '').split('/').map(x => x.trim()).includes('Hero');
    out[c.name] = s.puzzleCounters
      .filter(d => d && typeof d.key === 'string' && d.key)
      .map(d => ({
        key: d.key,
        label: d.label || d.key,
        icon: d.icon || '#',
        max: Number.isInteger(d.max) && d.max > 0 ? d.max : MAX_VORGABE,
        hero,
      }));
  }
  _cache = out;
  return out;
}

/** Deklarierte Counter einer Karte (leer, wenn keine). */
function puzzleCountersOf(cardName, cardArray) {
  return puzzleCounterMap(cardArray)[cardName] || [];
}

function _resetPuzzleCounterCache() { _cache = null; }

module.exports = { puzzleCounterMap, puzzleCountersOf, _resetPuzzleCounterCache, MAX_VORGABE };
