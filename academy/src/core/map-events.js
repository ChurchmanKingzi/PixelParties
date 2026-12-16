// Karten-Ereignisse aus dem Karten-Editor (public/academy/mapedit/): Figuren, Gegenstände am Boden, unsichtbare Auslöser, Teleporter.
// Die Daten stehen im Kartendatensatz (world.maps[id].events, vom Editor nach assets/map/maps/_bundle.json geschrieben); das Format steht oben in
// public/academy/mapedit/events.js. Hier: Seitenwahl je Auslöser (talk = Ansprechen, touch = Berühren, auto = beim Betreten), Übersetzung der Befehle
// in Szenenschritte (STORY.scenes['mev_…'], Läufer in _head.html), Figuren-Liste für CMAP.setPeople, Stellen (Spots), Berührung (Abfrage im Takt),
// Objekte am Boden (Aussehen „Gegenstand/Objekt“) und alles, was Befehle zur Laufzeit am Ereignis ändern (Zustand S.mev). Reiner Spiel-Teil.
// Zugriff auf das Spiel über die gemeinsamen Namen aus _tail.html (S, CMAP, CUT, io, view, busy, mutate, talkTo, refreshMapPeople …).
(function () {
  'use strict';
  const EV = window.ppMapEvents = { byNpc: new Map(), list: [], base: [] };
  const T = 16;
  const COMMON = '_common';
  EV.fxTemp = new Set();   // gemeinsame Ereignisse (bundle.common): keine Karte, nur Vorlagen/Aufrufziele; Ereignisse einer Karte erben per ev.use
  const HM = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const npcId = (map, id) => 'mev:' + map + ':' + id;
  const stKey = (map, id) => map + ':' + id;

  // ───────── Zustand (S.mev): was Befehle am Ereignis geändert haben ─────────
  //   S.mev.ev[<karte>:<id>] = { gone: true | { day }, off: true, pos: [x, y], look: {…}, route: false }
  //   S.mev.clones = [{ id, map, src, x, y }]     (Kopien aus Vorlagen, Befehl „Ereignis erzeugen“)
  //   S.mev.objs   = [{ map, name, x, y }]        (Befehl „Objekt erzeugen“)
  const ST = (s) => (s && s.mev && s.mev.ev) || {};
  EV.st = (s, map, id) => ST(s)[stKey(map, id)] || {};
  const patch = (map, id, p) => mutate(s => { s.mev = s.mev || {}; s.mev.ev = s.mev.ev || {}; const k = stKey(map, id); s.mev.ev[k] = Object.assign(s.mev.ev[k] || {}, p); });
  EV.patch = patch;
  const goneNow = (st, s) => !!st.gone && (st.gone === true || st.gone.day === s.day);

  // ───────── Bedingungen ─────────
  const cmp = (a, op, b) => op === '!=' ? a !== b : op === '>' ? a > b : op === '>=' ? a >= b : op === '<' ? a < b : op === '<=' ? a <= b : a === b;
  /** eine Einzelbedingung { k, … } gegen den Spielstand */
  EV.test1 = (c, s) => {
    if (!c) return true; const fl = s.flags || {}, v = s.vars || {};
    switch (c.k) {
      case 'flag': return c.not ? !fl[c.name] : !!fl[c.name];
      case 'var': return cmp(Number(v[c.name]) || 0, c.op || '=', Number(c.val) || 0);
      case 'item': return cmp((s.items && s.items[c.name]) || 0, c.op || '>=', c.val == null ? 1 : Number(c.val));
      case 'card': return cmp((s.collection && s.collection[c.name]) || 0, c.op || '>=', c.val == null ? 1 : Number(c.val));
      case 'coins': return cmp(s.coins || 0, c.op || '>=', Number(c.val) || 0);
      case 'day': return cmp(s.day || 1, c.op || '>=', Number(c.val) || 1);
      case 'time': { const f = HM(c.from), t = HM(c.to), now = ((s.minutes) || 0) % 1440; if (f == null && t == null) return true; if (f != null && t != null) return f <= t ? now >= f && now < t : now >= f || now < t; return f != null ? now >= f : now < t; }
      case 'aff': { let a = 0; try { a = affection(c.who); } catch (e) {} return cmp(a, c.op || '>=', Number(c.val) || 0); }
      case 'duel': return (s.duels && s.duels[c.name]) === (c.res || 'won');
      case 'cloth': { let on = false; try { on = PPClothes.outfit().indexOf(c.name) >= 0; } catch (e) {} return c.not ? !on : on; }
      case 'event': { const x = ST(s)[c.name]; const g = !!(x && goneNow(x, s)); return c.res === 'gone' ? g : !g; }
      // aktuelle Karte (wo der Spieler steht): Kennung oder Teil des Namens; Ort der Geschichte; Wochentag (Tag 1 = Montag); Gesprächsstufe; gespielte Szene; wo eine Figur laut Geschichte steht
      case 'map': { const on = !!(CMAP && CMAP.A && CMAP.A.id === c.id); return c.not ? !on : on; }
      case 'mapname': { const nm = String((CMAP && CMAP.A && CMAP.A.name) || '').toLowerCase(), on = !!c.text && nm.indexOf(String(c.text).toLowerCase()) >= 0; return c.not ? !on : on; }
      case 'loc': { const on = s.location === c.id; return c.not ? !on : on; }
      case 'weekday': { const d = ((s.day || 1) - 1) % 7; return (c.days || []).indexOf(d) >= 0; }
      case 'epoch': { let e = ''; try { e = STORY.epoch ? STORY.epoch(s) : ''; } catch (er) {} const on = (c.is || []).indexOf(e) >= 0; return c.not ? !on : on; }
      case 'scene': { const on = !!(s.scenesDone && s.scenesDone[c.id]); return c.not ? !on : on; }
      case 'npcAt': { let p = null; try { p = STORY.talkHelp && STORY.talkHelp.place ? STORY.talkHelp.place(c.who, s) : null; } catch (er) {} const on = !!c.loc && p === c.loc; return c.not ? !on : on; }
    }
    return true;
  };
  /** Seitenbedingung: { from, to, flag, notFlag, all: [Einzelbedingung] } (Uhrzeit von/bis über Mitternacht erlaubt) */
  EV.pageOk = (cond, s) => {
    cond = cond || {}; s = s || {};
    if (!EV.test1({ k: 'time', from: cond.from, to: cond.to }, s)) return false;
    const fl = s.flags || {};
    if (cond.flag && !fl[cond.flag]) return false;
    if (cond.notFlag && fl[cond.notFlag]) return false;
    for (const c of cond.all || []) if (!EV.test1(c, s)) return false;
    return true;
  };
  EV.trigOf = (ev, pg) => (pg && pg.trig) || ev.trigger || 'talk';
  const onceFlag = (ev, i) => 'mevdone_' + ev.__map + '_' + ev.id + '_' + i;
  /** letzte Seite, deren Bedingungen gelten – für einen Auslöser (kind) oder (ohne kind) für irgendeinen */
  EV.pick = (ev, s, kind) => {
    for (let i = (ev.pages || []).length - 1; i >= 0; i--) {
      const pg = ev.pages[i];
      if (kind && EV.trigOf(ev, pg) !== kind) continue;
      if (!EV.pageOk(pg.cond, s)) continue;
      if (pg.once && s.flags && s.flags[onceFlag(ev, i)]) continue;
      return i;
    }
    return -1;
  };

  // ───────── Aussehen ─────────
  /** { k: 'person', who } | { k: 'sprite', name } | { k: 'drop', art } | { k: 'none' } */
  EV.look = (ev, s) => {
    const x = s && ST(s)[stKey(ev.__map, ev.id)]; if (x && x.look) return x.look;
    if (ev.look && ev.look.k) return ev.look;
    return ev.who ? { k: 'person', who: ev.who } : { k: 'none' };
  };
  EV.pos = (ev, s) => { const x = s && ST(s)[stKey(ev.__map, ev.id)]; return x && x.pos ? x.pos : [ev.x, ev.y]; };
  EV.visible = (r, s) => {
    const ev = r.ev, x = ST(s)[stKey(r.map, ev.id)] || {};
    if (ev.template && !ev.__clone) return false;
    if (goneNow(x, s) || x.off) return false;
    return (ev.pages || []).some(pg => EV.pageOk(pg.cond, s));
  };

  // ───────── Befehle → Szenenschritte ─────────
  const DIALOG = new Set(['say', 'text', 'think', 'choice', 'duel', 'portrait', 'sidechar', 'screen', 'camera', 'playerMove', 'playerFace', 'evMove', 'scene', 'shop', 'npcTalk']);
  let uniq = 0;
  const lab = (p) => 'mev_' + p + (++uniq);
  const fxs = (fn) => ({ fx: async () => { try { await fn(); } catch (e) { console.warn('[Karten-Ereignis]', e); } } });
  const side = (n) => Math.max(1, Math.round(Number(n) || 1));
  /** Befehle → Schritte. ctx = { ev, map, n } */
  function steps(cmds, ctx) {
    const out = [], ev = ctx.ev;
    for (const c of cmds || []) {
      if (!c) continue;
      switch (c.t) {
        case 'say': { const who = c.who || ev.who || (ev.look && ev.look.k === 'person' && ev.look.who); const st = who ? { say: who, text: c.text || '' } : { text: c.text || '' }; if (c.speed) st.speed = c.speed; out.push(st); break; }
        case 'text': out.push({ text: c.text || '' }); break;
        case 'think': out.push({ think: c.text || '…' }); break;
        case 'choice': out.push({ choice: (c.opts || []).map(o => ({ text: o.text || '…', steps: steps(o.cmds, ctx) })) }); break;
        case 'if': {
          const cond = c.cond || {}, el = lab('else'), en = lab('end'), hasElse = (c.else || []).length > 0;
          out.push({ jump: el, when: (s) => !EV.pageOk(cond, s) });
          out.push(...steps(c.then, ctx));
          if (hasElse) out.push({ jump: en });
          out.push({ label: el });
          if (hasElse) { out.push(...steps(c.else, ctx)); out.push({ label: en }); }
          break;
        }
        case 'flag': if (c.name) out.push(c.val === false ? { unflag: c.name } : { flag: c.name }); break;
        case 'var': if (c.name) out.push({ run: (s) => { const v = (s.vars = s.vars || {}), n = Number(c.val) || 0, o = Number(v[c.name]) || 0; v[c.name] = c.op === 'add' ? o + n : c.op === 'sub' ? o - n : n; } }); break;
        case 'time':
          if (c.mode === 'set') { const t = HM(c.at); if (t != null) out.push(fxs(async () => { const d = ((t - (S.minutes % 1440)) + 1440) % 1440; if (d) addTime(d, 'explicit'); })); }
          else { const m = Math.max(1, Math.round(Number(c.min) || 0)); out.push({ time: m }); }
          break;
        case 'aff': if (c.who) out.push({ add: { ['aff_' + c.who]: (c.act === 'sub' ? -1 : 1) * Math.abs(Number(c.n) || 1) } }); break;
        case 'item': if (c.name) out.push({ item: c.name, n: (c.act === 'remove' ? -1 : 1) * side(c.n) }); break;
        case 'coins': { const n = Math.abs(Number(c.n) || 0); if (n) out.push({ coins: c.act === 'sub' ? -n : n }); break; }
        case 'card': if (c.name) out.push({ card: c.name, n: (c.act === 'remove' ? -1 : 1) * side(c.n), rarity: c.rarity || 'common' }); break;
        case 'clothes': if (c.id || c.slot) out.push(fxs(async () => {
          const C = window.PPClothes; if (!C) return;
          if (c.act === 'give') C.give(c.id); else if (c.act === 'giveWear') { C.give(c.id); C.wear(c.id); } else if (c.act === 'wear') { if (!C.has(c.id)) C.give(c.id); C.wear(c.id); } else if (c.act === 'off') C.off(c.slot || (C.CAT[c.id] || {}).slot);
          try { refresh(); } catch (e) {} })); break;
        case 'duel': { const id = 'mev_duel_' + ctx.map + '_' + ev.id + '_' + (++ctx.n); if (c.opp) out.push({ duel: id, opponent: c.opp, mustWin: !!c.mustWin, onWin: steps(c.win, ctx), onLose: steps(c.lose, ctx) }); break; }
        // Teleport des Spielers: bricht das laufende Gespräch sofort ab (SIG_STOP) und hat Vorrang vor allem, was noch folgte
        case 'teleport': case 'goto': if (c.map) out.push({ tpNow: [c.map, c.x | 0, c.y | 0], fx: c.fx || undefined }); break;     // goto: älteres Format
        case 'call': out.push({ sceneFn: () => EV.callScene(c, ctx) }); break;
        // die Figur sagt das, was die Kampagne gerade für sie vorsieht (Gesprächsstufe, Ort, Tageszeit, Fragen, Duell, Geschenke …)
        case 'npcTalk': { const who = c.who || ev.who || (ev.look && ev.look.k === 'person' && ev.look.who); if (who) out.push({ sceneFn: () => (window.ppNpcScene ? window.ppNpcScene(who) : null) }); break; }
        case 'screen': out.push(fxs(() => H.screen(c))); break;
        case 'camera': out.push(fxs(() => H.camera(c, ctx))); break;
        case 'lock': out.push(fxs(async () => { if (!CMAP || !CMAP.lock) return; const on = c.on !== false; CMAP.lock(on); EV.keepLock = on && !!c.keep; if (!on) EV.keepLock = false; })); break;
        case 'portrait': out.push(fxs(async () => H.portrait(c))); break;
        case 'sidechar': out.push(fxs(async () => H.sidechar(c))); break;
        case 'evctl':
          out.push(fxs(() => H.evctl(c, ctx)));
          if (c.act === 'remove' || c.act === 'show') out.push({ sceneFn: () => EV.triggerScene(ctx, c.id, c.act === 'remove' ? 'remove' : 'spawn') });   // Auslöser „Ereignis wird gelöscht / erzeugt“
          break;
        case 'evMove': out.push(fxs(() => H.evMove(c, ctx))); break;
        case 'spawn': out.push(fxs(async () => H.spawn(c, ctx))); if (c.what === 'event') out.push({ sceneFn: () => EV.lastClone ? EV.triggerSceneRec(EV.lastClone, 'spawn') : null }); break;
        case 'playerMove': out.push(fxs(() => H.playerMove(c, ctx))); break;
        case 'playerFace': out.push(fxs(async () => { if (CUT.on) CUT.face('rowan', c.dir || 'S'); })); break;
        case 'sound': if (c.name) { if (c.kind === 'music') out.push({ music: c.name }); else if ((c.vol != null && c.vol !== '' && Number(c.vol) !== 100) || (c.rate != null && c.rate !== '' && Number(c.rate) !== 1)) out.push(fxs(async () => window.ppSfxEx(c.name, (c.vol == null || c.vol === '' ? 100 : Number(c.vol)) / 100 * 0.45, Number(c.rate) || 1))); else out.push({ sfx: c.name }); } break;
        case 'wait': out.push({ wait: Math.max(50, Math.min(20000, Number(c.ms) || 500)) }); break;
        case 'fade':
          if (c.kind && c.kind !== 'fade' && window.ppFx) out.push(fxs(() => c.dir === 'in' ? window.ppFx.uncover(c.kind, Number(c.ms) || 600) : window.ppFx.cover(c.kind, Number(c.ms) || 600)));
          else out.push({ fx: c.dir === 'in' ? 'fadein' : 'fadeout', ms: Number(c.ms) || 400 });
          break;
        // Bildschirmeffekte (ppfx.js): Tönung, Vignette, Scanlines, Balken (dauerhaft bis „aus“ bzw. bis zum Ende des Ablaufs), Wackeln, Blitz
        case 'screenFx': out.push(fxs(async () => {
          const F = window.ppFx, k = c.fx; if (!F) return;
          if (k === 'shake') { const p = F.shake(Number(c.ms) || 500, Number(c.strength) || 4); if (c.wait !== false) await p; }
          else if (k === 'flash') await F.flash(c.color || '#f1e5fa', Number(c.ms) || 400);
          else if (k === 'clear') { F.reset(); EV.fxTemp.clear(); }
          else { const on = c.on !== false; F.set(k, on, { preset: c.preset }); if (on && !c.keep) EV.fxTemp.add(k); else EV.fxTemp.delete(k); }
        })); break;
        case 'weather': out.push(fxs(async () => {
          const Wx = typeof STORY !== 'undefined' && STORY.weather; if (!Wx) return;
          if (c.kind === 'release') mutate(s => { try { Wx.unforce(s); } catch (e) {} });
          else { const m = Math.max(10, Math.min(1440, Number(c.min) || 120)); mutate(s => { try { Wx.force(s, c.kind || 'rain', s.minutes, s.minutes + m); } catch (e) {} }); }
        })); break;
        // Musik: spielen / Ortsmusik zurück / stumm / Lautstärke / Tempo / Effekt (echo, reverb, mono, muffled, telephone, none); ohne „bleibt bestehen“ endet es mit dem Ablauf
        case 'music': {
          const ms = Math.max(0, Number(c.ms) || 0), keep = !!c.keep, tmp = () => { if (!keep) EV.musicTemp = true; };
          if (c.act === 'play' && c.track) out.push({ music: c.track });
          else if (c.act === 'location') out.push({ music: '@location' });
          else if (c.act === 'stop') out.push(fxs(async () => { tmp(); window.ppMusicFx({ volume: 0, ms: ms || 800 }); }));
          else if (c.act === 'volume') out.push(fxs(async () => { tmp(); window.ppMusicFx({ volume: Math.max(0, Math.min(1, (Number(c.vol == null ? 100 : c.vol)) / 100)), ms: ms || 500 }); }));
          else if (c.act === 'speed') out.push(fxs(async () => { tmp(); window.ppMusicFx({ rate: Math.max(0.25, Math.min(3, Number(c.rate) || 1)), ms: ms || 500 }); }));
          else if (c.act === 'effect') out.push(fxs(async () => { tmp(); window.ppMusicFx({ effect: c.effect || 'none', ms: ms || 400 }); }));
          else if (c.act === 'reset') out.push(fxs(async () => { window.ppMusicFx({ reset: true, ms: ms || 400 }); EV.musicTemp = false; }));
          break;
        }
        case 'shop': out.push(fxs(() => H.shop(c, ctx))); break;
        case 'menu': out.push(fxs(() => H.menu(c))); break;
        case 'scene': if (c.id) out.push({ scene: c.id }); break;
        case 'end': out.push({ end: true }); break;
      }
    }
    return out;
  }
  /** läuft die Befehlsfolge ohne Gesprächsansicht? Aufgerufene Seiten (Befehl „Aufrufen“, Auslöser beim Löschen/Erzeugen) zählen mit */
  const findRec = (map, id) => EV.list.find(r => r.map === map && r.ev.id === id);
  const pagesSilent = (rec, kind, d) => !rec || (rec.ev.pages || []).every(pg => EV.trigOf(rec.ev, pg) !== kind || silentOk(pg.cmds, rec.map, rec.ev, d + 1));
  function silentOk(cmds, map, ev, d) {
    d = d || 0; if (d > 6) return true;
    return (cmds || []).every(c => {
      if (!c) return true;
      if (DIALOG.has(c.t)) return false;
      if (c.t === 'if') return silentOk(c.then, map, ev, d) && silentOk(c.else, map, ev, d);
      if (!map) return !(c.t === 'call');
      const tid = (x) => (x === 'this' || !x) ? ev && ev.id : x;
      if (c.t === 'call') return pagesSilent(findRec(c.map || map, tid(c.id)), 'call', d);
      if (c.t === 'evctl' && (c.act === 'remove' || c.act === 'show')) return pagesSilent(findRec(map, tid(c.id)), c.act === 'remove' ? 'remove' : 'spawn', d);
      if (c.t === 'spawn' && c.what === 'event') return pagesSilent(findRec(map, c.src), 'spawn', d);
      return true;
    });
  }
  EV.compile = steps; EV.silentOk = silentOk;
  /** Szene einer Seite des Ereignisses mit Auslöser kind, ohne dass es sichtbar sein muss (Aufrufen, Löschen, Erzeugen) */
  let nCalls = 0;
  EV.triggerSceneRec = (rec, kind, page) => {
    if (!rec || ++nCalls > 60) return null;
    const i = page != null && page >= 0 ? page : EV.pick(rec.ev, S, kind); if (i < 0 || !rec.ev.pages[i]) return null;
    if (page != null && page >= 0 && EV.trigOf(rec.ev, rec.ev.pages[i]) !== kind && kind !== 'call') return null;
    return sceneId(rec.map, rec.ev, i);
  };
  EV.triggerScene = (ctx, id, kind) => { const eid = id === 'this' || !id ? ctx.ev.id : id; return EV.triggerSceneRec(findRec(ctx.map, eid), kind); };
  EV.callScene = (c, ctx) => { const eid = c.id === 'this' || !c.id ? ctx.ev.id : c.id; return EV.triggerSceneRec(findRec(c.map || ctx.map, eid), 'call', c.page != null && c.page !== '' ? Number(c.page) : null); };

  const sceneId = (map, ev, i) => 'mev_' + map + '_' + ev.id + '_' + i;
  EV.sceneId = sceneId;
  function register(rec) {
    const ev = rec.ev; if (typeof STORY === 'undefined' || !STORY.scenes) return;
    ev.pages.forEach((pg, i) => {
      const id = sceneId(rec.map, ev, i), st = steps(pg.cmds, { ev, map: rec.map, n: 0 });
      if (pg.once) st.unshift({ flag: onceFlag(ev, i) });   // vorn: auch ein Teleport mitten im Ablauf zählt als ausgeführt
      STORY.scenes[id] = { id, free: true, steps: st, rec, page: i };
    });
  }

  /** nimmt die Ereignisse aller Karten der Weltdaten auf und legt ihre Szenen an */
  EV.install = (world) => {
    EV.byNpc.clear(); EV.list = []; EV.base = [];
    const all = Object.entries((world && world.maps) || {}).map(([map, m]) => [map, m.events || []]);
    const common = (world && world.common && world.common.events) || [];
    const cm = new Map(common.filter(e => e && e.id).map(e => [e.id, e]));
    all.push([COMMON, common]);
    for (const [map, evs] of all) {
      for (const ev of evs) {
        if (!ev) continue;
        // Erbe: ev.use = Kennung eines gemeinsamen Ereignisses. Wirksam sind dessen Seiten, danach die eigenen (die späteren gewinnen,
        // eigene Seiten überschreiben also die Vorlage); das Aussehen kommt von der Vorlage, wenn das Ereignis keines hat.
        if (ev.use && map !== COMMON) {
          const b = cm.get(ev.use);
          if (!ev.__own) ev.__own = ev.pages || [];
          ev.pages = ((b && b.pages) || []).concat(ev.__own); ev.__off = ((b && b.pages) || []).length;
          if (b && (!ev.look || !ev.look.k || ev.look.k === 'none') && b.look) ev.look = JSON.parse(JSON.stringify(b.look));
          if (b && !ev.name && b.name) ev.name = b.name;
        }
        if (!Array.isArray(ev.pages)) continue;
        ev.__map = map;
        const rec = { map, ev, id: npcId(map, ev.id) };
        EV.base.push(rec); EV.byNpc.set(rec.id, rec); EV.list.push(rec); register(rec);
      }
    }
    EV.world = world; EV.cloneKey = '';
  };
  /** Kopien aus Vorlagen (S.mev.clones) in die Liste aufnehmen */
  EV.clones = (s) => {
    const cl = (s && s.mev && s.mev.clones) || [], key = JSON.stringify(cl); if (key === EV.cloneKey) return; EV.cloneKey = key;
    for (const r of EV.list) if (r.ev.__clone) EV.byNpc.delete(r.id);
    EV.list = EV.base.slice();
    for (const c of cl) {
      const src = EV.base.find(r => r.map === c.map && r.ev.id === c.src); if (!src) continue;
      const ev = JSON.parse(JSON.stringify(src.ev)); ev.id = c.id; ev.x = c.x; ev.y = c.y; ev.__clone = true; ev.__map = c.map; ev.template = false;
      const rec = { map: c.map, ev, id: npcId(c.map, c.id) }; EV.list.push(rec); EV.byNpc.set(rec.id, rec); register(rec);
    }
  };

  // ───────── Figuren ─────────
  /** sichtbare Figuren (mit Platz und Laufweg) für mapPeople(): [{ id, name, sprite, near, walk, who, … }] */
  EV.people = (s, spriteOf, readyOf) => {
    EV.clones(s);
    const out = [];
    for (const r of EV.list) {
      const ev = r.ev, lk = EV.look(ev, s); if (lk.k !== 'person' || !lk.who || r.map === COMMON) continue;
      if (!EV.visible(r, s)) continue;
      try { if (cutHide.has(lk.who) || cutHideFix.has(lk.who)) continue; } catch (e) {}
      const x = EV.st(s, r.map, ev.id), pos = EV.pos(ev, s), rt = x.route === false ? null : ev.route;
      let walk = null;
      if (rt && rt.pts && rt.pts.length) walk = { to: rt.pts.map(p => [p[0], p[1]]), mode: rt.mode || 'loop', speed: Math.round(30 * (rt.speed || 1)), pause: [Math.max(0, rt.pause != null ? rt.pause : 1), Math.max(0, rt.pause != null ? rt.pause : 1) + 1.5] };
      out.push({ id: r.id, name: ev.name || lk.who, sprite: spriteOf(lk.who), place: null, who: lk.who, walk, near: [r.map, pos[0], pos[1], 'fest'], room: null, indoors: false, alert: false, ready: readyOf ? !!readyOf(lk.who) : true });
    }
    return out;
  };

  /** blendet ein sichtbares Ereignis dieser Karte mit hideNatural die Original-Figur der Kampagne aus? */
  EV.hides = (who, map, s) => EV.list.some(r => r.map === map && r.ev.hideNatural && EV.look(r.ev, s).who === who && EV.visible(r, s));
  // ───────── Gespräch, Stellen, Auslöser ─────────
  /** { sprite, scene, id, silent } für den Auslöser kind (talk/touch/auto) oder null (keine passende Seite) */
  EV.run = (id, s, kind) => {
    const r = EV.byNpc.get(id); if (!r) return null;
    const i = EV.pick(r.ev, s, kind); if (i < 0) return null;
    const sc = sceneId(r.map, r.ev, i), lk = EV.look(r.ev, s), def = typeof STORY !== 'undefined' && STORY.scenes && STORY.scenes[sc];
    return { sprite: lk.k === 'person' ? lk.who : null, scene: sc, id, page: i, silent: !!def && silentOk(r.ev.pages[i].cmds, r.map, r.ev) };
  };
  EV.talk = (id, s) => EV.run(id, s, 'talk');
  /** Ablauf starten (Ansprechen, Berühren, Betreten): Seiten ohne Text laufen ohne Gesprächsansicht */
  EV.fire = async (t) => {
    if (!t) return;
    nCalls = 0;
    try {
      if (t.silent) await playSilent(t.scene);
      else await talkTo({ id: t.id, sprite: t.sprite, free: true, scene: t.scene });
    } finally {
      if (CMAP && CMAP.locked && !EV.keepLock) CMAP.lock(false);   // eine Sperre gilt nur für den Ablauf (außer „bleibt bestehen“)
      try { if (window.ppFx) { window.ppFx.clear(); for (const k of EV.fxTemp) window.ppFx.set(k, false); EV.fxTemp.clear(); } if (EV.musicTemp) { EV.musicTemp = false; window.ppMusicFx({ reset: true, ms: 600 }); } } catch (e) {}   // vorübergehende Effekte enden mit dem Ablauf
    }
  };
  /** Eine Seite eines Ereignisses von Hand starten (Karten-Editor: „Diesen Ablauf testen“) */
  EV.fireScene = (map, evId, page) => {
    EV.clones(S); const r = findRec(map, evId); page = (page | 0) + (r && r.ev.__off | 0); if (!r || !r.ev.pages[page]) return null;
    const lk = EV.look(r.ev, S);
    return EV.fire({ sprite: lk.k === 'person' ? lk.who : null, scene: sceneId(map, r.ev, page), id: r.id, page, silent: silentOk(r.ev.pages[page].cmds, map, r.ev) });
  };
  /** Ereignisse ohne Figur als anklickbare Stellen (window.ppSpotProviders): [{ id, label, map, tx, ty, act }] */
  EV.spots = (s, act) => {
    EV.clones(s);
    const out = [];
    for (const r of EV.list) {
      const ev = r.ev, lk = EV.look(ev, s); if (lk.k === 'person' || r.map === COMMON || !EV.visible(r, s)) continue;
      const t = EV.talk(r.id, s); if (!t) continue;
      const pos = EV.pos(ev, s);
      out.push({ id: r.id, label: ev.name || (lk.k === 'drop' ? 'Something on the ground' : 'Look closer'), map: r.map, tx: pos[0], ty: pos[1], hidden: lk.k === 'drop', act: () => act(t) });
    }
    return out;
  };
  /** Ereignisse mit Auslöser „Beim Betreten“ auf dieser Karte: das erste, dessen Seite noch nicht lief → { scene, flag, sprite, id } */
  EV.auto = (mapId, s) => {
    EV.clones(s);
    for (const r of EV.list) {
      if (r.map !== mapId || !EV.visible(r, s)) continue;
      const t = EV.run(r.id, s, 'auto'); if (!t) continue;
      const flag = 'mev_seen_' + t.scene; if (s.flags && s.flags[flag]) continue;
      return Object.assign({ flag }, t);
    }
    return null;
  };
  /** Berührung (Takt ~10×/s): löst aus, wenn der Spieler ein Ereignis mit einer Seite „Berühren“ gerade erreicht hat; erneut erst nach dem Weggehen */
  const touching = new Set(); let touchMap = '';
  EV.touchTick = () => {
    if (!CMAP || !S || !CMAP.A || view !== 'map' || busy || introHold) return null;
    const ov = document.getElementById('overlay'); if (ov && !ov.hidden) return null;
    const map = CMAP.A.id; if (map !== touchMap) { touchMap = map; touching.clear(); }
    EV.clones(S);
    const P = CMAP.P, pc = [Math.floor(P.x / T), Math.floor((P.y - 1) / T)], now = new Set(); let hit = null;
    for (const r of EV.list) {
      if (r.map !== map || !EV.visible(r, S)) continue;
      const tp = EV.run(r.id, S, 'touch'); if (!tp) continue;
      const lk = EV.look(r.ev, S), pos = EV.pos(r.ev, S); let near = false;
      if (lk.k === 'person') {
        const p = (CMAP.people || []).find(q => q && q.id === r.id), px = p ? p.x : pos[0] * T + 8, py = p ? p.y : pos[1] * T + 12;
        near = Math.hypot(P.x - px, P.y - py) < 19;
      } else near = pc[0] === pos[0] && pc[1] === pos[1];
      if (near) { now.add(r.id); if (!touching.has(r.id) && !hit) hit = tp; }
    }
    touching.clear(); now.forEach(i => touching.add(i));
    return hit;
  };
  // Weitere Auslöser, im selben Takt geprüft (jede Seite einzeln, nicht „letzte gewinnt“):
  //   arrive   – das beobachtete Ereignis (watch: 'this' | Ereignis-ID | 'player') erreicht das Feld at: [x, y] (einmal je Ankunft)
  //   start    – sobald die Bedingungen der Seite erfüllt sind (einmal, wieder scharf, wenn sie nicht mehr gelten); blockiert wie ein Gespräch
  //   parallel – läuft alle every Sekunden im Hintergrund, solange die Bedingungen gelten; nur Befehle ohne Gespräch (Merker, Zeit, Zuneigung …)
  const armed = {}, lastPar = {}, parBusy = new Set();
  const watchCell = (r, pg) => {
    const w = pg.watch;
    if (w === 'player') { const P = CMAP.P; return [Math.floor(P.x / T), Math.floor((P.y - 1) / T)]; }
    const t = !w || w === 'this' ? r : findRec(r.map, w); if (!t) return null;
    const p = (CMAP.peopleNow ? CMAP.peopleNow() : []).find(q => q && q.id === t.id);
    return p ? [p.tx, p.ty] : EV.pos(t.ev, S);
  };
  const pageDone = (r, i) => !!(r.ev.pages[i].once && S.flags && S.flags[onceFlag(r.ev, i)]);
  EV.extraTick = (idle) => {
    if (!CMAP || !S || !CMAP.A || view !== 'map') return null;
    const map = CMAP.A.id; let hit = null; const now = performance.now();
    for (const r of EV.list) {
      if (r.map !== map && r.map !== '_common') continue;
      const x = ST(S)[stKey(r.map, r.ev.id)] || {};
      if (!r.ev.__clone && r.ev.template) continue;
      if (goneNow(x, S) || x.off) continue;
      (r.ev.pages || []).forEach((pg, i) => {
        const kind = EV.trigOf(r.ev, pg); if (kind !== 'arrive' && kind !== 'start' && kind !== 'parallel') return;
        const key = sceneId(r.map, r.ev, i), ok = EV.pageOk(pg.cond, S) && !pageDone(r, i);
        if (kind === 'parallel') {
          if (!ok || busy || parBusy.has(key) || now - (lastPar[key] || 0) < Math.max(0.1, Number(pg.every) || 1) * 1000) return;
          if (!silentOk(pg.cmds, r.map, r.ev)) return;
          lastPar[key] = now; parBusy.add(key);
          const sc = STORY.scenes[key]; Promise.resolve().then(() => runner.runSteps((sc && sc.steps) || [])).catch(e => console.warn('[Karten-Ereignisse] parallel', e)).finally(() => parBusy.delete(key));
          return;
        }
        if (!idle) return;
        let ok2 = ok;
        if (ok && kind === 'arrive') { const c = watchCell(r, pg), at = pg.at; ok2 = !!(c && at && c[0] === (at[0] | 0) && c[1] === (at[1] | 0)); }
        const was = armed[key]; armed[key] = ok2;
        if (ok2 && !was && !hit && idle) hit = { sprite: null, scene: key, id: r.id, page: i, silent: silentOk(pg.cmds, r.map, r.ev) };
      });
    }
    return hit;
  };
  EV.start = () => {
    if (EV.timer) return;
    EV.timer = setInterval(() => {
      try {
        let t = EV.touchTick(); const idle = !busy && !introHold && view === 'map' && (() => { const ov = document.getElementById('overlay'); return !ov || ov.hidden; })();
        const x = EV.extraTick(idle); if (!t) t = x;
        if (t) EV.fire(t);
        EV.objSync();
        if (CMAP && CMAP.locked && !busy && !EV.keepLock) CMAP.lock(false);   // Sperre ohne laufenden Ablauf kann nicht bestehen bleiben
      } catch (e) { console.warn('[Karten-Ereignisse]', e); }
    }, 100);
  };

  // ───────── Objekte am Boden (Aussehen „Objekt“ / „Gegenstand“, erzeugte Objekte) ─────────
  const ARTS = ['loot_card', 'loot_card_gold', 'loot_coins', 'loot_pouch', 'loot_parcel', 'loot_bag'];
  EV.arts = ARTS;
  const objSig = {};
  const LAYER = { below: 'b', above: 'a' };
  const solidSig = {};
  EV.objSync = () => {
    if (!CMAP || !CMAP.D || !S || !CMAP.D.names) return;
    EV.clones(S);
    const D = CMAP.D, want = {}, solid = {}, idx = (n) => D.names.indexOf(n), add = (m, o) => { if (o[0] >= 0 && D.maps[m]) (want[m] = want[m] || []).push(o); };
    for (const r of EV.list) {
      if (!D.maps[r.map] || !EV.visible(r, S)) continue;
      const lk = EV.look(r.ev, S), pos = EV.pos(r.ev, S);
      let o = null;
      if (lk.k === 'sprite' && lk.name) o = [idx(lk.name), pos[0] * T + 8, (pos[1] + 1) * T, 'ev'];
      else if (lk.k === 'drop') o = [idx(ARTS.indexOf(lk.art) >= 0 ? lk.art : 'loot_' + (lk.art || 'coins')), pos[0] * T + 8, pos[1] * T + 14, 'ev'];
      if (!o) continue;
      const layer = lk.layer || (lk.k === 'sprite' ? 'same' : 'below');   // Ebene: below (man läuft darüber), same (gleiche Ebene wie der Spieler: Sperre), above (man läuft darunter)
      if (LAYER[layer]) o[4] = LAYER[layer];
      add(r.map, o);
      if (layer === 'same' && !lk.nosolid && lk.k === 'sprite') {
        const sw = Math.max(1, Math.min(12, lk.sw | 0 || 1)), sh = Math.max(1, Math.min(12, lk.sh | 0 || 1));
        (solid[r.map] = solid[r.map] || []).push([pos[0] * T + 8 - sw * 8, (pos[1] - sh + 1) * T, sw * T, sh * T]);
      }
    }
    for (const o of (S.mev && S.mev.objs) || []) add(o.map, [idx(o.name), o.x * T + 8, (o.y + 1) * T, 'ev']);
    for (const id of new Set(Object.keys(want).concat(Object.keys(objSig)))) {
      const m = D.maps[id]; if (!m || !Array.isArray(m.objs)) continue;
      const w = want[id] || [], sig = w.map(o => o.join(',')).join(';');
      if ((objSig[id] || '') === sig) continue;
      m.objs = m.objs.filter(o => o[3] !== 'ev').concat(w);
      if (sig) objSig[id] = sig; else delete objSig[id];
      if (CMAP.addMap) CMAP.addMap(id, m);
    }
    if (CMAP.setSolids) for (const id of new Set(Object.keys(solid).concat(Object.keys(solidSig)))) {
      const sig = JSON.stringify(solid[id] || []); if ((solidSig[id] || '[]') === sig) continue;
      if (sig === '[]') delete solidSig[id]; else solidSig[id] = sig; CMAP.setSolids(id, solid[id]);
    }
  };

  // ───────── Laufzeit-Änderungen aus dem Editor (nach allen Code-Patches der Weltdaten, vor ppMapEvents.install) ─────────
  // Der Code des Spiels baut zur Laufzeit an den Karten (Fähre, Bungalow-Räume, Domes, Stempel-Häuschen, Tafeln, Möbel). Der Editor zeigt und ändert das:
  //   rec.rt = 1       der Datensatz ersetzt die Karte NACH den Patches (z. B. die gebackene Fähre mit allen Teilen)
  //   rec.xobjs        [[Sprite-Name, x, y, { stamp: Ort }?]] Objekte nach Namen – auch Laufzeit-Sprites, die erst der Code erzeugt (assets/map/lib/runtime.json/.png)
  //   rec.rtHide       [[Sprite-Name, x, y, [[zx, zy]…]]] Objekte, die der Code gesetzt hat und die hier wegfallen (samt ihren gesperrten Zellen)
  // Stempel-Häuschen (Name stampbooth_*, { stamp }): die Stelle zum Stempeln (STORY.travel.booths) folgt dem Häuschen.
  EV.rtApply = async (world, bundle) => {
    const maps = (bundle && bundle.maps) || {}; if (!world || !world.maps) return;
    for (const [id, rec] of Object.entries(maps)) if (rec && rec.rt && rec.w && rec.h) world.maps[id] = rec;
    const missing = new Set();
    for (const rec of Object.values(maps)) for (const o of (rec && rec.xobjs) || []) if (world.names.indexOf(o[0]) < 0) missing.add(o[0]);
    if (missing.size) {
      try {
        const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
        const [reg, day, night] = await Promise.all([fetch('assets/map/lib/runtime.json').then(r => r.json()), img('assets/map/lib/runtime.png'), img('assets/map/lib/runtime_night.png').catch(() => null)]);
        const cut = (im, sp) => { const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, sp.x, sp.y, sp.w, sp.h, 0, 0, sp.w, sp.h); c.setAttribute('data-pp-px', 'aus'); return c; };
        for (const name of missing) {
          const sp = reg.sprites[name]; if (!sp) { console.warn('[Laufzeit] unbekanntes Sprite', name); continue; }
          const r = sp.row, row = (c) => { const m = [0, 0, sp.w, sp.h, r[0], r[1], r[2], r[3], r[4], r[5], r[6], c]; m[12] = r[7] | 0; if (r[8] != null) m[13] = r[8]; return m; };
          world.names.push(name); const i = world.names.length - 1; world.ometa[i] = row(cut(day, sp));
          if (night && sp.night && world.ometaP && world.ometaP[4]) world.ometaP[4][i] = row(cut(night, sp));
        }
      } catch (e) { console.warn('[Laufzeit] Sprites', e); }
    }
    const bytes = (v) => typeof v === 'string' ? Uint8Array.from(atob(v), c => c.charCodeAt(0)) : Uint8Array.from(v);
    for (const [id, rec] of Object.entries(maps)) {
      const m = world.maps[id]; if (!m || !Array.isArray(m.objs)) continue;
      for (const o of (rec && rec.xobjs) || []) {
        const i = world.names.indexOf(o[0]); if (i < 0) continue;
        if (!m.objs.some(q => q[0] === i && q[1] === o[1] && q[2] === o[2])) m.objs.push([i, o[1], o[2]]);
        if (o[3] && o[3].stamp && STORY.travel && STORY.travel.booths) STORY.travel.booths[o[3].stamp] = [id, Math.floor(o[1] / T), Math.floor((o[2] - 1) / T)];
      }
      const hide = (rec && rec.rtHide) || [];
      if (hide.length) {
        const str = typeof m.block === 'string', B = bytes(m.block);
        for (const h of hide) { const i = world.names.indexOf(h[0]); m.objs = m.objs.filter(q => !(q[0] === i && q[1] === h[1] && q[2] === h[2])); for (const c of h[3] || []) B[c[1] * m.w + c[0]] = 0; }
        if (str) { let t = ''; for (let k = 0; k < B.length; k++) t += String.fromCharCode(B[k]); m.block = btoa(t); } else m.block = B;
      }
    }
  };

  // ───────── Spielzugriffe der Befehle (Kamera, Figuren, Menüs …) ─────────
  const camTile = { v: null };
  const cellOfPlayer = () => { const w = CMAP.where(); return [Math.floor(w.x / T), Math.floor((w.y - 1) / T)]; };
  /** Zelle eines Ereignisses auf der aktuellen Karte (laufende Figuren: wo sie gerade stehen) */
  function cellOfEvent(id, ctx) {
    const eid = id === 'this' || !id ? ctx.ev.id : id, r = EV.list.find(q => q.map === CMAP.A.id && q.ev.id === eid); if (!r) return null;
    const p = (CMAP.peopleNow ? CMAP.peopleNow() : []).find(q => q.id === r.id); return p ? [p.tx, p.ty] : EV.pos(r.ev, S).slice();
  }
  async function ensureCut() {
    if (!CMAP) return false;
    if (!CUT.on) { await CUT.start({ map: CMAP.where().map, at: cellOfPlayer() }); camTile.v = null; }
    else if (view === 'conv') await CUT.map();
    camTile.v = camTile.v || cellOfPlayer();
    return CUT.on;
  }
  const H = EV.host = {
    async screen(c) {
      if (c.to === 'conv') { if (CUT.on && view !== 'conv') await CUT.conv(c.bg || undefined); }
      else await ensureCut();                    // 'cut' und 'map': Karte mit Textbox darüber
    },
    async camera(c, ctx) {
      await ensureCut(); if (!CUT.on) return;
      const o = { snap: !!c.snap }; let p = null;
      if (c.to === 'player') { camTile.v = cellOfPlayer(); p = CUT.cam('rowan', o); }
      else {
        let t = null;
        if (c.to === 'cell') t = [c.x | 0, c.y | 0];
        else if (c.to === 'event') t = cellOfEvent(c.id, ctx);
        else if (c.to === 'dir') { const b = camTile.v || cellOfPlayer(), n = Math.max(0, Number(c.n) || 0), d = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[c.dir || 'N'] || [0, 0]; t = [b[0] + d[0] * n, b[1] + d[1] * n]; }
        if (!t) return;
        t = [Math.max(0, Math.min(CMAP.A.w - 1, t[0])), Math.max(0, Math.min(CMAP.A.h - 1, t[1]))]; camTile.v = t; p = CUT.cam(t, o);
      }
      if (c.wait !== false) await p;
    },
    portrait(c) {
      const sp = c.who; if (!sp) return;
      if (c.act === 'enter') io.enter(sp);
      else if (c.act === 'exit') io.exit(sp);
      else if (c.act === 'active') { io.enter(sp); speakerId = spriteOf(sp); renderConv(); }
      else if (c.act === 'dim') { speakerId = null; renderConv(); }
      else if (c.act === 'bounce') { document.querySelectorAll('#cactors .ca').forEach(e => { e.classList.remove('mev-bounce'); void e.offsetWidth; e.classList.add('mev-bounce'); setTimeout(() => e.classList.remove('mev-bounce'), 700); }); }
    },
    sidechar(c) { window.ppSidePort = c.act === 'hide' ? null : (c.who || null); try { cutPort(window.ppSidePort); } catch (e) {} },
    async evctl(c, ctx) {
      const id = c.id === 'this' || !c.id ? ctx.ev.id : c.id, map = ctx.map, r = EV.list.find(q => q.map === map && q.ev.id === id);
      if (!r) return;
      if (c.act === 'remove') patch(map, id, { gone: c.until === 'tomorrow' ? { day: S.day } : true });
      else if (c.act === 'show') patch(map, id, { off: false, gone: false });
      else if (c.act === 'hide') patch(map, id, { off: true });
      else if (c.act === 'move') patch(map, id, { pos: [c.x | 0, c.y | 0] });
      else if (c.act === 'look') patch(map, id, { look: c.look || { k: 'none' } });
      else if (c.act === 'route') patch(map, id, { route: c.on !== false });
      refreshMapPeople(true); EV.objSync(); try { refreshSpots(); } catch (e) {}
    },
    /** Figur laufen lassen (in einer Zwischenszene sichtbar, sonst sofort) und ihren Platz merken */
    async evMove(c, ctx) {
      const id = c.id === 'this' || !c.id ? ctx.ev.id : c.id, map = ctx.map, r = EV.list.find(q => q.map === map && q.ev.id === id); if (!r) return;
      const lk = EV.look(r.ev, S), to = [c.x | 0, c.y | 0];
      if (lk.k === 'person' && CMAP.A.id === map) {
        await ensureCut(); await CUT.map();
        const from = cellOfEvent(id, ctx), who = lk.who;
        CUT.add([{ id: who, at: from }]); refreshMapPeople(true);
        await CMAP.cutWalk([{ id: who, to }], { speed: c.fast ? 2 : 1 });
        patch(map, id, { pos: to }); CUT.remove(who);
      } else patch(map, id, { pos: to });
      refreshMapPeople(true); EV.objSync();
    },
    spawn(c, ctx) {
      const map = ctx.map;
      if (c.what === 'event') {
        const src = EV.base.find(r => r.map === map && r.ev.id === c.src); if (!src) return;
        let nid = null;
        mutate(s => { s.mev = s.mev || {}; s.mev.clones = s.mev.clones || []; s.mev.cn = (s.mev.cn || 0) + 1; nid = c.src + '_c' + s.mev.cn; s.mev.clones.push({ id: nid, map, src: c.src, x: c.x | 0, y: c.y | 0 }); });
        EV.clones(S); EV.lastClone = EV.list.find(r => r.map === map && r.ev.id === nid) || null;   // für den Auslöser „Wird erzeugt“
      } else if (c.name) {
        mutate(s => { s.mev = s.mev || {}; s.mev.objs = s.mev.objs || []; s.mev.objs.push({ map, name: c.name, x: c.x | 0, y: c.y | 0 }); });
      }
      refreshMapPeople(true); EV.objSync(); try { refreshSpots(); } catch (e) {}
    },
    async playerMove(c, ctx) {
      await ensureCut(); if (!CUT.on) return; await CUT.map();
      const me = CMAP.cutWhere('rowan') || ['', ...cellOfPlayer()];
      let to = null;
      if (c.to === 'cell') to = [c.x | 0, c.y | 0];
      else if (c.to === 'event') to = cellOfEvent(c.id, ctx);
      else if (c.to === 'by') { const n = Math.max(0, Number(c.n) || 0), d = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[c.dir || 'S']; to = [me[1] + d[0] * n, me[2] + d[1] * n]; }
      if (!to) return; to = [Math.max(0, Math.min(CMAP.A.w - 1, to[0])), Math.max(0, Math.min(CMAP.A.h - 1, to[1]))];
      if (c.instant) { CUT.place([{ id: 'rowan', at: to, face: c.face || undefined }]); return; }
      const p = CMAP.cutWalk([{ id: 'rowan', to, face: c.face || undefined }], { speed: c.fast ? 2 : 1 });
      if (c.wait !== false) await p;
    },
    /** Laden: Auswahl aus Waren (Gegenstand, Karte, Kleidung) mit Preis in SC; Lagerbestand je Ware merkt sich der Spielstand (S.mev.shop) */
    async shop(c, ctx) {
      const items = (c.items || []).filter(i => i && i.name), key = (i) => ctx.map + ':' + ctx.ev.id + ':' + (i.kind || 'item') + ':' + i.name, bought = (i) => ((S.mev && S.mev.shop && S.mev.shop[key(i)]) || 0);
      const left = (i) => (Number(i.stock) > 0 ? Number(i.stock) - bought(i) : Infinity);
      for (let guard = 0; guard < 60; guard++) {
        const avail = items.filter(i => left(i) > 0), price = (i) => Math.max(0, Math.round(Number(i.price) || 0));
        if (!avail.length) { await io.say({ text: c.soldOut || 'There is nothing left to buy.' }); return; }
        const label = (i) => i.kind === 'cloth' ? ((window.PPClothes && PPClothes.CAT && PPClothes.CAT[i.name] && PPClothes.CAT[i.name].name) || i.name) : i.name;
        const opts = avail.map(i => ({ text: label(i) + ' – ' + price(i) + ' SC', hint: (Number(i.stock) > 0 ? left(i) + ' left' : '') + (S.coins < price(i) ? (Number(i.stock) > 0 ? ' · ' : '') + 'not enough SC' : '') }));
        opts.push({ text: c.leave || 'Never mind.' });
        const pick = await io.choose({ prompt: (c.title || 'For sale') + ' (you have ' + S.coins + ' SC)', options: opts });
        if (pick >= avail.length || pick < 0) return;
        const it = avail[pick];
        if (S.coins < price(it)) { await io.say({ text: c.poor || "That's more than you have." }); continue; }
        mutate(s => {
          s.coins -= price(it); s.mev = s.mev || {}; s.mev.shop = s.mev.shop || {}; s.mev.shop[key(it)] = bought(it) + 1;
          if (it.kind === 'card') { s.collection = s.collection || {}; s.collection[it.name] = (s.collection[it.name] || 0) + 1; }
          else if (it.kind !== 'cloth') { s.items = s.items || {}; s.items[it.name] = (s.items[it.name] || 0) + 1; }
        });
        if (it.kind === 'cloth' && window.PPClothes) { try { PPClothes.give(it.name); } catch (e) {} }
        try { sfx('shop_purchase', .5); } catch (e) {}
      }
    },
    async menu(c) {
      const btn = { people: 'bPeople', cards: 'bDeck', map: 'bMap', log: 'bLog', flags: 'bDebug' }[c.name];
      if (c.name === 'pockets' || c.name === 'clothes') { if (window.openPockets) window.openPockets(c.name === 'clothes' ? 'clothes' : undefined); }
      else if (btn && document.getElementById(btn)) document.getElementById(btn).click();
      else return;
      await new Promise(res => { const ov = document.getElementById('overlay'), tick = () => { const open = (ov && !ov.hidden) || document.getElementById('pamHost'); if (!open) res(); else setTimeout(tick, 150); }; setTimeout(tick, 300); });
    },
  };
})();
