// Sprites der Runde-7-Figuren vom Markt und aus der Altstadt (96-market.js, 96-lanes.js), Erweiterung von tools/town-sprites.js:
//   merrick (Marktschreier), farida (Gewürzhändlerin), maeve (Wirtin der Ash and Ante), vigo (Schmied), mabon (Kater, kein Mensch).
// Aussehen nach der Bibel (cast.CAST.<id>.look). Mabon hat eigene Kopf- und Körperzeilen (sitzende Katze, 14 × 15), damit
// build() ihn wie jede andere Figur zeichnet: H Fell, h Tigerstreifen, S weiße Pfoten/Schnauze, X Halsband; Augen, Nase und
// Messingmarke als Einzelpixel. Alle Farben rastet town-sprites.js auf die Palette ein.
'use strict';
module.exports = ({ SKIN }) => ({
  HEAD: {
    cat: ["..........O...", "..OO....OHO...", ".OHHOOOOHHO...", ".OHHHHHHHHO...", ".OHeHHHHeHO...", ".OHHHmmHHHO...", "..OHSSSSHO....", "..OXXXXXXO...."],
  },
  BODY: {
    cat: [".OHHHHHHHHO...", "OHHhHHHHhHHO..", "OHHHHhhHHHHO..", "OHhHHHHHHhHOOO", "OHHHHHHHHHHOhO", "OHHhHHHHhHHOHO",
      ".OSSOOOOSSOOO.", "..OO....OO...."],
  },
  FIG: {
    // roter Westenbauch, Messingknöpfe, Schiebermütze, Sprachrohr am Band, Kontobuch unter dem Arm
    merrick: { head: "cap", hair: "#6e5a4a", skin: SKIN.light, X: "#4a3a2a", beard: "stache", B: "#8a6a4a", body: "vest", T: "#a02020", U: "#f0ece0", A: "#f0ece0", P: "#3a3a48", W: "#2a2018", tall: 1,
      px: [[4, 9, "#e08a7a"], [9, 9, "#e08a7a"], [6, 15, "#f2c230"], [6, 17, "#f2c230"], [6, 19, "#f2c230"], [12, 18, "#d8a020"], [13, 19, "#f2c230"], [13, 20, "#d8a020"],
        [0, 16, "#6e4a2a"], [1, 16, "#e8dcc8"], [0, 17, "#6e4a2a"], [1, 17, "#e8dcc8"], [0, 18, "#6e4a2a"]] },
    // türkises Kopftuch, Goldreifen an den Handgelenken, Lesebrille im Tuch
    farida: { head: "scarf", hair: "#b8b8c0", skin: SKIN.tan, X: "#2a8a8a", body: "dress", T: "#c89a3a", U: "#6a3a2a", A: "#c89a3a", K: SKIN.tan, P: "#3a3a42", W: "#2a2228", short: 1,
      px: [[1, 19, "#f2c230"], [2, 19, "#f2c230"], [11, 19, "#f2c230"], [12, 19, "#f2c230"], [4, 2, "#c8c8d0"], [5, 2, "#3a3a42"], [8, 2, "#3a3a42"], [9, 2, "#c8c8d0"]] },
    // kupferner Zopf über der Schulter, hochgekrempelte Ärmel, Kreide hinterm Ohr, Würfeltasche an der Schürze
    maeve: { head: "long", hair: "#c0501a", skin: SKIN.pale, body: "apron", T: "#2a5a3a", U: "#e8dcc8", A: "#2a5a3a", K: SKIN.pale, P: "#3a3a42", W: "#2a2018", tall: 1, sleevesUp: 17,
      px: [[11, 4, "#f8f8f8"], [3, 13, "#c0501a"], [3, 14, "#a04018"], [3, 15, "#c0501a"], [3, 16, "#a04018"], [3, 17, "#c0501a"], [9, 20, "#f8f8f8"], [10, 20, "#c02a2a"], [9, 21, "#f8f8f8"]] },
    // groß, kahl, grauer Vollbart in der Lederschürze, Brandnarben, Drahtbrille
    vigo: { head: "bald", hair: "#9a9aa2", skin: SKIN.light, beard: "full", B: "#a8a8b0", body: "apron", T: "#5a5a62", U: "#6e4a2a", A: "#5a5a62", K: SKIN.light, P: "#2a2a34", W: "#1e1e24", tall: 2, sleevesUp: 15, boots: true,
      px: [[3, 7, "#c8c8d0"], [4, 7, "#c8c8d0"], [5, 7, "#c8c8d0"], [8, 7, "#c8c8d0"], [9, 7, "#c8c8d0"], [10, 7, "#c8c8d0"], [6, 7, "#c8c8d0"], [7, 7, "#c8c8d0"],
        [1, 18, "#e08a7a"], [12, 19, "#e08a7a"], [2, 20, "#e08a7a"]] },
    // Mabon: grau getigert, eingerissenes linkes Ohr, weiße Socken, rotes Halsband mit Messingmarke
    mabon: { head: "cat", hair: "#8a8a96", skin: "#f0f0f0", X: "#c02a2a", body: "cat", T: "#8a8a96", P: "#8a8a96", W: "#8a8a96",
      px: [[3, 4, "#c8d050"], [8, 4, "#c8d050"], [5, 5, "#e890a0"], [6, 5, "#e890a0"], [5, 7, "#f2c230"]] },
  },
});
