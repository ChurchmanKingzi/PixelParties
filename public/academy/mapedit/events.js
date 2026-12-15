// Karten-Editor: Event-System (Figuren, Gegenstände am Boden, Teleporter, Auslöser; Dialoge, Routen, Befehle). Daten: E.M.events[] – siehe CLAUDE.md „Karten-Editor“.
// Event = { id, name, x, y, look: { k: 'person', who } | { k: 'sprite', name } | { k: 'drop', art } | { k: 'none' }, who (= look.who, für ältere Stände), template: bool,
//           route: { pts:[[x,y]], mode:'loop'|'ping'|'once', speed, pause }|null,
//           pages: [{ cond: { from, to, flag, notFlag, all: [Bedingung] }, trig: 'talk'|'touch'|'auto', once: bool, cmds: [Befehl] }] }
// Auslöser je Seite: talk = Ansprechen (Aktionstaste vor der Figur/Stelle), touch = Berühren (Spieler läuft auf das Feld bzw. an die Figur), auto = beim Betreten der Karte (einmal).
// Es gilt je Auslöser die letzte Seite, deren Bedingungen erfüllt sind (wie im RPG-Maker). Befehle: cmds.js.
(function () {
  'use strict';
  const E = window.PPME, T = E.T, el = E.el;
  const TRIG = [['talk', 'Ansprechen'], ['touch', 'Berühren'], ['auto', 'Beim Betreten'], ['spawn', 'Wird erzeugt'], ['remove', 'Wird gelöscht'], ['call', 'Aufgerufen'], ['arrive', 'Erreicht Ort'], ['start', 'Sobald erfüllt'], ['parallel', 'Parallel']];
  const TRIG_LETTER = { talk: 'A', touch: 'B', auto: 'S', spawn: 'E', remove: 'L', call: 'C', arrive: 'O', start: 'R', parallel: 'P' };
  const TRIG_HELP = { talk: 'Startet, wenn der Spieler davorsteht und die Aktionstaste (Leertaste/Klick) drückt.', touch: 'Startet, sobald der Spieler das Feld betritt (bei Figuren: an sie herantritt). Erneut erst nach dem Weggehen.', auto: 'Startet einmal, wenn der Spieler die Karte betritt.',
    spawn: 'Startet, wenn dieses Event neu entsteht (Befehl „Objekt oder Event erzeugen“ als Kopie, oder „Event wieder zeigen“). Gut für Auftritte mit Effekt.',
    remove: 'Startet, wenn dieses Event gelöscht wird (Befehl „Event steuern › entfernen“) – nach dem Löschen, z. B. Abschiedstext oder Beute.',
    call: 'Startet nur, wenn ein anderes Event es per Befehl „Event aufrufen“ anstößt (wie ein Unterprogramm). Das Event braucht kein Aussehen.',
    arrive: 'Startet, sobald das beobachtete Event (oder der Spieler) das gewählte Feld erreicht – einmal je Ankunft. Für laufende Figuren mit Route: „Wenn Inya an der Tür ist, …“.',
    start: 'Startet von selbst, sobald alle Bedingungen erfüllt sind (einmal; scharf wieder, wenn sie nicht mehr gelten). Blockiert wie ein Gespräch – für Cutscenes, die vom Spielstand abhängen.',
    parallel: 'Läuft im Hintergrund alle paar Sekunden, solange die Bedingungen gelten – ohne Spiel zu unterbrechen. Nur Befehle ohne Dialog (Merker, Zahlen, Zeit, Zuneigung, Ton …).' };
  const MODES = [['loop', 'Schleife'], ['ping', 'Hin und zurück'], ['once', 'Einmal']];
  const ev = E.events = { page: 0 };
  E.routeMode = false;

  const cur = () => E.M && E.M.events.find(e => e.id === E.sel.ev) || null;
  const person = id => E.people.find(p => p.id === id);
  const lookOf = e => (e.look && e.look.k) ? e.look : (e.who ? { k: 'person', who: e.who } : { k: 'none' });
  ev.cur = cur; ev.lookOf = lookOf;
  ev.personName = id => (person(id) || { name: id }).name;
  const evTitle = e => e.name || (lookOf(e).k === 'person' ? ev.personName(lookOf(e).who) : lookOf(e).k === 'drop' ? 'Fundstück' : lookOf(e).k === 'sprite' ? (lookOf(e).name || 'Objekt') : e.id);
  const uid = () => { let n = 1; const ids = new Set(E.M.events.map(e => e.id)); while (ids.has('ev' + n)) n++; return 'ev' + n; };
  const hasTeleport = e => { const f = l => (l || []).some(c => c && (c.t === 'teleport' || c.t === 'goto' || f(c.then) || f(c.else) || f(c.win) || f(c.lose) || (c.opts || []).some(o => f(o.cmds)))); return e.pages.some(p => f(p.cmds)); };

  // ───────── Zeichnen ─────────
  E.eventAt = m => {
    const l = E.M.events;
    for (let i = l.length - 1; i >= 0; i--) { const e = l[i]; if (m.cx === e.x && m.cy === e.y) return e; }
    return null;
  };
  const DROP_COL = { loot_coins: '#fad54a', loot_pouch: '#9d612f', loot_card: '#4e77ca', loot_card_gold: '#fad54a', loot_parcel: '#ebdcc1', loot_bag: '#e0c085' };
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
      const lk = lookOf(e), p = lk.k === 'person' && lk.who && person(lk.who), im = p && E.personImg(lk.who);
      g.globalAlpha = e.template ? .45 : 1;
      let tall = 0;
      if (im) { const w = p.w, h = p.h; g.drawImage(im, 0, 0, w, h, e.x * T + 8 - w / 2, (e.y + 1) * T - h, w, h); tall = h - T; }
      else if (lk.k === 'sprite' && lk.name != null && E.byName.has(lk.name)) {
        const idx = E.byName.get(lk.name), sp = E.sprite(idx);
        if (sp) { const r = sp.row; g.drawImage(sp.img, r[0], r[1], r[2], r[3], e.x * T + 8 - r[8], (e.y + 1) * T - r[3] + (r[12] | 0), r[2], r[3]); tall = Math.max(0, r[3] - T); }
      } else if (lk.k === 'drop') { g.fillStyle = DROP_COL[lk.art] || '#fad54a'; g.fillRect(e.x * T + 4, e.y * T + 5, 8, 7); g.fillStyle = '#08060c'; g.strokeStyle = '#08060c'; g.lineWidth = 1 / z; g.strokeRect(e.x * T + 4.5, e.y * T + 5.5, 7, 6); }
      else { // unsichtbar: Teleporter-Pfeil oder Auslöser-Raute
        const tp = hasTeleport(e); g.fillStyle = tp ? 'rgba(143,193,232,.45)' : 'rgba(251,200,106,.4)'; g.fillRect(e.x * T + 1, e.y * T + 1, T - 2, T - 2);
        g.fillStyle = '#08060c'; g.font = 'bold 11px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tp ? '→' : '◆', e.x * T + 8, e.y * T + 8.5);
      }
      g.globalAlpha = 1;
      g.lineWidth = (on ? 2 : 1) / z; g.strokeStyle = on ? '#ffffff' : (e.template ? '#9ba3ca' : '#fbc86a'); g.strokeRect(e.x * T + .5, e.y * T + .5, T - 1, T - 1);
      const trigs = [...new Set((e.pages.length ? e.pages : [{ trig: 'talk' }]).map(pg => pg.trig || e.trigger || 'talk'))].map(k => TRIG_LETTER[k]).join('');
      if (z >= 0.9 || on) {
        const tag = evTitle(e) + ' ·' + trigs; g.font = '10px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.textBaseline = 'bottom';
        const wd = g.measureText(tag).width + 6, tx = e.x * T + 8, ty = e.y * T - tall - 1;
        g.fillStyle = '#08060cd0'; g.fillRect(tx - wd / 2, ty - 12, wd, 12); g.fillStyle = on ? '#fbc86a' : '#f1e5fa'; g.fillText(tag, tx, ty - 1);
      }
    }
  };

  // ───────── Bearbeiten ─────────
  const newEvent = (cx, cy, look, pages, extra) => Object.assign({ id: uid(), name: '', x: cx, y: cy, look, who: look.k === 'person' ? look.who : null, route: null, pages }, extra || {});
  const PRESETS = [
    { k: 'npc', t: 'Figur aus dem Fundus', d: 'Eine Figur der Kampagne mit ALLEM, was sie sagen kann (Gesprächsstufen, Fragen, Duell, Geschenke) – einfach absetzen. Eigene Seiten darüber setzen Ausnahmen.', icon: '★' },
    { k: 'person', t: 'Person', d: 'Eine Figur mit eigenem Dialog, Laufweg und Befehlen. Man spricht sie an.', icon: '♥' },
    { k: 'drop', t: 'Gegenstand am Boden', d: 'Ein Fundstück wie die täglichen Funde: aufheben gibt Münzen, Gegenstand, Karte … und es verschwindet.', icon: '●' },
    { k: 'tele', t: 'Teleporter / Tür', d: 'Unsichtbar. Wer das Feld betritt, wird auf eine andere Karte (oder ein anderes Feld) versetzt.', icon: '→' },
    { k: 'obj', t: 'Objekt mit Aktion', d: 'Ein sichtbares Objekt (Truhe, Schild, Hebel …), das man untersuchen kann.', icon: '■' },
    { k: 'door', t: 'Verschlossene Tür', d: 'Teleporter, der nur mit Schlüssel (Gegenstand) funktioniert; sonst eine Meldung. Wählt danach den Gegenstand und das Ziel.', icon: '→' },
    { k: 'shop', t: 'Händler / Laden', d: 'Eine Figur, bei der man Waren gegen SC kaufen kann (Gegenstände, Karten, Kleidung).', icon: '●' },
    { k: 'chest', t: 'Truhe', d: 'Ein Objekt, das man einmal öffnet: gibt etwas und ist danach leer (zweite Seite).', icon: '■' },
    { k: 'trig', t: 'Unsichtbarer Auslöser', d: 'Nichts zu sehen: startet beim Berühren, Ansprechen oder beim Betreten der Karte.', icon: '◆' },
  ];
  ev.create = (cx, cy) => {
    const body = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;width:min(720px,92vw)' }, PRESETS.map(p => el('button', { class: 'btn', style: 'text-align:left;display:flex;flex-direction:column;gap:4px;padding:10px;height:auto', onclick: () => { E.ui.closeModal(); make(p.k, cx, cy); } }, el('b', {}, p.icon + '  ' + p.t), el('span', { class: 'muted', style: 'white-space:normal' }, p.d))));
    E.ui.openModal(E.ui.win('Was für ein Event?', body, [el('span', { class: 'grow' }), el('button', { class: 'btn', onclick: E.ui.closeModal }, 'Abbrechen')]), { esc: E.ui.closeModal });
  };
  function make(kind, cx, cy) {
    E.begin();
    const pg = (trig, cmds) => [{ cond: {}, trig, cmds: cmds || [] }];
    if (kind === 'npc') { E.end(); ev.pickPersonFor(id => makeNpc(id, cx, cy)); return; }
    const e = kind === 'person' ? newEvent(cx, cy, { k: 'person', who: null }, pg('talk'))
      : kind === 'drop' ? newEvent(cx, cy, { k: 'drop', art: 'loot_coins' }, pg('talk', [{ t: 'coins', act: 'add', n: 10 }, { t: 'evctl', id: 'this', act: 'remove' }]), { name: 'Fundstück' })
      : kind === 'tele' ? newEvent(cx, cy, { k: 'none' }, pg('touch', [{ t: 'teleport', map: '', x: 0, y: 0 }]), { name: 'Teleporter' })
      : kind === 'obj' ? newEvent(cx, cy, { k: 'sprite', name: null }, pg('talk', [{ t: 'text', text: '' }]))
      : kind === 'door' ? newEvent(cx, cy, { k: 'none' }, [{ cond: {}, trig: 'touch', cmds: [{ t: 'text', text: 'It is locked.' }] }, { cond: { all: [{ k: 'item', name: '', op: '>=', val: 1 }] }, trig: 'touch', cmds: [{ t: 'item', act: 'remove', name: '', n: 1 }, { t: 'sound', kind: 'sfx', name: 'ui_click' }, { t: 'teleport', map: '', x: 0, y: 0 }] }], { name: 'Verschlossene Tür' })
      : kind === 'shop' ? newEvent(cx, cy, { k: 'person', who: null }, pg('talk', [{ t: 'say', text: 'Take a look.' }, { t: 'shop', title: 'For sale', items: [{ kind: 'item', name: '', price: 10 }] }]))
      : kind === 'chest' ? (() => { const fid = 'chest_' + E.M.id + '_' + uid(); return newEvent(cx, cy, { k: 'sprite', name: null }, [{ cond: {}, trig: 'talk', cmds: [{ t: 'text', text: 'You open the chest.' }, { t: 'coins', act: 'add', n: 20 }, { t: 'flag', name: fid, val: true }] }, { cond: { flag: fid }, trig: 'talk', cmds: [{ t: 'text', text: 'The chest is empty.' }] }], { name: 'Truhe' }); })()
      : newEvent(cx, cy, { k: 'none' }, pg('touch'));
    E.M.events.push(e); E.sel = { objs: new Set(), ev: e.id, mark: null }; ev.page = 0; E.touch(); E.end(); E.ui.refreshInspector(); E.invalidate();
    if (kind === 'person' || kind === 'shop') ev.pickPerson(e); else if (kind === 'obj' || kind === 'chest') ev.pickSprite(e);
    else if (kind === 'door') E.toast('Trage unten den Schlüssel-Gegenstand ein (Bedingung und Befehl) und wähle das Teleport-Ziel.', false, 6000);
    else if (kind === 'tele') E.toast('Wähle im Inspektor das Teleport-Ziel („Ziel wählen …“).', false, 5000);
  }
  /** Figur aus dem Fundus: erbt die Seiten von „npc_<id>“ (gemeinsame Events) und hat das Aussehen der Figur; eigene Seiten kommen dazu */
  function makeNpc(who, cx, cy) {
    E.begin();
    const has = (E.commonEvents || []).some(c => c.id === 'npc_' + who);
    const e = newEvent(cx, cy, { k: 'person', who }, has ? [] : [{ cond: {}, trig: 'talk', cmds: [{ t: 'npcTalk', who }] }], has ? { use: 'npc_' + who, name: '' } : {});
    E.M.events.push(e); E.sel = { objs: new Set(), ev: e.id, mark: null }; ev.page = 0; E.touch(); E.end(); E.ui.refreshInspector(); E.invalidate();
    E.toast(ev.personName(who) + ' steht jetzt hier mit allem, was die Kampagne für ' + ev.personName(who) + ' vorsieht.', false, 4000);
  }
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
  /** Galerie der Figuren; done(id) */
  ev.pickPersonFor = done => {
    const items = E.people.map(p => ({ key: p.id, name: p.name, cat: 'Figuren', vn: 0, p }));
    E.gallery({
      title: 'Figur wählen', hint: 'Doppelklick wählt sofort.', okLabel: 'Wählen', items,
      thumb: it => { const im = el('img', { src: '../assets/sprites/' + it.p.id + '.png', style: 'image-rendering:pixelated;max-height:80px;max-width:96px' }); return el('div', { style: 'display:flex;align-items:center;justify-content:center;width:100%;height:100%' }, im); },
      ok: keys => done(keys[0]),
    });
  };
  ev.pickPerson = e => ev.pickPersonFor(id => { E.edit(() => { e.look = { k: 'person', who: id }; e.who = id; }); E.ui.refreshInspector(); E.invalidate(); });
  ev.pickSprite = e => {
    const Cat = E.catalog(), items = Cat.objs.map(f => ({ key: f.key, name: f.name, cat: f.cat, vn: f.idxs.length, fam: f }));
    E.gallery({ title: 'Objekt wählen', hint: 'Das Objekt steht auf dem Feld des Events (nicht fest). Es kommt automatisch ins Tileset der Karte.', items, okLabel: 'Wählen',
      thumb: it => el('div', { style: 'display:flex;align-items:center;justify-content:center;width:100%;height:100%' }, E.thumbCanvas(it.fam.rep, 96, 74, 3)),
      ok: keys => { const f = Cat.byKey.get(keys[0]); if (f) { E.edit(() => { e.look = { k: 'sprite', name: E.D.names[f.rep] }; e.who = null; }); E.ui.refreshInspector(); E.invalidate(); } } });
  };

  // ───────── Inspektor ─────────
  const field = (label, ...kids) => el('div', { class: 'row' }, el('label', {}, label), ...kids);
  const txt = (val, on, ph, w) => { const i = el('input', { type: 'text', value: val || '', placeholder: ph || '', style: w ? 'flex:none;width:' + w : '' }); i.addEventListener('input', () => { on(i.value); E.typing(); }); return i; };
  const seg = (opts, val, on) => el('div', { class: 'tabs' }, opts.map(([k, l]) => el('button', { class: val === k ? 'on' : '', onclick: () => { on(k); } }, l)));
  const redo = fn => () => { E.edit(fn); E.ui.refreshInspector(); E.invalidate(); };

  /** Inhalt des Inspektors für das gewählte Event */
  ev.panel = e => {
    const root = el('div', { style: 'display:flex;flex-direction:column;gap:10px' });
    const lk = lookOf(e);
    root.append(el('h4', {}, 'Event ' + e.id, el('button', { class: 'btn small', title: 'Event kopieren (gleiche Seiten und Befehle)', onclick: () => { E.edit(() => { const c = E.clone(e); c.id = uid(); c.x = Math.min(E.M.w - 1, e.x + 1); E.M.events.push(c); E.sel.ev = c.id; }); E.ui.refreshInspector(); E.invalidate(); } }, 'Kopie'), el('button', { class: 'btn small danger', title: 'Event löschen (Entf)', onclick: () => ev.remove(e.id) }, 'Löschen')));
    root.append(el('div', { class: 'card' },
      field('Name', txt(e.name, v => { e.name = v; }, evTitle(e))),
      el('div', { class: 'row' }, el('label', {}, 'Feld'), el('span', {}, e.x + ' / ' + e.y), el('span', { class: 'muted' }, '(per Ziehen verschiebbar)')),
      el('h5', { style: 'margin:4px 0 0' }, 'Aussehen'),
      E.cmds.lookEditor(lk, l => { E.edit(() => { e.look = l; e.who = l.k === 'person' ? l.who : null; if (l.k !== 'person') e.route = null; }); E.ui.refreshInspector(); E.invalidate(); }, ev.pickPersonFor),
      el('label', { class: 'tog', title: 'Eine Vorlage erscheint nicht von selbst – nur als Kopie, die ein Befehl „Objekt oder Event erzeugen“ ins Spiel setzt.' }, el('input', { type: 'checkbox', checked: !!e.template, onchange: ev2 => { E.edit(() => { e.template = ev2.target.checked; }); E.ui.refreshInspector(); E.invalidate(); } }), el('span', {}, 'Nur Vorlage (erscheint nicht von selbst, nur als Kopie)'))));

    // Route
    if (lk.k === 'person') {
      const r = e.route, rc = el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Route (Laufweg)'));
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
      root.append(rc);
    }

    // Erbe aus dem Fundus
    if (e.use) {
      const base = (E.commonEvents || []).find(c => c.id === e.use), bn = base ? (base.pages || []).length : 0;
      root.append(el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Aus dem Fundus: ' + e.use),
        el('div', { class: 'muted' }, base ? 'Erbt ' + bn + ' Seite' + (bn === 1 ? '' : 'n') + ' des gemeinsamen Events (zuerst geprüft). Deine eigenen Seiten unten kommen danach – bei gleichem Auslöser gewinnt die letzte passende Seite, du kannst also Ausnahmen setzen (z. B. „auf dieser Karte, ab 20:00: sage X“).' : 'Das gemeinsame Event gibt es (noch) nicht – dann gilt nur, was hier steht.'),
        el('div', { class: 'row' }, el('button', { class: 'btn small', onclick: async () => { const id = e.use; await E.open('_common'); const c = E.M.events.find(x => x.id === id); if (c) { E.sel = { objs: new Set(), ev: c.id, mark: null }; ev.page = 0; E.ui.refreshInspector(); E.invalidate(); } } }, 'Vorlage im Fundus öffnen …'),
          el('button', { class: 'btn small danger', title: 'Löst die Verbindung zum Fundus: die geerbten Seiten werden als eigene Seiten kopiert', onclick: redo(() => { if (base) e.pages = E.clone(base.pages).concat(e.pages || []); delete e.use; }) }, 'Ablösen (Seiten kopieren)'))));
      if (lk.k === 'person') root.append(el('label', { class: 'tog', title: 'Die Kampagne stellt diese Figur sonst zu ihren üblichen Zeiten an ihren üblichen Plätzen auf die Karte. Mit diesem Haken verschwindet dieses Original, solange das Event hier sichtbar ist.' }, el('input', { type: 'checkbox', checked: !!e.hideNatural, onchange: ev2 => { E.edit(() => { e.hideNatural = ev2.target.checked; }); } }), el('span', {}, 'Die Original-Figur der Kampagne ausblenden, solange dieses Event sichtbar ist')));
    }
    if (!e.pages.length) {
      root.append(el('h5', { style: 'margin:0' }, 'Eigene Seiten'), el('div', { class: 'muted' }, 'Noch keine – es gilt allein, was vom Fundus geerbt wird.'),
        el('button', { class: 'btn small primary', onclick: redo(() => { e.pages.push({ cond: {}, trig: 'talk', cmds: [] }); ev.page = 0; }) }, '+ Eigene Seite (Ausnahme)'));
      return root;
    }
    // Seiten
    const pg = Math.min(ev.page, e.pages.length - 1), pageObj = e.pages[pg];
    const trigOf = p => p.trig || e.trigger || 'talk';
    const tabs = el('div', { class: 'tabs' }, e.pages.map((p, i) => el('button', { class: i === pg ? 'on' : '', title: TRIG.find(t => t[0] === trigOf(p))[1], onclick: () => { ev.page = i; E.ui.refreshInspector(); } }, 'Seite ' + (i + 1) + ' · ' + TRIG_LETTER[trigOf(p)])),
      el('button', { title: 'Neue Seite', onclick: redo(() => { e.pages.push({ cond: {}, trig: trigOf(pageObj), cmds: [] }); ev.page = e.pages.length - 1; }) }, '+'));
    root.append(el('h5', { style: 'margin:0' }, 'Seiten'), el('div', { class: 'muted' }, 'A = Ansprechen · B = Berühren · S = Beim Betreten · E = Erzeugt · L = Gelöscht · C = Aufgerufen · O = Erreicht Ort · R = Sobald erfüllt · P = Parallel. Für jeden Auslöser gilt die letzte Seite, deren Bedingungen stimmen – so kann eine Figur beim Berühren etwas anderes tun als beim Ansprechen.'), tabs);
    const cd = pageObj.cond || (pageObj.cond = {});
    root.append(el('div', { class: 'card' }, el('h5', { style: 'margin:0' }, 'Seite ' + (pg + 1) + ': Auslöser und Bedingungen'),
      el('div', { class: 'row' }, el('label', {}, 'Auslöser'), seg(TRIG, trigOf(pageObj), k => { E.edit(() => { pageObj.trig = k; }); E.ui.refreshInspector(); E.invalidate(); })),
      el('div', { class: 'muted' }, TRIG_HELP[trigOf(pageObj)]),
      trigOf(pageObj) === 'arrive' ? el('div', { class: 'card2' }, E.cmds.field('Beobachtet', E.cmds.sel(pageObj, 'watch', [['this', 'dieses Event'], ['player', 'den Spieler']].concat(E.M.events.filter(x => x.id !== e.id).map(x => [x.id, evTitle(x) + ' (' + x.id + ')'])), 'this')), E.cmds.cellRow({ get x() { return pageObj.at ? pageObj.at[0] : 0; }, set x(v) { pageObj.at = [v === undefined ? 0 : v, pageObj.at ? pageObj.at[1] : 0]; }, get y() { return pageObj.at ? pageObj.at[1] : 0; }, set y(v) { pageObj.at = [pageObj.at ? pageObj.at[0] : 0, v === undefined ? 0 : v]; } }, 'Ort')) : null,
      trigOf(pageObj) === 'parallel' ? E.cmds.field('Alle', E.cmds.num(pageObj, 'every', 0.1, 600, 0.5, '72px'), el('span', { class: 'muted' }, 'Sekunden (leer = 1)')) : null,
      E.cmds.condBox(cd, { time: true, flags: true }),
      el('label', { class: 'tog' }, el('input', { type: 'checkbox', checked: !!pageObj.once, onchange: ev2 => { E.edit(() => { pageObj.once = ev2.target.checked; }); } }), el('span', {}, 'Nur einmal ausführen (danach gilt diese Seite nicht mehr)')),
      el('div', { class: 'muted' }, 'Leer = immer. Beispiel: Seite 1 ohne Bedingung, Seite 2 ab 20:00 (Abendtext).'),
      el('div', { class: 'row' }, el('button', { class: 'btn small primary', title: 'Startet das Spiel auf dieser Karte und führt diese Seite sofort aus (echte Duelle, Ton, Szenen)', onclick: () => E.playtest({ x: Math.max(0, Math.min(E.M.w - 1, e.x)), y: Math.max(0, Math.min(E.M.h - 1, e.y + 1)), run: { ev: e.id, page: pg } }) }, '▶ Diese Seite im Spiel testen'),
        e.pages.length > 1 || e.use ? el('button', { class: 'btn small danger', onclick: redo(() => { e.pages.splice(pg, 1); ev.page = Math.max(0, pg - 1); }) }, 'Diese Seite löschen') : null)));
    root.append(el('h5', { style: 'margin:0' }, 'Ablauf von Seite ' + (pg + 1)), E.cmds.list(pageObj.cmds, { ev: e }, 0));
    return root;
  };
  ev.listPanel = () => {
    const l = E.M.events, root = el('div', { class: 'card list' }, el('h5', { style: 'margin:0' }, 'Events dieser Karte (' + l.length + ')'));
    if (!l.length) root.append(el('div', { class: 'muted' }, 'Noch keine. Wähle das Events-Werkzeug (N) und klicke auf ein Feld: Person, Fundstück, Teleporter, Objekt oder Auslöser.'));
    for (const e of l) root.append(el('div', { class: 'li', onclick: () => { E.sel = { objs: new Set(), ev: e.id, mark: null }; ev.page = 0; E.ui.refreshInspector(); E.invalidate(); } }, el('span', {}, evTitle(e) + (e.template ? ' (Vorlage)' : '')), el('span', { class: 'muted' }, e.x + '/' + e.y)));
    return root;
  };
})();
