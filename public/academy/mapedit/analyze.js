// Karten-Editor: Suche und Prüfung über alle Karten und den Fundus.
//   Suche  – Events nach Name, Figur/Objekt (Sprite), Merker/Variablen (als Bedingung gelesen oder im Event gesetzt/überschrieben) und Text.
//   Prüfung – tote Teleport-Ziele, fehlende Events, leere Seiten, Merker/Variablen, die nie gesetzt oder nie gelesen werden, unerreichbare
//             eigene Karten; behebbare Funde haben „Beheben“ (entfernt den Befehl, die Seite oder das Event auf Anfrage).
(function () {
  'use strict';
  const E = window.PPME, el = E.el, ui = E.ui;

  // ───────── Index: alle Events mit ihren Lesern/Schreibern ─────────
  const evTitle = (e) => e.name || (e.look && e.look.k === 'person' && E.events.personName(e.look.who)) || (e.who && E.events.personName(e.who)) || (e.look && e.look.name) || e.id;
  function eachCmd(list, fn, path) {
    (list || []).forEach((c, i) => {
      if (!c) return; fn(c, list, i);
      eachCmd(c.then, fn); eachCmd(c.else, fn); eachCmd(c.win, fn); eachCmd(c.lose, fn);
      (c.opts || []).forEach(o => eachCmd(o.cmds, fn));
    });
  }
  /** Merker/Variablen, die eine Bedingung liest */
  function condReads(cond, out) {
    cond = cond || {};
    if (cond.flag) out.push({ t: 'flag', name: cond.flag });
    if (cond.notFlag) out.push({ t: 'flag', name: cond.notFlag });
    for (const x of cond.all || []) { if (x.k === 'flag' && x.name) out.push({ t: 'flag', name: x.name }); else if (x.k === 'var' && x.name) out.push({ t: 'var', name: x.name }); }
  }
  /** Liste aller Events: { map, mapName, ev, reads: [{t,name,page}], writes: [{t,name,page,cmd,list,idx}], refs: [{kind, map, id, page, cmd, list, idx}] } */
  E.eventIndex = function () {
    const out = [], maps = E.D.maps;
    const pushEv = (mapId, mapName, ev) => {
      const rec = { map: mapId, mapName, ev, reads: [], writes: [], refs: [] };
      (ev.pages || []).forEach((pg, pi) => {
        const r = []; condReads(pg.cond, r); r.forEach(x => rec.reads.push(Object.assign(x, { page: pi })));
        eachCmd(pg.cmds, (c, list, idx) => {
          if (c.t === 'flag' && c.name) rec.writes.push({ t: 'flag', name: c.name, page: pi, cmd: c, list, idx });
          else if (c.t === 'var' && c.name) rec.writes.push({ t: 'var', name: c.name, page: pi, cmd: c, list, idx });
          else if (c.t === 'if') { const rr = []; condReads(c.cond, rr); rr.forEach(x => rec.reads.push(Object.assign(x, { page: pi }))); }
          else if (c.t === 'teleport' || c.t === 'goto') rec.refs.push({ kind: 'teleport', map: c.map, x: c.x, y: c.y, page: pi, cmd: c, list, idx });
          else if (c.t === 'call') rec.refs.push({ kind: 'call', map: c.map || mapId, id: c.id === 'this' ? ev.id : c.id, page: pi, cmd: c, list, idx });
          else if (c.t === 'spawn' && c.what === 'event') rec.refs.push({ kind: 'spawn', map: mapId, id: c.src, page: pi, cmd: c, list, idx });
          else if ((c.t === 'evctl' || c.t === 'evMove') && c.id && c.id !== 'this') rec.refs.push({ kind: 'event', map: mapId, id: c.id, page: pi, cmd: c, list, idx });
          else if (c.t === 'camera' && c.to === 'event' && c.id && c.id !== 'this') rec.refs.push({ kind: 'event', map: mapId, id: c.id, page: pi, cmd: c, list, idx });
        });
      });
      out.push(rec);
    };
    for (const [id, m] of Object.entries(maps)) {
      const isOpen = E.M && E.M.id === id;
      const evs = isOpen ? E.M.events : (m.events || []);
      for (const ev of evs) pushEv(id, m.name || id, ev);
    }
    return out;
  };
  const evByKey = (idx) => { const m = new Map(); for (const r of idx) m.set(r.map + '|' + r.ev.id, r); return m; };

  // ───────── gemeinsame Hilfen ─────────
  async function goTo(map, evId) {
    ui.closeModal();
    if (!E.M || E.M.id !== map) await E.open(map);
    if (E.M && E.M.id === map && evId) { E.sel = { objs: new Set(), ev: evId, mark: null }; E.events.page = 0; E.ui.refreshInspector(); E.ui.setTool('event'); E.invalidate();
      const e = E.M.events.find(x => x.id === evId); if (e) { const st = document.querySelector('#stage'), z = E.view.z; E.view.x = e.x * E.T + 8 - st.clientWidth / 2 / z; E.view.y = e.y * E.T + 8 - st.clientHeight / 2 / z; E.invalidate(); } }
  }
  const row = (cls, ...kids) => el('div', { class: 'li ' + cls, style: 'display:flex;gap:8px;align-items:center;cursor:pointer;flex-wrap:wrap' }, ...kids);

  // ───────── Suche ─────────
  E.openSearch = function (q0) {
    const q = el('input', { class: 'search', placeholder: 'Suchbegriff … (Name, Figur, Merker, Variable, Text)', value: q0 || '', style: 'margin:0' });
    const modes = { name: 'Name / Kennung', sprite: 'Figur / Objekt (Aussehen)', read: 'Merker/Variable als Bedingung', write: 'Merker/Variable im Event gesetzt', text: 'Text in Befehlen' };
    const on = { name: true, sprite: true, read: true, write: true, text: false };
    const chks = Object.entries(modes).map(([k, l]) => { const i = el('input', { type: 'checkbox' }); i.checked = on[k]; i.addEventListener('change', () => { on[k] = i.checked; go(); }); return el('label', { class: 'tog', style: 'min-width:0' }, i, el('span', {}, l)); });
    const box = el('div', { class: 'maplist', style: 'overflow:auto;flex:1;min-height:260px;border:2px solid var(--line)' }), info = el('div', { class: 'muted' });
    let idx = null;
    function go() {
      const s = q.value.trim().toLowerCase(); box.textContent = '';
      if (!s) { info.textContent = 'Tippe etwas ein.'; return; }
      idx = idx || E.eventIndex(); const hits = [];
      for (const r of idx) {
        const e = r.ev, why = [];
        if (on.name && (String(e.name || '').toLowerCase().includes(s) || e.id.toLowerCase().includes(s) || evTitle(e).toLowerCase().includes(s))) why.push('Name');
        if (on.sprite && ((e.look && ((e.look.who || '').toLowerCase().includes(s) || (e.look.name || '').toLowerCase().includes(s) || (e.look.art || '').toLowerCase().includes(s))) || (e.who || '').toLowerCase().includes(s) || (e.use || '').toLowerCase().includes(s))) why.push('Aussehen');
        if (on.read) for (const x of r.reads) if (x.name.toLowerCase().includes(s)) { why.push('liest ' + x.t + ' ' + x.name + ' (Seite ' + (x.page + 1) + ')'); break; }
        if (on.write) for (const x of r.writes) if (x.name.toLowerCase().includes(s)) { why.push('setzt ' + x.t + ' ' + x.name + ' (Seite ' + (x.page + 1) + ')'); break; }
        if (on.text) { let t = null; (e.pages || []).forEach((pg, pi) => eachCmd(pg.cmds, c => { if (!t && typeof c.text === 'string' && c.text.toLowerCase().includes(s)) t = 'Text auf Seite ' + (pi + 1) + ': „' + c.text.slice(0, 50) + '“'; })); if (t) why.push(t); }
        if (why.length) hits.push({ r, why });
      }
      info.textContent = hits.length + ' Treffer' + (hits.length > 200 ? ' (die ersten 200)' : '');
      for (const h of hits.slice(0, 200)) { const r = row('', el('b', {}, evTitle(h.r.ev)), el('small', {}, (h.r.map === '_common' ? 'Fundus' : h.r.mapName) + ' · ' + h.r.ev.id), el('span', { class: 'muted', style: 'flex:1' }, h.why.join(' · '))); r.onclick = () => goTo(h.r.map, h.r.ev.id); box.append(r); }
    }
    q.addEventListener('input', go);
    ui.openModal(ui.win('Events suchen', el('div', { style: 'display:flex;flex-direction:column;gap:8px;width:min(860px,94vw);height:min(70vh,640px)' }, q, el('div', { class: 'row', style: 'flex-wrap:wrap' }, ...chks), info, box),
      [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: ui.closeModal }, 'Schließen')]), { esc: ui.closeModal });
    setTimeout(() => { q.focus(); go(); }, 30);
  };

  // ───────── Prüfung ─────────
  const cellBlocked = (mapId, x, y) => {
    const m = E.D.maps[mapId]; if (!m || m.virtual) return null;
    const rec = E.M && E.M.id === mapId ? E.M : m;
    if (x < 0 || y < 0 || x >= rec.w || y >= rec.h) return 'außerhalb der Karte';
    const blk = typeof rec.block === 'string' ? E.decode({ block: rec.block, terr: rec.terr, deco: rec.deco, w: rec.w, h: rec.h }).block : rec.block;
    return blk && blk[y * rec.w + x] === 1 ? 'gesperrtes Feld' : null;
  };
  E.runCheck = function () {
    const idx = E.eventIndex(), by = evByKey(idx), F = [], known = new Set((E.gamedata && E.gamedata.flags) || []);
    const add = (sev, r, text, fix, page) => F.push({ sev, map: r.map, mapName: r.map === '_common' ? 'Fundus' : r.mapName, ev: r.ev.id, title: evTitle(r.ev), text, fix, page });
    const removeCmd = (ref) => ({ label: 'Befehl entfernen', apply: () => { const i = ref.list.indexOf(ref.cmd); if (i >= 0) ref.list.splice(i, 1); } });
    // Verweise
    const maps = E.D.maps;
    for (const r of idx) {
      const e = r.ev;
      if (!(e.pages || []).length && !e.use) add('error', r, 'Das Event hat keine Seite.', { label: 'Event löschen', apply: () => { r.ev.__del = true; } });
      if (e.use && !by.has('_common|' + e.use)) add('warn', r, 'Erbt vom Fundus-Event „' + e.use + '“, das es nicht gibt.', { label: 'Verbindung lösen', apply: () => { delete e.use; if (!e.pages.length) e.pages.push({ cond: {}, trig: 'talk', cmds: [] }); } });
      (e.pages || []).forEach((pg, pi) => { if (!(pg.cmds || []).length && (pg.trig || 'talk') !== 'parallel') add('info', r, 'Seite ' + (pi + 1) + ' hat keine Befehle.', e.pages.length > 1 ? { label: 'Seite löschen', apply: () => { const i = e.pages.indexOf(pg); if (i >= 0) e.pages.splice(i, 1); } } : null, pi); });
      for (const ref of r.refs) {
        if (ref.kind === 'teleport') {
          if (!ref.map) add('error', r, 'Teleport ohne Ziel (Seite ' + (ref.page + 1) + ').', removeCmd(ref), ref.page);
          else if (!maps[ref.map] || maps[ref.map].virtual) add('error', r, 'Teleport zu unbekannter Karte „' + ref.map + '“.', removeCmd(ref), ref.page);
          else { const b = cellBlocked(ref.map, ref.x | 0, ref.y | 0); if (b) add('warn', r, 'Teleport nach ' + (maps[ref.map].name || ref.map) + ' ' + (ref.x | 0) + '/' + (ref.y | 0) + ': ' + b + '.', null, ref.page); }
        } else if (ref.kind === 'call') {
          const t = by.get((ref.map || r.map) + '|' + ref.id);
          if (!ref.id) add('error', r, 'Aufruf ohne Ziel.', removeCmd(ref), ref.page);
          else if (!t) add('error', r, 'Aufruf von „' + ref.id + '“: Event nicht gefunden.', removeCmd(ref), ref.page);
          else if (ref.cmd.page == null || ref.cmd.page === '') { if (!(t.ev.pages || []).some(p => (p.trig || 'talk') === 'call')) add('warn', r, 'Aufruf von „' + evTitle(t.ev) + '“: dort gibt es keine Seite mit Auslöser „Aufgerufen“.', null, ref.page); }
        } else if (ref.kind === 'spawn') {
          const t = by.get(r.map + '|' + ref.id); if (!t) add('error', r, 'Erzeugt eine Kopie von „' + ref.id + '“: Vorlage nicht gefunden.', removeCmd(ref), ref.page); else if (!t.ev.template) add('info', r, 'Die Vorlage „' + evTitle(t.ev) + '“ ist nicht als „Nur Vorlage“ markiert (das Original erscheint zusätzlich).', null, ref.page);
        } else if (ref.kind === 'event') { if (!by.has(r.map + '|' + ref.id)) add('error', r, 'Verweist auf Event „' + ref.id + '“, das es auf dieser Karte nicht gibt.', removeCmd(ref), ref.page); }
      }
    }
    // Vorlagen, die niemand erzeugt
    const spawned = new Set(idx.flatMap(r => r.refs.filter(x => x.kind === 'spawn').map(x => r.map + '|' + x.id)));
    for (const r of idx) if (r.ev.template && r.map !== '_common' && !spawned.has(r.map + '|' + r.ev.id)) add('info', r, 'Vorlage, die kein Befehl je erzeugt (das Event erscheint nie).', { label: 'Event löschen', apply: () => { r.ev.__del = true; } });
    // Merker und Variablen
    const setBy = { flag: new Map(), var: new Map() }, readBy = { flag: new Map(), var: new Map() };
    for (const r of idx) { for (const w of r.writes) (setBy[w.t].get(w.name) || setBy[w.t].set(w.name, []).get(w.name)).push([r, w]); for (const x of r.reads) (readBy[x.t].get(x.name) || readBy[x.t].set(x.name, []).get(x.name)).push([r, x]); }
    for (const [name, list] of readBy.flag) if (!setBy.flag.has(name) && !known.has(name)) for (const [r, x] of list.slice(0, 3)) add('warn', r, 'Liest den Merker „' + name + '“, der nirgends gesetzt wird (auch nicht in der Kampagne) – Tippfehler?', null, x.page);
    for (const [name, list] of readBy.var) if (!setBy.var.has(name)) for (const [r, x] of list.slice(0, 3)) add('warn', r, 'Liest die Variable „' + name + '“, die nirgends gesetzt wird.', null, x.page);
    for (const [name, list] of setBy.flag) if (!readBy.flag.has(name) && !known.has(name)) for (const [r, w] of list.slice(0, 3)) add('info', r, 'Setzt den Merker „' + name + '“, der nirgends gelesen wird.', { label: 'Befehl entfernen', apply: () => { const i = w.list.indexOf(w.cmd); if (i >= 0) w.list.splice(i, 1); } }, w.page);
    for (const [name, list] of setBy.var) if (!readBy.var.has(name)) for (const [r, w] of list.slice(0, 3)) add('info', r, 'Setzt die Variable „' + name + '“, die nirgends gelesen wird.', { label: 'Befehl entfernen', apply: () => { const i = w.list.indexOf(w.cmd); if (i >= 0) w.list.splice(i, 1); } }, w.page);
    // eigene Karten ohne Zugang
    const inbound = new Set();
    for (const [id, m] of Object.entries(maps)) { for (const d of m.doors || []) if (d && d[2]) inbound.add(d[2]); for (const v of Object.values(m.exits || {})) inbound.add(v); if (m.out) inbound.add(m.out[0]); }
    for (const r of idx) for (const ref of r.refs) if (ref.kind === 'teleport' && ref.map) inbound.add(ref.map);
    for (const [id, m] of Object.entries(maps)) if (!E.origIds.has(id) && !m.virtual && !inbound.has(id)) F.push({ sev: 'warn', map: id, mapName: m.name || id, ev: null, title: m.name || id, text: 'Diese eigene Karte erreicht man von nirgends (keine Tür, kein Rand, kein Teleport führt hin).', fix: null });
    return F;
  };
  E.openCheck = function () {
    let F = E.runCheck();
    const box = el('div', { class: 'maplist', style: 'overflow:auto;flex:1;min-height:260px;border:2px solid var(--line)' }), info = el('div', { class: 'muted' });
    const SEV = { error: ['#ef9a8c', 'Fehler'], warn: ['#fbc86a', 'Hinweis'], info: ['#9ba3ca', 'Info'] };
    const fixOne = async (f) => {
      // Behebungen ändern die Daten (offene Karte: im Editor, andere: Datensatz) – danach neu prüfen
      const idx = E.eventIndex(); void idx;
      f.fix.apply();
      await applyDeletes(); await persist(f.map);
    };
    // Löschmarken (r.del) und Speichern geänderter, nicht geöffneter Karten
    async function applyDeletes() {
      const idx = E.eventIndex();
      for (const r of idx) if (r.ev.__del) { const evs = (E.M && E.M.id === r.map) ? E.M.events : E.D.maps[r.map].events; const i = evs.indexOf(r.ev); if (i >= 0) evs.splice(i, 1); }
    }
    async function persist(mapId) {
      if (E.M && E.M.id === mapId) { E.dirty = true; E.dirtyChanged(); E.invalidate(); return; }
      if (mapId === '_common') { E.commonEvents = E.D.maps._common.events; if (E.canSave) await fetch('/api/mapedit/common', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ events: E.D.maps._common.events }) }); return; }
      const rec = E.D.maps[mapId]; if (E.canSave && rec) { const r = await fetch('/api/mapedit/map/' + encodeURIComponent(mapId), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ map: rec, tileset: null }) }); if (r.ok) { E.bundle[mapId] = rec; } }
    }
    const refresh = () => {
      F = E.runCheck(); box.textContent = '';
      const n = { error: 0, warn: 0, info: 0 }; F.forEach(f => n[f.sev]++);
      info.textContent = F.length ? n.error + ' Fehler · ' + n.warn + ' Hinweise · ' + n.info + ' Infos' : 'Alles in Ordnung – nichts gefunden.';
      for (const f of F.sort((a, b) => ['error', 'warn', 'info'].indexOf(a.sev) - ['error', 'warn', 'info'].indexOf(b.sev)).slice(0, 400)) {
        const r = row('', el('span', { style: 'color:' + SEV[f.sev][0] + ';font-weight:700;min-width:54px' }, SEV[f.sev][1]), el('b', {}, f.title), el('small', {}, f.mapName), el('span', { style: 'flex:1;min-width:200px' }, f.text),
          f.fix ? el('button', { class: 'btn small', onclick: async (ev) => { ev.stopPropagation(); await fixOne(f); refresh(); } }, f.fix.label) : null);
        r.onclick = () => goTo(f.map, f.ev); box.append(r);
      }
    };
    const fixAll = async () => {
      if (!(await ui.confirm('Alle behebbaren Funde beheben?', 'Entfernt Befehle mit totem Ziel, leere Seiten und Events ohne Inhalt sowie Merker/Variablen-Befehle, die nie gelesen werden – in allen Karten. Eine geöffnete Karte musst du danach speichern, die anderen werden sofort gespeichert.', 'Beheben', 'Abbrechen'))) return;
      const touched = new Set();
      for (const f of F) if (f.fix) { try { f.fix.apply(); touched.add(f.map); } catch (e) { console.warn(e); } }
      await applyDeletes(); for (const m of touched) await persist(m);
      E.toast(touched.size + ' Karte(n) bereinigt.'); E.openCheck();
    };
    ui.openModal(ui.win('Prüfen', el('div', { style: 'display:flex;flex-direction:column;gap:8px;width:min(920px,94vw);height:min(70vh,640px)' },
      el('div', { class: 'muted' }, 'Prüft alle Karten und den Fundus: tote Teleports und Aufrufe, fehlende Events, leere Seiten, Merker/Variablen ohne Gegenstück, unerreichbare eigene Karten. Klick auf einen Fund öffnet das Event; „Beheben“ räumt auf Anfrage auf.'), info, box),
      [el('button', { class: 'btn', onclick: () => { refresh(); } }, 'Neu prüfen'), el('span', { class: 'grow' }), el('button', { class: 'btn danger', onclick: fixAll }, 'Alle behebbaren beheben …'), el('button', { class: 'btn', onclick: ui.closeModal }, 'Schließen')]), { esc: ui.closeModal });
    refresh();
  };
})();
