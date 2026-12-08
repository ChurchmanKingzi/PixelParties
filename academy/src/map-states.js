// Kartenzustände: Dinge auf einer Karte, die von einem Story-Flag abhängen (z. B. Umbra House: Baustelle oder fertig restauriert).
//
// Daten (world.json, vom Kartengenerator: academy/tools/mapgen/w7_aussen.py, export.py):
//   maps[<karte>].states = { "<flag>": { drop: [[sprite, x, y] …], add: [[sprite, x, y] …], free: [[tx, ty] …], shut: [[tx, ty] …] } }
// Ist S.flags[<flag>] gesetzt, verschwinden die Objekte in `drop`, die in `add` kommen dazu, die Zellen in `free` werden begehbar,
// die in `shut` gesperrt. Wird das Flag wieder gelöscht, kehrt alles zurück. Türen, Orte und Spots ändern sich nie; der Generator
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
  function apply(m, st, want) {
    const B = bytesOf(m.block).slice(), w = m.w;
    const take = want ? st.drop : st.add, give = want ? st.add : st.drop, open = want ? st.free : st.shut, shut = want ? st.shut : st.free;
    m.objs = m.objs.filter(o => !take.some(t => same(t, o))).concat(give.filter(g => !m.objs.some(o => same(g, o))).map(g => g.slice()));
    for (const c of open) B[c[1] * w + c[0]] = 0;
    for (const c of shut) B[c[1] * w + c[0]] = 1;
    m.block = B;
  }
  function sync() {
    const C = mapNow(), F = flagsNow(), D = (C && C.D) || world;
    if (!C || !F || !D || !D.maps) return false;
    if (D !== lastD) { lastD = D; for (const k of Object.keys(on)) delete on[k]; }   // neu geladene Welt: nichts ist angewandt
    let changed = false;
    for (const id of Object.keys(D.maps)) {
      const m = D.maps[id]; if (!m || !m.states) continue;
      const cur = on[id] || (on[id] = {});
      for (const flag of Object.keys(m.states)) {
        const want = !!F[flag]; if (want === !!cur[flag]) continue;
        apply(m, m.states[flag], want); cur[flag] = want; changed = true;
        if (C.addMap) C.addMap(id, m);             // die Engine baut die Karte neu auf (auch wenn der Spieler gerade dort steht)
      }
    }
    return changed;
  }
  window.ppMapStates = {
    sync,
    set(flag, v) { const F = flagsNow(); if (!F) return false; if (v) F[flag] = true; else delete F[flag]; return sync(); },
    active: () => JSON.parse(JSON.stringify(on)),
  };
  setInterval(sync, 500);
})();
