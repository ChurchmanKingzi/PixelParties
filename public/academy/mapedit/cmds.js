// Karten-Editor: Befehle der Events (Katalog, Eingabemasken, Bedingungen). Datenformat siehe events.js; die Übersetzung in Spielschritte steht in
// academy/src/core/map-events.js (steps()). Jeder Befehl hat einen Typ t. Neue Befehle brauchen hier einen Eintrag in DEFS und dort einen case.
(function () {
  'use strict';
  const E = window.PPME, el = E.el, ui = E.ui;
  const C = E.cmds = {};
  const gd = () => E.gamedata || {};
  const allItems = () => [...new Set([].concat(gd().items || [], gd().gifts || [], gd().trinkets || [], gd().packs || []))].sort((a, b) => a.localeCompare(b));
  const closed = new WeakSet();                       // eingeklappte Befehle (nur Ansicht, nicht gespeichert)
  const redo = fn => () => { E.edit(fn); ui.refreshInspector(); E.invalidate(); };
  const field = (label, ...kids) => el('div', { class: 'row' }, el('label', {}, label), ...kids);
  const OPS = [['=', '='], ['!=', '!='], ['>=', '≥'], ['<=', '≤'], ['>', '>'], ['<', '<']];

  // ───────── Eingabefelder ─────────
  const txt = (o, k, ph, w) => { const i = el('input', { type: 'text', value: o[k] == null ? '' : o[k], placeholder: ph || '', style: w ? 'flex:none;width:' + w : '' }); i.addEventListener('input', () => { o[k] = i.value; E.typing(); }); return i; };
  const num = (o, k, min, max, step, w) => { const i = el('input', { type: 'number', value: o[k] == null ? '' : o[k], min, max, step: step || 1, style: 'flex:none;width:' + (w || '72px') }); i.addEventListener('input', () => { o[k] = i.value === '' ? undefined : +i.value; E.typing(); }); return i; };
  const sel = (o, k, opts, def, after) => { const s = el('select', {}, opts.map(([v, l]) => el('option', { value: v }, l))); s.value = o[k] != null ? String(o[k]) : (def != null ? def : opts[0][0]); if (s.value !== String(o[k] != null ? o[k] : def)) s.value = opts[0][0]; s.addEventListener('change', () => { E.edit(() => { o[k] = s.value; }); if (after) ui.refreshInspector(); }); return s; };
  const bool = (o, k, opts, def, after) => { const s = el('select', {}, opts.map(([v, l]) => el('option', { value: String(v) }, l))); s.value = String(o[k] == null ? def : !!o[k]); s.addEventListener('change', () => { E.edit(() => { o[k] = s.value === 'true'; }); if (after) ui.refreshInspector(); }); return s; };
  const chk = (o, k, label, after, def) => { const i = el('input', { type: 'checkbox' }); i.checked = o[k] == null ? !!def : !!o[k]; i.addEventListener('change', () => { E.edit(() => { o[k] = i.checked; }); if (after) ui.refreshInspector(); }); return el('label', { class: 'tog', style: 'min-width:0' }, i, el('span', {}, label)); };
  const timeIn = (o, k) => { const i = el('input', { type: 'time', value: o[k] || '', style: 'background:var(--bg);border:2px solid var(--line);padding:1px 4px;color:inherit;flex:none' }); i.addEventListener('input', () => { o[k] = i.value || undefined; E.typing(); }); return i; };
  const dlIds = {};
  const datalist = (name, arr) => { const id = 'dl-' + name; if (!dlIds[id]) { const d = el('datalist', { id }, arr.map(v => el('option', { value: v }))); document.body.append(d); dlIds[id] = 1; } return id; };
  const named = (o, k, list, ph) => { const i = el('input', { type: 'text', value: o[k] || '', placeholder: ph || '', list: datalist(list, listOf(list)) }); i.addEventListener('input', () => { o[k] = i.value; E.typing(); }); return i; };
  function listOf(n) {
    const g = gd();
    if (n === 'allitems') return allItems();
    if (n === 'items') return g.items || [];
    if (n === 'gifts') return g.gifts || [];
    if (n === 'trinkets') return g.trinkets || [];
    if (n === 'packs') return g.packs || [];
    if (n === 'cards') return g.cards || [];
    if (n === 'clothes') return Object.keys(g.clothes || {}).sort();
    if (n === 'sprites') return E.D.names.slice().sort();
    return [];
  }
  const peopleOpts = (none) => [['', none || '–']].concat([['rowan', 'Rowan (Spieler)']], (gd().people || []).filter(p => p[0] !== 'rowan').slice().sort((a, b) => a[1].localeCompare(b[1])).map(p => [p[0], p[1] + ' (' + p[0] + ')']));
  const person = (o, k, none) => sel(o, k, peopleOpts(none), '');
  const events = () => (E.M ? E.M.events : []);
  const evName = e => e.name || (e.look && e.look.k === 'person' && E.events.personName(e.look.who)) || (e.who && E.events.personName(e.who)) || e.id;
  const eventSel = (o, k, withThis, ctx) => sel(o, k, (withThis ? [['this', 'Dieses Event']] : []).concat(events().filter(e => !ctx || !ctx.ev || e.id !== ctx.ev.id || !withThis).map(e => [e.id, evName(e) + ' (' + e.id + ', ' + e.x + '/' + e.y + ')'])), withThis ? 'this' : (events()[0] || {}).id);
  const mapName = id => (E.D.maps[id] && E.D.maps[id].name) || id;
  /** Feld auf dieser Karte (x, y) mit Knopf „Auf Karte wählen“ */
  function cellRow(o, label, kx, ky) {
    kx = kx || 'x'; ky = ky || 'y';
    const nx = num(o, kx, 0, 999, 1, '60px'), ny = num(o, ky, 0, 999, 1, '60px');
    const pick = el('button', { class: 'btn small', onclick: async () => { const r = await E.pickTarget({ only: E.M.id, map: E.M.id, x: o[kx], y: o[ky], title: label || 'Feld wählen', hint: 'Feld auf dieser Karte' }); if (r) { E.edit(() => { o[kx] = r.x; o[ky] = r.y; }); ui.refreshInspector(); } } }, 'Auf Karte wählen …');
    return field(label || 'Feld', nx, ny, pick);
  }
  /** Karte + Feld (Teleport) */
  function targetRow(o, label) {
    const has = !!o.map;
    const btn = el('button', { class: 'btn small primary', onclick: async () => { const r = await E.pickTarget({ title: 'Teleport-Ziel wählen', hint: 'Karte links, Feld per Klick. Dort erscheint der Spieler.', map: o.map || E.M.id, x: o.x, y: o.y }); if (r) { E.edit(() => { o.map = r.map; o.x = r.x; o.y = r.y; }); ui.refreshInspector(); } } }, has ? 'Ziel ändern …' : 'Ziel wählen …');
    return el('div', { class: 'row' }, el('label', {}, label || 'Ziel'), el('span', { style: 'flex:1' }, has ? mapName(o.map) + ' · Feld ' + (o.x | 0) + ' / ' + (o.y | 0) : 'noch kein Ziel gewählt'), btn);
  }

  // ───────── Text mit Auszeichnung ─────────
  const COLORS = [['#fbc86a', 'Gold'], ['#ef9a8c', 'Rot'], ['#9fd4a3', 'Grün'], ['#8fc1e8', 'Blau'], ['#c9a7f0', 'Violett'], ['#f1e5fa', 'Hell']];
  /** Text wie das Spiel ihn zeigt (**fett**, *kursiv*, __unterstrichen__, ~~wackelnd~~, {#farbe:Text}) als HTML-Element */
  C.preview = raw => {
    const box = el('div', { class: 'tprev' }); let i = 0, b = 0, it = 0, u = 0, w = 0, col = null, buf = '';
    const flush = () => { if (!buf) return; const s = el('span', { class: w ? 'wob' : '' }, buf); if (b) s.style.fontWeight = '700'; if (it) s.style.fontStyle = 'italic'; if (u) s.style.textDecoration = 'underline'; if (col) s.style.color = col; box.append(s); buf = ''; };
    raw = raw || '';
    while (i < raw.length) {
      if (raw[i] === '{' && !col) { const c = raw.indexOf(':', i + 1); if (c > i + 1) { flush(); col = raw.slice(i + 1, c); i = c + 1; continue; } }
      if (raw[i] === '}' && col) { flush(); col = null; i++; continue; }
      if (raw[i] === '_' && raw[i + 1] === '_') { flush(); u ^= 1; i += 2; } else if (raw[i] === '~' && raw[i + 1] === '~') { flush(); w ^= 1; i += 2; }
      else if (raw[i] === '*' && raw[i + 1] === '*') { flush(); b ^= 1; i += 2; } else if (raw[i] === '*') { flush(); it ^= 1; i++; } else { buf += raw[i]; i++; }
    }
    flush(); if (!box.childNodes.length) box.append(el('span', { class: 'muted' }, 'Vorschau'));
    return box;
  };
  function styledArea(o, k, ph) {
    const ta = el('textarea', { placeholder: ph || '', rows: 3 }); ta.value = o[k] || '';
    const prev = el('div', {}, C.preview(ta.value));
    const upd = () => { o[k] = ta.value; E.typing(); prev.textContent = ''; prev.append(C.preview(ta.value)); };
    ta.addEventListener('input', upd);
    const wrap = (l, r) => { const a = ta.selectionStart, z = ta.selectionEnd, v = ta.value; ta.value = v.slice(0, a) + l + v.slice(a, z) + r + v.slice(z); ta.focus(); ta.selectionStart = a + l.length; ta.selectionEnd = z + l.length; upd(); };
    const bt = (label, tip, l, r, st) => el('button', { class: 'btn small sq', title: tip, style: st || '', onclick: e => { e.preventDefault(); wrap(l, r); } }, label);
    const tb = el('div', { class: 'row', style: 'gap:3px;flex-wrap:wrap' }, bt('F', 'Fett  **Text**', '**', '**', 'font-weight:700'), bt('K', 'Kursiv  *Text*', '*', '*', 'font-style:italic'), bt('U', 'Unterstrichen  __Text__', '__', '__', 'text-decoration:underline'), bt('≈', 'Wackelnde Buchstaben  ~~Text~~', '~~', '~~'),
      ...COLORS.map(([c, n]) => bt('A', 'Farbe: ' + n, '{' + c + ':', '}', 'color:' + c + ';font-weight:700')), el('span', { class: 'muted', style: 'margin-left:4px' }, 'Text markieren, dann Knopf'));
    return el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, tb, ta, prev);
  }

  // ───────── Bedingungen ─────────
  const CONDS = [['flag', 'Merker'], ['var', 'Variable'], ['item', 'Gegenstand (Anzahl)'], ['card', 'Karte (Anzahl)'], ['coins', 'Smug Coins'], ['day', 'Spieltag'], ['time', 'Uhrzeit'], ['aff', 'Zuneigung'], ['duel', 'Duell'], ['cloth', 'Kleidung getragen'], ['event', 'Event entfernt']];
  const condMake = k => ({ flag: { k, name: '', not: false }, var: { k, name: '', op: '=', val: 0 }, item: { k, name: '', op: '>=', val: 1 }, card: { k, name: '', op: '>=', val: 1 }, coins: { k, op: '>=', val: 10 }, day: { k, op: '>=', val: 2 }, time: { k, from: '', to: '' }, aff: { k, who: '', op: '>=', val: 30 }, duel: { k, name: '', res: 'won' }, cloth: { k, name: '', not: false }, event: { k, name: '', res: 'gone' } }[k]);
  function condRow(list, i) {
    const c = list[i], kind = sel(c, 'k', CONDS, 'flag'); kind.onchange = null;
    kind.addEventListener('change', () => { E.edit(() => { list[i] = condMake(kind.value); }); ui.refreshInspector(); });
    const op = () => sel(c, 'op', OPS, '>=');
    const body = { flag: () => [txt(c, 'name', 'z. B. met_lena'), bool(c, 'not', [[false, 'ist gesetzt'], [true, 'fehlt']], false)], var: () => [txt(c, 'name', 'Name', '110px'), op(), num(c, 'val', -9999, 9999)], item: () => [named(c, 'name', 'allitems', 'Gegenstand'), op(), num(c, 'val', 0, 999)],
      card: () => [named(c, 'name', 'cards', 'Kartenname'), op(), num(c, 'val', 0, 99)], coins: () => [op(), num(c, 'val', 0, 99999)], day: () => [op(), num(c, 'val', 1, 99)], time: () => [timeIn(c, 'from'), el('span', {}, 'bis'), timeIn(c, 'to')],
      aff: () => [person(c, 'who', '– Figur –'), op(), num(c, 'val', 0, 100)], duel: () => [txt(c, 'name', 'Duell-ID'), sel(c, 'res', [['won', 'gewonnen'], ['lost', 'verloren']], 'won')], cloth: () => [named(c, 'name', 'clothes', 'Kleidungs-ID'), bool(c, 'not', [[false, 'wird getragen'], [true, 'wird nicht getragen']], false)],
      event: () => [eventSel(c, 'name', false), sel(c, 'res', [['gone', 'ist entfernt'], ['here', 'ist noch da']], 'gone')] }[c.k];
    const r = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, kind, ...(body ? body() : []), el('span', { class: 'ib', title: 'Bedingung entfernen', style: 'padding:0 6px;border:2px solid var(--line);cursor:pointer', onclick: redo(() => { list.splice(i, 1); }) }, '✕'));
    return r;
  }
  /** Bedingungsfeld: { from, to, flag, notFlag, all: [...] }; opts.time = Uhrzeit von/bis zeigen */
  C.condBox = (cond, opts) => {
    opts = opts || {}; cond.all = cond.all || [];
    const box = el('div', { style: 'display:flex;flex-direction:column;gap:4px' });
    if (opts.time) box.append(el('div', { class: 'row' }, el('label', {}, 'Uhrzeit'), timeIn(cond, 'from'), el('span', {}, 'bis'), timeIn(cond, 'to')));
    if (opts.flags) box.append(field('Merker da', txt(cond, 'flag', 'z. B. met_lena')), field('Merker fehlt', txt(cond, 'notFlag', 'z. B. met_lena')));
    cond.all.forEach((_, i) => box.append(condRow(cond.all, i)));
    box.append(el('button', { class: 'btn small', onclick: redo(() => { cond.all.push(condMake('flag')); }) }, '+ Bedingung'));
    return box;
  };
  const condText = c => (c.all || []).map(x => ({ flag: (x.not ? 'nicht ' : '') + (x.name || '?'), var: (x.name || '?') + ' ' + x.op + ' ' + x.val, item: (x.name || '?') + ' ' + x.op + ' ' + x.val, card: (x.name || '?') + ' ' + x.op + ' ' + x.val, coins: 'SC ' + x.op + ' ' + x.val, day: 'Tag ' + x.op + ' ' + x.val, time: (x.from || '') + '–' + (x.to || ''), aff: (x.who || '?') + ' ' + x.op + ' ' + x.val, duel: 'Duell ' + (x.name || '?'), cloth: x.name || '?', event: x.name + ' ' + x.res }[x.k])).join(' und ') || 'immer';

  // ───────── Aussehen eines Events ─────────
  const ARTS = [['loot_coins', 'Münzen'], ['loot_pouch', 'Beutel'], ['loot_card', 'Karte'], ['loot_card_gold', 'Goldene Karte'], ['loot_parcel', 'Päckchen'], ['loot_bag', 'Tüte']];
  const LAYERS = [['below', 'unter dem Spieler (darüber laufen)'], ['same', 'gleiche Ebene (mit Sperre)'], ['above', 'über dem Spieler (darunter laufen)']];
  C.look = (e) => (e.look && e.look.k) ? e.look : (e.who ? { k: 'person', who: e.who } : { k: 'none' });
  const spriteGallery = (done) => {
    const Cat = E.catalog(), items = Cat.objs.map(f => ({ key: f.key, name: f.name, cat: f.cat, vn: f.idxs.length, fam: f }));
    E.gallery({ title: 'Objekt wählen', hint: 'Ein Objekt, das an dieser Stelle steht. Es kommt automatisch ins Tileset der Karte.', items, okLabel: 'Wählen', thumb: it => el('div', { style: 'display:flex;align-items:center;justify-content:center;width:100%;height:100%' }, E.thumbCanvas(it.fam.rep, 96, 74, 3)), ok: keys => { const f = Cat.byKey.get(keys[0]); if (f) done(E.D.names[f.rep]); } });
  };
  /** Aussehen-Editor: look ist { k, … } (wird ersetzt über set(look)) */
  C.lookEditor = (look, set, personPick) => {
    const kinds = [['person', 'Person'], ['sprite', 'Objekt'], ['drop', 'Gegenstand am Boden'], ['none', 'Unsichtbar']];
    const box = el('div', { style: 'display:flex;flex-direction:column;gap:6px' });
    box.append(el('div', { class: 'tabs' }, kinds.map(([k, l]) => el('button', { class: look.k === k ? 'on' : '', onclick: () => { const n = k === 'person' ? { k, who: look.who || null } : k === 'sprite' ? { k, name: look.name || null } : k === 'drop' ? { k, art: look.art || 'loot_coins' } : { k }; set(n); } }, l))));
    if (look.k === 'person') {
      const p = look.who && E.people.find(x => x.id === look.who);
      box.append(el('div', { class: 'row' }, p ? el('img', { src: '../assets/sprites/' + p.id + '.png', style: 'image-rendering:pixelated;max-height:56px;max-width:56px' }) : el('span', { class: 'muted' }, 'keine Figur'), el('b', { style: 'flex:1' }, p ? p.name : ''), el('button', { class: 'btn small', onclick: () => personPick(id => set({ k: 'person', who: id })) }, p ? 'Andere Figur …' : 'Figur wählen …')));
    } else if (look.k === 'sprite') {
      const idx = look.name != null ? E.byName.get(look.name) : null;
      box.append(el('div', { class: 'row' }, idx != null ? E.thumbCanvas(idx, 72, 60, 2) : el('span', { class: 'muted' }, 'kein Objekt'), el('b', { style: 'flex:1' }, look.name || ''), el('button', { class: 'btn small', onclick: () => spriteGallery(n => set({ k: 'sprite', name: n })) }, idx != null ? 'Anderes Objekt …' : 'Objekt wählen …')),
        field('Ebene', sel(look, 'layer', LAYERS, 'same', true)),
        el('div', { class: 'muted' }, ({ below: 'Unter dem Spieler: man läuft darüber (Teppich, Fleck, Pfütze). Keine Sperre.', same: 'Auf der Ebene des Spielers: man läuft dahinter oder davor (je nach Position) und kann nicht hindurch. Ideal für Truhen, Schilder, Hebel, Möbel.', above: 'Über dem Spieler: man läuft darunter hindurch (Baumkrone, Torbogen, Banner). Keine Sperre.' }[look.layer || 'same'])),
        (look.layer || 'same') === 'same' ? el('div', { class: 'row' }, chk(look, 'nosolid', 'ohne Sperre (man kann hindurchgehen)', true, false), el('label', { style: 'min-width:0' }, 'Sperrfläche'), num(look, 'sw', 1, 12, 1, '52px'), el('span', {}, '×'), num(look, 'sh', 1, 12, 1, '52px'), el('span', { class: 'muted' }, 'Felder (Breite × Tiefe)')) : null);
    } else if (look.k === 'drop') {
      box.append(el('div', { class: 'row' }, el('label', {}, 'Sieht aus wie'), sel(look, 'art', ARTS, 'loot_coins', true)), field('Ebene', sel(look, 'layer', LAYERS, 'below', true)), el('div', { class: 'muted' }, 'Wie die täglichen Fundstücke: kleines Bodensprite mit Funkeln, aufgehoben mit der Aktionstaste. Was man bekommt, legst du in den Befehlen fest (Gegenstand, Münzen, Karte …) und „Event entfernen“.'));
    } else box.append(el('div', { class: 'muted' }, 'Man sieht nichts – gut für Teleporter, Türen und Auslöser am Boden.'));
    return box;
  };

  // ───────── Katalog ─────────
  const nested = (list, ctx, title, depth) => el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, title ? el('div', { class: 'muted', style: 'font-weight:700' }, title) : null, C.list(list, ctx, depth + 1));
  const ACT = [['give', 'geben'], ['remove', 'wegnehmen']];
  const DIRS = [['N', 'nach oben'], ['S', 'nach unten'], ['W', 'nach links'], ['E', 'nach rechts']];
  const FACE = [['', 'wie bisher'], ['N', 'Norden'], ['NE', 'Nordosten'], ['E', 'Osten'], ['SE', 'Südosten'], ['S', 'Süden'], ['SW', 'Südwesten'], ['W', 'Westen'], ['NW', 'Nordwesten']];
  const evIdx = (e) => events().indexOf(e);
  const DEFS = {
    // Text & Dialog
    say: { g: 'Text & Dialog', n: 'Sprechen', make: () => ({ t: 'say', who: null, text: '' }), sum: c => (c.who ? c.who + ': ' : '') + (c.text || '').slice(0, 50), ui: (c, ctx) => [field('Sprecher', speakerSel(c, ctx.ev)), styledArea(c, 'text', 'Was wird gesagt?')] },
    text: { g: 'Text & Dialog', n: 'Erzähltext', make: () => ({ t: 'text', text: '' }), sum: c => (c.text || '').slice(0, 60), ui: c => [styledArea(c, 'text', 'Erzähltext (ohne Sprecher)')] },
    think: { g: 'Text & Dialog', n: 'Gedanke', make: () => ({ t: 'think', text: '' }), sum: c => (c.text || '').slice(0, 60), ui: c => [styledArea(c, 'text', 'Was denkt der Spieler?')] },
    choice: { g: 'Text & Dialog', n: 'Auswahl', make: () => ({ t: 'choice', opts: [{ text: 'Ja', cmds: [] }, { text: 'Nein', cmds: [] }] }), sum: c => (c.opts || []).map(o => o.text).join(' / '), ui: (c, ctx, d) => {
      const out = []; c.opts.forEach((o, k) => { out.push(el('div', { class: 'row' }, el('label', {}, 'Antwort ' + (k + 1)), txt(o, 'text', 'Text der Antwort'), c.opts.length > 1 ? el('span', { class: 'ib', style: 'padding:0 6px;border:2px solid var(--line);cursor:pointer', onclick: redo(() => { c.opts.splice(k, 1); }) }, '✕') : null)); out.push(C.list(o.cmds, ctx, d + 1)); });
      out.push(el('button', { class: 'btn small', onclick: redo(() => { c.opts.push({ text: 'Antwort', cmds: [] }); }) }, '+ Antwort')); return out; } },
    if: { g: 'Ablauf', n: 'Wenn … sonst', make: () => ({ t: 'if', cond: { all: [condMake('flag')] }, then: [], else: [] }), sum: c => 'wenn ' + condText(c.cond || {}), ui: (c, ctx, d) => [C.condBox(c.cond || (c.cond = { all: [] }), { time: true, flags: false }), nested(c.then, ctx, 'Dann:', d), nested(c.else, ctx, 'Sonst (leer lassen = nichts):', d)] },
    flag: { g: 'Ablauf', n: 'Merker setzen', make: () => ({ t: 'flag', name: '', val: true }), sum: c => (c.val === false ? '– ' : '+ ') + (c.name || '?'), ui: c => [field('Merker', txt(c, 'name', 'z. B. met_lena')), field('Wert', bool(c, 'val', [[true, 'gesetzt'], [false, 'gelöscht']], true))] },
    var: { g: 'Ablauf', n: 'Variable', make: () => ({ t: 'var', name: '', op: 'set', val: 1 }), sum: c => (c.name || '?') + ' ' + ({ set: '=', add: '+=', sub: '−=' }[c.op]) + ' ' + c.val, ui: c => [field('Name', txt(c, 'name', 'z. B. kisten_geoeffnet')), field('Aktion', sel(c, 'op', [['set', 'setzen auf'], ['add', 'erhöhen um'], ['sub', 'verringern um']], 'set'), num(c, 'val', -9999, 9999))] },
    wait: { g: 'Ablauf', n: 'Warten', make: () => ({ t: 'wait', ms: 500 }), sum: c => c.ms + ' ms', ui: c => [field('Dauer', num(c, 'ms', 50, 20000, 50, '90px'), el('span', { class: 'muted' }, 'Millisekunden'))] },
    end: { g: 'Ablauf', n: 'Ablauf beenden', make: () => ({ t: 'end' }), sum: () => 'Rest dieser Seite überspringen', ui: () => [] },
    scene: { g: 'Ablauf', n: 'Vorhandene Szene abspielen', make: () => ({ t: 'scene', id: '' }), sum: c => c.id || '?', ui: c => [field('Szenen-ID', txt(c, 'id', 'ID einer Szene aus der Kampagne')), el('div', { class: 'muted' }, 'Für Fortgeschrittene: spielt eine Szene der Kampagne (STORY.scenes) ab.')] },
    // Spielwerte
    time: { g: 'Spielwerte', n: 'Zeit', make: () => ({ t: 'time', mode: 'add', min: 30 }), sum: c => c.mode === 'set' ? 'auf ' + (c.at || '?') : '+' + c.min + ' min', ui: c => [field('Aktion', sel(c, 'mode', [['add', 'um … Minuten erhöhen'], ['set', 'auf Uhrzeit vorspulen']], 'add', true)), c.mode === 'set' ? field('Uhrzeit', timeIn(c, 'at'), el('span', { class: 'muted' }, 'nächstes Mal um diese Uhrzeit (ggf. am Folgetag)')) : field('Minuten', num(c, 'min', 1, 1440))] },
    aff: { g: 'Spielwerte', n: 'Zuneigung', make: () => ({ t: 'aff', who: '', act: 'add', n: 2 }), sum: c => (c.act === 'sub' ? '−' : '+') + (c.n || 0) + ' ' + (c.who || '?'), ui: c => [field('Figur', person(c, 'who', '– Figur wählen –')), field('Aktion', sel(c, 'act', [['add', 'erhöhen um'], ['sub', 'verringern um']], 'add'), num(c, 'n', 1, 100))] },
    coins: { g: 'Spielwerte', n: 'Smug Coins (SC)', make: () => ({ t: 'coins', act: 'add', n: 10 }), sum: c => (c.act === 'sub' ? '−' : '+') + c.n + ' SC', ui: c => [field('Aktion', sel(c, 'act', [['add', 'geben'], ['sub', 'abziehen']], 'add'), num(c, 'n', 1, 99999, 1, '90px'), el('span', {}, 'SC'))] },
    item: { g: 'Spielwerte', n: 'Gegenstand / Geschenk / Booster', make: () => ({ t: 'item', act: 'give', name: '', n: 1 }), sum: c => (c.act === 'remove' ? '− ' : '+ ') + (c.n || 1) + '× ' + (c.name || '?'), ui: c => [field('Aktion', sel(c, 'act', ACT, 'give'), num(c, 'n', 1, 99)), field('Name', named(c, 'name', 'allitems', 'z. B. Bag of Flour, Clash of Heroes Booster')),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, el('span', { class: 'muted' }, 'Auswahl aus:'), ...[['items', 'Gegenstände'], ['gifts', 'Geschenke'], ['trinkets', 'Trinkets'], ['packs', 'Booster']].map(([k, l]) => el('select', { onchange: e => { if (e.target.value) { E.edit(() => { c.name = e.target.value; }); ui.refreshInspector(); } } }, el('option', { value: '' }, l + ' …'), ...listOf(k).map(v => el('option', { value: v }, v)))))] },
    card: { g: 'Spielwerte', n: 'Karte', make: () => ({ t: 'card', act: 'give', name: '', n: 1, rarity: 'common' }), sum: c => (c.act === 'remove' ? '− ' : '+ ') + (c.n || 1) + '× ' + (c.name || '?'), ui: c => [field('Aktion', sel(c, 'act', ACT, 'give'), num(c, 'n', 1, 99)), field('Karte', named(c, 'name', 'cards', 'Kartenname')), field('Seltenheit', sel(c, 'rarity', [['common', 'common'], ['uncommon', 'uncommon'], ['rare', 'rare'], ['super', 'super'], ['ultra', 'ultra']], 'common'))] },
    clothes: { g: 'Spielwerte', n: 'Aussehen des Spielers (Kleidung, Frisur)', make: () => ({ t: 'clothes', act: 'giveWear', id: '' }), sum: c => ({ give: 'geben', giveWear: 'geben und anziehen', wear: 'anziehen', off: 'ausziehen' }[c.act]) + ' ' + (c.id || c.slot || '?'), ui: c => {
      const g = gd().clothes || {}, slots = [...new Set(Object.values(g).map(v => v[0]))];
      return [field('Aktion', sel(c, 'act', [['giveWear', 'geben und anziehen'], ['give', 'nur geben'], ['wear', 'anziehen (falls vorhanden)'], ['off', 'ausziehen']], 'giveWear', true)),
        c.act === 'off' ? field('Platz', sel(c, 'slot', [['', '– wählen –']].concat(slots.map(s => [s, s])), '')) : field('Teil', named(c, 'id', 'clothes', 'z. B. beanie, hair_mohawk'), el('span', { class: 'muted' }, g[c.id] ? g[c.id][1] + ' (' + g[c.id][0] + ')' : ''))]; } },
    // Kampf
    duel: { g: 'Kampf', n: 'Duell', make: () => ({ t: 'duel', opp: '', mustWin: false, win: [], lose: [] }), sum: c => 'gegen ' + (c.opp || '?'), ui: (c, ctx, d) => [field('Gegner', sel(c, 'opp', [['', '– Gegner wählen –']].concat((gd().duelOpponents || []).map(id => [id, ((gd().people || []).find(p => p[0] === id) || [id, id])[1] + ' (' + id + ')'])), ''), chk(c, 'mustWin', 'muss gewonnen werden (Niederlage = Spielende)')), el('div', { class: 'muted' }, 'Ein echtes Kartenduell mit dem Deck der Figur. Rowan spielt sein aktuelles Deck.'), nested(c.win, ctx, 'Bei Sieg:', d), nested(c.lose, ctx, 'Bei Niederlage:', d)] },
    // Karte & Bewegung
    teleport: { g: 'Karte & Bewegung', n: 'Teleport', make: () => ({ t: 'teleport', map: '', x: 0, y: 0 }), sum: c => c.map ? '→ ' + mapName(c.map) + ' ' + (c.x | 0) + '/' + (c.y | 0) : 'kein Ziel', ui: c => [targetRow(c), el('div', { class: 'muted' }, 'Blendet ab, setzt den Spieler um und blendet auf. Ein Teleport bricht das laufende Gespräch sofort ab: Befehle danach laufen nicht mehr. Gleiches Ziel auf einer anderen Karte funktioniert ebenso.')] },
    camera: { g: 'Karte & Bewegung', n: 'Kamera', make: () => ({ t: 'camera', to: 'cell', x: 0, y: 0, snap: false }), sum: c => (c.snap ? 'springt zu ' : 'fährt zu ') + ({ cell: 'Feld ' + (c.x | 0) + '/' + (c.y | 0), event: 'Event ' + (c.id || '?'), player: 'Spieler', dir: (c.n || 0) + ' Felder ' + ({ N: 'hoch', S: 'runter', W: 'links', E: 'rechts' }[c.dir] || '') }[c.to]), ui: (c, ctx) => [
      field('Ziel', sel(c, 'to', [['cell', 'Feld'], ['event', 'Event / Figur'], ['dir', 'um X Felder in eine Richtung'], ['player', 'zurück zum Spieler (zentrieren)']], 'cell', true)),
      c.to === 'cell' ? cellRow(c, 'Feld') : c.to === 'event' ? field('Event', eventSel(c, 'id', true, ctx)) : c.to === 'dir' ? field('Weg', sel(c, 'dir', DIRS, 'N'), num(c, 'n', 0, 200), el('span', {}, 'Felder')) : null,
      field('Art', bool(c, 'snap', [[false, 'fließend'], [true, 'sofort (harter Schnitt)']], false), chk(c, 'wait', 'warten, bis sie angekommen ist', false, true)),
      el('div', { class: 'muted' }, 'Die Kamera wechselt dazu in den Zwischenszenen-Modus (Karte mit Textbox darüber). Am Ende des Gesprächs kehrt alles zum Spieler zurück.')] },
    lock: { g: 'Karte & Bewegung', n: 'Steuerung sperren / freigeben', make: () => ({ t: 'lock', on: true }), sum: c => c.on === false ? 'freigeben' : 'sperren', ui: (c, ctx, d) => [field('Aktion', bool(c, 'on', [[true, 'Steuerung sperren'], [false, 'Steuerung freigeben']], true, true)), c.on !== false ? chk(c, 'keep', 'bleibt über das Ende dieses Ablaufs hinaus bestehen (z. B. für Szenen aus mehreren Events)', true) : null, el('div', { class: 'muted' }, c.on !== false && c.keep ? 'Achtung: Du musst später „freigeben“ einplanen. Nach einem Neuladen ist die Sperre immer weg; in Zwischenszenen speichert das Spiel nie, sie beginnt dann wieder von vorn.' : 'Die Sperre endet automatisch mit dem Ablauf (auch bei Teleport oder Fehlern); mitten in der Szene hebt „freigeben“ sie früher auf.')] },
    playerMove: { g: 'Karte & Bewegung', n: 'Spieler bewegen', make: () => ({ t: 'playerMove', to: 'by', dir: 'S', n: 2 }), sum: c => ({ by: (c.n || 0) + ' Felder ' + ({ N: 'hoch', S: 'runter', W: 'links', E: 'rechts' }[c.dir] || ''), cell: 'zu Feld ' + (c.x | 0) + '/' + (c.y | 0), event: 'zu Event ' + (c.id || '?') }[c.to]) + (c.instant ? ' (sofort)' : ''), ui: (c, ctx) => [
      field('Ziel', sel(c, 'to', [['by', 'um X Felder'], ['cell', 'zu einem Feld'], ['event', 'zu einem Event']], 'by', true)),
      c.to === 'cell' ? cellRow(c, 'Feld') : c.to === 'event' ? field('Event', eventSel(c, 'id', true, ctx)) : field('Weg', sel(c, 'dir', DIRS, 'S'), num(c, 'n', 0, 200), el('span', {}, 'Felder')),
      field('Art', bool(c, 'fast', [[false, 'gehen'], [true, 'rennen']], false), chk(c, 'instant', 'sofort setzen (ohne Laufen)'), chk(c, 'wait', 'warten, bis er da ist', false, true)), field('Blick am Ende', sel(c, 'face', FACE, ''))] },
    playerFace: { g: 'Karte & Bewegung', n: 'Spieler drehen', make: () => ({ t: 'playerFace', dir: 'S' }), sum: c => c.dir || 'S', ui: c => [field('Blickrichtung', sel(c, 'dir', FACE.slice(1), 'S'))] },
    screen: { g: 'Karte & Bewegung', n: 'Ansicht wechseln', make: () => ({ t: 'screen', to: 'cut' }), sum: c => ({ cut: 'Cutscene-Ansicht (Karte)', map: 'Karte', conv: 'Gesprächsbild' }[c.to]), ui: c => [field('Zu', sel(c, 'to', [['cut', 'Cutscene-Ansicht (Karte + Textbox)'], ['map', 'zurück auf die Karte'], ['conv', 'Gesprächsbild (Hintergrund)']], 'cut', true)), c.to === 'conv' ? field('Hintergrund', txt(c, 'bg', 'optional, z. B. @campus_core__7')) : null, el('div', { class: 'muted' }, 'Kamera-, Bewegungs- und Event-Laufen-Befehle schalten die Cutscene-Ansicht von selbst ein.')] },
    // Events & Objekte
    evctl: { g: 'Events & Objekte', n: 'Event steuern', make: () => ({ t: 'evctl', id: 'this', act: 'remove' }), sum: c => ({ remove: 'entfernen', show: 'zeigen', hide: 'verstecken', move: 'verschieben', look: 'Aussehen ändern', route: c.on === false ? 'Route anhalten' : 'Route starten' }[c.act]) + ': ' + (c.id === 'this' || !c.id ? 'dieses' : c.id), ui: (c, ctx) => [
      field('Event', eventSel(c, 'id', true, ctx)),
      field('Aktion', sel(c, 'act', [['remove', 'entfernen (verschwindet)'], ['show', 'wieder zeigen'], ['hide', 'verstecken'], ['move', 'sofort verschieben'], ['look', 'Aussehen ändern'], ['route', 'Route starten / anhalten']], 'remove', true)),
      c.act === 'remove' ? field('Dauer', sel(c, 'until', [['', 'für immer'], ['tomorrow', 'bis morgen (wie Tages-Fundstücke)']], '')) : null,
      c.act === 'move' ? cellRow(c, 'Neues Feld') : null,
      c.act === 'route' ? field('Route', bool(c, 'on', [[true, 'laufen'], [false, 'stehen bleiben']], true)) : null,
      c.act === 'look' ? C.lookEditor(c.look || (c.look = { k: 'none' }), l => { E.edit(() => { c.look = l; }); ui.refreshInspector(); }, E.events.pickPersonFor) : null] },
    evMove: { g: 'Events & Objekte', n: 'Event laufen lassen', make: () => ({ t: 'evMove', id: 'this', x: 0, y: 0 }), sum: c => (c.id === 'this' ? 'dieses' : c.id || '?') + ' → ' + (c.x | 0) + '/' + (c.y | 0), ui: (c, ctx) => [field('Event', eventSel(c, 'id', true, ctx)), cellRow(c, 'Ziel'), field('Art', bool(c, 'fast', [[false, 'gehen'], [true, 'rennen']], false)), el('div', { class: 'muted' }, 'Die Figur läuft sichtbar (Cutscene-Ansicht) und bleibt danach dort stehen. Objekte und unsichtbare Events springen.')] },
    call: { g: 'Events & Objekte', n: 'Event aufrufen', make: () => ({ t: 'call', id: '', page: '' }), sum: c => (c.map ? mapName(c.map) + ': ' : '') + (c.id === 'this' ? 'dieses' : c.id || '?'), ui: (c, ctx) => [
      field('Event', eventSel(c, 'id', true, ctx)),
      field('Seite', sel(c, 'page', [['', 'passende Seite mit Auslöser „Aufgerufen“']].concat(((events().find(e => e.id === (c.id === 'this' ? ctx.ev.id : c.id)) || ctx.ev).pages || []).map((p, i) => [String(i), 'Seite ' + (i + 1)])), '')),
      el('div', { class: 'muted' }, 'Führt eine Seite des anderen Events direkt hier aus (wie ein Unterprogramm) und läuft danach weiter. Die Seite braucht den Auslöser „Aufgerufen“. Ein Teleport darin beendet alles.')] },
    spawn: { g: 'Events & Objekte', n: 'Objekt oder Event erzeugen', make: () => ({ t: 'spawn', what: 'event', src: '', x: 0, y: 0 }), sum: c => c.what === 'event' ? 'Kopie von ' + (c.src || '?') + ' bei ' + (c.x | 0) + '/' + (c.y | 0) : (c.name || '?') + ' bei ' + (c.x | 0) + '/' + (c.y | 0), ui: (c, ctx) => [
      field('Was', sel(c, 'what', [['event', 'Kopie eines Events (Vorlage)'], ['object', 'Objekt (Dekoration)']], 'event', true)),
      c.what === 'object' ? field('Objekt', named(c, 'name', 'sprites', 'Sprite-Name'), el('button', { class: 'btn small', onclick: () => spriteGallery(n => { E.edit(() => { c.name = n; }); ui.refreshInspector(); }) }, 'Galerie …')) : field('Vorlage', eventSel(c, 'src', false, ctx)),
      cellRow(c, 'Feld'), el('div', { class: 'muted' }, c.what === 'event' ? 'Die Kopie hat Aussehen, Seiten und Verhalten des Original-Events (Tipp: Event als „Nur Vorlage“ markieren, dann erscheint das Original nicht selbst). Jede Kopie merkt sich ihren eigenen Zustand.' : 'Das Objekt kommt dauerhaft auf die Karte (Teil des Spielstands). Es ist nicht fest.')] },
    // Darstellung
    portrait: { g: 'Darstellung', n: 'Porträt (Gesprächsbild)', make: () => ({ t: 'portrait', act: 'enter', who: '' }), sum: c => ({ enter: 'zeigen', exit: 'entfernen', active: 'aktiv', dim: 'inaktiv', bounce: 'animieren' }[c.act]) + ' ' + (c.who || ''), ui: c => [field('Aktion', sel(c, 'act', [['enter', 'anzeigen'], ['exit', 'entfernen'], ['active', 'aktiv setzen (hervorheben)'], ['dim', 'alle inaktiv setzen'], ['bounce', 'animieren (hüpfen)']], 'enter', true)), c.act !== 'dim' && c.act !== 'bounce' ? field('Figur', person(c, 'who', '– Figur wählen –')) : null] },
    sidechar: { g: 'Darstellung', n: 'Figur neben der Textbox', make: () => ({ t: 'sidechar', act: 'show', who: '' }), sum: c => (c.act === 'hide' ? 'entfernen' : 'zeigen ' + (c.who || '?')), ui: c => [field('Aktion', sel(c, 'act', [['show', 'anzeigen'], ['hide', 'entfernen']], 'show', true)), c.act !== 'hide' ? field('Figur', person(c, 'who', '– Figur wählen –')) : null, el('div', { class: 'muted' }, 'Nur in der Cutscene-Ansicht (Karte): ein Porträt links neben dem Text, statt des Sprechers.')] },
    fade: { g: 'Darstellung', n: 'Überblenden', make: () => ({ t: 'fade', dir: 'out', ms: 400 }), sum: c => c.dir === 'in' ? 'aufblenden' : 'abblenden', ui: c => [field('Aktion', sel(c, 'dir', [['out', 'abblenden (schwarz)'], ['in', 'aufblenden']], 'out')), field('Dauer', num(c, 'ms', 100, 900, 50, '80px'), el('span', { class: 'muted' }, 'ms'))] },
    sound: { g: 'Darstellung', n: 'Ton / Musik', make: () => ({ t: 'sound', kind: 'sfx', name: '' }), sum: c => (c.kind === 'music' ? 'Musik ' : 'Klang ') + (c.name || '?'), ui: c => [field('Art', sel(c, 'kind', [['sfx', 'Klang'], ['music', 'Musik (Schlüssel)']], 'sfx')), field('Name', txt(c, 'name', 'z. B. reveal, ping, victory')), el('div', { class: 'muted' }, 'Klänge: z. B. reveal, ping, buff, debuff, victory, shop_purchase, pull_sparkle, ui_prompt_open. Musik: Schlüssel aus der Kampagne; „@location“ stellt die Ortsmusik wieder her.')] },
    menu: { g: 'Darstellung', n: 'Menü öffnen', make: () => ({ t: 'menu', name: 'pockets' }), sum: c => c.name, ui: c => [field('Menü', sel(c, 'name', [['pockets', 'Pockets (Taschen)'], ['clothes', 'Pockets › Kleidung'], ['cards', 'Cards (Deck)'], ['people', 'People'], ['map', 'Inselkarte'], ['log', 'Log']], 'pockets')), el('div', { class: 'muted' }, 'Der Ablauf wartet, bis das Fenster geschlossen wird.')] },
  };
  C.DEFS = DEFS;
  Object.assign(C, { field, sel, num, txt, chk, bool, cellRow, timeIn, named, person, eventSel, targetRow });
  const GROUPS = ['Text & Dialog', 'Ablauf', 'Spielwerte', 'Kampf', 'Karte & Bewegung', 'Events & Objekte', 'Darstellung'];

  function speakerSel(c, e) {
    const s = el('select', { style: 'flex:1' }, el('option', { value: '' }, e.who ? '(' + E.events.personName(e.who) + ')' : '(Erzähler)'));
    for (const [v, l] of peopleOpts().slice(1)) s.append(el('option', { value: v }, l));
    s.value = c.who || ''; if (s.value !== (c.who || '')) s.value = '';
    s.addEventListener('change', () => { E.edit(() => { c.who = s.value || null; }); });
    return s;
  }

  // ───────── Befehlsliste ─────────
  function box(list, i, ctx, depth) {
    const c = list[i], d = DEFS[c.t] || { n: c.t, g: '?', sum: () => '', ui: () => [] };
    const isClosed = closed.has(c);
    const mv = k => redo(() => { const j = i + k; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; });
    const hd = el('div', { class: 'hd', style: 'cursor:pointer', onclick: ev => { if (ev.target.closest('.ib')) return; if (isClosed) closed.delete(c); else closed.add(c); ui.refreshInspector(); } },
      el('span', { class: 'ib', title: 'Ein-/ausklappen', style: 'cursor:pointer' }, isClosed ? '▸' : '▾'), el('b', {}, d.n), isClosed ? el('span', { class: 'muted', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0' }, d.sum(c) || '') : el('span', { class: 'grow' }),
      el('span', { class: 'ib', title: 'Nach oben', onclick: mv(-1) }, '↑'), el('span', { class: 'ib', title: 'Nach unten', onclick: mv(1) }, '↓'),
      el('span', { class: 'ib', title: 'Duplizieren', onclick: redo(() => { list.splice(i + 1, 0, E.clone(c)); }) }, '⧉'), el('span', { class: 'ib', title: 'Entfernen', onclick: redo(() => { list.splice(i, 1); }) }, '✕'));
    const b = el('div', { class: 'cmd' + (depth ? ' nested' : '') }, hd);
    if (!isClosed) for (const k of d.ui(c, ctx, depth) || []) if (k) b.append(k);
    return b;
  }
  /** + Befehl: Fenster mit allen Befehlen nach Gruppen */
  C.addMenu = (list, onAdd) => {
    const body = el('div', { style: 'display:flex;flex-direction:column;gap:10px;width:min(640px,92vw);max-height:70vh;overflow:auto' });
    for (const g of GROUPS) {
      const defs = Object.entries(DEFS).filter(([, d]) => d.g === g); if (!defs.length) continue;
      body.append(el('div', {}, el('div', { class: 'muted', style: 'font-weight:700;margin-bottom:4px' }, g), el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' }, defs.map(([t, d]) => el('button', { class: 'btn', onclick: () => { ui.closeModal(); E.edit(() => { list.push(d.make()); }); closed.delete(list[list.length - 1]); ui.refreshInspector(); E.invalidate(); if (onAdd) onAdd(); } }, d.n)))));
    }
    ui.openModal(ui.win('Befehl hinzufügen', body, [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: ui.closeModal }, 'Abbrechen')]), { esc: ui.closeModal });
  };
  C.list = (list, ctx, depth) => {
    depth = depth || 0;
    const quick = (t, label) => el('button', { class: 'btn small', onclick: redo(() => { list.push(DEFS[t].make()); }) }, label);
    return el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, list.map((_, i) => box(list, i, ctx, depth)),
      el('div', { class: 'addbar' }, quick('say', '+ Sprechen'), quick('text', '+ Text'), depth < 3 ? quick('choice', '+ Auswahl') : null, el('button', { class: 'btn small primary', onclick: () => C.addMenu(list) }, '+ Befehl …')));
  };
  E.cmdsReady = true;
})();
