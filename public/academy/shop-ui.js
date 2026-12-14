// ═══ GESCHLOSSENES MODUL: Ladenfenster (PPShopUI) ═══
// Gemeinsamer Grafik-Baukasten für alle Läden und Auswahlfenster der Academy (Spielgestalter-Wunsch 14.12.2026: „Generell alle
// Shop-Interfaces sind aktuell sehr hässlich … die müssen alle viel grafischer sein“): Campus Store, Sleeve & Binder (Kaufen und
// Verkaufen), Buddy Decks, Kartenkasten der Kirche. Ein Laden ist ein Schaufenster: gestreifte Markise, Holzschild mit Namen, die
// Person hinter dem Tresen (Gesicht + Spruch), Geldbeutel, Holzregale mit Ware zum Anklicken (Klick auf die Ware selbst kauft), ein
// Hängeschild mit Preis (Pixel-Münze) an jedem Stück, Tooltip beim Darüberfahren und eine Meldezeile unten.
// Schnittstelle (andere Dateien lesen nur diese):
//   PPShopUI.open({ cls, title, sub, accent: [Streifen1, Streifen2], keeper: { id, lines: [..] }, tabs: [{ id, label, count }], tab,
//                   render(ctl, body, tab), onClose() })           → ctl { el, body, tab, draw(), say(text), msg(text, 'good'|'bad'), purse(), close(), setTab(id) }
//   PPShopUI.item({ name, sub, price, note, art, artCls, state: 'ok' | 'poor' | 'sold' | 'owned', badge, count, stamp, onClick(el), tip() })  → Element
//   PPShopUI.shelf(label, items, { note })                          → Element (Holzbrett mit Schild)
//   PPShopUI.picker({ entries: [{ n, r, free, price, hint }], max, price: true|false, confirm(total, count), onConfirm(pairs, total),
//                     onChange(), empty, quick: true })              → Element (Kartenwahl mit Korb; für Verkaufen und Spenden)
//   PPShopUI.coin(px), PPShopUI.svg(rows, px, cols), PPShopUI.h(tag, cls, ...kids), PPShopUI.packArt(id), PPShopUI.sleeveArt(id),
//   PPShopUI.cardArt(name, k), PPShopUI.tipCard(name)
// Läuft nach _tail.html (S, $, esc, sfx) und vor cards-ui.js. Pixel-UI: harte Ringe, keine Unschärfe, Farben aus der Palette.
(function () {
  'use strict';
  if (window.PPShopUI) return;
  const click = (n, v) => { try { sfx(n || 'ui_click', v == null ? .3 : v); } catch (e) {} };
  const h = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids.flat()) if (k != null && k !== false) e.append(k && k.nodeType ? k : document.createTextNode(String(k))); return e; };
  const html = (tag, cls, s) => { const e = h(tag, cls); e.innerHTML = s; return e; };
  const E = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ── Pixel-Sprites (Zeichenraster → SVG ohne Glättung) ──
  const COL = { 1: '#fad54a', 2: '#f29a3e', 3: '#ee6428', 4: '#b62600', 5: '#f7f7ad' };
  function svg(rows, px, cols) {
    const c = cols || COL, w = Math.max(...rows.map(r => r.length)), hh = rows.length; let r = '';
    rows.forEach((row, y) => { let x = 0; while (x < row.length) { const ch = row[x]; if (ch === '.' || !c[ch]) { x++; continue; } let n = 1; while (row[x + n] === ch) n++; r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" fill="' + c[ch] + '"/>'; x += n; } });
    const s = document.createElement('span'); s.className = 'sx-svg'; s.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + hh + '" width="' + w * (px || 2) + '" height="' + hh * (px || 2) + '" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>'; return s;
  }
  const COIN = ['...4444...', '.44111144.', '.41551124.', '4155111234', '4151112234', '4111122234', '4111222334', '.41223334.', '.44333344.', '...4444...'];
  const coin = (px) => svg(COIN, px || 2);


  // ── Kleine Pixel-Sprites für Auswahlzeilen der Geschichte (Option { art: "postcard" }, _tail.html choose()): Postschalter ──
  const ART_COL = { k: '#27180c', p: '#f7e0b5', l: '#ebdcc1', r: '#e92f38', b: '#6d9bf8', B: '#2f539d', g: '#fad54a', w: '#886c44', W: '#6b4a2a', n: '#5bbd7e', d: '#29663f', s: '#a5b0c0', t: '#59606e' };
  const ART = {
    postcard: ['................', '.kkkkkkkkkkkkkk.', '.kllllllllrrrrk.', '.klbbbbblllrggk.', '.klbBBBblllrrrk.', '.klbbbbblllllkk.', '.kllllllkkkkllk.', '.kllllllllllllk.', '.kllllllkkkklkk.', '.kkkkkkkkkkkkkk.', '................'],
    letter: ['................', '.kkkkkkkkkkkkkk.', '.kplllllllllllk.', '.kkpllllllllllk.'.replace('kkp', 'kpk'), '.kpkplllllllpkk.', '.kplkplllllpkkk.', '.kpllkkpllkplkk.', '.kplllllkkllllk.', '.kllllllllllllk.', '.kkkkkkkkkkkkkk.', '................'],
    order: ['................', '.kkkkkkkkkkkkkk.', '.knnnnnnnnnnnnk.', '.kndddddnnnggnk.', '.knnnnnnnnngwgk.', '.kndddddddnggnk.', '.knnnnnnnnnnnnk.', '.kndddnndddnnnk.', '.knnnnnnnnnnnnk.', '.kkkkkkkkkkkkkk.', '................'],
    parcel: ['................', '...kkkkkkkkkk...', '..kwwwwrrwwwwk..', '.kkkkkkkrrkkkkk.', '.kwwwwwwrrwwwwk.', '.kwwwlllrrwwwwk.', '.kwwwlkklrwwwwk.', '.kwwwlllrrwwwwk.', '.kWWWWWWrrWWWWk.', '.kkkkkkkkkkkkkk.', '................'],
    pigeon: ['................', '.kkkkkkkkkkkkkk.', '.kWWkWWWkWWWWk..'.replace('..', 'k.'), '.kWkkWkkkWkkWk..'.replace('..', 'k.'), '.kkkkkkkkkkkkkk.', '.kWkkWkkkWkkWk..'.replace('..', 'k.'), '.kWWkWWWkWWWWk..'.replace('..', 'k.'), '.kkkkkkkkkkkkkk.', '................'],
    ship: ['................', '.......kk.......', '......kppk......', '.....kppppk.....', '....kpppppppk...', '.kkkkkkkkkkkkkk.', '.kwwwwwwwwwwwwk.', '..kwwwwwwwwwwk..', '...kkkkkkkkkk...', '.bbbbbbbbbbbbbb.', '................'],
  };
  const sprite = (key, px) => { const rows = ART[key]; return rows ? svg(rows, px || 4, ART_COL) : null; };

  // ── Bilder der Ware ──
  // Boosterpacks: die echten Packbilder des Spiels (/data/shop/Boosterpacks/<pack>/<pack>-N.png, 192×320, hier genau halb groß);
  // ohne Katalog (Seite allein geöffnet) ein gezeichnetes Päckchen in der Farbe des Sets.
  let CATALOG = null;
  fetch('/data/shop/Boosterpacks/boosters.json').then(r => r.ok ? r.json() : null).then(j => { CATALOG = j && j.packs ? j : null; }).catch(() => {});
  const PACK_TONE = { clash: ['#e94e53', '#9d342f'], monia: ['#6d9bf8', '#2f539d'], future: ['#ac87de', '#58238c'], world1: ['#5bbd7e', '#29663f'], world2: ['#07aec5', '#1788bd'],
    community: ['#f4ae64', '#be680e'], trials: ['#f174ab', '#a60f39'], hero: ['#fbc86a', '#c68206'], ability: ['#a5b0c0', '#59606e'] };
  function packSprite(id) {
    const [A, B] = PACK_TONE[id] || PACK_TONE.hero, c = document.createElement('canvas'); c.width = 24; c.height = 40; c.className = 'sx-packimg'; c.setAttribute('data-pp-px', 'aus');
    const g = c.getContext('2d'), f = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };
    f(0, 0, 24, 40, '#12101f'); f(1, 1, 22, 38, A); f(1, 1, 22, 3, '#fff8e8'); f(1, 36, 22, 3, '#fff8e8'); f(20, 4, 3, 32, B);
    for (let y = 4; y < 36; y += 2) for (let x = 1; x < 20; x += 2) if (((x + y) >> 1) % 2) f(x, y, 1, 1, B);   // 2×2-Dither
    f(6, 12, 12, 14, '#12101f'); f(7, 13, 10, 12, '#fff8e8'); f(11, 15, 2, 8, B); f(9, 18, 6, 2, B);
    return c;
  }
  function packArt(id) {
    const wrap = h('span', 'sx-packart'), variant = CATALOG && (CATALOG.packs.find(p => p.id === id) || {}).variants;
    if (variant && variant.length) {
      const v = variant[((S && S.day) || 1) % variant.length], im = new Image(); im.className = 'sx-packimg'; im.alt = ''; im.setAttribute('data-pp-px', 'aus');
      im.onerror = () => { im.remove(); wrap.append(packSprite(id)); }; im.src = '/data/shop/Boosterpacks/' + v.base; wrap.append(im);
    } else wrap.append(packSprite(id));
    return wrap;
  }
  const sleeveArt = (id) => { if (!id) return h('span', 'sx-sleeveimg sx-sleevestd'); const im = new Image(); im.className = 'sx-sleeveimg'; im.alt = ''; im.setAttribute('data-pp-px', 'aus'); im.src = 'assets/sleeves/' + id + '.png'; return im; };
  // Kartenmotiv (76×51) ganzzahlig vergrößert (zoom k); bis das Atlasbild da ist, ein Karomuster
  function cardArt(n, k) {
    k = k || 2; const d = h('span', 'sx-cardart'); d.style.width = 76 * k + 'px'; d.style.height = 51 * k + 'px';
    try { const a = window.PPCards.artDiv(n); a.style.zoom = k; d.append(a); } catch (e) {}
    return d;
  }
  function tipCard(n) { const box = h('div', 'sx-tipcard'); try { window.PPCards.showDetail(box, n); box.hidden = false; const a = box.querySelector('.art'); if (a) a.style.zoom = 2; } catch (e) { box.textContent = n; } return box; }

  // ── Tooltip ──
  let tipEl = null;
  function tipOn(el, make) {
    const show = () => {
      if (!tipEl) { tipEl = h('div', 'sx-tip'); document.body.append(tipEl); }
      tipEl.replaceChildren(); const c = make(); if (!c) return; tipEl.append(c.nodeType ? c : html('div', '', c)); tipEl._for = el; tipEl.hidden = false;
      const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, hh = tipEl.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
      // unter der Ware, sonst darüber, sonst daneben (so deckt der Tooltip nie den Korb oder das Nachbarregal zu)
      let x = Math.min(Math.max(6, r.left), Math.max(6, vw - w - 6)), y;
      if (r.bottom + 6 + hh <= vh - 6) y = r.bottom + 6; else if (r.top - 6 - hh >= 6) y = r.top - 6 - hh;
      else { x = r.right + 8; if (x + w > vw - 6) x = Math.max(6, r.left - w - 8); y = Math.min(Math.max(6, r.top - 4), Math.max(6, vh - hh - 6)); }
      tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
    };
    const hide = () => { if (tipEl && tipEl._for === el) { tipEl.hidden = true; tipEl._for = null; } };
    el.addEventListener('mouseenter', show); el.addEventListener('focus', show); el.addEventListener('mouseleave', hide); el.addEventListener('blur', hide);
  }
  document.addEventListener('mousemove', () => { if (tipEl && !tipEl.hidden && (!tipEl._for || !tipEl._for.isConnected)) { tipEl.hidden = true; tipEl._for = null; } });
  const tipHideAll = () => { if (tipEl) { tipEl.hidden = true; tipEl._for = null; } };

  // ── Ware, Brett ──
  const tag = (price, state) => h('span', 'sx-tag' + (state === 'poor' ? ' poor' : ''), coin(2), h('b', '', price));
  function item(it) {
    const b = h('button', 'sx-item st-' + (it.state || 'ok') + (it.cls ? ' ' + it.cls : '')); b.type = 'button';
    b.append(h('span', 'sx-art' + (it.artCls ? ' ' + it.artCls : ''), it.art), h('span', 'sx-nm', it.name));
    if (it.sub != null) b.append(html('span', 'sx-sub', it.sub));
    b.append(h('span', 'sx-plank'));
    if (it.state === 'owned') b.append(h('span', 'sx-tag own', it.stamp || 'YOURS'));
    else if (it.state === 'sold') b.append(h('span', 'sx-tag sold', it.stamp || 'SOLD OUT'));
    else if (it.price != null) b.append(tag(it.price, it.state));
    else if (it.note) b.append(h('span', 'sx-tag note', it.note));
    if (it.badge) b.append(h('i', 'sx-badge', it.badge));
    if (it.count) b.append(h('i', 'sx-count', '×' + it.count));
    b.onclick = (e) => { e.stopPropagation(); if (it.state === 'sold' || it.state === 'owned' || it.disabled) { click('ui_cancel', .25); return; } if (it.onClick) it.onClick(b, e); };
    if (it.tip) tipOn(b, it.tip);
    return b;
  }
  function shelf(label, items, o) {
    o = o || {}; const s = h('section', 'sx-shelf');
    s.append(h('div', 'sx-lab', label)); if (o.note) s.append(html('div', 'sx-shnote', o.note));
    const row = h('div', 'sx-row'); for (const i of items) row.append(i.nodeType ? i : item(i)); s.append(row); return s;
  }

  // ── Fenster ──
  function open(cfg) {
    const o = document.getElementById('overlay'); o.hidden = false; o.innerHTML = '';
    const win = h('div', 'sx-win ' + (cfg.cls || '')), ac = cfg.accent || ['#e92f38', '#ebdcc1']; win.style.setProperty('--sx-a', ac[0]); win.style.setProperty('--sx-b', ac[1]);
    const ctl = { el: win, tab: cfg.tab || (cfg.tabs && cfg.tabs[0] && cfg.tabs[0].id) || null, cfg };
    const keeper = h('div', 'sx-keeper'), face = h('span', 'sx-face'), say = h('div', 'sx-say');
    if (cfg.keeper) {
      keeper.append(face, say);
      try { const c = window.PPGifts && window.PPGifts.face ? window.PPGifts.face(cfg.keeper.id) : null; if (c) { c.className = 'sx-face-c'; face.append(c); } } catch (e) {}
    }
    ctl.say = (t) => { say.textContent = t; };
    const lines = (cfg.keeper && cfg.keeper.lines) || []; if (lines.length) ctl.say(lines[Math.floor(Math.random() * lines.length)]);
    const sign = h('div', 'sx-sign', h('h2', '', cfg.title), cfg.sub ? html('div', 'sx-subt', cfg.sub) : null);
    const purse = h('div', 'sx-purse', coin(3), h('b', '', '0'), h('span', '', 'SC'));
    ctl.purse = () => { purse.querySelector('b').textContent = S.coins; };
    const leave = h('button', 'sx-leave', cfg.leave || 'Leave'); leave.title = 'Leave the shop (Esc)';
    const top = h('div', 'sx-top', keeper, sign, h('div', 'sx-right', purse, leave));
    const tabs = cfg.tabs ? h('div', 'sx-tabs') : null, body = h('div', 'sx-body'), foot = h('div', 'sx-foot'), msg = h('div', 'sx-msg'); ctl.body = body; foot.append(msg);
    ctl.msg = (t, kind) => { msg.textContent = t || ''; msg.className = 'sx-msg' + (kind ? ' ' + kind : ''); };
    win.append(h('div', 'sx-awn'), top); if (tabs) win.append(tabs); win.append(body, foot); o.append(win);
    const onKey = (e) => { if (e.key === 'Escape' && !o.hidden && o.contains(win)) { e.stopPropagation(); close(); } };
    function close() { tipHideAll(); document.removeEventListener('keydown', onKey, true); o.hidden = true; o.innerHTML = ''; if (cfg.onClose) { try { cfg.onClose(); } catch (e) {} } }
    ctl.close = close; leave.onclick = (e) => { e.stopPropagation(); click(); close(); };
    document.addEventListener('keydown', onKey, true);
    ctl.setTab = (id) => { if (ctl.tab !== id) click(); ctl.tab = id; ctl.msg(''); ctl.draw(true); };
    ctl.draw = (reset) => {
      tipHideAll();
      if (tabs) { tabs.replaceChildren(); for (const t of cfg.tabs) { const b = h('button', 'sx-tabbtn' + (t.id === ctl.tab ? ' on' : ''), t.label, t.count != null ? h('small', '', t.count) : null); b.onclick = (e) => { e.stopPropagation(); ctl.setTab(t.id); }; tabs.append(b); } }
      const st = reset ? 0 : body.scrollTop; body.replaceChildren(); cfg.render(ctl, body, ctl.tab); body.scrollTop = st; ctl.purse();
    };
    ctl.draw(true); return ctl;
  }

  // ── Kartenwahl mit Korb (Verkaufen, Spenden) ──
  // entries: [{ n, r, free, price, hint, cap }] — Name, Seltenheit, freie Kopien, SC je Kopie, kurzer Zusatz, Höchstzahl dieser Zeile
  const RANKS = ['common', 'uncommon', 'rare', 'prismatic', 'super', 'storm', 'spectral', 'stained', 'umbra'];
  function picker(cfg) {
    const LABEL = (window.PPCards || {}).LABEL || {}, money = cfg.price !== false;
    const key = (x) => x.n + '|' + x.r, sel = new Map(); let filter = 'all', q = '';
    const entries = cfg.entries.slice().sort((a, b) => RANKS.indexOf(b.r) - RANKS.indexOf(a.r) || a.n.localeCompare(b.n));
    const total = () => { let t = 0, c = 0; for (const x of entries) { const k = sel.get(key(x)) || 0; c += k; t += k * (x.price || 0); } return [t, c]; };
    const cap = (x) => Math.min(x.free, x.cap == null ? 1e9 : x.cap), room = () => (cfg.max == null ? 1e9 : cfg.max) - total()[1];
    const wrap = h('div', 'sx-pick'), left = h('div', 'sx-pl'), right = h('div', 'sx-pr');
    const bar = h('div', 'sx-pbar'), qi = h('input', 'sx-q'); qi.placeholder = 'Search by name…'; qi.type = 'text';
    const chips = h('div', 'sx-chips'), grid = h('div', 'sx-pgrid'), basket = h('div', 'sx-bk');
    const CH = [['all', 'All'], ['common', 'Common'], ['uncommon', 'Uncommon'], ['rare', 'Rare'], ['up', 'Prismatic +']];
    function add(x, n) {
      const k = sel.get(key(x)) || 0, m = Math.min(n || 1, cap(x) - k, room());
      if (m <= 0) { click('ui_cancel', .25); if (room() <= 0 && cfg.onFull) cfg.onFull(); return false; }
      sel.set(key(x), k + m); return true;
    }
    function drop(x, n) { const k = sel.get(key(x)) || 0, m = Math.min(n || 1, k); if (m <= 0) return; if (k - m) sel.set(key(x), k - m); else sel.delete(key(x)); }
    function paintGrid() {
      grid.replaceChildren(); const ql = q.trim().toLowerCase();
      const shown = entries.filter(x => (filter === 'all' || (filter === 'up' ? RANKS.indexOf(x.r) >= 3 : x.r === filter)) && (!ql || x.n.toLowerCase().indexOf(ql) >= 0));
      if (!shown.length) grid.append(h('div', 'sx-empty', entries.length ? 'Nothing matches.' : (cfg.empty || 'Nothing here.')));
      for (const x of shown) {
        const k = sel.get(key(x)) || 0, b = h('button', 'sx-pc ppc-r-' + x.r + (k ? ' on' : '')); b.type = 'button';
        b.append(h('span', 'sx-pcart', cardArt(x.n, 2)), h('span', 'sx-pcn', x.n), html('span', 'sx-pcm', '<span class="ppc-rt ' + x.r + '">' + E(LABEL[x.r] || x.r) + '</span> <b>×' + x.free + '</b>' + (x.hint ? '<em>' + E(x.hint) + '</em>' : '')));
        if (money) b.append(h('span', 'sx-tag', coin(2), h('b', '', x.price)));
        if (k) b.append(h('i', 'sx-badge on', k + ' / ' + cap(x)));
        b.onclick = (e) => { e.stopPropagation(); if (add(x, e.shiftKey ? cap(x) : 1)) click('ui_click', .3); paintAll(); };
        b.oncontextmenu = (e) => { e.preventDefault(); drop(x); click('ui_click', .2); paintAll(); };
        tipOn(b, () => tipCard(x.n));
        grid.append(b);
      }
    }
    function paintBasket() {
      basket.replaceChildren(); const [t, c] = total(), rows = entries.filter(x => sel.get(key(x)));
      basket.append(h('div', 'sx-bkh', cfg.basketTitle || (money ? 'TO SELL' : 'FOR THE BOX'), h('small', '', c + (cfg.max != null ? ' / ' + cfg.max : ''))));
      const list = h('div', 'sx-bkl');
      if (!rows.length) list.append(h('div', 'sx-bkempty', cfg.hintEmpty || 'Click cards to put them here. Right-click (or the – button) takes one back. Shift-click picks all copies.'));
      for (const x of rows) {
        const k = sel.get(key(x)), r = h('div', 'sx-bkr'), m = h('button', 'sx-pm', '–'), p = h('button', 'sx-pm', '+');
        m.onclick = (e) => { e.stopPropagation(); drop(x); click('ui_click', .2); paintAll(); }; p.onclick = (e) => { e.stopPropagation(); add(x); click('ui_click', .2); paintAll(); };
        r.append(m, h('b', 'sx-bkn', k), p, html('span', 'sx-bkt', E(x.n) + ' <span class="ppc-rt ' + x.r + '">' + E(LABEL[x.r] || x.r) + '</span>'), money ? h('span', 'sx-bkp', k * x.price) : null);
        list.append(r);
      }
      basket.append(list);
      const valuable = rows.filter(x => RANKS.indexOf(x.r) >= 3).reduce((a, x) => a + (sel.get(key(x)) || 0), 0);
      if (valuable && money) basket.append(h('div', 'sx-bkwarn', valuable + ' valuable ' + (valuable === 1 ? 'card' : 'cards') + ' in the basket. Look twice.'));
      const go = h('button', 'sx-go', cfg.confirm ? cfg.confirm(t, c) : (money ? 'Sell ' + c + ' for ' + t + ' SC' : 'Put ' + c + ' in the box'));
      go.disabled = !c; go.onclick = (e) => { e.stopPropagation(); if (!c) return; const pairs = []; for (const x of rows) for (let i = 0; i < sel.get(key(x)); i++) pairs.push([x.n, x.r]); if (cfg.onConfirm) cfg.onConfirm(pairs, t); };
      basket.append(go);
    }
    function paintAll() { paintGrid(); paintBasket(); if (cfg.onChange) cfg.onChange(total()); }
    const quick = h('div', 'sx-quick');
    if (cfg.quick !== false) {
      const q1 = h('button', 'sx-qb', 'Extras (keep best)'), q2 = h('button', 'sx-qb', 'All Commons'), q3 = h('button', 'sx-qb', 'Clear');
      q1.title = 'Every free copy except the best one of each card';
      q1.onclick = (e) => { e.stopPropagation(); sel.clear(); const by = {}; for (const x of entries) (by[x.n] = by[x.n] || []).push(x);
        for (const n of Object.keys(by)) { const list = by[n].slice().sort((a, b) => RANKS.indexOf(a.r) - RANKS.indexOf(b.r)); let need = list.reduce((a, x) => a + x.free, 0) - 1;
          for (const x of list) { if (need <= 0) break; const m = Math.min(need, cap(x), room()); if (m > 0) { sel.set(key(x), m); need -= m; } } }
        click('ui_click', .3); paintAll(); };
      q2.onclick = (e) => { e.stopPropagation(); for (const x of entries) if (x.r === 'common') add(x, cap(x)); click('ui_click', .3); paintAll(); };
      q3.onclick = (e) => { e.stopPropagation(); sel.clear(); click('ui_click', .2); paintAll(); };
      quick.append(q1, q2, q3);
    }
    for (const [id, l] of CH) { const b = h('button', 'sx-chip' + (id === filter ? ' on' : ''), l); b.onclick = (e) => { e.stopPropagation(); filter = id; chips.querySelectorAll('.sx-chip').forEach(c => c.classList.toggle('on', c === b)); click('ui_click', .2); paintGrid(); }; chips.append(b); }
    qi.oninput = () => { q = qi.value; paintGrid(); };
    bar.append(qi, chips); left.append(bar, grid); right.append(basket, quick); wrap.append(left, right);
    paintAll(); return wrap;
  }

  const CSS = `
#overlay>.sx-win{position:relative;display:flex;flex-direction:column;width:min(1060px,98vw);max-width:none;height:min(94vh,800px);max-height:none;overflow:hidden;padding:0;border:3px solid #fbc86a;
  background:#1a1626 repeating-conic-gradient(#201a30 0 25%,#1a1626 0 50%) 0 0/8px 8px;box-shadow:0 0 0 3px #000}
.sx-awn{flex:0 0 14px;background:repeating-linear-gradient(90deg,var(--sx-a) 0 20px,var(--sx-b) 20px 40px);box-shadow:0 4px 0 #27180c,0 7px 0 #000}
.sx-top{flex:0 0 auto;display:flex;align-items:center;gap:14px;padding:14px 14px 10px}
.sx-keeper{flex:0 1 330px;display:flex;align-items:center;gap:10px;min-width:0}.sx-keeper:empty{display:none}
.sx-face{flex:0 0 auto;width:56px;height:56px;display:grid;place-items:center;background:#27180c;box-shadow:0 0 0 2px #886c44,0 0 0 4px #27180c}
.sx-face-c{width:48px;height:48px;image-rendering:pixelated}
.sx-say{position:relative;flex:1 1 auto;min-width:0;padding:6px 10px;background:#f7e0b5;color:#27180c;font-size:17px;line-height:1.05;box-shadow:0 0 0 2px #27180c}
.sx-say:empty{display:none}.sx-say::before{content:"";position:absolute;left:-8px;top:14px;border:4px solid transparent;border-right:4px solid #27180c;border-left:0;box-sizing:content-box}
.sx-sign{flex:1 1 auto;min-width:0;text-align:center;padding:6px 14px;background:repeating-linear-gradient(0deg,#886c44 0 2px,#6b4a2a 2px 14px);box-shadow:0 0 0 3px #27180c,0 0 0 5px #b29466,0 5px 0 5px #27180c}
.sx-sign h2{margin:0;font-size:22px;color:#fbc86a;text-shadow:2px 2px 0 #27180c}.sx-subt{font-size:15px;color:#f7e0b5;line-height:1}
.sx-right{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.sx-purse{display:flex;align-items:center;gap:6px;padding:3px 10px;background:#12101f;box-shadow:0 0 0 2px #886c44;font-family:var(--title);font-size:18px;color:#fad54a}.sx-purse span:last-child{font-size:12px;color:#a79fc0}
.sx-purse b{font-weight:400}
.sx-leave{padding:2px 12px;font-family:var(--title);font-size:13px;background:#9d342f;border-color:#27180c;color:#fff8e8}.sx-leave:hover{background:#e92f38;border-color:#fbc86a}
.sx-tabs{flex:0 0 auto;display:flex;gap:6px;padding:4px 14px 0}
.sx-tabbtn{padding:5px 18px 4px;font-family:var(--title);font-size:14px;background:#27180c;color:#f7e0b5;border:0;box-shadow:0 0 0 2px #886c44;cursor:pointer}
.sx-tabbtn small{margin-left:6px;font-family:var(--body);font-size:15px;color:#fbc86a}.sx-tabbtn.on{background:#886c44;color:#fff8e8;box-shadow:0 0 0 2px #fbc86a}
.sx-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:12px 14px 6px;scrollbar-color:#fbc86a #4a3f6b;scrollbar-width:thin}
.sx-body>.sx-pick{height:100%}
.sx-bodypick{display:flex;flex-direction:column;overflow:hidden}.sx-bodypick>.sx-pick{flex:1 1 auto;min-height:0;height:auto}
.sx-wear{display:block;image-rendering:pixelated;max-width:140px;max-height:120px}.sx-single .sx-art{min-height:104px}
.sx-foot{flex:0 0 auto;min-height:36px;padding:6px 14px;background:#27180c;box-shadow:0 -3px 0 #886c44;display:flex;align-items:center}
.sx-msg{font-size:18px;color:#f7e0b5;line-height:1.05}.sx-msg.good{color:#92d3a9}.sx-msg.bad{color:#f8b4c8}
.sx-shelf{margin:0 0 18px}
.sx-lab{display:inline-block;margin:0 0 8px 6px;padding:2px 12px;font-family:var(--title);font-size:13px;letter-spacing:.08em;color:#fbc86a;background:#27180c;box-shadow:0 0 0 2px #886c44}
.sx-shnote{margin:0 0 8px 6px;font-size:16px;color:#a79fc0}
.sx-row{display:flex;flex-wrap:wrap;gap:0 2px;padding:0 6px}
.sx-item{position:relative;display:flex;flex-direction:column;align-items:center;width:164px;padding:8px 6px 8px;background:transparent;border:0;box-shadow:none;text-align:center;cursor:pointer;color:var(--text);font-family:var(--body)}
.sx-item .sx-art{display:grid;place-items:end center;min-height:112px;margin-bottom:4px}
.sx-item:hover:not(.st-sold):not(.st-owned) .sx-art,.sx-item:focus-visible .sx-art{transform:translateY(-4px)}
.sx-item:hover:not(.st-sold):not(.st-owned),.sx-item:focus-visible{background:#262038;outline:none;box-shadow:0 0 0 2px #fbc86a}
.sx-nm{font-size:18px;line-height:1.02;min-height:38px;display:flex;align-items:center;justify-content:center;color:var(--text)}
.sx-sub{font-size:15px;color:#a79fc0;line-height:1;min-height:16px}
.sx-plank{align-self:stretch;height:10px;margin:6px -6px 0;background:#886c44;box-shadow:inset 0 3px 0 #b29466,inset 0 -3px 0 #6b4a2a,0 3px 0 #27180c}
.sx-tag{position:relative;display:inline-flex;align-items:center;gap:5px;margin-top:10px;padding:1px 8px 0;background:#f7e0b5;color:#27180c;font-family:var(--title);font-size:15px;line-height:1.5;box-shadow:0 0 0 2px #27180c}
.sx-tag::before{content:"";position:absolute;left:50%;top:-8px;width:2px;height:8px;margin-left:-1px;background:#27180c}
.sx-tag b{font-weight:400}.sx-tag.poor{background:#9d342f;color:#fff8e8}.sx-tag.own{background:#29663f;color:#fff8e8;font-size:12px}.sx-tag.sold{background:#59606e;color:#d2d2db;font-size:12px}.sx-tag.note{font-size:12px}
.sx-badge{position:absolute;right:4px;top:2px;font-style:normal;font-family:var(--title);font-size:10px;line-height:1;padding:3px 4px;background:#fbc86a;color:#27180c;box-shadow:0 0 0 2px #27180c}
.sx-badge.on{background:#5bbd7e}
.sx-count{position:absolute;left:6px;top:4px;font-style:normal;font-family:var(--title);font-size:12px;color:#fbc86a;background:#12101f;padding:2px 4px;box-shadow:0 0 0 2px #27180c}
.sx-item.armed{background:#29663f;box-shadow:0 0 0 2px #92d3a9}.sx-item.armed .sx-tag.note{background:#fbc86a;font-size:11px}
.st-sold .sx-art>*{filter:grayscale(1) brightness(.6)}.st-sold,.st-owned{cursor:default}
.st-poor .sx-art>*{filter:brightness(.82)}
.sx-packimg{display:block;image-rendering:pixelated;width:96px;height:160px}.sx-packart{display:block}
.sx-sleeveimg{display:block;width:120px;height:168px;image-rendering:pixelated;box-shadow:0 0 0 2px #000}
.sx-sleevestd{background:repeating-conic-gradient(#262038 0 25%,#12101f 0 50%) 0 0/8px 8px;box-shadow:inset 0 0 0 4px #4a3f6b,0 0 0 2px #000}
.sx-cardart{display:block;position:relative;overflow:hidden;background:#0a0810;box-shadow:0 0 0 2px #000;image-rendering:pixelated}
.sx-cardart .art{width:76px;height:51px;border:0}.sx-cardart .art.none{background:repeating-conic-gradient(#262038 0% 25%,#1a1626 0% 50%) 0 0/8px 8px}
.sx-svg{display:inline-block;line-height:0}.sx-svg svg{display:block;image-rendering:pixelated}
.sx-tip{position:fixed;z-index:90;max-width:360px;padding:8px 10px;background:#12101f;color:var(--text);font-size:17px;line-height:1.1;box-shadow:0 0 0 2px #fbc86a,0 0 0 4px #000,5px 5px 0 4px #000;pointer-events:none}
.sx-tip[hidden]{display:none}.sx-tip b{font-weight:400;color:#fbc86a}.sx-tipcard{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;border:0}.sx-tipcard .art{width:76px;height:51px;border:0;flex:0 0 auto}
.opt-art{display:flex!important;align-items:center;gap:14px}.opt-art .opt-lab{flex:1 1 auto}.opt-art .sx-svg{flex:0 0 auto;padding:2px 4px;background:#886c44;box-shadow:0 0 0 2px #27180c}.opt-art:hover .sx-svg{background:#b29466}
/* Pockets › Packs */
.pkp-grid{display:flex;flex-wrap:wrap;gap:18px;padding:10px 4px}
.pkp-tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;width:172px;padding:12px 8px 10px;background:#262038;border:0;box-shadow:0 0 0 3px #4a3f6b,0 0 0 5px #000;cursor:pointer;font-family:var(--body);color:var(--text)}
.pkp-tile .sx-packimg{width:144px;height:240px}
.pkp-tile:hover,.pkp-tile:focus-visible{background:#332a4c;box-shadow:0 0 0 3px #fbc86a,0 0 0 5px #000;outline:none}.pkp-tile:hover .sx-packart{transform:translateY(-6px)}
.pkp-nm{font-size:19px;line-height:1;text-align:center}.pkp-go{font-family:var(--title);font-size:12px;padding:3px 8px;background:#29663f;color:#fff8e8;box-shadow:0 0 0 2px #92d3a9}.pkp-tile:hover .pkp-go{background:#5bbd7e;color:#12101f}
.pkp-tile.shake .sx-packart{animation:pkpShake .5s steps(1) 1}
@keyframes pkpShake{0%{transform:translate(0,0)}10%{transform:translate(-6px,0)}20%{transform:translate(6px,-3px)}30%{transform:translate(-6px,3px)}40%{transform:translate(6px,0)}50%{transform:translate(-9px,-3px)}60%{transform:translate(9px,3px)}70%{transform:translate(-9px,0)}80%{transform:translate(9px,-3px)}90%{transform:translate(-3px,3px)}100%{transform:translate(0,0)}}
/* Kartenwahl */
.sx-pick{display:flex;gap:14px;align-items:stretch;min-height:0}
.sx-pl{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;min-height:0}.sx-pr{flex:0 0 292px;display:flex;flex-direction:column;gap:8px;min-height:0}
.sx-pbar{flex:0 0 auto;display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
.sx-q{font:inherit;font-size:17px;flex:1 1 180px;min-width:120px;background:#0a0810;color:var(--text);border:2px solid #4a3f6b;padding:2px 8px}.sx-q:focus{outline:none;border-color:#fbc86a}
.sx-chips{display:flex;gap:4px;flex-wrap:wrap}.sx-chip,.sx-qb{padding:1px 9px;font-family:var(--title);font-size:11px;background:#27180c;color:#f7e0b5;border:0;box-shadow:0 0 0 2px #886c44}.sx-chip.on{background:#886c44;color:#fff8e8;box-shadow:0 0 0 2px #fbc86a}
.sx-pgrid{flex:1 1 auto;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));gap:10px;align-content:start;padding:4px 6px 8px 2px;scrollbar-color:#fbc86a #4a3f6b;scrollbar-width:thin}
.sx-pc{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 6px 8px;background:#262038;color:var(--text);border:0;box-shadow:inset 0 0 0 3px var(--rc,#4a3f6b),0 0 0 2px #000;text-align:center;cursor:pointer;font-family:var(--body)}
.sx-pc.ppc-r-common{--rc:#4a3f6b}.sx-pc.ppc-r-uncommon{--rc:#7fb069}.sx-pc.ppc-r-rare{--rc:#7fd6e8}.sx-pc.ppc-r-prismatic{--rc:#b48ae0}.sx-pc.ppc-r-super{--rc:#e8c170}.sx-pc.ppc-r-storm{--rc:#5a8de0}.sx-pc.ppc-r-spectral{--rc:#d8f6ff}.sx-pc.ppc-r-stained{--rc:#e08a4a}.sx-pc.ppc-r-umbra{--rc:#b48ae0}
.sx-pc:hover,.sx-pc:focus-visible{background:#332a4c;outline:none}.sx-pc.on{background:#29663f}
.sx-pcn{font-size:17px;line-height:1;min-height:34px;display:flex;align-items:center}.sx-pcm{font-size:15px;color:#a79fc0;line-height:1.1}.sx-pcm b{color:#fbc86a;font-weight:400}.sx-pcm em{color:#92d3a9;font-style:normal;display:block}
.sx-pc .sx-tag{margin-top:6px}.sx-pc .sx-tag::before{display:none}
.sx-empty{grid-column:1/-1;padding:24px;text-align:center;color:#a79fc0;font-size:19px}
.sx-bk{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;background:#12101f;box-shadow:0 0 0 2px #886c44;padding:8px}
.sx-bkh{flex:0 0 auto;display:flex;justify-content:space-between;font-family:var(--title);font-size:13px;letter-spacing:.08em;color:#fbc86a;margin-bottom:6px}.sx-bkh small{font-family:var(--body);font-size:16px;color:#f7e0b5}
.sx-bkl{flex:1 1 auto;min-height:60px;overflow-y:auto;scrollbar-color:#fbc86a #4a3f6b;scrollbar-width:thin}
.sx-bkempty{color:#a79fc0;font-size:16px;line-height:1.1;padding:4px}
.sx-bkr{display:flex;align-items:center;gap:6px;padding:2px 0;font-size:16px;line-height:1}.sx-bkn{flex:0 0 20px;text-align:center;font-weight:400;color:#fbc86a}.sx-bkt{flex:1 1 auto;min-width:0}.sx-bkp{flex:0 0 auto;color:#fad54a}
.sx-pm{flex:0 0 22px;padding:0;text-align:center;line-height:18px;box-shadow:none}
.sx-bkwarn{margin-top:6px;padding:3px 6px;font-size:15px;color:#f8b4c8;box-shadow:inset 3px 0 0 #e92f38}
.sx-go{margin-top:8px;flex:0 0 auto;padding:8px 10px;text-align:center;font-family:var(--title);font-size:15px;background:#29663f;color:#fff8e8;border-color:#92d3a9}.sx-go:hover:not(:disabled){background:#5bbd7e;color:#12101f}.sx-go:disabled{background:#262038;color:#a79fc0;border-color:#4a3f6b;opacity:.9}
.sx-quick{flex:0 0 auto;display:flex;gap:6px;flex-wrap:wrap}
@media (max-width:760px){.sx-pick{flex-direction:column}.sx-pr{flex:0 0 auto}.sx-keeper{display:none}.sx-top{flex-wrap:wrap}.sx-item{width:calc(50% - 4px)}}
@media (max-height:520px){#overlay>.sx-win{height:98vh}.sx-awn{flex-basis:8px}.sx-top{padding:6px 10px 4px}.sx-sign h2{font-size:17px}.sx-subt{display:none}.sx-face{width:40px;height:40px}.sx-face-c{width:32px;height:32px}.sx-foot{min-height:26px;padding:2px 10px}.sx-msg{font-size:15px}.sx-body{padding-top:6px}}
`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  window.PPShopUI = { sprite, open, item, shelf, picker, coin, svg, h, html, packArt, sleeveArt, cardArt, tipCard, tipOn, tag, click, esc: E };
})();
