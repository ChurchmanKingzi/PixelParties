'use strict';
// UI-Test: Brett mit Flying-Island-Zonen (Puzzle-Spiel mit `islandZoneCount`).
//   1. Die Sprites der animierten Helden stehen AUF den Heldenzonen (`lageInEbene` rechnet die Mittelung
//      `translateX(--center-offset)` der Seiten mit), und die unverzerrte Perspektivachse liegt auf dem Mittelhelden.
//   2. Al 18.12.2026: „die mittleren Hero-Zonen sollten EXAKT mit den mittleren Handkarten aligned sein" — der Mittelheld steht auf der
//      Fenstermitte (= Mitte der Handreihen), auch mit Inseln; nach links rueckt das Brett nur, wenn sein Inhalt sonst am Kastenrand
//      abgeschnitten wuerde.
//   3. Die Sperre des Bereichs unter dem Tooltip (10.10., `--tt-reserve`) ist aufgehoben: bei eingeklapptem Chat reicht der Brettkasten
//      bis an die Lasche, nichts wird abgeschnitten.
//   4. Die Figuren liegen ueber der Phasenleiste (Phasen, Knoepfe, „Confirm end" — echte Malreihenfolge per `elementsFromPoint`, nicht
//      per z-index-Zahl: die Spalte steht in einem anderen Stapelkontext als `.board-center`); faehrt der Zeiger auf die Leiste,
//      ziehen sich die darueber ragenden ein.
//   NODE_PATH=/tmp/st-tools/node_modules:/opt/node22/lib/node_modules node scripts/skilltest-e2e/ui-board-island.js [/pfad/ordner]
const { chromium } = require('playwright');
const { startServer, BASE, sleep, createAccount, check, finish } = require('./lib');
const fs = require('fs');
const path = require('path');
const toolsDir = (process.env.NODE_PATH || '').split(path.delimiter).find(d => fs.existsSync(path.join(d, 'react', 'umd')));

async function neueSeite(browser, viewport) {
  const acc = await createAccount('UiIsl' + Date.now().toString(36) + Math.floor(Math.random() * 1e4));
  const ctx = await browser.newContext({ viewport });
  await ctx.request.post(BASE + '/api/auth/login', { data: { username: acc.username, password: acc.password } });
  if (toolsDir) {
    await ctx.route(/unpkg\.com\/react@18\/umd\/react\.production\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(toolsDir, 'react/umd/react.production.min.js')) }));
    await ctx.route(/unpkg\.com\/react-dom@18\/umd\/react-dom\.production\.min\.js/, r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(toolsDir, 'react-dom/umd/react-dom.production.min.js')) }));
  }
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(BASE + '/');
  await page.waitForSelector('text=PLAY ONLINE', { timeout: 20000 });
  await page.waitForFunction(() => window.socket && window.CARDS_BY_NAME, null, { timeout: 20000 });
  await page.click('button:has-text("ATTEMPT PUZZLE")');          // die Puzzle-Bibliothek haengt den `game_state`-Hoerer ein
  await sleep(800);
  return { ctx, page };
}

/** Ein Puzzle mit `islMe` / `islOpp` Inselzonen je Held starten und warten, bis das Brett steht. */
async function starteBrett(page, islMe, islOpp) {
  {
    await page.evaluate(([me, opp]) => {
      const C = window.CARDS_BY_NAME;
      const helden = Object.keys(C).filter(n => C[n].cardType === 'Hero' && !/Zhigao|Quetzahuitl/.test(n));
      const kreaturen = Object.keys(C).filter(n => C[n].cardType === 'Creature' && C[n].level === 0 && C[n].subtype === 'Normal').slice(0, 12);
      const seite = (off, isl) => {
        const hs = [0, 1, 2].map(i => { const n = helden[off + i]; return { name: n, hp: C[n].hp || 400, maxHp: C[n].hp || 400, atk: C[n].atk || 0, baseAtk: C[n].atk || 0, statuses: {} }; });
        const sup = [0, 1, 2].map(i => { const z = [[], [], []]; for (let k = 0; k < isl[i]; k++) z.push([]); return z; });
        sup.forEach((z, hi) => { z[0] = [kreaturen[hi]]; if (z.length > 3) z[3] = [kreaturen[3 + hi]]; });
        return { heroes: hs, abilityZones: [[[], [], []], [[], [], []], [[], [], []]], surpriseZones: [[], [], []], supportZones: sup,
          mainDeck: kreaturen.slice(), potionDeck: [], sideDeck: [], discardPile: [], deletedPile: [], gold: 10, islandZoneCount: isl.slice(), permanents: [] };
      };
      window.socket.emit('start_puzzle', { players: [seite(0, me), seite(3, opp)], areaZones: [[], []], doomCounters: [0, 0],
        hand: kreaturen.slice(0, 5), oppHand: kreaturen.slice(5, 9), playerDebuffs: [[], []] });
    }, [islMe, islOpp]);
    await page.waitForSelector('.board-center', { timeout: 30000 });
    await sleep(3000);
  }
}

