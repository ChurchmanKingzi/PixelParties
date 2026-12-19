// Caldera Key – Ergänzungen der Inselkarte für die Kampagne (geladen nach engine.js und room-builder.js).
//   CalderaIsland.patch(D) -> D     ändert die geladene world.json, bevor die Engine sie bekommt (CalderaMap.create({ world: D })):
//     · die acht Bungalows der Commons tragen ihre Nummer im Namen ("Bungalow 3"); Nr. 7 ist Rowans Zimmer
//     · Bungalow 1 ist Mama Odalys' große Küche, Bungalow 8 die große Waschküche (eigene Innenräume, hier gebaut)
//     · das große Haus oben rechts (früher "Mama's Kitchen") ist das Haus des Row-Stewards
//     · neue Möbel-Sprites (Waschmaschine, Trockner, Wäschekorb, Bügelbrett, Pfannenleiste, Knoblauchzopf), als Pixelart gezeichnet
//   CalderaIsland.BUNGALOWS         Karten-Id -> Nummer        CalderaIsland.bungalow(mapId) -> Nummer | null
//   CalderaIsland.SPOTS             benannte Stellen (Karte, Zelle) für Figuren, die nicht an einem Ort der Geschichte stehen
(function () {
  'use strict';
  const PAL = { k: '#141020', w: '#f8f8f4', g: '#dfe3ea', s: '#8c93a6', d: '#343c52', m: '#66728c', D: '#4a556e', b: '#58b4c4', l: '#8cd6d0', B: '#3a8fb4', r: '#c04a44', t: '#2f968a',
    y: '#dcb040', o: '#f08a34', O: '#fad070', n: '#b88c5a', N: '#8a6540', c: '#e6c98a', C: '#e2cfa6', p: '#e39aa0', v: '#b9bfcc', W: '#f6fbf4', G: '#62a84a' };
  // Jede Zeile ein Pixelzeile; '.' = durchsichtig.
  const ART = {
    i_washer: ['.kkkkkkkkkkkkkk.', 'kwwwwwwwwwwwwwwk', 'kwggggggggggggwk', 'kwgrgtggggddggwk', 'kwggggggggggggwk', 'kssssssssssssssk', 'kwwwwwwwwwwwwwwk', 'kwwwwddddddwwwwk', 'kwwwdbbbbbbdwwwk', 'kwwdbbllbbbbdwwk', 'kwwdbllbbbbbdwwk', 'kwwdbbbbbbBBdwwk', 'kwwdbbbbbBBBdwwk', 'kwwwdbbbbbbdwwwk', 'kwwwwddddddwwwwk', 'kwwwwwwwwwwwwwwk', 'kggggggggggggggk', 'kggggggggggggggk', 'kkkkkkkkkkkkkkkk', '.kk..........kk.'],
    i_dryer: ['.kkkkkkkkkkkkkk.', 'kggggggggggggggk', 'kgvvvvvvvvvvvvgk', 'kgvddvvvvyvovvgk', 'kgvvvvvvvvvvvvgk', 'kssssssssssssssk', 'kggggggggggggggk', 'kggggddddddggggk', 'kgggdoooooodgggk', 'kggdooOOoooodggk', 'kggdoOOooooodggk', 'kggdoooooorrdggk', 'kggdooooorrrdggk', 'kgggdoooooodgggk', 'kggggddddddggggk', 'kggggggggggggggk', 'kvvvvvvvvvvvvvvk', 'kvvvvvvvvvvvvvvk', 'kkkkkkkkkkkkkkkk', '.kk..........kk.'],
    i_basket: ['....rrr.WW....', '..ttrrrWWWpp..', '.kttrrWWWWppk.', 'kcccccccccccck', 'kcnCcnCcnCcnCk', 'kCcnCcnCcnCcnk', 'kcnCcnCcnCcnCk', 'kCcnCcnCcnCcnk', '.kcccccccccck.', '..kkkkkkkkkk..'],
    i_ironing: ['..................kkkk......', '.................kddddk.....', '.................kdmmdk.....', '..kkkkkkkkkkkkkkkkkkkkkkkk..', '.kvvvvvvvvvvvvvvvvvvvvvvvvk.', 'kvvWWvvvvvvvvvvvvvvvvvvvvvvk', '.kkkkkkkkkkkkkkkkkkkkkkkkkk.', '.....kk..............kk.....', '......kk............kk......', '.......kk..........kk.......', '........kk........kk........', '.........kk......kk.........', '..........kk....kk..........', '...........kk..kk...........', '..........kk....kk..........', '.........kk......kk.........', '........kk........kk........', '.......kk..........kk.......'],
    i_pans: ['kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', 'knnnnnnnnnnnnnnnnnnnnnnnnnnnnk', 'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', '...k........k.........k.......', '...k........k.........k.......', '..kkk......kkk.......kkk......', '.kdddk....kmmmk.....kdddk.....', 'kdDDDdk..kmsssmk...kdDDDdk....', 'kdDmDdk..kmsvsmk...kdDDDdk....', 'kdDDDdk..kmsssmk...kdDmDdk....', '.kdddk....kmmmk.....kdDDdk....', '..kkk......kkk.......kddk.....', '......................kk......'],
    i_garlic: ['.kk.', '.nn.', 'kWWk', 'kWCk', '.kk.', 'kWWk', 'kCWk', '.kk.', 'kWWk', 'kWCk', '.kk.', '.GG.', '.G..'],
    // Steuerhaus der Fähre: Steuerrad auf Sockel, Kartentisch mit Seekarte und Becher, Kiste unter einer Plane
    i_helm: ['.......knk.......', '.......knk.......', '...k.kkknkkk.k...', '..knknnnnnnnknk..', '...knnkknkknnk...', '..knnnkknkknnnk..', '..knkknknknkknk..', 'kkknkkkyyykkknkkk', 'nnnnnnnyyynnnNnnn', 'kkkNkkkyyykkkNkkk', '..kNkknknknkkNk..', '..kNNnkknkknNNk..', '...kNNkknkkNNk...', '..knkNNNNNNNknk..', '...k.kkNnNkk.k...', '......kNnNk......', '......kNnNk......', '......kNNNk......', '......kNNNk......', '......kNNNk......', '......kNNNk......', '.....kkNNNkk.....', '....kNNNNNNNk....', '....kNNNNNNNk....', '.....kkkkkkk.....'],
    i_charttable: ['.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.', 'knnnnnnnnnnnnnnnnnnnnnnnnnnnnnnk', 'knngggggggggggggggggggnnnnnnnnnk', 'knnCCCCslslslslslsCCCCnnngwwgnnk', 'knnCCCllllGGGGGllllCCCnnnwwwwwnk', 'knnCCllllGGGdGGGllllCCnnnwwwwwnk', 'knnCClllGGGGGGGGGlllCCnnnwwwwnnk', 'knnCCCllllGGrGGllllCCCnnnwwwwnnk', 'knnCCCClllllllllllCCCCnnnnnnnnnk', 'knnCCCCCCCCCCCCCCCCCCCnnnnnnnnnk', 'knnnnnnnnnnnnnnnnnnnnnnnnnnnnnnk', 'kNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNk', 'kNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNk', 'kNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNk', '.kNNkkkkkkkkkkkkkkkkkkkkkkkkNNk.', '.kNNk......................kNNk.', '.kNNk......................kNNk.', '.kNNk......................kNNk.', '..kk........................kk..'],
    // Bildschirm der Trial Domes (statt der Punktetafel): angedeutete, unlesbare Zeilen, Kopfzeile gold, je Paarung ein Punkt und zwei
    // Namen; eigene Farben aus der Spielpalette (ART_PAL), keine Verläufe
    i_pairscreen: ['kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', 'kLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLk', 'kFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFk', 'kFFkkkkkkkkkkkkkkkkkkkkkkkkkkFFk', 'kFFksssssssssssssssssssssssskFFk', 'kFFkSyyyySyyySSySyySSYYSSSSSkFFk', 'kFFksyyyysyyssyssyyssYsssssskFFk', 'kFFkSSSSSSSSSSSSSSSSSSSSSSSSkFFk', 'kFFksrsccssscsssCCCCCssssssskFFk', 'kFFkSSSccSSScSvSSCCCCSSSSSSSkFFk', 'kFFksssssssssssssssssssssssskFFk', 'kFFkSgScSccccSSSSCCCSSSSSSSSkFFk', 'kFFksssssssccsvsCCsCsssssssskFFk', 'kFFkSSSSSSSSSSSSSSSSSSSSSSSSkFFk', 'kFFksgscccccsssCCCCCsssssssskFFk', 'kFFkSSScScScSvSSCSCCSSSSSSSSkFFk', 'kFFksssssssssssssssssssssssskFFk', 'kFFkSrScccScSSSCCCSCSSSSSSSSkFFk', 'kFFksssccccssvssCssCsssssssskFFk', 'kFFkkkkkkkkkkkkkkkkkkkkkkkkkkFFk', 'kFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFk', 'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk', '..DDDDkkDDDDDDDDDDDDDDDDkkDDDD..', '......kk................kk......', '................................'],
    i_cratetarp: ['.kkkkkkkkkkkkkk.', 'ktttttctttnnNnnk', 'ktttttctttnnNnnk', 'kttBttctttnnNnnk', 'ktttBtctttnnNnnk', 'ktttttctttnnNnnk', 'ktttttcttttttttk', 'ktttttcttBtttttk', 'ktttttctttttBttk', 'kcccccccccccccck', 'ktttttcttttttttk', 'kttBttcttttBtttk', 'ktttttcttttttttk', 'kBBBBBBBBBBBBBBk', '.kkkkkkkkkkkkkk.'],
    // Bungalow 7 nach dem Kanon (13-13-ferry-docks.js): Fenster mit türkisen Läden über Rowans/Nathans Bett, das zurückgelassene
    // Surfbrett am Schrank, ein paar Spielkarten auf den Dielen
    i_win_teal: ["kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk", "kllllkknnnnnnnnnnnnnnnnnnnnkkllllk", "kttttkknBBBBBBBBNNBBBBBBBBnkkttttk", "kttttkknBbbbbbbbNNBbbbbbblnkkttttk", "kllllkknBbbbbbblNNBbbbbbllnkkllllk", "kttttkknBbbbbbllNNBbbbbllbnkkttttk", "kttttkknBbbbbllbNNBbbbllbbnkkttttk", "kllllkknBbbbllbbNNBbbllbbbnkkllllk", "kttttkknBbbllbbbNNBbllbbbbnkkttttk", "kttttkknBbllbbbbNNBllbbbbbnkkttttk", "kllllkknBllbbbbbNNBlbbbbbbnkkllllk", "kttttkknBlbbbbbbNNBbbbbbbbnkkttttk", "kttttkknBbbbbbbbNNBbbbbbblnkkttttk", "kllllkknNNNNNNNNNNNNNNNNNNnkkllllk", "kttttkknBbbbbbllNNBbbbbllbnkkttttk", "kttttkknBbbbbllbNNBbbbllbbnkkttttk", "kllllkknBbbbllbbNNBbbllbbbnkkllllk", "kttttkknBbbllbbbNNBbllbbbbnkkttttk", "kttttkknBbllbbbbNNBllbbbbbnkkttttk", "kllllkknBllbbbbbNNBlbbbbbbnkkllllk", "kttttkknBlbbbbbbNNBbbbbbbbnkkttttk", "kttttkknBbbbbbbbNNBbbbbbblnkkttttk", "kllllkknBbbbbbblNNBbbbbbllnkkllllk", "kttttkknBbbbbbllNNBbbbbllbnkkttttk", "kttttkknBbbbbllbNNBbbbllbbnkkttttk", "kllllkknnnnnnnnnnnnnnnnnnnnkkllllk", "kttttkknNNNNNNNNNNNNNNNNNNnkkttttk", "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk"],
    i_surfboard: ["...kkkk...", "..kwwwwk..", ".kwwwwwgk.", ".kwwrrwgk.", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", "kwwwrrwwgk", ".kwwrrwgk.", ".kwwrrwgk.", ".kwwwwwgk.", "..kwwwgk..", "..kwwwgk..", "...kkkk...", "....kk...."],
    i_cards_floor: ["......kkkkk.......", "......kwwwk..kkkkk", "kkkkk.kwkwk..kwwwk", "kwwwk.kwwwk..kwwwk", "kwwwk.kwkwk..kwrwk", "kwrwk.kwwwk..kwwwk", "kwwwk.kkkkk..kwwwk", "kwwwk........kkkkk", "kkkkk............."],
  };
  // Sprites mit eigener Farbtabelle (sonst PAL). i_pairscreen: nur Farben aus data/palette.json des Spiels.
  const ART_PAL = { i_pairscreen: { k: '#12101f', L: '#59606e', F: '#3e3e51', D: '#282834', S: '#00213f', s: '#14285a', y: '#ffd066', Y: '#c79e05',
    c: '#b3e8f9', C: '#399edf', r: '#e94e53', g: '#4bcd7c', v: '#7e7d9b' } };
  // name -> [Zellen breit, Zellen tief, flach?]   (Fußabdruck wie in world.json: ometa[4], ometa[5]; flach = ometa[6], wie die Punktetafel)
  const FOOT = { i_pairscreen: [0, 0, 1], i_washer: [1, 1], i_dryer: [1, 1], i_basket: [1, 1], i_ironing: [2, 1], i_pans: [0, 0], i_garlic: [0, 0], i_helm: [1, 1], i_charttable: [2, 1], i_cratetarp: [1, 1], i_win_teal: [0, 0], i_surfboard: [1, 1], i_cards_floor: [1, 1, 1] };
  const LOOK = {
    i_washer: 'A washing machine with a chalked rota on its lid. Somebody has written BUNGALOW 5: YOUR SOCKS ARE STILL IN HERE.',
    i_dryer: 'A tumble dryer, warm to the touch. It thumps like a slow heart.',
    i_surfboard: 'A surfboard with somebody else\'s wax on it. It was here before any of you, and nobody has claimed it.',
    i_cards_floor: 'A few playing cards on the floorboards, face up. Nobody in this bungalow admits to them.',
    i_win_teal: 'Teal shutters, and the sea in the window.',
    i_basket: 'A basket of somebody else\'s washing, folded better than you would have expected.',
    i_ironing: 'An ironing board. The iron is cold. Your hands know exactly what to do with it.',
    i_pans: 'Dented pans on a rail, each one blacker than the last.',
    i_garlic: 'A string of garlic. There are a great many strings of garlic.',
    i_helm: 'The wheel. Brass at the hub, the spokes worn pale where hands have held them for longer than you have been alive.',
    i_charttable: 'A chart of the island under a chipped mug that says WORLD\'S OKAYEST CAPTAIN.',
    i_cratetarp: 'A small crate under a tarpaulin. It smells of ice and harbor.',
  };   // i_pairscreen: Text in engine.js (LOOK)
  function sheet() {
    const names = Object.keys(ART), W = names.reduce((a, n) => a + ART[n][0].length + 2, 2), H = Math.max(...names.map(n => ART[n].length)) + 2;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), at = {}; let x = 1;
    for (const n of names) { const rows = ART[n]; at[n] = [x, 1, rows[0].length, rows.length]; rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const col = (ART_PAL[n] || PAL)[row[i]]; if (col) { g.fillStyle = col; g.fillRect(x + i, 1 + j, 1, 1); } } }); x += rows[0].length + 2; }
    return { c, at };
  }
  function addSprites(D) {
    if (D.names.indexOf('i_washer') >= 0) return;
    const { c, at } = sheet();
    for (const n of Object.keys(ART)) { const [sx, sy, w, h] = at[n], f = FOOT[n]; D.names.push(n); D.ometa.push([sx, sy, w, h, f[0], f[1], f[2] ? 1 : 0, 0, w >> 1, null, null, c]); }
  }

  const BUNGALOWS = { commons__0: 1, commons__1: 2, commons__2: 3, commons__3: 4, commons__4: 5, commons__5: 6, commons__6: 7, commons__7: 8 };
  const ROOMS = {};   // Karten-Id -> fertiger Raum (einmal gebaut)

  // Ein Raum aus der Hand: Möbel werden Zelle für Zelle gesetzt (Room.putl = linke Zelle, vordere Reihe).
  function room(D, w, h, mat, floor, seed, fill, windows) {
    const CR = window.CalderaRooms, SM = {}; D.names.forEach((n, i) => { SM[n] = D.ometa[i]; }); if (CR.world) CR.world(D);
    const R = new CR.Room(w, h, mat, floor, SM, D.decoIdx, seed, !!windows); R.box(); R.exit(w >> 1);
    fill(R);
    const M = R.done(), idx = {}; D.names.forEach((n, i) => { idx[n] = i; });
    const flat = n => (/^i_rug|^i_mat/.test(n) ? 0 : 1);
    M.objs = M.objs.filter(o => idx[o[0]] != null).map(([n, x, y]) => [idx[n], x, y, flat(n)]).sort((a, b) => a[3] - b[3] || a[2] - b[2] || a[1] - b[1]).map(o => o.slice(0, 3));
    M.inside = true; M.places = []; M.exits = {}; M.doors = [];
    return M;
  }
  // Bungalow 1: eine offene Küche, ein langer Tisch, die Wände voller Pfannen, Knoblauch und Gruppenfotos.
  function kitchen(D) {
    return room(D, 27, 16, 'wood', 'f_wood', 11, R => {
      // Rückwand: Kühlschrank, Küchenzeile, Lücken für Pfannen und Knoblauch, der geschwärzte Herd in der Ecke
      R.putl('i_fridge', 1, 3); R.putl('i_kitchen', 2, 3); R.putl('i_sink', 5, 3); R.putl('i_kitchen', 10, 3); R.putl('i_shelf_pots', 13, 3);
      R.putl('i_cupboard', 19, 3); R.putl('i_shelf_pots', 20, 3); R.putl('i_stove', 22, 3); R.putl('i_stove', 24, 3);   // zwei Herde mit einer Zelle Abstand (nebeneinander überlappten sich die 20 px breiten Öfen)
      R.hang('i_pans', 7, 2); R.hang('i_garlic', 6, 2); R.hang('i_garlic', 9, 2); R.hang('i_pans', 16, 2); R.hang('i_garlic', 15, 2); R.hang('i_garlic', 18, 2); R.hang('i_garlic', 22, 2);
      // der lange Tisch: sieben Tischstücke in einer Reihe, Bänke davor und dahinter
      // (bündig in Pixeln gestellt, R.rowpx: im Zellenraster griffen die 36 px breiten Tische und die Bänke ineinander)
      R.rowpx('i_bench_in', 7, 5, 8, true, 8); R.rowpx('i_table', 7, 5, 9); R.rowpx(R.v('i_bench_in', 'n'), 7, 5, 10, false, 8);
      // Seiten: Vorräte, Radio, Fässer
      R.putl('i_keg', 1, 6); R.putl('i_sacks', 1, 9); R.putl('barrel', 1, 12); R.putl('i_sacks', 2, 13);
      R.putl('i_radio', 24, 6); R.putl(R.v('i_sacks', 'w'), 25, 10); R.putl('barrel', 25, 13); R.putl('i_plant', 23, 13);
      R.putl('i_counter', 16, 13);
      // zwölf Jahre Gruppenfotos
      for (const [x, n] of [[8, 0], [17, 2], [25, 1]]) R.hang('i_painting' + n, x, 2);
    });
  }
  // Bungalow 8: die Waschküche der Row.
  function laundry(D) {
    return room(D, 21, 14, 'white', 'f_check', 8, R => {
      R.rowpx('i_washer', 4, 1, 3);
      R.putl('i_sink', 6, 3); R.rowpx('i_dryer', 3, 8, 3);
      R.putl('i_shelf_metal', 13, 3); R.putl('i_towelrack', 15, 3); R.putl('i_cupboard', 17, 3); R.putl('i_basket', 19, 3);
      R.hang('i_notice', 7, 2); R.hang('i_clock', 11, 2); R.hang('i_poster1', 16, 2);
      // Falttisch in der Mitte, Körbe darum
      R.putl('i_counter_long', 8, 8); R.putl('i_basket', 7, 8); R.putl('i_basket', 13, 9);
      R.putl('i_ironing', 3, 7); R.putl('i_tub', 1, 10); R.putl('i_basket', 4, 10);
      R.putl('i_clothrack', 16, 7); R.putl('i_clothrack', 16, 10); R.putl('i_bench_in', 9, 11, false);
      R.putl('i_sacks', 1, 12); R.putl('i_sacks', 19, 12); R.putl('i_vending', 19, 7);
    });
  }

  // Bungalow 7 (Rowans Zimmer) nach dem Hintergrundbild commons_room: links zwei Eisenbetten nebeneinander (Nathan, Baylee) mit
  // Truhen davor, rechts das dritte Bett unter dem Fenster (Rowan); an der Rückwand Poster, Schrank mit Kleidern, Spiegel und das
  // Fenster mit Läden, darunter Schreibtisch und Hocker.
  function bungalow7(D) {
    return room(D, 17, 11, 'wood', 'f_wood', 7, R => {
      // NUR was der Kanon nennt (Spielgestalter 8.12.2026: „nur Gegenstände, die kanonisch Rowan, Nathan und Baylee gehören“;
      // 13-13-ferry-docks.js, Ankunft): zwei Eisenbetten nebeneinander an der linken Wand (blau Baylee, rot daneben), je eine Truhe
      // davor, das Plakat mit dem goldenen Pokal über den linken Betten; das dritte Bett (türkis) allein an der rechten Wand unter dem
      // Fenster mit türkisen Läden, Schreibtisch und Hocker darunter; Schrank und hoher Spiegel an der Rückwand, das zurückgelassene
      // Surfbrett daran gelehnt, ein paar Spielkarten auf den Dielen. Keine Pflanzen, Teppiche, Lampen, Sitzsäcke, Instrumente oder
      // Koffer: Wer etwas hereinbringt, tut es mit Dialog, und erst dann kommt es hierher.
      R.hang('i_poster2', 2, 2);
      R.putl('i_bed_blue', 1, 5); R.putl('i_bed_red', 3, 5);
      R.putl('i_chest', 1, 6); R.putl('i_chest', 3, 6);
      R.putl('i_surfboard', 5, 3); R.putl('i_wardrobe', 6, 3); R.putl('i_mirror', 8, 3);
      R.hang('i_win_teal', 13, 2); R.putl('i_desk', 11, 3); R.putl('i_ystool_wood', 12, 4, false);
      R.putl('i_bed_teal', 14, 5); R.putl('i_chest', 14, 6);
      R.putl('i_cards_floor', 8, 7, false);
    });
  }
  // Das Steuerhaus der Fähre (hinter der Tür auf dem Deckshaus): Fenster nach vorn, das Rad in der Mitte auf dem roten Läufer,
  // Instrumente an der Fensterwand, der Kartentisch links, die Kiste unter der Plane gleich neben der Tür.
  function wheelhouse(D) {
    return room(D, 13, 10, 'white', 'f_wood', 5, R => {
      R.putl('i_console', 2, 3); R.putl('i_console', 9, 3); R.putl('i_radio', 11, 3);
      R.hang('i_clock', 4, 2); R.hang('i_map', 8, 2); R.hang('i_win_ybay0', 6, 2);   // das breite Fenster nach vorn (46 px, über dem Rad)
      R.putl('i_rug_red', 5, 5, false); R.putl('i_helm', 6, 5);
      R.putl('i_charttable', 1, 6); R.putl('i_cratetarp', 8, 8);
      R.hang('i_hang_barometer0', 1, 2); R.hang('i_hang_buoy0', 11, 2);
      R.putl('i_ybench_e', 11, 6); R.putl('i_xcrate3', 1, 8); R.putl('i_coil', 11, 8);
    }, false);
  }
  const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
  const bytes = (v) => typeof v === 'string' ? Uint8Array.from(atob(v), c => c.charCodeAt(0)) : v;
  // Die Fähre: Die Metalltreppe und das Dach des Deckshauses (die Brückennock) werden begehbar, hinter der Tür liegt das Steuerhaus.
  // Damit Figuren auf Treppe und Dach nicht vom Deckshaus verdeckt werden, wird es zerlegt: Dach, Treppe und der Treppenschacht der
  // Front werden in die (flachen) Bodenbilder des Schiffs gebacken; stehend bleiben nur die Frontwand links und rechts der Treppe
  // und die beiden Rettungsboote (unter denen man auf den Seitengängen hindurchgeht). Alles pixelgenau aus dem Objektblatt des Schiffs, ohne Skalierung.
  // Diagonal gedrehte Gebäude (Name endet auf _ne/_nw/_se/_sw/_e/_w, mindestens 3 Zellen breit) hatten nur ihr rechteckiges
  // Sperrfeld: neben der schrägen Wand blieben Zellen frei, und wer dort ging, verschwand hinter dem Bild in der Wand. Jetzt wird
  // jede Zelle gesperrt, deren Mitte das Bild deckt (Alpha), außer rund um die Türen (Türpunkt bzw. Türzelle, 1 Zelle Rand).
  // Ausgenommen die Pfahlbungalows der Commons (bungalow*): hinter ihnen liegt der Strand, auf dem Figuren stehen.
  // Welche Zellen das sind, misst der Kartengenerator am Bild (tools/mapgen/sheets.py, diagonals): world.json › maps[…].diag =
  // [Zellennummern y·w + x]. Früher las diese Datei dafür beim Start das ganze Objektblatt; seit die Sprites auf mehrere Blätter
  // verteilt sind und nur bei Bedarf geladen werden, kommt das Ergebnis mit den Weltdaten.
  function maskDiagonals(D) {
    if (window.__ppNoMask) return;
    for (const m of Object.values(D.maps)) {
      if (m.inside || !m.diag || !m.diag.length) continue;
      const B = bytes(m.block).slice(); for (const k of m.diag) B[k] = 1; m.block = B;
    }
  }
  // Regel (Autor): Ein Weg, der an den Kartenrand stößt, muss dort hinüberführen oder sichtbar enden. Randzellen aus Weg-Terrain,
  // die nicht in die Nachbarkarte führen (kein Ausgang, oder drüben gesperrt/Wasser), werden zu Boden der Umgebung; unter Bäumen
  // (gesperrt) auch die Wegzellen dahinter. Läuft ein Weg am Rand entlang, rückt er eine Zelle nach innen, damit er breit bleibt.
  function fixEdges(D) {
    if (window.__ppNoEdgeFix) return;
    const PATH = new Set(['dirt', 'cobble', 'plaza', 'plank', 'gravel'].map(n => D.terrains.indexOf(n)));
    const GROUND = new Set(['grass', 'meadow', 'shade'].map(n => D.terrains.indexOf(n))), grass = D.terrains.indexOf('grass');
    const terrOf = (m) => bytes(m.terr);
    for (const [id, m] of Object.entries(D.maps)) {
      if (m.inside || !m.terr) continue;
      const TR = terrOf(m).slice(), B = bytes(m.block); let changed = 0;
      const W = m.w, H = m.h, at = (x, y) => y * W + x;
      const repl = (x, y) => {   // häufigstes Nicht-Weg-Terrain ringsum (begehbar), sonst Gras
        const n = {}; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const v = TR[at(X, Y)]; if (!PATH.has(v) && v >= 2) n[v] = (n[v] || 0) + 1; }
        let best = grass, c = 0; for (const k in n) if (n[k] > c) { c = n[k]; best = +k; } return best;
      };
      for (const s of ['N', 'S', 'W', 'E']) {
        const to = m.exits && m.exits[s], N = to && D.maps[to], NB = N && bytes(N.block), NT = N && terrOf(N);
        const len = s === 'N' || s === 'S' ? W : H;
        for (let k = 0; k < len; k++) {
          const cell = (d) => s === 'N' ? [k, d] : s === 'S' ? [k, H - 1 - d] : s === 'W' ? [d, k] : [W - 1 - d, k];
          const [x, y] = cell(0), i = at(x, y); if (!PATH.has(TR[i])) continue;
          if (N && B[i] !== 1) {
            const tx = s === 'W' ? N.w - 1 : s === 'E' ? 0 : x, ty = s === 'N' ? N.h - 1 : s === 'S' ? 0 : y;
            if (tx < N.w && ty < N.h && NB[ty * N.w + tx] !== 1 && NT[ty * N.w + tx] >= 2) continue;   // führt hinüber
          }
          if (B[i] === 1) { for (let d = 0; d < 6; d++) { const [X, Y] = cell(d), j = at(X, Y); if (!PATH.has(TR[j]) || B[j] !== 1) break; TR[j] = repl(X, Y); changed++; } continue; }
          TR[i] = repl(x, y); changed++;
          const [x1, y1] = cell(1), [x2, y2] = cell(2);
          if (PATH.has(TR[at(x1, y1)]) && !PATH.has(TR[at(x2, y2)]) && GROUND.has(TR[at(x2, y2)]) && B[at(x2, y2)] !== 1) TR[at(x2, y2)] = TR[at(x1, y1)];
        }
      }
      if (changed) m.terr = TR;
    }
  }
  // Möbel nie in der Seitenwand (Spielgestalter 8.12.2026: „Hier steht ein Bett teilweise in der Wand … kommt wohl auch auf anderen
  // Maps vor“). Die Raumbauer (tools/mapgen/rooms.py, room-builder.js) setzen jedes Stück mittig auf seine Zelle; was breiter ist als
  // die Zelle (Betten 24 px, Sofas, Scheinwerfer …) ragt an der Seitenwand mit seinen deckenden Spalten über den Boden hinaus, und die
  // Wandkrone ist eine glatte Fläche, auf der jedes Pixel auffällt (vorher 947 Stücke in 259 Räumen, meist 3–5 px). Hier rückt jedes
  // stehende Stück in Innenräumen um ganze Pixel zurück auf den Boden seiner Reihen (gemessen an den Seitenprofilen world.json › side,
  // je Höhenband die deckenden Spalten; ohne Profil das Bildrechteck), höchstens 16 px; wo es breiter ist als der Boden, mittig.
  // Was unmittelbar davor auf derselben Achse steht (Truhe am Fußende), rückt um dasselbe Stück mit. Nachbarn auf derselben
  // Grundlinie, die es dadurch stärker überdeckt als vorher, rücken in dieselbe Richtung mit, soweit ihre
  // eigenen Wände es erlauben. Gesperrte Zellen bleiben, wie sie sind (nur das Bild rückt). Karten mit Zuständen (map-states.js,
  // Objekte werden dort über ihre Lage erkannt) bleiben unberührt. Abschalten zum Vergleich: window.__ppNoWallFit = true.
  function fitWalls(D) {
    if (window.__ppNoWallFit || !D.decoIdx) return;
    const inv = {}; for (const [k, v] of Object.entries(D.decoIdx)) inv[v] = k;
    const SIDE = D.side || {}, T = 16, MAX = 16;
    const deco16 = (m) => {
      if (typeof m.deco !== 'string') return m.deco;
      const u = bytes(m.deco); if (u.length !== m.w * m.h * 2) return null;
      const dv = new DataView(u.buffer, u.byteOffset, u.length), a = new Uint16Array(m.w * m.h); for (let i = 0; i < a.length; i++) a[i] = dv.getUint16(i * 2, true); return a;
    };
    const bands = (n, md) => { const s = SIDE[n], out = []; for (let i = 0; i < 6; i++) { const y0 = Math.floor(i * md[3] / 6), y1 = Math.floor((i + 1) * md[3] / 6) - 1; if (y1 < y0) continue;
      if (s) { if (s[i * 2] >= 0) out.push([y0, y1, s[i * 2], s[i * 2 + 1]]); } else out.push([y0, y1, 0, md[2] - 1]); } return out; };
    for (const m of Object.values(D.maps)) {
      if (!m || !m.inside || !Array.isArray(m.objs) || !m.deco || m.states) continue;
      const dc = deco16(m); if (!dc || dc.length < m.w * m.h) continue;
      const W = m.w, H = m.h, fl = (x, y) => x >= 0 && y >= 0 && x < W && y < H && /^f_/.test(inv[dc[y * W + x]] || '');
      // Spielraum eines Stücks an seiner Lage x: [wie weit nach links, wie weit nach rechts] ohne Wand; null = es steht nicht auf Boden
      const room = (P, x) => { const ax = Math.floor(x / T), fy = Math.floor((P.o[2] - 1) / T); if (!fl(ax, fy)) return null;
        let lo = -1e9, hi = 1e9;
        for (const [y0, y1, l, r] of P.b) for (let cy = Math.floor((P.o[2] - P.md[3] + y0) / T); cy <= Math.floor((P.o[2] - P.md[3] + y1) / T); cy++) {
          if (!fl(ax, cy)) continue;
          let lx = ax; while (fl(lx - 1, cy)) lx--; let rx = ax; while (fl(rx + 1, cy)) rx++;
          const left = x - P.md[8]; lo = Math.max(lo, lx * T - (left + l)); hi = Math.min(hi, (rx * T + T - 1) - (left + r));
        }
        return [lo, hi]; };   // lo > 0: ragt links in die Wand (so weit nach rechts muss es); hi < 0: rechts
      const P = [];
      for (const o of m.objs) { const n = D.names[o[0]], md = D.ometa[o[0]]; if (!n || !md || md[6] || /^i_rug|^i_mat/.test(n)) continue; P.push({ o, n, md, b: bands(n, md), x0: o[1], k: P.length }); }
      const ov = (a, b) => { const ta = a.o[2] - a.md[3], tb = b.o[2] - b.md[3]; let c = 0;
        for (const [ay0, ay1, al, ar] of a.b) for (const [by0, by1, bl, br] of b.b) { if (Math.min(ta + ay1, tb + by1) < Math.max(ta + ay0, tb + by0)) continue;
          c = Math.max(c, Math.min(a.o[1] - a.md[8] + ar, b.o[1] - b.md[8] + br) - Math.max(a.o[1] - a.md[8] + al, b.o[1] - b.md[8] + bl) + 1); } return c; };
      const base = new Map(); for (const q of P) { if (!base.has(q.o[2])) base.set(q.o[2], []); base.get(q.o[2]).push(q); }
      const before = new Map(); for (const g of base.values()) for (const a of g) for (const b of g) if (a !== b) before.set(a.k + '|' + b.k, ov(a, b));
      const lim = (q) => { const r = room(q, q.o[1]); if (!r) return null; return [Math.max(-MAX, q.x0 - q.o[1] - MAX, Math.min(0, r[0])), Math.min(MAX, q.x0 - q.o[1] + MAX, Math.max(0, r[1]))]; };
      for (const q of P) { const r = room(q, q.o[1]); if (!r) continue; const [lo, hi] = r; let d = 0;
        if (lo > 0 && hi < 0) d = Math.round((lo + hi) / 2); else if (lo > 0) d = lo; else if (hi < 0) d = hi; else continue;
        q.o[1] += Math.max(-MAX, Math.min(MAX, d)); }
      // was unmittelbar davor auf derselben Achse steht (Truhe am Fußende des Betts, Stuhl vor dem Pult), rückt mit
      for (const q of P) { const d = q.o[1] - q.x0; if (!d) continue;
        for (const p of P) { if (p === q || p.o[1] !== p.x0 || p.x0 !== q.x0 || p.o[2] <= q.o[2] || p.o[2] - q.o[2] > 2 * T) continue;
          const L = lim(p); if (L) p.o[1] += Math.max(L[0], Math.min(L[1], d)); } }
      // Nachbarn mitnehmen (je Grundlinie, nach x sortiert, einige Durchgänge)
      for (const g of base.values()) {
        if (g.length < 2) continue;
        for (let pass = 0; pass < 6; pass++) { let moved = false; g.sort((a, b) => a.o[1] - b.o[1]);
          for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
            const a = g[i], b = g[j], was = before.get(a.k + '|' + b.k); const need = ov(a, b) - Math.max(1, was == null ? 0 : was); if (need <= 0) continue;
            const mover = a.o[1] !== a.x0 && b.o[1] === b.x0 ? b : b.o[1] !== b.x0 && a.o[1] === a.x0 ? a : null; if (!mover) continue;
            const L = lim(mover); if (!L) continue; const d = mover === b ? Math.min(need, L[1]) : -Math.min(need, -L[0]); if (d) { mover.o[1] += d; moved = true; } }
          if (!moved) break; }
      }
    }
  }
  // Dinge, die das Gelände nicht selbst sperrt, durch die man aber nicht laufen soll (Volleyballnetz, Schild, Bänke, Boote an Land):
  // ihre Fußzeile wird gesperrt.
  function blockObjs(D) {
    if (window.__ppNoBlockObjs) return;
    const SOLID = /^(volley|sign|i_bench_in|i_ybench|boat_|i_yboat_)/, T = 16;
    for (const [id, m] of Object.entries(D.maps)) {
      if (!m.objs) continue; const B = bytes(m.block).slice(); let changed = 0;
      for (const o of m.objs) {
        const n = D.names[o[0]], md = D.ometa[o[0]]; if (!n || !md || md[6] || !SOLID.test(n)) continue;
        const left = o[1] - md[8], y = Math.floor((o[2] - 1) / T); if (y < 0 || y >= m.h) continue;
        // Die Bildbreite schließt den Schlagschatten ein (ein Schild ist 16 px breit, sein Bild 50): Früher sperrte das neben jedem
        // Schild und Wegweiser ein bis zwei Zellen, auf denen nichts stand – „etwas Unsichtbares im Weg“ (Spielgestalter 14.12.2026).
        // Wer eine Stellfläche hat (md[4] × md[5] Zellen, mittig um den Anker), sperrt genau die; nur was keine hat (Volleyballnetz),
        // sperrt weiter über die Bildbreite. Draußen sperrt der Kartengenerator die Stellflächen ohnehin; dies fängt nur noch ab, was er
        // bewusst ohne Sperre gesetzt hat (Boote am Strand).
        if (md[4] > 0 && !m.inside) {                       // (Räume: unverändert, dort stehen die Stücke anders auf ihren Zellen)
          const x0 = Math.floor((o[1] - 8 * md[4]) / T);
          for (let cy = y - Math.max(1, md[5]) + 1; cy <= y; cy++) for (let cx = x0; cx < x0 + md[4]; cx++) if (cx >= 0 && cy >= 0 && cx < m.w && cy < m.h && B[cy * m.w + cx] !== 1) { B[cy * m.w + cx] = 1; changed++; }
          continue;
        }
        for (let cx = Math.floor((left + 2) / T); cx <= Math.floor((left + md[2] - 3) / T); cx++) if (cx >= 0 && cx < m.w && B[y * m.w + cx] !== 1) { B[y * m.w + cx] = 1; changed++; }
      }
      if (changed) m.block = B;
    }
  }
  // Einzelne Dinge entfernen (Autor: zwei Laternen viel zu dicht beieinander am Pool-Gelände); ihre Fußzelle wird wieder frei.
  function removeObjs(D) {
    const GONE = [['campus_sw', 'lamp', 536, 272]], T = 16;
    for (const [mid, name, x, y] of GONE) {
      const m = D.maps[mid]; if (!m || !m.objs) continue;
      const i = m.objs.findIndex(o => D.names[o[0]] === name && o[1] === x && o[2] === y); if (i < 0) continue;
      m.objs.splice(i, 1);
      const B = bytes(m.block).slice(), cx = Math.floor(x / T), cy = Math.floor((y - 1) / T);
      if (B[cy * m.w + cx] === 1) { B[cy * m.w + cx] = 0; m.block = B; }
    }
  }
  // Die Trial Domes innen (Autor: in den Placements spielen ALLE gleichzeitig, Schweizer System über alle Wohnheime): je Dome
  // zehn Duelltische in zwei Reihen zu fünf, Gänge dazwischen, Bildschirm (i_pairscreen; davor die Stelle „The screen“, 47) und Konsolen an der Rückwand, Scheinwerfer, Bänke an den
  // Seiten, der Stuhl der Schiedsrichterin vorn. Dome 2 hat in der Mitte der vorderen Reihe den Feature-Tisch auf einem Teppich.
  // DOME_TABLES: linke Kachel x und Zeile y jedes Tisches (i_duel: 2 Zellen, 46 px breit, mittig über x..x+1 gezeichnet); Spieler stehen
  // links (x-1, y) und rechts (x+2, y) — beide gleich weit vom Tischrand (x+3 stand eine Kachel zu weit rechts).
  const DOME_TABLES = [3, 9, 15, 21, 27].flatMap(x => [[x, 7], [x, 13]]);
  // Tische (Runde 5): Holo-Duelltische (tools/mapgen/c5_holo.py) statt der Holztische — i_holo in Bereitschaft, i_holo_on mit laufender
  // Projektion; gleiche Stellfläche wie i_duel (zwei Zellen), die Figuren der Szenen stehen weiter links (x-1) und rechts (x+2) davon.
  // open: Dome 3 und 4 (kein Turnierbetrieb): an der Hälfte der Tische sitzen Statisten aus höheren Jahrgängen mitten im Spiel
  // (i_holo_p1…3, vier Zellen: die Hocker stehen auf x-1 und x+2), die übrigen Tische sind frei.
  function dome(D, feature, seed, open) {
    return room(D, 33, 21, 'white', 'f_stone', seed, R => {
      R.hang('i_banner_red', 3, 2); R.hang('i_banner_blue', 29, 2); R.hang('i_banner_red', 12, 2); R.hang('i_banner_blue', 20, 2);
      R.putl('i_pairscreen', 15, 3); R.putl('i_console', 22, 3); R.putl('i_console', 8, 3);
      for (const [x, y] of DOME_TABLES) { if (feature && x === 15 && y === 7) R.putl('i_rug_blue', 15, 8, false); const k = (x / 6 | 0) + (y > 7 ? 2 : 0) + (seed & 3);
        if (open && k % 2 === 0 && R.putl('i_holo_p' + (1 + (k >> 1) % 3), x - 1, y)) continue;
        R.putl(R.SM.i_holo ? ((feature && x === 15 && y === 7) || (!open && k % 5 === 1) ? 'i_holo_on' : 'i_holo') : 'i_duel', x, y); }
      R.putl('i_armchair_blue', 16, 10);
      for (const [x, y] of [[1, 5], [31, 5], [1, 11], [31, 11]]) R.putl('i_spot', x, y);
      for (const y of [16]) { R.putl('i_pew_e', 1, y); R.putl('i_pew_e', 3, y); R.putl('i_pew_e', 29, y); R.putl('i_pew_e', 31, y); }
      // Zuschauerbänke vor der hinteren Reihe (Blick zu den Tischen), Punktetafeln, Schließfächer und Grün an der Rückwand
      for (const x of [6, 9, 21, 24]) R.putl('i_ybench_n', x, 17);
      R.hang('i_scoreboard', 5, 2); R.hang('i_scoreboard', 26, 2);
      R.putl('i_lockers', 11, 3); R.putl('i_lockers', 19, 3); R.putl('i_xplant_palm', 1, 3); R.putl('i_xplant_palm', 31, 3); R.putl('i_vending', 28, 3);
      R.putl('i_xplant_ficus', 13, 19); R.putl('i_xplant_ficus', 19, 19); R.putl('i_cardrack', 5, 3); R.putl('i_xtowels_blue', 25, 3);
      // jeder Tisch auf seiner Matte (abwechselnd rot und blau), Pokalvitrinen neben der Tür, Wasserspender und Wartebänke an den Seiten
      for (const [x, y] of DOME_TABLES) if (!(feature && x === 15 && y === 7)) R.putl(((x / 6 + y) & 1) ? 'i_rug_red' : 'i_rug_blue', x, y + 1, false);
      R.putl('i_trophy', 1, 19); R.putl('i_trophy', 4, 19); R.putl('i_trophy', 27, 19); R.putl('i_trophy', 30, 19);
      R.putl('i_cooler', 1, 8); R.putl('i_cooler', 31, 8); R.putl('i_ybench_e', 1, 14); R.putl('i_ybench_w', 31, 14);
      R.hang('i_notice', 14, 2); R.hang('i_clock', 18, 2);
    });
  }
  async function ship(D, base) {
    const F = D.maps.ferry; if (!F || D.__ship) return D; D.__ship = true;
    const idx = (n) => D.names.indexOf(n), iDH = idx('ship_deckhouse'), iST = idx('ship_stair');
    const dhO = F.objs.find(o => o[0] === iDH), stO = F.objs.find(o => o[0] === iST);
    if (!dhO || !stO) return D;
    // das Blatt des Schiffs in der Nachmittagsfassung (world.json › sheets; ometa[…][11] = Nummer des Blatts)
    const sheetOf = (m) => D.sheets && typeof m[11] === 'number' && D.sheets[m[11]] ? 'obj_' + D.sheets[m[11]].id + '.png' : null;
    const imgs = {}; try { for (const n of ['ship_deckhouse', 'ship_stair', 'ship_base_0', 'ship_base_1']) { const m = D.ometa[idx(n)], f = m && sheetOf(m); if (f && !imgs[f]) imgs[f] = await loadImg(base + f); } } catch (e) { return D; }
    const imgOf = (m) => m[11] && typeof m[11] === 'object' ? m[11] : imgs[sheetOf(m)];
    try { maskDiagonals(D); } catch (e) { console.warn('maskDiagonals', e); }
    try { fixEdges(D); } catch (e) { console.warn('fixEdges', e); }
    try { removeObjs(D); } catch (e) { console.warn('removeObjs', e); }
    try { blockObjs(D); } catch (e) { console.warn('blockObjs', e); }
    try { fitWalls(D); } catch (e) { console.warn('fitWalls', e); }
    const md = D.ometa[iDH], ms = D.ometa[iST], img = imgOf(md), imgS = imgOf(ms); if (!img || !imgS) return D;
    const dl = dhO[1] - md[8], dt = dhO[2] - md[3], sl = stO[1] - ms[8], st = stO[2] - ms[3];
    const RAIL = 213, G0 = 43, G1 = 65;            // Zeile der Dachreling (Bildzeile), Spalten des Treppenschachts in der Front
    for (const n of ['ship_base_0', 'ship_base_1']) {
      const ib = idx(n), bo = F.objs.find(o => o[0] === ib); if (!bo) continue;
      const mb = D.ometa[ib], bl = bo[1] - mb[8], bt = bo[2] - mb[3];
      const c = document.createElement('canvas'); c.width = mb[2]; c.height = mb[3]; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const imgB = imgOf(mb); if (!imgB) continue;
      g.drawImage(imgB, mb[0], mb[1], mb[2], mb[3], 0, 0, mb[2], mb[3]);
      g.drawImage(img, md[0], md[1], md[2], RAIL, dl - bl, dt - bt, md[2], RAIL);
      g.drawImage(img, md[0] + G0, md[1] + RAIL, G1 - G0, md[3] - RAIL, dl + G0 - bl, dt + RAIL - bt, G1 - G0, md[3] - RAIL);
      g.drawImage(imgS, ms[0], ms[1], ms[2], ms[3], sl - bl, st - bt, ms[2], ms[3]);
      D.names.push(n + '_roof'); D.ometa.push([0, 0, mb[2], mb[3], mb[4], mb[5], 1, mb[7], mb[8], mb[9], mb[10], c]); bo[0] = D.names.length - 1;
    }
    const piece = (n, sx, sy, w, h) => { D.names.push(n); D.ometa.push([md[0] + sx, md[1] + sy, w, h, 0, 0, 0, 0, 0, null, null, md[11]]); return D.names.length - 1; };
    const fl = piece('ship_front_l', 0, RAIL, G0, md[3] - RAIL), fr = piece('ship_front_r', G1, RAIL, md[2] - G1, md[3] - RAIL);
    const bl = piece('ship_lifeboat_l', 8, 56, 21, 70), br = piece('ship_lifeboat_r', 175, 56, 22, 70);
    F.objs = F.objs.filter(o => o !== dhO && o !== stO).concat([[fl, dl, dhO[2]], [fr, dl + G1, dhO[2]], [bl, dl + 8, dt + 126], [br, dl + 175, dt + 126]]);
    // begehbar: die Treppe (Spalte 13, Zeilen 23–27), die Tür des Steuerhauses (13, 22) und der schmale Gang vor seiner Front
    // (Zeile 23, Spalten 12–19). Spalte 11 und das übrige Dach bleiben zu: dort grenzt das Deckshaus an die Seitengänge.
    const B = bytes(F.block).slice(), TR = bytes(F.terr).slice(), plank = D.terrains.indexOf('plank');
    const open = [[13, 22], [13, 24], [13, 25], [13, 26], [13, 27]]; for (let x = 12; x <= 19; x++) open.push([x, 23]);
    for (const [x, y] of open) { B[y * F.w + x] = 0; TR[y * F.w + x] = plank; }   // unter dem Deckshaus steht „deep“ (nicht begehbar)
    // Zeile 11 liegt hinter der Dachreling (Bildzeile RAIL): früher verdeckte das stehende Deckshaus den Gang, seit das Dach flach
    // gebacken ist, liefe man über das Dach. Spalten 11–21 (die Dachbreite) sperren; die Seitengänge (9–10, 22–23) bleiben offen.
    for (let x = 11; x <= 21; x++) B[11 * F.w + x] = 1;
    // Die Ladeluke vor dem Steuerhaus (Spalten 15–17) beginnt im Bild erst bei y = 137, gesperrt war aber schon ab der Kachelgrenze
    // y = 128: man blieb sichtbar vor ihrer Oberkante stehen. Zeile 8 dort freigeben und die Luke pixelgenau sperren (engine.js rects):
    // Deckel 239–288 ab y = 137, die gestreiften Seitenrahmen 237–290 ab y = 141; Zeilen 9–10 bleiben ohnehin gesperrt.
    // Links bleibt so der schmale Durchgang (Spalte 14) zwischen Luke und Kofferkarren offen.
    for (let x = 15; x <= 17; x++) { B[8 * F.w + x] = 0; TR[8 * F.w + x] = plank; }
    F.rects = (F.rects || []).concat([[239, 137, 50, 39], [237, 141, 54, 35]]);
    // Dasselbe bei der breiten Luke am Bug (vier Schlitze): Bild x 221–307, y 489–531, gesperrt waren aber Zeile 30 ab y = 480
    // (Spalten 14–18) und links daneben die ganze Kachel (13, 31). Beides freigeben, die Luke samt Streifenrahmen pixelgenau sperren.
    for (const [x, y] of [[14, 30], [15, 30], [16, 30], [17, 30], [18, 30], [13, 31]]) { B[y * F.w + x] = 0; TR[y * F.w + x] = plank; }
    F.rects = F.rects.concat([[221, 489, 87, 43]]);
    // Die beiden Stangen des Sonnensegels am Heck (ship_awning, Bild x 303–368, y 91–144) waren ohne Sperre: Stangen x 304–307 und
    // 364–367, y 126–144. Das Segel darüber und die Bank darunter bleiben, wie sie sind.
    F.rects = F.rects.concat([[304, 126, 4, 19], [364, 126, 4, 19]]);
    F.block = B; F.terr = TR;
    F.doors = (F.doors || []).concat([[13, 22, 'ferry__1', 0, -1]]);
    F.places = (F.places || []).filter(p => p.id !== 'ferry_bridge');
    if (window.CalderaRooms) {
      const R = wheelhouse(D); R.name = 'The Wheelhouse'; R.out = ['ferry', 13, 22];
      R.places = [{ id: 'ferry_bridge', name: 'The Wheelhouse', x: R.spawn[0], y: 5, text: 'Brass, polished wood, a spoked wheel and the island dead ahead through the windows.' }];
      D.maps.ferry__1 = R;
    }
    return D;
  }

  // Aufschriften der Schilder (engine.js lookText): was wirklich auf dem Schild steht. Fehlt ein Eintrag, zeigt das Schild
  // den Namen des nächsten Ortes in Großbuchstaben.
  const SIGNS = {
    commons_beach: 'THE COMMONS \u2014 EVERYBODY STARTS SOMEWHERE',
    commons_shore: 'NO LIFEGUARD ON DUTY \u00b7 SWIM AT YOUR OWN RISK',
    bonfire_pit: 'BONFIRE PIT \u00b7 FIRES OUT BY ONE \u00b7 MAMA IS WATCHING',
    commons_kitchen: "MAMA'S KITCHEN \u00b7 DINNER AT SIX \u00b7 NO DECKS AT THE TABLE",
    main_gate: 'PIXEL ACADEMY \u00b7 WELCOME, DUELISTS',
    ferry_dock: 'ACADEMY FERRY \u00b7 SMUG COINS ONLY PAST THE ARCH',
    campus_store: 'THE CAMPUS STORE \u00b7 BOOSTERS AT LIST PRICE',
    job_board: 'JOB BOARD \u00b7 YELLOW: CAMPUS \u00b7 GREEN: TOWN \u00b7 RED: URGENT',
    rare_lobby: 'RARE HALL \u00b7 RESIDENTS AND SIGNED-IN GUESTS',
    trial_dome: 'TRIAL DOMES 1\u20134 \u00b7 RANKED MATCHES BY BOOKING',
    duel_terraces: 'DUEL TERRACES \u00b7 RESULTS TO THE REGISTRAR OR THEY DID NOT HAPPEN',
    great_arena: 'THE GREAT ARENA',
    quad: 'THE QUAD \u00b7 KEEP OFF THE FOUNTAIN',
    library: 'THE LIBRARY \u00b7 SILENCE, PLEASE \u00b7 NO SHUFFLING',
    infirmary: 'INFIRMARY \u00b7 RING THE BELL',
    pool: 'POOL \u00b7 LANES IN DORM COLORS \u00b7 NO DIVING',
    spectral_lobby: 'SPECTRAL TOWER \u00b7 BY INVITATION',
  };
  function patch(D) {
    if (D.__island) return D; D.__island = true;
    addSprites(D);
    const M = D.maps, C = M.commons;
    for (const m of Object.values(M)) for (const pl of (m.places || [])) if (SIGNS[pl.id]) pl.sign = SIGNS[pl.id];
    // Nummern an die Türen
    for (const [id, n] of Object.entries(BUNGALOWS)) if (M[id]) M[id].name = 'Bungalow ' + n;
    if (M.commons__6) M.commons__6.name = 'Bungalow 7 — Your Room';
    // Bungalow 1: die Küche. Der alte Küchenraum (großes Haus) wird das Haus des Stewards.
    if (M.commons__0 && window.CalderaRooms) {
      const K = kitchen(D); K.name = 'Bungalow 1 — Mama\'s Kitchen'; K.out = M.commons__0.out; K.places = [{ id: 'commons_kitchen', name: 'Mama\'s Kitchen', x: K.spawn[0], y: 6, text: 'One long table, one blackened range, and room for one more on the bench.' }]; M.commons__0 = K;
      const B7 = bungalow7(D); B7.name = 'Bungalow 7 — Your Room'; B7.out = M.commons__6.out; B7.places = [{ id: 'commons_room', name: 'Bungalow 7 — Your Room', x: B7.spawn[0], y: 6, text: 'One plank room: two iron beds side by side on the left, the third under the window with its teal shutters, a trunk at the foot of each, and a ceiling fan that ticks on every fourth turn.' }]; M.commons__6 = B7;
      const L = laundry(D); L.name = 'Bungalow 8 — The Laundry'; L.out = M.commons__7.out; L.places = [{ id: 'commons_laundry', name: 'The Laundry', x: L.spawn[0], y: 6, text: 'Four machines, three dryers and a rota nobody follows.' }]; M.commons__7 = L;
    }
    // die Trial Domes: größer, zehn Tische je Dome (Name und Ausgang bleiben)
    if (window.CalderaRooms) for (const [id, feat, seed] of [['campus_west__1', false, 21], ['campus_west__2', true, 22]]) {
      if (!M[id]) continue; const old = M[id], Dm = dome(D, feat, seed); Dm.name = old.name; Dm.out = old.out; Dm.places = old.places || []; M[id] = Dm;
    }
    // Die beiden hinteren Kuppeln (Räume __3 und __4, bisher „Dome 3 und 4“): Übungshallen der höheren Jahrgänge, dieselbe Halle,
    // offen bespielt (siehe dome, open). Trial Domes gibt es genau zwei (Spielgestalter 18.12.2026); darum heißen sie „Practice Hall“.
    if (window.CalderaRooms && D.names.indexOf('i_holo_p1') >= 0) for (const [id, seed] of [['campus_west__3', 23], ['campus_west__4', 24]]) {
      if (!M[id]) continue; const old = M[id], Dm = dome(D, false, seed, true); Dm.name = 'Practice Hall'; Dm.out = old.out; Dm.places = old.places || []; M[id] = Dm;
    }
    if (C) {
      C.places = C.places.filter(p => p.id !== 'commons_kitchen');
      C.places.push({ id: 'steward_house', name: 'The Steward\'s House', x: 60, y: 11, text: 'Keys, repair slips and the lost-property crate. Knock first.' });
    }
    if (M.commons__8) M.commons__8.name = 'The Steward\'s House';
    return D;
  }

  // Stellen für Figuren auf der Fähre und der Insel: [Karte, Zelle x, Zelle y]
  const SPOTS = {
    ferry_port_a: ['ferry', 9, 14], ferry_port_b: ['ferry', 9, 18], ferry_port_c: ['ferry', 9, 22],
    ferry_star_a: ['ferry', 23, 14], ferry_star_b: ['ferry', 23, 18], ferry_star_c: ['ferry', 23, 22],
    ferry_bow_l: ['ferry', 12, 33], ferry_bow_r: ['ferry', 20, 33], ferry_bow_tip: ['ferry', 16, 36], ferry_bow_bench: ['ferry', 14, 35],
    ferry_stern_l: ['ferry', 11, 10], ferry_stern_r: ['ferry', 21, 10], ferry_stern_rail: ['ferry', 16, 5],
  };
  window.CalderaIsland = { DOME_TABLES, patch, ship, BUNGALOWS, bungalow: id => BUNGALOWS[id] || null, SPOTS, LOOK, ART, PAL };
})();
