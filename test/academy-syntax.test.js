// Pixel Academy: Jedes Script der gebauten Kampagne muss sich parsen lassen.
// Ein einziger Syntaxfehler (z. B. ein `//`-Kommentar, der den Rest einer
// zusammengefügten Zeile verschluckt) legt das ganze Haupt-Script still,
// ohne dass ein anderer Test es merkt.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DIR = path.join(__dirname, '..', 'public', 'academy');

function pruefe(code, name) {
  try { new vm.Script(code, { filename: name }); return null; }
  catch (e) { return name + ': ' + e.message; }
}

test('Academy: alle Inline-Scripte in index.html parsen', () => {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
  const fehler = [];
  let m, n = 0;
  while ((m = re.exec(html))) {
    const attrs = m[1] || '';
    if (/\bsrc\s*=/.test(attrs)) continue;
    const typ = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (typ && !/^(text|application)\/javascript$/i.test(typ)) continue;
    n++;
    const zeile = html.slice(0, m.index).split('\n').length;
    const f = pruefe(m[2], 'index.html Script #' + n + ' (Zeile ' + zeile + ')');
    if (f) fehler.push(f);
  }
  assert.ok(n > 0, 'keine Inline-Scripte gefunden');
  assert.deepEqual(fehler, []);
});

test('Academy: alle eingebundenen JS-Dateien parsen', () => {
  const fehler = [];
  for (const f of fs.readdirSync(DIR)) {
    if (!f.endsWith('.js')) continue;
    const r = pruefe(fs.readFileSync(path.join(DIR, f), 'utf8'), f);
    if (r) fehler.push(r);
  }
  assert.deepEqual(fehler, []);
});
