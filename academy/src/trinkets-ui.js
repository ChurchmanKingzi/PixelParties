// Fenster „Pockets“: Trinkets (mit Pixel-Sprite), Geschenke (Name, Text, Gesichter derer, die es bekanntlich mögen würden), andere Gegenstände, Fundfortschritt je Gebiet, verschenkte Trinkets.
// Daten aus 48-finds.js (STORY.finds); Trinkets liegen wie alle Gegenstände in S.items[<Name>]. Knopf „Pockets“ in der Kopfleiste
// (erste Gruppe, nach „Cards“); topbar-ui.js lässt ihn in Ruhe, weil er sein Symbol schon mitbringt.
// Eingebunden über _tail.html (<script src="trinkets-ui.js"> nach topbar-ui.js) oder, solange das fehlt, von 48-finds.js nachgeladen.
// Läuft nach _tail.html (nutzt S, $, esc, W, sfx, unlockAudio, STORY). Pixel-UI: harte Ringe aus box-shadow, keine Unschärfe, Farben
// aus den Oberflächen-Variablen bzw. der Palette (Sprites: STORY.finds.PX_COL).
(function () {
  'use strict';
  if (window.PPPockets || typeof STORY === 'undefined' || !STORY.finds) return;
  const FD = STORY.finds, T = FD.TRINKETS, names = new Set(Object.values(T).map(t => t.name));
  const idOf = (name) => Object.keys(T).find(k => T[k].name === name);
  function sprite(t, px) {
    const rows = (T[t] || {}).px; if (!rows) return '';
    const w = Math.max(...rows.map(r => r.length)), h = rows.length, s = px || 3; let r = '';
    rows.forEach((row, y) => { let x = 0; while (x < row.length) { const c = row[x], col = FD.PX_COL[c]; if (!col) { x++; continue; } let n = 1; while (row[x + n] === c) n++; r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" style="fill:' + col + '"/>'; x += n; } });
    return '<svg class="ppx" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * s + '" height="' + h * s + '" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }
  // Knopf-Symbol: kleiner Beutel (Zeichenraster wie in topbar-ui.js, Farben über die Oberflächen-Variablen)
  const BAG = ['...KKKK...', '..KDKKDK..', '...KGGK...', '.KKKKKKKK.', 'KGGGGGGGGK', 'KGEGGGGEGK', 'KGGGGGGGGK', 'KGGGGGGGGK', '.KGGGGGGK.', '..KKKKKK..'];
  const BCOL = { K: 'var(--bg)', G: 'var(--gold)', D: 'var(--dim)', E: 'var(--edge)' };
  function bagIcon() {
    let r = ''; BAG.forEach((row, y) => { let x = 0; while (x < row.length) { const c = row[x]; if (!BCOL[c]) { x++; continue; } let n = 1; while (row[x + n] === c) n++; r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" style="fill:' + BCOL[c] + '"/>'; x += n; } });
    return '<svg class="ppx" viewBox="0 0 10 10" width="20" height="20" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }
  // Gegenstände mit Sprite aus sprites-*.js (PPSPR.byName): kleines Bild vor dem Namen
  const sprOf = (name) => { try { const x = window.PPSPR && window.PPSPR.byName(name), r = x && (x.px || x.icon); return r ? window.PPSPR.svg(r, 2) : ''; } catch (e) { return ''; } };
  const castName = (id) => { try { return (typeof shownName === 'function' ? shownName(id) : null) || (W.cast[id] && W.cast[id].name) || id; } catch (e) { return id; } };

  // ── Geschenke (PPSPR.gifts aus sprites-gifts*.js): wer würde sich darüber freuen, soweit Rowan das weiß ──
  // Ein Gesicht erscheint, wenn Rowan die Figur kennt (met_<id>) UND eines davon gilt: Wissensschlüssel gw_<geschenk>_<figur>
  // (Szenen: LEARN('gw_g1_honey_baylee') oder PPGifts.learn), er hat es ihr schon geschenkt (s.giftLog), er kennt einen der
  // Hinweis-Fakten aus gift-hints.js (tools/gift_hints.js), oder sie ist mindestens „Friend“ (Zuneigung über 50).
  const GIFTS = () => (window.PPSPR && window.PPSPR.gifts) || {};
  const giftIdOf = (name) => { const g = GIFTS(); return Object.keys(g).find(k => g[k].name === name) || null; };
  const knows = (key) => !!(S && S.know && S.know.r && S.know.r[key] != null);
  function wantKnown(gid, npc) {
    if (!S || !S.flags['met_' + npc]) return false;
    if (knows('gw_' + gid + '_' + npc)) return true;
    if ((S.giftLog || []).some(e => e[0] === gid && e[1] === npc)) return true;
    const h = (window.PPGiftHints || {})[gid];
    if (h && (h[npc] || []).some(knows)) return true;
    try { return affection(npc) > 50; } catch (e) { return false; }
  }
  const wanters = (gid) => { const g = GIFTS()[gid]; return g ? [...new Set([].concat(g.for || []))] : []; };
  const knownWanters = (gid) => wanters(gid).filter(n => wantKnown(gid, n));
  // Gesicht: Kopf aus dem Pixel-Sprite der Figur (16×16 ab dem ersten deckenden Pixel, mittig über dem Kopf), ganzzahlig ×2.
  // FACE_FIX[id] = [Zeilen tiefer, feste Mitte]: hohe Hüte/Haare und Victorias Sonnenschirm würden sonst das Gesicht verdecken.
  const FACE_W = 16, FACE_H = 16, FACE_FIX = { victoria: [9, 12], willas: [5], baylee: [4] };
  function face(id) {
    const c = document.createElement('canvas'); c.width = FACE_W; c.height = FACE_H; c.className = 'pk-fc-c';
    const paint = (r) => {
      const im = r && r.px; if (!im) return false;
      const w = im.width, h = im.height, a = im.getContext('2d').getImageData(0, 0, w, h).data, op = (x, y) => a[(y * w + x) * 4 + 3] > 0;
      let y0 = 0; while (y0 < h && ![...Array(w).keys()].some(x => op(x, y0))) y0++;
      const fix = FACE_FIX[id] || []; y0 += fix[0] || 0;
      let x0 = w, x1 = -1; for (let y = y0; y < Math.min(h, y0 + 10); y++) for (let x = 0; x < w; x++) if (op(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      const cx = fix[1] != null ? fix[1] : x1 >= 0 ? (x0 + x1 + 1) >> 1 : w >> 1, g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, FACE_W, FACE_H);
      g.drawImage(im, cx - (FACE_W >> 1), y0, FACE_W, FACE_H, 0, 0, FACE_W, FACE_H); return true;
    };
    try { const p = typeof loadFig === 'function' ? loadFig(id) : null; if (p && p.then) p.then(r => { if (!paint(r) && typeof headCanvas === 'function') c.replaceWith(Object.assign(headCanvas(id, 32), { className: 'pk-fc-c' })); }); } catch (e) {}
    return c;
  }
  function facesHtml(gid) {
    const ks = knownWanters(gid);
    if (!ks.length) return '<div class="pk-who none">You do not know anyone who would want this yet.</div>';
    return '<div class="pk-who"><span class="l">Would like it:</span>' + ks.map(n => '<span class="pk-fc" data-face="' + esc(n) + '" title="' + esc(castName(n)) + '"><i></i><small>' + esc(typeof callName === 'function' ? callName(n) : castName(n)) + '</small></span>').join('') + '</div>';
  }
  const fillFaces = (root) => root.querySelectorAll('.pk-fc[data-face] > i').forEach(i => i.replaceWith(face(i.parentNode.dataset.face)));

  const st = document.createElement('style');
  st.textContent = [
    '.pk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:6px 0 4px}',
    '.pk-t{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 6px;background:var(--panel2);color:var(--text);border:0;font-family:var(--body);font-size:16px;line-height:1.05;text-align:center;cursor:pointer;',
    '  box-shadow:inset 2px 2px 0 0 var(--edge),inset -2px -2px 0 0 var(--bg),0 0 0 2px #000}',
    '.pk-t:hover,.pk-t:focus-visible,.pk-t.on{color:var(--gold);box-shadow:inset 2px 2px 0 0 var(--edge),inset -2px -2px 0 0 var(--bg),0 0 0 2px var(--gold)}',
    '.pk-t .ppx{display:block;image-rendering:pixelated}.pk-t .n{color:var(--gold);font-family:var(--title);font-size:12px}',
    '.pk-det{display:flex;gap:12px;align-items:center;padding:6px 10px;margin:8px 0;background:var(--bg);box-shadow:0 0 0 2px var(--edge);font-size:17px;color:var(--dim)}',
    '.pk-det b{color:var(--text);font-weight:400;font-family:var(--title);font-size:15px}.pk-det .ppx{flex:0 0 auto;image-rendering:pixelated}',
    '.pk-row{display:flex;gap:8px;align-items:center;padding:2px 0;font-size:17px}.pk-row .n{color:var(--gold);min-width:2.4ch;text-align:right}',
    '.pk-bar{display:inline-block;width:80px;height:8px;background:var(--bg);box-shadow:0 0 0 2px var(--edge);vertical-align:middle;margin:0 8px}',
    '.pk-bar i{display:block;height:100%;background:var(--gold)}',
    '.pk-area{display:flex;align-items:center;font-size:17px;padding:1px 0}.pk-area .a{flex:1;min-width:0}.pk-area .c{color:var(--gold);min-width:5ch;text-align:right}',
    '.pk-gifts{display:flex;flex-direction:column;gap:8px;margin:6px 0 4px}',
    '.pk-g{display:flex;gap:12px;align-items:flex-start;padding:8px 10px;background:var(--panel2);box-shadow:inset 2px 2px 0 0 var(--edge),inset -2px -2px 0 0 var(--bg),0 0 0 2px #000}',
    '.pk-g>.ppx{flex:0 0 auto;image-rendering:pixelated;margin-top:2px}.pk-g .bd{flex:1;min-width:0}',
    '.pk-g b{color:var(--gold);font-weight:400;font-family:var(--title);font-size:14px}.pk-g .n{color:var(--text);margin-left:6px}',
    '.pk-g .tx{color:var(--dim);font-size:17px;line-height:1.1;margin:2px 0 4px}',
    '.pk-who{display:flex;flex-wrap:wrap;align-items:flex-end;gap:6px 8px;font-size:16px}.pk-who .l{color:var(--text);align-self:center}.pk-who.none{color:var(--dim);font-style:italic}',
    '.pk-fc{display:inline-flex;flex-direction:column;align-items:center;gap:2px;cursor:default}',
    '.pk-fc-c{display:block;width:32px;height:32px;image-rendering:pixelated;background:var(--bg);box-shadow:0 0 0 2px var(--edge)}',
    '.pk-fc small{font-size:13px;color:var(--dim);line-height:1}',
  ].join('\n');
  document.head.append(st);

  let sel = null;
  function draw(o) {
    const items = S.items || {};
    const mine = FD.TIDS.filter(t => (items[T[t].name] || 0) > 0);
    let h = '<div><h2>Your pockets</h2><div class="note">Little things you have picked up around Caldera Key. Some people like being given things; talk to them and see.</div>';
    h += '<div class="hh">TRINKETS</div>';
    if (mine.length) {
      h += '<div class="pk-grid">' + mine.map(t => '<button class="pk-t' + (sel === t ? ' on' : '') + '" data-t="' + t + '" title="' + esc(T[t].name) + '">' + sprite(t, 3) + '<span>' + esc(T[t].name) + '</span>' + (items[T[t].name] > 1 ? '<span class="n">×' + items[T[t].name] + '</span>' : '') + '</button>').join('') + '</div>';
      const d = sel && mine.indexOf(sel) >= 0 ? sel : null;
      h += '<div class="pk-det" id="pkDet"' + (d ? '' : ' hidden') + '>' + (d ? sprite(d, 4) + '<div><b>' + esc(T[d].name) + '</b><br>' + esc(T[d].text) + '</div>' : '') + '</div>';
    } else h += '<div class="note">Nothing yet. Keep an eye out for anything that glints.</div>';
    const gifts = Object.entries(items).filter(([k, n]) => n > 0 && giftIdOf(k));
    h += '<div class="hh">GIFTS</div>';
    if (gifts.length) h += '<div class="pk-gifts">' + gifts.map(([k, n]) => { const gid = giftIdOf(k), g = GIFTS()[gid]; return '<div class="pk-g">' + window.PPSPR.svg(g.px, 3) + '<div class="bd"><b>' + esc(g.name) + '</b>' + (n > 1 ? '<span class="n">×' + n + '</span>' : '') + '<div class="tx">' + esc(g.text) + '</div>' + facesHtml(gid) + '</div></div>'; }).join('') + '</div>';
    else h += '<div class="note">No gifts on you. The shops and stalls in Port Mulligan sell most things somebody here would be glad of.</div>';
    const other = Object.entries(items).filter(([k, n]) => n > 0 && !names.has(k) && !giftIdOf(k));
    h += '<div class="hh">THINGS YOU CARRY</div>' + (other.length ? other.map(([k, n]) => '<div class="pk-row"><span class="n">' + n + '</span>' + sprOf(k) + '<span>' + esc(k) + '</span>' + (window.PPCards && (window.PPCards.isPack ? window.PPCards.isPack(k) : k === 'Booster Pack') ? ' <button data-pkopen="' + esc(k) + '">Open one</button>' : '') + '</div>').join('') : '<div class="note">Nothing but what you came with.</div>');
    const fl = S.flags || {}, byArea = {};
    for (const f of FD.FINDS) { const a = (byArea[f.area] = byArea[f.area] || [0, 0]); a[1]++; if (fl['find_' + f.id]) a[0]++; }
    const got = FD.FINDS.filter(f => fl['find_' + f.id]).length;
    h += '<div class="hh">FINDS</div><div class="pk-area"><span class="a">Hidden things found</span><span class="pk-bar"><i style="width:' + Math.round(100 * got / FD.FINDS.length) + '%"></i></span><span class="c">' + got + ' / ' + FD.FINDS.length + '</span></div>';
    for (const [a, name] of Object.entries(FD.AREAS)) { const v = byArea[a]; if (v) h += '<div class="pk-area"><span class="a">· ' + esc(name) + '</span><span class="c">' + v[0] + ' / ' + v[1] + '</span></div>'; }
    const log = (S.giftLog || []).slice(-6).reverse();
    if (log.length) h += '<div class="hh">GIVEN AWAY</div>' + log.map(([t, id, day, kind]) => '<div class="pk-row">' + (T[t] ? sprite(t, 2) : '') + '<span>' + esc(T[t] ? T[t].name : t) + ' to ' + esc(castName(id)) + ' · Day ' + day + (kind === 'love' ? ' · <span style="color:var(--gold)">a favorite</span>' : kind === 'hate' ? ' · <span class="note">not a hit</span>' : '') + '</span></div>').join('');
    h += '<p><button id="ovok">Close</button></p></div>';
    o.innerHTML = h; fillFaces(o);
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
    o.querySelectorAll('.pk-t').forEach(b => b.onclick = () => { sel = sel === b.dataset.t ? null : b.dataset.t; draw(o); });
    o.querySelectorAll('[data-pkopen]').forEach(b => { b.onclick = () => window.PPCards.openBooster(() => draw(o), b.dataset.pkopen); });
  }
  function openPockets() { if (!S) return; try { unlockAudio(); } catch (e) {} sfx('ui_prompt_open', .35); const o = $('overlay'); o.hidden = false; draw(o); }

  // Knopf in der Kopfleiste, nach „Cards“ (Symbol schon drin, damit topbar-ui.js ihn nicht neu dekoriert)
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bPockets'; btn.title = 'Pockets: trinkets, gifts and finds';
  btn.innerHTML = bagIcon() + '<span class="lb">Pockets</span>'; btn.onclick = openPockets;
  const deck = document.getElementById('bDeck');
  if (deck && deck.parentNode) deck.parentNode.insertBefore(btn, deck.nextSibling);
  else { const top = document.getElementById('top'); if (top) top.append(btn); }
  window.PPPockets = { open: openPockets, sprite, idOf };
  // Geschenke für andere Fenster (People) und Szenen: learn(geschenk, figur) merkt sich, dass die Figur es mögen würde
  window.PPGifts = { idOf: giftIdOf, wanters, knownWanters, wantKnown, face,
    knownFor: (npc) => Object.keys(GIFTS()).filter(gid => wanters(gid).indexOf(npc) >= 0 && wantKnown(gid, npc)),
    learn: (gid, npc) => { if (!S) return; S.know = S.know || { r: {}, n: {} }; S.know.r = S.know.r || {}; const k = 'gw_' + gid + '_' + npc; if (S.know.r[k] == null) S.know.r[k] = S.day; } };
  window.openPockets = openPockets;
})();
