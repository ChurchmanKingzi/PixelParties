// Prüft die Sprite-Daten (src/sprites-pal.js, sprites-items.js, sprites-bugs.js, sprites-birds.js, sprites-gifts*.js) und zeichnet
// auf Wunsch Kontaktbögen:   node tools/sprites.js                 → prüfen (Exit 1 bei Fehlern)
//                            node tools/sprites.js --sheet <ordner> → dazu je Sorte ein PNG (Nummern über den Zellen, Liste in der Konsole)
// Regeln: nur Zeichen aus PPSPR.COL (alle Palettenfarben), '.' durchsichtig; alle Zeilen eines Bildes gleich breit; Größen je Sorte (SIZE);
// Pflichtfelder name und text; Käfer/Vögel mit rarity, where, when. Keine doppelten Ids oder Namen über alle Sorten hinweg.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib');
const SRC = path.join(__dirname, '..', 'src');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);   // window = globales Objekt (wie im Browser: PPSPR ist global)
const L = require('./lib').all(SRC), files = [...L.filter(f => path.basename(f) === 'sprites-pal.js'), ...L.filter(f => /^sprites-(?!pal).*\.js$/.test(path.basename(f)))];
for (const f of files) vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), ctx, { filename: path.basename(f) });
const P = ctx.window.PPSPR, COL = P.COL;
const pal = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'palette.json'), 'utf8')).farben.map(f => f.hex.toLowerCase()));
const errs = [];
for (const [k, v] of Object.entries(COL)) if (!pal.has(v.toLowerCase())) errs.push('Farbe ' + k + ' = ' + v + ' ist keine Palettenfarbe');

// Größen: [Breite, Höhe] genau bzw. höchstens (max)
const SIZE = {
  trinkets: { px: { exact: [[16, 16]] } },
  items: { px: { exact: [[16, 16]] } },
  gifts: { px: { exact: [[16, 16]] } },
  bugs: { icon: { exact: [[16, 16]] }, world: { frames: 2, max: [7, 6] } },
  birds: { icon: { exact: [[16, 16]] }, perch: { frames: 2, max: [12, 10] }, fly: { frames: 2, max: [14, 10] } }
};
const RAR = new Set(['common', 'uncommon', 'rare', 'legendary']);
function checkRows(where, rows) {
  if (!Array.isArray(rows) || !rows.length) { errs.push(where + ': kein Bild'); return null; }
  const w = rows[0].length;
  rows.forEach((r, i) => {
    if (typeof r !== 'string') { errs.push(where + ' Zeile ' + i + ': kein Text'); return; }
    if (r.length !== w) errs.push(where + ' Zeile ' + i + ': Breite ' + r.length + ' statt ' + w);
    for (const c of r) if (c !== '.' && !COL[c]) errs.push(where + ' Zeile ' + i + ': unbekanntes Zeichen „' + c + '“');
  });
  if (!rows.some(r => /[^.]/.test(r))) errs.push(where + ': leer');
  return [w, rows.length];
}
const names = new Map(), ids = new Map();
for (const [kind, spec] of Object.entries(SIZE)) {
  for (const [id, it] of Object.entries(P[kind] || {})) {
    const at = kind + '.' + id;
    if (ids.has(id)) errs.push(at + ': Id auch in ' + ids.get(id)); ids.set(id, kind);
    if (!it.name) errs.push(at + ': name fehlt'); else { if (names.has(it.name)) errs.push(at + ': Name „' + it.name + '“ auch bei ' + names.get(it.name)); names.set(it.name, at); }
    if (!it.text) errs.push(at + ': text fehlt');
    if (kind === 'bugs' || kind === 'birds') {
      if (!RAR.has(it.rarity)) errs.push(at + ': rarity ' + it.rarity);
      if (!Array.isArray(it.where) || !it.where.length) errs.push(at + ': where fehlt');
      if (!it.when) errs.push(at + ': when fehlt');
    }
    for (const [field, rule] of Object.entries(spec)) {
      const v = it[field];
      if (rule.frames) {
        if (!Array.isArray(v) || v.length !== rule.frames) { errs.push(at + '.' + field + ': ' + rule.frames + ' Bilder erwartet'); continue; }
        const sz = v.map((fr, i) => checkRows(at + '.' + field + '[' + i + ']', fr));
        if (sz[0] && sz.some(s => s && (s[0] !== sz[0][0] || s[1] !== sz[0][1]))) errs.push(at + '.' + field + ': Bilder verschieden groß');
        if (sz[0] && (sz[0][0] > rule.max[0] || sz[0][1] > rule.max[1])) errs.push(at + '.' + field + ': ' + sz[0].join('×') + ' größer als ' + rule.max.join('×'));
      } else {
        const s = checkRows(at + '.' + field, v);
        if (s && !rule.exact.some(e => e[0] === s[0] && e[1] === s[1])) errs.push(at + '.' + field + ': ' + s.join('×') + ' statt ' + rule.exact.map(e => e.join('×')).join(' oder '));
      }
    }
  }
}
const count = Object.keys(SIZE).map(k => k + ' ' + Object.keys(P[k] || {}).length).join(', ');
if (errs.length) { console.error(errs.slice(0, 80).join('\n') + (errs.length > 80 ? '\n… ' + (errs.length - 80) + ' weitere' : '')); console.error(errs.length + ' Fehler (' + count + ')'); process.exit(1); }
console.log('Sprites in Ordnung: ' + count);

