// Karten-Ereignisse aus dem Karten-Editor (public/academy/mapedit/): Figuren mit Dialog und Laufweg, unsichtbare Auslöser.
// Die Daten stehen im Kartendatensatz (world.maps[id].events, geschrieben vom Editor nach assets/map/maps/_bundle.json); das Format steht oben in
// public/academy/mapedit/events.js. Hier: Seitenwahl (letzte passende Seite gewinnt), Übersetzung der Befehle in Szenen (STORY.scenes['mev_…']),
// Figuren-Liste für CMAP.setPeople (mapPeople() in _tail.html) und Auslöser. Reiner Spiel-Teil, nichts davon läuft im Editor.
(function () {
  'use strict';
  const EV = window.ppMapEvents = { byNpc: new Map(), list: [] };
  const HM = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const npcId = (map, ev) => 'mev:' + map + ':' + ev.id;

  /** gilt die Seite jetzt? (Uhrzeit von/bis – über Mitternacht erlaubt –, Merker da / fehlt) */
  EV.pageOk = (cond, s) => {
    cond = cond || {};
    const f = HM(cond.from), t = HM(cond.to), now = ((s && s.minutes) || 0) % 1440;
    if (f != null && t != null) { if (f <= t ? !(now >= f && now < t) : !(now >= f || now < t)) return false; }
    else if (f != null && now < f) return false;
    else if (t != null && now >= t) return false;
    const fl = (s && s.flags) || {};
    if (cond.flag && !fl[cond.flag]) return false;
    if (cond.notFlag && fl[cond.notFlag]) return false;
    return true;
  };
  EV.pick = (ev, s) => { for (let i = (ev.pages || []).length - 1; i >= 0; i--) if (EV.pageOk(ev.pages[i].cond, s)) return i; return -1; };

  const sceneId = (map, ev, i) => 'mev_' + map + '_' + ev.id + '_' + i;
  /** Befehle → Szenenschritte (_head.html runSteps) */
  function steps(cmds, ev) {
    const out = [];
    for (const c of cmds || []) {
      if (!c) continue;
      if (c.t === 'say') { const who = c.who || ev.who; out.push(who ? { say: who, text: c.text || '' } : { text: c.text || '' }); }
      else if (c.t === 'text') out.push({ text: c.text || '' });
      else if (c.t === 'flag') { if (c.name) out.push(c.val === false ? { unflag: c.name } : { flag: c.name }); }
      else if (c.t === 'goto') { if (c.map) out.push({ mapTo: [c.map, c.x | 0, c.y | 0] }); }
      else if (c.t === 'choice') out.push({ choice: (c.opts || []).map(o => ({ text: o.text || '…', steps: steps(o.cmds, ev) })) });
    }
    return out;
  }

  /** nimmt die Ereignisse aller Karten der Weltdaten auf und legt ihre Szenen an */
  EV.install = (world) => {
    EV.byNpc.clear(); EV.list = [];
    for (const [map, m] of Object.entries((world && world.maps) || {})) {
      for (const ev of m.events || []) {
        if (!ev || !Array.isArray(ev.pages)) continue;
        const rec = { map, ev, id: npcId(map, ev) };
        EV.byNpc.set(rec.id, rec); EV.list.push(rec);
        ev.pages.forEach((pg, i) => { if (typeof STORY !== 'undefined' && STORY.scenes) STORY.scenes[sceneId(map, ev, i)] = { id: sceneId(map, ev, i), free: true, steps: steps(pg.cmds, ev) }; });
      }
    }
  };

  /** sichtbare Figuren (mit Platz und Laufweg) für mapPeople(): [{ id, name, sprite, near, walk, who, … }] */
  EV.people = (s, spriteOf, readyOf) => {
    const out = [];
    for (const r of EV.list) {
      const ev = r.ev; if (!ev.who) continue;
      if (EV.pick(ev, s) < 0) continue;
      let walk = null;
      if (ev.route && ev.route.pts && ev.route.pts.length) walk = { to: ev.route.pts.map(p => [p[0], p[1]]), mode: ev.route.mode || 'loop', speed: Math.round(30 * (ev.route.speed || 1)), pause: [Math.max(0, ev.route.pause != null ? ev.route.pause : 1), Math.max(0, ev.route.pause != null ? ev.route.pause : 1) + 1.5] };
      out.push({ id: r.id, name: ev.name || ev.who, sprite: spriteOf(ev.who), place: null, who: ev.who, walk, near: [r.map, ev.x, ev.y, 'fest'], room: null, indoors: false, alert: false, ready: readyOf ? !!readyOf(ev.who) : true });
    }
    return out;
  };
  /** Gespräch mit einer Event-Figur: { sprite, scene } oder null (Seite ohne Befehle) */
  EV.talk = (id, s) => {
    const r = EV.byNpc.get(id); if (!r) return null;
    const i = EV.pick(r.ev, s); if (i < 0 || !(r.ev.pages[i].cmds || []).length) return null;
    return { sprite: r.ev.who || null, scene: sceneId(r.map, r.ev, i), id };
  };
  /** unsichtbare Ereignisse als anklickbare Stellen (window.ppSpotProviders): [{ id, label, map, tx, ty, act }] */
  EV.spots = (s, act) => {
    const out = [];
    for (const r of EV.list) {
      const ev = r.ev; if (ev.who || ev.trigger === 'auto') continue;
      const t = EV.talk(r.id, s); if (!t) continue;
      out.push({ id: r.id, label: ev.name || 'Look closer', map: r.map, tx: ev.x, ty: ev.y, act: () => act(Object.assign({}, t, { sprite: null })) });
    }
    return out;
  };
  /** Ereignisse mit Auslöser „Beim Betreten“ auf dieser Karte: das erste, dessen Seite noch nicht lief → { scene, flag, sprite, id } */
  EV.auto = (mapId, s) => {
    for (const r of EV.list) {
      if (r.map !== mapId || r.ev.trigger !== 'auto') continue;
      const t = EV.talk(r.id, s); if (!t) continue;
      const flag = 'mev_seen_' + t.scene; if (s.flags && s.flags[flag]) continue;
      return Object.assign({ flag }, t);
    }
    return null;
  };
})();
