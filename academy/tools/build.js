// Baut out/index.html aus src/: Kopf, Szenen-Dateien (spätere Definition einer Szene ersetzt die frühere, die alte fällt weg), Fuß.
const fs = require('fs'), path = require('path'), { files, support, blocks } = require('./lib');
const root = path.join(__dirname, '..'), src = path.join(root, 'src'), out = path.join(root, 'out');
fs.mkdirSync(out, { recursive: true });
// Entwürfe zur Durchsicht (noch nicht eingehängt) bleiben aus dem Artefakt (zurzeit keine); check.js und dump.js lesen sie trotzdem
const DRAFT = new Set([]);   // 41–44 sind eingehängt (Testfassung ab Tag 2), keine Entwürfe mehr
const fl = files(src).filter(f => !DRAFT.has(f)), parsed = fl.map(f => ({ f, b: blocks(fs.readFileSync(path.join(src, f), 'utf8')) }));
const last = {}; parsed.forEach((p, i) => p.b.forEach(b => { if (b.id) last[b.id] = i; }));
let dropped = 0;
const body = parsed.map((p, i) => p.b.filter(b => { if (b.id && last[b.id] !== i) { dropped++; return false; } return true; }).map(b => b.text).join('\n')).join('\n');
let head = fs.readFileSync(path.join(src, '_head.html'), 'utf8');
if (head.startsWith('<!doctype')) head = head.slice(head.indexOf('\n') + 1);   // das Gerüst setzt der Artefakt-Dienst selbst
const tail = fs.readFileSync(path.join(src, '_tail.html'), 'utf8').replace(/\s*<\/body><\/html>\s*$/, '\n');
const html = head + '\n' + body + '\n' + tail;
fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');
console.log('index.html', html.length, 'Bytes;', dropped, 'überschriebene Szenen entfernt');
// Beidateien: engine.js u. a. aus src/, Assets (nur lokal zum Testen) per Symlink aus files/
for (const f of support(src).filter(f => f.includes('/'))) fs.copyFileSync(path.join(src, f), path.join(out, path.basename(f)));   // Beidateien in Unterordnern (flach ausgeliefert)
for (const f of fs.readdirSync(src).filter(f => /\.(js|json)$/.test(f) && !/^\d/.test(f))) fs.copyFileSync(path.join(src, f), path.join(out, f));
require('./keep-cells').write(out);   // Figurenzellen des Kartengenerators für die Laufzeit (loot-spawn.js, bungalow-items.js)
for (const d of ['assets', 'sounds', 'music']) { const t = path.join(out, d); try { fs.lstatSync(t); } catch { try { fs.symlinkSync(path.join(root, 'files', d), t); } catch {} } }
