#!/usr/bin/env node
'use strict';
// Spielernamen (Spielgestalter 9.12.2026): Rowans Vor- und Nachname wählt der Spieler (s.vars.pn / s.vars.pl). Texte schreiben „Rowan“
// und „Vance“ wörtlich; die Anzeige ersetzt genau diese Wörter (auch ROWAN/VANCE, „Row-Row“, „Vance, R.“; sub() in src/_tail.html).
// Dieses Skript sucht in allen Textstrings Ableitungen, die die Ersetzung NICHT erfasst: Initialen („R.“), Stottern („R-Rowan“),
// Buchstabieren, abgeschnittene Namen („Ro—“, „ROW—“), Endungen („Rowanish“), „Mr. V“. Lösung: Helfer PNAME/LNAME/INIT/NAMEGUESS
// (src/05-helpers.js). Ausnahmen, die nachweislich nicht Rowan meinen, stehen in ERLAUBT (Datei + Textausschnitt).
// Aufruf: node academy/tools/names.js  (Exit 1 bei Funden; läuft in npm test, test/academy-writing.test.js)
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src');
const FILES = require('./lib').all(SRC).filter(f => /\.js$/.test(f) && !/^(07-knowledge|voices-data|sprites-)/.test(path.basename(f))).map(f => path.join(SRC, f))
  .concat([path.join(__dirname, '..', 'pa-data.json')]);
const STR = /"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|'((?:[^'\\\n]|\\.)*)'/g;
const PAT = [
  [/\b[A-Z][a-z]?-(?:Rowan|Vance|ROWAN|VANCE)\b/, 'Stottern vor dem Namen'],
  [/\b(?:Ro|Row|ROW|RO|Va|Van|VAN|VA)(?:—|–|-{2}|\.\.\.|…)/, 'abgeschnittener Name'],
  [/(?<!Vance, )(?<![A-Za-z.])R\.(?=\\?['"]|\s*$|\s+(?:Vance|—))/, 'Initiale R.'],
  [/\bthe (?:R|V)\b(?! (?:on|of|in)\b)/, 'Buchstabe des Namens'],
  [/\bR-O-W|\bV-A-N|\bR, O, W|\bV, A, N/, 'buchstabiert'],
  [/\b(?:Rowan|Vance)(?:ie|y|ey|ish|ster|son)\b|\bRowans\b(?!')/, 'Endung am Namen'],
  [/\bMr\.? V\b|\bMister V\b/, 'Mr. V'],
  [/\b(?:five|six) letters\b/i, 'Länge des Namens'],
];
// [Datei, Textausschnitt]: nachgeprüft, meint nicht Rowan
const ERLAUBT = [
  ['35-stern-a.js', "Looking forward to sharing, R."],   // Okonjo, R. (Rafa), an einen Deckhelfer namens Ron
  ['35-stern-a.js', 'Okonjo, R.'],
  ['93-talk-g1.js', 'Listen for the R.'],               // Maisie: Klopfzeichen an der Pumpe
];
const hits = [];
for (const f of FILES) {
  const base = path.basename(f);
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/^\s*\/\//.test(line)) return;
    let m; STR.lastIndex = 0;
    while ((m = STR.exec(line))) {
      const s = m[1] != null ? m[1] : m[2] != null ? m[2] : m[3];
      if (!s || s.indexOf(' ') < 0) continue;
      for (const [rx, why] of PAT) {
        const p = rx.exec(s); if (!p) continue;
        if (ERLAUBT.some(([fn, t]) => fn === base && s.includes(t))) continue;
        hits.push(`${path.relative(path.join(__dirname, '..'), f)}:${i + 1}  ${why}: …${s.slice(Math.max(0, p.index - 50), p.index + p[0].length + 30)}…`);
      }
    }
  });
}
if (hits.length) {
  console.log(hits.join('\n'));
  console.log(`\n${hits.length} fest verdrahtete Namensableitung(en). Rowan/Vance wörtlich schreiben oder PNAME/LNAME/INIT/NAMEGUESS (src/05-helpers.js) nutzen.`);
  process.exit(1);
}
console.log('Spielernamen: keine fest verdrahteten Ableitungen.');
