'use strict';
// Die Client-Bundles (public/app-*.jsx) laufen als klassische Skripte im selben globalen Raum; der Build macht aus `const` ein `var`. Eine zweite Datei mit demselben Namen auf oberster Ebene
// ÜBERSCHREIBT dann den Wert der ersten stillschweigend. So zerstörte `const PP_BAYER4` in app-academy.jsx (flaches Array) das Bayer-Raster aus app-shared.jsx: `ppBayer` lieferte NaN,
// und jedes „gedithertes“ Pixel in allen Effekten wurde deckend (opake Ovale auf den Karten). Neue doppelte Namen schlagen hier fehl.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Bekannte, ältere Dopplungen (gleiche Funktion bewusst an zwei Stellen); NICHT erweitern, sondern umbenennen.
const ERLAUBT = new Set(['showGameTooltip', 'hideGameTooltip', 'GameTooltip', 'StatusBadges', 'BuffColumn', 'HeroArtCrop', 'PxIcon']);

test('Namen auf oberster Ebene sind über die app-*.jsx-Dateien eindeutig', () => {
  const dir = path.join(__dirname, '..', 'public');
  const gesehen = new Map();
  for (const f of fs.readdirSync(dir).filter(n => /^app-.*\.jsx$/.test(n))) {
    for (const zeile of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      const m = /^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/.exec(zeile);
      if (!m || ERLAUBT.has(m[1])) continue;
      if (!gesehen.has(m[1])) gesehen.set(m[1], new Set());
      gesehen.get(m[1]).add(f);
    }
  }
  const doppelt = [...gesehen].filter(([, dateien]) => dateien.size > 1).map(([n, d]) => `${n}: ${[...d].join(', ')}`);
  assert.deepEqual(doppelt, [], 'doppelte globale Namen:\n' + doppelt.join('\n'));
});