/** Ein Puzzle mit `islMe` / `islOpp` Inselzonen je Held starten und das Brett vermessen. */
async function vermiss(browser, viewport, islMe, islOpp) {
  const { ctx, page } = await neueSeite(browser, viewport);
  try {
    await starteBrett(page, islMe, islOpp);
    const r = await page.evaluate(() => {
      const rd = (e) => { const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; };
      const zonen = [...document.querySelectorAll('[data-hero-zone]')].map(rd);
      const sprites = [...document.querySelectorAll('.hero-idle-platz')].map(rd);
      const abst = zonen.map(z => Math.min(...sprites.map(p => Math.hypot(p.x - z.x, p.y - z.y))));
      const bc = document.querySelector('.board-center');
      const clip = document.querySelector('.board-plane-clip');
      const mid = document.querySelector('[data-hero-zone][data-hero-owner="me"][data-hero-idx="1"]');
      const ax = parseFloat(bc.style.getPropertyValue('--board-anchor-x'));
      const zr = Math.max(...[...document.querySelectorAll('.board-plane .board-zone')].map(z => z.getBoundingClientRect().right));
      const br = bc.getBoundingClientRect();
      return {
        sprites: sprites.length, heroes: zonen.length, maxAbstand: Math.max(...abst),
        achse: clip.getBoundingClientRect().left + ax, heldMitte: rd(mid).x,
        ttW: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tt-col-w')) || 0,
        vw: window.innerWidth, rechts: zr, scroll: bc.classList.contains('can-scroll'),
        kastenRechts: br.right, kastenLinks: br.left,
        zonenLinks: Math.min(...[...document.querySelectorAll('.board-plane .board-zone')].map(z => z.getBoundingClientRect().left)),
      };
    });
    return r;
  } finally { await ctx.close(); }
}

