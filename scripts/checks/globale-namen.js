'use strict';
// Doppelte Namen auf oberster Ebene über die Client-Bundles (public/app-*.jsx). Der Build macht aus `const` ein `var` und alle Dateien teilen EINEN globalen Raum: ein zweites
// `const NAME` überschreibt den Wert der ersten Datei stillschweigend (so zerstörte `PP_BAYER4` in app-academy.jsx das Bayer-Raster → ppBayer() = NaN → alles Gedithertes deckend).
// Genutzt vom Build (Warnung) und von test/globale-namen.test.js (Fehler).
const fs = require('fs');
const path = require('path');

// Bekannte, ältere Dopplungen (gleiche Funktion bewusst an zwei Stellen); NICHT erweitern, sondern umbenennen.
const ERLAUBT = new Set(['showGameTooltip', 'hideGameTooltip', 'GameTooltip', 'StatusBadges', 'BuffColumn', 'HeroArtCrop', 'PxIcon']);

function doppelteNamen(publicDir, dateien) {
  const dir = publicDir || path.join(__dirname, '..', '..', 'public');
  const namen = dateien || fs.readdirSync(dir).filter(n => /^app-.*\.jsx$/.test(n));
  const gesehen = new Map();
  for (const f of namen) {
    const datei = f.endsWith('.jsx') ? f : f + '.jsx';
    let text; try { text = fs.readFileSync(path.join(dir, datei), 'utf8'); } catch (e) { continue; }
    for (const zeile of text.split('\n')) {
      const m = /^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/.exec(zeile);
      if (!m || ERLAUBT.has(m[1])) continue;
      if (!gesehen.has(m[1])) gesehen.set(m[1], new Set());
      gesehen.get(m[1]).add(datei);
    }
  }
  return [...gesehen].filter(([, d]) => d.size > 1).map(([n, d]) => `${n}: ${[...d].join(', ')}`);
}
module.exports = { doppelteNamen, ERLAUBT };
