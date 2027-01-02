'use strict';
// Schneller Weg für reine Bühnenszenen (Gespräche, Karten, Titel – kein Spielfeld im Bild): die Bühne wird direkt aus ihren Leinwänden gelesen, ohne das Spiel mitzurechnen und ohne Bildschirmfoto. Gleiche Bildpunkte wie render.js, rund zehnmal so schnell.
//   node scripts/film/lib/flach.js --out teil.mp4 [--from ms --to ms] [--crf 14] [--ablauf 60]   Film mit 30 Bildern/s (so oft zeichnet die Bühne neu); --ablauf 60 verdoppelt sie für den Schnitt mit Spielszenen
//   node scripts/film/lib/flach.js --at 1200,3400 --dir ordner                                    Standbilder (PNG)
// Szenen, in denen das Spiel zu sehen ist, rechnet weiterhin render.js.
const { boot } = require('./boot'), fs = require('fs'), { spawn } = require('child_process'), WebSocket = require('ws');
const A = {}; process.argv.slice(2).forEach((x, i, a) => { if (x.startsWith('--')) A[x.slice(2)] = a[i + 1]; });
const dt = 1000 / 30, from = +(A.from || 0), to = +(A.to || 1e9), at = (A.at || '').split(',').filter(Boolean).map(Number), dir = A.dir || 'shots/flach', W = 640, H = 360;
// 640×360 → 1920×1080, jeder Punkt dreifach
const gross = Buffer.allocUnsafe(1920 * 1080 * 4), G32 = new Uint32Array(gross.buffer, gross.byteOffset, 1920 * 1080);
function verdreifachen(b) { const q = new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + W * H * 4)); for (let y = 0; y < H; y++) { const z = y * 3 * 1920; for (let x = 0, i = z, j = y * W; x < W; x++, j++) { const f = q[j]; G32[i++] = f; G32[i++] = f; G32[i++] = f; } G32.copyWithin(z + 1920, z, z + 1920); G32.copyWithin(z + 3840, z, z + 1920); } return gross; }
(async () => {
  const B = await boot(), { ev } = B; if (!A.out) fs.mkdirSync(dir, { recursive: true }); await ev('film.load(0)'); await ev('film.attach(0)'); await ev('film.karten(window.SCHAU || [])'); await B.stopPump(); await ev(`${B.G}.__clk.freeze()`);
  const S = new WebSocket.Server({ port: 0, host: '127.0.0.1', maxPayload: 1 << 28 }); await new Promise(r => S.on('listening', r)); let da = null; const wart = []; S.on('connection', w => { w.binaryType = 'nodebuffer'; w.on('message', m => { const f = wart.shift(); if (f) f(m); else da = m; }); });
  await ev(`new Promise(r => { window.__wsf = new WebSocket('ws://127.0.0.1:${S.address().port}'); __wsf.onopen = () => r(1); const z = window.__zf = document.createElement('canvas'); z.width = 1920; z.height = 1080; window.__zx = z.getContext('2d', { willReadFrequently: true }); window.__zs = document.createElement('canvas'); __zs.width = 640; __zs.height = 360; window.__zy = __zs.getContext('2d', { willReadFrequently: true });
    window.__zusammen = () => { __zx.fillStyle = '#000'; __zx.fillRect(0, 0, 1920, 1080); __zx.imageSmoothingEnabled = false; __zx.drawImage(document.getElementById('sfx'), 0, 0, 1920, 1080); __zx.drawImage(document.getElementById('karte'), 0, 0); };
    window.__bild = (n, k) => { if (k) { __zusammen(); __wsf.send(__zx.getImageData(0, 0, 1920, 1080).data.buffer); } else { __zy.fillStyle = '#000'; __zy.fillRect(0, 0, 640, 360); __zy.drawImage(document.getElementById('sfx'), 0, 0); __wsf.send(__zy.getImageData(0, 0, 640, 360).data.buffer); } }; })`);
  await ev('film.start()'); let ff = null;
  if (A.out) ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-framerate', '30', '-i', '-', ...(A.ablauf ? ['-r', A.ablauf] : []), '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', A.preset || 'veryfast', '-crf', A.crf || '14', '-pix_fmt', A.pix || 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-threads', A.threads || '1', A.out], { stdio: ['pipe', 'inherit', 'inherit'] });
  let n = 0, sh = 0, r; const t0 = Date.now();
  for (;;) { const an = A.out ? 1 : 0; r = JSON.parse(await ev(`(() => { const r = film.flach(${dt}); if (${an} && r.t >= ${from} && r.t < ${to}) { r.b = 1; __bild(0, r.k); } return JSON.stringify(r); })()`)); n++;
    if (r.b) { const m = da ? da : await new Promise(q => wart.push(q)); da = null; sh++; const b = m.length === W * H * 4 ? verdreifachen(m) : m; if (!ff.stdin.write(b === gross ? Buffer.from(b) : b)) await new Promise(q => ff.stdin.once('drain', q)); }
    if (!A.out && at.some(x => r.t >= x && r.t - dt < x)) { const u = await ev(`(() => { __zusammen(); return __zf.toDataURL('image/png'); })()`); fs.writeFileSync(`${dir}/${String(Math.round(r.t)).padStart(6, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')); sh++; }
    if (r.done || r.t >= to) break; }
  console.log('Ende', (r.t / 1000).toFixed(2), 's', n, 'Bilder', sh, 'gespeichert', ((Date.now() - t0) / 1000).toFixed(0) + 's', ((Date.now() - t0) / n).toFixed(1) + 'ms/Bild'); console.log(await ev('JSON.stringify({m:MARK})')); console.log('Fehler', await ev('JSON.stringify((window.ERR||[]).slice(0,5))'));
  fs.writeFileSync((A.out || dir + '/ton') + '.json', await ev('JSON.stringify(SND)'), { encoding: 'utf-8' }); fs.writeFileSync((A.out || dir + '/ton') + '.text.json', await ev('JSON.stringify(window.ERZAEHLT||[])'), { encoding: 'utf-8' }); /* alles Gesagte mit Zeit und Sprecher, in der echten Reihenfolge */ if (ff) { ff.stdin.end(); await new Promise(q => ff.on('exit', q)); } S.close(); B.close(); process.exit(0);
})().catch(e => { console.error(String(e.stack || e).slice(0, 1500)); process.exit(1); });
