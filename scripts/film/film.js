#!/usr/bin/env node
'use strict';
// ═══ Film-Werkzeug: macht aus einer Partie im echten Spiel einen Werbefilm (1920×1080, 60 Bilder/s, mit Ton) ═══
//
//   node scripts/film/film.js aufnahme                 Partie im echten Server + Client spielen und alle Ereignisse mitschreiben (~2 min)
//   node scripts/film/film.js bilder --alle 2000       Standbilder des Films alle N ms (oder --bei 12000,31500), dazu ein Übersichtsbogen; --fps 12 = schneller Probelauf, --roh 1 = ohne Regie (Kontrolle der Animationen im Spiel)
//   FILM_SZENE=<name> …                                Nur eine Szene rechnen (kommt als ?szene=<name> im Drehbuch an, z. B. „schluss“ in trixie-lilia)
//   node scripts/film/film.js film [--teile 3]         Film in parallelen Teilen rechnen, Ton mischen, fertige MP4 schreiben (3½ min Film auf 4 Kernen: ~50 min); --ohnemp4 1: ohne MP4 (danach `fertig`)
//   node scripts/film/film.js fertig [--nurweb 1]     nur Ton neu mischen und MP4 schreiben (Bilder vom letzten Lauf); --nurweb: nur die 95-MB-Fassung; --crf 21: große Fassung kleiner
//   node scripts/film/film.js thumbnail                Vorschaubild 1920×1080 (thumbnail.png) nach partien/<name>/thumbnail.js, z. B. für YouTube (unter 2 MB; Ecke unten rechts frei lassen)
//   FILM_HOCH=1 node scripts/film/film.js bilder|film  Hochkant-Fassung (1080×1920, TikTok/Reels) aus derselben Aufnahme und demselben Drehbuch, eigener FILM_DIR nötig. Quadratisches Spielfenster, darüber Namen/Gold/Zug, darunter die Erklärung
//                                                      (`hochBild` in buehne/regie.js). Im Drehbuch zählt dann SL…SR statt 0…W als sichtbare Breite; `HOCH_DEKO` und `T.voll` malen Landschaft und Abspann (Vorlage: partien/mary-luna)
//   node scripts/film/film.js roh                      dieselbe Partie ohne Regie: das Spiel, wie es im Browser aussieht
//
// Aufbau
//   partien/<name>/partie.js      Was gespielt wird: Decks, Ziehreihenfolge, Züge und Antworten beider Seiten. Die Engine rechnet und prüft alles selbst;
//                                 ein regelwidriger Schritt steht als ABGELEHNT im Protokoll, eine fehlende Antwort als KEINE ANTWORT.
//   partien/<name>/drehbuch.js    Wie es aussieht: Kamera, Zeitlupe, Einblendungen, Effekte je Schritt (`play('t4.held.Moana')`).
//   buehne/                       Bühne im Browser: buehne.html (Spiel als iframe + Pixel-Ebenen), fx.js (Effekte im 640×360-Raster), regie.js (Kamera, Zeit, Einspielung).
//   lib/                          server-anhang.js (hängt sich per `node -r` an server.js, ändert keine Datei), aufnahme.js, uhr.js (virtuelle Uhr: jedes Bild ist
//                                 berechnet, nicht abgefilmt), boot.js/cdp.js/render.js (Bild für Bild über chrome-headless-shell), mix.py (Ton aus public/sounds + public/music).
//
//   partien/<name>/thumbnail.js   Vorschaubild (Ebenen im 640×360-Raster und Karten in voller Auflösung oder Originalgrafik aus Sheets und Kartenbildern, auch mehrere Varianten, siehe lib/thumbnail.js).
//
// Reihenfolge: aufnahme → bilder (prüfen, Drehbuch anpassen, einzelne Stellen mit --bei) → film → thumbnail. Lange Läufe im Hintergrund starten.
// Aufnahme nicht aufheben: sie entsteht jederzeit neu aus partie.js. Meldet `bilder` „Nie ausgelöst“, hat das Spiel ein Ereignis umbenannt oder zusammengefasst → ZERLEGE in buehne/regie.js.
//
// Neuer Film: Ordner unter partien/ anlegen (heinz-chaos ist die Vorlage), FILM_PARTIE=<name> setzen. Alles Erzeugte liegt in FILM_DIR (Standard: <tmp>/pp-film/<name>), nie im Repo.
// Braucht: Playwright (mit chromium_headless_shell), ffmpeg, python3 mit numpy und Pillow.
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), O = require('./lib/ort');
const befehl = process.argv[2], A = {}; process.argv.slice(3).forEach((x, i, a) => { if (x.startsWith('--')) A[x.slice(2)] = a[i + 1]; });
const L = n => path.join(__dirname, 'lib', n), Z = n => path.join(O.ARBEIT, n), umwelt = { ...process.env, FILM_PARTIE: O.PARTIE, FILM_DIR: O.ARBEIT, PORT: String(O.PORT), PP_DB_PATH: O.DB, PP_DEMO_RECORD: '0', NODE_ENV: 'production', TURSO_DATABASE_URL: '', TURSO_AUTH_TOKEN: '' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const lauf = (cmd, args, log) => new Promise((res, rej) => { const p = spawn(cmd, args, { cwd: O.WURZEL, env: umwelt, stdio: log ? ['ignore', fs.openSync(log, 'w'), fs.openSync(log, 'a')] : 'inherit' }); p.on('exit', c => c ? rej(new Error(`${cmd} ${args[0]} endet mit ${c}${log ? ', siehe ' + log : ''}`)) : res()); });
const zeige = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf-8' }); if (r.status) throw new Error(cmd + ': ' + r.stderr); return r.stdout.trim(); };
async function server() {
  for (const e of ['', '-journal', '-wal', '-shm']) fs.rmSync(O.DB + e, { force: true });   // Wegwerf-Datenbank im Arbeitsordner
  const p = spawn('node', ['-r', L('server-anhang.js'), 'server.js'], { cwd: O.WURZEL, env: umwelt, stdio: ['ignore', fs.openSync(Z('server.log'), 'w'), fs.openSync(Z('server.log'), 'a')] }); let tot = false; p.on('exit', () => { tot = true; });
  for (let i = 0; ; i++) { try { if ((await fetch(O.BASIS + '/film/buehne.html')).ok) break; } catch { } if (tot || i > 240) throw new Error('Server startet nicht, siehe ' + Z('server.log')); await sleep(250); }
  await lauf('node', [L('anlegen.js')], Z('anlegen.log')); return () => p.kill();
}
async function mitServer(f) { const stop = await server(); process.once('SIGINT', () => { stop(); process.exit(1); }); process.once('SIGTERM', () => { stop(); process.exit(1); }); try { await f(); } finally { stop(); } }
const protokoll = () => { const z = fs.readFileSync(Z('server.log'), 'utf-8').split('\n').filter(l => l.startsWith('[film]')), schlecht = z.filter(l => /^\[film\] (NICHT|KEINE|ABGELEHNT|FEHLER|ABBRUCH|ANTWORTEN|Karte)/.test(l)); console.log(schlecht.length ? schlecht.join('\n') : 'Alle Schritte regelgerecht angenommen.'); console.log(z.filter(l => /FERTIG/.test(l)).join('\n')); };
async function rechnen(name, extra = [], teile = 3) {   // in Teilen parallel; jeder Teil spielt den Film von vorn und speichert nur seinen Abschnitt
  const ende = +(A.ende || fs.existsSync(Z('dauer.txt')) && fs.readFileSync(Z('dauer.txt'), 'utf-8') || 0); if (!ende) teile = 1;
  const q = +(A.fps || 60), gr = i => i === teile ? 1e9 : Math.round(ende * i / teile / 1000) * 1000;
  await Promise.all(Array.from({ length: teile }, (_, i) => lauf('node', [L('render.js'), '--fps', String(q), '--from', String(gr(i)), '--to', String(gr(i + 1)), '--out', Z(`${name}-${i}.mp4`), ...extra], Z(`${name}-${i}.log`))));
  const letzter = fs.readFileSync(Z(`${name}-${teile - 1}.log`), 'utf-8').split('\n').filter(l => l.startsWith('{"m"')).pop(); fs.writeFileSync(Z('marken.json'), JSON.stringify(JSON.parse(letzter).m), { encoding: 'utf-8' });
  fs.writeFileSync(Z('liste.txt'), Array.from({ length: teile }, (_, i) => `file '${Z(`${name}-${i}.mp4`)}'\n`).join(''), { encoding: 'utf-8' });
  const bilder = Array.from({ length: teile }, (_, i) => +zeige('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', Z(`${name}-${i}.mp4`)]).replace(',', '')).reduce((a, b) => a + b, 0);
  await fertig(name, bilder / q, teile);
}
async function rechneBilder(dir) {   // Standbilder ebenfalls in parallelen Abschnitten; der letzte Abschnitt läuft bis zum Schluss und schreibt die Filmdauer (dauer.txt) auf
  const von = +(A.von || 0), bis = +(A.bis || 1e9), ende = Math.min(bis, +(fs.existsSync(Z('dauer.txt')) && fs.readFileSync(Z('dauer.txt'), 'utf-8') || 0) || bis), n = ende < 1e9 && !A.bei ? 3 : 1, gr = i => i === n ? bis : Math.round(von + (ende - von) * i / n);
  await Promise.all(Array.from({ length: n }, (_, i) => lauf('node', [L('render.js'), '--dir', dir, ...(A.bei ? ['--at', A.bei] : ['--stills', A.alle || '2000']), ...(A.fps ? ['--fps', A.fps] : []), ...(A.roh ? ['--raw', '1'] : []), ...(A.evt ? ['--evt', A.evt, '--eval', A.eval] : []) /* zum Ausprobieren: Code im Spiel zu einem Zeitpunkt (ms), z. B. ein Ereignis nachspielen */, '--from', String(gr(i)), '--to', String(gr(i + 1))], Z(`bilder-${i}.log`))));
  const log = fs.readFileSync(Z(`bilder-${n - 1}.log`), 'utf-8'), m = /Ende ([\d.]+) s/.exec(log); if (m && bis === 1e9 && !A.bei) fs.writeFileSync(Z('dauer.txt'), String(m[1] * 1000), { encoding: 'utf-8' }); console.log(log.split('\n').filter(l => /^(Ende|Fehler|Nie|Außerhalb)/.test(l)).join('\n'));
}
async function fertig(name, dauer, teile) {
  await lauf('python3', [L('mix.py'), Z(`${name}-${teile - 1}.mp4.json`), Z('marken.json'), String(dauer), Z(name + '.wav')]);
  if (A.ohnemp4) { console.log('Bilder und Ton fertig (liste.txt, ' + name + '.wav), MP4 später mit `fertig`'); return; }   // sehr lange Filme: Rechnen und Kodieren getrennt starten
  const web = Math.floor(95 * 8e3 / dauer - 160) + 'k';   // Web-Fassung: in zwei Durchgängen auf höchstens 95 MB
  const kodiere = (guete, ziel, ton) => lauf('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', Z('liste.txt'), '-i', Z(name + '.wav'), '-c:v', 'libx264', '-preset', 'medium', ...guete, '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709', ...(ton ? ['-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', ton, '-movflags', '+faststart'] : ['-an', '-f', 'null']), ziel]);
  const pass = n => ['-b:v', web, '-pass', String(n), '-passlogfile', Z(name + '-pass')];
  const voll = async () => { if (!A.nurweb) await kodiere(['-crf', String(A.crf || 19)], Z(`pixel-parties-${name}.mp4`), '256k'); }, klein = async () => { await kodiere(pass(1), '-'); await kodiere(pass(2), Z(`pixel-parties-${name}-web.mp4`), '160k'); };
  await Promise.all([voll(), klein()]); console.log('Fertig:', Z(`pixel-parties-${name}.mp4`), Z(`pixel-parties-${name}-web.mp4`));
}
(async () => {
  if (befehl === 'aufnahme') { await mitServer(() => lauf('node', [L('aufnahme.js')])); protokoll(); }
  else if (befehl === 'bilder') { const dir = Z('bilder'); fs.rmSync(dir, { recursive: true, force: true }); await mitServer(() => rechneBilder(dir)); await lauf('python3', [L('bogen.py'), dir, A.spalten || '4']); }
  else if (befehl === 'film') await mitServer(() => rechnen('film', [], +(A.teile || 3)));
  else if (befehl === 'roh') await mitServer(() => rechnen('roh', ['--raw', '1'], +(A.teile || 1)));
  else if (befehl === 'thumbnail') { await mitServer(() => lauf('node', [L('thumbnail.js'), Z('thumbnail.png')])); }
  else if (befehl === 'fertig') await fertig('film', +zeige('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', Z('film.wav')]), fs.readFileSync(Z('liste.txt'), 'utf-8').trim().split('\n').length);
  else if (befehl === 'server') { await server(); console.log(O.BASIS + '/film/buehne.html', 'läuft bis Strg+C'); }
  else { console.log(fs.readFileSync(__filename, 'utf-8').split('\n').slice(3).filter((l, i, a) => a.slice(0, i + 1).every(q => q.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exitCode = 1; }
})().catch(e => { console.error(e.message); process.exit(1); });
