// Karten-Editor: Katalog aller Elemente (Objekte und Hintergründe), Vorschaubilder und die Galerien der +-Knöpfe.
(function () {
  'use strict';
  const E = window.PPME, T = E.T, el = E.el, $ = E.$, DIRS = E.P.DIRS;
  const DIR_ORDER = ['', '_se', '_e', '_ne', '_n', '_nw', '_w', '_sw'];

  // ───────── Kategorien der Objekte ─────────
  const CATS = [
    ['Gebäude', /^(b_|bungalow|house|cottage|townhall|arena|clock_tower|lighthouse|tent_|site_|ruin_|cave|gate|hut|shed|tower|shop|stall_|ferry|stack|ter_|th_|ch_|sy_|st_|fr_|ol_|te_|mk_|duel_)/],
    ['Natur', /^(tree|bigtree|dtree|jtree|palm|bush|fern|flowers|grass|tuft|rock|boulder|basalt|crop|lawn|log|stump|reed|mush|cact|vine|moss|crater|lava|grave|bone|shell|coral|driftwood|hedge)/],
    ['Zäune, Wege, Brücken', /^(fence|chainfence|wall|rim_|bridge|stair|path|rail|post|pier|dock|jetty|ramp|fount|pool_|well)/],
    ['Wasser & Boote', /^(boat|ship|spring|wave|buoy|anchor|net|oar)/],
    ['Straße & Stadt', /^(lamp|bench|sign|cart|crate|barrel|bin|bike|board|bonfire|clothesline|flag|parasol|towel|deckchair|planter|stack|sack|bag)/],
  ];
  const ROOM_CATS = [
    ['Betten & Sitzgelegenheiten', /(bed|chair|sofa|couch|bench|stool|seat|pew|bean|hammock|cushion|armchair|throne|rocker)/],
    ['Tische, Regale & Theken', /(table|desk|shelf|counter|cabinet|dresser|bar|rack|wardrobe|locker|bookcase|stand|case|chest|crate|cupboard|workbench|drawer)/],
    ['Küche, Bad & Technik', /(stove|sink|bath|toilet|fridge|kitchen|oven|shower|tub|cooker|pot|pan|machine|radio|computer|screen|tv|console|forge|anvil|lathe|press|wash)/],
    ['Teppiche, Bilder & Wandschmuck', /(rug|mat|painting|poster|banner|clock|curtain|mural|map|notice|board|dart|hoop|scoreboard|toolwall|oars|net|starchart|window|win_)/],
    ['Pflanzen & Dekoration', /(plant|flower|vase|lamp|candle|trophy|statue|globe|book|bottle|basket|barrel|fireplace|fire|stove|bowl|jar|lantern|mirror|ornament)/],
  ];
  function catOf(base, rest) {
    if (rest) return 'Archiv (kommt auf keiner Karte vor)';
    if (base.startsWith('i_')) { for (const [n, re] of ROOM_CATS) if (re.test(base.slice(2))) return 'Möbel: ' + n; return 'Möbel: Sonstiges'; }
    for (const [n, re] of CATS) if (re.test(base)) return n;
    return 'Sonstiges';
  }

  // ───────── Katalog ─────────
  let CAT = null;
  E.catalog = () => {
    if (CAT) return CAT;
    const D = E.D, fam = new Map();
    D.names.forEach((n, i) => {
      if (n.includes('~')) return;                             // Begleitbilder kommen von selbst mit
      const base = n.replace(DIRS, ''), rest = /^rest/.test(D.sheets[D.ometa[i][11]].id);
      let f = fam.get(base); if (!f) { f = { key: base, idxs: [], rest: true, kind: 'obj' }; fam.set(base, f); }
      f.idxs.push(i); if (!rest) f.rest = false;
    });
    const objs = [];
    for (const f of fam.values()) {
      f.idxs.sort((a, b) => dirRank(D.names[a], f.key) - dirRank(D.names[b], f.key) || a - b);
      f.rep = f.idxs[0]; f.cat = f.rep >= E.nBase ? 'Spezial (vom Spiel gebaut)' : catOf(f.key, f.rest); f.name = f.key.replace(/^i_/, '').replace(/_/g, ' '); objs.push(f);
    }
    objs.sort((a, b) => a.cat.localeCompare(b.cat, 'de') || a.key.localeCompare(b.key));
    // Hintergründe: Gelände, Böden (mit Schattierungsvarianten), Wände (Ober-/Unterteil, Tür), Sonstiges
    const bg = [], seen = new Set();
    D.terrains.forEach((n, i) => { if (n !== 'void') bg.push({ key: 't:' + n, kind: 'terrain', name: n, terr: i, cat: 'Gelände', members: [] }); });
    const names = Object.keys(D.decoIdx);
    const floorBase = names.filter(n => /^f_/.test(n) && !(/_(sl|s|l)$/.test(n) && D.decoIdx[n.replace(/_(sl|s|l)$/, '')] != null));
    for (const b of floorBase) { const mem = [b, b + '_s', b + '_l', b + '_sl'].filter(x => D.decoIdx[x] != null); mem.forEach(x => seen.add(x)); bg.push({ key: 'f:' + b, kind: 'floor', name: b.slice(2).replace(/_/g, ' '), cat: /carpet|mat|tatami/.test(b) ? 'Böden: Teppiche' : 'Böden', members: mem, rep: b }); }
    const wm = new Map();
    for (const n of names) { const m = /^w_(.+?)(_door)?_(top|base)$/.exec(n); if (!m) continue; seen.add(n); if (!wm.has(m[1])) wm.set(m[1], []); wm.get(m[1]).push(n); }
    for (const [m, mem] of wm) bg.push({ key: 'w:' + m, kind: 'wall', name: m.replace(/_/g, ' '), cat: 'Wände', members: mem.sort(), rep: 'w_' + m + '_base' });
    for (const n of names) if (!seen.has(n)) { seen.add(n); bg.push({ key: 'm:' + n, kind: 'misc', name: n.replace(/_/g, ' '), cat: 'Sonstiges', members: [n], rep: n }); }
    // Wand-Zubehör (Kappen, Fenster) gehört zu den Wänden
    for (const f of bg) if (f.kind === 'misc' && /^w_/.test(f.members[0])) f.cat = 'Wände';
    CAT = { objs, bg, byKey: new Map(objs.concat(bg).map(f => [f.key, f])), famOfIdx: new Map() };
    for (const f of objs) for (const i of f.idxs) CAT.famOfIdx.set(i, f);
    return CAT;
  };
  const dirRank = (n, base) => { const s = n.slice(base.length); const k = DIR_ORDER.indexOf(s); return k < 0 ? 99 : k; };
  E.famOfIdx = i => E.catalog().famOfIdx.get(i);
  /** zugehörige Familie eines Tile-Namens */
  E.bgFamOfTile = name => E.catalog().bg.find(f => f.members.includes(name));

  // ───────── Vorschaubilder ─────────
  /** zeichnet das Vorschaubild eines Sprites in eine Leinwand (ganzzahlig vergrößert, wenn klein); maxW/maxH = Platz */
  E.thumbCanvas = (idx, maxW, maxH, scaleMax) => {
    const t = E.lib.t[idx], c = document.createElement('canvas');
    if (!t) { c.width = c.height = 1; return c; }
    const k = Math.max(1, Math.min(scaleMax || 3, Math.floor(Math.min(maxW / t[2], maxH / t[3])))) || 1;
    c.width = t[2] * k; c.height = t[3] * k; c.style.width = c.width + 'px'; c.style.height = c.height + 'px';
    const paint = () => { const im = idx >= E.nBase ? E.img(E.MAPDIR + 'lib/runtime.png') : (E.thumbs || E.img(E.MAPDIR + 'lib/thumbs.png')); if (!im) return false; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(im, t[0], t[1], t[2], t[3], 0, 0, c.width, c.height); return true; };
    if (!paint()) (idx >= E.nBase ? E.imgP(E.MAPDIR + 'lib/runtime.png') : E.thumbsP).then(() => { E.thumbs = E.img(E.MAPDIR + 'lib/thumbs.png'); paint(); });
    return c;
  };
  E.tileCanvas = (k, scale, maxPx) => {
    const c = document.createElement('canvas'); c.width = c.height = T; const s = Math.max(1, Math.min(scale || 3, Math.floor((maxPx || 48) / T)));
    c.style.width = c.style.height = T * s + 'px';
    const paint = () => { const im = E.img(E.MAPDIR + 'ground.png'); if (!im) return false; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, (k % E.D.cols) * T, Math.floor(k / E.D.cols) * T, T, T, 0, 0, T, T); return true; };
    if (!paint()) E.imgP(E.MAPDIR + 'ground.png').then(paint);
    return c;
  };
  E.terrCanvas = (terr, scale, maxPx) => E.tileCanvas(16 + E.D.rows[E.D.terrains[terr]][0] * E.D.cols, scale, maxPx);   // volle Kachel (Spalte 16) des Geländes
  E.bgThumb = (f, scale, maxPx) => {
    const D = E.D;
    if (f.kind === 'terrain') return E.tileCanvas(D.rows[f.name][0] * D.cols + 16, scale, maxPx);
    return E.tileCanvas(D.decoIdx[f.rep || f.members[0]], scale, maxPx);
  };

  // ───────── Zustand des Tilesets ─────────
  E.tsObjFams = () => {                       // Familien im Tileset der Karte (mit den vorhandenen Varianten)
    const m = new Map();
    for (const i of E.TS.chosen) { const f = E.famOfIdx(i); if (!f) continue; if (!m.has(f.key)) m.set(f.key, { fam: f, have: [] }); m.get(f.key).have.push(i); }
    return [...m.values()].sort((a, b) => a.fam.cat.localeCompare(b.fam.cat, 'de') || a.fam.key.localeCompare(b.fam.key));
  };
  E.tsBgFams = () => {
    const out = [], C = E.catalog();
    for (const f of C.bg) {
      if (f.kind === 'terrain') { if (E.TS.bgTerr.has(f.name)) out.push({ fam: f, have: [f.name] }); continue; }
      const have = f.members.filter(n => E.TS.bgTiles.has(n)); if (have.length) out.push({ fam: f, have });
    }
    return out;
  };
  /** wie oft steht ein Sprite/eine Familie auf der Karte */
  E.useCount = idxs => { const s = new Set(idxs); let n = 0; for (const o of E.M.objs) if (s.has(o[0])) n++; return n; };
  E.bgUseCount = f => {
    const M = E.M; let n = 0;
    if (f.kind === 'terrain') { for (let i = 0; i < M.terr.length; i++) if (M.terr[i] === f.terr) n++; return n; }
    const ks = new Set(f.members.map(x => E.D.decoIdx[x])); for (let i = 0; i < M.deco.length; i++) if (ks.has(M.deco[i])) n++; return n;
  };

  E.addObjFams = keys => {
    const C = E.catalog(); let last = null;
    E.edit(() => { for (const k of keys) { const f = C.byKey.get(k); if (!f) continue; E.TS.chosen.add(f.rep); last = f; } });
    return last;
  };
  E.addBgFams = keys => {
    const C = E.catalog(); let last = null;
    E.edit(() => { for (const k of keys) { const f = C.byKey.get(k); if (!f) continue; if (f.kind === 'terrain') E.TS.bgTerr.add(f.name); else f.members.forEach(n => E.TS.bgTiles.add(n)); last = f; } });
    return last;
  };
  E.removeObjFam = key => {
    const f = E.catalog().byKey.get(key); if (!f) return;
    if (E.useCount(f.idxs) > 0) { E.toast('„' + f.name + '“ steht noch auf der Karte – erst die Objekte entfernen.', true); return; }
    E.edit(() => { for (const i of f.idxs) E.TS.chosen.delete(i); });
  };
  E.removeBgFam = key => {
    const f = E.catalog().byKey.get(key); if (!f) return;
    if (E.bgUseCount(f) > 0) { E.toast('„' + f.name + '“ wird auf der Karte verwendet – erst übermalen.', true); return; }
    E.edit(() => { if (f.kind === 'terrain') E.TS.bgTerr.delete(f.name); else f.members.forEach(n => E.TS.bgTiles.delete(n)); });
  };

  // ───────── Galerie-Fenster ─────────
  /**
   * opts: { title, hint, items: [{ key, name, cat, kind, vn }], thumb(item) -> Element, ok(keys), okLabel }
   * Zeigt nur, was noch nicht im Tileset der Karte steht (das filtern die Aufrufer).
   */
  E.gallery = opts => {
    const items = opts.items, picked = new Set(); let cat = '*', q = '', shown = 0, lastClicked = null;
    const cats = [...new Set(items.map(i => i.cat))].sort((a, b) => a.localeCompare(b, 'de'));
    const cnt = c => items.filter(i => c === '*' || i.cat === c).length;
    const grid = el('div', { class: 'cards' });
    const search = el('input', { class: 'search', placeholder: 'Suchen … (Name, z. B. „chair“, „bed“, „palm“)', style: 'margin:0;flex:1' });
    const catBox = el('div', { class: 'cats' });
    const info = el('span', { class: 'muted' });
    const okBtn = el('button', { class: 'btn primary', disabled: true, onclick: () => done(true) }, opts.okLabel || 'Hinzufügen');
    const clearBtn = el('button', { class: 'btn small', onclick: () => { picked.clear(); refresh(true); } }, 'Auswahl leeren');
    let list = [];
    function match() { const s = q.trim().toLowerCase(); list = items.filter(i => (cat === '*' || i.cat === cat) && (!s || i.key.toLowerCase().includes(s) || i.name.toLowerCase().includes(s) || i.cat.toLowerCase().includes(s))); }
    function card(it) {
      const c = el('div', { class: 'card2' + (picked.has(it.key) ? ' on' : ''), title: it.key + (it.vn ? ' (' + it.vn + ' Ausrichtungen)' : '') }, opts.thumb(it), el('div', { class: 'nm' }, it.name), it.vn > 1 ? el('div', { class: 'vn' }, '×' + it.vn) : null);
      c.addEventListener('click', e => {
        if (e.shiftKey && lastClicked) {          // Bereich mit Umschalt
          const a = list.findIndex(x => x.key === lastClicked), b = list.findIndex(x => x.key === it.key);
          if (a >= 0 && b >= 0) { for (let k = Math.min(a, b); k <= Math.max(a, b); k++) picked.add(list[k].key); refresh(true); return; }
        }
        if (picked.has(it.key)) picked.delete(it.key); else picked.add(it.key);
        lastClicked = it.key; c.classList.toggle('on'); refresh();
      });
      c.addEventListener('dblclick', () => { picked.clear(); picked.add(it.key); done(true); });
      return c;
    }
    function more() { const end = Math.min(list.length, shown + 160); for (let k = shown; k < end; k++) grid.append(card(list[k])); shown = end; }
    function refresh(rebuild) {
      okBtn.disabled = !picked.size; okBtn.textContent = (opts.okLabel || 'Hinzufügen') + (picked.size ? ' (' + picked.size + ')' : '');
      clearBtn.style.visibility = picked.size ? 'visible' : 'hidden';
      info.textContent = list.length + ' von ' + items.length + ' Elementen' + (picked.size ? ' · ' + picked.size + ' gewählt' : '');
      if (rebuild) { grid.textContent = ''; shown = 0; more(); }
    }
    function cats2() { catBox.textContent = ''; for (const c of ['*'].concat(cats)) catBox.append(el('button', { class: 'chip' + (cat === c ? ' on' : ''), onclick: () => { cat = c; cats2(); match(); refresh(true); grid.parentElement.scrollTop = 0; } }, (c === '*' ? 'Alle' : c) + ' ' + cnt(c))); }
    search.addEventListener('input', () => { q = search.value; match(); refresh(true); });
    const body = el('div', { class: 'body' }, el('div', { class: 'row' }, search, info), catBox, grid);
    body.addEventListener('scroll', () => { if (shown < list.length && body.scrollTop + body.clientHeight > body.scrollHeight - 240) more(); });
    const win = el('div', { class: 'win gal' },
      el('header', {}, el('h2', {}, opts.title), el('button', { class: 'btn small', onclick: () => done(false) }, 'Schließen (Esc)')),
      el('div', { class: 'row', style: 'padding:6px 12px 0;color:var(--mute);font-size:13px' }, opts.hint || ''),
      body, el('footer', {}, clearBtn, el('span', { class: 'grow' }), el('span', { class: 'muted' }, 'Klick wählt · Umschalt+Klick wählt einen Bereich · Doppelklick fügt sofort hinzu'), okBtn));
    function done(ok) { E.ui.closeModal(); if (ok && picked.size) opts.ok([...picked]); }
    E.ui.openModal(win, { esc: () => done(false), enter: () => { if (picked.size) done(true); } });
    cats2(); match(); refresh(true); setTimeout(() => search.focus(), 30);
  };

  E.openObjGallery = () => {
    const C = E.catalog(), have = new Set(E.tsObjFams().map(x => x.fam.key));
    const items = C.objs.filter(f => !have.has(f.key)).map(f => ({ key: f.key, name: f.name, cat: f.cat, vn: f.idxs.length, fam: f }));
    if (!items.length) { E.toast('Alle Objekte sind schon im Tileset.'); return; }
    E.gallery({
      title: 'Objekte zum Tileset hinzufügen', hint: 'Gezeigt wird alles, was diese Karte noch nicht im Tileset hat. Ausrichtungen (×n) kommen beim Drehen von selbst dazu.',
      items, thumb: it => el('div', { style: 'display:flex;align-items:center;justify-content:center;width:100%;height:100%' }, E.thumbCanvas(it.fam.rep, 96, 74, 3)),
      okLabel: 'Hinzufügen', ok: keys => { const last = E.addObjFams(keys); E.toast(keys.length + (keys.length === 1 ? ' Objekt' : ' Objekte') + ' hinzugefügt – Tileset wird beim Speichern neu gebaut.'); E.ui.refreshSides(); if (last) E.ui.pickObj(last.key); },
    });
  };
  E.openBgGallery = () => {
    const C = E.catalog(), have = new Set(E.tsBgFams().map(x => x.fam.key));
    const items = C.bg.filter(f => !have.has(f.key) && !(E.outdoor === false && f.kind === 'terrain')).map(f => ({ key: f.key, name: f.name, cat: f.cat, fam: f, vn: f.kind === 'floor' || f.kind === 'wall' ? f.members.length : 0 }));
    if (!items.length) { E.toast('Alle Hintergründe sind schon im Tileset.'); return; }
    E.gallery({
      title: 'Hintergründe zum Tileset hinzufügen', hint: 'Gelände (Wasser, Sand, Gras …), Böden und Wände. Schattierungs- und Türvarianten kommen mit.',
      items, thumb: it => el('div', { style: 'display:flex;align-items:center;justify-content:center;width:100%;height:100%' }, E.bgThumb(it.fam, 5, 80)),
      okLabel: 'Hinzufügen', ok: keys => { const last = E.addBgFams(keys); E.toast(keys.length + ' Hintergrund' + (keys.length === 1 ? '' : 'elemente') + ' hinzugefügt.'); E.ui.refreshSides(); if (last) E.ui.pickBg(last.key); },
    });
  };
})();
