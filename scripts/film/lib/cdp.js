'use strict';
// Schlanker CDP-Treiber für chrome-headless-shell mit BeginFrameControl (deterministische Bilder)
const { spawn } = require('child_process'); const WebSocket = require('ws'); const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), os = require('os');
// chrome-headless-shell liegt neben dem Playwright-Chromium (…/chromium_headless_shell-<nr>/…); FILM_BROWSER setzt den Pfad von Hand
function shell() { if (process.env.FILM_BROWSER) return process.env.FILM_BROWSER; let ablage = chromium.executablePath(); while (path.dirname(ablage) !== ablage && !fs.existsSync(ablage) || !fs.statSync(ablage).isDirectory() || !fs.readdirSync(ablage).some(d => d.startsWith('chromium_headless_shell-'))) { if (path.dirname(ablage) === ablage) throw new Error('chrome-headless-shell nicht gefunden (FILM_BROWSER setzen)'); ablage = path.dirname(ablage); }
  for (const d of fs.readdirSync(ablage).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()) for (const u of fs.readdirSync(path.join(ablage, d))) { const o = path.join(ablage, d, u); if (!fs.statSync(o).isDirectory()) continue; const n = fs.readdirSync(o).find(x => /^(chrome-)?headless[-_]shell(\.exe)?$/.test(x)); if (n) return path.join(o, n); } throw new Error('chrome-headless-shell nicht gefunden (FILM_BROWSER setzen)'); }
async function open({ width = process.env.FILM_HOCH ? 1080 : 1920, height = process.env.FILM_HOCH ? 1920 : 1080 } = {}) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-film-'));
  const child = spawn(shell(), ['--headless', '--no-sandbox', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-threaded-animation', '--disable-threaded-scrolling', '--disable-checker-imaging', '--disable-image-animation-resync', '--disable-new-content-rendering-timeout', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--force-device-scale-factor=1', '--disable-gpu', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((res, rej) => { let b = ''; child.stderr.on('data', d => { b += d; const m = b.match(/DevTools listening on (ws:\S+)/); if (m) res(m[1]); }); child.on('exit', () => rej(new Error('Browser beendet ' + b.slice(-500)))); setTimeout(() => rej(new Error('kein DevTools ' + b.slice(-500))), 20000); });
  const ws = new WebSocket(url, { perMessageDeflate: false, maxPayload: 1 << 30 }); await new Promise(r => ws.on('open', r));
  let id = 0; const pend = new Map(), subs = [];
  ws.on('message', (m) => { const d = JSON.parse(m); if (d.id) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(p.m + ': ' + JSON.stringify(d.error))) : p.res(d.result); } else subs.forEach(f => f(d)); });
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej, m: method }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', width, height, enableBeginFrameControl: true });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => send(m, p, sessionId);
  await S('Page.enable'); await S('Runtime.enable');
  const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails).slice(0, 1500)); return r.result.value; };
  return { S, ev, on: f => subs.push(f), close: () => { try { child.kill('SIGKILL'); } catch {} try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} } };
}
module.exports = { open };
