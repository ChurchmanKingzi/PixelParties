// Baut die Spielfassung der Academy nach <repo>/public/academy/:  node tools/build-game.js <repo>
// Gleicher Inhalt wie das Artefakt (tools/build.js), dazu:
//   • vollständiges HTML-Gerüst, Schriften lokal (public/academy/fonts/fonts.css) statt Google Fonts,
//   • Klänge und Musik aus dem Spiel (/sounds, /music) statt eigener Kopien,
//   • src/game-bridge.js (echte Duelle, Musik über das Spiel, „Leave“),
//   • Assets: Hintergründe, Karte, Kartenbilder, alle Sprites und nur die Portraits von Figuren ohne Sprite.
const fs = require('fs'), path = require('path'), { files, support, blocks } = require('./lib');
const repo = process.argv[2]; if (!repo) throw new Error('Repo-Pfad fehlt');
const root = path.join(__dirname, '..'), src = path.join(root, 'src'), dst = path.join(repo, 'public', 'academy');
fs.mkdirSync(dst, { recursive: true });
const DRAFT = new Set([]);   // 41–44 sind eingehängt (Testfassung ab Tag 2), keine Entwürfe mehr
const fl = files(src).filter(f => !DRAFT.has(f)), parsed = fl.map(f => ({ f, b: blocks(fs.readFileSync(path.join(src, f), 'utf8')) }));
const last = {}; parsed.forEach((p, i) => p.b.forEach(b => { if (b.id) last[b.id] = i; }));
const body = parsed.map((p, i) => p.b.filter(b => !(b.id && last[b.id] !== i)).map(b => b.text).join('\n')).join('\n');
let head = fs.readFileSync(path.join(src, '_head.html'), 'utf8');
if (!/^<!doctype/i.test(head)) head = '<!doctype html>\n' + head;
head = head.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">');
if (/fonts\.googleapis/.test(head)) throw new Error('Google-Fonts-Verweis nicht ersetzt');
// 8-Wege-Charsets der Figuren (DATA.cs): alle <id>.png in public/academy/assets/charsets, zu denen es einen Sprite gibt
// (die Spielerfigur rowan* und Lauf-/Teilbilder nicht — die lädt clothes.js selbst). Wer ein Charset hat, nutzt es auf der Karte.
{ const CD = path.join(dst, 'assets', 'charsets'), SD = path.join(dst, 'assets', 'sprites');
  const cs = fs.existsSync(CD) ? fs.readdirSync(CD).filter(f => /\.png$/.test(f)).map(f => f.slice(0, -4)).filter(n => !/^rowan/.test(n) && fs.existsSync(path.join(SD, n + '.png'))).sort() : [];
  if (!/const DATA=\{"px":/.test(head)) throw new Error('DATA nicht gefunden (Charset-Liste)');
  head = head.replace('const DATA={"px":', 'const DATA={"cs":' + JSON.stringify(cs) + ',"px":');
  console.log('Charsets: ' + cs.length + ' Figuren'); }
let tail = fs.readFileSync(path.join(src, '_tail.html'), 'utf8');
tail = tail.replace("new Audio('sounds/' + name", "new Audio('/sounds/' + name");
if (!/'\/sounds\/'/.test(tail)) throw new Error('Klangpfad nicht ersetzt');
tail = tail.replace('<script src="calendar-ui.js"></script>', '<script src="calendar-ui.js"></script>\n<script src="game-bridge.js"></script>');
let html = head + '\n' + body.replace(/"music\/(bgm_[a-z0-9_]+\.ogg)"/g, '"/music/$1"') + '\n' + tail;
if (!/<\/html>\s*$/.test(html)) html += '\n</body></html>\n';
// Farb-Regel des Spiels (CLAUDE.md): Oberflächenfarben der Academy (CSS in <style>) rasten auf die 256-Farben-Palette ein.
// Nur CSS — Farben in Skripten (Karte, Figuren, Partikel) bleiben unangetastet, dort können Farbwerte Daten sein.
{ const { snapHex } = require(path.join(repo, 'palette.js'));
  const hex3 = (h) => h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h;
  let n = 0;
  html = html.replace(/<style>([\s\S]*?)<\/style>/g, (all, css) => '<style>' + css.replace(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (h) => { const s2 = snapHex(hex3(h)); if (s2.toLowerCase() !== hex3(h).toLowerCase()) n++; return s2; }) + '</style>');
  console.log('Palette: ' + n + ' CSS-Farben eingerastet'); }
fs.writeFileSync(path.join(dst, 'index.html'), html, 'utf8');
for (const f of support(src).filter(f => f.includes('/'))) fs.copyFileSync(path.join(src, f), path.join(dst, path.basename(f)));   // Beidateien in Unterordnern (flach ausgeliefert)
for (const f of fs.readdirSync(src).filter(f => /\.(js|json)$/.test(f) && !/^\d/.test(f))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
require('./keep-cells').write(dst);   // Figurenzellen des Kartengenerators für die Laufzeit (loot-spawn.js, bungalow-items.js)
// Assets: aus files/assets (Arbeitskopie mit allen Originalen). Fehlt der Ordner (Quelle im Repo unter academy/), bleiben die
// schon ausgelieferten Dateien in public/academy/assets und public/academy/fonts unverändert.
const A = path.join(root, 'files', 'assets'), AD = path.join(dst, 'assets');
const haveAssets = fs.existsSync(A);
const copyDir = (from, to, keep) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) { if (keep && !keep(f)) continue; const s = path.join(from, f); if (fs.statSync(s).isFile()) fs.copyFileSync(s, path.join(to, f)); } };
if (haveAssets) {
for (const d of ['bg', 'map', 'sprites']) copyDir(path.join(A, d), path.join(AD, d));
for (const f of fs.readdirSync(A).filter(f => /^cards\d\.png$/.test(f))) fs.copyFileSync(path.join(A, f), path.join(AD, f));
}
// Verzeichnis der gemalten Hintergründe (Bilder, Tageszeit-Fassungen, Gebiete) aus dem, was jetzt ausgeliefert wird
require('./bg-index').write(repo); fs.copyFileSync(require('./lib').find(src, 'bg-index.js'), path.join(dst, 'bg-index.js'));
const px = new Set(JSON.parse(/"px":(\[[^\]]*\])/.exec(head)[1]));
const portraitsDir = path.join(AD, 'portraits');
if (haveAssets) {
if (fs.existsSync(portraitsDir)) for (const f of fs.readdirSync(portraitsDir)) fs.unlinkSync(path.join(portraitsDir, f));
copyDir(path.join(A, 'portraits'), portraitsDir, f => !px.has(f.replace(/\.png$/, '')));
}
// Schriften: Pixelify Sans und VT323 (SIL OFL 1.1) lokal; davor die Pixel-Emoji-Schrift des Spiels mit ihrem unicode-range
// aus public/style.css (gleiches Muster wie dort), damit Symbole in Academy-Texten Pixelart sind.
const FD = path.join(dst, 'fonts'); fs.mkdirSync(FD, { recursive: true });
if (fs.existsSync(path.join(root, 'files', 'fonts'))) for (const f of fs.readdirSync(path.join(root, 'files', 'fonts'))) fs.copyFileSync(path.join(root, 'files', 'fonts', f), path.join(FD, f));
// Ziffer 5 von Pixelify Sans neu gepixelt (sonst kaum von S zu unterscheiden, „1555 SC“): tools/font-five.py, idempotent.
// Wurde eben die Originalschrift kopiert, baut das Skript die 5 wieder um; ohne Python/fontTools bleibt die Datei, wie sie ist.
{ const r = require('child_process').spawnSync('python3', [path.join(__dirname, 'font-five.py'), path.join(FD, 'pixelify-latin.woff2')], { encoding: 'utf8' });
  if (r.status !== 0) console.warn('!! font-five.py nicht gelaufen (pip install fonttools brotli):', (r.stderr || r.error || '').toString().trim().split('\n').pop()); }
