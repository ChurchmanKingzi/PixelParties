// Sprites für Gegenstände, Käfer, Vögel und Geschenke: gemeinsame Farben und Zeichenhilfen.
// Ein Sprite ist ein Zeichenraster: ein Zeichen = ein Pixel, '.' = durchsichtig, jedes andere Zeichen ein Schlüssel aus COL.
// Alle Farben sind Palettenfarben (data/palette.json). Die Buchstaben der Trinkets (48-finds.js, PX_COL) bedeuten hier dasselbe.
// Daten: sprites-items.js (PPSPR.trinkets, PPSPR.items), sprites-bugs.js (PPSPR.bugs), sprites-birds.js (PPSPR.birds),
// sprites-gifts*.js (PPSPR.gifts). Prüfen und Kontaktbogen: node tools/sprites.js [--sheet <ordner>].
// Zeichnen: PPSPR.svg(rows, px) für die Oberfläche (SVG, crispEdges), PPSPR.canvas(rows) für die Karte (ein Zeichen = ein Kartenpixel).
(function () {
  'use strict';
  const P = window.PPSPR = window.PPSPR || {};
  P.COL = {
    // wie PX_COL in 48-finds.js
    K: '#08060c', W: '#f1e5fa', H: '#ffffff', S: '#ebdcc1', A: '#e0c085', P: '#f8b4c8', p: '#e58092', N: '#5bbd7e', n: '#b3f9cf',
    d: '#29663f', R: '#fe7476', r: '#710122', E: '#fad54a', O: '#f29a3e', G: '#fbc86a', g: '#d1a148', B: '#9d612f', U: '#4e77ca', u: '#02398c',
    Y: '#a8a8a8', y: '#59606e', k: '#282834',
    // Grau
    1: '#e6e6e6', 2: '#7f7f7f', 3: '#535353', 4: '#323232',
    // Braun, Haut-/Holztöne
    Z: '#3a2412', z: '#5a341a', b: '#6e4421', F: '#c7855b', f: '#f7e0b5',
    // Rot, Orange, Gelb
    X: '#ef2929', x: '#8b0d0d', 0: '#ae264c', o: '#ff7d00', 6: '#aa5300', J: '#ffdd00', j: '#fff196',
    // Grün
    T: '#167927', t: '#0f2412', L: '#87cc00', l: '#cbff66', 7: '#3a5a25',
    // Türkis, Blau
    C: '#07aec5', c: '#91e6e6', 8: '#1788bd', I: '#b4dff8', i: '#66a1a1', V: '#3866f0', v: '#14285a', D: '#89abdc',
    // Violett, Magenta, Rosa
    Q: '#702db3', q: '#2e0a51', e: '#b38ed7', 9: '#d6b3f9', M: '#c80480', m: '#fc69c6', s: '#f3bad3'
  };
  P.size = (rows) => [Math.max(...rows.map(r => r.length)), rows.length];
  P.svg = function (rows, px, cls) {
    if (!rows || !rows.length) return '';
    const [w, h] = P.size(rows), s = px || 3; let r = '';
    rows.forEach((row, y) => { let x = 0; while (x < row.length) { const c = row[x], col = P.COL[c]; if (!col) { x++; continue; } let n = 1; while (row[x + n] === c) n++; r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" fill="' + col + '"/>'; x += n; } });
    return '<svg class="' + (cls || 'ppx') + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * s + '" height="' + h * s + '" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  };
  const cache = new Map();
  P.canvas = function (rows) {
    const key = rows.join('|'); let c = cache.get(key); if (c) return c;
    const [w, h] = P.size(rows); c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const col = P.COL[row[x]]; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } });
    cache.set(key, c); return c;
  };
  // Alles, was einen Namen hat, über den Namen finden (Gegenstände liegen in S.items unter ihrem Namen)
  P.byName = function (name) {
    for (const k of ['trinkets', 'items', 'gifts', 'bugs', 'birds']) for (const [id, v] of Object.entries(P[k] || {})) if (v.name === name) return Object.assign({ id, kind: k }, v);
    return null;
  };
})();
