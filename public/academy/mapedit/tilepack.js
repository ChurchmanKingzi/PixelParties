// Tileset-Packer der Academy-Karten (Browser und Node, eine Quelle).
//
// Ein Tileset ist das Objektblatt EINER Karte: nur die Sprites, die diese Karte zeigt (plus ihre Begleitbilder), neu gepackt –
// statt der gruppenweisen Blätter in world.json (tools/mapgen/sheets.py), von denen eine Karte bis zu vier laden muss.
// Dieselbe Rechnung läuft im Karten-Editor (Browser: Leinwand) und im Stapelwerkzeug (Node + Python: tools/mapedit/build-tilesets.js).
//
//   Fassungen eines Blatts:  ''  = Nachmittag, p0 p1 p3 p4 = andere Tageszeiten (Schatten, Farben), in_dusk / in_night = Räume ohne Licht.
//   Außenkarten (und das Schiff) brauchen p0 p1 '' p3 p4, Innenräume '' in_dusk in_night (engine.js lookOf). Die Raumfassungen
//   teilen die Anordnung der Nachmittagsfassung (wie in den Gruppenblättern).
//
// Tileset-Datei  assets/map/ts/<karte>.json:
//   { v: 1, id, outdoor, w: 2048, h: { <Fassung>: Höhe }, obj: [Spritenamen, die der Nutzer gewählt hat], dep: [Begleitbilder, automatisch],
//     bg: { terrain: [Namen], tiles: [Namen aus world.json › decoIdx] },
//     rows: { <Fassung>: { <Spritenummer>: Zeile wie world.json › ometa/ometaP, [11] = 0 (die Engine setzt die Blattnummer) } } }
//   Das Blatt selbst: assets/map/ts/<karte>.png (Nachmittag) und <karte>_<Fassung>.png.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PpTilePack = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const WIDTH = 2048, GAP = 1;
  const PHASE_V = ['p0', 'p1', '', 'p3', 'p4'];
  const OUT_V = ['p0', 'p1', '', 'p3', 'p4'], IN_V = ['', 'in_dusk', 'in_night'];
  const DIRS = /_(sw|w|nw|n|ne|e|se)$/;

  const versionsOf = outdoor => (outdoor ? OUT_V : IN_V).slice();
  const fileOf = (id, v) => id + (v ? '_' + v : '') + '.png';

  /** Zeile des Sprites i in Fassung v aus den Weltdaten (Raumfassungen: Anordnung des Nachmittags). */
  function legacyRow(D, i, v) {
    const p = PHASE_V.indexOf(v);
    if (D.ometaP) return D.ometaP[p >= 0 ? p : 2][i];
    return D.ometa[i];
  }
  /** Name der Quelldatei (Gruppenblatt) eines Sprites in Fassung v */
  const sheetFile = (D, row, v) => 'obj_' + D.sheets[row[11]].id + (v ? '_' + v : '') + '.png';

  /** Begleitbilder eines Sprites (Fahnentuch, Tribünen, Brunnenstrahlen …): world.json-Namen mit „<name>~…“ und die Brunnenscheiben. */
  function companions(D, names) {
    const byName = D._byName || (D._byName = new Map(D.names.map((n, i) => [n, i])));
    const comp = D._comp || (D._comp = (() => {
      const m = new Map();
      D.names.forEach((n, i) => { const k = n.indexOf('~'); if (k > 0) { const b = n.slice(0, k); if (!m.has(b)) m.set(b, []); m.get(b).push(i); } });
      return m;
    })());
    const out = new Set();
    for (const n of names) {
      for (const i of comp.get(n) || []) out.add(i);
      if (n === 'fountain') D.names.forEach((q, i) => { if (/^fount_s\d$/.test(q)) out.add(i); });
    }
    return [...out];
  }

  /** Alle Sprites, die eine Karte zeigt: Objekte und Zustände (drop/add). → Menge von Spritenummern */
  function usedIdx(m, byName) {
    const s = new Set();
    for (const o of m.objs || []) s.add(o[0]);
    for (const st of Object.values(m.states || {})) for (const o of (st.drop || []).concat(st.add || [])) s.add(o[0]);
    // Sprites, die Events zeigen oder erzeugen (Aussehen „Objekt“, Befehle „Objekt erzeugen“ / „Aussehen ändern“): Namen -> Nummern (byName: Map Name -> Nummer)
    if (byName && (m.events || []).length) {
      const add = n => { const i = byName.get(n); if (i != null) s.add(i); };
      const walk = cmds => { for (const c of cmds || []) { if (!c) continue;
        if (c.t === 'spawn' && c.what !== 'event' && c.name) add(c.name);
        if (c.t === 'evctl' && c.look && c.look.k === 'sprite' && c.look.name) add(c.look.name);
        walk(c.then); walk(c.else); walk(c.win); walk(c.lose); for (const o of c.opts || []) walk(o.cmds); } };
      for (const e of m.events) { if (e.look && e.look.k === 'sprite' && e.look.name) add(e.look.name); for (const pg of e.pages || []) walk(pg.cmds); }
    }
    if (byName && byName.nBase != null) for (const i of [...s]) if (i >= byName.nBase) s.delete(i);   // Laufzeit-Sprites (Editor) brauchen kein Tileset
    return s;
  }

  /** Terrain-Namen und Bodenkacheln (Namen) einer Karte */
  function bgOf(D, m) {
    const bytes = b => typeof b === 'string' ? (typeof atob === 'function' ? Uint8Array.from(atob(b), c => c.charCodeAt(0)) : new Uint8Array(Buffer.from(b, 'base64'))) : b;
    const terr = bytes(m.terr), deco = typeof m.deco === 'string' ? new Uint16Array(bytes(m.deco).buffer.slice(0)) : m.deco;
    const inv = D._decoName || (D._decoName = Object.fromEntries(Object.entries(D.decoIdx).map(([n, k]) => [k, n])));
    const tn = new Set(), dn = new Set();
    for (let i = 0; i < terr.length; i++) tn.add(D.terrains[terr[i]]);
    for (let i = 0; i < deco.length; i++) if (deco[i] && inv[deco[i]]) dn.add(inv[deco[i]]);
    return { terrain: [...tn].filter(x => x && x !== 'void').sort((a, b) => D.terrains.indexOf(a) - D.terrains.indexOf(b)), tiles: [...dn].sort() };
  }

  /**
   * Anordnung eines Tilesets in einer Fassung.
   * idxs: Spritenummern; Rückgabe { h, rows: { idx: Zeile }, blits: [{ idx, k: 'o'|'q', src: [x, y, w, h], file, dst: [x, y] }] }
   * Stücke je Sprite: das Bild selbst (o) und, wenn die Zeile eins hat, sein Schlagschatten (q = Zeile[13]).
   */
  function layout(D, idxs, v, W) {
    W = W || WIDTH;
    const lay = v === 'in_dusk' || v === 'in_night' ? '' : v;      // Raumfassungen: Anordnung des Nachmittags
    const parts = [];
    for (const i of idxs) {
      const r = legacyRow(D, i, lay);
      if (!r) continue;
      parts.push({ idx: i, k: 'o', w: r[2], h: r[3], src: [r[0], r[1], r[2], r[3]], file: sheetFile(D, r, v) });
      if (r[13]) parts.push({ idx: i, k: 'q', w: r[13][2], h: r[13][3], src: [r[13][0], r[13][1], r[13][2], r[13][3]], file: sheetFile(D, r, v) });
    }
    parts.sort((a, b) => b.h - a.h || b.w - a.w || a.idx - b.idx || (a.k < b.k ? -1 : 1));
    let x = 0, y = 0, shelf = 0;
    for (const p of parts) {
      if (x + p.w > W) { x = 0; y += shelf + GAP; shelf = 0; }
      p.dst = [x, y]; x += p.w + GAP; shelf = Math.max(shelf, p.h);
    }
    const H = Math.max(1, y + shelf);
    const rows = {};
    for (const p of parts) {
      const base = legacyRow(D, p.idx, lay);
      const r = rows[p.idx] || (rows[p.idx] = base.slice());
      r[11] = 0;
      if (p.k === 'o') { r[0] = p.dst[0]; r[1] = p.dst[1]; }
      else { const q = base[13]; r[13] = [p.dst[0], p.dst[1], q[2], q[3], q[4], q[5]]; }
    }
    return { h: H, rows, blits: parts.map(p => ({ idx: p.idx, k: p.k, src: p.src, file: p.file, dst: p.dst })) };
  }

  /**
   * Das ganze Tileset einer Karte (alles außer den Bildpunkten): Auswahl → Datei ts/<id>.json plus die Aufträge zum Zusammensetzen.
   * obj: gewählte Sprites (Namen oder Nummern); fehlende Begleitbilder kommen von selbst dazu.
   */
  function build(D, id, outdoor, obj, bg) {
    const byName = D._byName || (D._byName = new Map(D.names.map((n, i) => [n, i])));
    const num = n => typeof n === 'number' ? n : byName.get(n);
    const chosen = [...new Set(obj.map(num).filter(i => i != null))].sort((a, b) => a - b);
    const cn = chosen.map(i => D.names[i]);
    const dep = companions(D, cn).filter(i => chosen.indexOf(i) < 0).sort((a, b) => a - b);
    const all = chosen.concat(dep);
    const ts = { v: 1, id, outdoor: !!outdoor, w: WIDTH, h: {}, obj: cn, dep: dep.map(i => D.names[i]), bg: bg || { terrain: [], tiles: [] }, rows: {} };
    const jobs = {};
    for (const v of versionsOf(outdoor)) {
      const L = layout(D, all, v);
      ts.h[v] = L.h; jobs[v] = { file: fileOf(id, v), w: WIDTH, h: L.h, blits: L.blits };
      if (v !== 'in_dusk' && v !== 'in_night') ts.rows[v] = L.rows;
    }
    return { ts, jobs };
  }

  return { WIDTH, PHASE_V, DIRS, versionsOf, fileOf, legacyRow, sheetFile, companions, usedIdx, bgOf, layout, build };
});
