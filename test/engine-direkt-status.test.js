'use strict';
// Engine-direkt (Spielgestalter 1.12.2026: „Karten, die an der Engine vorbei irgendwas ändern, müssen so angepasst werden, dass sie das
// nicht mehr tun"): Kartenskripte schreiben Status und Buffs nicht direkt (`hero.statuses.X = …`, `delete hero.buffs.X`,
// `Object.assign(…statuses…)`, Kreatur-`counters.buffs`), sondern über die Engine-Primitive mit Quellen-Seite (`addHeroStatus`,
// `removeHeroStatus`, `cleanseHeroStatuses`, `actionAddBuff`/`actionRemoveBuff` …) — sonst greifen Golden Apple, Charme, Gibbous Moon,
// Resistance & Co. nicht. Begründete Ausnahmen (eigene Merker, Anzeige-Spiegel, Aufräumen, Ablauf) tragen den Kommentar
// `// engine-direkt-ok: <Grund>` in derselben Zeile oder höchstens drei Zeilen darüber (siehe cards/effects/CARD_API.md, „Engine-direkt").
//
// Nachtrag 2.12.2026: auch über eine ALIAS-Tasche (`const st = hero.statuses; st.x = …`, `delete st.x`, `st[k] = …`, `Object.assign(st, …)`,
// Destructuring `const { statuses: st } = hero`) und das Ersetzen der ganzen Tasche (`hero.statuses = {…}`, `hero.buffs = neu`). Eine leere
// Tasche anlegen (`if (!h.statuses) h.statuses = {}`, `h.buffs = h.buffs || {}`) ist kein Schreiben einer Wirkung.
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
  /\.(?:statuses|buffs)\s*=(?![=>])/,                                      // hero.statuses = {…} (ganze Tasche ersetzt)
];
// Leere Tasche anlegen: `x.statuses = x.statuses || {}` / `?? {}`, `if (!x.statuses) x.statuses = {}`.
const TASCHE = [
  /[\w$.?\]\[]*\b(statuses|buffs)\s*=\s*[\w$.?\]\[]*\b\1\s*(?:\|\||\?\?)\s*\{\s*\}/g,
  /\bif\s*\(\s*![\w$.?\]\[]*\b(statuses|buffs)\s*\)\s*\{?\s*[\w$.?\]\[]*\b\1\s*=\s*\{\s*\}/g,
];

/** Kommentare durch Leerzeichen ersetzen (Zeilen bleiben erhalten; `://` in URLs bleibt). */
function ohneKommentare(src) {
  const leeren = (m) => m.replace(/[^\n]/g, ' ');
  return src
    .replace(/\/\*[\s\S]*?\*\//g, leeren)
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + leeren(m.slice(p1.length)));
}

/** Aliasnamen für eine statuses-/buffs-Tasche: `const st = hero.statuses;`, `let b = h?.buffs || {};`, `const { statuses: st } = hero`. */
function aliase(code) {
  const namen = new Set();
  const re = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*[\w$.?\]\[]*\b(?:statuses|buffs)\b(?!\s*(?:\.|\?\.|\[|\())/g;
  let m;
  while ((m = re.exec(code))) namen.add(m[1]);
  const de = /\b(?:const|let|var)\s*\{([^}]*)\}\s*=/g;
  while ((m = de.exec(code))) {
    for (const teil of m[1].split(',')) {
      const t = teil.trim().match(/^(?:statuses|buffs)\s*:\s*([A-Za-z_$][\w$]*)/);
      if (t) namen.add(t[1]);
    }
  }
  // Helfer, der die Tasche zurückgibt (`function getBuffsMap(t) { return t.buffs || null; }`) → `const map = getBuffsMap(t)` ist ein Alias.
  const helfer = taschenHelfer(code);
  if (helfer.length) {
    const h = new RegExp(`\\b(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*(?:${helfer.join('|')})\\s*\\(`, 'g');
    while ((m = h.exec(code))) namen.add(m[1]);
  }
  namen.delete('statuses'); namen.delete('buffs');   // der nackte Name ist schon durch MUSTER gedeckt
  return [...namen];
}

/** Namen von Funktionen, die eine statuses-/buffs-Tasche zurückgeben (letzte Funktionsdeklaration vor dem `return`). */
function taschenHelfer(code) {
  const namen = new Set();
  let aktuell = null;
  for (const z of code.split('\n')) {
    const f = z.match(/^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/) || z.match(/^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>)/);
    if (f) aktuell = f[1];
    if (aktuell && /\breturn\s+[^;]*\b(?:statuses|buffs)\b(?!\s*(?:\.|\?\.|\[|\())/.test(z)) namen.add(aktuell);
  }
  return [...namen].map(n => n.replace(/\$/g, '\\$'));
}

/** Aliasnamen für EINEN Statuseintrag (`const gift = hero.statuses?.poisoned;` → `gift.unhealable = true` ändert den liegenden Status). */
function eintragAliase(code) {
  const namen = new Set();
  const re = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*[\w$.?\]\[]*\bstatuses(?:\?\.|\.)[A-Za-z_$][\w$]*\s*;/g;
  let m;
  while ((m = re.exec(code))) namen.add(m[1]);
  return [...namen];
}

function fundeIn(text) {
  const roh = text.split('\n');
  const code = ohneKommentare(text);
  const zeilen = code.split('\n');
  const muster = MUSTER.slice();
  const al = aliase(code);
  if (al.length) {
    const n = `(?:${al.map(a => a.replace(/\$/g, '\\$')).join('|')})`;
    muster.push(new RegExp(`(?<![\\w$.])${n}(?:\\?\\.|\\.)[A-Za-z_$][\\w$]*\\s*=(?![=>])`));   // st.x = …
    muster.push(new RegExp(`(?<![\\w$.])${n}(?:\\?\\.)?\\[[^\\]]+\\]\\s*=(?![=>])`));         // st[k] = …
    muster.push(new RegExp(`\\bdelete\\s+${n}(?:\\?\\.|\\.|\\[)`));                          // delete st.x / delete st[k]
    muster.push(new RegExp(`\\bObject\\.assign\\(\\s*${n}\\s*,`));                             // Object.assign(st, …)
  }
  const ea = eintragAliase(code);
  if (ea.length) {
    const n = `(?:${ea.map(a => a.replace(/\$/g, '\\$')).join('|')})`;
    muster.push(new RegExp(`(?<![\\w$.])${n}(?:\\?\\.|\\.)[A-Za-z_$][\\w$]*\\s*(?:[-+*/|&?]?=(?![=>])|\\+\\+|--)`));   // gift.unhealable = … / fr.duration--
    muster.push(new RegExp(`\\bdelete\\s+${n}(?:\\?\\.|\\.|\\[)`));
    muster.push(new RegExp(`\\bObject\\.assign\\(\\s*${n}\\s*,`));
  }
  const funde = [];
  zeilen.forEach((z, i) => {
    const c = TASCHE.reduce((s, t) => s.replace(t, ' '), z);
    if (!muster.some(m => m.test(c))) return;
    if (roh.slice(Math.max(0, i - 3), i + 1).some(u => MARKE.test(u))) return;
    funde.push({ zeile: i + 1, text: roh[i].trim() });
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
    'hero.statuses.frozen = { duration: 1 };',                // 1
    'delete hero.statuses?.frozen;',                          // 2
    'inst.counters.buffs.immortal = { source: "X" };',        // 3
    'hero.buffs[key] = true;',                                // 4
    'Object.assign(hero.statuses, neu);',                     // 5
    'delete target.buffs[BUFF];',                             // 6
    'if (hero.statuses.frozen === true) x();',                // 7 Lesen
    'const s = hero.statuses?.frozen ?? null;',               // 8 Lesen
    '// hero.statuses.frozen = 1 (nur Kommentar)',            // 9
    'const st = hero.statuses || {};',                        // 10 Alias anlegen (Lesen)
    'st.frozen = { duration: 1 };',                           // 11 Alias
    'delete st.stunned;',                                     // 12 Alias
    'const { buffs: bf } = hero;',                            // 13 Destructuring
    'bf[name] = true;',                                       // 14 Alias
    'Object.assign(bf, { x: 1 });',                           // 15 Alias
    'if (st.frozen) x(); const y = st.burned;',               // 16 Alias lesen
    'hero.statuses = { poisoned: { stacks: 1 } };',           // 17 ganze Tasche ersetzt
    'if (!hero.statuses) hero.statuses = {};',                // 18 leere Tasche
    'hero.buffs = hero.buffs || {};',                         // 19 leere Tasche
    'blast.st = 3; first.bf = 2;',                            // 20 fremde Objekte mit gleichem Feldnamen
    'const gift = hero.statuses?.poisoned;',                  // 21 Eintrag-Alias anlegen (Lesen)
    'gift.unhealable = true;',                                // 22 Eintrag-Alias
    'if (gift?.stacks > 1) x();',                             // 23 Eintrag-Alias lesen
    'function taschenVon(t) {',                               // 24 Helfer, der die Tasche zurückgibt
    '  return t.counters?.buffs || null;',                    // 25
    '}',                                                      // 26
    'const tasche = taschenVon(ziel);',                       // 27 Alias über den Helfer
    'delete tasche[NAME];',                                   // 28
    'hero.statuses.frozen = 1;   // engine-direkt-ok: Test',  // 29
    '// engine-direkt-ok: Block',                             // 30
    'delete hero.buffs.x;',                                   // 31
  ].join('\n');
  assert.deepEqual(fundeIn(probe).map(f => f.zeile), [1, 2, 3, 4, 5, 6, 11, 12, 14, 15, 17, 22, 28]);
});
