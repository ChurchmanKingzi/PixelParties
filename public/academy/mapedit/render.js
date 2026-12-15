// Karten-Editor: Zeichnen der Karte (Gelände wie engine.js drawGround, Objekte wie picture()), Überlagerungen, Treffertests.
(function () {
  'use strict';
  const E = window.PPME, T = E.T, $ = E.$;
  let gl = null, glKey = '';              // Bodenebene (Gelände + Kacheln) der ganzen Karte
  const alphaCache = new Map();

  // ───────── Bodenebene ─────────
  /** Bodenebene (Gelände + Kacheln) einer Karte M (entschlüsselt: terr, deco als Typed Arrays) in das Canvas cv malen */
  function paintGround(M, cv, gimg) {
    const D = E.D; cv.width = M.w * T; cv.height = M.h * T;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
    const COLS = D.cols, rowsOf = D.terrains.map(n => D.rows[n]), w = M.w, h = M.h;
    const tv = (x, y) => M.terr[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) {
      const a = tv(x - 1, y - 1), b = tv(x, y - 1), c = tv(x - 1, y), d = tv(x, y), lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      for (let t = lo; t <= hi; t++) {
        if (t !== lo && t !== a && t !== b && t !== c && t !== d) continue;
        const m = (a >= t) | (b >= t) << 1 | (c >= t) << 2 | (d >= t) << 3, row = rowsOf[t][0], col = m === 15 ? 16 + (x & 1) + 2 * (y & 1) : m;
        g.drawImage(gimg, col * T, row * T, T, T, x * T - 8, y * T - 8, T, T);
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = M.deco[y * w + x]; if (!k) continue;
      g.drawImage(gimg, (k % COLS) * T, Math.floor(k / COLS) * T, T, T, x * T, y * T, T, T);
    }
  }
  E.paintGround = paintGround;
  function buildGround() {
    const gimg = E.img(E.MAPDIR + E.groundFile());
    if (!gimg) return false;
    if (!gl) gl = document.createElement('canvas');
    paintGround(E.M, gl, gimg);
    return true;
  }

  // ───────── Objekte ─────────
  /** Zeichenreihenfolge: flache Dinge, dann alles nach Fußlinie */
  E.drawList = () => {
    const objs = E.M.objs, flat = [], rest = [];
    objs.forEach((o, i) => { const r = E.D.ometa[o[0]]; (r && r[6] ? flat : rest).push(i); });
    rest.sort((a, b) => objs[a][2] - objs[b][2] || a - b);
    return flat.concat(rest);
  };
  const rowOf = idx => { const s = E.sprite(idx); return s; };
  /** Fußabdruck eines Objekts in Zellen { x0, y0, w, h } (wie engine.js beside()) */
  E.footprint = (o) => {
    const r = E.D.ometa[o[0]]; if (!r || r[6]) return null;
    const fw = Math.max(1, r[4]), fd = Math.max(1, r[5]), x0 = Math.floor(o[1] / T) - ((fw - 1) >> 1), row = Math.floor((o[2] - 1) / T);
    return { x0, y0: row - fd + 1, w: fw, h: fd };
  };
  E.objBox = o => { const s = E.sprite(o[0]); if (!s) { const r = E.D.ometa[o[0]]; return { x: o[1] - r[8], y: o[2] - r[3], w: r[2], h: r[3] }; } const r = s.row; return { x: o[1] - r[8], y: o[2] - r[3] + (r[12] | 0), w: r[2], h: r[3] }; };
  function alphaAt(s, lx, ly) {
    const r = s.row, key = s.img.src + '|' + r[0] + '|' + r[1]; let a = alphaCache.get(key);
    if (!a) {
      const c = document.createElement('canvas'); c.width = r[2]; c.height = r[3]; const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(s.img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); const d = g.getImageData(0, 0, r[2], r[3]).data; a = new Uint8Array(r[2] * r[3]);
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
      alphaCache.set(key, a); if (alphaCache.size > 600) alphaCache.delete(alphaCache.keys().next().value);
    }
    return a[ly * r[2] + lx];
  }
  E.spriteAlpha = alphaAt;
  /** oberstes Objekt unter dem Punkt (Karten-Pixel); nach Pixeln, nicht nach Rechteck. Gibt den Index in M.objs zurück oder -1 */
  E.objAt = (px, py, skip) => {
    const list = E.drawList();
    for (let k = list.length - 1; k >= 0; k--) {
      const i = list[k], o = E.M.objs[i]; if (skip && skip.has(i)) continue;
      const s = E.sprite(o[0]), b = E.objBox(o); if (!s) continue;
      if (px < b.x || py < b.y || px >= b.x + b.w || py >= b.y + b.h) continue;
      if (alphaAt(s, Math.floor(px - b.x), Math.floor(py - b.y)) > 30) return i;
    }
    // Fallback: Rechteck (Sprites, die noch laden)
    for (let k = list.length - 1; k >= 0; k--) { const o = E.M.objs[list[k]], b = E.objBox(o); if (!E.sprite(o[0]) && px >= b.x && py >= b.y && px < b.x + b.w && py < b.y + b.h) return list[k]; }
    return -1;
  };
  E.objsIn = (x0, y0, x1, y1) => {          // Objekte, deren Fuß im Rechteck liegt
    const out = []; E.M.objs.forEach((o, i) => { if (o[1] >= x0 && o[1] <= x1 && o[2] >= y0 && o[2] <= y1 + T) out.push(i); }); return out;
  };

  // ───────── Hauptzeichnung ─────────
  const peopleImg = {};
  E.personImg = id => { const u = '../assets/sprites/' + id + '.png'; return E.img(u); };
  E.render = function (gdirty) {
    const cv = $('#cv'), st = $('#stage'), dpr = window.devicePixelRatio || 1, W = st.clientWidth, H = st.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#08060c'; g.fillRect(0, 0, cv.width, cv.height);
    $('#empty').style.display = E.M ? 'none' : 'flex';
    if (!E.M) return;
    const v = E.view, z = v.z * dpr, M = E.M;
    g.setTransform(z, 0, 0, z, -v.x * z, -v.y * z);
    const gkey = E.groundFile();
    if (gdirty || gkey !== glKey || !gl) { if (buildGround()) glKey = gkey; }
    // Kartenfläche
    g.fillStyle = M.inside && !M.ship ? '#0e0c16' : '#405f8c'; g.fillRect(0, 0, M.w * T, M.h * T);
    if (gl) g.drawImage(gl, 0, 0);
    // Objekte
    const list = E.drawList(), outdoorLit = E.outdoor && !(M.inside && !M.ship);
    for (const i of list) { const o = M.objs[i], s = E.sprite(o[0]); if (!s) { placeholder(g, o); continue; } const r = s.row; if (r[6]) g.drawImage(s.img, r[0], r[1], r[2], r[3], o[1] - r[8], o[2] - r[3] + (r[12] | 0), r[2], r[3]); }
    if (outdoorLit) for (const i of list) { const o = M.objs[i], s = E.sprite(o[0]); if (!s || s.row[6] || !s.row[13]) continue; const r = s.row, q = r[13]; g.drawImage(s.img, q[0], q[1], q[2], q[3], o[1] - r[8] + q[4], o[2] - r[3] + q[5], q[2], q[3]); }
    for (const i of list) { const o = M.objs[i], s = E.sprite(o[0]); if (!s || s.row[6]) continue; const r = s.row; g.drawImage(s.img, r[0], r[1], r[2], r[3], o[1] - r[8], o[2] - r[3] + (r[12] | 0), r[2], r[3]); }
    // Raster
    if ($('#tGrid').checked && v.z >= 1) {
      g.lineWidth = 1 / z * dpr * 0.999; g.strokeStyle = 'rgba(241,229,250,0.13)'; g.beginPath();
      const x0 = Math.max(0, Math.floor(v.x / T)), x1 = Math.min(M.w, Math.ceil((v.x + W / v.z) / T)), y0 = Math.max(0, Math.floor(v.y / T)), y1 = Math.min(M.h, Math.ceil((v.y + H / v.z) / T));
      for (let x = x0; x <= x1; x++) { g.moveTo(x * T, y0 * T); g.lineTo(x * T, y1 * T); }
      for (let y = y0; y <= y1; y++) { g.moveTo(x0 * T, y * T); g.lineTo(x1 * T, y * T); }
      g.stroke();
    }
    // Kollision
    if ($('#tColl').checked || E.tool === 'coll') {
      g.fillStyle = 'rgba(157,52,47,0.50)';
      for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.block[y * M.w + x]) g.fillRect(x * T, y * T, T, T);
    }
    // Rand der Karte
    g.lineWidth = 2 / z * dpr; g.strokeStyle = '#fbc86a'; g.strokeRect(0, 0, M.w * T, M.h * T);
    if ($('#tMarks').checked) E.drawMarks && E.drawMarks(g, z);
    if ($('#tEvents').checked || E.tool === 'event') E.drawEvents && E.drawEvents(g, z);
    E.drawOverlay && E.drawOverlay(g, z);
    drawMini();
  };
  function placeholder(g, o) {
    const r = E.D.ometa[o[0]]; g.fillStyle = 'rgba(251,200,106,.25)'; g.fillRect(o[1] - r[8], o[2] - r[3], r[2], r[3]);
  }
  function drawMini() {
    const M = E.M, mini = $('#miniCv'), v = E.view, st = $('#stage'); if (!gl) return;
    const sc = Math.min(160 / (M.w * T), 110 / (M.h * T)); mini.width = Math.max(8, Math.round(M.w * T * sc)); mini.height = Math.max(8, Math.round(M.h * T * sc));
    const g = mini.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(gl, 0, 0, mini.width, mini.height);
    g.strokeStyle = '#fbc86a'; g.lineWidth = 1;
    g.strokeRect(Math.round(v.x * sc) + .5, Math.round(v.y * sc) + .5, Math.round(st.clientWidth / v.z * sc), Math.round(st.clientHeight / v.z * sc));
    $('#mini').style.display = (M.w * T * v.z > st.clientWidth * 1.15 || M.h * T * v.z > st.clientHeight * 1.15) ? 'block' : 'none';
  }
  window.addEventListener('resize', () => E.invalidate());
})();
