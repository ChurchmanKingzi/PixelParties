// Kleine Minimap unten rechts (Spielgestalter-Wunsch 14.12.2026): auf jeder Karte, solange man frei herumläuft und kein Fenster,
// Gespräch oder Lesekasten offen ist, zeigt eine kleine Übersicht die aktuelle Karte (in Gebäuden: die Straße davor) samt einem
// Streifen der Nachbarkarten. Die Leute der Karte stehen als winzige Gesichter dort, wo sie sind (wer in einem Gebäude ist, an dessen Tür,
// abgedunkelt); Rowan ist die blinkende Marke. Ein Klick öffnet die große Inselkarte (Taste M), die Kopfzeile klappt sie ein.
// Pixel-UI: Canvas, ganzzahlige Zellen (2 × 2 Punkte je Kartenkachel), Bayer-Raster statt Alpha, harte Ringe, Farben der Palette
// (die Geländefarben sind die der Engine, auf die 256-Farben-Palette eingerastet). Läuft nach _tail.html (S, CMAP, view, busy, $, openMap).
// Zeichnet nur, wenn sichtbar und etwas sich geändert hat (Takt 30 Hz, Gesichter ≈ 8 Hz).
(function () {
  'use strict';
  if (window.PPMiniMap || typeof STORY === 'undefined') return;
  const T = 16, SC = 2;
  const COMPACT = () => window.matchMedia && window.matchMedia('(max-height: 600px)').matches;   // niedriger Bildschirm (Handy quer): ohne Nachbarkarten
  const MARG = 10;                                            // Streifen der Nachbarkarten in Kacheln
  const KEY = 'academy_minimap';
  // Geländeklassen der Engine (engine.js, Minimap) auf Palettenfarben gerastet
  const TERR = ['#2b457e', '#1788bd', '#e0c085', '#7f7f7f', '#59606e', '#686868', '#b29466', '#5b9438', '#3b9159', '#929292', '#e2d8cb', '#886c44', '#80bf59', '#3b9159', '#c5b7a0', '#08060c'];
  const RGB = TERR.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const INK = '#12101f', LIGHT = '#fff8e8', GOLD = '#fbc86a', RED = '#ff8566';

  const css = document.createElement('style');
  css.textContent = [
    '#mm{position:absolute;right:10px;bottom:10px;z-index:20;background:var(--panel);box-shadow:0 0 0 2px var(--edge),0 0 0 4px #000;user-select:none;-webkit-user-select:none;font-family:var(--title)}',
    '#mm[hidden]{display:none}',
    '#mm .mm-h{display:flex;align-items:center;gap:6px;height:18px;padding:0 0 0 6px;background:var(--panel2);color:var(--gold);font-size:11px;letter-spacing:.04em;white-space:nowrap}',
    '#mm .mm-n{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}',
    '#mm .mm-x{flex:0 0 auto;width:18px;height:18px;padding:0;margin:0;border:0;box-shadow:none;background:none;color:var(--dim);font:inherit;font-size:12px;line-height:18px;text-align:center;cursor:pointer}',
    '#mm .mm-x:hover,#mm .mm-x:focus-visible{color:var(--gold);outline:none}',
    '#mm .mm-c{display:block;image-rendering:pixelated;cursor:pointer;background:#0c2130}',
    '#mm.mm-off .mm-c,#mm.mm-off .mm-tip{display:none}',
    '#mm .mm-tip{position:absolute;left:0;bottom:100%;margin-bottom:6px;max-width:260px;padding:1px 6px;background:var(--bg);color:var(--text);font-family:var(--body);font-size:16px;line-height:18px;white-space:nowrap;box-shadow:0 0 0 2px var(--edge);pointer-events:none}',
    '#mm .mm-tip[hidden]{display:none}',
    '@media (max-height:600px){#mm{right:6px;bottom:6px}}',
  ].join('\n');
  document.head.append(css);

  const root = document.createElement('div'); root.id = 'mm'; root.hidden = true;
  root.innerHTML = '<div class="mm-h"><span class="mm-n"></span><button class="mm-x" title="Hide the minimap">–</button></div><canvas class="mm-c" title="Open the map (M)"></canvas><div class="mm-tip" hidden></div>';
  const host = document.getElementById('stage') || document.body; host.append(root);
  const cv = root.querySelector('.mm-c'), nameEl = root.querySelector('.mm-n'), xbtn = root.querySelector('.mm-x'), tip = root.querySelector('.mm-tip');
  const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  let off = false; try { off = localStorage.getItem(KEY) === '0'; } catch (e) {}
  const setOff = (v) => { off = v; root.classList.toggle('mm-off', off); xbtn.textContent = off ? '+' : '–'; xbtn.title = off ? 'Show the minimap' : 'Hide the minimap'; try { localStorage.setItem(KEY, off ? '0' : '1'); } catch (e) {} lastKey = ''; };
  xbtn.onclick = (e) => { e.stopPropagation(); setOff(!off); try { sfx('ui_click', .3); } catch (er) {} };
  cv.onclick = () => { try { if (typeof openMap === 'function') openMap(); } catch (e) {} };

  // ── Gelände je Karte (1 Punkt je Kachel), Nachbarn nach dem Raster der Karten ──
  const terrCache = new Map();
  const terrOf = (id) => {
    let c = terrCache.get(id); if (c) return c;
    const a = CMAP.area(id); c = document.createElement('canvas'); c.width = a.w; c.height = a.h;
    const g = c.getContext('2d'), im = g.createImageData(a.w, a.h), d = im.data;
    for (let i = 0; i < a.w * a.h; i++) { const q = RGB[a.terr[i]] || RGB[15]; d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); terrCache.set(id, c); return c;
  };
  let byGrid = null;
  const gridIndex = () => { if (byGrid) return byGrid; byGrid = new Map(); for (const [id, m] of Object.entries(CMAP.D.maps)) if (!m.inside && m.grid) { const k = m.grid[0] + ',' + m.grid[1]; if (!byGrid.has(k)) byGrid.set(k, id); } return byGrid; };
  // Gebäude-/Raumkarte → die Außenkarte davor und die Tür darauf: { map, x, y (Kacheln), inside }
  const outer = (mapId, x, y) => {
    const D = CMAP.D.maps; let m = mapId, d = D[m], n = 0, inside = false;
    while (d && d.inside && d.out && n++ < 4) { x = d.out[1]; y = d.out[2]; m = d.out[0]; d = D[m]; inside = true; }
    return { map: m, x, y, inside };
  };

  let base = null, baseId = '', baseM = -1, geo = null;
  const dith = (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 2; const g = c.getContext('2d'); g.fillStyle = INK; g.fillRect(0, 0, 1, 1); g.fillRect(1, 1, 1, 1); return c; })();
  const dith1 = (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 2; c.getContext('2d').fillStyle = INK; c.getContext('2d').fillRect(0, 0, 1, 1); return c; })();
  function buildBase(oid, m) {
    const A = CMAP.area(oid), W = A.w, H = A.h, D = CMAP.D.maps;
    base = document.createElement('canvas'); base.width = (W + 2 * m) * SC; base.height = (H + 2 * m) * SC;
    const g = base.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = TERR[0]; g.fillRect(0, 0, base.width, base.height);
    const idx = gridIndex();
    if (m) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nid = idx.get((A.grid[0] + dx) + ',' + (A.grid[1] + dy)); if (!nid) continue;
      const N = D[nid], Wn = N.w, Hn = N.h, sx = dx < 0 ? Wn - m : 0, sw = dx ? m : Wn, sy = dy < 0 ? Hn - m : 0, sh = dy ? m : Hn;
      const px = dx < 0 ? 0 : dx > 0 ? m + W : m, py = dy < 0 ? 0 : dy > 0 ? m + H : m;
      g.drawImage(terrOf(nid), sx, sy, sw, sh, px * SC, py * SC, sw * SC, sh * SC);
    }
    if (m) { g.fillStyle = g.createPattern(dith, 'repeat'); g.fillRect(0, 0, base.width, base.height); }   // Nachbarn im Bayer-Raster abgedunkelt
    g.drawImage(terrOf(oid), 0, 0, W, H, m * SC, m * SC, W * SC, H * SC);
    if (m) { g.fillStyle = INK; const x = m * SC, y = m * SC, w = W * SC, h = H * SC; g.fillRect(x - 2, y - 2, w + 4, 2); g.fillRect(x - 2, y + h, w + 4, 2); g.fillRect(x - 2, y, 2, h); g.fillRect(x + w, y, 2, h); }
    cv.width = base.width; cv.height = base.height; ctx.imageSmoothingEnabled = false; root.style.width = base.width + 'px';   // die Breite gibt die Karte vor, der Name kürzt sich
    geo = { oid, m, W, H, grid: A.grid, A };
    baseId = oid; baseM = m;
  }

  // ── Gesichter: Kopf aus dem Kartensprite der Figur (Charset: erste Ansicht), 12 × 10 Punkte mit Umriss ──
  const faceCache = new WeakMap();
  const FW = 12, FH = 13;
  function faceOf(sp, dim) {
    if (!sp) return null;
    let e = faceCache.get(sp); if (!e) { e = {}; faceCache.set(sp, e); }
    if (e.f) return dim ? e.d : e.f;
    const fw = sp.ppDirs ? sp.ppFW : sp.width, h = sp.height; if (!fw || !h) return null;
    let id; try { id = sp.getContext('2d').getImageData(0, 0, fw, h); } catch (er) { return null; }
    const a = id.data, op = (x, y) => a[(y * fw + x) * 4 + 3] > 0;
    let y0 = 0; while (y0 < h && ![...Array(fw).keys()].some((x) => op(x, y0))) y0++;
    if (y0 >= h) return null;
    // Mitte über dem Kopf: Schwerpunkt der Bildpunkte in den Kopfzeilen (Arme, Hüte und Requisiten verschieben ihn kaum)
    let sx0 = 0, n0 = 0; for (let y = y0 + 2; y < Math.min(h, y0 + 9); y++) for (let x = 0; x < fw; x++) if (op(x, y)) { sx0 += x; n0++; }
    let cx = n0 ? Math.round(sx0 / n0) : fw >> 1;
    let x0 = fw, x1 = -1; for (let y = y0 + 2; y < Math.min(h, y0 + 9); y++) for (let x = Math.max(0, cx - 7); x <= Math.min(fw - 1, cx + 7); x++) if (op(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    if (x1 >= 0) cx = (x0 + x1 + 1) >> 1;
    const sx = cx - (FW >> 1);
    const f = document.createElement('canvas'); f.width = FW + 2; f.height = FH + 2; const g = f.getContext('2d'); g.imageSmoothingEnabled = false;
    const s = document.createElement('canvas'); s.width = FW; s.height = FH; const sg = s.getContext('2d'); sg.drawImage(sp, sx, y0, FW, FH, 0, 0, FW, FH);
    const sil = document.createElement('canvas'); sil.width = FW; sil.height = FH; const ig = sil.getContext('2d'); ig.drawImage(s, 0, 0); ig.globalCompositeOperation = 'source-in'; ig.fillStyle = INK; ig.fillRect(0, 0, FW, FH);
    for (const [ox, oy] of [[0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [2, 0], [0, 2], [2, 2]]) g.drawImage(sil, ox, oy);
    g.drawImage(s, 1, 1);
    const d = document.createElement('canvas'); d.width = f.width; d.height = f.height; const dg = d.getContext('2d'); dg.drawImage(f, 0, 0);
    dg.globalCompositeOperation = 'source-atop'; dg.fillStyle = dg.createPattern(dith1, 'repeat'); dg.fillRect(0, 0, d.width, d.height);   // drinnen: leichtes Bayer-Raster (jeder vierte Punkt dunkel) darüber
    e.f = f; e.d = d; return dim ? d : f;
  }

  // Rowans Marke (7 × 9, blinkt): Raute mit Umriss
  const ROW = ['...k...', '..kyk..', '.kyyyk.', 'kyywyyk', '.kyyyk.', '..kyk..', '...k...'];
  const ROWC = { k: INK, y: GOLD, w: LIGHT }, ROWB = { k: INK, y: RED, w: LIGHT };
  const drawRowan = (g, cx, cy, blink) => { const pal = blink ? ROWB : ROWC; ROW.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(cx - 3 + i, cy - 3 + j, 1, 1); } })); };

  // ── Leute auf der Karte (sichtbarer Ausschnitt) ──
  let items = [], lastKey = '', tickAt = 0, lastShown = false;
  function collect() {
    const out = [], G = geo, m = G.m, D = CMAP.D.maps, idx = gridIndex(), W = G.W, H = G.H, Wt = W + 2 * m, Ht = H + 2 * m;
    const place = (mapId, x, y) => {
      const o = outer(mapId, x, y), Dm = D[o.map]; if (!Dm) return null;
      let dx = 0, dy = 0;
      if (o.map !== G.oid) { if (!m || Dm.inside || !Dm.grid) return null; dx = Dm.grid[0] - G.grid[0]; dy = Dm.grid[1] - G.grid[1]; if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (!dx && !dy) || idx.get(Dm.grid[0] + ',' + Dm.grid[1]) !== o.map) return null; }
      const X = m + (dx < 0 ? o.x - Dm.w : dx > 0 ? W + o.x : o.x), Y = m + (dy < 0 ? o.y - Dm.h : dy > 0 ? H + o.y : o.y);
      if (X < 0 || Y < 0 || X >= Wt || Y >= Ht) return null;
      return { X, Y, inside: o.inside };
    };
    for (const p of CMAP.people || []) {
      const q = place(p.map, p.x / T, p.y / T); if (!q) continue;
      out.push({ p, x: Math.round(q.X * SC), y: Math.round(q.Y * SC), inside: q.inside });
    }
    // Leute in einem Gebäude stehen an dessen Tür: nebeneinander statt übereinander
    const slot = new Map();
    for (const it of out) if (it.inside) { const k = it.x + ',' + it.y, n = slot.get(k) || 0; slot.set(k, n + 1); it.x += (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (FW + 2); it.y -= 7; it.skip = n > 2; }
    for (let i = out.length - 1; i >= 0; i--) if (out[i].skip) out.splice(i, 1);
    out.sort((a, b) => a.y - b.y);
    // Rowan
    const A = CMAP.A, pp = place(A.id, CMAP.P.x / T, CMAP.P.y / T);
    return { people: out, you: pp ? { x: Math.round(pp.X * SC), y: Math.round(pp.Y * SC) } : null };
  }
  const nameOf = (p) => { try { const n = typeof shownName === 'function' && p.who ? shownName(p.who) : null; return n && n !== p.who ? n : p.name; } catch (e) { return p.name; } };
  function paint(now) {
    const sets = collect(), blink = ((now / 450) | 0) & 1;
    const key = sets.people.map((i) => i.p.id + '@' + i.x + ',' + i.y + (i.p.sprite && i.p.sprite.width)).join('|') + '#' + (sets.you ? sets.you.x + ',' + sets.you.y : '') + '#' + blink + '#' + base.width;
    if (key === lastKey) return; lastKey = key;
    ctx.drawImage(base, 0, 0); items = [];
    for (const it of sets.people) {
      const f = faceOf(it.p.sprite, it.inside); if (!f) continue;
      const x = it.x - (f.width >> 1), y = it.y - (f.height >> 1);
      ctx.drawImage(f, x, y); items.push({ x, y, w: f.width, h: f.height, p: it.p });
    }
    if (sets.you) drawRowan(ctx, sets.you.x, sets.you.y, blink);
  }

  // ── Anzeige: nur auf der Karte, wenn nichts offen ist ──
  const sayOpen = () => { try { const e = CMAP.root.querySelector('.cm-say'); return !!(e && !e.hidden); } catch (er) { return false; } };
  const active = () => { try { const ov = document.getElementById('overlay'); return !!(S && CMAP && CMAP.A && view === 'map' && !busy && ov && ov.hidden && !CMAP.cutActive && !CMAP.panning && !sayOpen()); } catch (e) { return false; } };
  let lastName = '';
  function tick(now) {
    requestAnimationFrame(tick);
    if (now - tickAt < 33) return; tickAt = now;
    const on = active();
    if (!on) { if (lastShown) { root.hidden = true; tip.hidden = true; lastShown = false; } return; }
    if (!lastShown) { root.hidden = false; root.classList.toggle('mm-off', off); lastShown = true; lastKey = ''; }
    const A = CMAP.A, o = outer(A.id, CMAP.P.x / T, CMAP.P.y / T), m = COMPACT() ? 0 : MARG;
    const nm = (A.name || '') + '';
    if (nm !== lastName) { lastName = nm; nameEl.textContent = nm; }
    if (off) return;
    if (!base || baseId !== o.map || baseM !== m) { try { buildBase(o.map, m); } catch (e) { return; } lastKey = ''; }
    paint(now);
  }
  requestAnimationFrame(tick);

  // Name beim Zeigen auf ein Gesicht
  cv.addEventListener('pointermove', (e) => {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * (cv.width / r.width), y = (e.clientY - r.top) * (cv.height / r.height);
    let hit = null; for (let i = items.length - 1; i >= 0; i--) { const t = items[i]; if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) { hit = t; break; } }
    if (!hit) { tip.hidden = true; return; }
    tip.textContent = nameOf(hit.p); tip.hidden = false; tip.style.left = Math.max(0, Math.min(root.clientWidth - tip.offsetWidth, hit.x + hit.w / 2 - tip.offsetWidth / 2)) + 'px';
  });
  cv.addEventListener('pointerleave', () => { tip.hidden = true; });
  window.PPMiniMap = { _face: faceOf, _items: () => items, root, hide: () => setOff(true), show: () => setOff(false), toggle: () => setOff(!off) };
})();
