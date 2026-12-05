// Fenster „Pockets“: Trinkets (mit Pixel-Sprite), andere Gegenstände, Fundfortschritt je Gebiet, verschenkte Trinkets.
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
  ].join('\n');
  document.head.append(st);

  let sel = null;
  function draw(o) {
    const items = S.items || {};
    const mine = FD.TIDS.filter(t => (items[T[t].name] || 0) > 0);
    let h = '<div><h2>Your pockets</h2><div class="note">Little things you have picked up around Caldera Key. Some people like being given things; talk to them and see.</div>';
    h += '<div class="hh">TRINKETS</div>';
    if (mine.length) {
      h += '<div class="pk-grid">' + mine.map(t => '<button class="pk-t' + (sel === t ? ' on' : '') + '" data-t="' + t + '" title="' + esc(T[t].name) + '">' + sprite(t, 4) + '<span>' + esc(T[t].name) + '</span>' + (items[T[t].name] > 1 ? '<span class="n">×' + items[T[t].name] + '</span>' : '') + '</button>').join('') + '</div>';
      const d = sel && mine.indexOf(sel) >= 0 ? sel : null;
      h += '<div class="pk-det" id="pkDet"' + (d ? '' : ' hidden') + '>' + (d ? sprite(d, 5) + '<div><b>' + esc(T[d].name) + '</b><br>' + esc(T[d].text) + '</div>' : '') + '</div>';
    } else h += '<div class="note">Nothing yet. Keep an eye out for anything that glints.</div>';
    const other = Object.entries(items).filter(([k, n]) => n > 0 && !names.has(k));
    h += '<div class="hh">THINGS YOU CARRY</div>' + (other.length ? other.map(([k, n]) => '<div class="pk-row"><span class="n">' + n + '</span>' + sprOf(k) + '<span>' + esc(k) + '</span>' + (window.PPCards && (window.PPCards.isPack ? window.PPCards.isPack(k) : k === 'Booster Pack') ? ' <button data-pkopen="' + esc(k) + '">Open one</button>' : '') + '</div>').join('') : '<div class="note">Nothing but what you came with.</div>');
    const fl = S.flags || {}, byArea = {};
    for (const f of FD.FINDS) { const a = (byArea[f.area] = byArea[f.area] || [0, 0]); a[1]++; if (fl['find_' + f.id]) a[0]++; }
    const got = FD.FINDS.filter(f => fl['find_' + f.id]).length;
    h += '<div class="hh">FINDS</div><div class="pk-area"><span class="a">Hidden things found</span><span class="pk-bar"><i style="width:' + Math.round(100 * got / FD.FINDS.length) + '%"></i></span><span class="c">' + got + ' / ' + FD.FINDS.length + '</span></div>';
    for (const [a, name] of Object.entries(FD.AREAS)) { const v = byArea[a]; if (v) h += '<div class="pk-area"><span class="a">· ' + esc(name) + '</span><span class="c">' + v[0] + ' / ' + v[1] + '</span></div>'; }
    const log = (S.giftLog || []).slice(-6).reverse();
    if (log.length) h += '<div class="hh">GIVEN AWAY</div>' + log.map(([t, id, day, kind]) => '<div class="pk-row">' + (T[t] ? sprite(t, 2) : '') + '<span>' + esc(T[t] ? T[t].name : t) + ' to ' + esc(castName(id)) + ' · Day ' + day + (kind === 'love' ? ' · <span style="color:var(--gold)">a favorite</span>' : kind === 'hate' ? ' · <span class="note">not a hit</span>' : '') + '</span></div>').join('');
    h += '<p><button id="ovok">Close</button></p></div>';
    o.innerHTML = h;
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
    o.querySelectorAll('.pk-t').forEach(b => b.onclick = () => { sel = sel === b.dataset.t ? null : b.dataset.t; draw(o); });
    o.querySelectorAll('[data-pkopen]').forEach(b => { b.onclick = () => window.PPCards.openBooster(() => draw(o), b.dataset.pkopen); });
  }
  function openPockets() { if (!S) return; try { unlockAudio(); } catch (e) {} sfx('ui_prompt_open', .35); const o = $('overlay'); o.hidden = false; draw(o); }

  // Knopf in der Kopfleiste, nach „Cards“ (Symbol schon drin, damit topbar-ui.js ihn nicht neu dekoriert)
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bPockets'; btn.title = 'Pockets: trinkets and finds';
  btn.innerHTML = bagIcon() + '<span class="lb">Pockets</span>'; btn.onclick = openPockets;
  const deck = document.getElementById('bDeck');
  if (deck && deck.parentNode) deck.parentNode.insertBefore(btn, deck.nextSibling);
  else { const top = document.getElementById('top'); if (top) top.append(btn); }
  window.PPPockets = { open: openPockets, sprite, idOf };
  window.openPockets = openPockets;
})();
