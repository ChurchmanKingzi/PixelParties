// Zeichnet die Karten-Sprites der Stadtfiguren (94-town-0.js) nach ihrem Bibel-Aussehen: public/academy/assets/sprites/<id>.png.
//   node tools/town-sprites.js            → alle schreiben
//   node tools/town-sprites.js --show id  → als Text in die Konsole (Prüfen ohne Bildbetrachter)
// Aufbau wie die übrigen Figuren (14 px breit, Umriss #1a1420-Ton, Kopf 13 Zeilen, Körper 18 Zeilen; Kinder kürzer): Kopf nach
// Frisur (HEAD), Körper nach Kleidung (BODY), dazu Bart, Muster und einzelne Pixel für Kennzeichen (Lupe, Pfeife, Möwe …).
// Jede Farbe wird auf die Spielpalette (data/palette.json, palette.js snapHex) eingerastet.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..');
const { snapHex } = require(path.join(ROOT, 'palette.js'));
const OUT = path.join(ROOT, 'public', 'academy', 'assets', 'sprites');

// ── Köpfe (14 × 13): O Umriss · H Haar · h Haarschatten · S Haut · s Hautschatten · e Auge · m Mund · X Tuch/Hut · x dessen Schatten ──
const HEAD = {
  short: ["...OOOOOOOO...", "..OHHHHHHHhO..", "..OHHHHHHHhO..", "..OHHHHHHHhO..", "..OHHSSSSHhO..", "..OHSSSSSSsO..", "..OSSSSSSSsO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  undercut: ["...OOOOOOOO...", "..OHHHHHHHhO..", "..OHHHHHHHhO..", "..OsHHHHHHsO..", "..OsSSSSSSsO..", "..OSSSSSSSsO..", "..OSSSSSSSsO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  bald: ["...OOOOOOOO...", "..OSSSSSSSsO..", "..OSSSSSSSsO..", "..OSSSSSSSsO..", "..OSSSSSSSsO..", "..OHSSSSSShO..", "..OHSSSSSShO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  long: ["...OOOOOOOO...", "..OHHHHHHHhO..", ".OHHHHHHHHHhO.", ".OHHHHHHHHHhO.", "OHHHHHHHHHHHhO", "OHHHSSSSSSHHhO", "OHHSSSSSSSsHhO",
    "OHHSOOSSOOsHhO", "OHHSOeSSOesHhO", "OHHSSSSSSSsHhO", "OHHSSSmmSssHhO", "OHHOSSSSSsOHhO", "OHHhOOSSOOhHhO"],
  bob: ["...OOOOOOOO...", "..OHHHHHHHhO..", ".OHHHHHHHHHhO.", ".OHHHHHHHHHhO.", ".OHHHHHHHHHhO.", ".OHHSSSSSShhO.", ".OHSSSSSSSshO.",
    ".OHSOOSSOOshO.", ".OHSOeSSOeshO.", ".OHSSSSSSSshO.", ".OhSSSmmSsshO.", "..OOSSSSSsOO..", "....OOSSOO...."],
  bun: ["....OOOOO.....", "...OHHHHhO....", "...OOHHhOOO...", "..OHHHHHHHhO..", "..OHHSSSSHhO..", "..OHSSSSSSsO..", "..OSSSSSSSsO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  spiky: ["..O..O..O..O..", ".OHOOHOOHOOhO.", ".OHHHHHHHHHhO.", "..OHHHHHHHhO..", "..OHHSSSSHhO..", "..OHSSSSSSsO..", "..OSSSSSSSsO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  curls: ["..O.OOOOOO.O..", ".OHOHHHHHHOhO.", ".OHHHHHHHHHhO.", ".OHHHHHHHHHhO.", "..OHHSSSSHhO..", "..OHSSSSSSsO..", "..OSSSSSSSsO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  scarf: ["...OOOOOOOO...", "..OXXXXXXXxO..", ".OXXXXXXXXXxO.", ".OXXXXXXXXXxO.", ".OXHSSSSSSHxOO", "..OHSSSSSSsOXx", "..OSSSSSSSsOxO",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  cap: ["...OOOOOOOO...", "..OXXXXXXXxO..", "..OXXXXXXXxO..", ".OXXXXXXXXXxO.", "OxxxxxxxxxxxxO", "..OHSSSSSSsO..", "..OSSSSSSSsO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  hat: ["...OOOOOOOO...", "...OXXXXXxO...", "...OXXXXXxO...", "..OxxxxxxxxO..", "OXXXXXXXXXXXxO", ".OOHSSSSSSsOO.", "..OSSSSSSSsO..",
    "..OSOOSSOOsO..", "..OSOeSSOesO..", "..OSSSSSSSsO..", "..OSSSmmSssO..", "...OSSSSSsO...", "....OOSSOO...."],
  hood: ["...OOOOOOOO...", "..OXXXXXXXxO..", ".OXXXXXXXXXxO.", ".OXXHHHHHHXxO.", ".OXHSSSSSSHxO.", ".OXSSSSSSSsxO.", ".OXSSSSSSSsxO.",
    ".OXSOOSSOOsxO.", ".OXSOeSSOesxO.", ".OXSSSSSSSsxO.", ".OXSSSmmSssxO.", ".OXXOSSSSsOxO.", "..OOOOSSOOOO.."],
};
// Bärte: Ersetzungen in den Kopfzeilen (B Bartfarbe)
const BEARD = {
  full: { 8: "..OSOeSSOesO..", 9: "..OBSSSSSSBO..", 10: "..OBBBmmBBBO..", 11: "...OBBBBBBO...", 12: "....OBBBBO...." },
  trim: { 9: "..OSSSSSSSsO..", 10: "..OBBBmmBBBO..", 11: "...OBBBBBBO...", 12: "....OOSSOO...." },
  stache: { 10: "..OSSBBBBssO.." },
  bigstache: { 9: "..OSSSSSSSsO..", 10: "..OBBBBBBBBO..", 11: "...OBSmmSBO..." },
};
// ── Körper: A Ärmel · K Hand/Haut · T Oberteil · t dessen Schatten · U Mitte (Weste, Schürze, Hemd) · G Gürtel · P Hose · p Hosennaht · W Schuh ──
const BODY = {
  shirt: [".OOTTTTTTTTOO.", "OAATTTTTTTTAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO",
    "OKKTTTTTTTtKKO", "OKKTTTTTTTtKKO", ".OOGGGGGGGGOO.", "..OPPPPpPPPO..", "..OPPPPpPPPO..", "..OPPPPpPPPO..", "..OPPPPpPPPO..",
    "..OPPPPpPPPO..", "..OPPPPpPPPO..", ".OWWWWOWWWWWO.", "..OOOOOOOOOO.."],
  apron: [".OOTTTTTTTTOO.", "OAATUUUUUUTAaO", "OAATUUUUUUTAaO", "OAATUUUUUUTAaO", "OAATUUUUUUTAaO", "OAATUUUUUUTAaO", "OAAUUUUUUUUAaO",
    "OKKUUUUUUUUKKO", "OKKUUUUUUUUKKO", ".OOUUUUUUUUOO.", "..OUUUUUUUUO..", "..OUUUUUUUUO..", "..OPPPPpPPPO..", "..OPPPPpPPPO..",
    "..OPPPPpPPPO..", "..OPPPPpPPPO..", ".OWWWWOWWWWWO.", "..OOOOOOOOOO.."],
  vest: [".OOTTUUUUTTOO.", "OAATTTUUTTTAaO", "OAATTTUUTTtAaO", "OAATTTUUTTtAaO", "OAATTTUUTTtAaO", "OAATTTUUTTtAaO", "OAATTTUUTTtAaO",
    "OKKTTTTTTTtKKO", "OKKTTTTTTTtKKO", ".OOGGGGGGGGOO.", "..OPPPPpPPPO..", "..OPPPPpPPPO..", "..OPPPPpPPPO..", "..OPPPPpPPPO..",
    "..OPPPPpPPPO..", "..OPPPPpPPPO..", ".OWWWWOWWWWWO.", "..OOOOOOOOOO.."],
  coat: [".OOTTUUUUTTOO.", "OAATTUUUUTTAaO", "OAATTUUUUTtAaO", "OAATTTUUTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO",
    "OKKTTTTTTTtKKO", "OKKTTTTTTTtKKO", ".OTTTTTOTTTtO.", ".OTTTTTOTTTtO.", ".OTTTTTOTTTtO.", ".OOOOOOOOOOOO.", "..OPPPPpPPPO..",
    "..OPPPPpPPPO..", "..OPPPPpPPPO..", ".OWWWWOWWWWWO.", "..OOOOOOOOOO.."],
  dress: [".OOTTTTTTTTOO.", "OAATTTTTTTTAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO",
    "OKKTTTTTTTtKKO", "OKKTTTTTTTtKKO", ".OOGGGGGGGGOO.", ".OUUUUUUUUUuO.", ".OUUUUUUUUUuO.", "OUUUUUUUUUUUuO", "OUUUUUUUUUUUuO",
    ".OOOOOOOOOOOO.", "...OPPO.OPPO..", "..OWWWOOWWWO..", "..OOOOOOOOOO.."],
  overalls: [".OOTTTTTTTTOO.", "OAATUTTTTUTAaO", "OAATUTTTTUTAaO", "OAATUUUUUUTAaO", "OAATUUUUUUTAaO", "OAATUUUUUUTAaO", "OAATUUUUUUTAaO",
    "OKKTUUUUUUTKKO", "OKKUUUUUUUUKKO", ".OOUUUUUUUUOO.", "..OUUUUuUUUO..", "..OUUUUuUUUO..", "..OUUUUuUUUO..", "..OUUUUuUUUO..",
    "..OUUUUuUUUO..", "..OUUUUuUUUO..", ".OWWWWOWWWWWO.", "..OOOOOOOOOO.."],
  kid: [".OOTTTTTTTTOO.", "OAATTTTTTTTAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OKKTTTTTTTtKKO", ".OOGGGGGGGGOO.", "..OPPPPpPPPO..",
    "..OPPPPpPPPO..", "..OPPPPpPPPO..", ".OWWWWOWWWWWO.", "..OOOOOOOOOO.."],
  kidcoat: [".OOTTUUUUTTOO.", "OAATTUUUUTTAaO", "OAATTTUUTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", "OAATTTTTTTtAaO", ".OTTTTTOTTTtO.",
    "..OPPPPpPPPO..", "..OPPPPpPPPO..", ".OWWWWOWWWWWO.", "..OOOOOOOOOO.."],
};
const OUTLINE = "#1a1420";
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f)))); return "#" + c.map(v => v.toString(16).padStart(2, "0")).join(""); };

