'use strict';
// Engine-direkt (Spielgestalter 1.12.2026: „Karten, die an der Engine vorbei irgendwas ändern, müssen so angepasst werden, dass sie das
// nicht mehr tun"): Kartenskripte schreiben Status und Buffs nicht direkt (`hero.statuses.X = …`, `delete hero.buffs.X`,
// `Object.assign(…statuses…)`, Kreatur-`counters.buffs`), sondern über die Engine-Primitive mit Quellen-Seite (`addHeroStatus`,
// `removeHeroStatus`, `cleanseHeroStatuses`, `actionAddBuff`/`actionRemoveBuff` …) — sonst greifen Golden Apple, Charme, Gibbous Moon,
// Resistance & Co. nicht. Begründete Ausnahmen (eigene Merker, Anzeige-Spiegel, Aufräumen, Ablauf) tragen den Kommentar
// `// engine-direkt-ok: <Grund>` in derselben Zeile oder höchstens drei Zeilen darüber (siehe cards/effects/CARD_API.md, „Engine-direkt").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'cards', 'effects');
const MARKE = /engine-direkt-ok:\s*\S/;
const MUSTER = [
  /\b(?:statuses|buffs)(?:\?\.|\.)[A-Za-z_$][\w$]*\s*=(?![=>])/,          // statuses.X = … / buffs.X = …
  /\b(?:statuses|buffs)(?:\?\.)?\[[^\]]+\]\s*=(?![=>])/,                  // statuses[k] = … / buffs[k] = …
  /\bdelete\s+[^;]*\b(?:statuses|buffs)\b/,                                // delete …statuses.X / delete …buffs[k]
  /\bObject\.assign\(\s*[^,()]*\b(?:statuses|buffs)\b/,                    // Object.assign(hero.statuses, …)
];

/** Zeile ohne Kommentar (`// …`, Blockkommentar-Zeilen). Zeichenketten mit `//` kommen in den Treffern nicht vor. */
function code(zeile) {
  const t = zeile.trim();
  if (t.startsWith('*') || t.startsWith('/*') || t.startsWith('//')) return '';
  const i = zeile.indexOf('//');
  return i >= 0 ? zeile.slice(0, i) : zeile;
}

function fundeIn(text) {
  const zeilen = text.split('\n');
  const funde = [];
  zeilen.forEach((z, i) => {
    const c = code(z);
    if (!MUSTER.some(m => m.test(c))) return;
    const umfeld = zeilen.slice(Math.max(0, i - 3), i + 1);
    if (umfeld.some(u => MARKE.test(u))) return;
    funde.push({ zeile: i + 1, text: z.trim() });
  });
  return funde;
}

function skripte() {
  return fs.readdirSync(DIR).filter(f => f.endsWith('.js') && f !== '_engine.js' && /^[a-z_]/.test(f)).sort();
}

test('Kartenskripte schreiben Status/Buffs nicht an der Engine vorbei (Ausnahmen mit „engine-direkt-ok: <Grund>")', () => {
  const fehler = [];
  for (const f of skripte()) {
    for (const t of fundeIn(fs.readFileSync(path.join(DIR, f), 'utf8'))) fehler.push(`${f}:${t.zeile}  ${t.text}`);
  }
  assert.deepEqual(fehler, [], 'Direktzugriff auf statuses/buffs — über die Engine-Primitive mit Quellen-Seite schreiben oder begründen:\n' + fehler.join('\n'));
});

test('Wächter-Selbsttest: Formen werden erkannt, Markierung und Lesen nicht', () => {
  const probe = [
    'hero.statuses.frozen = { duration: 1 };',
    'delete hero.statuses?.frozen;',
    'inst.counters.buffs.immortal = { source: "X" };',
    'hero.buffs[key] = true;',
    'Object.assign(hero.statuses, neu);',
    'delete target.buffs[BUFF];',
    'if (hero.statuses.frozen === true) x();',                 // Lesen
    'const s = hero.statuses?.frozen ?? null;',               // Lesen
    '// hero.statuses.frozen = 1 (nur Kommentar)',
    'hero.statuses.frozen = 1;   // engine-direkt-ok: Test',
    '// engine-direkt-ok: Block',
    'delete hero.buffs.x;',
  ].join('\n');
  assert.deepEqual(fundeIn(probe).map(f => f.zeile), [1, 2, 3, 4, 5, 6]);
});