// ── Kontaktbogen ──
const si = process.argv.indexOf('--sheet');
if (si < 0) process.exit(0);
const out = process.argv[si + 1] || '.'; fs.mkdirSync(out, { recursive: true });
const hex = (h) => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
function png(w, h, px) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const crc = (b) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const S = 4;   // Vergrößerung
for (const [kind, spec] of Object.entries(SIZE)) {
  const list = Object.entries(P[kind] || {}); if (!list.length) continue;
  const views = (it) => Object.keys(spec).flatMap(f => spec[f].frames ? it[f] : [it[f]]);
  const cellW = Math.max(...list.map(([, it]) => views(it).reduce((a, r) => a + r[0].length + 2, 0))) * S + 8, cellH = Math.max(...list.map(([, it]) => Math.max(...views(it).map(r => r.length)))) * S + 20;
  const cols = Math.max(1, Math.floor(1600 / cellW)), rowsN = Math.ceil(list.length / cols), W = cols * cellW, H = rowsN * cellH;
  const img = Buffer.alloc(W * H * 3);
  const put = (x, y, rgb) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; img[o] = rgb[0]; img[o + 1] = rgb[1]; img[o + 2] = rgb[2]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, ((x >> 3) + (y >> 3)) % 2 ? [58, 58, 70] : [70, 70, 84]);
  list.forEach(([id, it], i) => {
    const cx = (i % cols) * cellW + 4, cy = Math.floor(i / cols) * cellH + 4;
    String(i + 1).split('').forEach((dch, j) => { const m = DIG[+dch]; for (let q = 0; q < 15; q++) if (m[q] === '1') for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) put(cx + j * 8 + (q % 3) * 2 + a, cy + Math.floor(q / 3) * 2 + b, [255, 255, 255]); });
    let ox = cx;
    for (const rows of views(it)) {
      rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = COL[row[x]]; if (!c) continue; const rgb = hex(c); for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) put(ox + x * S + a, cy + 14 + y * S + b, rgb); } });
      ox += (rows[0].length + 2) * S;
    }
  });
  const file = path.join(out, 'sprites-' + kind + '.png'); fs.writeFileSync(file, png(W, H, img));
  console.log(file + ': ' + list.map(([id, it], i) => (i + 1) + ' ' + it.name).join(' · '));
}