// ── Figuren nach der Bibel (look) ──
const SKIN = { pale: "#f0c8a8", light: "#e8b896", mid: "#d4a07a", tan: "#b9825a", brown: "#8d5a3b", dark: "#5e3a26" };
const FIG = {
  ines: { head: "scarf", hair: "#a8a8b0", skin: SKIN.mid, X: "#f2c230", body: "apron", T: "#3a6ea8", U: "#e8dcc8", P: "#3a3a48", W: "#2a2228",
    px: [[4, 18, "#f8f8f8"], [8, 16, "#f8f8f8"], [6, 20, "#f8f8f8"], [3, 12, "#e8e0b0"], [10, 12, "#e8e0b0"], [5, 7, "#c0b090"], [8, 7, "#c0b090"]] },     // Kreide auf der Schürze, Perlenkette, Brille
  ravi: { head: "undercut", hair: "#1e1a1c", skin: SKIN.brown, body: "apron", T: "#5a3a8a", U: "#6e4a2a", A: "#5a3a8a", K: SKIN.brown, P: "#2a2a34", W: "#e8e8e8",
    px: [[11, 7, "#f2c230"]], sleevesUp: 17 },                                                                           // Ohrstecker, Ärmel hochgekrempelt
  aurele: { head: "short", hair: "#c8c8d0", skin: SKIN.pale, body: "vest", T: "#6a2a5a", U: "#f0f0f0", A: "#f0f0f0", P: "#2e2e3a", W: "#1e1e24", tall: 2,
    px: [[12, 5, "#c8c8d0"], [12, 6, "#c8c8d0"], [12, 7, "#a8a8b0"], [12, 8, "#c8c8d0"], [4, 13, "#f2c230"], [9, 13, "#f2c230"], [4, 14, "#f2c230"], [9, 14, "#f2c230"], [4, 15, "#f2c230"], [1, 19, "#c02a2a"]] },   // Zopf, Maßband, Nadelkissen
  tinka: { head: "spiky", hair: "#f4ecb0", skin: SKIN.light, body: "shirt", T: "#1e1e24", P: "#c02a2a", W: "#1e1e24", check: true,
    px: [[4, 13, "#c8c8d0"], [9, 13, "#c8c8d0"], [5, 14, "#c8c8d0"], [10, 22, "#c8c8d0"], [11, 22, "#a8a8b0"]] },          // Sicherheitsnadeln, Schere
  proprietor: { head: "bald", hair: "#e8e8e8", skin: SKIN.light, beard: "stache", B: "#f0f0f0", body: "vest", T: "#6e5a3a", U: "#d8d0c0", A: "#6e5a3a", P: "#3a3a42", W: "#2a2018",
    px: [[7, 7, "#2a2a30"], [8, 7, "#2a2a30"], [7, 8, "#9ad0e8"], [8, 8, "#2a2a30"], [1, 17, "#4a3a28"], [12, 17, "#4a3a28"], [1, 19, "#a8a8b0"], [2, 19, "#a8a8b0"], [11, 19, "#a8a8b0"], [12, 19, "#a8a8b0"]] },   // Lupe, Flicken, Ärmelschoner
  hesper: { head: "bun", hair: "#6e4a2a", skin: SKIN.light, body: "dress", T: "#5a7a4a", U: "#3a4a6a", A: "#e8dcc8", P: "#3a3a42", W: "#2a2228",
    px: [[7, 0, "#f2c230"], [8, 0, "#f2c230"], [3, 7, "#8a8a96"], [10, 7, "#8a8a96"], [1, 20, "#2a3a8a"], [2, 21, "#2a3a8a"], [6, 15, "#c8c8d0"]] },   // Bleistift im Knoten, Brille, Tinte an den Fingern, Füllerclip
  sal: { head: "bald", hair: "#e8e8e8", skin: SKIN.mid, beard: "bigstache", B: "#f8f8f8", body: "coat", T: "#f0f0f0", U: "#f0f0f0", A: "#f0f0f0", P: "#2e2e3a", W: "#1e1e24",
    px: [[11, 4, "#2a2a30"], [11, 5, "#2a2a30"], [6, 13, "#f2c230"], [7, 13, "#f2c230"], [7, 14, "#f2c230"], [7, 15, "#f2c230"], [6, 15, "#f2c230"], [8, 15, "#f2c230"]] },   // Kamm hinterm Ohr, Goldkette mit Kreuz
  bram: { head: "short", hair: "#e8c870", skin: SKIN.light, beard: "full", B: "#d8b060", body: "apron", T: "#8a8a96", U: "#f4f0e8", A: "#8a8a96", K: SKIN.light, P: "#4a4a58", W: "#8a5a2a", tall: 1, sleevesUp: 16,
    px: [[4, 16, "#ffffff"], [8, 18, "#ffffff"], [2, 15, "#ffffff"]] },                                                   // Mehl
  yusuf: { head: "short", hair: "#9a9aa2", skin: SKIN.tan, beard: "trim", B: "#9a9aa2", body: "coat", T: "#f4f4f4", U: "#7a5a3a", A: "#f4f4f4", P: "#3a3a42", W: "#1e1e24",
    px: [[5, 13, "#c02a2a"], [6, 13, "#a02020"], [7, 13, "#c02a2a"], [8, 13, "#a02020"], [4, 4, "#c8c8d0"], [5, 4, "#2a2a30"], [6, 4, "#c8c8d0"], [7, 4, "#c8c8d0"], [8, 4, "#2a2a30"], [9, 4, "#c8c8d0"]] },   // Fliege, Brille auf der Stirn
  clementine: { head: "bun", hair: "#f0f0f0", skin: SKIN.pale, body: "dress", T: "#7a5a8a", U: "#4a4a6a", A: "#7a5a8a", P: "#3a3a42", W: "#2a2228", short: 2,
    px: [[5, 0, "#c02a2a"], [7, 0, "#f2c230"], [9, 0, "#3a6ea8"], [1, 17, "#a8a8b0"], [2, 17, "#a8a8b0"], [11, 17, "#a8a8b0"], [12, 17, "#a8a8b0"], [9, 21, "#2a2a6a"], [10, 21, "#2a2a6a"], [11, 9, "#d8c8a8"]] },   // drei Stifte, Ärmelschoner, Stempelkissen, Hörgerät
  dot: { head: "short", hair: "#c0501a", skin: SKIN.light, body: "shirt", T: "#2a3a6a", A: "#2a3a6a", K: SKIN.light, P: "#1e2a4a", W: "#1e1e24", sleevesUp: 18,
    px: [[8, 15, "#c8c8d0"], [9, 15, "#e8e8e8"], [4, 20, "#e8e0c0"], [5, 20, "#e8e0c0"], [4, 21, "#e8e0c0"], [5, 21, "#e8e0c0"]] },   // Abzeichen, Notizbuch
  nell: { head: "cap", hair: "#6e4a2a", skin: SKIN.light, X: "#5a5a6a", body: "kidcoat", T: "#b08b3a", U: "#2a2a34", A: "#b08b3a", K: "#b08b3a", P: "#4a4a58", W: SKIN.light,
    px: [[5, 10, "#1a1420"], [3, 16, "#c8c8d0"], [10, 17, "#f2c230"]] },                                                 // Zahnlücke, Krimskrams in den Taschen
  leo: { head: "short", hair: "#6e4a2a", skin: SKIN.mid, body: "kid", T: "#c02a2a", A: "#c02a2a", P: "#3a4a7a", W: "#e8e8e8", stripes: "#f0f0f0",
    px: [[6, 9, "#f8f8f8"], [7, 9, "#f8f8f8"], [4, 6, "#a8754f"], [9, 6, "#a8754f"], [11, 15, "#3a6ea8"], [12, 15, "#3a6ea8"], [11, 16, "#3a6ea8"], [12, 16, "#3a6ea8"]] },   // Pflaster, Sommersprossen, Ordner
  luz: { head: "bob", hair: "#6e4a2a", skin: SKIN.mid, body: "kid", T: "#c02a2a", A: "#c02a2a", P: "#3a4a7a", W: "#ff8fa3", stripes: "#f0f0f0",
    px: [[6, 10, "#c8c8d0"], [7, 10, "#c8c8d0"], [4, 6, "#a8754f"], [9, 6, "#a8754f"], [1, 15, "#ff8fa3"], [2, 15, "#ffe14d"], [1, 16, "#c58bff"], [2, 16, "#ff8fa3"]] },   // Zahnspange, Glitzersticker am Ordner
  augustin: { head: "hat", hair: "#8a8a96", skin: SKIN.pale, X: "#e8dcb0", body: "coat", T: "#e8dcc0", U: "#f4f4f4", A: "#e8dcc0", P: "#d8c8a8", W: "#6e4a2a",
    px: [[4, 13, "#f2c230"], [9, 13, "#f2c230"], [5, 14, "#f2c230"], [8, 14, "#f2c230"], [6, 15, "#f2c230"], [7, 15, "#f2c230"], [6, 16, "#d8a020"], [7, 16, "#d8a020"], [12, 20, "#f8f8f8"]] },   // Amtskette, Taschentuch
  ezekiel: { head: "short", hair: "#b8b8c0", skin: SKIN.pale, body: "coat", T: "#1e2a24", U: "#1e2a24", A: "#1e2a24", P: "#1e2a24", W: "#141018", tall: 1,
    px: [[12, 21, "#f2c230"], [12, 22, "#d8a020"], [13, 22, "#1a1420"], [12, 23, "#1a1420"], [1, 21, "#a8a8b0"], [2, 22, "#a8a8b0"]] },   // Laterne, Schlüsselring
  juno: { head: "short", hair: "#141018", skin: SKIN.tan, body: "vest", T: "#1e1e24", U: "#f0f0f0", A: "#f0f0f0", P: "#2a2a34", W: "#1e1e24", tall: 1,
    px: [[12, 3, "#141018"], [12, 4, "#141018"], [13, 5, "#141018"], [13, 6, "#141018"], [12, 6, "#1a1420"], [4, 15, "#c02a2a"], [9, 16, "#f2c230"], [4, 17, "#3a6ea8"], [9, 18, "#7ee081"], [6, 13, "#c8c8d0"], [7, 13, "#c8c8d0"]] },   // Pferdeschwanz, Abzeichen, Stoppuhr
  ola: { head: "long", hair: "#f2d870", skin: SKIN.light, body: "overalls", T: "#f4ecd8", U: "#3a5a8a", A: "#f4ecd8", P: "#3a5a8a", W: "#6e4a2a",
    px: [[0, 13, "#f2d870"], [0, 14, "#d8b850"], [0, 15, "#f2d870"], [13, 13, "#f2d870"], [13, 14, "#d8b850"], [13, 15, "#f2d870"], [5, 18, "#c02a2a"], [8, 24, "#7ee081"]] },   // Zöpfe, Flicken
  tomasz: { head: "cap", hair: "#4a3a2a", skin: SKIN.light, X: "#2a3a6a", body: "apron", T: "#6a6a72", U: "#f08020", A: "#6a6a72", P: "#2a2a34", W: "#2a5a2a", boots: true,
    px: [[12, 18, "#f2c230"], [12, 19, "#d8a020"]] },                                                                     // Gummischürze, Glocke
  hob: { head: "short", hair: "#f0f0f0", skin: SKIN.mid, beard: "full", B: "#f8f8f8", body: "coat", T: "#f2c230", U: "#d8a020", A: "#f2c230", P: "#2a3a4a", W: "#1e1e24",
    px: [[5, 8, "#9ad0e8"], [9, 11, "#6e4a2a"], [10, 11, "#6e4a2a"], [11, 10, "#4a3a2a"]] },                               // Glasauge Nelson, Pfeife
  ada: { head: "scarf", hair: "#e8e8e8", skin: SKIN.light, X: "#3a6ea8", body: "dress", T: "#8a8a96", U: "#4a4a58", A: "#8a8a96", P: "#3a3a42", W: "#2a2228", short: 1,
    px: [[3, 21, "#c8b070"], [4, 21, "#c8b070"], [5, 21, "#c8b070"], [6, 21, "#c8b070"], [7, 21, "#c8b070"]] },             // Netz auf den Knien
  bess: { head: "scarf", hair: "#e8e8e8", skin: SKIN.light, X: "#c02a2a", body: "dress", T: "#6e5a4a", U: "#4a3a3a", A: "#6e5a4a", P: "#3a3a42", W: "#2a2228", short: 1,
    px: [[4, 21, "#c8b070"], [6, 21, "#c8b070"], [8, 21, "#c8b070"], [5, 20, "#c8b070"], [7, 20, "#c8b070"]] },
  constance: { head: "scarf", hair: "#f0f0f0", skin: SKIN.pale, X: "#3a8a4a", body: "dress", T: "#3a3a48", U: "#2a2a34", A: "#3a3a48", P: "#3a3a42", W: "#1e1e24",
    px: [[5, 21, "#c8b070"], [6, 21, "#c8b070"], [7, 21, "#c8b070"], [8, 21, "#c8b070"]] },
  imogen: { head: "short", hair: "#9a9aa2", skin: SKIN.light, body: "coat", T: "#1e2a4a", U: "#1e2a4a", A: "#1e2a4a", P: "#1e2a4a", W: "#141018",
    px: [[5, 15, "#d8a020"], [5, 17, "#d8a020"], [5, 19, "#d8a020"], [8, 15, "#d8a020"], [8, 17, "#d8a020"], [8, 19, "#d8a020"], [6, 14, "#1a1420"], [7, 14, "#1a1420"], [6, 13, "#3a3a42"], [7, 13, "#3a3a42"]] },   // Messingknöpfe, Fernglas
  fergus: { head: "short", hair: "#c0501a", skin: SKIN.light, beard: "full", B: "#c0501a", body: "apron", T: "#3a6a3a", U: "#f0ece0", A: "#3a6a3a", P: "#3a3a42", W: "#2a2018", check: "T" },
  rosalind: { head: "bob", hair: "#3a2a28", skin: SKIN.light, body: "dress", T: "#3a2a3a", U: "#2a2030", A: "#3a2a3a", P: "#2a2a30", W: "#1e1e24", tall: 2,
    px: [[3, 7, "#6e4a2a"], [4, 7, "#6e4a2a"], [5, 7, "#6e4a2a"], [8, 7, "#6e4a2a"], [9, 7, "#6e4a2a"], [10, 7, "#6e4a2a"], [10, 21, "#c8c8d0"], [11, 22, "#c8c8d0"], [10, 23, "#a8a8b0"]] },   // Hornbrille, Schlüsselring
  gus: { head: "short", hair: "#3a2a20", skin: SKIN.tan, body: "shirt", T: "#2a8a8a", A: "#2a8a8a", K: SKIN.tan, P: "#4a4a58", W: "#6e4a2a", sleevesUp: 16, flowers: "#ff8fa3",
    px: [[3, 3, "#3a3a42"], [4, 3, "#9ad0e8"], [5, 3, "#3a3a42"], [8, 3, "#3a3a42"], [9, 3, "#9ad0e8"], [10, 3, "#3a3a42"], [1, 17, "#3a6ea8"], [2, 18, "#c02a2a"], [12, 17, "#7ee081"], [11, 18, "#3a6ea8"], [4, 22, "#a8a8b0"], [9, 22, "#a8a8b0"]] },   // Schweißbrille, Pixel-Tattoos, Werkzeuggürtel
  wynn: { head: "short", hair: "#6e4a2a", skin: SKIN.pale, body: "shirt", T: "#2a7a7a", A: "#2a7a7a", P: "#3a3a48", W: "#e8e8e8", short: 1,
    px: [[3, 7, "#3a3a42"], [4, 7, "#3a3a42"], [5, 7, "#3a3a42"], [6, 7, "#f8f8f8"], [7, 7, "#3a3a42"], [8, 7, "#3a3a42"], [9, 7, "#3a3a42"], [6, 16, "#f2c230"], [7, 16, "#f2c230"], [6, 17, "#f8f8f8"], [7, 18, "#f8f8f8"]] },   // geklebte Brille, Greifarm-Aufdruck
  enzo: { head: "short", hair: "#141018", skin: SKIN.tan, body: "vest", T: "#1e1a1c", U: "#e8e8e8", A: "#1e1a1c", P: "#2a2a34", W: "#1e1e24",
    px: [[3, 7, "#141018"], [4, 7, "#141018"], [5, 7, "#141018"], [6, 7, "#141018"], [7, 7, "#141018"], [8, 7, "#141018"], [9, 7, "#141018"], [4, 8, "#141018"], [8, 8, "#141018"], [5, 10, "#f2c230"], [4, 22, "#8a5a2a"], [5, 22, "#8a5a2a"], [6, 22, "#8a5a2a"]] },   // Sonnenbrille, Goldzähne, Bauchtasche
  hamish: { head: "curls", hair: "#d0501a", skin: SKIN.pale, body: "vest", T: "#f0f0f0", U: "#f0f0f0", A: "#f0f0f0", K: SKIN.pale, P: "#2a2a34", W: "#1e1e24",
    px: [[4, 14, "#3a3a6a"], [4, 15, "#3a3a6a"], [4, 16, "#3a3a6a"], [4, 17, "#3a3a6a"], [4, 18, "#3a3a6a"], [9, 14, "#3a3a6a"], [9, 15, "#3a3a6a"], [9, 16, "#3a3a6a"], [9, 17, "#3a3a6a"], [9, 18, "#3a3a6a"], [6, 13, "#c02a2a"], [7, 13, "#c02a2a"], [0, 20, "#c8c8d0"], [13, 20, "#c8c8d0"]] },   // Hosenträger, Fliege, Shaker
  laszlo: { head: "short", hair: "#141018", skin: SKIN.light, body: "vest", T: "#4a2a3a", U: "#e8e0d0", A: "#e8e0d0", P: "#2a2a34", W: "#1e1e24",
    px: [[4, 2, "#5a5a6a"], [5, 2, "#5a5a6a"], [3, 17, "#f2c230"], [4, 18, "#f2c230"], [5, 18, "#f2c230"], [1, 20, "#f2c230"], [12, 20, "#f2c230"], [12, 21, "#e8e8e8"], [11, 21, "#c02a2a"]] },   // Pomade-Glanz, Uhrkette, Ringe, Karten
  tamsin: { head: "hood", hair: "#e8e8e8", skin: SKIN.mid, X: "#f2c230", body: "kidcoat", T: "#f2c230", U: "#d8a020", A: "#f2c230", K: "#f2c230", P: "#2a3a4a", W: "#1e1e24",
    px: [[9, 11, "#4a3a2a"], [10, 11, "#4a3a2a"], [11, 10, "#3a2a20"]], gull: true },                                    // Pfeife, die Möwe Admiral
  greta: { head: "bob", hair: "#f0f0f0", skin: SKIN.pale, body: "shirt", T: "#1e1e24", A: "#1e1e24", K: SKIN.pale, P: "#2a2a34", W: "#1e1e24",
    px: [[6, 13, "#a8a8b0"], [6, 14, "#a8a8b0"], [6, 15, "#a8a8b0"], [6, 16, "#c8c8d0"], [5, 17, "#9ad0e8"], [6, 17, "#c8c8d0"], [1, 20, "#8a8a6a"], [12, 20, "#8a8a6a"]] },   // Lupe am Band, Fixierflecken
  marisol: { head: "scarf", hair: "#3a2a28", skin: SKIN.tan, X: "#c02a2a", body: "apron", T: "#2a2a34", U: "#e8dcc8", A: SKIN.tan, K: SKIN.tan, P: "#2a2a34", W: "#1e1e24",
    px: [[1, 15, "#3a8a4a"], [2, 16, "#3a8a4a"], [1, 17, "#3a8a4a"], [2, 18, "#c02a2a"], [5, 18, "#c89a5a"], [8, 20, "#c89a5a"], [12, 19, "#a8a8b0"], [12, 20, "#a8a8b0"], [12, 21, "#a8a8b0"], [13, 19, "#a8a8b0"]] },   // Drachen-Tattoo, Brühe, Kelle
};

