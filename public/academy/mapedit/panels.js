// Karten-Editor: Oberfläche – Kopfleiste, linke Tileset-Listen (mit +), Optionsleiste, Inspektor, Fenster (Kartenliste, Größe, Hilfe).
(function () {
  'use strict';
  const E = window.PPME, T = E.T, el = E.el, $ = E.$, ui = E.ui;
  let curObjFam = null, curBgFam = null, objFilter = '';

  // ───────── Fenster ─────────
  let modalKeys = null;
  ui.openModal = (win, keys) => { const m = $('#modal'); m.textContent = ''; m.append(win); m.hidden = false; modalKeys = keys || {}; m.onmousedown = e => { if (e.target === m && modalKeys.esc) modalKeys.esc(); }; };
  ui.closeModal = () => { const m = $('#modal'); m.hidden = true; m.textContent = ''; modalKeys = null; };
  window.addEventListener('keydown', e => {
    if (!modalKeys || $('#modal').hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); modalKeys.esc && modalKeys.esc(); }
    else if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && modalKeys.enter) { e.preventDefault(); modalKeys.enter(); }
  }, true);
  const win = ui.win = (title, body, footer, cls) => el('div', { class: 'win ' + (cls || '') }, el('header', {}, el('h2', {}, title)), el('div', { class: 'body' }, body), footer ? el('footer', {}, footer) : null);
  ui.confirm = (title, text, okLabel, cancelLabel) => new Promise(res => {
    const done = v => { ui.closeModal(); res(v); };
    ui.openModal(win(title, el('div', { style: 'max-width:460px;white-space:pre-wrap' }, text), [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: () => done(false) }, cancelLabel || 'Abbrechen'), el('button', { class: 'btn primary', onclick: () => done(true) }, okLabel || 'OK')]), { esc: () => done(false), enter: () => done(true) });
  });
  ui.saveFailed = e => {
    const nosave = e && e.nosave;
    ui.openModal(win(nosave ? 'Speichern ist hier nicht möglich' : 'Speichern fehlgeschlagen',
      el('div', { style: 'max-width:520px;display:flex;flex-direction:column;gap:8px' }, el('div', {}, e.message || String(e)),
        el('div', { class: 'muted' }, 'Deine Änderungen sind nicht verloren: Sie bleiben als Entwurf im Browser. Du kannst die Karte außerdem als Datei sichern (map-id.json) und später einspielen. Das Speichern auf dem Server geht nur lokal bzw. mit PP_MAPEDIT=1.')),
      [el('button', { class: 'btn', onclick: () => { E.download(); } }, 'Als Datei sichern'), el('span', { class: 'grow' }), el('button', { class: 'btn primary', onclick: ui.closeModal }, 'Verstanden')]), { esc: ui.closeModal, enter: ui.closeModal });
    $('#toast').hidden = true;
  };
  ui.exit = async () => {
    if (E.dirty && !(await ui.confirm('Editor verlassen?', 'Es gibt ungespeicherte Änderungen. Sie bleiben als Entwurf im Browser erhalten.', 'Trotzdem verlassen', 'Hier bleiben'))) return;
    E.dirty = false;
    if (window.parent !== window) window.parent.postMessage({ type: 'mapedit-exit' }, '*'); else location.href = '/';
  };

  // ───────── Kartenliste ─────────
  ui.openMapList = () => {
    const list = E.mapList(true), q = el('input', { class: 'search', placeholder: 'Karte suchen … (Name oder ID)', style: 'margin:0' });
    const box = el('div', { class: 'maplist', style: 'overflow:auto;flex:1;min-height:200px' });
    let only = 'all';
    const names = new Map(list.map(m => [m.id, m.name]));
    const tabs = el('div', { class: 'tabs' });
    const draw = () => {
      tabs.textContent = ''; for (const [k, l] of [['all', 'Alle'], ['out', 'Draußen'], ['in', 'Innenräume'], ['ed', 'Bearbeitet']]) tabs.append(el('button', { class: only === k ? 'on' : '', onclick: () => { only = k; draw(); } }, l));
      box.textContent = ''; const s = q.value.trim().toLowerCase();
      const rows = list.filter(m => (only === 'all' || (only === 'out' && !m.inside) || (only === 'in' && m.inside) || (only === 'ed' && m.edited)) && (!s || m.id.toLowerCase().includes(s) || m.name.toLowerCase().includes(s)));
      // Außenkarten mit ihren Innenräumen darunter
      const parents = rows.filter(m => !m.inside).sort((a, b) => a.name.localeCompare(b.name)), kids = {};
      for (const m of rows) if (m.inside) (kids[m.out || '?'] = kids[m.out || '?'] || []).push(m);
      const row = (m, sub) => el('div', { class: 'li' + (E.M && E.M.id === m.id ? ' on' : ''), style: sub ? 'padding-left:24px' : '', onclick: () => { ui.closeModal(); E.open(m.id); } }, el('span', {}, m.name), el('small', {}, m.id + (m.virtual ? ' · Vorlagen für alle Karten' : m.rtmap ? ' · ⚙ Laufzeit-Fassung' : m.mine ? ' · ★ eigene Karte' : m.edited ? ' · ✎ bearbeitet' : '')));
      for (const p of parents) { box.append(row(p)); (kids[p.id] || []).sort((a, b) => a.id.localeCompare(b.id)).forEach(k => box.append(row(k, true))); delete kids[p.id]; }
      for (const k in kids) { if (!parents.length || s) { box.append(el('div', { class: 'grp' }, (names.get(k) || k) + ' – Innenräume')); kids[k].forEach(m => box.append(row(m, true))); } }
      if (!box.children.length) box.append(el('div', { class: 'muted', style: 'padding:12px' }, 'Keine Karte gefunden.'));
    };
    q.addEventListener('input', draw); draw();
    ui.openModal(win('Karte öffnen', [q, tabs, box], [el('span', { class: 'muted' }, list.length + ' Karten'), el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: () => { ui.closeModal(); E.openNewMap(); } }, '+ Neue Karte …'), el('button', { class: 'btn', onclick: ui.closeModal }, E.M ? 'Schließen' : 'Abbrechen')], ''), { esc: ui.closeModal, enter: () => { const f = box.querySelector('.li'); if (f) f.click(); } });
    box.parentElement.style.cssText = 'width:min(640px,96vw);height:min(720px,88vh)';
    setTimeout(() => q.focus(), 30);
  };

  // ───────── Hilfe ─────────
  ui.openHelp = () => {
    const rows = [['V / B / O / E / K / N / M / H', 'Werkzeuge: Auswahl, Hintergrund, Objekte, Radierer, Kollision, Events, Marken, Hand'], ['Linke Taste', 'malen / setzen / auswählen'], ['Rechte Taste', 'im Hintergrund-Werkzeug radieren, bei Kollision freigeben, bei Objekten zurück zur Auswahl'], ['Alt + Klick', 'Pipette: nimmt Objekt oder Hintergrund unter dem Zeiger auf'], ['Mausrad / + − 0 F', 'Zoom, 100 %, Einpassen'], ['Leertaste halten + ziehen', 'Ansicht verschieben (auch mittlere Maustaste)'], ['R / Umschalt+R', 'Objekt drehen (nächste/vorige Ausrichtung)'], ['Pfeiltasten', 'Auswahl um 1 Feld schieben (Umschalt: 1 Pixel); ohne Auswahl: Ansicht'], ['Entf', 'Auswahl löschen'], ['Strg + C / V / D / A', 'Kopieren, Einfügen (am Zeiger), Duplizieren, alles wählen'], ['Strg + Z / Y', 'Rückgängig / Wiederholen'], ['Strg + S', 'Speichern'], ['Strg + O', 'Karte öffnen'], ['G / C', 'Raster / Kollision ein- und ausblenden'], ['Esc', 'Werkzeug zurücksetzen, dann Auswahl aufheben, dann Editor verlassen']];
    ui.openModal(win('Tastenkürzel & Bedienung', [el('div', { class: 'keys' }, rows.flatMap(([k, d]) => [el('span', {}, k.split(' / ').map(x => el('span', { class: 'kbd', style: 'margin-right:3px' }, x))), el('span', {}, d)])),
      el('div', { class: 'muted', style: 'margin-top:8px;max-width:620px' }, 'Tilesets: Jede Karte lädt nur ihr eigenes Tileset. Mit „+“ links holst du Hintergründe und Objekte aus der Galerie in das Tileset dieser Karte; beim Speichern wird das Bild neu zusammengesetzt. Änderungen werden außerdem laufend als Entwurf im Browser gesichert.')],
    [el('span', { class: 'grow' }), el('button', { class: 'btn primary', onclick: ui.closeModal }, 'Schließen')]), { esc: ui.closeModal, enter: ui.closeModal });
  };

  // ───────── Werkzeuge & Optionsleiste ─────────
  ui.setTool = t => {
    if (E.routeMode && t !== 'event') E.events.endRoute();
    E.tool = t;
    for (const b of document.querySelectorAll('.tool')) b.classList.toggle('on', b.dataset.tool === t);
    drawOptbar(); E.hint(toolHint()); ui.refreshInspector(); E.invalidate();
  };
  const toolHint = () => { const t = E.TOOLS[E.tool]; return t && t.hint ? (typeof t.hint === 'function' ? t.hint() : t.hint) : ''; };
  const segEl = (opts, val, on) => el('div', { class: 'seg' }, opts.map(([k, l, ti]) => el('button', { class: String(val) === String(k) ? 'on' : '', title: ti || '', onclick: () => { on(k); drawOptbar(); } }, l)));
  const opt = (lbl, ...c) => el('div', { class: 'opt' }, lbl ? el('span', { class: 'lbl' }, lbl) : null, ...c);
  const chk = (lbl, key, ti, then) => el('label', { title: ti || '' }, el('input', { type: 'checkbox', checked: !!E.opt[key], onchange: e => { E.opt[key] = e.target.checked; then && then(); } }), lbl);
  function drawOptbar() {
    const b = $('#optbar'); b.textContent = '';
    const O = E.opt, size = () => opt('Größe', segEl([[1, '1'], [2, '2'], [3, '3'], [5, '5']], O.size, k => { O.size = k; }));
    if (E.tool === 'brush') {
      b.append(opt('Form', segEl([['pen', 'Stift', 'Frei malen'], ['rect', 'Rechteck', 'Rechteck aufziehen'], ['line', 'Linie'], ['fill', 'Füllen', 'Fläche füllen']], O.shape, k => { O.shape = k; })));
      if (O.shape === 'pen' || O.shape === 'line') b.append(size());
      if (E.brush) b.append(opt('', el('span', { style: 'display:flex;align-items:center;gap:6px' }, E.brush.kind === 'terrain' ? E.terrCanvas(E.brush.value, 2, 32) : E.tileCanvas(E.brush.value, 2, 32), el('b', {}, E.brush.name))));
      if (E.M && E.M.inside && !E.M.ship) b.append(opt('', chk('Böden automatisch schattieren', 'autoShade', 'Wählt neben Wänden automatisch die Schattenvariante des Bodens')));
    } else if (E.tool === 'object') {
      b.append(opt('', chk('Am Raster einrasten', 'snap', 'Alt beim Klicken: freie Position')), opt('', chk('Kollision automatisch', 'autoColl', 'Sperrt/gibt den Fußabdruck beim Setzen/Löschen')));
      if (E.objBrush) { const f = E.famOfIdx(E.objBrush.idx); b.append(opt('', el('span', { style: 'display:flex;align-items:center;gap:6px' }, E.thumbCanvas(E.objBrush.idx, 48, 32, 2), el('b', {}, f ? f.name : ''), f && f.idxs.length > 1 ? el('button', { class: 'btn small', title: 'Drehen (R)', onclick: () => E.rotateSel(1) }, 'Drehen (R)') : null))); }
    } else if (E.tool === 'erase') {
      b.append(opt('Radiert', segEl([['obj', 'Objekte'], ['tile', 'Böden/Wände'], ['both', 'Beides']], O.eraseMode, k => { O.eraseMode = k; })));
    } else if (E.tool === 'coll') {
      b.append(opt('Form', segEl([['pen', 'Stift'], ['rect', 'Rechteck']], O.collShape, k => { O.collShape = k; })), size(), opt('', el('span', { class: 'muted' }, 'Links sperren · Rechts freigeben')));
    } else if (E.tool === 'select') {
      b.append(opt('', chk('Am Raster einrasten', 'snap', 'Alt beim Ziehen: freie Position')));
    }
  }
  ui.optbar = drawOptbar;

  // ───────── Linke Seite ─────────
  const itemEl = (on, thumb, name, cnt, ti, onclick, onremove) => el('div', { class: 'item' + (on ? ' on' : ''), title: ti, onclick },
    thumb, el('div', { class: 'nm' }, name), cnt ? el('div', { class: 'cnt' }, cnt) : null, onremove ? el('div', { class: 'x', title: 'Aus dem Tileset entfernen', onclick: e => { e.stopPropagation(); onremove(); } }, '×') : null);
  ui.refreshSides = () => {
    if (!E.M) { $('#bgGrid').textContent = ''; $('#objGrid').textContent = ''; return; }
    // Hintergründe
    const bg = E.tsBgFams(), g = $('#bgGrid'); g.textContent = '';
    for (const { fam, have } of bg) {
      const n = E.bgUseCount(fam);
      g.append(itemEl(curBgFam && curBgFam.key === fam.key, E.bgThumb(fam, 2, 44), fam.name, n ? '' : '', fam.name + (n ? ' – ' + n + ' Felder' : ' – ungenutzt') + (fam.kind === 'wall' || fam.kind === 'floor' ? ' (' + have.length + ' Teile)' : ''), () => ui.pickBg(fam.key), () => E.removeBgFam(fam.key)));
    }
    if (!bg.length) g.append(el('div', { class: 'muted', style: 'grid-column:1/-1' }, 'Noch keine Hintergründe – mit „+“ hinzufügen.'));
    $('#bgHint').textContent = bg.length + ' Hintergründe im Tileset' + (E.tilesetChanged() ? ' · Tileset geändert (wird beim Speichern neu gebaut)' : '');
    // Varianten der gewählten Familie
    const vb = $('#bgVariants'); vb.textContent = '';
    if (curBgFam && curBgFam.members && curBgFam.members.length > 1 && E.TS) {
      vb.hidden = false;
      for (const n of curBgFam.members.filter(x => E.TS.bgTiles.has(x))) vb.append(itemEl(E.brush && E.brush.name === n, E.tileCanvas(E.D.decoIdx[n], 2, 32), '', '', n, () => { setBrushTile(n); }));
    } else vb.hidden = true;
    // Objekte
    const fams = E.tsObjFams(), og = $('#objGrid'); og.textContent = '';
    const s = objFilter.trim().toLowerCase(); let shown = 0;
    let lastCat = null;
    for (const { fam, have } of fams) {
      if (s && !fam.key.toLowerCase().includes(s) && !fam.cat.toLowerCase().includes(s)) continue;
      const n = E.useCount(fam.idxs); shown++;
      og.append(itemEl(curObjFam && curObjFam.key === fam.key, E.thumbCanvas(have[0], 48, 44, 2), fam.name, n || '', fam.name + (fam.idxs.length > 1 ? ' (' + fam.idxs.length + ' Ausrichtungen, R dreht)' : '') + (n ? ' – ' + n + '× auf der Karte' : ' – ungenutzt'), () => ui.pickObj(fam.key), () => E.removeObjFam(fam.key)));
    }
    if (!shown) og.append(el('div', { class: 'muted', style: 'grid-column:1/-1' }, fams.length ? 'Nichts gefunden.' : 'Noch keine Objekte – mit „+“ hinzufügen.'));
    $('#objHint').textContent = fams.length + ' Objekte im Tileset';
  };
  function setBrushTile(n) { const f = E.bgFamOfTile(n); E.brush = { fam: f, name: n.replace(/^f_|^w_/, '').replace(/_/g, ' '), kind: 'tile', value: E.D.decoIdx[n] }; ui.refreshSides(); drawOptbar(); }
  ui.pickBg = (key, tile) => {
    const f = E.catalog().byKey.get(key); if (!f) return; curBgFam = f;
    if (f.kind === 'terrain') E.brush = { fam: f, name: f.name, kind: 'terrain', value: f.terr };
    else { const n = tile || f.rep || f.members[0]; E.brush = { fam: f, name: (f.name === n ? n : f.name + (n !== f.rep ? ' – ' + n.replace(/^[fw]_/, '').replace(f.key.slice(2), '').replace(/^_/, '') : '')), kind: 'tile', value: E.D.decoIdx[n] }; }
    if (E.tool !== 'brush') ui.setTool('brush'); else { drawOptbar(); E.hint(toolHint()); }
    ui.refreshSides();
  };
  ui.pickObj = (key, idx) => {
    const f = E.catalog().byKey.get(key); if (!f) return; curObjFam = f;
    const have = f.idxs.filter(i => E.TS.chosen.has(i)), i = idx != null ? idx : (have[0] != null ? have[0] : f.rep);
    E.TS.chosen.add(i); E.objBrush = { fam: f, idx: i };
    if (E.tool !== 'object') ui.setTool('object'); else { drawOptbar(); E.hint(toolHint()); }
    ui.refreshSides();
  };

  // ───────── Kopfleiste ─────────
  ui.histChanged = () => { $('#bUndo').disabled = !E.hist.undo.length; $('#bRedo').disabled = !E.hist.redo.length; };
  ui.zoomChanged = () => { $('#bZoom').textContent = Math.round(E.view.z * 100) + ' %'; };
  ui.setPhaseOptions = () => {
    const s = $('#selPhase'); s.textContent = '';
    if (E.outdoor || !E.M) for (const [v, l] of [[0, 'Morgen'], [1, 'Mittag'], [2, 'Nachmittag'], [3, 'Abend'], [4, 'Nacht']]) s.append(el('option', { value: v }, l));
    else for (const [v, l] of [[0, 'Hell'], [1, 'Dämmerung'], [2, 'Nacht']]) s.append(el('option', { value: v }, l));
    s.value = E.outdoor || !E.M ? E.view.phase : E.view.dark;
    s.title = 'Tageszeit der Vorschau (ändert nur die Ansicht)';
  };
  ui.mapOpened = soft => {
    const M = E.M; if (!M) return;
    $('#mapName').textContent = (M.name || M.id) + (E.bundle[M.id] ? ' ✎' : '');
    if (!soft) { curObjFam = curBgFam = null; E.brush = null; E.objBrush = null; E.routeMode = false; }
    if (E.brush && !soft) E.brush = null;
    E.outdoor = E.isOutdoor(M); ui.setPhaseOptions();
    ui.refreshSides(); ui.refreshInspector(); ui.histChanged(); drawOptbar(); ui.zoomChanged();
    $('#stInfo').textContent = M.w + '×' + M.h + ' Felder (' + M.w * T + '×' + M.h * T + ' px) · ' + M.objs.length + ' Objekte · ' + (E.outdoor ? 'Außenkarte' : 'Innenraum') + (M.id ? ' · ' + M.id : '');
  };
  ui.statusPos = m => { $('#stPos').textContent = E.M && E.inMap(m.cx, m.cy) ? 'Feld ' + m.cx + ' / ' + m.cy + '  (' + Math.round(m.px) + ', ' + Math.round(m.py) + ' px)' : '–'; };

  // ───────── Inspektor ─────────
  const row = (label, ...c) => el('div', { class: 'row' }, el('label', {}, label), ...c);
  const textIn = (val, on, ph) => { const i = el('input', { type: 'text', value: val == null ? '' : val, placeholder: ph || '' }); i.addEventListener('input', () => { on(i.value); E.typing(); }); return i; };
  ui.refreshInspector = () => {
    const root = $('#insp'); root.textContent = ''; E.hint(toolHint());
    const M = E.M; if (!M) return;
    const sel = E.sel;
    if (sel.ev && E.events.cur()) { root.append(E.events.panel(E.events.cur())); return; }
    if (sel.ghost) { const gh = E.ghosts().find(x => x.key === sel.ghost); if (gh) { root.append(ghostPanel(gh)); return; } }
    if (sel.mark) { root.append(markPanel(sel.mark)); return; }
    if (sel.objs.size) { root.append(objPanel()); return; }
    if (E.tool === 'event') { root.append(E.events.listPanel()); root.append(el('div', { class: 'muted' }, 'Tipp: Ein Event kann eine Figur sein (mit Dialog und Laufweg) oder unsichtbar (z. B. ein Auslöser).')); return; }
    if (E.tool === 'mark') { root.append(markList()); return; }
    root.append(mapPanel());
  };

  function ghostPanel(gh) {
    const stamp = gh.g[4], box = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    box.append(el('h4', {}, 'Vom Spiel gesetzt'), el('div', { class: 'card' }, el('div', { class: 'row', style: 'justify-content:center' }, E.thumbCanvas(gh.idx, 200, 120, 3)),
      el('div', { class: 'muted' }, gh.g[0] + ' · Fußpunkt ' + gh.g[1] + ', ' + gh.g[2] + ' px'),
      el('div', { class: 'muted' }, 'Dieses Objekt baut der Code des Spiels beim Start auf die Karte' + (stamp ? ' (Stempel-Häuschen für „' + stamp + '“)' : '') + '. Es steht deshalb nicht in der Karte selbst – hier siehst du es blass. Mit „Übernehmen“ wird es ein normales Objekt dieser Karte: du kannst es verschieben, ' + (stamp ? '(Löschen würde den Stempelort entfernen – lass es besser stehen) ' : 'löschen ') + 'und die Karte danach wie gewohnt speichern.'),
      el('button', { class: 'btn primary', onclick: () => E.adoptGhost(gh) }, 'Übernehmen (verschiebbar machen)')));
    return box;
  }
  function objPanel() {
    const M = E.M, idxs = [...E.sel.objs].filter(i => M.objs[i]);
    if (!idxs.length) return el('div');
    const box = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    if (idxs.length === 1) {
      const o = M.objs[idxs[0]], f = E.famOfIdx(o[0]), nm = E.D.names[o[0]];
      box.append(el('h4', {}, f ? f.name : nm, el('button', { class: 'btn small danger', onclick: () => { E.begin(); E.deleteObjs(idxs); E.end(); ui.refreshInspector(); } }, 'Löschen')));
      box.append(el('div', { class: 'card' }, el('div', { class: 'row', style: 'justify-content:center' }, E.thumbCanvas(o[0], 200, 120, 3)),
        el('div', { class: 'muted' }, nm + ' · Fußpunkt ' + o[1] + ', ' + o[2] + ' px (Feld ' + Math.floor(o[1] / T) + '/' + Math.floor((o[2] - 1) / T) + ')'),
        f && f.idxs.length > 1 ? el('div', {}, el('div', { class: 'muted' }, 'Ausrichtung (R dreht):'), el('div', { class: 'variants', style: 'border:0;margin:0;padding:0' }, f.idxs.map(i => itemEl(i === o[0], E.thumbCanvas(i, 36, 36, 1), '', '', E.D.names[i], () => { E.begin(); E.unblockObj(o, new Set([idxs[0]])); o[0] = i; E.TS.chosen.add(i); E.blockObj(o); E.touch(); E.end(); ui.refreshInspector(); E.invalidate(true); })))) : null));
      const nx = el('input', { type: 'number', value: o[1] }), ny = el('input', { type: 'number', value: o[2] });
      const setPos = () => { E.begin(); E.unblockObj(o, new Set([idxs[0]])); o[1] = +nx.value | 0; o[2] = +ny.value | 0; E.blockObj(o); E.touch(); E.end(); E.invalidate(true); };
      nx.addEventListener('change', setPos); ny.addEventListener('change', setPos);
      box.append(el('div', { class: 'card' }, row('Position', nx, ny), el('div', { class: 'muted' }, 'Pixel auf der Karte (Fußpunkt). Pfeiltasten schieben um ein Feld, Umschalt+Pfeil um 1 px.')));
      const fp = E.footprint(o);
      if (fp) box.append(el('div', { class: 'card' }, el('div', { class: 'muted' }, 'Fußabdruck (Kollision): ' + fp.w + '×' + fp.h + ' Felder ab ' + fp.x0 + '/' + fp.y0),
        el('div', { class: 'row' }, el('button', { class: 'btn small', onclick: () => { E.begin(); E.blockObj(o); E.end(); E.invalidate(true); } }, 'Fußabdruck sperren'), el('button', { class: 'btn small', onclick: () => { E.begin(); const was = E.opt.autoColl; E.opt.autoColl = true; E.unblockObj(o, new Set([idxs[0]])); E.opt.autoColl = was; E.end(); E.invalidate(true); } }, 'Fußabdruck freigeben'))));
    } else {
      box.append(el('h4', {}, idxs.length + ' Objekte gewählt', el('button', { class: 'btn small danger', onclick: () => { E.begin(); E.deleteObjs(idxs); E.end(); ui.refreshInspector(); } }, 'Löschen')),
        el('div', { class: 'muted' }, 'Ziehen verschiebt alle gemeinsam, Pfeiltasten schieben, Strg+C/V kopiert, Strg+D dupliziert.'));
    }
    return box;
  }

  function markList() {
    const M = E.M, box = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    const add = (k, l, ti) => el('button', { class: 'btn small', title: ti, onclick: () => { E.sel.markNew = k; E.toast('Klicke auf das Feld für „' + l + '“.'); E.hint('Klicke auf das Feld für: ' + l); } }, '+ ' + l);
    box.append(el('h4', {}, 'Marken dieser Karte'), el('div', { class: 'addbar' }, add('place', 'Ort', 'Ein benannter Ort mit Beschreibung'), add('door', 'Tür', 'Übergang zu einer anderen Karte'), add('spawn', 'Startpunkt'), add('spot', 'Info-Punkt', 'Hinweistext beim Untersuchen')));
    const l = E.markList(), card = el('div', { class: 'card list' });
    const nm = mk => mk.t === 'place' ? 'Ort: ' + (M.places[mk.i].name || M.places[mk.i].id) : mk.t === 'door' ? 'Tür → ' + (E.D.maps[M.doors[mk.i][2]] ? E.D.maps[M.doors[mk.i][2]].name : M.doors[mk.i][2] || '?') : mk.t === 'spot' ? 'Info: ' + (M.spots[mk.i].id) : 'Startpunkt';
    for (const mk of l) card.append(el('div', { class: 'li', onclick: () => { E.sel.mark = mk; ui.refreshInspector(); const p = E.markPos(mk); E.view.x = p[0] * T + 8 - $('#stage').clientWidth / E.view.z / 2; E.view.y = p[1] * T + 8 - $('#stage').clientHeight / E.view.z / 2; E.invalidate(); } }, el('span', {}, nm(mk)), el('span', { class: 'muted' }, E.markPos(mk).join('/'))));
    if (!l.length) card.append(el('div', { class: 'muted' }, 'Keine Marken.'));
    box.append(card);
    return box;
  }
  ui.removeMark = () => {
    const mk = E.sel.mark, M = E.M; if (!mk) return;
    E.edit(() => { if (mk.t === 'place') M.places.splice(mk.i, 1); else if (mk.t === 'door') M.doors.splice(mk.i, 1); else if (mk.t === 'spot') M.spots.splice(mk.i, 1); else delete M.spawn; });
    E.sel.mark = null; ui.refreshInspector(); E.invalidate();
  };
  function markPanel(mk) {
    const M = E.M, box = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    const head = t => el('h4', {}, t, el('button', { class: 'btn small danger', onclick: ui.removeMark }, 'Löschen'));
    if (mk.t === 'place') {
      const p = M.places[mk.i]; if (!p) return box;
      box.append(head('Ort'), el('div', { class: 'card' }, row('Name', textIn(p.name, v => { p.name = v; })), row('ID', textIn(p.id, v => { p.id = v.replace(/[^a-z0-9_]/gi, '_'); })), row('Feld', el('span', {}, p.x + ' / ' + p.y)), el('textarea', { rows: 8, oninput: e => { p.text = e.target.value; E.typing(); } }, p.text || '')));
      box.querySelector('textarea').value = p.text || '';
    } else if (mk.t === 'door') {
      const d = M.doors[mk.i]; if (!d) return box;
      const s = el('select', {}, el('option', { value: '' }, '– Ziel wählen –'), ...E.mapList().sort((a, b) => a.name.localeCompare(b.name)).map(m => el('option', { value: m.id }, m.name + ' (' + m.id + ')'))); s.value = d[2] || '';
      s.addEventListener('change', () => { E.edit(() => { d[2] = s.value; }); });
      box.append(head('Tür'), el('div', { class: 'card' }, row('Führt zu', s), row('Feld', el('span', {}, d[0] + ' / ' + d[1])), el('div', { class: 'row' }, el('button', { class: 'btn small', disabled: !d[2], onclick: () => E.open(d[2]) }, 'Zielkarte öffnen')),
        el('div', { class: 'muted' }, 'Die Tür ist ein Auslöser am Feld. Wo der Spieler in der Zielkarte erscheint, legt deren Startpunkt bzw. Ausgang fest.')));
    } else if (mk.t === 'spawn') box.append(head('Startpunkt'), el('div', { class: 'card' }, row('Feld', el('span', {}, M.spawn[0] + ' / ' + M.spawn[1])), el('div', { class: 'muted' }, 'Hier erscheint der Spieler beim Betreten der Karte. Ziehen verschiebt.')));
    else if (mk.t === 'spot') {
      const p = M.spots[mk.i]; if (!p) return box;
      box.append(head('Info-Punkt'), el('div', { class: 'card' }, row('ID', textIn(p.id, v => { p.id = v; })), row('Feld', el('span', {}, p.x + ' / ' + p.y)), el('textarea', { rows: 5, oninput: e => { p.text = e.target.value; E.typing(); } }, p.text || '')));
      box.querySelector('textarea').value = p.text || '';
    }
    return box;
  }

  const redoMap = fn => () => { E.edit(fn); ui.refreshInspector(); };
  function mapPanel() {
    const M = E.M, box = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    if (M.virtual) {
      box.append(el('h4', {}, 'Gemeinsame Events (Fundus)'),
        el('div', { class: 'card' }, el('div', { class: 'muted' }, 'Das sind keine Orte auf einer Karte, sondern Vorlagen und Unterprogramme für alle Karten. Auf dieser Fläche legst du Events an (Werkzeug N); ihre Lage ist egal. ' +
          '„Figur aus dem Fundus“ auf einer Karte erbt die Seiten eines Events „npc_<Figur>“ von hier; „Event aufrufen“ führt eine Seite mit dem Auslöser „Aufgerufen“ aus. Änderungen hier wirken überall, wo das Event benutzt wird.')),
        E.events.listPanel());
      return box;
    }
    box.append(el('h4', {}, 'Karte'));
    box.append(el('div', { class: 'card' }, row('Name', textIn(M.name, v => { M.name = v; $('#mapName').textContent = v || M.id; }, M.id)),
      row('Größe', el('b', {}, M.w + ' × ' + M.h), el('button', { class: 'btn small', onclick: openResize }, 'Größe ändern …')),
      el('div', { class: 'muted' }, M.w * T + '×' + M.h * T + ' px · ' + (E.outdoor ? 'Außenkarte (5 Tageszeiten)' : 'Innenraum') + ' · ID ' + M.id)));
    if (!E.origIds.has(M.id) && !M.virtual) box.append(el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Eigene Karte'),
      el('div', { class: 'row' }, el('button', { class: 'btn small', onclick: E.renameMapId }, 'Kennung ändern …'), el('button', { class: 'btn small danger', onclick: E.deleteMap }, 'Karte löschen …')),
      el('div', { class: 'muted' }, 'Diese Karte hast du angelegt. Umbenennen zieht alle Verweise nach; Löschen entfernt Karte und Tileset vom Server.')));
    const ex = M.exits || {};
    box.append(el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Tileset dieser Karte'),
      el('div', { class: 'muted' }, E.tsBgFams().length + ' Hintergründe · ' + E.tsObjFams().length + ' Objekte (' + E.TS.chosen.size + ' Sprites)' + (E.tilesetChanged() ? ' – wird beim Speichern neu gebaut.' : ' – gespeichert.')),
      el('div', { class: 'row' }, el('button', { class: 'btn small', onclick: E.openBgGallery }, '+ Hintergründe'), el('button', { class: 'btn small', onclick: E.openObjGallery }, '+ Objekte')),
      el('button', { class: 'btn small', title: 'Entfernt alle Objekte aus dem Tileset, die nicht auf der Karte stehen', onclick: () => { const used = new Set(E.P.usedIdx(M, E.byName)); E.edit(() => { for (const i of [...E.TS.chosen]) if (!used.has(i)) E.TS.chosen.delete(i); }); ui.refreshSides(); ui.refreshInspector(); } }, 'Ungenutzte Objekte entfernen')));
    if (E.outdoor && !(M.inside && !M.ship)) {
      const maps = E.mapList().filter(m => m.id !== M.id && !m.inside).sort((a, b) => a.name.localeCompare(b.name));
      const sels = ['N', 'E', 'S', 'W'].map(k => { const sl = el('select', { style: 'flex:1' }, el('option', { value: '' }, '– keine –'), ...maps.map(m => el('option', { value: m.id }, m.name))); sl.value = ex[k] || ''; sl.addEventListener('change', () => { E.edit(() => { if (!M.exits) M.exits = {}; if (sl.value) M.exits[k] = sl.value; else delete M.exits[k]; }); ui.refreshInspector(); }); return row({ N: 'Norden', E: 'Osten', S: 'Süden', W: 'Westen' }[k], sl, ex[k] ? el('button', { class: 'btn small', onclick: () => E.open(ex[k]) }, 'Öffnen') : null); });
      box.append(el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Kartenränder (Nachbarkarten)'), ...sels, el('div', { class: 'muted' }, 'Wer über den Rand läuft, kommt in die Nachbarkarte (am Gegenrand, gleiche Höhe/Breite). Trage die Verbindung in beiden Karten ein. Beliebige Verbindungen an Stellen mitten in der Karte baust du mit Teleporter-Events.')));
    } else if (M.inside) {
      const o = M.out;
      box.append(el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Ausgang des Raums'),
        el('div', { class: 'row' }, el('span', { style: 'flex:1' }, o ? (E.D.maps[o[0]] ? E.D.maps[o[0]].name : o[0]) + ' · Feld ' + o[1] + ' / ' + o[2] : 'keiner (nur per Teleport erreichbar/verlassbar)'),
          el('button', { class: 'btn small', onclick: async () => { const r = await E.pickTarget({ title: 'Wohin führt der Ausgang?', hint: 'Das Feld, an dem man wieder erscheint, wenn man unten über die Fußmatte läuft.', map: o ? o[0] : undefined, x: o ? o[1] : undefined, y: o ? o[2] : undefined }); if (r) { E.edit(() => { M.out = [r.map, r.x, r.y]; }); ui.refreshInspector(); } } }, o ? 'Ändern …' : 'Wählen …'),
          o ? el('button', { class: 'btn small', onclick: redoMap(() => { delete M.out; }) }, 'Entfernen') : null),
        el('div', { class: 'muted' }, 'Der Startpunkt (Marken › Startpunkt) ist das Feld, an dem man beim Betreten über eine Tür erscheint.')));
    }
    box.append(E.events.listPanel());
    box.append(markList());
    return box;
  }

  // ───────── Größe ändern ─────────
  function openResize() {
    const M = E.M; let nw = M.w, nh = M.h, ax = 0, ay = 0;
    const wI = el('input', { type: 'number', value: nw, min: 4, max: 400 }), hI = el('input', { type: 'number', value: nh, min: 4, max: 400 });
    const info = el('div', { class: 'muted' }), anc = el('div', { class: 'anchors' });
    const upd = () => {
      nw = Math.max(4, Math.min(400, +wI.value | 0 || M.w)); nh = Math.max(4, Math.min(400, +hI.value | 0 || M.h));
      anc.textContent = ''; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) anc.append(el('button', { class: x === ax && y === ay ? 'on' : '', title: ['links', 'Mitte', 'rechts'][x] + ' / ' + ['oben', 'Mitte', 'unten'][y], onclick: () => { ax = x; ay = y; upd(); } }));
      const [dx, dy] = shift(); info.textContent = nw + '×' + nh + ' Felder · Inhalt wird um ' + dx + '/' + dy + ' Felder verschoben' + (nw < M.w || nh < M.h ? ' · Objekte außerhalb werden entfernt' : '') + ((dx || dy) ? ' · Achtung: Türen/Ausgänge ANDERER Karten, die auf diese zeigen, werden nicht angepasst.' : '');
    };
    const shift = () => [ax === 0 ? 0 : ax === 1 ? Math.floor((nw - M.w) / 2) : nw - M.w, ay === 0 ? 0 : ay === 1 ? Math.floor((nh - M.h) / 2) : nh - M.h];
    wI.addEventListener('input', upd); hI.addEventListener('input', upd); upd();
    const ok = () => { ui.closeModal(); resizeMap(nw, nh, ...shift()); };
    ui.openModal(win('Kartengröße ändern', [row('Breite', wI, el('span', { class: 'muted' }, 'Felder (je 16 px)')), row('Höhe', hI), el('div', { class: 'row' }, el('label', {}, 'Anker'), anc, el('span', { class: 'muted', style: 'max-width:200px' }, 'Wo die bestehende Karte bleibt, wenn sie größer/kleiner wird.')), info],
      [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: ui.closeModal }, 'Abbrechen'), el('button', { class: 'btn primary', onclick: ok }, 'Anwenden')]), { esc: ui.closeModal, enter: ok });
    setTimeout(() => wI.select(), 30);
  }
  function resizeMap(nw, nh, dx, dy) {
    const M = E.M, ow = M.w, oh = M.h; if (nw === ow && nh === oh && !dx && !dy) return;
    E.begin();
    const terr = new Uint8Array(nw * nh), block = new Uint8Array(nw * nh), deco = new Uint16Array(nw * nh), out = !E.outdoor || (M.inside && !M.ship);
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
      const sx = x - dx, sy = y - dy, i = y * nw + x;
      if (sx >= 0 && sy >= 0 && sx < ow && sy < oh) { const j = sy * ow + sx; terr[i] = M.terr[j]; block[i] = M.block[j]; deco[i] = M.deco[j]; }
      else if (E.outdoor) { const cx = Math.max(0, Math.min(ow - 1, sx)), cy = Math.max(0, Math.min(oh - 1, sy)); terr[i] = M.terr[cy * ow + cx]; block[i] = M.block[cy * ow + cx]; deco[i] = 0; }
      else { terr[i] = 15; block[i] = 1; deco[i] = 0; }
    }
    M.terr = terr; M.block = block; M.deco = deco; M.w = nw; M.h = nh;
    const px = dx * T, py = dy * T, inside = (x, y) => x >= 0 && y >= 0 && x < nw && y < nh;
    M.objs = M.objs.map(o => [o[0], o[1] + px, o[2] + py]).filter(o => o[1] >= 0 && o[2] > 0 && o[1] < nw * T && o[2] <= nh * T + T);
    const mv = a => a.filter(p => { p.x += dx; p.y += dy; return inside(p.x, p.y); });
    M.places = mv(M.places || []); if (M.spots) M.spots = mv(M.spots);
    M.doors = (M.doors || []).filter(d => { d[0] += dx; d[1] += dy; if (d.length > 6) { d[5] += px; d[6] += py; } return inside(d[0], d[1]); });
    if (M.spawn) { M.spawn = [M.spawn[0] + dx, M.spawn[1] + dy]; if (!inside(M.spawn[0], M.spawn[1])) M.spawn = [Math.min(nw - 1, Math.max(0, M.spawn[0])), Math.min(nh - 1, Math.max(0, M.spawn[1]))]; }
    if (M.signs) M.signs = M.signs.filter(s => { s[0] += dx; s[1] += dy; return inside(s[0], s[1]); });
    if (M.finds) M.finds = M.finds.filter(s => { s[0] += dx; s[1] += dy; return inside(s[0], s[1]); });
    if (M.jetty) M.jetty = [M.jetty[0] + dx, M.jetty[1] + dy];
    if (M.rects) M.rects = M.rects.map(r => [r[0] + px, r[1] + py, r[2], r[3]]);
    if (M.states) for (const k in M.states) for (const w of ['drop', 'add']) if (M.states[k][w]) M.states[k][w] = M.states[k][w].map(o => [o[0], o[1] + px, o[2] + py]);
    for (const e of M.events) { e.x += dx; e.y += dy; if (e.route) e.route.pts = e.route.pts.map(p => [p[0] + dx, p[1] + dy]).filter(p => inside(p[0], p[1])); }
    M.events = M.events.filter(e => inside(e.x, e.y));
    E.sel = { objs: new Set(), ev: null, mark: null };
    E.touch(); E.end(); ui.mapOpened(true); E.fit(); E.invalidate(true);
    E.toast('Karte ist jetzt ' + nw + '×' + nh + ' Felder.');
  }

  // ───────── Start ─────────
  ui.init = () => {
    const bind = (id, fn) => $(id).addEventListener('click', fn);
    bind('#bExit', ui.exit); bind('#bMap', ui.openMapList); bind('#bUndo', () => E.undo()); bind('#bRedo', () => E.redo());
    bind('#bZoomIn', () => E.zoomTo(E.view.z * 1.25)); bind('#bZoomOut', () => E.zoomTo(E.view.z / 1.25)); bind('#bZoom', () => E.zoomTo(1)); bind('#bFit', () => E.fit());
    bind('#bHelp', ui.openHelp); bind('#bNew', () => E.openNewMap()); bind('#bTest', () => E.openPlaytest()); bind('#bFind', () => E.openSearch()); bind('#bCheck', () => E.openCheck()); bind('#bSave', () => E.save()); bind('#bAddBg', E.openBgGallery); bind('#bAddObj', E.openObjGallery);
    for (const c of ['#tGrid', '#tColl', '#tMarks', '#tEvents']) $(c).addEventListener('change', () => E.invalidate());
    $('#selPhase').addEventListener('change', e => { if (E.outdoor) E.view.phase = +e.target.value; else E.view.dark = +e.target.value; E.invalidate(true); });
    for (const b of document.querySelectorAll('.tool')) b.addEventListener('click', () => ui.setTool(b.dataset.tool));
    $('#objFilter').addEventListener('input', e => { objFilter = e.target.value; ui.refreshSides(); });
    E.initTools(); ui.setTool('select');
    window.addEventListener('resize', () => { E.invalidate(true); });
    window.addEventListener('message', e => { if (e.data && e.data.type === 'mapedit-open' && E.D.maps[e.data.map]) E.open(e.data.map); });
  };
})();