// Cache-Schlüssel je Schriftdatei (Inhalts-Hash), damit eine geänderte Schrift nicht aus dem Browser-Cache kommt.
const fv = (n) => { try { return n + '?v=' + require('crypto').createHash('sha1').update(fs.readFileSync(path.join(FD, n))).digest('hex').slice(0, 10); } catch (e) { return n; } };
const st = fs.readFileSync(path.join(repo, 'public', 'style.css'), 'utf8');
const em = /@font-face \{ font-family: 'PP Pixel Emoji'; src: url\('([^']+)'\) format\('woff2'\); unicode-range: ([^;]+);/.exec(st);
if (!em) throw new Error('Pixel-Emoji-Schrift in public/style.css nicht gefunden');
const LAT = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF';
let css = '/* Erzeugt von tools/build-game.js. Pixelify Sans und VT323: SIL Open Font License 1.1, lokal statt von Google Fonts. */\n';
for (const fam of ['VT323', 'Pixelify Sans']) css += "@font-face{font-family:'" + fam + "';src:url('" + em[1] + "') format('woff2');unicode-range:" + em[2] + ";font-display:block}\n";
css += "@font-face{font-family:'Pixelify Sans';font-weight:400 700;font-display:swap;src:url(" + fv('pixelify-latin-ext.woff2') + ") format('woff2');unicode-range:" + EXT + "}\n";
css += "@font-face{font-family:'Pixelify Sans';font-weight:400 700;font-display:swap;src:url(" + fv('pixelify-latin.woff2') + ") format('woff2');unicode-range:" + LAT + "}\n";
css += "@font-face{font-family:'VT323';font-display:swap;src:url(" + fv('vt323-latin-ext.woff2') + ") format('woff2');unicode-range:" + EXT + "}\n";
css += "@font-face{font-family:'VT323';font-display:swap;src:url(" + fv('vt323-latin.woff2') + ") format('woff2');unicode-range:" + LAT + "}\n";
fs.writeFileSync(path.join(FD, 'fonts.css'), css, 'utf8');
let bytes = 0; const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p); if (st.isDirectory()) walk(p); else bytes += st.size; } }; walk(dst);
console.log('public/academy:', (bytes / 1048576).toFixed(1), 'MB; Portraits:', (fs.existsSync(portraitsDir) ? fs.readdirSync(portraitsDir).length : 0), '; Sprites:', fs.readdirSync(path.join(AD, 'sprites')).length);
