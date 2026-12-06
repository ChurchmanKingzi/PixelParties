// Sprites der Runde-7-Figuren für Inselpass und Inselkarren (96-travel.js), Erweiterung von tools/town-sprites.js:
//   petra (Stadtschreiberin im Rathaus), wilf (Fuhrmann vom Gate Hill). Aussehen nach der Bibel (cast.CAST.<id>.look).
// Alle Farben rastet town-sprites.js auf die Palette ein.
'use strict';
module.exports = ({ SKIN }) => ({
  FIG: {
    // silberblonde Zopfkrone, Halbmondbrille an der Kette, marineblaue Strickjacke bis oben zu, Datumsstempel am Band, violetter Daumen
    petra: { head: "bun", hair: "#d8c89a", skin: SKIN.pale, body: "dress", T: "#282834", U: "#59606e", A: "#282834", K: SKIN.pale, P: "#3a3a42", W: "#1e1e24", tall: 1,
      px: [[3, 3, "#f0e0a0"], [5, 3, "#f0e0a0"], [7, 3, "#f0e0a0"], [9, 3, "#f0e0a0"], [4, 1, "#f0e0a0"], [6, 1, "#f0e0a0"],
        [4, 9, "#c8c8d0"], [5, 9, "#c8c8d0"], [8, 9, "#c8c8d0"], [9, 9, "#c8c8d0"], [3, 10, "#c8c8d0"], [10, 10, "#c8c8d0"],
        [5, 14, "#b5171c"], [8, 14, "#b5171c"], [5, 15, "#b5171c"], [8, 15, "#b5171c"], [6, 16, "#b5171c"], [7, 16, "#b5171c"],
        [6, 17, "#c8a040"], [7, 17, "#c8a040"], [6, 18, "#4a2a10"], [7, 18, "#4a2a10"], [12, 21, "#7e41ba"], [11, 21, "#7e41ba"]] },
    // ramponierter Strohhut mit Bindegarn, Möhre hinterm Ohr, gestreifte Weste, Deckschachteln in den Taschen, lang und leicht gebeugt
    wilf: { head: "hat", hair: "#a8a8b0", skin: SKIN.tan, X: "#d8c070", beard: "stache", B: "#c8c8d0", body: "vest", T: "#6e4421", U: "#ebdcc1", A: "#ebdcc1", K: SKIN.tan,
      G: "#2a2018", P: "#4a3a2a", W: "#2a2018", tall: 1, sleevesUp: 18,
      px: [[3, 3, "#b5171c"], [4, 3, "#b5171c"], [5, 3, "#b5171c"], [6, 3, "#b5171c"], [7, 3, "#b5171c"], [8, 3, "#b5171c"], [9, 3, "#b5171c"], [11, 6, "#e06a1a"], [12, 5, "#e06a1a"], [12, 4, "#5b9438"], [13, 3, "#5b9438"],
        [3, 15, "#a89370"], [3, 17, "#a89370"], [10, 15, "#a89370"], [10, 17, "#a89370"], [4, 18, "#b5171c"], [5, 18, "#b5171c"], [8, 18, "#405f8c"], [9, 18, "#405f8c"]] },
  },
});
