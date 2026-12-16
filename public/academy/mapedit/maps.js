// Karten-Editor: neue Karten anlegen und Ziel-Picker (Karte + Feld wählen, z. B. für Teleport-Befehle und Ausgänge).
// Neue Karten leben bis zum Speichern nur im Editor (E.D.maps); beim Speichern landen sie wie bearbeitete Karten in maps/_bundle.json und
// bekommen ein eigenes Tileset. Das Spiel nimmt jede Karte aus dem Bündel auf – auch solche, die world.json nicht kennt.
(function () {
  'use strict';
  const E = window.PPME, T = E.T, el = E.el, $ = E.$, ui = E.ui;
  const row = (label, ...c) => el('div', { class: 'row' }, el('label', {}, label), ...c);
  const slug = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
  const byName = n => E.D.decoIdx[n];
  const sortedMaps = () => E.mapList().sort((a, b) => a.name.localeCompare(b.name));

  // ───────── Vorschau einer beliebigen Karte (Boden + Objekte, Tageslicht) ─────────
  /** zeichnet Karte id (Datensatz aus E.D.maps, die geöffnete Karte in ihrem aktuellen Stand) in ein neues Canvas; liefert { cv, M } */
  async function preview(id) {
    const rec = E.M && E.M.id === id ? E.record() : E.D.maps[id]; if (!rec) return null;
    const M = E.decode(rec), cv = document.createElement('canvas');
    const gimg = await E.imgP(E.MAPDIR + 'ground.png'); if (!gimg) return null;
    E.paintGround(M, cv, gimg);
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const P = E.P, list = (M.objs || []).map((o, i) => ({ o, i, r: E.D.ometa[o[0]] })).filter(x => x.r);
    const flat = list.filter(x => x.r[6]), rest = list.filter(x => !x.r[6]).sort((a, b) => a.o[2] - b.o[2] || a.i - b.i);
    for (const { o } of flat.concat(rest)) {
      const row = P.legacyRow(E.D, o[0], ''); if (!row) continue;
      const im = await E.imgP(E.MAPDIR + P.sheetFile(E.D, row, '')); if (!im) continue;
      g.drawImage(im, row[0], row[1], row[2], row[3], o[1] - row[8], o[2] - row[3] + (row[12] | 0), row[2], row[3]);
    }
    return { cv, M };
  }

  /**
   * Fenster „Ziel wählen“: Karte aus der Liste, Feld per Klick.
   * opts: { title, map, x, y, only (nur diese Karte), okLabel, hint } → Promise<{ map, x, y } | null>
   */
  E.pickTarget = (opts) => new Promise(resolve => {
    opts = opts || {};
    let map = opts.map || (E.M && E.M.id), cell = opts.x != null ? [opts.x | 0, opts.y | 0] : null, scale = 1, view = null, token = 0;
    const done = v => { ui.closeModal(); resolve(v); };
    const q = el('input', { class: 'search', placeholder: 'Karte suchen …', style: 'margin:0' });
    const list = el('div', { class: 'maplist', style: 'overflow:auto;flex:1;min-height:120px;border:2px solid var(--line)' });
    const scroll = el('div', { style: 'overflow:auto;flex:1;background:#08060c;border:2px solid var(--line);position:relative;min-height:240px' });
    const stage = el('div', { style: 'position:relative;display:inline-block;margin:6px' });
    const cvHolder = el('div', { style: 'position:relative' }), mark = el('div', { style: 'position:absolute;pointer-events:none;border:2px solid #fbc86a;box-shadow:0 0 0 1px #08060c;box-sizing:border-box;display:none' });
    stage.append(cvHolder, mark); scroll.append(stage);
    const info = el('div', { class: 'muted', style: 'flex:1' }), okB = el('button', { class: 'btn primary', disabled: !cell }, opts.okLabel || 'Dieses Feld wählen');
    const place = () => {
      if (!view || !cell) { mark.style.display = 'none'; okB.disabled = true; info.textContent = 'Klicke auf ein Feld der Karte.'; return; }
      const [x, y] = cell, ok = x >= 0 && y >= 0 && x < view.M.w && y < view.M.h; mark.style.display = ok ? 'block' : 'none';
      mark.style.cssText += ';left:' + x * T * scale + 'px;top:' + y * T * scale + 'px;width:' + T * scale + 'px;height:' + T * scale + 'px';
      const blocked = ok && view.M.block[y * view.M.w + x];
      okB.disabled = !ok; info.textContent = (E.D.maps[map].name || map) + ' · Feld ' + x + ' / ' + y + (blocked ? ' – Achtung: dieses Feld ist gesperrt (Kollision)' : '');
    };
    const show = async () => {
      const my = ++token; cvHolder.textContent = ''; info.textContent = 'Lade Vorschau …'; view = null; place();
      const v = await preview(map); if (my !== token || !v) return; view = v;
      v.cv.style.cssText = 'image-rendering:pixelated;display:block;width:' + v.cv.width * scale + 'px;height:' + v.cv.height * scale + 'px;cursor:crosshair';
      // gesperrte Felder rot
      const g = v.cv.getContext('2d'); g.fillStyle = 'rgba(157,52,47,0.45)'; for (let y = 0; y < v.M.h; y++) for (let x = 0; x < v.M.w; x++) if (v.M.block[y * v.M.w + x]) g.fillRect(x * T, y * T, T, T);
      v.cv.addEventListener('click', e => { const r = v.cv.getBoundingClientRect(); cell = [Math.floor((e.clientX - r.left) / (T * scale)), Math.floor((e.clientY - r.top) / (T * scale))]; place(); });
      v.cv.addEventListener('dblclick', () => { if (!okB.disabled) go(); });
      v.cv.addEventListener('mousemove', e => { const r = v.cv.getBoundingClientRect(); $('#pkPos') && ($('#pkPos').textContent = Math.floor((e.clientX - r.left) / (T * scale)) + ' / ' + Math.floor((e.clientY - r.top) / (T * scale))); });
      cvHolder.append(v.cv);
      scale = scale || 1; place();
    };
    const zoomIn = () => { scale = Math.min(4, scale * 2); show(); }, zoomOut = () => { scale = Math.max(0.5, scale / 2); show(); };
    const go = () => { if (cell && view) done({ map, x: cell[0], y: cell[1] }); };
    okB.addEventListener('click', go);
    const draw = () => {
      list.textContent = ''; const s = q.value.trim().toLowerCase();
      for (const m of sortedMaps()) {
        if (opts.only && m.id !== opts.only) continue; if (s && !m.id.toLowerCase().includes(s) && m.name.toLowerCase().includes(s) === false) continue;
        list.append(el('div', { class: 'li' + (m.id === map ? ' on' : ''), onclick: () => { map = m.id; cell = null; scale = E.D.maps[m.id].w > 40 ? 0.5 : 1; draw(); show(); } }, el('span', {}, m.name), el('small', {}, m.id)));
      }
    };
    q.addEventListener('input', draw);
    const spawnB = el('button', { class: 'btn small', title: 'Den Startpunkt der gewählten Karte nehmen', onclick: () => { const sp = E.D.maps[map] && (E.M && E.M.id === map ? E.M.spawn : E.D.maps[map].spawn); if (sp) { cell = [sp[0], sp[1]]; place(); } else E.toast('Diese Karte hat keinen Startpunkt.', true); } }, 'Startpunkt');
    const left = el('div', { style: 'width:230px;display:flex;flex-direction:column;gap:6px' }, opts.only ? null : q, opts.only ? null : list);
    const right = el('div', { style: 'flex:1;display:flex;flex-direction:column;gap:6px;min-width:0' },
      el('div', { class: 'row' }, el('b', {}, opts.hint || 'Feld wählen'), el('span', { class: 'grow' }), el('span', { class: 'muted' }, 'Maus: '), el('span', { id: 'pkPos', class: 'muted' }, '–'), spawnB, el('button', { class: 'btn small sq', onclick: zoomOut }, '−'), el('button', { class: 'btn small sq', onclick: zoomIn }, '+')), scroll);
    const w = ui.win(opts.title || 'Ziel wählen', el('div', { style: 'display:flex;gap:10px;height:100%' }, left, right), [info, el('button', { class: 'btn', onclick: () => done(null) }, 'Abbrechen'), okB]);
    ui.openModal(w, { esc: () => done(null) });
    w.style.cssText = 'width:min(1100px,96vw);height:min(760px,90vh)'; w.querySelector('.body').style.cssText = 'flex:1;min-height:0;display:flex';
    if (!E.D.maps[map]) map = Object.keys(E.D.maps)[0];
    scale = E.D.maps[map].w > 40 ? 0.5 : 1; draw(); show();
  });

  // ───────── Neue Karte ─────────
  const wallStyles = () => Object.keys(E.D.decoIdx).map(n => /^w_(.+)_top$/.exec(n)).filter(m => m && !/_door_/.test(m[0]) && E.D.decoIdx['w_' + m[1] + '_base'] != null).map(m => m[1]).sort();
  const floorStyles = () => Object.keys(E.D.decoIdx).filter(n => /^f_/.test(n) && !/_(sl|s|l)$/.test(n) && n !== 'f_mat').sort();
  const WALL_DE = { plaster: 'Putz', wood: 'Holz', stone: 'Stein', brick: 'Backstein', white: 'Weiß', rockw: 'Fels' };

  /** Datensatz eines leeren Innenraums: Wände (Rand + zwei Reihen oben), Boden mit Schattenkanten, Fußmatte unten */
  function indoorRecord(w, h, wall, floor, spawnX) {
    const D = E.D.decoIdx, n = w * h, terr = new Uint8Array(n).fill(15), block = new Uint8Array(n).fill(1), deco = new Uint16Array(n);
    const cap = D.w_cap, capm = D.w_capm, top = D['w_' + wall + '_top'], base = D['w_' + wall + '_base'], mat = D.f_mat;
    const hasS = D[floor + '_s'] != null, hasL = D[floor + '_l'] != null, hasSL = D[floor + '_sl'] != null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; let k, b = 1;
      if (x === 0 || x === w - 1) k = capm;
      else if (y === 0) k = cap;
      else if (y === 1) k = top;
      else if (y === 2) k = base;
      else if (y === h - 1) { if (x === spawnX || x === spawnX + 1) { k = mat; b = 0; } else k = capm; }
      else {
        const up = y === 3, left = x === 1; b = 0;
        k = D[floor + (up && left && hasSL ? '_sl' : up && hasS ? '_s' : left && hasL ? '_l' : '')];
      }
      deco[i] = k; block[i] = b;
    }
    return { w, h, terr, block, deco, spawn: [spawnX, h - 2] };
  }
  function outdoorRecord(w, h, terrName) {
    const t = Math.max(0, E.D.terrains.indexOf(terrName)), n = w * h, terr = new Uint8Array(n).fill(t), block = new Uint8Array(n), deco = new Uint16Array(n);
    if (t < 2) block.fill(1);
    return { w, h, terr, block, deco };
  }
  const enc = rec => Object.assign({}, rec, { terr: E.b64(rec.terr), block: E.b64(rec.block), deco: E.b64(new Uint8Array(rec.deco.buffer, rec.deco.byteOffset, rec.deco.byteLength)) });

  E.openNewMap = async function (st) {
    if (E.M && E.dirty && !(await ui.confirm('Neue Karte anlegen?', 'Die geöffnete Karte hat ungespeicherte Änderungen. Sie bleiben als Entwurf im Browser erhalten.', 'Weiter', 'Abbrechen'))) return;
    st = st || { name: '', id: '', idEdited: false, type: 'in', w: 15, h: 10, wall: 'wood', floor: 'f_wood0', terr: 'grass', from: '', out: null };
    const body = el('div', { style: 'display:flex;flex-direction:column;gap:8px;width:min(560px,92vw)' });
    const nameI = el('input', { type: 'text', value: st.name, placeholder: 'z. B. Kapitäns-Kajüte' }), idI = el('input', { type: 'text', value: st.id, placeholder: 'wird aus dem Namen gebildet' });
    const err = el('div', { style: 'color:#ef9a8c;min-height:1.2em' });
    const wI = el('input', { type: 'number', value: st.w, min: 5, max: 200 }), hI = el('input', { type: 'number', value: st.h, min: 6, max: 200 });
    const typeSeg = el('div', { class: 'tabs' }, [['in', 'Innenraum'], ['out', 'Außenkarte']].map(([k, l]) => el('button', { class: st.type === k ? 'on' : '', onclick: () => { grab(); st.type = k; if (k === 'out' && st.w < 20) { st.w = 40; st.h = 30; } if (k === 'in' && st.w > 40) { st.w = 15; st.h = 10; } E.openNewMap(st); } }, l)));
    const wallS = el('select', {}, wallStyles().map(w => el('option', { value: w }, (WALL_DE[w] || w.replace(/_/g, ' '))))), floorS = el('select', {}, floorStyles().map(f => el('option', { value: f }, f.slice(2).replace(/_/g, ' '))));
    wallS.value = st.wall; floorS.value = st.floor;
    const terrS = el('select', {}, E.D.terrains.filter(t => t !== 'void').map(t => el('option', { value: t }, t))); terrS.value = st.terr;
    const fromS = el('select', {}, el('option', { value: '' }, 'Leer (nach Typ, Größe und Stil)'), ...sortedMaps().map(m => el('option', { value: m.id }, 'Kopie von: ' + m.name + ' (' + m.id + ')'))); fromS.value = st.from;
    const outBtn = el('button', { class: 'btn small', onclick: async () => { grab(); ui.closeModal(); const r = await E.pickTarget({ title: 'Wohin führt der Ausgang des Raums?', hint: 'Das Feld draußen, an dem man wieder erscheint (z. B. vor der Tür).', okLabel: 'Dieses Feld wählen', map: st.out ? st.out[0] : undefined, x: st.out ? st.out[1] : undefined, y: st.out ? st.out[2] : undefined }); if (r) st.out = [r.map, r.x, r.y]; E.openNewMap(st); } }, st.out ? 'Ändern …' : 'Wählen …');
    const grab = () => { st.name = nameI.value; st.id = idI.value; st.w = +wI.value | 0; st.h = +hI.value | 0; st.wall = wallS.value; st.floor = floorS.value; st.terr = terrS.value; st.from = fromS.value; };
    nameI.addEventListener('input', () => { if (!st.idEdited) idI.value = slug(nameI.value); });
    idI.addEventListener('input', () => { st.idEdited = true; idI.value = idI.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'); });
    const copying = !!st.from;
    body.append(row('Name', nameI), row('ID', idI, el('span', { class: 'muted', style: 'flex:none' }, 'a–z, 0–9, _')),
      row('Art', typeSeg), el('div', { class: 'row' }, el('label', {}, 'Vorlage'), fromS));
    fromS.addEventListener('change', () => { grab(); E.openNewMap(st); });
    if (!copying) {
      body.append(row('Größe', wI, el('span', {}, '×'), hI, el('span', { class: 'muted', style: 'flex:none' }, 'Felder')));
      if (st.type === 'in') body.append(row('Wände', wallS), row('Boden', floorS), el('div', { class: 'row' }, el('label', {}, 'Ausgang'), el('span', { style: 'flex:1' }, st.out ? (E.D.maps[st.out[0]] ? E.D.maps[st.out[0]].name : st.out[0]) + ' · ' + st.out[1] + '/' + st.out[2] : 'noch keiner'), outBtn),
        el('div', { class: 'muted' }, 'Wer unten über die Fußmatte hinausläuft, kommt an den Ausgang. Ohne Ausgang erreicht man den Raum nur per Teleport und kann ihn nur per Teleport verlassen.'));
      else body.append(row('Gelände', terrS), el('div', { class: 'muted' }, 'Außenkarten starten als Fläche aus einem Gelände. Wege, Wasser und Gebäude malst du danach mit den Werkzeugen. Zu anderen Karten verbindest du sie mit Teleport-Events oder in „Marken“ mit Türen.'));
    } else body.append(el('div', { class: 'muted' }, 'Die neue Karte wird eine vollständige Kopie (Boden, Objekte, Events, Tileset); Türen und Orte zeigen weiter dorthin, wohin sie zeigten – prüfe sie danach.'));
    body.append(err);
    const ok = () => {
      grab(); const id = st.id || slug(st.name);
      if (!st.name.trim()) { err.textContent = 'Bitte gib einen Namen ein.'; return; }
      if (!/^[a-z0-9_]{1,64}$/.test(id)) { err.textContent = 'Die ID darf nur a–z, 0–9 und _ enthalten.'; return; }
      if (E.D.maps[id]) { err.textContent = 'Es gibt schon eine Karte mit der ID „' + id + '“.'; return; }
      if (!copying && (st.w < 5 || st.h < 6 || st.w > 200 || st.h > 200)) { err.textContent = 'Größe: Breite 5–200, Höhe 6–200.'; return; }
      ui.closeModal(); createMap(id, st);
    };
    ui.openModal(ui.win('Neue Karte anlegen', body, [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: ui.closeModal }, 'Abbrechen'), el('button', { class: 'btn primary', onclick: ok }, 'Anlegen')]), { esc: ui.closeModal, enter: ok });
    setTimeout(() => nameI.focus(), 30);
  };

  async function createMap(id, st) {
    let rec;
    if (st.from) {
      rec = JSON.parse(JSON.stringify(E.D.maps[st.from])); rec.name = st.name.trim();
      const ts = await fetch(E.MAPDIR + 'ts/' + st.from + '.json').then(r => r.ok ? r.json() : null).catch(() => null);
      const srcRec = E.M && E.M.id === st.from ? E.record() : null;
      rec.tileset = { obj: srcRec ? srcRec.tileset.obj : (rec.tileset && rec.tileset.obj) || (ts && ts.obj) || [] };
      for (const e of rec.events || []) delete e.__map;
    } else if (st.type === 'in') {
      const sx = Math.max(1, Math.min(st.w - 3, Math.floor((st.w - 2) / 2)));
      rec = enc(indoorRecord(st.w, st.h, st.wall, st.floor, sx)); Object.assign(rec, { name: st.name.trim(), objs: [], places: [], exits: {}, doors: [], inside: true });
      if (st.out) rec.out = st.out.slice();
    } else {
      rec = enc(outdoorRecord(st.w, st.h, st.terr)); Object.assign(rec, { name: st.name.trim(), objs: [], places: [], exits: {}, doors: [], spots: [], grid: null, spawn: [Math.floor(st.w / 2), Math.floor(st.h / 2)] });
    }
    E.D.maps[id] = rec; E.newMaps = E.newMaps || new Set(); E.newMaps.add(id);
    await E.open(id, { force: true, noDraft: true });
    E.forceSave = true; E.dirty = true; E.dirtyChanged();
    // Sofort einmal speichern: die Karte existiert dann dauerhaft (Datei, Tileset, Bündel), auch wenn der Editor gleich zugeht
    if (E.canSave) { await E.save(); }
    else E.toast('Karte „' + rec.name + '“ angelegt – dieser Server speichert nicht; sie bleibt nur als Entwurf im Browser.', true, 6000);
  }
  /** Verweise anderer Karten auf die Karte id: [{ map, what }] (Türen, Ränder, Ausgänge, Event-Befehle) */
  E.refsTo = id => {
    const out = [];
    for (const [k, m] of Object.entries(E.D.maps)) {
      if (k === id) continue;
      for (const d of m.doors || []) if (d && d[2] === id) out.push({ map: k, what: 'Tür' });
      for (const [dir, v] of Object.entries(m.exits || {})) if (v === id) out.push({ map: k, what: 'Rand ' + dir });
      if (m.out && m.out[0] === id) out.push({ map: k, what: 'Ausgang' });
      const walk = x => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') for (const key of Object.keys(x)) { if (key === 'map' && x[key] === id) out.push({ map: k, what: 'Event-Befehl' }); else walk(x[key]); } };
      walk(m.events);
    }
    return out;
  };
  E.deleteMap = async () => {
    const M = E.M, id = M.id;
    if (E.origIds.has(id)) { E.toast('Das ist eine Originalkarte des Spiels – sie bleibt. (Änderungen lassen sich per Git zurücknehmen.)', true, 5000); return; }
    const refs = E.refsTo(id), names = [...new Set(refs.map(r => (E.D.maps[r.map].name || r.map)))];
    const ok = await ui.confirm('Karte „' + (M.name || id) + '“ löschen?', 'Die Karte samt Tileset wird vom Server entfernt.' + (refs.length ? '\n\nAchtung: ' + refs.length + ' Verweis(e) in ' + names.slice(0, 6).join(', ') + (names.length > 6 ? ' …' : '') + ' zeigen auf sie (Teleports, Türen, Ränder) und laufen dann ins Leere. Prüfe sie danach.' : '') + '\n\nDas lässt sich nicht rückgängig machen.', 'Löschen', 'Abbrechen');
    if (!ok) return;
    if (E.canSave && E.bundle[id]) {
      const r = await fetch('/api/mapedit/map/' + encodeURIComponent(id), { method: 'DELETE' });
      if (!r.ok) { E.toast('Löschen fehlgeschlagen: ' + ((await r.json().catch(() => ({}))).error || r.status), true, 6000); return; }
    }
    delete E.D.maps[id]; delete E.bundle[id]; E.newMaps && E.newMaps.delete(id); E.dirty = false; E.forceSave = false;
    try { localStorage.removeItem('ppme.draft.' + id); } catch (e) { }
    E.toast('Karte gelöscht.');
    const next = E.D.maps.campus_core ? 'campus_core' : Object.keys(E.D.maps)[0];
    await E.open(next, { force: true }); E.ui.mapListDirty = true;
  };
  E.renameMapId = async () => {
    const M = E.M, id = M.id;
    if (E.origIds.has(id)) { E.toast('Originalkarten behalten ihre Kennung, weil Geschichte und Orte darauf verweisen. Den Namen kannst du ändern.', true, 6000); return; }
    if (E.dirty && !(await ui.confirm('Erst speichern?', 'Die Kennung lässt sich nur ändern, wenn nichts Ungespeichertes offen ist. Jetzt speichern und fortfahren?', 'Speichern und weiter', 'Abbrechen'))) return;
    if (E.dirty) await E.save();
    const inp = el('input', { type: 'text', value: id, style: 'width:100%' }), err = el('div', { style: 'color:#ef9a8c;min-height:1.2em' });
    const go = async () => {
      const to = inp.value.trim();
      if (!/^[a-z0-9_]{1,64}$/.test(to)) { err.textContent = 'Nur a–z, 0–9 und _.'; return; }
      if (to === id) { ui.closeModal(); return; }
      if (E.D.maps[to]) { err.textContent = 'Diese Kennung gibt es schon.'; return; }
      const r = await fetch('/api/mapedit/rename/' + encodeURIComponent(id), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { err.textContent = j.error || ('Fehler ' + r.status); return; }
      ui.closeModal(); E.dirty = false; try { localStorage.setItem('ppme.last', to); } catch (e) { }
      location.href = location.pathname + '?map=' + encodeURIComponent(to);
    };
    ui.openModal(ui.win('Kennung ändern', el('div', { style: 'display:flex;flex-direction:column;gap:8px;width:min(440px,90vw)' }, el('div', { class: 'muted' }, 'Die Kennung (ID) steckt in Dateinamen und Verweisen. Alle Teleports, Türen, Ränder und Ausgänge in deinen gespeicherten Karten werden mitgezogen (' + E.refsTo(id).length + ' gefunden).'), inp, err),
      [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: ui.closeModal }, 'Abbrechen'), el('button', { class: 'btn primary', onclick: go }, 'Umbenennen')]), { esc: ui.closeModal, enter: go });
    setTimeout(() => { inp.focus(); inp.select(); }, 30);
  };
  // ───────── Testen im Spiel ─────────
  /** Spielt die gespeicherte Karte im echten Spiel (Duelle laufen echt): o = { x, y, run: { ev, page } }; speichert vorher, falls nötig */
  E.playtest = async (o) => {
    o = o || {};
    if (window.parent === window) { E.toast('Testen geht nur im Spiel: Hauptmenü, viermal die 3.', true, 5000); return; }
    if (!E.M) return;
    if ((E.dirty || E.forceSave)) {
      if (!E.canSave) { E.toast('Dieser Server speichert nicht – zum Testen müsste die Karte gespeichert sein.', true, 6000); return; }
      if (!(await ui.confirm('Erst speichern?', 'Das Spiel lädt die gespeicherte Karte. Jetzt speichern und testen?', 'Speichern und testen', 'Abbrechen'))) return;
      await E.save(); if (E.dirty) return;
    }
    const M = E.M, sp = M.spawn || [Math.floor(M.w / 2), Math.floor(M.h / 2)];
    const st = o.x != null ? { x: o.x, y: o.y } : { x: sp[0], y: sp[1] };
    const base = localStorage.getItem('ppme.testbase') || 'save';
    try { localStorage.setItem('ppme.last', M.id); } catch (e) { }
    window.parent.postMessage({ type: 'mapedit-test', test: { map: M.id, x: st.x, y: st.y, base, run: o.run ? { map: M.id, ev: o.run.ev, page: o.run.page | 0 } : null } }, '*');
  };
  E.openPlaytest = async (at) => {
    const M = E.M; if (!M) return;
    const sp = M.spawn || [Math.floor(M.w / 2), Math.floor(M.h / 2)], o = at || { x: sp[0], y: sp[1] };
    const base = el('select', {}, el('option', { value: 'save' }, 'Kopie meines Spielstands (Fortschritt bleibt unberührt)'), el('option', { value: 'test' }, 'Teststand: Tag 5, nach dem Unterricht')); base.value = localStorage.getItem('ppme.testbase') || 'save';
    base.addEventListener('change', () => localStorage.setItem('ppme.testbase', base.value));
    const nx = el('input', { type: 'number', value: o.x, min: 0, max: M.w - 1, style: 'width:64px;flex:none' }), ny = el('input', { type: 'number', value: o.y, min: 0, max: M.h - 1, style: 'width:64px;flex:none' });
    nx.addEventListener('input', () => { o.x = +nx.value || 0; }); ny.addEventListener('input', () => { o.y = +ny.value || 0; });
    const pk = el('button', { class: 'btn small', onclick: async () => { const r = await E.pickTarget({ only: M.id, map: M.id, x: o.x, y: o.y, title: 'Startfeld wählen', hint: 'Hier startet der Test.' }); E.openPlaytest(r ? { x: r.x, y: r.y } : o); } }, 'Auf Karte wählen …');
    const cell = el('div', { class: 'row' }, el('label', {}, 'Startfeld'), nx, ny, pk);
    const go = () => { ui.closeModal(); E.playtest({ x: o.x, y: o.y }); };
    ui.openModal(ui.win('Karte im Spiel testen', el('div', { style: 'display:flex;flex-direction:column;gap:8px;width:min(520px,92vw)' },
      el('div', { class: 'muted' }, 'Das echte Spiel startet auf „' + (M.name || M.id) + '“ am gewählten Feld – mit echten Duellen, Gesprächen, Ton. Der Test läuft auf einer Kopie; nichts davon landet in deinem Spielstand. „Back to editor“ oben im Spiel führt hierher zurück.'),
      cell, el('div', { class: 'row' }, el('label', {}, 'Spielstand'), base)),
      [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: ui.closeModal }, 'Abbrechen'), el('button', { class: 'btn primary', onclick: go }, '▶ Testen')]), { esc: ui.closeModal, enter: go });
  };
  // ───────── Fundus: gemeinsame Ereignisse (als Pseudo-Karte „_common“) ─────────
  // Vorlagen und Aufrufziele für alle Karten (Befehl „Event aufrufen“, Erben per „use“). Sie leben nicht auf einer Karte; der Editor zeigt sie
  // auf einer kleinen leeren Fläche, damit alle Werkzeuge (Events, Inspektor, Befehle, Verlauf) wie gewohnt gehen. Gespeichert wird in
  // maps/_bundle.json › common (PUT /api/mapedit/common).
  E.makeCommon = () => {
    const rec = enc(indoorRecord(16, 10, 'wood', 'f_wood0', 7));
    Object.assign(rec, { name: 'Gemeinsame Events (Fundus)', objs: [], places: [], exits: {}, doors: [], inside: true, virtual: true, events: JSON.parse(JSON.stringify(E.commonEvents || [])) });
    delete rec.spawn; E.D.maps._common = rec;
  };
  E.saveCommon = async () => {
    const btn = document.querySelector('#bSave'); btn.disabled = true;
    try {
      if (!E.canSave) throw Object.assign(new Error('Dieser Server speichert nicht (nur lokal oder mit PP_MAPEDIT=1).'), { nosave: true });
      const events = JSON.parse(JSON.stringify(E.M.events || [])); for (const e of events) delete e.__map;
      const r = await fetch('/api/mapedit/common', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ events }) });
      if (!r.ok) throw new Error('Server: ' + r.status + ' ' + ((await r.text()).slice(0, 200)));
      E.commonEvents = events; E.D.maps._common.events = JSON.parse(JSON.stringify(events));
      E.dirty = false; E.forceSave = false; E.dirtyChanged(); E.toast('Gespeichert: Gemeinsame Events (' + events.length + ')');
    } catch (e) { console.error(e); btn.disabled = false; ui.saveFailed(e); }
  };
  E.isNewMap = id => !!(E.newMaps && E.newMaps.has(id) && !E.bundle[id]);
})();
