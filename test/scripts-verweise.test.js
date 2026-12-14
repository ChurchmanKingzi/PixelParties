'use strict';
// Werkzeug-Skripte liegen in Unterordnern von scripts/ (checks/, training/, skilltest/, grafik/, codemods/, diagnose/ …; siehe CLAUDE.md).
// Dieser Wächter hält alle Verweise darauf gültig:
//   1. Jede Nennung `scripts/<pfad>` (Code, Kommentare, CARD_API.md, Deploy-Skripte …) und jede Pfadzerlegung `path.join(…, "scripts", Name)` zeigt auf eine vorhandene Datei.
//   2. Jedes echte `require('./…')`/`require('../…')` in scripts/ lässt sich auflösen.
// Schlägt er nach einem Merge fehl, kommt meist ein alter Pfad aus der Zeit vor dem Umzug mit — die Meldung nennt den neuen Ort.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const GROSS = /^scripts\/(creature-animations|hero-animations|vendor)\//;
const dateien = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, maxBuffer: 1 << 28 }).toString().split('\0').filter(Boolean)
  .filter(f => !f.startsWith('.claude/') && !GROSS.test(f) && /\.(js|jsx|cjs|mjs|py|sh|md|json|html|bat|txt|service|slice|yml|yaml|css)$|^\.gitignore$/.test(f))
  .filter(f => fs.existsSync(path.join(ROOT, f)));

const gibt = p => ['', '.js', '.json', '/index.js'].some(e => { try { return fs.statSync(path.join(ROOT, p + e)).isFile() || (e === '' && fs.statSync(path.join(ROOT, p)).isDirectory()); } catch { return false; } });

// Alle Dateien unter scripts/ nach Name, für den Hinweis „liegt jetzt in …“
const nachName = {};
for (const f of execFileSync('git', ['ls-files', 'scripts'], { cwd: ROOT, maxBuffer: 1 << 27 }).toString().split('\n').filter(Boolean)) {
  const b = path.basename(f); (nachName[b] = nachName[b] || []).push(f);
  if (b.endsWith('.js')) (nachName[b.slice(0, -3)] = nachName[b.slice(0, -3)] || []).push(f);
}
const hinweis = p => { const n = nachName[path.basename(p)]; return n ? ` → liegt jetzt in ${n.join(' / ')}` : ''; };

test('Verweise auf scripts/… zeigen auf vorhandene Dateien', () => {
  const nennung = /(?<![\w.\/-])scripts\/([\w\-./]+?\.(?:js|py|sh|json|png|txt|bin))(?![\w\/-]|\.\w)/g;
  const benoetigt = /require\(\s*['"](?:\.\.\/)+scripts\/([\w\-./]+?)['"]\s*\)/g;
  const segment = /(['"])scripts\1\s*,\s*(['"])([\w.\-]+)\2/g;
  const tot = [];
  for (const f of dateien) {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (!t.includes('scripts')) continue;
    t.split('\n').forEach((zeile, i) => {
      for (const re of [nennung, benoetigt]) for (const m of zeile.matchAll(re)) {
        const p = 'scripts/' + m[1];
        if (!gibt(p)) tot.push(`${f}:${i + 1}: ${p}${hinweis(p)}`);
      }
      for (const m of zeile.matchAll(segment)) {
        const p = 'scripts/' + m[3];
        if (!gibt(p)) tot.push(`${f}:${i + 1}: ${p}${hinweis(p)}`);
      }
    });
  }
  assert.deepStrictEqual(tot, [], 'Tote Verweise auf Skripte:\n  ' + tot.join('\n  '));
});

test('require-Pfade in scripts/ lassen sich auflösen', () => {
  const kaputt = [];
  for (const f of dateien.filter(f => f.startsWith('scripts/') && /\.(js|cjs)$/.test(f))) {
    const dir = path.dirname(path.join(ROOT, f));
    fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').forEach((zeile, i) => {
      if (/^\s*(\/\/|\/?\*)/.test(zeile)) return;
      for (const m of zeile.matchAll(/require\(\s*(['"])(\.{1,2}\/[^'"*]+)\1\s*\)/g)) {
        if (/["`]/.test(zeile.slice(0, m.index).replace(/'[^']*'/g, ''))) continue; // steht selbst in einem Text (z. B. erzeugter Code)
        const ziel = path.relative(ROOT, path.resolve(dir, m[2]));
        if (!gibt(ziel)) kaputt.push(`${f}:${i + 1}: ${m[2]}${hinweis(ziel)}`);
      }
    });
  }
  assert.deepStrictEqual(kaputt, [], 'Unauflösbare require in scripts/:\n  ' + kaputt.join('\n  '));
});