(async () => {
  const outDir = process.argv[2] || '/tmp';
  const srv = await startServer();
  const browser = await chromium.launch({ headless: true });
  try {
    const vp = { width: 1652, height: 636 };

    console.log('Ohne Inseln');
    const a = await vermiss(browser, vp, [0, 0, 0], [0, 0, 0]);
    check('alle sechs Helden haben ihre Figur (Sprites geladen)', a.sprites >= 6 && a.heroes === 6, [a.sprites, a.heroes]);
    check('Figuren stehen auf den Heldenzonen (≤ 3 px)', a.maxAbstand <= 3, a.maxAbstand);
    check('Brett mittig: Mittelheld in der Fenstermitte (±2 px)', Math.abs(a.heldMitte - a.vw / 2) <= 2, [a.heldMitte, a.vw / 2]);
    check('Perspektivachse liegt auf dem Mittelhelden (±2 px)', Math.abs(a.achse - a.heldMitte) <= 2, [a.achse, a.heldMitte]);

    console.log('Mit Inseln (eigene Seite 0/1/2, Gegner 0/1/1)');
    const b = await vermiss(browser, vp, [0, 1, 2], [0, 1, 1]);
    check('Figuren stehen auch bei verschobenem Brett auf den Heldenzonen (≤ 3 px)', b.maxAbstand <= 3, b.maxAbstand);
    check('Perspektivachse liegt auf dem Mittelhelden (±2 px)', Math.abs(b.achse - b.heldMitte) <= 2, [b.achse, b.heldMitte]);
    check('kein Scroll-Modus bei zwei Inseln', b.scroll === false);
    check('Mittelheld exakt auf der Fenstermitte (= Mitte der Handreihen, ±2 px), auch mit Inseln', Math.abs(b.heldMitte - b.vw / 2) <= 2, [b.heldMitte, b.vw / 2]);
    check('…und der Inhalt liegt ganz im Brettkasten', b.rechts <= b.kastenRechts + 1 && b.zonenLinks >= b.kastenLinks - 1, b);

    console.log('Kein gesperrter Tooltip-Bereich mehr (1652 breit, Chat eingeklappt)');
    check('der Brettkasten reicht unter die Tooltip-Spalte bis an die Lasche', a.kastenRechts > a.vw - a.ttW + 100, [a.kastenRechts, a.vw - a.ttW]);
    check('…ohne Inseln liegt alles darin (kein Scrollmodus)', a.scroll === false && a.rechts <= a.kastenRechts, [a.scroll, a.rechts, a.kastenRechts]);

    console.log('Schmales Fenster (1280): ein gewöhnliches Brett steht mittig; mit Inseln rückt es nur so weit nach links, dass nichts abgeschnitten wird');
    const n1 = await vermiss(browser, { width: 1280, height: 720 }, [0, 0, 0], [0, 0, 0]);
    check('Mittelheld exakt auf der Fenstermitte (±2 px)', Math.abs(n1.heldMitte - n1.vw / 2) <= 2, [n1.heldMitte, n1.vw / 2]);
    check('ein Brett ohne Inseln passt in den schmaleren Kasten: kein Scrollmodus, nichts abgeschnitten', n1.scroll === false && n1.rechts <= n1.kastenRechts + 1 && n1.zonenLinks >= n1.kastenLinks - 1, n1);
    check('Figuren auf den Zonen (≤ 3 px)', n1.maxAbstand <= 3, n1.maxAbstand);
    const n2 = await vermiss(browser, { width: 1280, height: 720 }, [0, 1, 2], [0, 1, 1]);
    check('mit Inseln wird nichts abgeschnitten (Scrollmodus oder Inhalt ganz im Kasten)', n2.scroll === true || (n2.rechts <= n2.kastenRechts + 1 && n2.zonenLinks >= n2.kastenLinks - 1), n2);
    check('…der Mittelheld rückt dafür höchstens nach links, nie nach rechts', n2.scroll === true || n2.heldMitte <= n2.vw / 2 + 2, [n2.heldMitte, n2.vw / 2]);
    check('…die Figuren stehen auch im Scrollmodus auf den Zonen (≤ 3 px)', n2.maxAbstand <= 3, n2.maxAbstand);

    console.log('Eine einzelne Insel am rechten Helden (passt noch fast)');
    const c = await vermiss(browser, vp, [0, 0, 1], [0, 0, 0]);
    check('Figuren auf den Zonen (≤ 3 px)', c.maxAbstand <= 3, c.maxAbstand);
    check('Mittelheld exakt auf der Fenstermitte (±2 px)', Math.abs(c.heldMitte - c.vw / 2) <= 2, [c.heldMitte, c.vw / 2]);
    check('Perspektivachse auf dem Mittelhelden (±2 px)', Math.abs(c.achse - c.heldMitte) <= 2, [c.achse, c.heldMitte]);

    console.log('Phasenleiste: Figuren liegen darüber, Hover auf der Leiste fährt sie ein');
    const { ctx, page } = await neueSeite(browser, { width: 1280, height: 720 });
    try {
      await starteBrett(page, [0, 0, 0], [0, 0, 0]);
      const lage = () => page.evaluate(() => {
        const bar = document.querySelector('.phase-column'); const b = bar.getBoundingClientRect();
        const z = (e) => Math.round(parseFloat(getComputedStyle(e).zIndex) || 0);
        const sprites = [...document.querySelectorAll('.hero-idle-platz')].map(p => {
          const s = p.querySelector('.hero-idle-steher').getBoundingClientRect();
          return { ueber: s.right > b.left && s.left < b.right && s.bottom > b.top && s.top < b.bottom, weg: p.classList.contains('hero-idle-weg') };
        });
        return { barZ: z(bar), spriteZ: z(document.querySelector('.hero-sprite-ebene')), ragen: sprites.filter(x => x.ueber).length,
          eingefahrenUeber: sprites.filter(x => x.ueber && x.weg).length, eingefahrenAndere: sprites.filter(x => !x.ueber && x.weg).length };
      });
      const v = await lage();
      check('mindestens eine Figur ragt über die Leiste (Testaufbau)', v.ragen >= 1, v);
      // ★ 10.10. (Als Befund: „nicht ALLE Elemente der Phasenleiste und der Knöpfe darunter liegen unter den Figuren"): `z-index`-Zahlen
      // aus verschiedenen Stapelkontexten sagen nichts. Geprueft wird die echte Malreihenfolge: die Figuren werden fuer den Test
      // trefferfaehig gemacht, `elementsFromPoint` liefert die Stapel von oben nach unten.
      const reihenfolge = await page.evaluate(() => {
        const st = document.createElement('style');
        st.textContent = '.hero-sprite-ebene, .hero-sprite-ebene * { pointer-events: auto !important; }';
        document.head.appendChild(st);
        try {
          const boxen = [...document.querySelectorAll('.hero-idle-steher')].map(e => e.getBoundingClientRect());
          const arten = [['Phase', '.board-phase-item'], ['Knopf', '.phase-buttons-row button'], ['Kaestchen', '.phase-end-check']];
          const aus = [];
          for (const [art, sel] of arten) {
            for (const t of document.querySelectorAll('.phase-column ' + sel)) {
              const r = t.getBoundingClientRect();
              for (const s of boxen) {
                const l = Math.max(r.left, s.left), rr = Math.min(r.right, s.right), o = Math.max(r.top, s.top), u = Math.min(r.bottom, s.bottom);
                if (rr - l < 4 || u - o < 4) continue;
                const stapel = document.elementsFromPoint((l + rr) / 2, (o + u) / 2);
                const iS = stapel.findIndex(e => e.closest('.hero-sprite-ebene'));
                const iP = stapel.findIndex(e => e.closest('.phase-column'));
                aus.push({ art, text: (t.textContent || '').trim().slice(0, 14), iS, iP, ok: iS >= 0 && iP >= 0 && iS < iP });
              }
            }
          }
          return aus;
        } finally { st.remove(); }
      });
      const arten = (a) => reihenfolge.filter(x => x.art === a);
      // Seit das Brett mittig steht (18.12.2026), ragt bei 1280 px keine Figur mehr über die Knöpfe — dort zählt nur: wo eine überdeckt, liegt sie davor.
      check('Malreihenfolge: wo eine Figur ein Element „Phase" der Phasenleiste überdeckt, liegt sie DAVOR', arten('Phase').length >= 1 && arten('Phase').every(x => x.ok), arten('Phase'));
      check('Malreihenfolge: wo eine Figur einen „Knopf" der Phasenleiste überdeckt, liegt sie DAVOR', arten('Knopf').every(x => x.ok), arten('Knopf'));
      check('Malreihenfolge: auch das Kästchen „Confirm end" (falls überdeckt) liegt darunter', arten('Kaestchen').every(x => x.ok), arten('Kaestchen'));
      check('ohne Hover bleiben sie ausgefahren', v.eingefahrenUeber === 0, v);
      const ziel = await page.evaluate(() => { const r = document.querySelector('.phase-column').getBoundingClientRect(); return [r.left + 30, r.top + r.height / 2]; });
      await page.mouse.move(ziel[0], ziel[1]); await sleep(900);
      const h = await lage();
      check('Hover auf der Leiste: ALLE darüber ragenden Figuren fahren ein', h.eingefahrenUeber === h.ragen && h.ragen >= 1, h);
      check('…andere Figuren bleiben stehen', h.eingefahrenAndere === 0, h);
      await page.mouse.move(900, 90); await sleep(900);
      const w = await lage();
      check('Zeiger weg: sie fahren wieder aus', w.eingefahrenUeber === 0, w);
    } finally { await ctx.close(); }
  } finally {
    await browser.close(); srv.child.kill();
  }
  process.exit(finish() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
