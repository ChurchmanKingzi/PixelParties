// Sprites der Runde-7-Figuren von Werft, Zollhaus und Außenküste (96-shipyard.js, 96-outer.js), Erweiterung von tools/town-sprites.js:
//   dunstan (Bootsbauer), kerensa (Zöllnerin), jory (Hobs jüngerer Bruder, Blaues Bootshaus), maud (Vogelwartin, flüstert),
//   edda (Imkerin), finnian (ihr Neffe und Lehrling), odhran (Angler auf der Mole).
// Aussehen nach der Bibel (cast.CAST.<id>.look). Alle Farben rastet town-sprites.js auf die Palette ein.
'use strict';
module.exports = ({ SKIN }) => ({
  FIG: {
    // Schiebermütze, Marine-Strickpullover unter der Lederschürze, grauer gestutzter Bart, Zimmermannsbleistift hinterm Ohr, Hobelspäne
    dunstan: { head: "cap", hair: "#9a9aa2", skin: SKIN.tan, X: "#2a3a6a", beard: "trim", B: "#a8a8b0", body: "apron", T: "#1e2a4a", U: "#6e4a2a", A: "#1e2a4a", K: SKIN.tan,
      P: "#3a3a42", W: "#2a2018", tall: 1, sleevesUp: 17, boots: true,
      px: [[12, 5, "#f2c230"], [12, 6, "#c02a2a"], [3, 20, "#e8c870"], [9, 22, "#e8c870"], [5, 24, "#e8c870"]] },
    // Dutt mit Stift, dunkelblauer Uniformrock mit Messingknöpfen, kleine Messingwaage in der Hand, Brille an der Kette
    kerensa: { head: "bun", hair: "#2a2020", skin: SKIN.light, body: "coat", T: "#1e2a4a", U: "#2a3a6a", A: "#1e2a4a", P: "#2a2a34", W: "#1e1e24", tall: 1,
      px: [[7, 0, "#f2c230"], [3, 7, "#c8c8d0"], [10, 7, "#c8c8d0"], [5, 15, "#d8a020"], [5, 17, "#d8a020"], [8, 15, "#d8a020"], [8, 17, "#d8a020"],
        [12, 20, "#f2c230"], [11, 21, "#d8a020"], [12, 21, "#f2c230"], [13, 21, "#d8a020"], [11, 22, "#f2c230"], [13, 22, "#f2c230"]] },
    // rote Wollmütze, blauer Fischerkittel mit Farbflecken, weißer Schnurrbart (wie Hob, nur ohne Bart), Schlüsselbund ohne Schlüssel
    jory: { head: "cap", hair: "#f0f0f0", skin: SKIN.mid, X: "#c02a2a", beard: "stache", B: "#f8f8f8", body: "coat", T: "#3a6ea8", U: "#2a5a8a", A: "#3a6ea8", P: "#2a3a4a", W: "#1e1e24",
      px: [[4, 17, "#f0f0f0"], [9, 19, "#f2c230"], [6, 21, "#f0f0f0"], [1, 21, "#a8a8b0"], [2, 22, "#a8a8b0"]] },
    // Sonnenhut, Khaki-Jacke mit vielen Taschen, Fernglas vor der Brust, Notizbuch, klein und schmal
    maud: { head: "hat", hair: "#9a9aa2", skin: SKIN.pale, X: "#8a8a6a", body: "coat", T: "#8a8a6a", U: "#6e6a4a", A: "#8a8a6a", P: "#4a4a3a", W: "#6e4a2a", short: 1, boots: true,
      px: [[5, 14, "#1a1420"], [6, 14, "#3a3a42"], [7, 14, "#3a3a42"], [8, 14, "#1a1420"], [5, 15, "#3a3a42"], [8, 15, "#3a3a42"], [3, 17, "#6e6a4a"], [10, 17, "#6e6a4a"],
        [12, 19, "#e8e0c0"], [12, 20, "#e8e0c0"]] },
    // weißer Hut mit Schleier, weißer Imkerkittel, Rauchapparat in der Hand, Biene auf der Schulter
    edda: { head: "hat", hair: "#c8b070", skin: SKIN.light, X: "#f4f4f4", body: "coat", T: "#f4f0e8", U: "#e8e0d0", A: "#f4f0e8", P: "#6e6a4a", W: "#2a2018", boots: true,
      px: [[2, 6, "#e8e8e8"], [11, 6, "#e8e8e8"], [2, 7, "#e8e8e8"], [11, 7, "#e8e8e8"], [11, 13, "#f2c230"], [12, 13, "#1a1420"],
        [12, 20, "#a8a8b0"], [12, 21, "#8a8a96"], [13, 19, "#c8c8d0"], [12, 22, "#8a8a96"]] },
    // rote Locken, senfgelbes Hemd, dicke Lederhandschuhe, Sommersprossen
    finnian: { head: "curls", hair: "#c0501a", skin: SKIN.pale, body: "shirt", T: "#d8a020", A: "#d8a020", K: "#8a5a2a", P: "#3a4a3a", W: "#2a2018",
      px: [[4, 6, "#e08a7a"], [5, 6, "#a8754f"], [9, 6, "#a8754f"], [10, 6, "#e08a7a"], [5, 9, "#e08a7a"]] },
    // grüner Anglerhut mit Fliegen, grüne Wachsjacke, großer rotgrauer Schnauzbart, Gummistiefel, Rute über der Schulter
    odhran: { head: "hat", hair: "#a8a8b0", skin: SKIN.light, X: "#3a6a3a", beard: "bigstache", B: "#c0501a", body: "coat", T: "#3a5a3a", U: "#2a4a2a", A: "#3a5a3a", P: "#3a3a42", W: "#2a5a2a", boots: true, tall: 1,
      px: [[4, 1, "#c02a2a"], [6, 2, "#f2c230"], [12, 13, "#6e4a2a"], [13, 12, "#6e4a2a"], [13, 11, "#8a5a2a"], [13, 10, "#8a5a2a"], [12, 9, "#e8e8e8"]] },
  },
});
