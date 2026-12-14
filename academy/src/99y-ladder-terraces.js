<script>/* 99y-ladder-terraces.js */
// Zweite Ranglisten-Tafel auf dem Vorplatz der Duel Terraces (campus_west): dieselbe Tafel (Sprite ladder_board aus
// 50-orientation.js) und dieselbe Stelle (Szene lad_board des Ladder-Moduls 50l-ladder.js, ab Tag 3) wie am Uhrturm des Quad.
// Die Zellen wählt und prüft der Kartengenerator (tools/mapgen/c5_plan.py › ladder, world.json › c5.ladder: Karte, linke Zelle x, y):
// frei, keine Figurenzelle, kein Weg abgeschnitten. Nichts vom Ladder-Modul wird nachgebaut; ohne Tafel-Sprite oder Zellen bleibt
// diese Datei ohne Wirkung. Muss nach 50-orientation.js laden (die Tafel wird dort gezeichnet).
if (typeof window !== "undefined") {
  let LT_AT = null;                                        // [Karte, x, y] sobald die Tafel steht
  window.ppWorldPatches = window.ppWorldPatches || [];
  window.ppWorldPatches.push((D) => {
    const at = D && D.c5 && D.c5.ladder, m = at && at.length === 3 && D.maps && D.maps[at[0]];
    if (!m || D.__ladderBoard2 || !Array.isArray(m.objs)) return D;
    const i = D.names.indexOf("ladder_board"); if (i < 0) return D;
    D.__ladderBoard2 = true;
    const x = at[1], y = at[2];
    m.objs.push([i, (x + 1) * 16, y * 16 + 16]);
    const str = typeof m.block === "string", B = str ? Uint8Array.from(atob(m.block), (ch) => ch.charCodeAt(0)) : Uint8Array.from(m.block);
    B[y * m.w + x] = 1; B[y * m.w + x + 1] = 1;
    if (str) { let t = ""; for (let k = 0; k < B.length; k++) t += String.fromCharCode(B[k]); m.block = btoa(t); } else m.block = B;
    LT_AT = [at[0], x, y];
    return D;
  });
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!LT_AT || !st || st.day < 3) return [];
    return [{ id: "terraces:lad_board", label: "The ladder board", map: LT_AT[0], tx: LT_AT[1] + 1, ty: LT_AT[2] + 1, lid: "duel_terraces", action: { id: "lad_board", scene: "lad_board" } }];
  });
}
</script>
