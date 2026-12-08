// Sprites der Inselfiguren, die noch keinen hatten (Spielgestalter 8.12.2026: „Für fehlende Figuren bitte Dummy-Sprites anlegen“),
// Erweiterung von tools/town-sprites.js: senna, morwenna, ilse, halvard, greer, runa, cormac, linnea, barnaby.
// Aussehen nach der Bibel (cast.CAST.<id>.look). Alle Farben rastet town-sprites.js auf die Palette ein.
'use strict';
module.exports = ({ SKIN }) => ({
  FIG: {
    // kurz geschorenes, salzgebleichtes Haar, Brillenränder um die Augen, Bademantel über dem Badeanzug, Stoppuhr an der Schnur
    senna: { head: "short", hair: "#e8dcb0", skin: SKIN.tan, body: "coat", T: "#e8e0d0", U: "#2a5a8a", A: "#e8e0d0", K: SKIN.tan, P: SKIN.tan, W: "#3a6ea8",
      px: [[3, 7, "#c8906a"], [10, 7, "#c8906a"], [6, 19, "#f2c230"], [6, 18, "#1e1e24"], [6, 17, "#1e1e24"]] },
    // stämmig, windrot, Tweedmantel mit Bindegarn gegürtet, Hirtenstab (größer als sie)
    morwenna: { head: "bun", hair: "#c8c8d0", skin: SKIN.light, body: "coat", T: "#6e5a3a", U: "#5a4a30", A: "#6e5a3a", K: SKIN.light, P: "#4a4a58", W: "#3a2a20", G: "#e8c870",
      px: [[5, 10, "#e08a7a"], [8, 10, "#e08a7a"], [13, 4, "#8a6a40"], [13, 5, "#8a6a40"], [12, 3, "#8a6a40"], [12, 2, "#8a6a40"], [13, 6, "#8a6a40"], [13, 7, "#8a6a40"], [13, 8, "#8a6a40"],
        [13, 9, "#8a6a40"], [13, 10, "#8a6a40"], [13, 11, "#8a6a40"], [13, 12, "#8a6a40"], [13, 13, "#8a6a40"], [13, 14, "#8a6a40"], [13, 15, "#8a6a40"], [13, 16, "#8a6a40"],
        [13, 17, "#8a6a40"], [13, 18, "#8a6a40"], [13, 19, "#8a6a40"], [13, 20, "#8a6a40"], [13, 21, "#8a6a40"], [13, 22, "#8a6a40"], [13, 23, "#8a6a40"], [13, 24, "#8a6a40"]] },
    // dünn, Farbspritzer auf dem Männerhemd, Strohhut mit Brandloch in der Krempe
    ilse: { head: "hat", hair: "#8a6a4a", skin: SKIN.light, X: "#e8c870", body: "shirt", T: "#e8e8f0", A: "#e8e8f0", K: SKIN.light, P: "#5a6a8a", W: "#3a2a20",
      px: [[3, 4, "#1a1420"], [4, 15, "#3a8a4a"], [9, 17, "#c02a2a"], [6, 19, "#3a6ea8"], [10, 14, "#f2c230"], [3, 20, "#c02a2a"]] },
    // groß, weißer Bart, Lotsenmütze, dunkelblaue Joppe bis oben zugeknöpft, Bleistift hinter dem Ohr
    halvard: { head: "cap", hair: "#f0f0f0", skin: SKIN.light, X: "#1e2a4a", beard: "full", B: "#f0f0f0", body: "coat", T: "#1e2a4a", U: "#1e2a4a", A: "#1e2a4a", K: SKIN.light, P: "#2a2a34", W: "#1e1e24", tall: 2,
      px: [[6, 2, "#f2c230"], [7, 2, "#f2c230"], [2, 6, "#f2c230"], [6, 15, "#f2c230"], [6, 17, "#f2c230"], [6, 19, "#f2c230"]] },
    // klein, drahtig, kurzes Silberhaar, Kopfhörer um den Hals, ärmellose Fleeceweste voller Signalflaggen-Anstecker
    greer: { head: "short", hair: "#c8c8d0", skin: SKIN.light, body: "vest", T: "#5a7a5a", U: "#3a4a3a", A: SKIN.light, K: SKIN.light, P: "#3a3a48", W: "#2a2228", short: 1,
      px: [[3, 13, "#1e1e24"], [10, 13, "#1e1e24"], [4, 13, "#3a3a42"], [9, 13, "#3a3a42"], [4, 15, "#f2c230"], [5, 15, "#3a6ea8"], [9, 16, "#c02a2a"], [8, 16, "#f0f0f0"], [4, 17, "#c02a2a"]] },
    // kantig, sonnenverbrannt, Feldweste mit Probenbeuteln, Geologenhammer, Schutzhelm mit Sprung, Stiefel grau vor Asche
    runa: { head: "cap", hair: "#8a5a3a", skin: SKIN.mid, X: "#f2c230", body: "vest", T: "#c8b88a", U: "#8a7a5a", A: "#c8b88a", K: SKIN.mid, P: "#4a5a3a", W: "#8a8a96", boots: true,
      px: [[6, 1, "#1a1420"], [7, 2, "#1a1420"], [5, 9, "#e08a7a"], [8, 9, "#e08a7a"], [3, 16, "#e8dcc8"], [10, 16, "#e8dcc8"], [11, 22, "#a8a8b0"], [12, 22, "#a8a8b0"], [11, 23, "#6e5a3a"]] },
    // bärtig, breite Brust, grüner Ranger-Pullover mit Lederflicken, Stempel an der Schnur
    cormac: { head: "short", hair: "#8a4a2a", skin: SKIN.light, beard: "full", B: "#8a4a2a", body: "shirt", T: "#2a5a2a", A: "#2a5a2a", K: SKIN.light, P: "#4a3a2a", W: "#3a2a20",
      px: [[1, 18, "#6e4a2a"], [12, 18, "#6e4a2a"], [6, 14, "#c8b88a"], [6, 15, "#c8b88a"], [6, 16, "#6e4a2a"], [7, 16, "#6e4a2a"]] },
    // groß, gebräunt, Wathose bis zur Brust, Anglerweste voller Fliegen
    linnea: { head: "bob", hair: "#c89a5a", skin: SKIN.tan, body: "overalls", T: "#6e7a5a", U: "#3a4a3a", A: "#e8e0d0", K: SKIN.tan, P: "#3a4a3a", W: "#3a4a3a",
      px: [[4, 14, "#c02a2a"], [9, 14, "#f2c230"], [4, 16, "#3a6ea8"], [9, 16, "#c02a2a"], [5, 15, "#f2c230"]] },
    // klein, ordentlich, Eisenbahnermütze, Weste mit Uhrkette und Messing-Torschlüssel
    barnaby: { head: "cap", hair: "#c8c8d0", skin: SKIN.light, X: "#2a2a34", beard: "stache", B: "#c8c8d0", body: "vest", T: "#2a2a34", U: "#6e2a2a", A: "#e8e8f0", K: SKIN.light, P: "#2a2a34", W: "#1e1e24", short: 1,
      px: [[6, 2, "#f2c230"], [4, 17, "#f2c230"], [5, 18, "#f2c230"], [6, 18, "#f2c230"], [7, 17, "#f2c230"], [9, 18, "#d8a020"], [10, 19, "#d8a020"]] },
  },
});
