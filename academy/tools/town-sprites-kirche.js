// Sprites für Kirche, Schule, Seaview Rooms und die Durchreisenden (Runde 7, Agent „Kirche“): wird von tools/town-sprites.js geladen.
//   bray    Pfarrer Lorcan Bray: weißes Haar, schwarze Soutane mit weißem Kragen, Halbmondbrille, Fahrradklammern an den Hosenbeinen
//   dorrit  Dorrit Ames: kurzes rotbraunes Haar, grüne Strickjacke, roter Stift hinter dem Ohr, Pfeife an der Schnur
//   elowen  Elowen Trask: grauer Knoten mit zwei Bleistiften darin, Schürze über der Bluse, Kassenbuch unter dem Arm
//   tv_*    die 32 Durchreisenden aus academy/src/96-travelers.js (je ein Sprite, Aussehen wie dort im Feld „look“). Eigene Sprites statt
//           der allgemeinen Platzhalter, weil der Gast beim Frühstück und auf der Bank derselbe sein soll und man ihn wiedererkennen muss;
//           sie sind aus denselben Bausteinen (Frisur, Kleidung, Bart) gebaut, dazu Gepäck als Einzelpixel (Riemen, Koffer, Instrument).
// Alle Farben werden von town-sprites.js auf die Palette gerastet.
'use strict';
module.exports = ({ SKIN }) => {
  const strap = (c) => [[4, 13, c], [4, 14, c], [4, 15, c], [4, 16, c], [9, 13, c], [9, 14, c], [9, 15, c], [9, 16, c]];   // Rucksackriemen
  const caseL = (c) => [[0, 21, c], [1, 21, c], [0, 22, c], [1, 22, c], [0, 23, c], [1, 23, c], [0, 24, c], [1, 24, c]];      // Koffer in der linken Hand
  const caseR = (c) => [[12, 21, c], [13, 21, c], [12, 22, c], [13, 22, c], [12, 23, c], [13, 23, c], [12, 24, c], [13, 24, c]];
  const glasses = (c) => [[4, 9, c], [5, 9, c], [8, 9, c], [9, 9, c]];
  const FIG = {
    bray: { head: "short", hair: "#eeeeee", skin: SKIN.light, body: "coat", T: "#1e1e24", U: "#2a2a34", A: "#1e1e24", K: "#3a3a48", P: "#1e1e24", W: "#2a2228", tall: 1,
      px: [...glasses("#c8a040"), [6, 13, "#f4f4f4"], [7, 13, "#f4f4f4"], [3, 27, "#a8a8b0"], [10, 27, "#a8a8b0"]] },                // Halbmondbrille, Kragen, Fahrradklammern, Halbhandschuhe (K)
    dorrit: { head: "bob", hair: "#a0482a", skin: SKIN.pale, body: "coat", T: "#3a7a4a", U: "#e8dcc8", A: "#3a7a4a", K: SKIN.pale, P: "#3a3a48", W: "#2a2228",
      px: [[11, 4, "#c02a2a"], [12, 3, "#c02a2a"], [12, 4, "#f2c230"], [7, 14, "#a8a8b0"], [7, 15, "#a8a8b0"], [7, 16, "#c8c8d0"]] },  // roter Stift hinterm Ohr, Pfeife
    elowen: { head: "bun", hair: "#a8a8b0", skin: SKIN.light, body: "apron", T: "#6a4a8a", U: "#e8dcc8", A: "#6a4a8a", K: SKIN.light, P: "#3a3a48", W: "#2a2228",
      px: [[4, 0, "#f2c230"], [9, 1, "#f2c230"], [4, 1, "#3a2a28"], [12, 19, "#8a2a2a"], [13, 19, "#8a2a2a"], [12, 20, "#8a2a2a"], [13, 20, "#e8dcc8"], [12, 21, "#8a2a2a"], [13, 21, "#8a2a2a"]] },   // Stifte im Knoten, Kassenbuch
  };
  // Durchreisende: [id, Frisur, Haar, Haut, Körper, Oberteil, Mitte, Hose, Schuhe, Tuch/Hut, Extras]
  const TV = [
    ["hendrik", "hat", "#a8a8b0", SKIN.pale, "coat", "#5a5a68", "#e8dcc8", "#3a3a48", "#1e1e24", "#2a2a34", { px: caseL("#8a6a3a") }],
    ["meena", "long", "#1e1e24", SKIN.tan, "coat", "#3a7a4a", "#2a5a3a", "#3a3a48", "#4a3a2a", null, { px: [...strap("#6a4a2a"), [12, 9, "#6a4a2a"], [12, 10, "#6a4a2a"], [13, 8, "#6a4a2a"]] }],
    ["bertil", "cap", "#e8d8a0", SKIN.pale, "vest", "#6a4a2a", "#e8dcc8", "#4a4a3a", "#2a2228", "#8a6a4a", { px: strap("#4a5a3a"), beard: "stache" }],
    ["cyril", "hat", "#4a3a2a", SKIN.light, "coat", "#8a6a3a", "#c8a87a", "#3a3a48", "#2a2228", "#8a6a3a", { check: "T", px: caseR("#6a3a3a") }],
    ["mei", "bob", "#1e1e24", SKIN.light, "coat", "#f2c230", "#e8dcc8", "#2a2a34", "#c02a2a", null, { px: [[12, 14, "#c02a2a"], [13, 13, "#c02a2a"], [12, 15, "#3a6ea8"], [13, 16, "#3a6ea8"]] }],
    ["juniper", "hat", "#a06a3a", SKIN.pale, "dress", "#6a8a4a", "#6a8a4a", "#4a5a3a", "#4a3a2a", "#e8d8a0", { px: [[6, 14, "#1e1e24"], [7, 14, "#1e1e24"], [6, 15, "#3a3a48"], [7, 15, "#3a3a48"]] }],
    ["quentin", "short", "#6a4a2a", SKIN.light, "vest", "#8a2a4a", "#e8dcc8", "#2a2a34", "#1e1e24", null, { beard: "stache", px: caseL("#3a3a8a") }],
    ["rufus", "short", "#c0502a", SKIN.pale, "coat", "#3a5a9a", "#f2c230", "#4a4a3a", "#4a3a2a", null, { beard: "full", px: [[12, 18, "#8a6a3a"], [12, 19, "#8a6a3a"], [12, 20, "#8a6a3a"], [11, 19, "#8a6a3a"], [13, 19, "#8a6a3a"]] }],
    ["odile", "bun", "#2a1e1e", SKIN.mid, "coat", "#eeeeee", "#c8c8d0", "#3a3a48", "#1e1e24", null, { px: glasses("#1e1e24") }],
    ["kasimir", "undercut", "#e8d8a0", SKIN.pale, "shirt", "#2a2a34", "#2a2a34", "#2a2a34", "#2a2a34", null, { sleevesUp: 18, px: [[3, 13, "#3a8a9a"], [4, 13, "#3a8a9a"], [9, 13, "#3a8a9a"], [10, 13, "#3a8a9a"]] }],
    ["winifred", "hat", "#c8c8d0", SKIN.light, "coat", "#8a6a4a", "#6a4a2a", "#4a4a3a", "#4a3a2a", "#6a4a2a", { px: [[6, 1, "#f4e8d8"], [7, 1, "#f4e8d8"], [13, 12, "#8a6a3a"], [13, 13, "#8a6a3a"], [13, 14, "#8a6a3a"], [13, 15, "#8a6a3a"], [13, 16, "#8a6a3a"], [13, 17, "#8a6a3a"], [13, 18, "#8a6a3a"], [13, 19, "#8a6a3a"]] }],
    ["matthias", "short", "#6a4a2a", SKIN.pale, "coat", "#8a5a3a", "#e8dcc8", "#3a3a48", "#2a2228", null, { beard: "trim", px: strap("#3a2a20") }],
    ["peg", "cap", "#d8c890", SKIN.tan, "shirt", "#2a3a6a", "#2a3a6a", "#e8dcc8", "#4a3a2a", "#2a3a6a", { stripes: "#eeeeee" }],
    ["zsofia", "long", "#1e1e24", SKIN.pale, "coat", "#2a2a48", "#3a3a5a", "#2a2a34", "#1e1e24", null, { px: [[12, 12, "#a8a8b0"], [13, 11, "#a8a8b0"], [12, 13, "#a8a8b0"], [13, 10, "#a8a8b0"]] }],
    ["cuthbert", "bald", "#6a4a2a", SKIN.light, "dress", "#6a4a2a", "#6a4a2a", "#6a4a2a", "#8a6a3a", null, { px: [[5, 20, "#e8dcc8"], [6, 20, "#e8dcc8"], [7, 20, "#e8dcc8"], [8, 20, "#e8dcc8"]] }],
    ["lotte", "bob", "#3a2a20", SKIN.mid, "coat", "#c89a2a", "#e8dcc8", "#2a2a34", "#2a2228", null, { px: [[4, 15, "#c02a2a"], [4, 16, "#3a6ea8"], [9, 15, "#3a8a4a"]] }],
    ["pascal", "short", "#1e1e24", SKIN.light, "apron", "#eeeeee", "#f4f4f4", "#2a2a34", "#1e1e24", null, { beard: "stache", px: caseR("#3a6ea8") }],
    ["dag", "short", "#e8d8a0", SKIN.pale, "overalls", "#c02a2a", "#c02a2a", "#c02a2a", "#1e1e24", null, { beard: "full", B: "#d8c890" }],
    ["linfeng", "short", "#1e1e24", SKIN.light, "coat", "#3a5a9a", "#2a3a6a", "#2a2a34", "#1e1e24", null, { px: caseR("#8a2a2a") }],
    ["hester", "curls", "#a0482a", SKIN.pale, "coat", "#4a5a3a", "#6a6a4a", "#3a3a48", "#4a3a2a", null, { px: [[12, 12, "#8a6a3a"], [12, 13, "#8a6a3a"], [12, 14, "#8a6a3a"], [13, 11, "#8a6a3a"], [5, 20, "#1e1e24"], [8, 20, "#1e1e24"]] }],
    ["heinrich", "spiky", "#eeeeee", SKIN.light, "coat", "#6a5a4a", "#4a3a2a", "#3a3a48", "#2a2228", null, { px: [[3, 3, "#3a8a9a"], [4, 3, "#3a8a9a"], [5, 3, "#1e1e24"], [8, 3, "#1e1e24"], [9, 3, "#3a8a9a"], [10, 3, "#3a8a9a"]] }],
    ["rosa", "bun", "#1e1e24", SKIN.tan, "shirt", "#c02a6a", "#c02a6a", "#2a2a34", "#eeeeee", null, { flowers: "#f2c230" }],
    ["sven", "undercut", "#e8d8a0", SKIN.pale, "coat", "#e86a2a", "#c85a2a", "#3a3a48", "#2a2228", null, { beard: "trim", B: "#d8c890", px: [[7, 14, "#f4f4f4"]] }],
    ["nesta", "short", "#a8a8b0", SKIN.brown, "overalls", "#3a5a7a", "#3a5a7a", "#3a5a7a", "#1e1e24", null, { px: [[5, 13, "#f4f4f4"], [6, 13, "#f4f4f4"], [7, 13, "#f4f4f4"], [8, 13, "#f4f4f4"], [8, 15, "#a8a8b0"], [8, 16, "#a8a8b0"]] }],
    ["celeste", "scarf", "#1e1e24", SKIN.mid, "dress", "#4a2a6a", "#4a2a6a", "#4a2a6a", "#1e1e24", "#6a2a8a", { px: [[1, 20, "#f2c230"], [12, 20, "#f2c230"]] }],
    ["bogdan", "short", "#a8a8b0", SKIN.pale, "coat", "#3a3a3a", "#5a5a5a", "#2a2a34", "#1e1e24", null, { beard: "bigstache", px: [[5, 13, "#c02a2a"], [6, 13, "#c02a2a"], [7, 13, "#c02a2a"], [8, 13, "#c02a2a"], [8, 14, "#c02a2a"], [8, 15, "#c02a2a"], [8, 16, "#c02a2a"]] }],
    ["tarquin", "curls", "#4a3a2a", SKIN.brown, "shirt", "#6a8a3a", "#6a8a3a", "#4a4a3a", "#4a3a2a", null, { boots: true, px: [...strap("#c86a2a"), [12, 6, "#c86a2a"], [13, 6, "#c86a2a"], [12, 7, "#c86a2a"], [13, 7, "#c86a2a"], [12, 8, "#c86a2a"], [13, 8, "#c86a2a"]] }],
    ["jem", "long", "#6a4a2a", SKIN.light, "coat", "#8a3a2a", "#6a2a2a", "#3a3a48", "#2a2228", null, { beard: "stache", px: [[0, 22, "#8a5a2a"], [1, 21, "#8a5a2a"], [0, 23, "#8a5a2a"], [1, 23, "#8a5a2a"], [0, 24, "#8a5a2a"], [1, 24, "#8a5a2a"], [1, 22, "#3a2a20"]] }],
    ["emre", "short", "#1e1e24", SKIN.tan, "coat", "#3a7a8a", "#2a5a6a", "#2a2a34", "#1e1e24", null, { beard: "trim", px: [...glasses("#a8a8b0"), ...caseL("#eeeeee")] }],
    ["ingrid", "bob", "#e8d8a0", SKIN.pale, "coat", "#c02a2a", "#8a2a2a", "#2a2a34", "#4a3a2a", null, { boots: true, px: [[3, 13, "#f2c230"], [4, 14, "#f2c230"], [5, 15, "#f2c230"], [6, 16, "#f2c230"]] }],
    ["ewan", "short", "#c8a870", SKIN.light, "shirt", "#f2c230", "#f2c230", "#c02a2a", "#2a2228", null, { sleevesUp: 14, px: [[7, 14, "#a8a8b0"], [7, 15, "#c8c8d0"]] }],
    ["ailsa", "long", "#c0502a", SKIN.pale, "coat", "#2a2a48", "#f2c230", "#2a2a34", "#1e1e24", null, { px: [[7, 16, "#a8a8b0"], [7, 17, "#a8a8b0"], [6, 18, "#3a3a8a"], [7, 18, "#3a3a8a"], [6, 19, "#3a3a8a"], [7, 19, "#3a3a8a"]] }],
  ];
  for (const [id, head, hair, skin, body, T, U, P, W, X, ex] of TV) {
    const f = { head, hair, skin, body, T, U, A: T, K: skin, P, W };
    if (X) f.X = X;
    Object.assign(f, ex || {});
    FIG["tv_" + id] = f;
  }
  return { FIG };
};
