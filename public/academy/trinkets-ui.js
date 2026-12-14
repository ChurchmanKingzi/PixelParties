// Fenster „Pockets“: die Übersicht über alles Gesammelte, in Reitern — Trinkets, Geschenke, Tasche (übrige Gegenstände, Booster),
// Käfer, Vögel, Fische, Fotos, Sleeves (per Klick wählbar, gelten in Duellen) und Funde je Gebiet.
// Daten: 48-finds.js (STORY.finds), sprites-*.js (PPSPR), gift-hints.js (PPGiftHints), sleeves-data.js (PPSleeves).
// Spielstand: S.items[<Name>] (alle Gegenstände), S.dex = { bug: { id: { d: Tag, n: Anzahl, g: an Trixie } }, bird: { id: { d } },
//   fish: { id: { d, n } } } (PPDex.mark trägt ein), S.snaps (Rowans eigene Fotos, wie s.photos aufgebaut), S.photos (Pippas Film),
//   S.sleeves = { id: Tag } (gesammelt), S.sleeve = gewählte id oder null (Standardrückseite).
// Knopf „Pockets“ in der Kopfleiste (erste Gruppe, nach „Cards“). Läuft nach _tail.html (nutzt S, $, esc, W, sfx, unlockAudio,
// STORY, loadFig, sub, cmpFmtTime). Pixel-UI: harte Ringe aus box-shadow, keine Unschärfe, Farben aus den Oberflächen-Variablen.
(function () {
  'use strict';
  if (window.PPPockets || typeof STORY === 'undefined' || !STORY.finds) return;
  const FD = STORY.finds, T = FD.TRINKETS, names = new Set(Object.values(T).map(t => t.name));
  const P = () => window.PPSPR || {};
  const idOf = (name) => Object.keys(T).find(k => T[k].name === name);
  function sprite(t, px) {
    const rows = (T[t] || {}).px; if (!rows) return '';
    const w = Math.max(...rows.map(r => r.length)), h = rows.length, s = px || 3; let r = '';
    rows.forEach((row, y) => { let x = 0; while (x < row.length) { const c = row[x], col = FD.PX_COL[c]; if (!col) { x++; continue; } let n = 1; while (row[x + n] === c) n++; r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" style="fill:' + col + '"/>'; x += n; } });
    return '<svg class="ppx" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * s + '" height="' + h * s + '" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }
  const svgOf = (rows, px) => (rows && P().svg ? P().svg(rows, px) : '');
  // Umriss eines noch nicht gefundenen Tiers: alle Pixel in einem dunklen Blaugrau (Palette, Buchstabe y)
  const shadow = (rows, px) => svgOf((rows || []).map(r => r.replace(/[^.]/g, 'y')), px);
  // Knopf-Symbol: kleiner Beutel (Zeichenraster wie in topbar-ui.js, Farben über die Oberflächen-Variablen)
  const BAG = ['...KKKK...', '..KDKKDK..', '...KGGK...', '.KKKKKKKK.', 'KGGGGGGGGK', 'KGEGGGGEGK', 'KGGGGGGGGK', 'KGGGGGGGGK', '.KGGGGGGK.', '..KKKKKK..'];
  const BCOL = { K: 'var(--bg)', G: 'var(--gold)', D: 'var(--dim)', E: 'var(--edge)' };
  function bagIcon() {
    let r = ''; BAG.forEach((row, y) => { let x = 0; while (x < row.length) { const c = row[x]; if (!BCOL[c]) { x++; continue; } let n = 1; while (row[x + n] === c) n++; r += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" style="fill:' + BCOL[c] + '"/>'; x += n; } });
    return '<svg class="ppx" viewBox="0 0 10 10" width="20" height="20" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>';
  }
  const sprOf = (name) => { try { let x = P().byName && P().byName(name); if (!(x && (x.px || x.icon)) && window.PPCards && window.PPCards.isPack && window.PPCards.isPack(name)) x = P().byName('Booster Pack');   // Set-Booster und Ability Pack: Bild des Booster Packs
    const r = x && (x.px || x.icon); return r ? svgOf(r, 2) : ''; } catch (e) { return ''; } };
  const castName = (id) => { try { return (typeof shownName === 'function' ? shownName(id) : null) || (W.cast[id] && W.cast[id].name) || id; } catch (e) { return id; } };
  const placeName = (id) => { const p = (window.PaMapPlaces || {})[id]; return (p && p.name) || String(id).replace(/_/g, ' '); };
  const knows = (key) => !!(S && S.know && S.know.r && S.know.r[key] != null);

  // ── Wer würde sich worüber freuen: NUR, was Rowan aus Gesprächen oder Gerüchten weiß ──
  // Ein Gesicht erscheint, wenn Rowan die Figur kennt (met_<id>) UND
  //  · er den Wissensschlüssel gw_<ding>_<figur> hat (Gespräch oder Gerücht: LEARN('gw_g1_honey_baylee') bzw. PPGifts.learn), oder
  //  · er einen der Hinweis-Fakten aus gift-hints.js im Gespräch gelernt hat (nur Geschenke; tools/gift_hints.js), oder
  //  · sie es ihm selbst gezeigt hat: er hat es ihr geschenkt und es war ein Treffer (s.giftLog, Art „love“).
  // <ding> ist die Kennung des Geschenks (PPSPR.gifts) oder des Trinkets (STORY.finds.TRINKETS).
  const GIFTS = () => P().gifts || {};
  const giftIdOf = (name) => { const g = GIFTS(); return Object.keys(g).find(k => g[k].name === name) || null; };
  function wantKnown(thing, npc) {
    if (!S || !S.flags['met_' + npc]) return false;
    if (knows('gw_' + thing + '_' + npc)) return true;
    if ((S.giftLog || []).some(e => e[0] === thing && e[1] === npc && e[3] === 'love')) return true;
    const h = (window.PPGiftHints || {})[thing];
    return !!(h && (h[npc] || []).some(knows));
  }
  const wanters = (thing) => {
    if (T[thing]) { const out = []; for (const [npc, g] of Object.entries(FD.GIFTS || {})) if (g && g.love && g.love[thing]) out.push(npc);
      for (const [npc, v] of Object.entries(FD.LOVE_ANY || {})) if (v && v[0] === thing && out.indexOf(npc) < 0) out.push(npc); return out; }
    const g = GIFTS()[thing]; return g ? [...new Set([].concat(g.for || []))] : [];
  };
  const knownWanters = (thing) => wanters(thing).filter(n => wantKnown(thing, n));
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
  function facesHtml(thing) {
    const ks = knownWanters(thing);
    if (!ks.length) return '<div class="pk-who none">You have not heard of anyone who would want this yet.</div>';
    return '<div class="pk-who"><span class="l">Would like it:</span>' + ks.map(n => '<span class="pk-fc" data-face="' + esc(n) + '" title="' + esc(castName(n)) + '"><i></i><small>' + esc(typeof callName === 'function' ? callName(n) : castName(n)) + '</small></span>').join('') + '</div>';
  }
  const fillFaces = (root) => root.querySelectorAll('.pk-fc[data-face] > i').forEach(i => i.replaceWith(face(i.parentNode.dataset.face)));

  // ── Sammelbücher (Käfer, Vögel, Fische): S.dex ──
  const DEX = {
    bug: { list: () => P().bugs || {}, rows: (x) => x.icon },
    bird: { list: () => P().birds || {}, rows: (x) => x.icon },
    fish: { list: () => { const o = {}; for (const [k, v] of Object.entries(P().items || {})) if (v.kind === 'fish' || v.cat === 'fish') o[k] = v; return o; }, rows: (x) => x.px },
  };
  const dexOf = (kind) => ((S && S.dex) || {})[kind] || {};
  const dexMark = (kind, id, extra) => { if (!S) return; S.dex = S.dex || {}; const m = (S.dex[kind] = S.dex[kind] || {}); const e = (m[id] = m[id] || { d: S.day, n: 0 }); e.n = (e.n || 0) + 1; Object.assign(e, extra || {}); return e; };
  const RAR = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary' };
  const WHEN = { day: 'by day', night: 'at night', dawn: 'at dawn', dusk: 'at dusk', any: 'any time', morning: 'in the morning', evening: 'in the evening' };

  // ── Sleeves ──
  const SLEEVES = () => window.PPSleeves || [];
  const sleeveName = (id) => { const s = SLEEVES().find(x => x.id === id); return s ? s.name : id; };
  const ownSleeves = () => Object.keys((S && S.sleeves) || {}).filter(id => SLEEVES().some(x => x.id === id)).sort((a, b) => S.sleeves[a] - S.sleeves[b]);
  const sleeveImg = (id) => id ? '<img class="pk-sl-i" src="assets/sleeves/' + esc(id) + '.png" width="60" height="84" alt="">' : '<span class="pk-sl-i pk-sl-std"></span>';

  const st = document.createElement('style');
  st.textContent = [
    // festes Fenster (gleiche Höhe in jedem Reiter), gleich große Reiter im Raster, nur der Inhalt rollt
    '#overlay>.pk-win{display:flex;flex-direction:column;height:min(90vh,660px);max-width:800px;overflow:hidden}',
    '.pk-win>h2{flex:0 0 auto}',
    '.pk-tabs{flex:0 0 auto;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:2px 0 8px}',
    '.pk-tab{height:30px;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 4px;background:var(--panel2);color:var(--dim);border:0;font-family:var(--title);font-size:12px;cursor:pointer;white-space:nowrap;overflow:hidden;box-shadow:0 0 0 2px var(--edge)}',
    '.pk-tab small{font-family:var(--body);font-size:14px;margin:0;color:var(--gold)}.pk-tab:hover,.pk-tab:focus-visible{color:var(--text)}.pk-tab.on{color:var(--gold);box-shadow:0 0 0 2px var(--gold)}',
    '.pk-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:6px 8px 4px 6px;scrollbar-color:var(--gold) var(--edge);scrollbar-width:thin}',
    '.pk-foot{flex:0 0 auto;padding-top:8px;box-shadow:0 -2px 0 var(--edge);margin-top:6px}',
    '@media (max-width:640px){.pk-tabs{grid-template-columns:repeat(4,minmax(0,1fr))}}',
    '@media (max-height:520px){#overlay>.pk-win{height:98vh}.pk-tab{height:24px}.pk-foot{padding-top:4px;margin-top:2px}}',
    '.pk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:6px 0 4px}',
    '.pk-grid.dex{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}',
    '.pk-t{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 6px;background:var(--panel2);color:var(--text);border:0;font-family:var(--body);font-size:16px;line-height:1.05;text-align:center;cursor:pointer;',
    '  box-shadow:inset 2px 2px 0 0 var(--edge),inset -2px -2px 0 0 var(--bg),0 0 0 2px #000}',
    '.pk-t:hover,.pk-t:focus-visible,.pk-t.on{color:var(--gold);box-shadow:inset 2px 2px 0 0 var(--edge),inset -2px -2px 0 0 var(--bg),0 0 0 2px var(--gold)}',
    '.pk-t.no{color:var(--dim)}.pk-t .ppx{display:block;image-rendering:pixelated}.pk-t .n{color:var(--gold);font-family:var(--title);font-size:12px}',
    '.pk-det{display:flex;gap:12px;align-items:center;padding:6px 10px;margin:8px 0;background:var(--bg);box-shadow:0 0 0 2px var(--edge);font-size:17px;color:var(--dim)}',
    '.pk-det b{color:var(--text);font-weight:400;font-family:var(--title);font-size:15px}.pk-det .ppx{flex:0 0 auto;image-rendering:pixelated}.pk-det i{color:var(--text)}',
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
    '.pk-grid.sl{grid-template-columns:repeat(auto-fill,minmax(84px,1fr))}',
    '.pk-sl-i{display:block;width:60px;height:84px;image-rendering:pixelated;box-shadow:0 0 0 2px #000}',
    '.pk-sl-std{background:repeating-conic-gradient(var(--panel2) 0 25%,var(--bg) 0 50%) 0 0/6px 6px;box-shadow:inset 0 0 0 4px var(--edge),0 0 0 2px #000}',
    '.pk-t .use{color:var(--gold);font-family:var(--title);font-size:11px}',
    '.pk-sum{display:flex;align-items:center;font-size:17px;color:var(--dim);margin:2px 0 6px}',
  ].join('\n');
  document.head.append(st);

  // Reiter erst, wenn es die Mechanik gibt: Käfer (Kescher/Glas oder erster Käfer), Vögel (Futter, Fernrohr, Kamera oder erster Vogel),
  // Fische (Angel oder erster Fisch), Fotos (Kamera oder ein Foto), Rezepte (Rafas Heft bekannt oder ein Rezept)
  const hasItem = (...n) => n.some(k => ((S && S.items) || {})[k] > 0);
  const TAB_OPEN = {
    bug: () => hasItem('Bug Net', 'Bug Jar') || Object.keys(dexOf('bug')).length > 0,
    bird: () => hasItem('Birdseed', 'Fruit Feeder Mix', 'Telescope Token', 'Film Camera') || Object.keys(dexOf('bird')).length > 0,
    fish: () => hasItem('Fishing Rod', 'Bait Tin') || Object.keys(dexOf('fish')).length > 0,
    photos: () => hasItem('Film Camera') || (S.snaps || []).length > 0,
    recipes: () => !!(S.flags && S.flags.rc_known) || Object.keys(S.recipes || {}).length > 0,
  };
  const tabOpen = (id) => !TAB_OPEN[id] || TAB_OPEN[id]();
  let tab = 'trinkets', sel = null;
  const head = (title, got, all) => '<div class="pk-sum"><span style="flex:1">' + title + '</span>' + (all ? '<span class="pk-bar"><i style="width:' + Math.round(100 * got / all) + '%"></i></span><span style="color:var(--gold)">' + got + ' / ' + all + '</span>' : '') + '</div>';

  function tabTrinkets(items) {
    const mine = FD.TIDS.filter(t => (items[T[t].name] || 0) > 0);
    let h = '';
    if (mine.length) {
      h += '<div class="pk-grid">' + mine.map(t => '<button class="pk-t' + (sel === t ? ' on' : '') + '" data-sel="' + t + '" title="' + esc(T[t].name) + '">' + sprite(t, 3) + '<span>' + esc(T[t].name) + '</span>' + (items[T[t].name] > 1 ? '<span class="n">×' + items[T[t].name] + '</span>' : '') + '</button>').join('') + '</div>';
      const d = sel && mine.indexOf(sel) >= 0 ? sel : null;
      if (d) h += '<div class="pk-det">' + sprite(d, 4) + '<div><b>' + esc(T[d].name) + '</b><br>' + esc(T[d].text) + facesHtml(d) + '</div></div>';
    } else h += '<div class="note">Nothing yet. Keep an eye out for anything that glints.</div>';
    const log = (S.giftLog || []).slice(-8).reverse();
    if (log.length) h += '<div class="hh">GIVEN AWAY</div>' + log.map(([t, id, day, kind]) => { const g = T[t] ? null : GIFTS()[t]; return '<div class="pk-row">' + (T[t] ? sprite(t, 2) : g ? svgOf(g.px, 2) : '') + '<span>' + esc(T[t] ? T[t].name : g ? g.name : t) + ' to ' + esc(castName(id)) + ' · Day ' + day + (kind === 'love' ? ' · <span style="color:var(--gold)">a favorite</span>' : kind === 'hate' ? ' · <span class="note">not a hit</span>' : '') + '</span></div>'; }).join('');
    return h;
  }
  function tabGifts(items) {
    const gifts = Object.entries(items).filter(([k, n]) => n > 0 && giftIdOf(k));
    if (!gifts.length) return '<div class="note">No gifts on you. The shops and stalls in Port Mulligan sell most things somebody here would be glad of.</div>';
    return '<div class="pk-gifts">' + gifts.map(([k, n]) => { const gid = giftIdOf(k), g = GIFTS()[gid]; return '<div class="pk-g">' + svgOf(g.px, 3) + '<div class="bd"><b>' + esc(g.name) + '</b>' + (n > 1 ? '<span class="n">×' + n + '</span>' : '') + '<div class="tx">' + esc(g.text) + '</div>' + facesHtml(gid) + (EAT(k) ? ' <button data-pkeat="' + esc(k) + '">Eat</button>' : '') + '</div></div>'; }).join('') + '</div>';
  }
  function tabBag(items) {
    // Fische (kind "fish") stehen im Sammelbuch; gefangene, die Rowan bei sich trägt (für Ox und die Räucherei), bleiben in der Tasche sichtbar
    const other = Object.entries(items).filter(([k, n]) => n > 0 && !names.has(k) && !giftIdOf(k) && !(window.PPCards && window.PPCards.isPack && window.PPCards.isPack(k)));   // Booster haben ihren eigenen Reiter (cards-ui.js › Packs)
    const D = window.PPDrinks, top = (drankMsg ? '<div class="pk-det">' + esc(drankMsg) + '</div>' : '') + (D && D.note ? '<div class="note">' + esc(D.note()) + '</div>' : '') + (window.PPSnacks && window.PPSnacks.note() ? '<div class="note">' + esc(window.PPSnacks.note()) + '</div>' : '');
    if (!other.length) return top + '<div class="note">Nothing but what you came with.</div>';
    return top + other.map(([k, n]) => { const x = P().byName ? P().byName(k) : null; return '<div class="pk-row"><span class="n">' + n + '</span>' + sprOf(k) + '<span>' + esc(window.PPCards && window.PPCards.label ? window.PPCards.label(k) : k) + (x && x.text ? '<span class="note"> — ' + esc(x.text) + '</span>' : '') + (x && x.use ? '<span style="display:block;color:var(--gold)">' + esc(x.use) + '</span>' : '') + '</span>' + (window.PPCards && (window.PPCards.isPack ? window.PPCards.isPack(k) : k === 'Booster Pack') ? ' <button data-pkopen="' + esc(k) + '">Open one</button>' : '') + (D && D.isDrink && D.isDrink(k) ? ' <button data-pkdrink="' + esc(k) + '">Drink</button>' : '') + (EAT(k) ? ' <button data-pkeat="' + esc(k) + '">Eat</button>' : '') + '</div>'; }).join('');
  }
  function tabDex(kind) {
    const D = DEX[kind], list = Object.entries(D.list()), have = dexOf(kind), got = list.filter(([id]) => have[id]).length;
    const label = { bug: 'Bugs caught and named', bird: 'Birds spotted', fish: 'Fish landed' }[kind];
    let h = head(label, got, list.length);
    if (kind === 'bird' && P().scopeQuest) { const q = P().scopeQuest, seen = list.filter(([id, b]) => b.scope && have[id]).length; h += '<div class="pk-area"><span class="a">· Through the telescope (' + esc(q.title || 'the brass eye') + ')</span><span class="c">' + seen + ' / ' + list.filter(([, b]) => b.scope).length + '</span></div>'; }
    h += '<div class="pk-grid dex">' + list.map(([id, x]) => { const own = have[id]; return '<button class="pk-t' + (own ? '' : ' no') + (sel === kind + ':' + id ? ' on' : '') + '" data-sel="' + kind + ':' + id + '" title="' + esc(own ? x.name : '???') + '">' + (own ? svgOf(D.rows(x), 3) : shadow(D.rows(x), 3)) + '<span>' + esc(own ? x.name : '???') + '</span></button>'; }).join('') + '</div>';
    const d = sel && sel.indexOf(kind + ':') === 0 ? sel.slice(kind.length + 1) : null, x = d && D.list()[d];
    if (x) {
      const own = have[d];
      if (own) {
        const where = [].concat(x.where || []).map(placeName).join(', '), extra = [];
        if (x.rarity) extra.push(RAR[x.rarity] || x.rarity);
        if (where) extra.push(where + (x.when ? ' ' + (WHEN[x.when] || x.when) : ''));
        extra.push('first on Day ' + own.d + (own.n > 1 ? ', ' + own.n + ' so far' : ''));
        if (kind === 'bug' && own.g) extra.push('given to ' + castName('trixie'));
        h += '<div class="pk-det">' + svgOf(D.rows(x), 4) + '<div><b>' + esc(x.name) + '</b>' + (x.latin ? ' <i>' + esc(x.latin) + '</i>' : '') + '<br>' + esc(x.text) + '<br><span class="note">' + esc(extra.join(' · ')) + '</span></div></div>';
      } else h += '<div class="pk-det">' + shadow(D.rows(x), 4) + '<div><b>???</b><br>' + (kind === 'bug' ? 'Not caught yet. A net, a jar and a little patience.' : kind === 'bird' ? 'Not spotted yet. Some only show at the right hour, in the right weather.' : 'Not landed yet. Different water, different fish.') + (x.rarity ? '<br><span class="note">' + esc(RAR[x.rarity] || x.rarity) + '</span>' : '') + '</div></div>';
    }
    return h;
  }
  function tabPhotos() {
    const mine = (S.snaps || []), film = (S.photos || []);
    const row = (p) => '<div class="pk-row"><span>· ' + esc(typeof sub === 'function' ? sub(p.subject) : p.subject) + '<span class="note"> — Day ' + p.day + ', ' + (typeof cmpFmtTime === 'function' ? cmpFmtTime(p.minutes) : '') + (p.place && W.locations[p.place] ? ', ' + esc(W.locations[p.place].name || '') : '') + (p.developed ? ', developed' : '') + (p.off ? ', somewhere you should not have been' : '') + '</span></span></div>';
    let h = '<div class="hh">YOUR PHOTOS</div>' + (mine.length ? mine.map(row).join('') : '<div class="note">You do not have a camera of your own yet.</div>');
    if (S.flags.met_pippa && film.length) h += '<div class="hh">ON PIPPA\'S FILM</div>' + film.map(row).join('');
    return h;
  }
  function tabSleeves() {
    const own = ownSleeves(), cur = S.sleeve && own.indexOf(S.sleeve) >= 0 ? S.sleeve : null;
    let h = head('Card sleeves you have collected here. Click one to play with it.', own.length, SLEEVES().length);
    h += '<div class="pk-grid sl">' + [null].concat(own).map(id => '<button class="pk-t' + (cur === id ? ' on' : '') + '" data-sleeve="' + (id || '') + '" title="' + esc(id ? sleeveName(id) : 'Standard back') + '">' + sleeveImg(id) + '<span>' + esc(id ? sleeveName(id) : 'Standard back') + '</span>' + (cur === id ? '<span class="use">IN USE</span>' : '') + '</button>').join('') + '</div>';
    if (!own.length) h += '<div class="note">The Campus Store keeps a rack of sleeves.</div>';
    return h;
  }
  function tabFinds() {
    const fl = S.flags || {}, byArea = {};
    for (const f of FD.FINDS) { const a = (byArea[f.area] = byArea[f.area] || [0, 0]); a[1]++; if (fl['find_' + f.id]) a[0]++; }
    const got = FD.FINDS.filter(f => fl['find_' + f.id]).length;
    let h = head('Hidden things found', got, FD.FINDS.length);
    for (const [a, name] of Object.entries(FD.AREAS)) { const v = byArea[a]; if (v) h += '<div class="pk-area"><span class="a">· ' + esc(name) + '</span><span class="c">' + v[0] + ' / ' + v[1] + '</span></div>'; }
    return h;
  }

  const EAT = (k) => !!(window.PPSnacks && window.PPSnacks.isSnack(k));   // Essen aus der Tasche (snacks.js)
  let drankMsg = null;   // Text nach dem Trinken (drinks.js), einmal angezeigt
  function draw(o) {
    const items = S.items || {};
    const cnt = (kind) => Object.keys(dexOf(kind)).filter(id => DEX[kind].list()[id]).length;
    const XS = (window.PPPocketsExtra || []).filter(x => (!x.show || x.show()) && tabOpen(x.id));   // Zusatzreiter; show() = nur zeigen, wenn es etwas gibt (Skill)
    if (!XS.some(x => x.id === tab) && (window.PPPocketsExtra || []).some(x => x.id === tab)) tab = 'trinkets';
    if (!tabOpen(tab)) tab = 'trinkets';
    const XTAB = (x) => [x.id, x.label, x.count ? x.count() : null];
    const TABS0 = [
      ['trinkets', 'Trinkets', FD.TIDS.filter(t => (items[T[t].name] || 0) > 0).length],
      ['gifts', 'Gifts', Object.entries(items).filter(([k, n]) => n > 0 && giftIdOf(k)).length],
      ['bag', 'Bag', null],
      ...(window.PPJobs ? [['jobs', 'Jobs', window.PPJobs.count()]] : []),   // Aushänge (96-jobs.js)
      ...XS.filter(x => !x.after).map(XTAB),   // Zusatzreiter anderer Dateien (95-recipes.js, 96-mail.js): { id, label, count(), html(), bind(o, redraw), show?(), after? (Reiter, hinter dem er steht) }
      ...(tabOpen('bug') ? [['bug', 'Bugs', cnt('bug')]] : []), ...(tabOpen('bird') ? [['bird', 'Birds', cnt('bird')]] : []), ...(tabOpen('fish') ? [['fish', 'Fish', cnt('fish')]] : []),
      ...(tabOpen('photos') ? [['photos', 'Photos', (S.snaps || []).length]] : []),
      ['sleeves', 'Sleeves', ownSleeves().length],
      ['finds', 'Finds', FD.FINDS.filter(f => (S.flags || {})['find_' + f.id]).length],
    ];
    // Zusatzreiter hinter ihrem Reiter, auch hintereinander (Quests hinter Skill, 70-quests.js); fehlt der Vorgänger (nicht gezeigt), ans Ende
    const TABS = [], placed = new Set(), add = (t) => { TABS.push(t); for (const x of XS) if (x.after === t[0] && !placed.has(x.id)) { placed.add(x.id); add(XTAB(x)); } };
    for (const t of TABS0) add(t); for (const x of XS) if (x.after && !placed.has(x.id)) { placed.add(x.id); TABS.push(XTAB(x)); }   // z. B. Skill gleich hinter Sleeves (skills.js)
    const keep = o.querySelector('.pk-body'), keepTab = keep && keep.dataset.tab === tab ? keep.scrollTop : 0;
    let h = '<div class="pk-win"><h2>Your pockets</h2><div class="pk-tabs">' + TABS.map(([k, l, n]) => '<button class="pk-tab' + (tab === k ? ' on' : '') + '" data-tab="' + k + '">' + l + (n != null ? '<small>' + n + '</small>' : '') + '</button>').join('') + '</div>';
    const XT = XS.find(x => x.id === tab);
    h += '<div class="pk-body" data-tab="' + tab + '">';
    h += XT ? XT.html() : tab === 'trinkets' ? tabTrinkets(items) : tab === 'gifts' ? tabGifts(items) : tab === 'bag' ? tabBag(items) : tab === 'jobs' && window.PPJobs ? window.PPJobs.html() : DEX[tab] ? tabDex(tab) : tab === 'photos' ? tabPhotos() : tab === 'sleeves' ? tabSleeves() : tabFinds();
    h += '</div><div class="pk-foot"><button id="ovok">Close</button></div></div>';
    o.innerHTML = h; fillFaces(o);
    { const nb = o.querySelector('.pk-body'); if (nb && keepTab) nb.scrollTop = keepTab; }
    if (XT && XT.bind) { try { XT.bind(o, () => draw(o)); } catch (e) {} }
    $('ovok').onclick = () => { o.hidden = true; o.innerHTML = ''; };
    o.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (tab !== b.dataset.tab) { tab = b.dataset.tab; sel = null; try { sfx('ui_click', .3); } catch (e) {} } draw(o); });
    o.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { sel = sel === b.dataset.sel ? null : b.dataset.sel; draw(o); });
    o.querySelectorAll('[data-sleeve]').forEach(b => b.onclick = () => { const v = b.dataset.sleeve || null; try { if (typeof mutate === 'function') mutate(s => { s.sleeve = v; }); else S.sleeve = v; } catch (e) { S.sleeve = v; } try { sfx('ui_click', .35); } catch (e) {} draw(o); });
    o.querySelectorAll('[data-pkopen]').forEach(b => { b.onclick = () => window.PPCards.openBooster(() => draw(o), b.dataset.pkopen); });
    o.querySelectorAll('[data-pkdrink]').forEach(b => { b.onclick = () => { const r = window.PPDrinks.drink(b.dataset.pkdrink); if (r) drankMsg = r.text; draw(o); }; });
    o.querySelectorAll('[data-pkeat]').forEach(b => { b.onclick = () => { const r = window.PPSnacks.eat(b.dataset.pkeat); if (r) drankMsg = r.text; draw(o); }; });   // snacks.js (Card Bread, Bäckerei-Snacks)
    drankMsg = null;
  }
  function openPockets(which) { if (!S) return; try { unlockAudio(); } catch (e) {} sfx('ui_prompt_open', .35); if (typeof which === 'string') { tab = which; sel = null; } const o = $('overlay'); o.hidden = false; draw(o); }

  // Knopf in der Kopfleiste, nach „Cards“ (Symbol schon drin, damit topbar-ui.js ihn nicht neu dekoriert)
  const btn = document.createElement('button'); btn.className = 'sm'; btn.id = 'bPockets'; btn.title = 'Pockets: trinkets, gifts, collections and sleeves';
  btn.innerHTML = bagIcon() + '<span class="lb">Pockets</span>'; btn.onclick = () => openPockets();
  const deck = document.getElementById('bDeck');
  if (deck && deck.parentNode) deck.parentNode.insertBefore(btn, deck.nextSibling);
  else { const top = document.getElementById('top'); if (top) top.append(btn); }
  window.PPPockets = { open: openPockets, sprite, idOf };
  window.openPockets = openPockets;
  // Geschenke für andere Fenster (People) und Szenen: learn(ding, figur) merkt sich, dass die Figur es mögen würde (Gespräch/Gerücht)
  window.PPGifts = { idOf: giftIdOf, wanters, knownWanters, wantKnown, face,
    knownFor: (npc) => Object.keys(GIFTS()).filter(gid => wanters(gid).indexOf(npc) >= 0 && wantKnown(gid, npc)),
    learn: (thing, npc) => { if (!S) return; S.know = S.know || { r: {}, n: {} }; S.know.r = S.know.r || {}; const k = 'gw_' + thing + '_' + npc; if (S.know.r[k] == null) S.know.r[k] = S.day; } };
  // Sammelbuch: PPDex.mark('bug'|'bird'|'fish', id, { g: true }) beim Fangen/Sichten/Bestimmen; has(kind, id)
  window.PPDex = { mark: dexMark, has: (kind, id) => !!dexOf(kind)[id], of: dexOf };
  // Sleeves: give(id) sammelt eine (keine Duplikate), current() = gewählte oder null
  window.PPSleeveBox = { give: (id) => { if (!S || !SLEEVES().some(x => x.id === id)) return false; S.sleeves = S.sleeves || {}; if (S.sleeves[id] != null) return false; S.sleeves[id] = S.day; return true; },
    has: (id) => !!(S && S.sleeves && S.sleeves[id] != null), current: () => (S && S.sleeve && S.sleeves && S.sleeves[S.sleeve] != null ? S.sleeve : null), name: sleeveName };
  // Testhilfe im Flags-Fenster: Sammelbuch und Sleeves füllen (je drei Käfer/Vögel/Fische, drei Sleeves)
  try {
    const baseDebug = $('bDebug').onclick;
    $('bDebug').onclick = () => {
      baseDebug(); const p = $('pbody'); if (!p || !S) return;
      const b = document.createElement('p'); b.innerHTML = 'Pockets: <button data-pkt="fill">Fill collections a little</button> <button data-pkt="clear">Clear collections</button>';
      p.append(b);
      b.querySelectorAll('button').forEach(x => x.onclick = () => {
        if (x.dataset.pkt === 'clear') { S.dex = {}; S.sleeves = {}; S.sleeve = null; }
        else { for (const k of Object.keys(DEX)) Object.keys(DEX[k].list()).filter(id => !dexOf(k)[id]).slice(0, 3).forEach(id => dexMark(k, id)); SLEEVES().filter(x => !(S.sleeves || {})[x.id]).slice(0, 3).forEach(x => window.PPSleeveBox.give(x.id)); }
        try { save(); } catch (e) {} x.textContent += ' ✓';
      });
    };
  } catch (e) {}
})();
