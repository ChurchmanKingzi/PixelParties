// Die Anzeigen der Great Arena: HP der sechs Heroes eines Duells, das die Kampagne auf der Karte „spielt“.
//
// Die Arena steht in drei Fassungen auf ihrer Karte (Kartengenerator: academy/tools/mapgen/w7_arena.py, Umschalten: map-states.js):
//   leer (Standard, kein Flag) · Duell läuft (Flag arena_live) · Duell vor vollem Haus (Flag arena_crowd; gewinnt, wenn beide stehen).
// In den beiden bespielten Fassungen sind Anzeigetafel und die sechs kleinen Anzeigen am Rand des Spielfelds eingeschaltet, aber
// leer: die Zahlen und Balken zeichnet diese Datei aus dem Spielstand (S.vars.arena) darüber. In der leeren Arena bleibt alles dunkel.
// Wo was steht (Pixel der Stadion-Leinwand; ihre Spalte `ax` liegt auf dem Anker des Sprites), die Ziffern, die Farben, die Startwerte und die Flag-Namen kommen aus
// world.json › maps.<Karte>.arena (w7_arena.board()) — hier ist keine Zahl davon wiederholt.
//
//   ppArena.live(true | false)        Duell an/aus (setzt das Flag; die Karte wechselt sofort)
//   ppArena.crowd(true | false)       volles Haus an/aus
//   ppArena.set(side, hero, hp, max)  side 0 = links, 1 = rechts · hero 0…2 von oben nach unten · hp 0…999 · max (optional): 100 % des Balkens
//   ppArena.setAll([[a, b, c], [d, e, f]], max)   alle sechs; max (optional) eine Zahl oder dieselbe Form wie die Werte
//   ppArena.get()                     { hp: [[…], […]], max: [[…], […]] }
//   ppArena.reset()                   zurück auf die Startwerte
//
// So „simuliert“ eine Szene ein Spiel (Beispiel; welche Szene das tut, entscheidet die Kampagne):
//   ppArena.crowd(true); ppArena.setAll([[400, 350, 280], [300, 120, 450]]);   // Anpfiff vor vollem Haus
//   ppArena.set(1, 1, 45);                                                      // der mittlere Hero rechts steckt einen Treffer ein
//   ppArena.set(1, 1, 0);                                                       // … und ist besiegt: Anzeige matt, seine Zone durchgestrichen
//   ppArena.crowd(false); ppArena.reset();                                      // Abpfiff: die Arena ist wieder leer
//
// Darstellung wie auf dem echten Brett (public/app-board.jsx zeigt die HP als bloße Zahl): keine führenden Nullen, rechtsbündig.
// Der Balken ist hp / max (max ohne Angabe: der Startwert dieses Heros, beim Setzen eines höheren Werts wächst er mit).
// Die Farben stehen in jeder Tageszeit gleich: was das Flutlicht erreicht, behält auf den Abend- und Nachtblättern die Tagfarben
// (w7_arena: markierte Farben, phases.FLOOD) — darum braucht es hier keine Farbreihen je Tageszeit.
// Gezeichnet wird über map-anim.js (ppMapAnim.hook): direkt nach dem Sprite, also in dessen Tiefenordnung, auch im Kartenbild der
// Gesprächs-Hintergründe. Die Zahlen liegen fertig auf einer kleinen Leinwand; neu gemalt wird sie nur, wenn sich ein Wert ändert.
// Ton: bewusst stumm (eine Anzeige, die umspringt; den Treffer selbst vertont die Szene).
(function () {
  'use strict';
  let cfg = null, cv = null, box = null, shown = '';
  const state = () => { try { return (typeof S !== 'undefined' && S) || null; } catch (e) { return null; } };          // S: Spielstand (_tail.html)
  const world = () => { try { return (typeof CMAP !== 'undefined' && CMAP && CMAP.D) || null; } catch (e) { return null; } };
  function find(D) { if (cfg || !D || !D.maps) return cfg; for (const id of Object.keys(D.maps)) if (D.maps[id] && D.maps[id].arena) { cfg = D.maps[id].arena; break; } return cfg; }
  const clamp = (v) => Math.max(0, Math.min(999, Math.round(Number(v) || 0)));
  const copy = (a) => a.map(r => r.slice());
  function get() {
    const c = find(world()), s = state(), v = s && s.vars && s.vars.arena;
    const base = c ? copy(c.hp) : [[0, 0, 0], [0, 0, 0]];
    const ok = (a) => Array.isArray(a) && a.length === 2 && a.every(r => Array.isArray(r) && r.length === 3);
    const hp = v && ok(v.hp) ? v.hp.map(r => r.map(clamp)) : copy(base), max = v && ok(v.max) ? v.max.map(r => r.map(x => Math.max(1, clamp(x)))) : copy(base);
    return { hp, max };
  }
  function store(st) { const s = state(); if (!s) return false; (s.vars || (s.vars = {})).arena = { hp: st.hp, max: st.max }; return true; }
  function set(side, hero, hp, max) {
    if (!(side === 0 || side === 1) || !(hero >= 0 && hero <= 2)) return false;
    const st = get(); st.hp[side][hero] = clamp(hp);
    if (max != null) st.max[side][hero] = Math.max(1, clamp(max)); else if (st.hp[side][hero] > st.max[side][hero]) st.max[side][hero] = st.hp[side][hero];
    return store(st);
  }
  function setAll(v, max) {
    if (!Array.isArray(v) || v.length !== 2) return false;
    const st = get();
    for (let s = 0; s < 2; s++) for (let h = 0; h < 3; h++) {
      st.hp[s][h] = clamp(v[s] && v[s][h]);
      const m = Array.isArray(max) ? max[s] && max[s][h] : max;
      st.max[s][h] = m != null ? Math.max(1, clamp(m)) : Math.max(1, st.hp[s][h]);   // ohne Angabe: die gesetzten Werte sind der volle Balken
    }
    return store(st);
  }
  function reset() { const s = state(); if (s && s.vars) delete s.vars.arena; return true; }
  function flag(i, v) { const c = find(world()); return !!(c && window.ppMapStates && window.ppMapStates.set(c.flags[i], !!v)); }

  // ── die Leinwand mit allen Zahlen, Balken und Kreuzen (Ausschnitt des Sprites: box) ──
  function bounds(c) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (x, y, w, h) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); };
    for (let s = 0; s < 2; s++) for (let h = 0; h < 3; h++) { add(c.big[s][h][0], c.big[s][h][1], 11, 5); add(c.bar[s][h][0], c.bar[s][h][1], c.bar[s][h][2], c.bar[s][h][3]); add(c.small[s][h][0], c.small[s][h][1], 5, 11); add(c.zone[s][h][0], c.zone[s][h][1], c.zone[s][h][2], c.zone[s][h][3]); }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  const rgb = (c) => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
  function paint(c, st) {
    if (!box) box = bounds(c);
    if (!cv) { cv = document.createElement('canvas'); cv.width = box.w; cv.height = box.h; }
    const g = cv.getContext('2d'); g.clearRect(0, 0, box.w, box.h);
    const dot = (x, y) => g.fillRect(x - box.x, y - box.y, 1, 1);
    for (let s = 0; s < 2; s++) for (let h = 0; h < 3; h++) {
      const hp = st.hp[s][h], txt = String(hp), off = 3 - txt.length, B = c.big[s][h], P = c.small[s][h], R = c.bar[s][h], Z = c.zone[s][h];
      g.fillStyle = rgb(hp > 0 ? c.col.on : c.col.off);
      for (let k = 0; k < txt.length; k++) {
        const rows = c.font[txt[k]], i = off + k;                                    // rechtsbündig: i = Stelle 0…2
        for (let j = 0; j < 5; j++) for (let q = 0; q < 3; q++) if (rows[j][q] === '#') {
          dot(B[0] + i * 4 + q, B[1] + j);                                           // Tafel: aufrecht
          if (P[2] > 0) dot(P[0] + 4 - j, P[1] + i * 4 + q); else dot(P[0] + j, P[1] + (2 - i) * 4 + 2 - q);   // Feldanzeige: im bzw. gegen den Uhrzeigersinn
        }
      }
      const n = hp <= 0 ? 0 : Math.max(1, Math.min(R[2], Math.round(R[2] * hp / st.max[s][h])));
      if (n) { g.fillStyle = rgb(c.col.bar[s]); g.fillRect((R[4] ? R[0] + R[2] - n : R[0]) - box.x, R[1] - box.y, n, R[3]); }
      if (hp <= 0) {                                                                // besiegt: die Hero-Zone durchgestrichen
        g.fillStyle = rgb(c.col.out);
        for (let t = 0; t < Z[2]; t++) { const y = Math.round(t * (Z[3] - 1) / (Z[2] - 1)); dot(Z[0] + t, Z[1] + y); dot(Z[0] + t, Z[1] + Z[3] - 1 - y); }
      }
    }
  }
  function draw(g, ob, m, left, top) {
    const c = cfg; if (!c) return;
    const st = get(), key = JSON.stringify(st);
    if (key !== shown || !cv) { paint(c, st); shown = key; }
    g.drawImage(cv, left + m[8] - c.ax + box.x, top + box.y);   // m[8]: Anker des Sprites; der Schatten verbreitert es je Tageszeit anders
  }
  if (window.ppMapAnim && window.ppMapAnim.hook) window.ppMapAnim.hook((D, name) => { const c = find(D); return c && c.sprites.indexOf(name) >= 0 ? draw : null; });
  window.ppArena = { set, setAll, get, reset, live: (v) => flag(0, v), crowd: (v) => flag(1, v) };
})();
