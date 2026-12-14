'use strict';
// Die Client-Bundles (public/app-*.jsx) laufen als klassische Skripte im selben globalen Raum; der Build macht aus `const` ein `var`. Eine zweite Datei mit demselben Namen auf oberster Ebene
// ÜBERSCHREIBT dann den Wert der ersten stillschweigend. So zerstörte `const PP_BAYER4` in app-academy.jsx (flaches Array) das Bayer-Raster aus app-shared.jsx: `ppBayer` lieferte NaN,
// und jedes „gedithertes“ Pixel in allen Effekten wurde deckend (opake Ovale auf den Karten). Neue doppelte Namen schlagen hier fehl (Logik: scripts/checks/globale-namen.js, auch im Build).
const test = require('node:test');
const assert = require('node:assert/strict');
const { doppelteNamen } = require('../scripts/checks/globale-namen');

test('Namen auf oberster Ebene sind über die app-*.jsx-Dateien eindeutig', () => {
  const doppelt = doppelteNamen();
  assert.deepEqual(doppelt, [], 'doppelte globale Namen:\n' + doppelt.join('\n'));
});

test('ppBayer ist gegen Überschreiben globaler Namen geschützt und liefert nur Zahlen in (0,1)', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'public', 'app-shared.jsx'), 'utf8');
  assert.ok(!/^const PP_BAYER4\b/m.test(src), 'PP_BAYER4 darf nicht global stehen (kollidiert leicht)');
  const m = /function ppBayer\(x, y\) \{[^}]*\}\s*\n(?:ppBayer\._m[^\n]*\n)/.exec(src);
  assert.ok(m, 'ppBayer mit eigener (privater) Matrix');
  const ppBayer = new Function(m[0] + '\nreturn ppBayer;')();
  const werte = new Set();
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = ppBayer(x, y); assert.ok(v > 0 && v < 1, `ppBayer(${x},${y}) = ${v}`); werte.add(v); }
  assert.equal(werte.size, 16);
});
