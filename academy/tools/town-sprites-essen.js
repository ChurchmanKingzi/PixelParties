// Sprites der Runde-7-Figuren rund ums Essen (96-food.js), Erweiterung von tools/town-sprites.js:
//   xavi (Eisverkäufer am Strandpavillon), ansel (Müller der Windmühle), hattie (Bäuerin vom Tuttle-Hof).
// Aussehen nach der Bibel (cast.CAST.<id>.look). Alle Farben rastet town-sprites.js auf die Palette ein.
'use strict';
module.exports = ({ SKIN }) => ({
  FIG: {
    // schwarze Locken unter dem gestreiften Papierhut, weiße Jacke, blaue Schürze, Eisportionierer in der Tasche, Sonnenbrand auf der Nase
    xavi: { head: "curls", hair: "#1e1a1c", skin: SKIN.tan, body: "apron", T: "#f0f0f0", U: "#3a6ea8", A: "#f0f0f0", K: SKIN.tan, P: "#e8dcc8", W: "#e8e8e8", sleevesUp: 17,
      px: [[4, 0, "#f0f0f0"], [5, 0, "#c02a2a"], [6, 0, "#f0f0f0"], [7, 0, "#c02a2a"], [8, 0, "#f0f0f0"], [9, 0, "#c02a2a"], [6, 9, "#e08a7a"], [7, 9, "#e08a7a"],
        [9, 19, "#c8c8d0"], [9, 20, "#c8c8d0"], [10, 18, "#a8a8b0"], [5, 16, "#f8b4c8"], [8, 17, "#fad54a"]] },
    // lang und hager, Schiebermütze und Weste voller Mehlstaub, grauer Stoppelbart, Zollstock in der Westentasche
    ansel: { head: "cap", hair: "#c8c8d0", skin: SKIN.light, X: "#8a8a96", beard: "trim", B: "#b8b8c0", body: "vest", T: "#6e5a3a", U: "#f0ece0", A: "#f0ece0", P: "#4a4a58", W: "#3a2a20", tall: 2,
      px: [[3, 2, "#f8f8f8"], [9, 3, "#f8f8f8"], [2, 14, "#f8f8f8"], [11, 16, "#f8f8f8"], [5, 20, "#f8f8f8"], [9, 23, "#f8f8f8"], [10, 15, "#f2c230"], [10, 16, "#f2c230"], [10, 17, "#d8a020"]] },
    // Strohhut mit Krähenfeder, grauer Zopf, kariertes Hemd unter der Latzhose, rotes Halstuch, Gummistiefel
    hattie: { head: "hat", hair: "#a8a8b0", skin: SKIN.mid, X: "#e8c870", body: "overalls", T: "#c02a2a", U: "#3a5a8a", A: "#c02a2a", K: SKIN.mid, P: "#3a5a8a", W: "#2a5a2a", boots: true, check: "T",
      px: [[11, 1, "#141018"], [12, 0, "#141018"], [12, 1, "#3a3a42"], [3, 12, "#a8a8b0"], [3, 13, "#a8a8b0"], [3, 14, "#8a8a96"], [5, 13, "#e02a2a"], [6, 13, "#e02a2a"], [7, 13, "#e02a2a"], [8, 13, "#e02a2a"]] },
  },
});
