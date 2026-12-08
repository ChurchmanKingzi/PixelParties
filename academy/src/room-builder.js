// Caldera Key room builder: turns a compact recipe into an interior map for the map engine (engine.js).
// A port of the generic part of rooms.py (class Room): a room is a set of floor cells; walls are derived from the floor;
// furniture goes through put(), which refuses anything that would block a walkway or cut a part of the room off.
// Deterministic: the same recipe and seed always give the same room.
//
// CalderaRooms.build(recipe, D, seed) -> { w, h, terr, deco, block, objs, spawn, name?, inside: true, places: [], exits: {} }
//   D = the parsed world.json (names, ometa, decoIdx). The caller adds `name` and `out` and hands the map to api.addMap().
// CalderaRooms.normalize(any, D) -> a valid recipe or null     CalderaRooms.fallback(name, wall) -> a default recipe by name
// CalderaRooms.catalogue(D) -> the furniture list as text for a prompt     CalderaRooms.PLANS / WALLS / FLOORS
//
// recipe = { w, h,                       overall size in cells, walls included (9..27 x 9..19)
//            plan,                       'box' | 'L' | 'alcove' | 'bays' | 'split' | 'corners' | 'cave'
//            wall, floor, windows,       wall material, floor tile, windows in the back wall (plaster/white only)
//            rug,                        optional i_rug_* / i_mat in front of the way out
//            items: [{ p, at, n, zone, chair }] }
//   at: 'back' (along the back wall) | 'left' | 'right' (along a side wall) | 'center' (free-standing rows; chair: true seats
//       them) | 'corners' | 'scatter' (small pieces along the walls) | 'wall' (hung on the wall)
//   zone: 'main' and, by plan: L -> 'wing'; alcove -> 'alc'; bays -> 'bay' (spread over the bays); split -> 'back', 'front'
(function () {
  'use strict';
  const VOID = 15;
  const HANG = ['i_painting', 'i_board', 'i_poster', 'i_banner', 'i_clock', 'i_dart', 'i_window_curtain', 'i_map', 'i_starchart', 'i_notice', 'i_hoop', 'i_scoreboard', 'i_toolwall', 'i_oars', 'i_net', 'i_mural', 'i_gatebars', 'i_torch_in', 'i_curtain', 'i_win_'];
  const FLAT = ['i_rug', 'i_mat'];
  const PLANS = ['box', 'L', 'alcove', 'bays', 'split', 'corners', 'cave'];
  const WALLS = ['plaster', 'white', 'wood', 'stone', 'brick', 'rockw'];
  const FLOORS = ['f_wood', 'f_check', 'f_stone', 'f_carpet_red', 'f_carpet_blue', 'f_carpet_green', 'f_cave'];
  const ATS = ['back', 'left', 'right', 'center', 'corners', 'scatter', 'wall'];
  const DIRS = /_(sw|w|nw|n|ne|e|se)$/;
  const isHang = n => HANG.some(h => n.startsWith(h));
  const K = (x, y) => y * 64 + x;                    // cell key (rooms are far smaller than 64 wide)
  const WORLD = { replace: {}, winLift: {}, side: {} };          // from world.json (CalderaRooms.world): older piece -> successor, lift of the new windows
  const hashStr = s => { let n = 2166136261; for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); return n >>> 0; };

  function vnoise(seed) {
    const h = (x, y) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2147483647)) >>> 0; n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0; return ((n ^ (n >>> 16)) & 0xffff) / 65535; };
    const s = (x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y); let fx = x - x0, fy = y - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = h(x0, y0), b = h(x0 + 1, y0), c = h(x0, y0 + 1), d = h(x0 + 1, y0 + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
    return [h, s];
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  class Room {
    constructor(w, h, mat, floor, SM, D, seed, windows) {
      Object.assign(this, { w, h, mat, floor, SM, D, windows: windows !== false, ex: null });
      this.F = new Set(); this.fl = new Map(); this.B = new Set(); this.used = new Set(); this.keep = new Set(); this.hung = new Set(); this.O = new Set(); this.clear = new Set(); this._lk = null; this._tk = null; this.ex = null;
      this.objs = []; this.Z = {}; this.stood = [];   // stood: [Eintrag in objs, Zellen, fest] je mit put() gestelltem Stück
      this.rnd = rng(seed * 7919 + 13); [this.hh, this.sm] = vnoise(200 + seed);
    }
    f(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.F.has(K(x, y)); }
    // ── floor plan ──
    carve(x0, y0, x1, y1, zone, floor) {
      x0 = Math.max(1, x0); y0 = Math.max(3, y0); x1 = Math.min(this.w - 2, x1); y1 = Math.min(this.h - 2, y1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { this.F.add(K(x, y)); if (floor) this.fl.set(K(x, y), floor); }
      if (zone) this.Z[zone] = [x0, y0, x1, y1];
      return [x0, y0, x1, y1];
    }
    fill(x0, y0, x1, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.F.delete(K(x, y)); }
    box() { return this.carve(1, 3, this.w - 2, this.h - 2, 'main'); }
    L(cw, ch, corner) {
      this.carve(1, 3, this.w - 2, this.h - 2);
      if (corner !== 'tl') { this.fill(this.w - 1 - cw, 3, this.w - 2, 2 + ch); this.Z.wing = [1, 3, this.w - 2 - cw, 2 + ch]; }
      else { this.fill(1, 3, cw, 2 + ch); this.Z.wing = [1 + cw, 3, this.w - 2, 2 + ch]; }
      this.Z.main = [1, 3 + ch, this.w - 2, this.h - 2];
    }
    alcove(aw, ad, ax) { ax = ax == null ? (this.w - aw) >> 1 : ax; this.carve(1, 3 + ad, this.w - 2, this.h - 2, 'main'); this.carve(ax, 3, ax + aw - 1, 2 + ad, 'alc'); }
    bays(n, depth, pier) {
      depth = depth || 3; pier = pier || 1; this.carve(1, 3 + depth, this.w - 2, this.h - 2, 'main');
      const W = this.w - 2, bw = Math.floor((W - (n - 1) * pier) / n); let x = 1 + Math.floor((W - (n * bw + (n - 1) * pier)) / 2);
      for (let i = 0; i < n; i++) { this.carve(x, 3, x + bw - 1, 2 + depth, 'bay' + i); x += bw + pier; }
    }
    splith(ys, dx, dw) {       // an inner wall across the room with a doorway
      dw = dw || 2; this.carve(1, 3, this.w - 2, this.h - 2); this.fill(1, ys, this.w - 2, ys + 2);
      for (let x = dx; x < dx + dw; x++) for (let y = ys - 1; y < ys + 4; y++) { if (y >= ys && y <= ys + 2) this.F.add(K(x, y)); this.keep.add(K(x, y)); }
      this.Z.back = [1, 3, this.w - 2, ys - 1]; this.Z.front = [1, ys + 3, this.w - 2, this.h - 2]; this.Z.main = this.Z.front;
    }
    octagon(c) {               // cut corners
      for (let y = 3; y < this.h - 1; y++) { const i = Math.max(0, c - (y - 3), c - ((this.h - 2) - y)); this.carve(1 + i, y, this.w - 2 - i, y); }
      this.Z.main = [1, 3, this.w - 2, this.h - 2]; this.Z.mid = [1 + c, 3, this.w - 2 - c, this.h - 2];
    }
    cave() {
      const cx = this.w / 2, cy = (this.h + 2) / 2, rx = (this.w - 2) / 2, ry = (this.h - 4) / 2;
      for (let y = 3; y < this.h - 1; y++) for (let x = 1; x < this.w - 1; x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy < 0.62 + 0.55 * this.sm(x * 0.31, y * 0.31)) this.F.add(K(x, y)); }
      this.carve((this.w >> 1) - 2, this.h - 5, (this.w >> 1) + 1, this.h - 2);
      this.Z.main = [1, 3, this.w - 2, this.h - 2];
    }
    exit(want) {
      want = want == null ? this.w >> 1 : want;
      const c = []; for (let x = 2; x < this.w - 1; x++) if (this.f(x, this.h - 2) && this.f(x - 1, this.h - 2)) c.push(x);
      if (!c.length) { this.carve((this.w >> 1) - 1, this.h - 3, this.w >> 1, this.h - 2); c.push(this.w >> 1); }
      this.ex = c.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
      for (const x of [this.ex - 1, this.ex]) for (let y = this.h - 4; y < this.h - 1; y++) this.keep.add(K(x, y));
      this.F = this._reach(null);                           // keep only what the way out reaches
    }
    _reach(extra) {
      const st = K(this.ex, this.h - 2), seen = new Set([st]), q = [st];
      while (q.length) { const k = q.pop(); for (const n of [k + 1, k - 1, k + 64, k - 64]) if (this.F.has(n) && !seen.has(n) && !this.B.has(n) && !(extra && extra.has(n))) { seen.add(n); q.push(n); } }
      return seen;
    }
    // ── furniture ──
    // nm: the piece that is really placed — the figure-sized successor of an older piece, where world.json names one (D.replace,
    // set through CalderaRooms.world(D)); a room programme may go on naming the old piece
    nm(name) { const r = name && WORLD.replace[name]; return r && this.SM[r] ? r : name; }
    v(name, d) { name = this.nm(name); return name && this.SM[name + '_' + d] ? name + '_' + d : name; }
    cells(name, tx, ty) {
      const m = this.SM[this.nm(name)], fw = Math.max(1, m[4]), fd = Math.max(1, m[5]), out = [], xl = tx - ((fw - 1) >> 1);
      for (let y = ty - fd + 1; y <= ty; y++) for (let x = xl; x < xl + fw; x++) out.push(K(x, y));
      return out;
    }
    put(name, tx, ty, solid, loose) {
      solid = solid !== false; name = this.nm(name);
      if (!name || !this.SM[name]) return false;
      const m = this.SM[name], cs = this.cells(name, tx, ty);
      if (cs.some(c => !this.F.has(c) || this.used.has(c) || (this.keep.has(c) && solid))) return false;
      const fw = Math.max(1, m[4]);
      const o = [name, tx * 16 + (fw % 2 ? 8 : 16), ty * 16 + 16];
      if (!m[6] && this.ex != null) {                        // Laufwege: nichts in Durchgänge, Gänge und das Vorfeld der Tür (lanes), auch kein Stuhl
        const cl = this.lanes();
        if (cs.some(c => cl.has(c) || this.keep.has(c)) || this._reaches(m, o[1], o[2], cl)) return false;
      }
      if (solid && !loose) { const free = this.F.size - this.B.size - cs.length; if (this._reach(new Set(cs)).size !== free) return false; }
      if (!m[6] && this.ex != null && !this._laneOk(cs)) return false;
      this.objs.push(o); this.stood.push([o, cs, solid]);
      for (const c of cs) { this.used.add(c); if (!m[6]) this.O.add(c); if (solid) this.B.add(c); }
      this._tk = null;
      return true;
    }
    /** Zellen, auf denen nichts stehen und in die nichts hineinragen darf (wie tools/mapgen/rooms.py, Room.lanes): jeder Durchgang einer
     *  Zwischenwand und jeder Gang (Boden höchstens zwei Zellen breit oder tief, der zwei Raumteile verbindet) samt der Zelle davor und
     *  dahinter, dazu die zwei Reihen hinter der Außentür. Aus dem Grundriss berechnet. */
    lanes() {
      const key = this.F.size + ':' + this.ex;
      if (this._lk === key) return this.clear;
      this._lk = key; this._tk = null;
      const F = this.F, N = [1, -1, 64, -64], clear = new Set();
      const run = (k, d) => { let n = 1; for (const sg of [d, -d]) { let c = k + sg; while (F.has(c)) { n++; c += sg; } } return n; };
      const comps = (S) => { const left = new Set(S), out = []; for (const k0 of S) { if (!left.has(k0)) continue; left.delete(k0); const c = new Set([k0]), st = [k0];
        while (st.length) { const k = st.pop(); for (const d of N) if (left.has(k + d)) { left.delete(k + d); c.add(k + d); st.push(k + d); } } out.push(c); } return out; };
      const nar = [...F].filter(k => run(k, 1) <= 2 || run(k, 64) <= 2);
      for (const comp of comps(nar)) {
        const rest = [...F].filter(k => !comp.has(k)), restSet = new Set(rest), nb = new Set();
        for (const k of comp) for (const d of N) if (restSet.has(k + d)) nb.add(k + d);
        if (nb.size < 2) continue;
        if (comps(rest).filter(c => [...nb].some(k => c.has(k))).length >= 2) { for (const k of comp) clear.add(k); for (const k of nb) clear.add(k); }
      }
      if (this.ex != null) for (const x of [this.ex - 1, this.ex]) for (const y of [this.h - 2, this.h - 3]) if (F.has(K(x, y))) clear.add(K(x, y));
      return (this.clear = clear);
    }
    /** Ragt das Bild des Stücks (x = Mitte, yb = Grundlinie) mehr als 2 px in eine der freizuhaltenden Zellen? */
    _reaches(m, x, yb, clear) {
      const X0 = x - m[8], X1 = X0 + m[2] - 1, Y0 = yb - m[3], Y1 = yb - 1;
      for (let cy = Y0 >> 4; cy <= Y1 >> 4; cy++) for (let cx = X0 >> 4; cx <= X1 >> 4; cx++)
        if (clear.has(K(cx, cy)) && Math.min(X1, cx * 16 + 15) - Math.max(X0, cx * 16) + 1 > 2 && Math.min(Y1, cy * 16 + 15) - Math.max(Y0, cy * 16) + 1 > 2) return true;
      return false;
    }
    /** Bleibt mit den Zellen cs jeder Durchgang erreichbar, wenn auch Stühle und alle anderen Stücke als Hindernis zählen? */
    _laneOk(cs) {
      const T = [...this.lanes()].filter(k => !this.O.has(k) && !this.B.has(k));
      if (!this._tk) { const r = this._reach(this.O); this._tk = T.filter(k => r.has(k)); }
      const ex = new Set(this.O); for (const c of cs) ex.add(c);
      const r = this._reach(ex);
      return this._tk.every(k => r.has(k));
    }
    /** Stellt n gleiche Stücke bündig nebeneinander (Nachbarn teilen genau eine Pixelspalte Kontur), ab der linken Zelle xl; gesperrt
     *  werden alle Zellen, die die Reihe deckt. Für Reihen aus Möbeln, deren Bild breiter ist als ihre Stellfläche (Tischreihe, Bänke,
     *  Waschmaschinen): im Zellenraster griffen sie ineinander. */
    rowpx(name, n, xl, ty, solid, off) {
      solid = solid !== false; name = this.nm(name); const m = this.SM[name]; if (!m) return false;
      const W = n * (m[2] - 1) + 1, span = Math.ceil(W / 16), cs = [];
      for (let i = 0; i < span; i++) cs.push(K(xl + i, ty));
      if (cs.some(c => !this.F.has(c) || this.used.has(c) || (this.keep.has(c) && solid))) return false;
      if (!m[6] && this.ex != null && (cs.some(c => this.lanes().has(c) || this.keep.has(c)) || !this._laneOk(cs))) return false;
      const left = xl * 16 + ((span * 16 - W) >> 1) + (off || 0);   // off: Versatz in Pixeln (Reihen verschiedener Breite mittig übereinander)
      for (let i = 0; i < n; i++) this.objs.push([name, left + i * (m[2] - 1) + m[8], ty * 16 + 16]);
      for (const c of cs) { this.used.add(c); if (!m[6]) this.O.add(c); if (solid) this.B.add(c); }
      this._tk = null;
      return true;
    }
    /** Nachbarn auf einer Grundlinie dürfen nicht ineinandergreifen (wie Room.apart in rooms.py; die Seitenprofile der Bilder
     *  stehen in world.json, Schlüssel side): Sie rücken um ganze Pixel auseinander (je höchstens 8, nicht in die Wand), bis sie höchstens
     *  eine Spalte teilen; was dann noch überlappt, verliert das geringere Stück (Sitz vor Möbel). Sitz am Tisch ist ausgenommen. */
    apart() {
      const SM = this.SM, NUDGE = 8, SEAT = /chair|stool|ybench|bench_in|ypew|ywing|yclub|armchair|ybean|xbean/,
        TABLE = /table|round|ylong|ycloth|desk|duel|teacher|counter|piano|organ|ykcount|kitchen|workbench|sewing|loom|bar/;
      const exc = (a, b) => (SEAT.test(a) && TABLE.test(b)) || (SEAT.test(b) && TABLE.test(a));
      const P = [];
      for (const [o, cs, solid] of this.stood) {
        const m = SM[o[0]]; if (!m || m[6]) continue;
        const xs = cs.map(c => c % 64), cy = Math.max(...cs.map(c => Math.floor(c / 64))), cx0 = Math.min(...xs), cx1 = Math.max(...xs), left = o[1] - m[8];
        const lo = this.f(cx0 - 1, cy) ? -NUDGE : Math.min(0, cx0 * 16 - 3 - left), hi = this.f(cx1 + 1, cy) ? NUDGE : Math.max(0, (cx1 + 1) * 16 + 3 - (left + m[2]));
        let lo2 = lo, hi2 = hi;
        if (this.ex != null) {                               // nie in einen Durchgang oder Gang hineinrücken (wie rooms.py, Room.apart)
          const cl = this.lanes();
          for (let r = cy - ((m[3] - 1) >> 4); r <= cy; r++) { if (cl.has(K(cx0 - 1, r))) lo2 = 0; if (cl.has(K(cx1 + 1, r))) hi2 = 0; }
        }
        P.push({ o, cs, solid, x0: o[1], lo: Math.max(-NUDGE, lo2), hi: Math.min(NUDGE, hi2), dead: false });
      }
      // Überlappung in Pixelspalten: nach den Seitenprofilen aus world.json (side: je Höhenband linke/rechte deckende Spalte), sonst Bildrechteck
      const band = n => WORLD.side[n] || Array(6).fill([0, SM[n][2] - 1]).flat();
      const ov = (a, b) => {
        const la = a.o[1] - SM[a.o[0]][8], lb = b.o[1] - SM[b.o[0]][8], A = band(a.o[0]), B = band(b.o[0]); let x0 = null, x1 = null;
        for (let i = 0; i < 12; i += 2) { if (A[i] < 0 || B[i] < 0) continue; const l = Math.max(la + A[i], lb + B[i]), r = Math.min(la + A[i + 1], lb + B[i + 1]); if (r >= l) { x0 = x0 == null ? l : Math.min(x0, l); x1 = x1 == null ? r : Math.max(x1, r); } }
        return x0 == null ? 0 : x1 - x0 + 1;
      };
      const shift = (q, d) => { const nx = Math.min(q.x0 + q.hi, Math.max(q.x0 + q.lo, q.o[1] + d)), mv = nx - q.o[1]; q.o[1] = nx; return mv; };
      const rows = new Map(); for (const q of P) { if (!rows.has(q.o[2])) rows.set(q.o[2], []); rows.get(q.o[2]).push(q); }
      for (const g of rows.values()) {
        if (g.length < 2) continue;
        const pairs = () => { const l = g.filter(q => !q.dead).sort((a, b) => a.o[1] - b.o[1]), out = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < Math.min(l.length, i + 4); j++) if (!exc(l[i].o[0], l[j].o[0])) out.push([l[i], l[j]]); return out; };
        for (let pass = 0; pass < 40; pass++) {
          let moved = false;
          for (const [a, b] of pairs()) { const need = ov(a, b) - 1; if (need <= 0) continue; const da = need >> 1; let got = da ? -shift(a, -da) : 0; got += shift(b, need - got); if (got !== need) got += -shift(a, -(need - got)); if (got) moved = true; }
          if (!moved) break;
        }
        for (;;) {
          const bad = pairs().find(([a, b]) => ov(a, b) > 1); if (!bad) break;
          const rank = q => (q.solid ? 1000 : 0) + q.cs.length; (rank(bad[0]) < rank(bad[1]) ? bad[0] : bad[1]).dead = true;
        }
      }
      for (const q of P) if (q.dead) { for (const c of q.cs) { this.used.delete(c); if (q.solid) this.B.delete(c); } this.objs.splice(this.objs.indexOf(q.o), 1); }
      this.stood = [];
    }
    putl(name, xl, ty, solid) { name = this.nm(name); return !!this.SM[name] && this.put(name, xl + ((Math.max(1, this.SM[name][4]) - 1) >> 1), ty, solid); }
    rug(name, tx, ty) { name = this.nm(name); if (this.SM[name] && this.f(tx, ty)) this.objs.push([name, tx * 16 + 8, ty * 16 + 16]); }
    hang(name, x, y) {
      name = this.nm(name);
      if (!this.SM[name] || this.f(x, y) || !this.f(x, y + 1)) return false;
      const wd = (this.SM[name][2] + 15) >> 4, x0 = x - ((wd - 1) >> 1);
      for (let c = x0; c < x0 + wd; c++) if (this.hung.has(K(c, y)) || this.f(c, y) || !this.f(c, y + 1)) return false;
      for (let c = x0; c < x0 + wd; c++) this.hung.add(K(c, y));
      this.objs.push([name, x * 16 + (wd % 2 ? 8 : 16), y * 16 + 16 - (WORLD.winLift[name] || 0)]);   // new windows hang clear of the floor line
      return true;
    }
    width(name) { name = this.nm(name); const m = this.SM[name]; return isHang(name) ? (m[2] + 15) >> 4 : Math.max(1, m[4]); }
    zone(z) { return Array.isArray(z) ? z : this.Z[z] || this.Z.main; }
    back(zone, names, y) {
      const [x0, y0, x1] = this.zone(zone); y = y == null ? y0 : y;
      const xs = []; for (let x = x0; x <= x1; x++) if (this.f(x, y) && !this.f(x, y - 1)) xs.push(x);
      names = names.map(n => this.nm(n)).filter(n => n && this.SM[n]);
      if (!xs.length || !names.length) return 0;
      const span = xs[xs.length - 1] - xs[0] + 1, sum = () => names.reduce((a, n) => a + this.width(n), 0);
      while (names.length && sum() > span) names.pop();
      const gap = (span - sum()) / (names.length + 1); let pos = xs[0] + gap, done = 0;
      for (const n of names) {
        const xl = Math.round(pos), wd = this.width(n);
        for (const d of [0, 1, -1]) { if (isHang(n) ? this.hang(n, xl + d + ((wd - 1) >> 1), y - 1) : this.putl(n, xl + d, y + Math.max(1, this.SM[n][5]) - 1)) { done++; break; } }
        pos += wd + gap;
      }
      return done;
    }
    side(zone, lr, names, ya, yb) {
      const [x0, y0, x1, y1] = this.zone(zone); ya = ya == null ? y0 + 1 : ya; yb = yb == null ? y1 : yb;
      names = names.map(n => this.nm(n)).filter(n => n && this.SM[n] && !isHang(n)).map(n => this.v(n, lr === 'L' ? 'e' : 'w'));
      if (!names.length) return 0;
      const tot = names.reduce((a, n) => a + Math.max(1, this.SM[n][5]), 0), gap = Math.max(0, (yb - ya + 1 - tot) / (names.length + 1)); let pos = ya + gap, done = 0;
      for (const n of names) {
        const fw = Math.max(1, this.SM[n][4]), fd = Math.max(1, this.SM[n][5]), xl = lr === 'L' ? x0 : x1 - fw + 1, ty = Math.round(pos) + fd - 1;
        for (const d of [0, 1, -1]) if (this.putl(n, xl, ty + d)) { done++; break; }
        pos += fd + gap;
      }
      return done;
    }
    grid(zone, name, sx, sy, chair, mx, my, nx, ny, max) {
      const [x0, y0, x1, y1] = this.zone(zone); name = this.nm(name);
      if (!this.SM[name]) return 0;
      const fw = Math.max(1, this.SM[name][4]), fd = Math.max(1, this.SM[name][5]), cd = chair ? 1 : 0;
      chair = chair ? this.v(chair, 'n') : null;              // chairs in front of a table are seen from behind
      nx = Math.min(nx, Math.max(0, Math.floor((x1 - x0 + 1 - 2 * mx - fw) / sx) + 1)); ny = Math.min(ny, Math.max(0, Math.floor((y1 - y0 + 1 - 2 * my - fd - cd) / sy) + 1));
      const ox = x0 + mx + Math.floor(((x1 - x0 + 1 - 2 * mx) - ((nx - 1) * sx + fw)) / 2), oy = y0 + my + Math.floor(((y1 - y0 + 1 - 2 * my) - ((ny - 1) * sy + fd + cd)) / 2);
      let n = 0;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        if (n >= max) return n;
        const xl = ox + i * sx, ty = oy + j * sy + fd - 1;
        if (this.putl(name, xl, ty)) { n++; if (chair) for (let k = 0; k < fw; k++) if (fw < 3 || k !== 1) this.put(chair, xl + k, ty + 1, false); }
      }
      return n;
    }
    corners(zone, names) {
      const [x0, y0, x1, y1] = this.zone(zone), at = [[x0, y1], [x1, y1], [x0, y0], [x1, y0]]; let done = 0;
      names.slice(0, 4).forEach((n, i) => { if (n && this.put(n, at[i][0], at[i][1])) done++; });
      return done;
    }
    shuffle(c) { for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; }
    sorted() { return [...this.F].sort((a, b) => a - b).map(k => [k % 64, k >> 6]); }
    scatter(names, n) {
      names = names.map(k => this.nm(k)).filter(k => this.SM[k]); if (!names.length) return 0;
      const c = this.shuffle(this.sorted().filter(([x, y]) => !this.used.has(K(x, y)) && !this.keep.has(K(x, y)) && (!this.f(x - 1, y) || !this.f(x + 1, y) || !this.f(x, y - 1))));
      let k = 0;
      for (const [x, y] of c) {
        if (k >= n) break;
        let nearB = false; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (this.B.has(K(x + dx, y + dy))) nearB = true;
        if (nearB && this.rnd() < 0.6) continue;
        const nm = names[k % names.length];
        if (Math.max(1, this.SM[nm][4]) === 1 && Math.max(1, this.SM[nm][5]) === 1 && this.put(nm, x, y)) k++;
      }
      return k;
    }
    walls(names, n) {
      names = names.map(k => this.nm(k)).filter(k => this.SM[k]);
      const c = this.shuffle(this.sorted().filter(([x, y]) => !this.f(x, y - 1) && !this.hung.has(K(x, y - 1))).map(([x, y]) => [x, y - 1]));
      let k = 0;
      for (const [x, y] of c) {
        if (k >= n || !names.length) break;
        if ([-2, -1, 1, 2].some(d => this.hung.has(K(x + d, y)))) continue;
        if (this.B.has(K(x, y + 1))) continue;               // not behind tall furniture
        if (this.hang(names[k % names.length], x, y)) k++;
      }
      return k;
    }
    // ── result ──
    done() {
      this.apart();
      const { w, h, D } = this, deco = new Uint16Array(w * h), block = new Uint8Array(w * h).fill(1), terr = new Uint8Array(w * h).fill(VOID), face = new Map();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (this.f(x, y)) continue; if (this.f(x, y + 1)) face.set(K(x, y), 'base'); else if (this.f(x, y + 2)) face.set(K(x, y), 'top'); }
      const tile = (f, x, y) => (D[f] != null ? f : f + Math.min(1, Math.floor(this.hh(x, y) * 2)));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = K(x, y), i = y * w + x;
        if (this.f(x, y)) {
          const nm = tile(this.fl.get(p) || this.floor, x, y), suf = (!this.f(x, y - 1) ? 's' : '') + (!this.f(x - 1, y) ? 'l' : '');
          deco[i] = suf && D[nm + '_' + suf] != null ? D[nm + '_' + suf] : D[nm]; block[i] = this.B.has(p) ? 1 : 0;
        } else if (face.has(p)) {
          const k = face.get(p);
          let win = this.windows && k === 'top' && (this.mat === 'plaster' || this.mat === 'white') && x % 4 === 2 && face.get(K(x - 1, y)) === 'top' && face.get(K(x + 1, y)) === 'top' && ![-1, 0, 1].some(d => this.hung.has(K(x + d, y + 1)));
          if (win) for (let yy = 0; yy < y; yy++) if (this.f(x, yy)) win = false;
          deco[i] = win ? D.w_window : D['w_' + this.mat + '_' + k];
        } else {
          let near = false; for (let dx = -1; dx <= 1 && !near; dx++) for (let dy = -1; dy <= 1; dy++) if (this.f(x + dx, y + dy) || face.has(K(x + dx, y + dy))) { near = true; break; }
          if (near) deco[i] = face.has(K(x, y + 1)) || D.w_capm == null ? D.w_cap : D.w_capm;
        }
      }
      for (const x of [this.ex - 1, this.ex]) { deco[(h - 1) * w + x] = D.f_mat; block[(h - 1) * w + x] = 0; }
      return { w, h, terr, deco, block, objs: this.objs, spawn: [this.ex, h - 2] };
    }
  }

  const clampInt = (v, a, b, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const baseNames = D => { const s = new Set(); for (const n of D.names) if (n.startsWith('i_')) s.add(n.replace(DIRS, '')); return s; };
  /** Hands the builder the tables of world.json it places by (called by build(); island.js calls it for its hand-made rooms). */
  function world(D) { WORLD.replace = (D && D.replace) || {}; WORLD.winLift = (D && D.winLift) || {}; WORLD.side = (D && D.side) || {}; }
  /** Makes any answer a valid recipe (unknown pieces and values are dropped); null when nothing usable is left. */
  function normalize(r, D) {
    if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
    if (r.recipe && typeof r.recipe === 'object') r = r.recipe;
    const known = baseNames(D), plan = PLANS.find(p => p.toLowerCase() === String(r.plan || '').toLowerCase());
    if (!plan && !Array.isArray(r.items)) return null;
    const out = { w: clampInt(r.w, 9, 27, 13), h: clampInt(r.h, 9, 19, 11), plan: plan || 'box', wall: WALLS.includes(r.wall) ? r.wall : 'plaster', floor: FLOORS.includes(r.floor) ? r.floor : 'f_wood', windows: r.windows !== false, items: [] };
    if (out.plan === 'cave') { out.wall = 'rockw'; out.windows = false; }
    if (typeof r.rug === 'string' && known.has(r.rug) && FLAT.some(f => r.rug.startsWith(f))) out.rug = r.rug;
    for (const it of Array.isArray(r.items) ? r.items.slice(0, 24) : []) {
      if (!it || typeof it.p !== 'string' || !known.has(it.p) || FLAT.some(f => it.p.startsWith(f))) continue;
      const at = ATS.includes(it.at) ? it.at : (isHang(it.p) ? 'wall' : 'back');
      const o = { p: it.p, at, n: clampInt(it.n, 1, 12, 1) };
      if (typeof it.zone === 'string' && /^[a-z]{1,8}\d?$/.test(it.zone)) o.zone = it.zone;
      if (it.chair) o.chair = true;
      out.items.push(o);
    }
    return out;
  }

  /** The room of a recipe. Never throws for a normalized recipe; a furniture-less room is the last resort. */
  function build(recipe, D, seed) {
    world(D);
    const SM = {}; D.names.forEach((n, i) => { SM[n] = D.ometa[i]; });
    const make = items => {
      const r = recipe, R = new Room(r.w, r.h, r.wall, r.floor, SM, D.decoIdx, seed >>> 0, r.windows), w = r.w, h = r.h, v = (seed >>> 3) % 2;
      switch (r.plan) {
        case 'L': R.L(Math.max(3, Math.floor(w / 3)), Math.max(2, Math.floor((h - 4) / 2)), v ? 'tl' : 'tr'); break;
        case 'alcove': R.alcove(Math.max(3, Math.min(w - 6, Math.floor(w / 2.4))), h >= 12 ? 3 : 2); break;
        case 'bays': R.bays(w >= 21 ? 3 : 2, h >= 12 ? 3 : 2, 1); break;
        case 'split': if (h >= 13) R.splith(3 + Math.max(3, Math.floor((h - 4) / 3)), Math.max(2, (w >> 1) - 1 + (v ? 2 : -3)), 2); else R.box(); break;
        case 'corners': R.octagon(Math.max(1, Math.min(3, Math.floor(Math.min(w, h) / 5)))); break;
        case 'cave': R.cave(); break;
        default: R.box();
      }
      R.exit();
      const groups = { };   // pieces that share a wall of a zone are spread together
      const zones = z => (z === 'bay' ? Object.keys(R.Z).filter(k => /^bay\d$/.test(k)) : [R.Z[z] ? z : 'main']);
      for (const it of items) {
        const hang = isHang(it.p), at = hang && it.at !== 'back' ? 'wall' : (!hang && it.at === 'wall' ? 'back' : it.at);
        if (at === 'back' || at === 'left' || at === 'right') { const zs = zones(it.zone || 'main'); for (let i = 0; i < it.n; i++) { const k = at + '|' + zs[i % zs.length]; (groups[k] = groups[k] || []).push(it.p); } }
      }
      for (const k of Object.keys(groups)) { const [at, z] = k.split('|'); if (at === 'back') R.back(z, groups[k]); else R.side(z, at === 'left' ? 'L' : 'R', groups[k]); }
      for (const it of items) {
        const hang = isHang(it.p), z = zones(it.zone || 'main')[0];
        if (it.at === 'center' && !hang) { const m = SM[it.p], fw = Math.max(1, m[4]), fd = Math.max(1, m[5]); R.grid(z, it.p, fw + 2, fd + (it.chair ? 3 : 2), it.chair ? 'i_chair' : null, 1, 1, 99, 99, it.n); }
        else if (it.at === 'corners' && !hang) R.corners(z, Array(Math.min(4, it.n)).fill(it.p));
        else if (it.at === 'scatter' && !hang) R.scatter([it.p], it.n);
      }
      for (const it of items) if (isHang(it.p) && it.at !== 'back') R.walls([it.p], it.n);
      if (recipe.rug) R.rug(recipe.rug, R.ex, r.h - 3);
      return R;
    };
    const check = R => { const free = R.F.size - R.B.size; return !R.B.has(K(R.ex, R.h - 2)) && R._reach(null).size === free; };
    let R = make(recipe.items || []);
    if (!check(R)) R = make([]);
    const M = R.done(), idx = {}; D.names.forEach((n, i) => { idx[n] = i; });
    const flat = n => (FLAT.some(f => n.startsWith(f)) ? 0 : 1);
    M.objs = M.objs.map(([n, x, y]) => [idx[n], x, y, flat(n)]).sort((a, b) => a[3] - b[3] || a[2] - b[2] || a[1] - b[1]).map(o => o.slice(0, 3));
    M.inside = true; M.places = []; M.exits = {};
    M.free = R.F.size - R.B.size;
    return M;
  }

  /** A sensible default recipe chosen from the name (used when the model gives none). */
  function fallback(name, wall) {
    const s = String(name || '').toLowerCase(), hsh = hashStr(s), pick = (...a) => a[hsh % a.length];
    const W = WALLS.includes(wall) ? wall : null, R = (o, items) => Object.assign({ w: 13, h: 11, plan: 'box', wall: W || 'plaster', floor: 'f_wood', windows: true, items }, o);
    const has = re => re.test(s);
    if (has(/tunnel|cellar|keller|basement|crypt|cave|höhle|grotto|vault|catacomb|sewer|mine|undercroft|passage|shaft/)) return R({ w: pick(17, 19, 21), h: 12, plan: has(/cave|höhle|grotto|mine/) ? 'cave' : 'bays', wall: has(/cave|höhle|grotto|mine/) ? 'rockw' : 'stone', floor: has(/cave|höhle|grotto|mine/) ? 'f_cave' : 'f_stone', windows: false }, [{ p: 'i_torch_in', at: 'wall', n: 4 }, { p: 'i_sacks', at: 'scatter', n: 3 }, { p: 'i_chest', at: 'corners', n: 1 }, { p: 'i_coil', at: 'scatter', n: 2 }]);
    if (has(/roof|dach|garden|garten|terrace|terrasse|balcon|balkon|courtyard|hof|deck|patio|greenhouse/)) return R({ w: pick(17, 19), h: 12, plan: 'corners', wall: W || 'stone', floor: 'f_stone', windows: false }, [{ p: 'i_plant', at: 'corners', n: 4 }, { p: 'i_plant', at: 'scatter', n: 5 }, { p: 'i_bench_in', at: 'back', n: 2 }, { p: 'i_vase', at: 'scatter', n: 2 }, { p: 'i_roundtable', at: 'center', n: 1 }]);
    if (has(/bed|dorm|room \d|zimmer|suite|quarters|cabin|bunk|schlaf/)) return R({ w: pick(11, 13), h: 10, plan: pick('box', 'alcove'), floor: pick('f_carpet_blue', 'f_wood', 'f_carpet_red'), rug: 'i_rug_blue' }, [{ p: pick('i_bed_blue', 'i_bed_red', 'i_bed_teal'), at: 'back', n: 1 }, { p: 'i_nightstand', at: 'back', n: 1 }, { p: 'i_wardrobe', at: 'back', n: 1 }, { p: 'i_desk', at: 'right', n: 1 }, { p: 'i_plant', at: 'corners', n: 1 }, { p: 'i_poster0', at: 'wall', n: 1 }, { p: 'i_window_curtain', at: 'wall', n: 1 }]);
    if (has(/office|büro|study|arbeitszimmer|archive|archiv|records|registry/)) return R({ w: 13, h: 11, wall: W || 'wood', floor: 'f_carpet_red' }, [{ p: 'i_books', at: 'back', n: 2 }, { p: 'i_filing', at: 'back', n: 1 }, { p: 'i_deskpc', at: 'center', n: 1, chair: true }, { p: 'i_plant', at: 'corners', n: 2 }, { p: 'i_painting1', at: 'wall', n: 1 }, { p: 'i_clock', at: 'wall', n: 1 }]);
    if (has(/stor|closet|lager|abstell|supply|locker|depot|attic|dachboden|shed|schuppen/)) return R({ w: 11, h: 10, wall: W || 'wood', floor: 'f_stone', windows: false }, [{ p: 'i_shelf_metal', at: 'back', n: 2 }, { p: 'i_sacks', at: 'scatter', n: 3 }, { p: 'i_chest', at: 'left', n: 1 }, { p: 'i_keg', at: 'scatter', n: 2 }, { p: 'i_lockers', at: 'right', n: 1 }]);
    if (has(/kitchen|küche|pantry|galley/)) return R({ w: 13, h: 10, floor: 'f_check' }, [{ p: 'i_kitchen', at: 'back', n: 1 }, { p: 'i_stove', at: 'back', n: 1 }, { p: 'i_fridge', at: 'back', n: 1 }, { p: 'i_table', at: 'center', n: 1, chair: true }, { p: 'i_sacks', at: 'scatter', n: 2 }]);
    if (has(/bath|bad|wash|shower|dusch|toilet|restroom|changing|umkleide/)) return R({ w: 11, h: 10, wall: 'white', floor: 'f_check', windows: false }, [{ p: 'i_sink', at: 'back', n: 2 }, { p: 'i_mirror', at: 'back', n: 1 }, { p: 'i_tub', at: 'left', n: 1 }, { p: 'i_towelrack', at: 'right', n: 1 }, { p: 'i_lockers', at: 'right', n: 1 }]);
    if (has(/lab|workshop|werkstatt|studio|atelier|forge|schmiede/)) return R({ w: 15, h: 11, wall: W || 'white', floor: 'f_check' }, [{ p: 'i_workbench', at: 'back', n: 1 }, { p: 'i_flasks', at: 'back', n: 1 }, { p: 'i_shelf_metal', at: 'left', n: 1 }, { p: 'i_table', at: 'center', n: 2 }, { p: 'i_toolwall', at: 'wall', n: 2 }, { p: 'i_stool', at: 'scatter', n: 2 }]);
    if (has(/hall|corridor|flur|gang|lobby|foyer|stair|treppe|landing/)) return R({ w: 19, h: 10, plan: 'bays', floor: 'f_check' }, [{ p: 'i_bench_in', at: 'back', zone: 'bay', n: 2 }, { p: 'i_plant', at: 'corners', n: 2 }, { p: 'i_notice', at: 'wall', n: 1 }, { p: 'i_painting2', at: 'wall', n: 2 }, { p: 'i_vase', at: 'scatter', n: 2 }]);
    return R({ w: pick(13, 15), h: 11, plan: pick('box', 'alcove', 'L') }, [{ p: pick('i_sofa_blue', 'i_sofa_red', 'i_sofa_teal'), at: 'back', n: 1 }, { p: 'i_lowshelf', at: 'back', n: 1 }, { p: 'i_roundtable', at: 'center', n: 1 }, { p: 'i_armchair_blue', at: 'left', n: 1 }, { p: 'i_plant', at: 'corners', n: 2 }, { p: 'i_floorlamp', at: 'scatter', n: 1 }, { p: 'i_painting0', at: 'wall', n: 2 }]);
  }

  /** The furniture catalogue as one compact text: name(width x depth in cells); wall pieces separately. */
  function catalogue(D) {
    const std = [], hang = [], rugs = [];
    for (const n of [...baseNames(D)].sort()) { const m = D.ometa[D.names.indexOf(n)]; if (FLAT.some(f => n.startsWith(f))) rugs.push(n); else if (isHang(n)) hang.push(n); else std.push(n + '(' + Math.max(1, m[4]) + 'x' + Math.max(1, m[5]) + ')'); }
    return { standing: std.join(' '), wall: hang.join(' '), rugs: rugs.join(' ') };
  }

  window.CalderaRooms = { build, world, normalize, fallback, catalogue, hashStr, PLANS, WALLS, FLOORS, ATS, Room };
})();
