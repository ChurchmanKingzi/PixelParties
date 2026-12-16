'use strict';
// ════════════════════════════════════════════════════════════════
//  WÄCHTER (Ratchet): KEIN NEUES HANDGESCHRIEBENES FLUGZIEL „discard"/„deleted"
//
//  ANLASS (Spielgestalter 16.12.2026, Skulltop Castle): die Engine sendet ~100, die Kartenskripte ~270 Mal `play_pile_transfer` — und jede Stelle nannte das Flugziel selbst
//  (`to: 'discard'`, `? 'deleted' : 'discard'`), geraten VOR dem Stapel-Push. Weicht die Wirklichkeit ab (Umleitung, Markierung, fremder Besitzer), fliegt die Karte zum falschen Stapel
//  (so schon v1224/v1225, Trial of Dominance, Skulltop). Die EINE Wahrheit ist `engine.ablageEndziel(pi, name)` (lesend, spiegelt den Ablage-Wächter) plus `toOwner` = Besitzer der Karte;
//  Engine-Wege senden besser gar kein Ziel, sondern überlassen den Flug der Zustands-Erkennung des Clients.
//
//  Dieser Wächter zählt je Datei die Zeilen, die ein Flugziel `'discard'` literal schreiben (`to: 'discard'`, `? 'deleted' : 'discard'`) und hält den Stand in
//  `flug-ziel-literal-baseline.json`. Gemeldet wird jede Datei, die MEHR hat. Neue Flüge: `to: engine.ablageEndziel(besitzer, name)` benutzen (oder, bei Brettkarten, den Flug der Engine-Primitive
//  `actionDestroyCard`/`sendBoardCardToDiscard`/`actionMoveCard` überlassen). Jede Umstellung senkt die Zahl — danach `--write`.
//
//  Aufruf:  node scripts/checks/check-flug-ziel-literal.js [--write]      Exit 1 = Verstoß
// ════════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');
const WURZEL = path.join(__dirname, '..', '..');
const BASIS = path.join(__dirname, 'flug-ziel-literal-baseline.json');
const RE = /\bto:\s*[^,}\n]*'discard'/;

function zaehle() {
  const out = {};
  const dateien = fs.readdirSync(path.join(WURZEL, 'cards', 'effects')).filter(f => f.endsWith('.js')).map(f => path.join('cards', 'effects', f)).concat(['server.js']);
  for (const f of dateien) {
    let n = 0;
    for (const z of fs.readFileSync(path.join(WURZEL, f), 'utf8').split('\n')) {
      const t = z.trim();
      if (t.startsWith('//') || t.startsWith('*')) continue;
      if (/play_pile_transfer|_pileFlight|from:\s*'(hand|support|area|surprise|creation|hero)'/.test(z) || /\bto:\s*[^,}\n]*'discard'/.test(z)) if (RE.test(z.replace(/\/\/.*$/, ''))) n++;
    }
    if (n) out[f] = n;
  }
  return out;
}
module.exports = { zaehle, BASIS };
if (require.main === module) {
  const ist = zaehle();
  if (process.argv.includes('--write')) { fs.writeFileSync(BASIS, JSON.stringify(ist, null, 2) + '\n', 'utf8'); console.log('Grundlinie geschrieben.'); process.exit(0); }
  const basis = fs.existsSync(BASIS) ? JSON.parse(fs.readFileSync(BASIS, 'utf8')) : {};
  const neu = Object.entries(ist).filter(([f, n]) => n > (basis[f] || 0)).map(([f, n]) => `${f}: ${n} (Grundlinie ${basis[f] || 0})`);
  if (neu.length) { console.error('Neues handgeschriebenes Flugziel „discard" — `engine.ablageEndziel(besitzer, name)` + `toOwner` benutzen (Kopf von scripts/checks/check-flug-ziel-literal.js):\n  ' + neu.join('\n  ')); process.exit(1); }
  console.log('Flug-Ziel-Literale: ok (' + Object.values(ist).reduce((a, b) => a + b, 0) + ' in der Grundlinie)');
}
