// Kartenzustände: Dinge auf einer Karte, die von einem Story-Flag abhängen (z. B. Umbra House: Baustelle oder fertig restauriert).
//
// Daten (world.json, vom Kartengenerator: academy/tools/mapgen/w7_aussen.py, export.py):
//   maps[<karte>].states = { "<flag>": { drop: [[sprite, x, y] …], add: [[sprite, x, y] …], free: [[tx, ty] …], shut: [[tx, ty] …] } }
// Ist S.flags[<flag>] gesetzt, verschwinden die Objekte in `drop`, die in `add` kommen dazu, die Zellen in `free` werden begehbar,
// die in `shut` gesperrt. Wird das Flag wieder gelöscht, kehrt alles zurück. Sind mehrere Flags einer Karte gesetzt, gelten sie in
// der Reihenfolge der Daten (der spätere Zustand gewinnt, wo beide dasselbe Ding ersetzen). Türen, Orte und Spots ändern sich nie; der Generator
// stellt sicher, dass in beiden Zuständen alles erreichbar bleibt.
//
// Umschalten:
//   • aus der Story: einfach das Flag setzen (z. B. per Effekt { flags: ['umbra_restored'] }); diese Datei merkt es selbst
//     (sie vergleicht zweimal je Sekunde die Flags mit dem zuletzt gezeigten Stand — kein Aufruf nötig).
//   • von Hand (Konsole, Tests):  ppMapStates.set('umbra_restored', true)   bzw. false;  ppMapStates.sync() gleicht sofort ab.
//   • Der Flag-Name steht nur im Generator (w7_aussen.UMBRA_FLAG) und kommt mit world.json hierher; hier ist nichts fest verdrahtet.
// Standard ohne Flag: die Karte, wie world.json sie enthält (Umbra House = Baustelle).
(function () {
  'use strict';
  const on = {};                                   // karte -> { flag: true } was gerade angewandt ist
  let world = null, lastD = null;
  (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => { world = D; return D; });
  const flagsNow = () => { try { return (typeof S !== 'undefined' && S && S.flags) || null; } catch (e) { return null; } };   // S, CMAP: Spielzustand und Karte (_tail.html)
  const mapNow = () => { try { return (typeof CMAP !== 'undefined' && CMAP) || null; } catch (e) { return null; } };
  const bytesOf = (v) => { if (typeof v !== 'string') return v; const s = atob(v), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  // Ein Zustand wird angewandt und merkt sich, was er wirklich verändert hat (entfernte Objekte, frühere Zellwerte); genau das
  // nimmt er beim Abschalten zurück. So können mehrere Zustände dasselbe Ding ersetzen (Arena: leer → Duell → volles Haus).
  function put(m, st) {
    const B = bytesOf(m.block).slice(), w = m.w, gone = [], cells = [];
    m.objs = m.objs.filter(o => { const t = st.drop.some(d => same(d, o)); if (t) gone.push(o); return !t; });
    const added = st.add.filter(g => !m.objs.some(o => same(g, o))).map(g => g.slice());
    m.objs = m.objs.concat(added);
    for (const c of st.free) { cells.push([c[1] * w + c[0], B[c[1] * w + c[0]]]); B[c[1] * w + c[0]] = 0; }
    for (const c of st.shut) { cells.push([c[1] * w + c[0], B[c[1] * w + c[0]]]); B[c[1] * w + c[0]] = 1; }
    m.block = B;
    return { gone, added, cells };
  }
  function take(m, rec) {
    const B = bytesOf(m.block).slice();
    m.objs = m.objs.filter(o => !rec.added.some(a => same(a, o))).concat(rec.gone.filter(g => !m.objs.some(o => same(g, o))));
    for (let i = rec.cells.length - 1; i >= 0; i--) B[rec.cells[i][0]] = rec.cells[i][1];
    m.block = B;
  }
  function sync() {
    const C = mapNow(), F = flagsNow(), D = (C && C.D) || world;
    if (!C || !F || !D || !D.maps) return false;
    if (D !== lastD) { lastD = D; for (const k of Object.keys(on)) delete on[k]; }   // neu geladene Welt: nichts ist angewandt
    let changed = false;
    for (const id of Object.keys(D.maps)) {
      const m = D.maps[id]; if (!m || !m.states) continue;
      const cur = on[id] || (on[id] = { order: [], rec: {} }), keys = Object.keys(m.states);
      const want = keys.filter(f => !!F[f]);
      if (want.length === cur.order.length && want.every((f, i) => f === cur.order[i])) continue;
      // alles Angewandte in umgekehrter Reihenfolge zurücknehmen, dann die gesetzten Flags in der Reihenfolge der Daten anwenden:
      // der spätere Zustand gewinnt (w7_arena.states: arena_crowd nach arena_live), gleich in welcher Reihenfolge geschaltet wurde
      for (let i = cur.order.length - 1; i >= 0; i--) take(m, cur.rec[cur.order[i]]);
      cur.rec = {}; cur.order = [];
      for (const f of want) { cur.rec[f] = put(m, m.states[f]); cur.order.push(f); }
      changed = true;
      if (C.addMap) C.addMap(id, m);               // die Engine baut die Karte neu auf (auch wenn der Spieler gerade dort steht)
    }
    return changed;
  }
  window.ppMapStates = {
    sync,
    set(flag, v) { const F = flagsNow(); if (!F) return false; if (v) F[flag] = true; else delete F[flag]; return sync(); },
    active: () => { const r = {}; for (const k of Object.keys(on)) { r[k] = {}; for (const f of on[k].order) r[k][f] = true; } return r; },
  };
  setInterval(sync, 500);
})();