// Erweiterungen (neue Stadtviertel, Inselfiguren): tools/town-sprites-<teil>.js exportiert { HEAD?, BODY?, BEARD?, FIG } und
// bekommt die Bausteine (HEAD, BODY, BEARD, SKIN, shade) übergeben: module.exports = (B) => ({ FIG: { id: { head: "short", … } } }).
for (const f of fs.readdirSync(__dirname).filter(f => /^town-sprites-[a-z0-9]+\.js$/.test(f)).sort()) {
  const ext = require(path.join(__dirname, f))({ HEAD, BODY, BEARD, SKIN, shade });
  for (const k of ["HEAD", "BODY", "BEARD"]) Object.assign({ HEAD, BODY, BEARD }[k], ext[k] || {});
  for (const [id, v] of Object.entries(ext.FIG || {})) { if (FIG[id]) throw new Error(f + ": Sprite " + id + " gibt es schon"); FIG[id] = v; }
}

function build(id) {
  const f = FIG[id];
  const head = HEAD[f.head].map(r => r.split(""));
  if (f.beard) for (const [y, row] of Object.entries(BEARD[f.beard])) {
    const r = row.split(""); head[y] = head[y].map((c, x) => r[x] === "B" ? "B" : (r[x] === "m" && c !== "O" ? "m" : c));
  }
  let body = BODY[f.body].map(r => r.split(""));
  const legStart = f.body === "kid" || f.body === "kidcoat" ? body.findIndex(r => r.join("").includes("P")) : body.findIndex((r, i) => i > 8 && r.join("").includes("P"));
  if (f.tall) for (let i = 0; i < f.tall; i++) body.splice(legStart, 0, body[legStart].slice());
  if (f.short) { for (let i = 0; i < f.short; i++) body.splice(3, 1); }
  // Ärmel hochgekrempelt: Arme ab Zeile n (Körperzeile) in Hautfarbe
  const grid = head.concat(body);
  const H0 = head.length;
  if (f.sleevesUp) for (let y = f.sleevesUp; y < grid.length; y++) grid[y] = grid[y].map(c => c === "A" || c === "a" ? "K" : c);
  // Kinder: Ärmel bis zu den Händen (zu große Jacke)
  const col = { O: OUTLINE, H: f.hair, h: shade(f.hair, .78), S: f.skin, s: shade(f.skin, .86), e: "#3a2a28", m: shade(f.skin, .72), X: f.X || "#888888", x: shade(f.X || "#888888", .78),
    B: f.B || f.hair, T: f.T, t: shade(f.T, .8), U: f.U || f.T, u: shade(f.U || f.T, .8), A: f.A || f.T, a: shade(f.A || f.T, .8), K: f.K || f.skin, P: f.P, p: shade(f.P, .75), W: f.W };
  col.G = f.G || (f.body === "coat" ? col.T : shade(f.P, .6));
  const W = 14 + (f.gull ? 3 : 0), Hh = grid.length;
  const px = Array.from({ length: Hh }, (_, y) => Array.from({ length: W }, (_, x) => { const c = (grid[y] || [])[x]; return c && c !== "." ? (col[c] || null) : null; }));
  // Muster: Karo (Hose oder Hemd), Streifen, Blumen
  for (let y = 0; y < Hh; y++) for (let x = 0; x < 14; x++) {
    const c = grid[y][x];
    if (f.check === true && (c === "P" || c === "p") && (x + y) % 2) px[y][x] = "#1e1e24";
    if (f.check === "T" && (c === "T" || c === "A") && (x + y) % 2) px[y][x] = "#c02a2a";
    if (f.stripes && (c === "T" || c === "A" || c === "t" || c === "a") && y % 2 === 0) px[y][x] = f.stripes;
    if (f.flowers && (c === "T" || c === "A") && (x * 3 + y * 5) % 7 === 0) px[y][x] = f.flowers;
    if (f.boots && (c === "P" || c === "p") && y >= Hh - 5) px[y][x] = c === "P" ? f.W : shade(f.W, .8);
  }
  for (const [x, y, c] of f.px || []) if (px[y] && x < W) px[y][x] = c;
  if (f.gull) {   // die Möwe auf der rechten Schulter
    const G = ["...OOO", "..OwwwO", ".OwwwwgO", "OyOwwggO", ".OwwgggO", "..OOOOO"];
    const gc = { O: OUTLINE, w: "#f4f4f4", g: "#a8a8b0", y: "#f2c230" };
    G.forEach((r, gy) => r.split("").forEach((c, gx) => { if (c !== "." && px[8 + gy] && 10 + gx < W) px[8 + gy][10 + gx] = gc[c]; }));
  }
  return px.map(r => r.map(c => c ? snapHex(c) : null));
}

function png(px) {
  const h = px.length, w = px[0].length, raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; for (let x = 0; x < w; x++) { const c = px[y][x], o = y * (w * 4 + 1) + 1 + x * 4;
    if (c) { raw[o] = parseInt(c.slice(1, 3), 16); raw[o + 1] = parseInt(c.slice(3, 5), 16); raw[o + 2] = parseInt(c.slice(5, 7), 16); raw[o + 3] = 255; } } }
  const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; ih[10] = 0; ih[11] = 0; ih[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const args = process.argv.slice(2);
if (args[0] === "--show") {
  for (const id of args.slice(1)) { const px = build(id), keys = {}; let n = 0;
    console.log(id, px[0].length + "x" + px.length);
    for (const r of px) console.log(r.map(c => c ? (keys[c] = keys[c] || "abcdefghijklmnopqrstuvwxyz0123456789"[n++]) : ".").join(""));
    console.log(JSON.stringify(keys)); }
} else {
  for (const id of Object.keys(FIG)) fs.writeFileSync(path.join(OUT, id + ".png"), png(build(id)));
  console.log("town-sprites:", Object.keys(FIG).length, "Sprites geschrieben");
}
module.exports = { FIG, build };
