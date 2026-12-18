// Karten-Editor der Pixel Academy: Zustand, Laden, Verlauf (Rückgängig), Speichern.
// Daten: assets/map/world.json (alle Karten + Sprite-Bibliothek), assets/map/maps/_bundle.json (schon bearbeitete Karten, überschreiben world.json),
// assets/map/ts/<karte>.json + .png (Tileset je Karte), assets/map/lib/ (Vorschaubilder, Figuren). Format: tilepack.js und CLAUDE.md.
(function () {
  'use strict';
  const T = 16, MAPDIR = '../assets/map/', P = window.PpTilePack;
  const E = window.PPME = { T, P, MAPDIR, tool: 'select', view: { x: 0, y: 0, z: 2, phase: 2, dark: 0 }, hist: { undo: [], redo: [] }, dirty: false, sel: { objs: new Set(), ev: null }, ui: {} };
  const $ = (s, r) => (r || document).querySelector(s);
  E.$ = $;
  E.el = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const k in attrs || {}) { const v = attrs[k]; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); } for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
  const clone = o => JSON.parse(JSON.stringify(o));
  E.clone = clone;
  const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  E.b64 = b64; E.unb64 = unb64;

  // ───────── Meldungen ─────────
  let toastT = 0;
  E.toast = (msg, err, ms) => { const t = $('#toast'); t.textContent = msg; t.className = err ? 'err' : ''; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms || (err ? 6000 : 2600)); };
  E.hint = txt => { $('#stHint').textContent = txt || ''; };

  // ───────── Bilder ─────────
  const imgs = new Map();        // url -> { img, ok, px }
  let imgPx = 0;
  E.img = url => {           // geladenes Bild oder null (startet das Laden; zeichnet danach neu)
    let e = imgs.get(url);
    if (!e) {
      e = { img: new Image(), ok: false, bad: false, px: 0, t: 0 };
      e.p = new Promise(res => { e.img.onload = () => { e.ok = true; e.px = e.img.naturalWidth * e.img.naturalHeight; imgPx += e.px; trim(); res(e); E.invalidate(true); }; e.img.onerror = () => { e.bad = true; res(e); E.invalidate(true); }; });
      e.img.src = url; imgs.set(url, e);
    }
    e.t = performance.now();
    return e.ok ? e.img : null;
  };
  E.imgP = url => { E.img(url); return imgs.get(url).p.then(e => e.ok ? e.img : null); };
  function trim() {            // Arbeitsspeicher: höchstens ~90 Mio. Bildpunkte großer Blätter im Speicher
    if (imgPx < 90e6) return;
    const old = [...imgs.entries()].filter(([u, e]) => e.ok && !/lib\/|ground|\/ts\//.test(u)).sort((a, b) => a[1].t - b[1].t);
    for (const [u, e] of old) { if (imgPx < 60e6) break; imgPx -= e.px; imgs.delete(u); }
  }

  // ───────── Start ─────────
  E.boot = async function () {
    E.$('#empty').textContent = 'Lade Karten und Sprites …';
    const j = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
    const jo = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
    let D, lib, people, bundle, st, gdata, rt;
    try { [D, lib, people, bundle, st, gdata, rt] = await Promise.all([j(MAPDIR + 'world.json'), j(MAPDIR + 'lib/lib.json'), j(MAPDIR + 'lib/people.json'), jo(MAPDIR + 'maps/_bundle.json?v=' + Date.now()), jo('/api/mapedit/status'), jo(MAPDIR + 'lib/gamedata.json'), jo(MAPDIR + 'lib/runtime.json')]); }
    catch (e) { E.$('#empty').textContent = 'Konnte die Kartendaten nicht laden: ' + e.message; return; }
    // Laufzeit-Sprites (Stempel-Häuschen, Tafeln, Fähren-Teile, Möbel …): zusätzliche Namen hinter den Namen der world.json, Bilder aus lib/runtime.png.
    // Sie stehen in der Karte als xobjs (nach Namen); im Editor sind sie ganz normale Objekte (E.nBase = erste Laufzeit-Nummer).
    E.nBase = D.names.length; E.rt = rt || null; E.rtNames = new Set();
    if (rt && rt.sprites) {
      D.sheets.push({ id: 'runtime' }); const sh = D.sheets.length - 1; lib.t = lib.t || [];
      for (const [name, sp] of Object.entries(rt.sprites)) { const r = sp.row; D.names.push(name); const i = D.names.length - 1; const m = [sp.x, sp.y, sp.w, sp.h, r[0], r[1], r[2], r[3], r[4], r[5], r[6], sh]; m[12] = r[7] | 0; if (r[8] != null) m[13] = r[8]; D.ometa[i] = m; lib.t[i] = [sp.x, sp.y, sp.w, sp.h]; E.rtNames.add(name); }
      if (D.ometaP) for (const tab of D.ometaP) for (let i = E.nBase; i < D.names.length; i++) tab[i] = D.ometa[i];
    }
    D.__nBase = E.nBase;
    E.D = D; E.lib = lib; E.people = people; E.gamedata = gdata || {}; E.bundle = (bundle && bundle.maps) || {}; E.canSave = !!(st && st.canSave); E.commonEvents = (bundle && bundle.common && Array.isArray(bundle.common.events)) ? bundle.common.events : [];
    E.D.names.forEach((n, i) => { }); E.byName = new Map(D.names.map((n, i) => [n, i])); E.byName.nBase = E.nBase;
    E.invName = Object.fromEntries(Object.entries(D.decoIdx).map(([n, k]) => [k, n]));
    E.thumbs = E.img(MAPDIR + 'lib/thumbs.png');
    E.thumbsP = E.imgP(MAPDIR + 'lib/thumbs.png');
    E.origIds = new Set(Object.keys(D.maps));
    if (E.makeCommon) E.makeCommon();                                 // Karten aus world.json (die lassen sich nicht löschen/umbenennen)
    // Karten, die der Code des Spiels ganz umbaut oder erzeugt (Fähre, Wheelhouse, Küche, Waschküche, Bungalow 7, Domes): der Editor zeigt die gebackene Laufzeit-Fassung
    E.rtMaps = new Set();
    if (rt && rt.maps) for (const [id, v] of Object.entries(rt.maps)) { if (!E.bundle[id]) { D.maps[id] = JSON.parse(JSON.stringify(v.rec)); } E.rtMaps.add(id); E.origIds.add(id); }
    for (const id of Object.keys(E.bundle)) D.maps[id] = E.bundle[id];       // bearbeitete Karten gelten wie im Spiel
    E.ui.init();
    const q = new URLSearchParams(location.search).get('map') || localStorage.getItem('ppme.last');
    E.$('#empty').textContent = 'Wähle oben eine Karte (Strg+O).';
    if (q && D.maps[q]) E.open(q); else E.ui.openMapList();
  };

  // ───────── Karten ─────────
  E.mapInfo = id => D().maps[id];
  const D = () => E.D;
  E.isOutdoor = m => !m.inside || !!m.ship;
  E.mapList = (withVirtual) => Object.entries(E.D.maps).filter(([id, m]) => withVirtual || !m.virtual).map(([id, m]) => ({ id, name: m.name || id, inside: !!m.inside && !m.ship, out: m.out ? m.out[0] : null, edited: !!E.bundle[id], mine: !E.origIds.has(id) && !m.virtual, virtual: !!m.virtual, rtmap: !!(E.rtMaps && E.rtMaps.has(id)) && !E.bundle[id] }));

  /** Datensatz (wie in world.json) -> Karte mit Typed Arrays (terr, block, deco), ohne Ereignisse zu ergänzen */
  E.decode = rec => {
    const w = rec.w, h = rec.h, M = clone(rec);
    M.terr = typeof rec.terr === 'string' ? unb64(rec.terr) : Uint8Array.from(rec.terr);
    M.block = typeof rec.block === 'string' ? unb64(rec.block) : Uint8Array.from(rec.block);
    M.deco = typeof rec.deco === 'string' ? new Uint16Array(unb64(rec.deco).buffer) : Uint16Array.from(rec.deco);
    if (M.terr.length !== w * h || M.block.length !== w * h || M.deco.length !== w * h) throw new Error('Feldgrößen passen nicht');
    return M;
  };

  function model(id) {
    const rec = clone(E.D.maps[id]);
    const w = rec.w, h = rec.h;
    const M = rec;
    M.id = id;
    M.terr = typeof rec.terr === 'string' ? unb64(rec.terr) : Uint8Array.from(rec.terr);
    M.block = typeof rec.block === 'string' ? unb64(rec.block) : Uint8Array.from(rec.block);
    M.deco = typeof rec.deco === 'string' ? new Uint16Array(unb64(rec.deco).buffer) : Uint16Array.from(rec.deco);
    if (M.terr.length !== w * h || M.block.length !== w * h || M.deco.length !== w * h) throw new Error('Karte ' + id + ': Feldgrößen passen nicht');
    for (const o of M.xobjs || []) { const i = E.byName.get(o[0]); if (i != null) M.objs.push(o[3] ? [i, o[1], o[2], o[3]] : [i, o[1], o[2]]); else console.warn('Laufzeit-Sprite fehlt:', o[0]); }
    delete M.xobjs; M.rtHide = M.rtHide || [];
    M.events = M.events || [];
    M.places = M.places || []; M.exits = M.exits || {}; M.doors = M.doors || [];
    return M;
  }
  /** Karte als Datensatz wie in world.json (+ events, tileset) */
  E.record = () => {
    const M = E.M, r = {};
    for (const k of Object.keys(M)) { if (k === 'id' || k[0] === '_') continue; r[k] = M[k]; }
    { const base = [], xo = []; for (const o of M.objs) { if (o[0] >= E.nBase) xo.push(o[3] ? [E.D.names[o[0]], o[1], o[2], o[3]] : [E.D.names[o[0]], o[1], o[2]]); else base.push([o[0], o[1], o[2]]); } r.objs = base; if (xo.length) r.xobjs = xo; else delete r.xobjs; if (!r.rtHide || !r.rtHide.length) delete r.rtHide; }
    r.terr = b64(M.terr); r.block = b64(M.block); r.deco = b64(new Uint8Array(M.deco.buffer, M.deco.byteOffset, M.deco.byteLength));
    r.tileset = { obj: [...E.TS.chosen].filter(i => i < E.nBase).sort((a, b) => a - b).map(i => E.D.names[i]) };
    if (!r.events || !r.events.length) delete r.events;
    return clone(r);
  };

  E.open = async function (id, opts) {
    opts = opts || {};
    if (!opts.force && E.dirty && !(await E.ui.confirm('Ungespeicherte Änderungen verwerfen?', 'Die Karte „' + (E.M.name || E.M.id) + '“ hat Änderungen, die noch nicht gespeichert sind.', 'Verwerfen und öffnen'))) return;
    let M;
    try { M = model(id); } catch (e) { E.toast(e.message, true); return; }
    const ts = await fetch(MAPDIR + 'ts/' + id + '.json?v=' + (E.bundle[id] ? Date.now() : 1)).then(r => r.ok ? r.json() : null).catch(() => null);
    E.M = M; E.hist = { undo: [], redo: [] }; E.dirty = false; E.sel = { objs: new Set(), ev: null };
    E.TSsaved = ts;
    initTileset(ts);
    E.view.phase = 2; E.view.dark = 0; E.ui.setPhaseOptions();
    E.outdoor = E.isOutdoor(M);
    localStorage.setItem('ppme.last', id);
    history.replaceState(null, '', '?map=' + encodeURIComponent(id));
    E.ui.mapOpened(); E.fit(); E.invalidate(true); E.dirtyChanged();
    if (E.rtMaps && E.rtMaps.has(id) && !E.bundle[id]) E.toast('Laufzeit-Fassung: Diese Karte baut der Code des Spiels beim Start um. Du siehst das Ergebnis; Speichern legt es als eigene Karte fest (der Code-Umbau wird dann ersetzt).', false, 9000);
    const dr = readDraft(id);
    if (dr && !opts.noDraft) {
      const ok = await E.ui.confirm('Entwurf wiederherstellen?', 'Von dieser Karte gibt es einen nicht gespeicherten Entwurf vom ' + new Date(dr.t).toLocaleString('de-DE') + ' (z. B. nach einem Absturz oder Schließen des Fensters).', 'Entwurf laden', 'Verwerfen');
      if (ok) { applyRecord(dr.rec); E.dirty = true; E.dirtyChanged(); E.ui.mapOpened(); E.invalidate(true); } else clearDraft(id);
    }
  };

  function initTileset(ts) {
    const M = E.M, used = P.usedIdx(M, E.byName);
    const chosen = new Set();
    const names = (M.tileset && M.tileset.obj) || (ts && ts.obj) || [];
    for (const n of names) { const i = E.byName.get(n); if (i != null) chosen.add(i); }
    for (const i of used) chosen.add(i);
    const bg = ts && ts.bg ? ts.bg : P.bgOf(E.D, M);
    E.TS = { chosen, bgTiles: new Set(bg.tiles), bgTerr: new Set(bg.terrain), saved: ts, savedSig: ts ? sig(ts.obj) : null, bgSavedSig: JSON.stringify(bg) };
    // Karten ohne Tileset-Datei (neu) gelten als nicht gespeichert
  }
  const sig = names => names.slice().sort().join('|');
  /** sind die gewählten Sprites anders als im gespeicherten Tileset? */
  E.tilesetChanged = () => {
    const all = new Set(E.TS.chosen); for (const i of P.usedIdx(E.M, E.byName)) all.add(i);
    const want = [...all].filter(i => i < E.nBase).map(i => E.D.names[i]);
    const have = E.TS.saved ? E.TS.saved.obj.concat(E.TS.saved.dep || []) : null;
    if (!have) return true;
    const dep = new Set(P.companions(E.D, want).map(i => E.D.names[i]));
    return sig(want.concat([...dep])) !== sig(have);
  };

  // ───────── Zeichnen anfordern ─────────
  let rq = 0, gdirty = true;
  E.invalidate = ground => { if (ground) gdirty = true; if (!rq) rq = requestAnimationFrame(() => { rq = 0; E.render && E.render(gdirty); gdirty = false; }); };

  // ───────── Verlauf ─────────
  const snap = () => structuredClone({ M: E.M, ch: [...E.TS.chosen], bt: [...E.TS.bgTiles], tt: [...E.TS.bgTerr] });
  const restore = s => { E.M = s.M; E.TS.chosen = new Set(s.ch); E.TS.bgTiles = new Set(s.bt); E.TS.bgTerr = new Set(s.tt); E.sel = { objs: new Set(), ev: null }; E.outdoor = E.isOutdoor(E.M); };
  let pre = null, touched = false;
  E.begin = () => { if (!pre) { pre = snap(); touched = false; } };
  E.touch = () => { touched = true; };
  E.end = () => { if (!pre) return; if (touched) { E.hist.undo.push(pre); if (E.hist.undo.length > 150) E.hist.undo.shift(); E.hist.redo = []; markDirty(); } pre = null; touched = false; E.ui.histChanged(); };
  /** eine in sich abgeschlossene Änderung (Klick) */
  E.edit = fn => { E.begin(); fn(); E.touch(); E.end(); };
  E.undo = () => { if (!E.hist.undo.length || !E.M) return; E.hist.redo.push(snap()); restore(E.hist.undo.pop()); afterHist(); };
  E.redo = () => { if (!E.hist.redo.length || !E.M) return; E.hist.undo.push(snap()); restore(E.hist.redo.pop()); afterHist(); };
  function afterHist() { markDirty(); E.ui.mapOpened(true); E.ui.histChanged(); E.invalidate(true); }
  function markDirty() { E.dirty = true; E.dirtyChanged(); scheduleDraft(); E.invalidate(true); E.ui.refreshSides && E.ui.refreshSides(); }
  E.dirtyChanged = () => { $('#dirty').hidden = !E.dirty; $('#bSave').disabled = !E.M || !E.dirty; document.title = (E.dirty ? '● ' : '') + 'Karten-Editor – ' + (E.M ? E.M.name || E.M.id : 'Pixel Academy'); };
  /** Änderung ohne eigenen Verlaufseintrag (z. B. Texteingabe im Inspektor); wird zum Verlauf geschlagen, sobald endTyping() läuft */
  let typingT = 0;
  E.typing = () => { E.begin(); E.touch(); clearTimeout(typingT); typingT = setTimeout(E.end, 700); E.invalidate(true); };

  // ───────── Entwurf (localStorage) ─────────
  let draftT = 0;
  const dkey = id => 'ppme.draft.' + id;
  function scheduleDraft() { clearTimeout(draftT); draftT = setTimeout(() => { try { localStorage.setItem(dkey(E.M.id), JSON.stringify({ t: Date.now(), rec: E.record() })); } catch (e) { } }, 900); }
  function readDraft(id) { try { const d = JSON.parse(localStorage.getItem(dkey(id))); return d && d.rec ? d : null; } catch (e) { return null; } }
  function clearDraft(id) { try { localStorage.removeItem(dkey(id)); } catch (e) { } }
  function applyRecord(rec) {
    const id = E.M.id, keep = E.D.maps[id];
    E.D.maps[id] = rec; E.M = model(id); E.D.maps[id] = keep;
    initTileset(E.TSsaved); E.TS.chosen = new Set((rec.tileset && rec.tileset.obj || []).map(n => E.byName.get(n)).filter(i => i != null)); for (const i of P.usedIdx(E.M, E.byName)) E.TS.chosen.add(i);
    E.outdoor = E.isOutdoor(E.M);
  }
  window.addEventListener('beforeunload', e => { if (E.dirty) { e.preventDefault(); e.returnValue = ''; } });

  // ───────── Ansicht ─────────
  E.fit = () => {
    if (!E.M) return; const st = $('#stage'), W = st.clientWidth, H = st.clientHeight, mw = E.M.w * T, mh = E.M.h * T;
    const z = Math.max(0.25, Math.min(4, Math.floor(Math.min((W - 40) / mw, (H - 70) / mh) * 8) / 8)) || 1;
    E.view.z = z; E.view.x = mw / 2 - W / 2 / z; E.view.y = mh / 2 - H / 2 / z + 14 / z; E.ui.zoomChanged(); E.invalidate();
  };
  E.zoomTo = (z, cx, cy) => {
    const st = $('#stage'), v = E.view; z = Math.max(0.25, Math.min(8, z));
    if (cx == null) { cx = st.clientWidth / 2; cy = st.clientHeight / 2; }
    const wx = v.x + cx / v.z, wy = v.y + cy / v.z; v.z = z; v.x = wx - cx / z; v.y = wy - cy / z; E.ui.zoomChanged(); E.invalidate();
  };
  E.cellAt = (px, py) => [Math.floor(px / T), Math.floor(py / T)];
  E.inMap = (cx, cy) => cx >= 0 && cy >= 0 && cx < E.M.w && cy < E.M.h;

  // ───────── Tageszeit/Fassung ─────────
  E.version = () => {
    const v = E.view;
    if (E.outdoor) return P.PHASE_V[v.phase];
    return v.dark === 1 ? 'in_dusk' : v.dark === 2 ? 'in_night' : '';
  };
  E.groundFile = () => {
    const v = E.view, pal = E.D.palOf[v.phase];
    if (E.outdoor) return pal === 'day' ? 'ground.png' : 'ground_' + pal + '.png';
    return v.dark ? 'ground_in_' + (v.dark === 1 ? 'dusk' : 'night') + '.png' : 'ground.png';
  };

  // ───────── Sprites ─────────
  /** Zeile und Bild eines Sprites in der gezeigten Fassung: aus dem gespeicherten Tileset der Karte, sonst aus dem Gruppenblatt */
  E.sprite = idx => {
    const v = E.version(), ts = E.TS.saved;
    if (idx >= E.nBase) { const im = E.img(MAPDIR + 'lib/runtime' + (v === 'p4' || v === 'in_night' ? '_night' : '') + '.png'); return im ? { row: E.D.ometa[idx], img: im } : null; }   // Laufzeit-Sprites: eigenes Blatt, kein Tileset
    if (ts) {
      const rv = ts.rows[v] || (v.startsWith('in_') ? ts.rows[''] : null), r = rv && rv[idx];
      if (r) { const im = E.img(MAPDIR + 'ts/' + ts.id + (v ? '_' + v : '') + '.png?v=' + (E.TS.bust || 1)); if (im) return { row: r, img: im }; }
    }
    const row = P.legacyRow(E.D, idx, v); if (!row) return null;
    const im = E.img(MAPDIR + P.sheetFile(E.D, row, v));
    return im ? { row, img: im } : null;
  };

  // ───────── Speichern ─────────
  E.save = async function () {
    if (!E.M || !E.dirty && !E.forceSave) return;
    if (E.M.virtual) return E.saveCommon();
    const btn = $('#bSave'); btn.disabled = true;
    const id = E.M.id;
    try {
      const rec = E.record();
      const outdoor = E.outdoor, chosen = [...E.TS.chosen].filter(i => i < E.nBase).map(i => E.D.names[i]);
      const bgNow = { terrain: [...E.TS.bgTerr], tiles: [...E.TS.bgTiles].sort() };
      const { ts, jobs } = P.build(E.D, id, outdoor, chosen, bgNow);
      ts.bg = bgNow;
      const tsNew = E.tilesetChanged() || !E.TS.saved;
      const prog = txt => { E.toast(txt, false, 60000); };
      if (!E.canSave) throw Object.assign(new Error('Dieser Server speichert keine Karten (nur lokal oder mit PP_MAPEDIT=1).'), { nosave: true });
      let n = 0;
      const sheets = [];
      if (tsNew) {
        for (const v of Object.keys(jobs)) {
          prog('Setze Blatt ' + (++n) + '/' + Object.keys(jobs).length + ' zusammen …');
          sheets.push({ file: jobs[v].file, blob: await compose(jobs[v]) });
        }
      }
      let k = 0;
      for (const s of sheets) {                       // erst die Blätter, dann die Karte (die auf sie zeigt)
        prog('Lade Blatt ' + (++k) + '/' + sheets.length + ' hoch …');
        const rr = await fetch('/api/mapedit/sheet/' + encodeURIComponent(s.file), { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: s.blob });
        if (!rr.ok) throw new Error('Blatt ' + s.file + ': ' + rr.status + ' ' + (await rr.text()).slice(0, 160));
      }
      prog('Speichere Karte …');
      const r = await fetch('/api/mapedit/map/' + encodeURIComponent(id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ map: rec, tileset: tsNew ? ts : null }) });
      if (!r.ok) throw new Error('Server: ' + r.status + ' ' + (await r.text()).slice(0, 200));
      E.bundle[id] = rec; E.D.maps[id] = clone(rec);
      if (tsNew) { E.TSsaved = ts; E.TS.saved = ts; E.TS.bust = Date.now(); for (const u of [...imgs.keys()]) if (u.includes('/ts/' + id)) { imgs.delete(u); } }
      E.dirty = false; E.forceSave = false; E.dirtyChanged(); clearDraft(id); E.ui.mapListDirty = true;
      E.toast('Gespeichert: ' + (E.M.name || id) + (tsNew ? ' (Tileset neu gebaut)' : ''));
      E.invalidate(true); E.ui.mapOpened(true);
    } catch (e) {
      console.error(e); btn.disabled = false;
      E.ui.saveFailed(e);
    }
  };
  async function compose(job) {
    const cv = document.createElement('canvas'); cv.width = job.w; cv.height = job.h;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const byFile = {};
    for (const b of job.blits) (byFile[b.file] || (byFile[b.file] = [])).push(b);
    for (const f of Object.keys(byFile)) {
      const im = await E.imgP(MAPDIR + f);
      if (!im) throw new Error('Quellblatt fehlt: ' + f);
      for (const b of byFile[f]) g.drawImage(im, b.src[0], b.src[1], b.src[2], b.src[3], b.dst[0], b.dst[1], b.src[2], b.src[3]);
    }
    return await new Promise(res => cv.toBlob(res, 'image/png'));
  }
  E._compose = compose;
  /** Notausgang: Karte (und Tileset-Auswahl) als Datei */
  E.download = () => {
    const rec = E.record(), blob = new Blob([JSON.stringify(rec)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = E.M.id + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
})();
