'use strict';
// ════════════════════════════════════════════════════════════════
//  WÄCHTER: JEDER FLUG IN DIE HAND NENNT SEINEN HANDPLATZ
//
//  ANLASS (Spielgestalter 16.12.2026, Homecoming; schon öfter vorgekommen): „Eine Karte, die in die Hand fliegt, fliegt zur MITTE des
//  Hand-Containers statt an ihre designierte Position."
//
//  Der Client (`onPileTransfer` → `elementFor('hand', …)` → `handPlatzProjektion`, public/app-board.jsx) löst das Ziel „Hand" nur über
//  `toHandIdx` (+ `finalHandSize`) auf den richtigen Platz auf. Fehlt `toHandIdx` (und gibt es kein `zielLayout`), fällt er auf die Mitte des
//  Handbereichs zurück. Das merkt kein Test und keine Fehlermeldung — es sieht nur falsch aus.
//
//  GEPRÜFT (statisch, ohne Kommentare):
//   1. Jedes Objekt-Literal mit `to: 'hand'` und einem Flug-Merkmal (`from:`, `cardName`, `…abflug`) enthält `toHandIdx` oder `zielLayout`.
//   2. Jeder `_pileFlight(pi, name, from, 'hand', extra)` mit Literal-Ziel „hand" nennt `toHandIdx`/`zielLayout` im Zusatzobjekt.
//   3. Flüge mit NICHT-literalem Ziel (`to: variable`) sind in `hand-flug-ziel-baseline.json` (Datei → Anzahl) erfasst; ein NEUER braucht eine Prüfung
//      (kann das Ziel „hand" sein? dann `toHandIdx` mitgeben) und danach `--write`. Die Grundlinie vom 16.12.2026 ist durchgesehen: alle erfassten Ziele sind
//      Stapel (Ablage/Gelöscht/Deck) oder Brett-Zonen, bzw. tragen den Platz (`_creatureDest`).
//  Dazu der Lauf-Test `test/hand-flug-ziel.test.js` (echte Abgangswege der Engine).
//
//  Aufruf:  node scripts/checks/check-hand-flug-ziel.js [--write]      Exit 1 = Verstoß
// ════════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');

const WURZEL = path.join(__dirname, '..', '..');
const BASIS = path.join(__dirname, 'hand-flug-ziel-baseline.json');

function dateien() {
  const d = path.join(WURZEL, 'cards', 'effects');
  const l = fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => path.join('cards', 'effects', f));
  for (const f of ['server.js', 'academy-skills.js']) if (fs.existsSync(path.join(WURZEL, f))) l.push(f);
  return l;
}
/** Kommentare raus, Zeilenzahl bleibt. */
function ohneKommentare(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, (m, a) => a);
}
/** Text von der öffnenden Klammer `i` bis zur passenden schließenden (Strings werden übersprungen). */
function klammer(src, i, auf, zu) {
  let t = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === auf) t++; else if (c === zu) { t--; if (t === 0) return src.slice(i, j + 1); }
  }
  return null;
}
/** Oberste Argumente eines Aufrufs `(a, b, {…})`. */
function argumente(text) {
  const inner = text.slice(1, -1), out = []; let t = 0, q = null, start = 0;
  for (let j = 0; j < inner.length; j++) {
    const c = inner[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if ('({['.includes(c)) t++; else if (')}]'.includes(c)) t--; else if (c === ',' && t === 0) { out.push(inner.slice(start, j).trim()); start = j + 1; }
  }
  out.push(inner.slice(start).trim());
  return out;
}
const HAT_PLATZ = /toHandIdx|zielLayout/;
const zeile = (src, i) => src.slice(0, i).split('\n').length;

/** Prüft EINEN Quelltext. Gibt { verstoesse: [...], dynamisch: Anzahl } zurück. */
function pruefeText(roh, name = '(text)') {
  const src = ohneKommentare(roh), verstoesse = []; let dynamisch = 0;
  // 1. Literale mit `to: 'hand'`
  for (const m of src.matchAll(/\bto:\s*['"]hand['"]/g)) {
    let t = 0, i = m.index;
    for (; i >= 0; i--) { const c = src[i]; if (c === '}') t++; else if (c === '{') { if (t === 0) break; t--; } }
    if (i < 0) continue;
    const blk = klammer(src, i, '{', '}');
    if (!blk || !/\bfrom:|\.\.\._?\w*abflug|cardName/.test(blk) || HAT_PLATZ.test(blk)) continue;
    verstoesse.push(`${name}:${zeile(src, m.index)} — Flug „to: 'hand'" ohne toHandIdx: ${blk.replace(/\s+/g, ' ').slice(0, 120)}`);
  }
  // 2. `_pileFlight(pi, name, from, 'hand', extra)`
  for (const m of src.matchAll(/_pileFlight\(/g)) {
    const call = klammer(src, m.index + m[0].length - 1, '(', ')');
    if (!call) continue;
    const a = argumente(call);
    if (/^['"]hand['"]$/.test(a[3] || '') && !HAT_PLATZ.test(a[4] || '')) verstoesse.push(`${name}:${zeile(src, m.index)} — _pileFlight(…, 'hand', …) ohne toHandIdx`);
  }
  // 3. Flüge mit nicht-literalem Ziel
  for (const m of src.matchAll(/_broadcastEvent\(\s*['"]play_pile_transfer['"]\s*,\s*\{/g)) {
    const blk = klammer(src, m.index + m[0].length - 1, '{', '}');
    if (!blk) continue;
    const to = blk.match(/(^|[,{\s])to:\s*(['"]\w+['"]|[^,}\n]+)/);
    if (to && !/^['"]/.test(to[2].trim())) dynamisch++;
  }
  return { verstoesse, dynamisch };
}

function pruefe() {
  const verstoesse = [], dyn = {};
  for (const f of dateien()) {
    const r = pruefeText(fs.readFileSync(path.join(WURZEL, f), 'utf8'), f);
    verstoesse.push(...r.verstoesse);
    if (r.dynamisch) dyn[f.replace(/\\/g, '/')] = r.dynamisch;
  }
  return { verstoesse, dyn };
}

if (require.main === module) {
  const { verstoesse, dyn } = pruefe();
  if (process.argv.includes('--write')) { fs.writeFileSync(BASIS, JSON.stringify(dyn, null, 2) + '\n', 'utf8'); console.log('[check-hand-flug-ziel] Grundlinie geschrieben.'); }
  const basis = fs.existsSync(BASIS) ? JSON.parse(fs.readFileSync(BASIS, 'utf8')) : {};
  const neu = Object.entries(dyn).filter(([f, n]) => n > (basis[f] || 0)).map(([f, n]) => `${f}: ${n} Flüge mit variablem Ziel (Grundlinie ${basis[f] || 0})`);
  if (verstoesse.length || neu.length) {
    console.error('[check-hand-flug-ziel] ✖\n' + [...verstoesse, ...neu].map(x => '  ✗ ' + x).join('\n'));
    console.error('\n  Ein Flug in die Hand braucht `toHandIdx` (Platz in der Zielhand, nach dem Einfügen: hand.length - 1) und `finalHandSize`,\n  sonst zielt der Client auf die MITTE des Handbereichs.');
    process.exit(1);
  }
  console.log('[check-hand-flug-ziel] ✓ alle Flüge in die Hand nennen ihren Handplatz.');
}
module.exports = { pruefe, pruefeText, BASIS };
