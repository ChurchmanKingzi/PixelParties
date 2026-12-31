'use strict';
// Spielt die Partie im echten Client gegen den Film-Server und schreibt alle Server-Ereignisse mit Zeitstempel nach ereignisse.json.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), O = require('./ort'), P = require(path.join(O.PARTIE_DIR, 'partie.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await ctx.request.post(O.BASIS + '/api/auth/login', { data: { username: P.spieler, identifier: P.spieler, password: 'film1234' } });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('[Seitenfehler]', e.message));
  await page.goto(O.BASIS + '/'); await page.waitForFunction(() => window.socket && window.socket.connected, null, { timeout: 30000 }); await sleep(2000); await page.click('.menu-nav-btn:has-text("SINGLEPLAYER")'); await page.click('[data-sp="cpu"]'); await sleep(1200);
  await page.evaluate(([gegner, puzzle]) => { window.__rec = []; const t0 = performance.now(); socket.onAny((ev, ...args) => { __rec.push({ t: performance.now() - t0, ev, args: JSON.parse(JSON.stringify(args)) }); }); if (puzzle) { window.__alsPartie = 1; socket.emit('start_puzzle_attempt', { puzzleId: puzzle, difficulty: puzzle.split('/')[0] }); } else socket.emit('start_cpu_battle', { playerDeckId: 'film-deck', cpuDeckId: gegner }); }, [P.gegnerDeck, P.puzzle || null]);
  await page.mouse.move(5, 1075); await page.waitForFunction(() => __rec.some(r => r.ev === 'game_state'), null, { timeout: 20000 }); await sleep(3000);
  if (!P.puzzle) await page.evaluate(() => { const gs = [...__rec].reverse().find(r => r.ev === 'game_state').args[0]; socket.emit('mulligan_decision', { roomId: gs.roomId, accept: false }); });
  await page.waitForFunction(() => __rec.some(r => r.ev === 'film_beat' && r.args[0].id === 'fin'), null, { timeout: 600000, polling: 500 });
  const rec = await page.evaluate(() => __rec); if (P.puzzle) for (const e of rec) if (e.ev === 'game_state') { const g = e.args[0]; g.isCpuBattle = true; g.isPuzzle = false; g.result = null; } /* der VS-CPU-Bildschirm zeigt das Brett */ fs.writeFileSync(path.join(O.ARBEIT, 'ereignisse.json'), JSON.stringify(rec), { encoding: 'utf-8' });
  console.log('Ereignisse', rec.length, 'Dauer', (rec[rec.length - 1].t / 1000).toFixed(1)); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
