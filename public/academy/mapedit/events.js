// Karten-Editor: Event-System (Figuren, Dialoge, Routen). Daten: E.M.events[] – siehe CLAUDE.md „Karten-Editor“.
// Event = { id, name, x, y, who: Figuren-ID|null, trigger: 'talk'|'touch'|'auto', route: { pts:[[x,y]], mode:'loop'|'ping'|'once', speed, pause }|null,
//           pages: [{ cond: { from:'HH:MM', to:'HH:MM', flag, notFlag }, cmds: [cmd] }] }
// cmd = { t:'say', who, text } | { t:'text', text } | { t:'choice', opts:[{ text, cmds:[cmd] }] } | { t:'flag', name, val } | { t:'goto', map, x, y }
// Es gilt die letzte Seite, deren Bedingungen erfüllt sind (wie im RPG-Maker).
(function () {
  'use strict';
  const E = window.PPME, T = E.T, el = E.el;
  const TRIG = [['talk', 'Ansprechen'], ['touch', 'Berühren'], ['auto', 'Beim Betreten']];
  const MODES = [['loop', 'Schleife'], ['ping', 'Hin und zurück'], ['once', 'Einmal']];
  const ev = E.events = { page: 0 };
  E.routeMode = false;

  const cur = () => E.M && E.M.events.find(e => e.id === E.sel.ev) || null;
  const person = id => E.people.find(p => p.id === id);
  ev.cur = cur;
  ev.personName = id => (person(id) || { name: id }).name;
  const uid = () => { let n = 1; const ids = new Set(E.M.events.map(e => e.id)); while (ids.has('ev' + n)) n++; return 'ev' + n; };

  // ───────── Zeichnen ─────────
  E.eventAt = m => {
    const l = E.M.events;
    for (let i = l.length - 1; i >= 0; i--) { const e = l[i]; if (m.cx === e.x && m.cy === e.y) return e; }
    return null;
  };
  E.drawEvents = function (g, z) {
    const M = E.M, sel = cur();
    for (const e of M.events) {
      const s = e.route && e.route.pts && e.route.pts.length ? [[e.x, e.y]].concat(e.route.pts) : null, on = sel && sel.id === e.id;
      if (s && (on || E.tool === 'event')) {                    // Route
        g.lineWidth = 2 / z * 1; g.strokeStyle = on ? '#fbc86a' : '#9ba3ca'; g.setLineDash([5 / z, 3 / z]); g.beginPath();
        s.forEach((p, i) => { const x = p[0] * T + 8, y = p[1] * T + 8; i ? g.lineTo(x, y) : g.moveTo(x, y); });
        if (e.route.mode === 'loop' && s.length > 2) g.closePath();
        g.stroke(); g.setLineDash([]);
        s.forEach((p, i) => { if (!i) return; g.fillStyle = on ? '#fbc86a' : '#9ba3ca'; g.fillRect(p[0] * T + 4, p[1] * T + 4, 8, 8); g.fillStyle = '#08060c'; g.font = 'bold 8px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i), p[0] * T + 8, p[1] * T + 8.5); });
      }
      const p = e.who && person(e.who), im = p && E.personImg(e.who);
      g.globalAlpha = 1;
      if (im) {
        const w = p.w, h = p.h; g.drawImage(im, 0, 0, w, h, e.x * T + 8 - w / 2, (e.y + 1) * T - h, w, h);
      } else { g.fillStyle = '#fbc86a'; g.globalAlpha = .5; g.fillRect(e.x * T + 2, e.y * T + 2, T - 4, T - 4); g.globalAlpha = 1; }
      g.lineWidth = (on ? 2 : 1) / z; g.strokeStyle = on ? '#ffffff' : '#fbc86a'; g.strokeRect(e.x * T + .5, e.y * T + .5, T - 1, T - 1);
      const tag = e.name || (e.who ? ev.personName(e.who) : e.id);
      if (z >= 0.9 || on) {
        g.font = '10px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.textBaseline = 'bottom';
        const wd = g.measureText(tag).width + 6, tx = e.x * T + 8, ty = e.y * T - (im ? p.h - T : 0) - 1;
        g.fillStyle = '#08060cd0'; g.fillRect(tx - wd / 2, ty - 12, wd, 12); g.fillStyle = on ? '#fbc86a' : '#f1e5fa'; g.fillText(tag, tx, ty - 1);
      }
    }
  };

  // ───────── Bearbeiten ─────────
  ev.create = (cx, cy) => {
    E.begin(); const e = { id: uid(), name: '', x: cx, y: cy, who: null, trigger: 'talk', route: null, pages: [{ cond: {}, cmds: [] }] };
    E.M.events.push(e); E.sel = { objs: new Set(), ev: e.id, mark: null }; ev.page = 0; E.touch(); E.end(); E.ui.refreshInspector(); E.invalidate();
    ev.pickPerson(e);
  };
  ev.remove = id => { E.edit(() => { E.M.events = E.M.events.filter(e => e.id !== id); }); E.sel.ev = null; E.routeMode = false; E.ui.refreshInspector(); E.invalidate(); };
  ev.routeClick = (m, back) => {
    const e = cur(); if (!e) return;
    E.edit(() => {
      if (!e.route) e.route = { pts: [], mode: 'loop', speed: 1, pause: 1 };
      if (m === null) e.route.pts.pop();
      else if (back) { ev.endRoute(); return; }
      else e.route.pts.push([m.cx, m.cy]);
    });
    E.ui.refreshInspector(); E.invalidate();
  };
  ev.startRoute = () => { if (!cur()) return; E.routeMode = true; E.ui.setTool('event'); E.ui.refreshInspector(); E.toast('Klicke die Wegpunkte auf der Karte an. Enter oder Esc beendet.'); E.hint(E.TOOLS.event.hint()); };
  ev.endRoute = () => { E.routeMode = false; E.ui.refreshInspector(); E.hint(E.TOOLS.event.hint()); E.invalidate(); };
  ev.pickPerson = e => {
    const items = E.people.map(p => ({ key: p.id, name: p.name, cat: 'Figuren', vn: 0, p }));
    E.gallery({
      title: 'Figur für das Event wählen', hint: 'Doppelklick wählt sofort. Ohne Figur ist das Event unsichtbar (z. B. ein Auslöser am Boden).', okLabel: 'Wählen', items,
      thumb: it => { const im = el('img', { src: '../assets/sprites/' + it.p.id + '.png', style: 'image-rendering:pixelated;max-height:80px;max-width:96px' }); return el('div', { style: 'display:flex;align-items:center;justify-content:center;width:100%;height:100%' }, im); },
      ok: keys => { E.edit(() => { e.who = keys[0]; if (!e.name) e.name = ''; }); E.ui.refreshInspector(); E.invalidate(); },
    });
  };

  // ───────── Inspektor ─────────
  const field = (label, ...kids) => el('div', { class: 'row' }, el('label', {}, label), ...kids);
  const txt = (val, on, ph, w) => { const i = el('input', { type: 'text', value: val || '', placeholder: ph || '', style: w ? 'flex:none;width:' + w : '' }); i.addEventListener('input', () => { on(i.value); E.typing(); }); return i; };
  const area = (val, on, ph) => { const i = el('textarea', { placeholder: ph || '', rows: 3 }); i.value = val || ''; i.addEventListener('input', () => { on(i.value); E.typing(); }); return i; };
  const seg = (opts, val, on) => el('div', { class: 'tabs' }, opts.map(([k, l]) => el('button', { class: val === k ? 'on' : '', onclick: () => { on(k); } }, l)));
  const timeIn = (val, on) => { const i = el('input', { type: 'time', value: val || '', style: 'background:var(--bg);border:2px solid var(--line);padding:1px 4px;color:inherit' }); i.addEventListener('input', () => { on(i.value); E.typing(); }); return i; };
  const redo = fn => () => { E.edit(fn); E.ui.refreshInspector(); E.invalidate(); };

  function speakerSelect(c, e) {
    const s = el('select', { style: 'flex:1' }, el('option', { value: '' }, e.who ? '(' + ev.personName(e.who) + ')' : '(Erzähler)'));
    const used = new Set(); (function scan(l) { for (const x of l) { if (x.who) used.add(x.who); (x.opts || []).forEach(o => scan(o.cmds)); } })(cur().pages.flatMap(p => p.cmds));
    if (e.who) used.add(e.who);
    for (const p of E.people) if (used.has(p.id) && p.id !== e.who || p.id === c.who) s.append(el('option', { value: p.id }, p.name));
    s.append(el('option', { value: '__more' }, 'Andere Figur …'));
    s.value = c.who || ''; if (s.value !== (c.who || '')) s.value = '';
    s.addEventListener('change', () => {
      if (s.value === '__more') { E.gallery({ title: 'Wer spricht?', okLabel: 'Wählen', items: E.people.map(p => ({ key: p.id, name: p.name, cat: 'Figuren', vn: 0, p })), thumb: it => el('img', { src: '../assets/sprites/' + it.p.id + '.png', style: 'image-rendering:pixelated;max-height:80px;max-width:96px' }), ok: k => { E.edit(() => { c.who = k[0]; }); E.ui.refreshInspector(); } }); s.value = c.who || ''; return; }
      E.edit(() => { c.who = s.value || null; });
    });
    return s;
  }
  function cmdBox(list, i, e, depth) {
    const c = list[i];
    const title = { say: 'Sprechen', text: 'Erzähltext', choice: 'Auswahl', flag: 'Merker setzen', goto: 'Zu Karte springen' }[c.t];
    const mv = d => redo(() => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; });
    const box = el('div', { class: 'cmd' + (depth ? ' nested' : '') }, el('div', { class: 'hd' }, el('span', {}, title), el('span', { class: 'grow' }),
      el('span', { class: 'ib', title: 'Nach oben', onclick: mv(-1) }, '↑'), el('span', { class: 'ib', title: 'Nach unten', onclick: mv(1) }, '↓'),
      el('span', { class: 'ib', title: 'Entfernen', onclick: redo(() => { list.splice(i, 1); }) }, '✕')));
    if (c.t === 'say') box.append(field('Sprecher', speakerSelect(c, e)), area(c.text, v => { c.text = v; }, 'Was wird gesagt?'));
    else if (c.t === 'text') box.append(area(c.text, v => { c.text = v; }, 'Erzähltext (ohne Sprecher)'));
    else if (c.t === 'flag') box.append(field('Merker', txt(c.name, v => { c.name = v.replace(/[^a-zA-Z0-9_.:-]/g, ''); }, 'z. B. met_lena')), field('Wert', seg([['1', 'gesetzt'], ['0', 'gelöscht']], c.val === false ? '0' : '1', k => { E.edit(() => { c.val = k === '1'; }); E.ui.refreshInspector(); })));
    else if (c.t === 'goto') {
      const s = el('select', {}, ...E.mapList().sort((a, b) => a.name.localeCompare(b.name)).map(m => el('option', { value: m.id }, m.name + ' (' + m.id + ')'))); s.value = c.map || '';
      s.addEventListener('change', () => { E.edit(() => { c.map = s.value; }); });
      const nx = el('input', { type: 'number', value: c.x || 0, min: 0 }), ny = el('input', { type: 'number', value: c.y || 0, min: 0 });
      nx.addEventListener('input', () => { c.x = +nx.value | 0; E.typing(); }); ny.addEventListener('input', () => { c.y = +ny.value | 0; E.typing(); });
      box.append(field('Karte', s), field('Feld', nx, ny));
    } else if (c.t === 'choice') {
      c.opts.forEach((o, k) => {
        box.append(el('div', { class: 'row' }, el('label', {}, 'Antwort ' + (k + 1)), txt(o.text, v => { o.text = v; }, 'Text der Antwort'), c.opts.length > 1 ? el('span', { class: 'ib', style: 'padding:0 6px;border:2px solid var(--line);cursor:pointer', onclick: redo(() => { c.opts.splice(k, 1); }) }, '✕') : null));
        box.append(cmdList(o.cmds, e, depth + 1));
      });
      box.append(el('button', { class: 'btn small', onclick: redo(() => { c.opts.push({ text: 'Antwort', cmds: [] }); }) }, '+ Antwort'));
    }
    return box;
  }
  function addBar(list, depth) {
    const add = (t, make) => el('button', { class: 'btn small', onclick: redo(() => { list.push(make()); }) }, t);
    return el('div', { class: 'addbar' }, add('+ Sprechen', () => ({ t: 'say', who: null, text: '' })), add('+ Erzähltext', () => ({ t: 'text', text: '' })),
      depth < 2 ? add('+ Auswahl', () => ({ t: 'choice', opts: [{ text: 'Ja', cmds: [] }, { text: 'Nein', cmds: [] }] })) : null,
      add('+ Merker', () => ({ t: 'flag', name: '', val: true })), add('+ Springen', () => ({ t: 'goto', map: '', x: 0, y: 0 })));
  }
  function cmdList(list, e, depth) { return el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, list.map((c, i) => cmdBox(list, i, e, depth)), addBar(list, depth)); }

  /** Inhalt des Inspektors für das gewählte Event */
  ev.panel = e => {
    const root = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    const p = person(e.who);
    root.append(el('h4', {}, 'Event ' + e.id, el('button', { class: 'btn small danger', title: 'Event löschen (Entf)', onclick: () => ev.remove(e.id) }, 'Löschen')));
    const who = el('div', { class: 'card' },
      el('div', { class: 'row' }, p ? el('img', { src: '../assets/sprites/' + p.id + '.png', style: 'image-rendering:pixelated;max-height:56px;max-width:56px' }) : el('div', { class: 'muted', style: 'width:56px' }, 'unsichtbar'),
        el('div', { style: 'flex:1;display:flex;flex-direction:column;gap:4px' }, el('b', {}, p ? p.name : 'Keine Figur'), el('div', { class: 'row' }, el('button', { class: 'btn small', onclick: () => ev.pickPerson(e) }, p ? 'Andere Figur …' : 'Figur wählen …'), p ? el('button', { class: 'btn small', onclick: redo(() => { e.who = null; }) }, 'Entfernen') : null))),
      field('Name', txt(e.name, v => { e.name = v; }, p ? p.name : 'optional')),
      el('div', { class: 'row' }, el('label', {}, 'Feld'), el('span', {}, e.x + ' / ' + e.y), el('span', { class: 'muted' }, '(per Ziehen verschiebbar)')),
      el('div', { class: 'row' }, el('label', {}, 'Auslöser'), seg(TRIG, e.trigger, k => { E.edit(() => { e.trigger = k; }); E.ui.refreshInspector(); })),
      el('div', { class: 'muted' }, { talk: 'Startet, wenn der Spieler die Figur anspricht.', touch: 'Startet, wenn der Spieler auf das Feld tritt.', auto: 'Startet einmal beim Betreten der Karte.' }[e.trigger]));
    root.append(who);

    // Route
    const r = e.route, rc = el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Route (Laufweg)'));
    if (!e.who) rc.append(el('div', { class: 'muted' }, 'Nur Figuren können laufen.'));
    else {
      rc.append(el('div', { class: 'row' },
        el('button', { class: 'btn small' + (E.routeMode ? ' primary' : ''), onclick: () => E.routeMode ? ev.endRoute() : ev.startRoute() }, E.routeMode ? 'Fertig' : (r && r.pts.length ? 'Weitere Punkte …' : 'Route zeichnen')),
        r && r.pts.length ? el('button', { class: 'btn small', onclick: redo(() => { e.route = null; E.routeMode = false; }) }, 'Route löschen') : null,
        r ? el('span', { class: 'muted' }, r.pts.length + ' Punkt' + (r.pts.length === 1 ? '' : 'e')) : null));
      if (r && r.pts.length) {
        rc.append(el('div', { class: 'row' }, el('label', {}, 'Ablauf'), seg(MODES, r.mode, k => { E.edit(() => { r.mode = k; }); E.ui.refreshInspector(); E.invalidate(); })));
        const sp = el('input', { type: 'number', value: r.speed, min: 0.25, max: 4, step: 0.25 }), pa = el('input', { type: 'number', value: r.pause, min: 0, max: 30, step: 0.5 });
        sp.addEventListener('input', () => { r.speed = Math.max(0.25, Math.min(4, +sp.value || 1)); E.typing(); }); pa.addEventListener('input', () => { r.pause = Math.max(0, Math.min(30, +pa.value || 0)); E.typing(); });
        rc.append(el('div', { class: 'row' }, el('label', {}, 'Tempo'), sp, el('label', { style: 'min-width:0' }, 'Pause (s)'), pa));
        rc.append(el('div', { class: 'muted' }, 'Die Figur geht vom Startfeld nacheinander zu den nummerierten Punkten.'));
      }
    }
    root.append(rc);

    // Seiten
    const pg = Math.min(ev.page, e.pages.length - 1), pageObj = e.pages[pg];
    const tabs = el('div', { class: 'tabs' }, e.pages.map((_, i) => el('button', { class: i === pg ? 'on' : '', onclick: () => { ev.page = i; E.ui.refreshInspector(); } }, 'Seite ' + (i + 1))),
      el('button', { title: 'Neue Seite', onclick: redo(() => { e.pages.push({ cond: {}, cmds: [] }); ev.page = e.pages.length - 1; }) }, '+'));
    root.append(el('h5', {}, 'Seiten – die letzte passende gilt'), tabs);
    const cd = pageObj.cond || (pageObj.cond = {});
    root.append(el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Bedingungen für Seite ' + (pg + 1)),
      el('div', { class: 'row' }, el('label', {}, 'Uhrzeit'), timeIn(cd.from, v => { cd.from = v || undefined; }), el('span', {}, 'bis'), timeIn(cd.to, v => { cd.to = v || undefined; })),
      field('Merker da', txt(cd.flag, v => { cd.flag = v || undefined; }, 'z. B. met_lena')), field('Merker fehlt', txt(cd.notFlag, v => { cd.notFlag = v || undefined; }, 'z. B. met_lena')),
      el('div', { class: 'muted' }, 'Leer = immer. Beispiel: Seite 1 ohne Bedingung (Standard), Seite 2 ab 20:00 (Abendtext).'),
      e.pages.length > 1 ? el('button', { class: 'btn small danger', onclick: redo(() => { e.pages.splice(pg, 1); ev.page = Math.max(0, pg - 1); }) }, 'Diese Seite löschen') : null));
    root.append(el('h5', {}, 'Ablauf von Seite ' + (pg + 1)), cmdList(pageObj.cmds, e, 0));
    return root;
  };
  ev.listPanel = () => {
    const l = E.M.events, root = el('div', { class: 'card list' }, el('h5', { style: 'margin:0' }, 'Events dieser Karte (' + l.length + ')'));
    if (!l.length) root.append(el('div', { class: 'muted' }, 'Noch keine. Wähle das Events-Werkzeug (N) und klicke auf ein Feld, um eine Figur mit Dialog oder Route zu platzieren.'));
    for (const e of l) root.append(el('div', { class: 'li', onclick: () => { E.sel = { objs: new Set(), ev: e.id, mark: null }; ev.page = 0; E.ui.refreshInspector(); E.invalidate(); } }, el('span', {}, e.name || (e.who ? ev.personName(e.who) : e.id)), el('span', { class: 'muted' }, e.x + '/' + e.y)));
    return root;
  };
})();
