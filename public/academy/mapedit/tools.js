// Karten-Editor: Werkzeuge (Auswahl, Hintergrund, Objekte, Radierer, Kollision, Events, Marken, Hand), Tastatur, Maus.
(function () {
  'use strict';
  const E = window.PPME, T = E.T, $ = E.$;
  E.brush = null;                  // { fam, name, kind: 'terrain'|'tile', value }
  E.objBrush = null;               // { fam, idx }
  E.opt = { shape: 'pen', size: 1, snap: true, autoColl: true, autoShade: true, eraseMode: 'obj', collShape: 'pen' };
  E.mouse = { px: 0, py: 0, cx: 0, cy: 0, in: false };
  E.clip = null;
  const DIR_ORDER = ['', '_se', '_e', '_ne', '_n', '_nw', '_w', '_sw'];
  let panning = null, spaceDown = false, drag = null, last = null;

  // ───────── Koordinaten ─────────
  function mapPos(ev) {
    const r = $('#cv').getBoundingClientRect(), v = E.view, px = (ev.clientX - r.left) / v.z + v.x, py = (ev.clientY - r.top) / v.z + v.y;
    return { px, py, cx: Math.floor(px / T), cy: Math.floor(py / T), sx: ev.clientX - r.left, sy: ev.clientY - r.top };
  }

  // ───────── Kollisionshilfen ─────────
  const isWallTile = k => { const n = E.invName[k]; return !!n && n.startsWith('w_'); };
  function coveredByObj(cx, cy, exclude) {
    for (let i = 0; i < E.M.objs.length; i++) { if (exclude && exclude.has(i)) continue; const f = E.footprint(E.M.objs[i]); if (f && cx >= f.x0 && cx < f.x0 + f.w && cy >= f.y0 && cy < f.y0 + f.h) return true; }
    return false;
  }
  E.setBlock = (x, y, v) => { if (E.inMap(x, y)) { const i = y * E.M.w + x; if (E.M.block[i] !== v) { E.M.block[i] = v; E.touch(); } } };
  E.blockObj = o => { if (!E.opt.autoColl) return; const f = E.footprint(o); if (!f) return; for (let y = f.y0; y < f.y0 + f.h; y++) for (let x = f.x0; x < f.x0 + f.w; x++) E.setBlock(x, y, 1); };
  E.unblockObj = (o, exclude) => {
    if (!E.opt.autoColl) return; const f = E.footprint(o); if (!f) return; const M = E.M;
    for (let y = f.y0; y < f.y0 + f.h; y++) for (let x = f.x0; x < f.x0 + f.w; x++) {
      if (!E.inMap(x, y)) continue; const i = y * M.w + x;
      if (M.inside && !M.ship && (isWallTile(M.deco[i]) || !M.deco[i])) continue;          // Wände und Leere bleiben zu
      if (E.outdoor && M.terr[i] < 2) continue;                                              // Wasser bleibt zu
      if (!coveredByObj(x, y, exclude)) E.setBlock(x, y, 0);
    }
  };

  // ───────── Hintergrund ─────────
  function cellsOf(shape, a, b, size) {
    const out = [], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
    if (shape === 'rect') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]); return out; }
    // Strecke (Bresenham) mit Pinselbreite
    let [x, y] = a; const dx = Math.abs(b[0] - a[0]), dy = -Math.abs(b[1] - a[1]), sx = a[0] < b[0] ? 1 : -1, sy = a[1] < b[1] ? 1 : -1; let err = dx + dy;
    const o = Math.floor((size - 1) / 2);
    for (let n = 0; n < 4096; n++) {
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) out.push([x - o + i, y - o + j]);
      if (x === b[0] && y === b[1]) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x += sx; } if (e2 <= dx) { err += dx; y += sy; }
    }
    return out;
  }
  function flood(cx, cy, same, set) {
    const M = E.M, w = M.w, h = M.h, from = same(cx, cy); const seen = new Uint8Array(w * h), st = [[cx, cy]], out = [];
    while (st.length) { const [x, y] = st.pop(); if (x < 0 || y < 0 || x >= w || y >= h || seen[y * w + x]) continue; seen[y * w + x] = 1; if (same(x, y) !== from) continue; out.push([x, y]); st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    return out;
  }
  function shadeCell(x, y) {
    const M = E.M; if (!E.inMap(x, y)) return; const i = y * M.w + x, k = M.deco[i], n = k && E.invName[k]; if (!n || !n.startsWith('f_')) return;
    const m = /^(f_.+?)(_sl|_s|_l)?$/.exec(n); let base = m[1]; if (m[2] && E.D.decoIdx[base] == null) base = n;
    if (E.D.decoIdx[base + '_s'] == null) return;
    const up = E.inMap(x, y - 1) && isWallTile(M.deco[(y - 1) * M.w + x]), left = E.inMap(x - 1, y) && isWallTile(M.deco[y * M.w + x - 1]);
    const want = base + (up && left ? '_sl' : up ? '_s' : left ? '_l' : ''), kk = E.D.decoIdx[want];
    if (kk != null && kk !== k) { M.deco[i] = kk; E.touch(); }
  }
  E.reshade = (cells) => { if (!E.opt.autoShade) return; const done = new Set(); for (const [x, y] of cells) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) { const k = (y + dy) * 100000 + x + dx; if (!done.has(k)) { done.add(k); shadeCell(x + dx, y + dy); } } };
  function applyBrush(cells, erase) {
    const M = E.M, b = E.brush; if (!b) { E.hint('Wähle links erst einen Hintergrund (oder drücke „+“, um neue hinzuzufügen).'); return; }
    const touchedCells = [];
    for (const [x, y] of cells) {
      if (!E.inMap(x, y)) continue; const i = y * M.w + x;
      if (b.kind === 'terrain') { if (erase) continue; if (M.terr[i] !== b.value) { M.terr[i] = b.value; E.touch(); } }
      else {
        const nk = erase ? 0 : b.value; if (M.deco[i] !== nk) { M.deco[i] = nk; E.touch(); }
        if (E.opt.autoColl && M.inside && !M.ship) {
          if (!nk || isWallTile(nk)) E.setBlock(x, y, 1); else if (!coveredByObj(x, y)) E.setBlock(x, y, 0);
        }
        touchedCells.push([x, y]);
      }
    }
    if (touchedCells.length) E.reshade(touchedCells);
    E.invalidate(true);
  }
  const brushValue = () => E.brush && E.brush.value;

  // ───────── Objekte ─────────
  function snapPos(m, row, free) {
    if (free || !E.opt.snap) return [Math.round(m.px), Math.round(m.py)];
    return [m.cx * T + 8, (m.cy + 1) * T];
  }
  function placeObj(x, y) {
    const b = E.objBrush; if (!b) return false;
    const M = E.M; if (M.objs.some(o => o[0] === b.idx && o[1] === x && o[2] === y)) return false;
    const o = [b.idx, x, y]; M.objs.push(o); E.TS.chosen.add(b.idx); E.blockObj(o); E.touch(); E.invalidate(true); return true;
  }
  E.rotateIdx = (idx, dir) => {              // nächste/vorige Ausrichtung des Sprites (legt sie ins Tileset)
    const f = E.famOfIdx(idx); if (!f || f.idxs.length < 2) return idx;
    const D = E.D, order = f.idxs.slice().sort((a, b) => DIR_ORDER.indexOf(D.names[a].slice(f.key.length)) - DIR_ORDER.indexOf(D.names[b].slice(f.key.length)));
    const k = order.indexOf(idx); return order[(k + dir + order.length) % order.length];
  };
  E.deleteObjs = idxs => {
    const M = E.M, set = new Set(idxs);
    for (const i of idxs) E.unblockObj(M.objs[i], set);
    M.objs = M.objs.filter((o, i) => !set.has(i)); E.sel.objs = new Set(); E.touch(); E.invalidate(true);
  };

  // ───────── Zeiger ─────────
  function onDown(ev) {
    if (!E.M) return;
    const cv = $('#cv'); cv.setPointerCapture(ev.pointerId);
    const m = mapPos(ev); Object.assign(E.mouse, m, { in: true });
    if (ev.button === 1 || (ev.button === 0 && (E.tool === 'hand' || spaceDown))) { panning = { sx: ev.clientX, sy: ev.clientY, vx: E.view.x, vy: E.view.y }; $('#stage').classList.add('panning'); ev.preventDefault(); return; }
    if (ev.button !== 0 && ev.button !== 2) return;
    // Pipette: Alt+Klick
    if (ev.altKey && ev.button === 0 && (E.tool === 'brush' || E.tool === 'object')) { eyedrop(m); return; }
    const t = TOOLS[E.tool]; if (!t) return;
    E.begin(); drag = { btn: ev.button, m0: m, shift: ev.shiftKey, ctrl: ev.ctrlKey || ev.metaKey, alt: ev.altKey, st: {} };
    t.down && t.down(m, drag, ev); E.invalidate();
  }
  function onMove(ev) {
    const m = mapPos(ev); Object.assign(E.mouse, m, { in: true });
    if (panning) { E.view.x = panning.vx - (ev.clientX - panning.sx) / E.view.z; E.view.y = panning.vy - (ev.clientY - panning.sy) / E.view.z; E.invalidate(); return; }
    E.ui.statusPos(m);
    if (drag) { const t = TOOLS[E.tool]; t.move && t.move(m, drag, ev); }
    else { const t = TOOLS[E.tool]; t && t.hover && t.hover(m, ev); }
    E.invalidate();
  }
  function onUp(ev) {
    if (panning) { panning = null; $('#stage').classList.remove('panning'); return; }
    if (!drag) return; const m = mapPos(ev), t = TOOLS[E.tool];
    t.up && t.up(m, drag, ev); drag = null; E.end(); E.ui.refreshSides(); E.invalidate();
  }
  function eyedrop(m) {
    const M = E.M;
    if (E.tool === 'object' || E.tool === 'select') { const i = E.objAt(m.px, m.py); if (i >= 0) { const o = M.objs[i], f = E.famOfIdx(o[0]); if (f) { E.ui.pickObj(f.key, o[0]); E.toast('Aufgenommen: ' + f.name); return; } } }
    if (E.inMap(m.cx, m.cy)) {
      const k = M.deco[m.cy * M.w + m.cx];
      if (k) { const n = E.invName[k], f = E.bgFamOfTile(n); if (f) { if (!E.tsBgFams().some(x => x.fam.key === f.key)) E.addBgFams([f.key]); E.ui.pickBg(f.key, n); E.toast('Aufgenommen: ' + f.name); return; } }
      if (E.outdoor) { const n = E.D.terrains[M.terr[m.cy * M.w + m.cx]], f = E.catalog().byKey.get('t:' + n); if (f) { if (!E.TS.bgTerr.has(n)) E.addBgFams([f.key]); E.ui.pickBg(f.key); E.toast('Aufgenommen: ' + f.name); } }
    }
  }
  E.eyedrop = eyedrop;

  // ───────── die Werkzeuge ─────────
  const TOOLS = {
    hand: { hint: 'Ziehen verschiebt die Ansicht. Mausrad zoomt.' },

    brush: {
      hint: () => E.brush ? 'Linke Taste malt „' + E.brush.name + '“, rechte Taste radiert (Kacheln). Alt+Klick nimmt auf. Form und Größe oben.' : 'Wähle links einen Hintergrund – oder füge mit „+“ neue hinzu.',
      down(m, d, ev) {
        d.erase = d.btn === 2; d.last = [m.cx, m.cy];
        if (E.opt.shape === 'fill' && !d.erase) { fill(m); d.done = true; return; }
        if (E.opt.shape === 'fill' && d.erase) { fillErase(m); d.done = true; return; }
        if (E.opt.shape === 'pen') applyBrush(cellsOf('pen', d.last, d.last, E.opt.size), d.erase);
      },
      move(m, d) {
        if (d.done) return;
        if (E.opt.shape === 'pen') { const c = [m.cx, m.cy]; if (c[0] !== d.last[0] || c[1] !== d.last[1]) { applyBrush(cellsOf('pen', d.last, c, E.opt.size), d.erase); d.last = c; } }
      },
      up(m, d) {
        if (d.done) return;
        if (E.opt.shape === 'rect') applyBrush(cellsOf('rect', [d.m0.cx, d.m0.cy], [m.cx, m.cy]), d.erase);
        if (E.opt.shape === 'line') applyBrush(cellsOf('line', [d.m0.cx, d.m0.cy], [m.cx, m.cy], E.opt.size), d.erase);
      },
      overlay(g, z) { cellOutline(g, z, brushPreview()); },
    },

    object: {
      hint: () => E.objBrush ? 'Klick setzt „' + E.famOfIdx(E.objBrush.idx).name + '“ (gedrückt halten: mehrere). R dreht, Alt: freie Position, Rechtsklick/Esc: zurück zur Auswahl.' : 'Wähle links ein Objekt – oder füge mit „+“ neue hinzu.',
      down(m, d, ev) {
        if (d.btn === 2) { E.ui.setTool('select'); d.done = true; return; }
        if (!E.objBrush) { E.toast('Wähle links erst ein Objekt.', true); d.done = true; return; }
        const p = snapPos(m, null, ev.altKey); placeObj(p[0], p[1]); d.lastCell = m.cx + ',' + m.cy;
      },
      move(m, d, ev) { if (d.done) return; const c = m.cx + ',' + m.cy; if (c !== d.lastCell && E.opt.snap && !ev.altKey) { d.lastCell = c; const p = snapPos(m); placeObj(p[0], p[1]); } },
      overlay(g, z) {
        const b = E.objBrush, m = E.mouse; if (!b || !m.in || !E.inMap(m.cx, m.cy) && false) return;
        const s = E.sprite(b.idx); if (!s) return; const p = snapPos(m, null, m.alt), r = s.row;
        g.globalAlpha = 0.6; g.drawImage(s.img, r[0], r[1], r[2], r[3], p[0] - r[8], p[1] - r[3] + (r[12] | 0), r[2], r[3]); g.globalAlpha = 1;
        const f = E.footprint([b.idx, p[0], p[1]]); if (f) { g.lineWidth = 1.5 / z; g.strokeStyle = '#fbc86a'; g.strokeRect(f.x0 * T, f.y0 * T, f.w * T, f.h * T); }
      },
    },

    select: {
      hint: () => E.sel.objs.size ? E.sel.objs.size + ' gewählt – Ziehen verschiebt, Pfeiltasten schieben (Umschalt: 1 px), Entf löscht, R dreht, Strg+C/V/D kopiert.' : 'Klick wählt ein Objekt oder Event. Aufziehen wählt mehrere. Umschalt+Klick erweitert.',
      down(m, d, ev) {
        const M = E.M;
        // Events und Marken zuerst
        const hitEv = E.eventAt && ($('#tEvents').checked) ? E.eventAt(m) : null;
        if (hitEv) { E.sel.objs = new Set(); E.sel.ev = hitEv.id; E.sel.mark = null; d.kind = 'event'; d.ev = hitEv; d.from = [hitEv.x, hitEv.y]; E.ui.refreshInspector(); return; }
        const mk = E.markAt && $('#tMarks').checked ? E.markAt(m) : null;
        if (mk) { E.sel.objs = new Set(); E.sel.ev = null; E.sel.mark = mk; d.kind = 'mark'; d.mark = mk; d.from = E.markPos(mk); E.ui.refreshInspector(); return; }
        const gh = E.ghostAt && E.ghostAt(m.px, m.py);
        if (gh) { E.sel.objs = new Set(); E.sel.ev = null; E.sel.mark = null; E.sel.ghost = gh.key; d.kind = 'none'; E.ui.refreshInspector(); E.invalidate(); return; }
        const i = E.objAt(m.px, m.py);
        if (i >= 0) {
          E.sel.ghost = null;
          if (ev.shiftKey) { if (E.sel.objs.has(i)) E.sel.objs.delete(i); else E.sel.objs.add(i); }
          else if (!E.sel.objs.has(i)) E.sel.objs = new Set([i]);
          E.sel.ev = null; E.sel.mark = null; d.kind = 'objs'; d.orig = [...E.sel.objs].map(k => [k, M.objs[k][1], M.objs[k][2]]); d.moved = false;
          E.ui.refreshInspector(); return;
        }
        d.kind = 'band'; if (!ev.shiftKey) { E.sel.objs = new Set(); E.sel.ev = null; E.sel.mark = null; E.sel.ghost = null; E.ui.refreshInspector(); }
      },
      move(m, d, ev) {
        const M = E.M;
        if (d.kind === 'objs') {
          let dx = m.px - d.m0.px, dy = m.py - d.m0.py;
          if (!d.moved && Math.hypot(dx, dy) < 3) return;
          d.moved = true;
          if (E.opt.snap && !ev.altKey) { dx = Math.round(dx / T) * T; dy = Math.round(dy / T) * T; }
          for (const [k, x, y] of d.orig) { M.objs[k][1] = Math.round(x + dx); M.objs[k][2] = Math.round(y + dy); }
          E.touch(); E.invalidate(true);
        } else if (d.kind === 'event') {
          const c = [Math.max(0, Math.min(M.w - 1, m.cx)), Math.max(0, Math.min(M.h - 1, m.cy))]; if (c[0] !== d.ev.x || c[1] !== d.ev.y) { d.ev.x = c[0]; d.ev.y = c[1]; E.touch(); }
        } else if (d.kind === 'mark') { E.moveMark(d.mark, m); }
        else if (d.kind === 'band') { d.band = [d.m0.px, d.m0.py, m.px, m.py]; }
      },
      up(m, d, ev) {
        const M = E.M;
        if (d.kind === 'objs' && d.moved) {
          const set = new Set(d.orig.map(a => a[0]));
          for (const [k, x, y] of d.orig) E.unblockObj([M.objs[k][0], x, y], set);
          for (const [k] of d.orig) E.blockObj(M.objs[k]);
          E.touch();
        }
        if (d.kind === 'band' && d.band) {
          const [a, b, c, e] = d.band, hit = E.objsIn(Math.min(a, c), Math.min(b, e), Math.max(a, c), Math.max(b, e));
          for (const i of hit) E.sel.objs.add(i);
          E.ui.refreshInspector();
        }
        if (d.kind === 'event') E.ui.refreshInspector();
      },
      overlay(g, z) { if (drag && drag.band) { const [a, b, c, e] = drag.band; g.lineWidth = 1 / z; g.strokeStyle = '#fbc86a'; g.fillStyle = 'rgba(251,200,106,.12)'; g.fillRect(Math.min(a, c), Math.min(b, e), Math.abs(c - a), Math.abs(e - b)); g.strokeRect(Math.min(a, c), Math.min(b, e), Math.abs(c - a), Math.abs(e - b)); } },
    },

    erase: {
      hint: () => 'Klick/Ziehen radiert (oben wählst du: Objekte, Bodenkacheln oder beides).',
      down(m, d) { d.removed = new Set(); eraseAt(m, d); },
      move(m, d) { eraseAt(m, d); },
      overlay(g, z) { cellOutline(g, z, [[E.mouse.cx, E.mouse.cy]], '#d46a5a'); },
    },

    coll: {
      hint: () => 'Linke Taste sperrt Zellen (rot), rechte Taste gibt sie frei. Form oben wählbar.',
      down(m, d) { d.val = d.btn === 2 ? 0 : 1; d.last = [m.cx, m.cy]; if (E.opt.collShape === 'pen') collCells(cellsOf('pen', d.last, d.last, E.opt.size), d.val); },
      move(m, d) { if (E.opt.collShape === 'pen') { const c = [m.cx, m.cy]; if (c[0] !== d.last[0] || c[1] !== d.last[1]) { collCells(cellsOf('pen', d.last, c, E.opt.size), d.val); d.last = c; } } },
      up(m, d) { if (E.opt.collShape === 'rect') collCells(cellsOf('rect', [d.m0.cx, d.m0.cy], [m.cx, m.cy]), d.val); },
      overlay(g, z) { cellOutline(g, z, collPreview(), '#d46a5a'); },
    },

    event: {
      hint: () => E.routeMode ? 'Route zeichnen: Klick fügt einen Wegpunkt hinzu, Rücktaste entfernt den letzten, Esc/Enter beendet.' : 'Klick auf eine leere Zelle legt ein Event an. Klick auf ein Event wählt es, Ziehen verschiebt es.',
      down(m, d, ev) {
        if (!E.inMap(m.cx, m.cy)) return;
        if (E.routeMode) { E.events.routeClick(m, d.btn === 2); d.done = true; return; }
        const hit = E.eventAt(m);
        if (hit) { E.sel.ev = hit.id; d.kind = 'event'; d.ev = hit; E.ui.refreshInspector(); return; }
        E.events.create(m.cx, m.cy); d.done = true;
      },
      move(m, d) { if (d.kind === 'event') { const c = [Math.max(0, Math.min(E.M.w - 1, m.cx)), Math.max(0, Math.min(E.M.h - 1, m.cy))]; if (c[0] !== d.ev.x || c[1] !== d.ev.y) { d.ev.x = c[0]; d.ev.y = c[1]; E.touch(); } } },
      up(m, d) { if (d.kind === 'event') E.ui.refreshInspector(); },
      overlay(g, z) { if (!E.routeMode) cellOutline(g, z, [[E.mouse.cx, E.mouse.cy]], '#fbc86a'); },
    },

    mark: {
      hint: () => 'Ziehen verschiebt Orte, Türen und den Startpunkt. Rechts im Fenster legst du neue an und bearbeitest sie.',
      down(m, d) {
        if (E.sel.markNew) { E.placeMark(E.sel.markNew, m); E.sel.markNew = null; d.done = true; return; }
        const mk = E.markAt(m); E.sel.mark = mk; d.mark = mk; d.kind = 'mark'; d.from = mk ? E.markPos(mk) : null; E.ui.refreshInspector();
      },
      move(m, d) { if (d.mark) E.moveMark(d.mark, m); },
      overlay(g, z) { cellOutline(g, z, [[E.mouse.cx, E.mouse.cy]], '#fbc86a'); },
    },
  };
  E.TOOLS = TOOLS;
  function fill(m) {
    const M = E.M, b = E.brush; if (!b || !E.inMap(m.cx, m.cy)) return;
    const same = b.kind === 'terrain' ? (x, y) => M.terr[y * M.w + x] : (x, y) => M.deco[y * M.w + x];
    const cells = flood(m.cx, m.cy, same); applyBrush(cells, false);
  }
  function fillErase(m) { const M = E.M; if (!E.inMap(m.cx, m.cy)) return; if (E.brush && E.brush.kind === 'terrain') return; applyBrush(flood(m.cx, m.cy, (x, y) => M.deco[y * M.w + x]), true); }
  function brushPreview() {
    const m = E.mouse; if (!m.in) return [];
    if (drag && (E.opt.shape === 'rect' || E.opt.shape === 'line')) return cellsOf(E.opt.shape, [drag.m0.cx, drag.m0.cy], [m.cx, m.cy], E.opt.size);
    if (E.opt.shape === 'fill') return [[m.cx, m.cy]];
    return cellsOf('pen', [m.cx, m.cy], [m.cx, m.cy], E.opt.size);
  }
  function collPreview() {
    const m = E.mouse; if (!m.in) return [];
    if (drag && E.opt.collShape === 'rect') return cellsOf('rect', [drag.m0.cx, drag.m0.cy], [m.cx, m.cy]);
    return cellsOf('pen', [m.cx, m.cy], [m.cx, m.cy], E.opt.size);
  }
  function collCells(cells, v) { for (const [x, y] of cells) E.setBlock(x, y, v); E.invalidate(true); }
  function eraseAt(m, d) {
    const M = E.M, mode = E.opt.eraseMode;
    if (mode !== 'tile') { const i = E.objAt(m.px, m.py, d.removed); if (i >= 0) { d.removed.add(i); } }
    if (mode !== 'obj' && E.inMap(m.cx, m.cy)) applyBrushErase(m.cx, m.cy);
    if (d.removed.size && mode !== 'tile') { /* gelöscht wird beim Loslassen, damit die Indizes stabil bleiben */ d.pending = true; }
  }
  function applyBrushErase(cx, cy) { const b = E.brush; const save = b; E.brush = { kind: 'tile', value: 0, name: '' }; applyBrush([[cx, cy]], true); E.brush = save; }
    TOOLS.erase.up = (m, d) => { if (d.removed && d.removed.size) E.deleteObjs([...d.removed]); };
  // beim Ziehen sichtbar machen, was gleich verschwindet
  const drawErasePending = g => { if (drag && drag.removed) for (const i of drag.removed) { const b = E.objBox(E.M.objs[i]); g.fillStyle = 'rgba(157,52,47,.55)'; g.fillRect(b.x, b.y, b.w, b.h); } };

  // ───────── Überlagerungen ─────────
  function cellOutline(g, z, cells, col) {
    if (!E.mouse.in) return; g.lineWidth = 1.5 / z; g.strokeStyle = col || '#fbc86a'; g.fillStyle = 'rgba(251,200,106,.15)';
    for (const [x, y] of cells) { if (!E.inMap(x, y)) continue; g.fillRect(x * T, y * T, T, T); g.strokeRect(x * T + .5 / z, y * T + .5 / z, T - 1 / z, T - 1 / z); }
  }
  /** Dinge, die der Code des Spiels zur Laufzeit auf diese Karte setzt (Stempel-Häuschen, Tafeln, Möbel …), soweit sie noch nicht übernommen sind */
  E.ghosts = () => {
    const M = E.M, rt = E.rt && E.rt.objs && E.rt.objs[M.id]; if (!rt || M.rt) return [];
    const hid = new Set((M.rtHide || []).map(h => h[0] + ',' + h[1] + ',' + h[2]));
    return rt.add.filter(a => !hid.has(a[0] + ',' + a[1] + ',' + a[2]) && E.byName.has(a[0])).map(a => ({ key: a[0] + ',' + a[1] + ',' + a[2], g: a, idx: E.byName.get(a[0]) }));
  };
  E.ghostAt = (px, py) => {
    for (const gh of E.ghosts()) { const b = E.objBox([gh.idx, gh.g[1], gh.g[2]]), s = E.sprite(gh.idx); if (s && px >= b.x && py >= b.y && px < b.x + b.w && py < b.y + b.h && E.spriteAlpha(s, Math.floor(px - b.x), Math.floor(py - b.y)) > 30) return gh; }
    return null;
  };
  /** übernimmt ein Spiel-Objekt: es wird ein normales Objekt dieser Karte (verschiebbar, löschbar); das Spiel setzt das eigene dort nicht mehr */
  E.adoptGhost = (gh) => {
    const M = E.M; E.begin();
    const o = gh.g[4] ? [gh.idx, gh.g[1], gh.g[2], { stamp: gh.g[4] }] : [gh.idx, gh.g[1], gh.g[2]];
    M.objs.push(o); M.rtHide = M.rtHide || []; M.rtHide.push([gh.g[0], gh.g[1], gh.g[2], gh.g[3] || []]);
    const f = E.footprint(o); if (f) for (let y = f.y0; y < f.y0 + f.h; y++) for (let x = f.x0; x < f.x0 + f.w; x++) E.setBlock(x, y, 1);
    E.touch(); E.end(); E.sel = { objs: new Set([M.objs.length - 1]), ev: null, mark: null, ghost: null }; E.ui.refreshInspector(); E.invalidate(true);
    E.toast('Übernommen: „' + gh.g[0] + '“ ist jetzt ein Objekt dieser Karte.');
  };
  E.drawOverlay = function (g, z) {
    const M = E.M, t = TOOLS[E.tool];
    for (const gh of E.ghosts()) {   // Spiel-Objekte: blass mit gestricheltem Rand
      const s = E.sprite(gh.idx), b = E.objBox([gh.idx, gh.g[1], gh.g[2]]); if (!s) continue; const on = E.sel.ghost === gh.key;
      g.globalAlpha = 0.6; g.drawImage(s.img, s.row[0], s.row[1], s.row[2], s.row[3], b.x, b.y, b.w, b.h); g.globalAlpha = 1;
      g.lineWidth = (on ? 2 : 1) / z; g.strokeStyle = on ? '#ffffff' : '#8fc1e8'; g.setLineDash([4 / z, 3 / z]); g.strokeRect(b.x - .5, b.y - .5, b.w + 1, b.h + 1); g.setLineDash([]);
      for (const c of gh.g[3] || []) { g.fillStyle = 'rgba(143,193,232,.25)'; g.fillRect(c[0] * T, c[1] * T, T, T); }
    }
    // Auswahl
    g.lineWidth = 1.5 / z; g.strokeStyle = '#fbc86a'; g.setLineDash([4 / z, 3 / z]);
    for (const i of E.sel.objs) { const o = M.objs[i]; if (!o) continue; const b = E.objBox(o); g.strokeRect(b.x - .5, b.y - .5, b.w + 1, b.h + 1); }
    g.setLineDash([]);
    for (const i of E.sel.objs) { const f = E.footprint(M.objs[i]); if (f) { g.strokeStyle = '#3b9159'; g.strokeRect(f.x0 * T, f.y0 * T, f.w * T, f.h * T); } }
    if (E.tool === 'erase') drawErasePending(g);
    if (t && t.overlay) t.overlay(g, z);
  };

  // ───────── Marken (Orte, Türen, Startpunkt) ─────────
  E.markList = () => {
    const M = E.M, out = [];
    (M.places || []).forEach((p, i) => out.push({ t: 'place', i }));
    (M.doors || []).forEach((d, i) => out.push({ t: 'door', i }));
    if (M.spawn) out.push({ t: 'spawn' });
    (M.spots || []).forEach((p, i) => out.push({ t: 'spot', i }));
    return out;
  };
  E.markPos = mk => { const M = E.M; return mk.t === 'place' ? [M.places[mk.i].x, M.places[mk.i].y] : mk.t === 'door' ? [M.doors[mk.i][0], M.doors[mk.i][1]] : mk.t === 'spot' ? [M.spots[mk.i].x, M.spots[mk.i].y] : [M.spawn[0], M.spawn[1]]; };
  E.markAt = m => { const l = E.markList(); for (let k = l.length - 1; k >= 0; k--) { const p = E.markPos(l[k]); if (p[0] === m.cx && p[1] === m.cy) return l[k]; } return null; };
  E.moveMark = (mk, m) => {
    const M = E.M, x = Math.max(0, Math.min(M.w - 1, m.cx)), y = Math.max(0, Math.min(M.h - 1, m.cy)); const p = E.markPos(mk); if (p[0] === x && p[1] === y) return;
    if (mk.t === 'place') { M.places[mk.i].x = x; M.places[mk.i].y = y; }
    else if (mk.t === 'door') { const d = M.doors[mk.i]; if (d.length > 5) { d[5] += (x - d[0]) * T; d[6] += (y - d[1]) * T; } d[0] = x; d[1] = y; }
    else if (mk.t === 'spot') { M.spots[mk.i].x = x; M.spots[mk.i].y = y; }
    else { M.spawn = [x, y]; }
    E.touch(); E.invalidate();
  };
  E.placeMark = (what, m) => {
    const M = E.M, x = m.cx, y = m.cy;
    E.begin();
    if (what === 'place') { M.places.push({ id: 'ort_' + (M.places.length + 1), name: 'Neuer Ort', x, y, text: '' }); E.sel.mark = { t: 'place', i: M.places.length - 1 }; }
    else if (what === 'door') { M.doors.push([x, y, '', 0, -1]); E.sel.mark = { t: 'door', i: M.doors.length - 1 }; }
    else if (what === 'spawn') { M.spawn = [x, y]; E.sel.mark = { t: 'spawn' }; }
    else if (what === 'spot') { (M.spots = M.spots || []).push({ id: 'spot_' + (M.spots.length + 1), x, y, text: '' }); E.sel.mark = { t: 'spot', i: M.spots.length - 1 }; }
    E.touch(); E.end(); E.ui.refreshInspector(); E.invalidate();
  };
  E.drawMarks = function (g, z) {
    const M = E.M, f = Math.max(10, 12 / z);
    g.font = 'bold ' + Math.max(7, 10 / z * 1) + 'px "Pixelify Sans", monospace'; g.textBaseline = 'top';
    const tag = (x, y, txt, col, sel) => {
      g.fillStyle = col; g.globalAlpha = .85; g.fillRect(x * T + 1, y * T + 1, T - 2, T - 2); g.globalAlpha = 1;
      g.lineWidth = (sel ? 2 : 1) / z; g.strokeStyle = sel ? '#ffffff' : '#08060c'; g.strokeRect(x * T + 1, y * T + 1, T - 2, T - 2);
      g.fillStyle = '#08060c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold ' + (9) + 'px "Pixelify Sans", monospace'; g.fillText(txt, x * T + 8, y * T + 8.5);
    };
    const sm = E.sel.mark;
    (M.places || []).forEach((p, i) => { tag(p.x, p.y, 'O', '#fbc86a', sm && sm.t === 'place' && sm.i === i); if (z >= 0.9) { g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#fbc86a'; g.font = (10) + 'px "Pixelify Sans", monospace'; g.fillText(p.name || p.id, p.x * T + T + 2, p.y * T + 2); } });
    (M.doors || []).forEach((d, i) => { tag(d[0], d[1], 'T', '#3b9159', sm && sm.t === 'door' && sm.i === i); if (z >= 0.9) { g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#8ec17a'; g.font = '10px "Pixelify Sans", monospace'; g.fillText('→ ' + (E.D.maps[d[2]] ? E.D.maps[d[2]].name : d[2]), d[0] * T + T + 2, d[1] * T + 2); } });
    if (M.spawn) tag(M.spawn[0], M.spawn[1], 'S', '#9ba3ca', sm && sm.t === 'spawn');
    (M.spots || []).forEach((p, i) => tag(p.x, p.y, '?', '#405f8c', sm && sm.t === 'spot' && sm.i === i));
    // Fußabdrücke bei Bedarf (Objekt-Werkzeug oder Kollisionsansicht)
    if (E.tool === 'object' || E.tool === 'coll') { g.lineWidth = 1 / z; g.strokeStyle = 'rgba(142,193,122,.6)'; for (const o of M.objs) { const fp = E.footprint(o); if (fp) g.strokeRect(fp.x0 * T, fp.y0 * T, fp.w * T, fp.h * T); } }
  };

  // ───────── Tastatur ─────────
  function nudge(dx, dy, fine) {
    if (!E.sel.objs.size) return; const M = E.M, step = fine ? 1 : T, set = new Set(E.sel.objs);
    E.begin();
    for (const i of set) E.unblockObj(M.objs[i], set);
    for (const i of set) { M.objs[i][1] += dx * step; M.objs[i][2] += dy * step; }
    for (const i of set) E.blockObj(M.objs[i]);
    E.touch(); E.end(); E.invalidate(true);
  }
  function copySel() { if (!E.sel.objs.size) return; E.clip = [...E.sel.objs].map(i => E.M.objs[i].slice()); E.toast(E.clip.length + ' Objekt(e) kopiert'); }
  function pasteAt(x, y) {
    if (!E.clip) return; const M = E.M; let minx = 1e9, miny = 1e9; for (const o of E.clip) { minx = Math.min(minx, o[1]); miny = Math.min(miny, o[2]); }
    const bx = Math.round((x - minx) / T) * T, by = Math.round((y - miny) / T) * T, sel = new Set();
    E.begin(); for (const o of E.clip) { const n = [o[0], o[1] + bx, o[2] + by]; M.objs.push(n); sel.add(M.objs.length - 1); E.TS.chosen.add(o[0]); E.blockObj(n); }
    E.sel.objs = sel; E.touch(); E.end(); E.ui.refreshInspector(); E.invalidate(true);
  }
  function rotateSel(dir) {
    if (E.tool === 'object' && E.objBrush) { const n = E.rotateIdx(E.objBrush.idx, dir); if (n !== E.objBrush.idx) { E.objBrush.idx = n; E.TS.chosen.add(n); E.ui.refreshSides(); } return; }
    if (!E.sel.objs.size) return; const M = E.M; E.begin();
    for (const i of E.sel.objs) { const o = M.objs[i], n = E.rotateIdx(o[0], dir); if (n !== o[0]) { E.unblockObj(o, new Set([i])); o[0] = n; E.TS.chosen.add(n); E.blockObj(o); E.touch(); } }
    E.end(); E.ui.refreshInspector(); E.invalidate(true);
  }
  E.rotateSel = rotateSel;
  function onKey(ev) {
    const tag = ev.target && ev.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    const ctrl = ev.ctrlKey || ev.metaKey, k = ev.key;
    if (ctrl && k.toLowerCase() === 's') { ev.preventDefault(); E.save(); return; }
    if (ctrl && k.toLowerCase() === 'o') { ev.preventDefault(); E.ui.openMapList(); return; }
    if (typing) { if (k === 'Escape') ev.target.blur(); return; }
    if (!document.getElementById('modal').hidden) return;
    if (ctrl && k.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? E.redo() : E.undo(); return; }
    if (ctrl && k.toLowerCase() === 'y') { ev.preventDefault(); E.redo(); return; }
    if (!E.M) return;
    if (ctrl && k.toLowerCase() === 'c') { ev.preventDefault(); copySel(); return; }
    if (ctrl && k.toLowerCase() === 'v') { ev.preventDefault(); pasteAt(E.mouse.px, E.mouse.py); return; }
    if (ctrl && k.toLowerCase() === 'a') { ev.preventDefault(); E.sel.objs = new Set(E.M.objs.map((o, i) => i)); E.ui.refreshInspector(); E.invalidate(); return; }
    if (ctrl && k.toLowerCase() === 'd') { ev.preventDefault(); copySel(); const c = E.clip; if (c) { E.begin(); const sel = new Set(); for (const o of c) { const n = [o[0], o[1] + T, o[2] + T]; E.M.objs.push(n); sel.add(E.M.objs.length - 1); E.blockObj(n); } E.sel.objs = sel; E.touch(); E.end(); E.ui.refreshInspector(); E.invalidate(true); } return; }
    if (ctrl) return;
    if (k === ' ') { if (!spaceDown) { spaceDown = true; $('#stage').classList.add('pan'); } ev.preventDefault(); return; }
    const tools = { v: 'select', b: 'brush', o: 'object', e: 'erase', k: 'coll', n: 'event', m: 'mark', h: 'hand' };
    if (tools[k.toLowerCase()] && !ev.shiftKey) { E.ui.setTool(tools[k.toLowerCase()]); return; }
    if (k === 'Escape') {
      if (E.routeMode) { E.events.endRoute(); return; }
      if (E.tool !== 'select') { E.ui.setTool('select'); return; }
      if (E.sel.objs.size || E.sel.ev || E.sel.mark) { E.sel = { objs: new Set(), ev: null, mark: null }; E.ui.refreshInspector(); E.invalidate(); return; }
      E.ui.exit(); return;
    }
    if (k === 'Enter' && E.routeMode) { E.events.endRoute(); return; }
    if (k === 'Backspace' && E.routeMode) { E.events.routeClick(null, true); ev.preventDefault(); return; }
    if (k === 'Delete' || k === 'Backspace') {
      if (E.sel.objs.size) { E.begin(); E.deleteObjs([...E.sel.objs]); E.end(); E.ui.refreshInspector(); }
      else if (E.sel.ev) { E.events.remove(E.sel.ev); }
      else if (E.sel.mark) { E.ui.removeMark(); }
      ev.preventDefault(); return;
    }
    if (k.startsWith('Arrow')) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (E.sel.objs.size) { nudge(d[0], d[1], ev.shiftKey); ev.preventDefault(); } else { E.view.x += d[0] * 80 / E.view.z; E.view.y += d[1] * 80 / E.view.z; E.invalidate(); ev.preventDefault(); } return; }
    if (k.toLowerCase() === 'r') { rotateSel(ev.shiftKey ? -1 : 1); return; }
    if (k.toLowerCase() === 'g') { const c = $('#tGrid'); c.checked = !c.checked; E.invalidate(); return; }
    if (k.toLowerCase() === 'c') { const c = $('#tColl'); c.checked = !c.checked; E.invalidate(); return; }
    if (k.toLowerCase() === 'f') { E.fit(); return; }
    if (k === '+' || k === '=') { E.zoomTo(E.view.z * 1.25); return; }
    if (k === '-') { E.zoomTo(E.view.z / 1.25); return; }
    if (k === '0') { E.zoomTo(1); return; }
    if (k === '?') { E.ui.openHelp(); return; }
  }
  function onKeyUp(ev) { if (ev.key === ' ') { spaceDown = false; $('#stage').classList.remove('pan'); } }
  E.mouseLeave = () => { E.mouse.in = false; E.invalidate(); };

  E.initTools = () => {
    const cv = $('#cv');
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', E.mouseLeave);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); if (!E.M) return; const r = cv.getBoundingClientRect(); E.zoomTo(E.view.z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    window.addEventListener('keydown', e => { if (e.key === 'Alt') E.mouse.alt = true; }); window.addEventListener('keyup', e => { if (e.key === 'Alt') E.mouse.alt = false; });
    // Minikarte: Klick springt
    const mini = $('#mini'); mini.style.pointerEvents = 'auto';
    mini.addEventListener('pointerdown', e => { const r = $('#miniCv').getBoundingClientRect(), M = E.M, st = $('#stage'); const f = (px, py) => { E.view.x = (px - r.left) / r.width * M.w * T - st.clientWidth / E.view.z / 2; E.view.y = (py - r.top) / r.height * M.h * T - st.clientHeight / E.view.z / 2; E.invalidate(); }; f(e.clientX, e.clientY); const mv = ev => f(ev.clientX, ev.clientY), up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
  };
})();
