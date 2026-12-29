'use strict';
// Rechnet den Film Bild für Bild (Aufruf durch film.js): --fps 60 --from 0 --to 1e9 --out teil.mp4 | --stills 1000 (alle N ms) | --at 1200,3400, je mit --dir ordner; --raw 1 = ohne Regie
const { boot } = require('./boot'); const fs = require('fs'), { spawn } = require('child_process');
const A = {}; process.argv.slice(2).forEach((x, i, a) => { if (x.startsWith('--')) A[x.slice(2)] = a[i + 1]; });
const fps = +(A.fps || 30), dt = 1000 / fps, from = +(A.from || 0), to = +(A.to || 1e9), every = +(A.stills || 0), at = (A.at || '').split(',').filter(Boolean).map(Number), dir = A.dir || 'shots/st';
(async () => {
  const B = await boot(); const { ev, G } = B; if (!A.out) fs.mkdirSync(dir, { recursive: true });
  console.log('Beats', await ev(`film.load(${A.raw ? 1 : 0})`)); await ev(`film.attach(${A.raw ? 1 : 0})`); if (!A.raw) await ev('film.karten(window.SCHAU || [])'); await B.stopPump(); await ev(`${G}.__clk.freeze()`);
  for (let i = 0; i < 2000; i++) { const d = await ev('film.prep(40)'); B.ticks += 40; await B.S('HeadlessExperimental.beginFrame', { frameTimeTicks: B.ticks, interval: 40 }); if (d) break; }
  if (A.pre) await ev(A.pre); await ev(A.raw ? 'film.startRaw()' : 'film.start()'); let ff = null; if (A.out) { ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv444p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-threads', '2', A.out], { stdio: ['pipe', 'inherit', 'inherit'] }); }
  let n = 0, sh = 0; const t0 = Date.now(); let r;
  for (;;) { r = await ev(A.raw ? `film.frameRaw(${dt})` : `film.frame(${dt})`); B.ticks += Math.max(.01, r.g); const t = r.t; n++; const ina = t >= from && t < to; const still = !A.out && ina && ((every && Math.floor(t / every) !== Math.floor((t - dt) / every)) || at.some(x => t >= x && t - dt < x));
    const shot = (A.out && ina) || still; const f = !shot && (A.out ? t < from - 1500 && n % 5 : n % 5) ? null : await B.S('HeadlessExperimental.beginFrame', { frameTimeTicks: B.ticks, interval: Math.max(.01, r.g), ...(shot ? { screenshot: { format: 'png', optimizeForSpeed: true } } : {}) });
    if (shot) { if (!f.screenshotData) { console.log('kein Bild bei', t); } else { const b = Buffer.from(f.screenshotData, 'base64'); sh++; B.lastB = b; if (still) fs.writeFileSync(`${dir}/${String(Math.round(t)).padStart(6, '0')}.png`, b); } if (ff && B.lastB) if (!ff.stdin.write(B.lastB)) await new Promise(q => ff.stdin.once('drain', q)); }
    if (A.evt && t >= +A.evt && t - dt < +A.evt) console.log('EVAL', await ev(A.eval));
    if (n % 600 === 0) console.log((t / 1000).toFixed(1) + 's', ((Date.now() - t0) / n).toFixed(0) + 'ms/Bild', await ev('JSON.stringify(window.ERR||[]).slice(0,200)')); if (r.done || t >= to) break; }
  console.log('Ende', (r.t / 1000).toFixed(2), 's', n, 'Bilder', sh, 'gespeichert', ((Date.now() - t0) / 1000).toFixed(0) + 's'); console.log(await ev('JSON.stringify({m:MARK})')); console.log('Fehler', await ev('JSON.stringify((window.ERR||[]).slice(0,5))'), await ev(`JSON.stringify(${G}.__clk.err||[]).slice(0,600)`));
  if (!A.raw) for (const z of JSON.parse(await ev('JSON.stringify(window.AUS||[])'))) console.log('Außerhalb', z);
  if (!A.raw && r.done) { const offen = JSON.parse(await ev('JSON.stringify(film.offen())')); if (offen.length) console.log('Nie ausgelöst:', offen.join(', '), '— das Drehbuch wartet auf Ereignisse, die die Aufnahme nicht enthält (siehe ZERLEGE in buehne/regie.js)'); }
  fs.writeFileSync((A.out || dir + '/ton') + '.json', await ev('JSON.stringify(SND)'), { encoding: 'utf-8' }); if (ff) { ff.stdin.end(); await new Promise(q => ff.on('exit', q)); } B.close();
})().catch(e => { console.error(String(e.stack || e).slice(0, 1500)); process.exit(1); });
