'use strict';
// Startet Browser + Bühne und bringt das Spiel bis zum VS-CPU-Bildschirm (noch in Echtzeit)
const { open } = require('./cdp'); const fs = require('fs'), path = require('path'), O = require('./ort'), P = require(path.join(O.PARTIE_DIR, 'partie.js')), BASE = O.BASIS;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function boot() {
  const B = await open(); const { S, ev } = B;
  await S('Network.enable');
  const r = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: P.spieler, identifier: P.spieler, password: 'film1234' }) });
  for (const c of r.headers.getSetCookie()) { const [kv] = c.split(';'); const i = kv.indexOf('='); await S('Network.setCookie', { name: kv.slice(0, i), value: kv.slice(i + 1), url: BASE }); }
  await S('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(path.join(__dirname, 'uhr.js'), 'utf-8') });
  let tick = Number(process.hrtime.bigint() / 1000n) / 1000; let pumping = true, last = tick;
  B.frame = async (opts = {}) => { return S('HeadlessExperimental.beginFrame', { ...opts }); };
  const pump = (async () => { while (pumping) { last = Number(process.hrtime.bigint() / 1000n) / 1000; await S('HeadlessExperimental.beginFrame', { frameTimeTicks: last, interval: 16 }).catch(e => console.log('bf', e.message.slice(0, 200))); await sleep(12); } })();
  await S('Page.navigate', { url: BASE + '/film/buehne.html?' + (process.env.FILM_HOCH ? 'hoch=1&' : '') + (process.env.FILM_SZENE ? 'szene=' + process.env.FILM_SZENE : '') }); await sleep(800);
  await ev(`document.getElementById('game').src='/'`);
  const G = `document.getElementById('game').contentWindow`;
  const until = async (x, ms = 40000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(x)) return; } catch {} await sleep(150); } throw new Error('Timeout ' + x); };
  await until(`!!(${G}.socket && ${G}.socket.connected)`); await until(`!!${G}.document.querySelector('[data-menu="singleplayer"]')`); await sleep(1500);
  await ev(`${G}.document.querySelector('[data-menu="singleplayer"]').click()`); await until(`!!${G}.document.querySelector('[data-sp="cpu"]')`);   // Singleplayer › VS CPU
  await ev(`${G}.document.querySelector('[data-sp="cpu"]').click()`); await sleep(1500);
  await ev(`${G}.__ppBfForce=${JSON.stringify(P.feld || 'kristall')}`);
  // Die Filmuhr muss der echten Uhr immer VORAUS sein: Liest Skript zwischen zwei Bildern eine CSS-Animation aus, schiebt Chrome die Zeitleiste sonst auf die echte Uhr nach. Weil ein Filmbild viel länger rechnet als es dauert, liefen
  // die Dauer-Animationen (Area-Hintergründe) dann um ein Vielfaches zu schnell (Spielgestalter 28.12.2026). Zwölf Stunden reichen für jeden Lauf.
  B.stopPump = async () => { pumping = false; await pump; B.ticks = last + 12 * 3600e3; };
  B.G = G; return B;
}
module.exports = { boot, sleep, BASE };
