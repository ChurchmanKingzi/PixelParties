// Die Bungalows der Commons, persönlich eingerichtet (geladen nach island.js, vor dem Start der Karte).
//   • Jede Bewohnerin und jeder Bewohner der Bungalows 2–7 bringt eigene Dinge mit (eigene Sprites unten, Figurenmaßstab,
//     schattiert): Nathan und Baylee in Bungalow 7 je zwei, alle anderen je eines. Wer wo wohnt: 91-ambient.js (Schlafplätze).
//     Dafür fliegt beliebige Deko aus den erzeugten Räumen (Instrumente, Stehlampen, Staffeleien, Koffer: DROP); wo ein
//     persönliches Stück an der Wand hängt, ersetzt es ein beliebiges Bild oder Poster.
//   • Die Stücke werden zur Laufzeit gestellt, nichts ist an feste Zellen gebunden (der Kartengenerator darf die Räume neu würfeln):
//     Bodenstücke zuerst an eine freie, saubere Zelle an der Rückwand oder Seitenwand (kein Sprite überlappt, keine Figurenzelle aus
//     keep-cells.js, nicht am Eingang, der Raum bleibt ganz erreichbar), sonst auf die Zelle eines entfernten Deko-Stücks.
//   • Bungalow 7: Das eigene Bett und die eigene Truhe haben eigene Texte. Welches Bett Rowans ist, entscheidet die Geschichte
//     (S.vars.bed_rowan: Fenster = türkis, sonst rot); solange nichts entschieden ist, bleiben die allgemeinen Texte.
//     Eine Lagerfunktion gibt es im Spiel nicht, die Truhe hat darum nur ihren Text.
//   • Jedes Stück hat einen kurzen LOOK-Text (was man sieht und wem es gehört, nichts aus der Geschichte).
//
// TODO (später, hier nur vorbereitet): Gegenstände für den EIGENEN Bungalow als Belohnung oder Fundstück.
//   PPBungalow.define(id, { sprite: <Name eines vorhandenen Sprites> | art: [Pixelzeilen], wall: bool, look: 'Text' })
//       meldet ein Stück an. Mit eigener Grafik (art, Farben aus PAL; look gilt nur dann) beim Laden des Skripts aufrufen,
//       also vor dem Start der Karte.
//   PPBungalow.add(id) → true, wenn es noch nicht dort steht und ein Stellplatz frei ist. Es erscheint sofort in Bungalow 7
//       und steht im Spielstand: S.vars.bungalowItems = [id, …] (Reihenfolge = Stellplatz; fehlt das Feld, steht nichts).
//   PPBungalow.remove(id), PPBungalow.has(id), PPBungalow.free() → { floor, wall } freie Stellplätze (SLOTS unten).
//   Offen: woher die Stücke kommen (Belohnungen, Funde), und ob man sie umstellen darf.
(function () {
  'use strict';
  if (window.PPBungalow) return;
  const T = 16;
  // Farben aus data/palette.json (Buchstaben wie in sprites-pal.js)
  const PAL = { K: '#08060c', k: '#282834', y: '#59606e', Y: '#a8a8a8', 1: '#e6e6e6', 2: '#7f7f7f', 3: '#535353', 4: '#323232', H: '#ffffff', W: '#f1e5fa', S: '#ebdcc1', A: '#e0c085',
    f: '#f7e0b5', F: '#c7855b', B: '#9d612f', b: '#6e4421', z: '#5a341a', Z: '#3a2412', R: '#fe7476', X: '#ef2929', x: '#8b0d0d', r: '#710122', 0: '#ae264c', O: '#f29a3e', o: '#ff7d00',
    6: '#aa5300', E: '#fad54a', j: '#fff196', G: '#fbc86a', g: '#d1a148', N: '#5bbd7e', n: '#b3f9cf', d: '#29663f', T: '#167927', t: '#0f2412', L: '#87cc00', 7: '#3a5a25', C: '#07aec5',
    c: '#91e6e6', 8: '#1788bd', I: '#b4dff8', U: '#4e77ca', u: '#02398c', v: '#14285a', D: '#89abdc', Q: '#702db3', q: '#2e0a51', m: '#fc69c6', s: '#f3bad3', p: '#e58092' };
  // Ein Zeichen = ein Kartenpixel, '.' durchsichtig.
  const ART = {
    bp_flask: ['....kkkk....', '...k1YYk....', '...k8CCk....', '..kcCC88k...', '..kcCC88k.kk', '..kcCCC8kk1Y', '..kcCC88kY2k', '..kCC888kkk.', 'ZZZZZZZZZZZZ', 'ZAAAAAAAAAgZ', 'ZBBbBBbBBbBZ', 'ZBBbBBbBBbBZ', 'ZbbzbbzbbzbZ', 'ZBBbBBbBBbBZ', 'ZbbzbbzbbzbZ', '.ZZZZZZZZZZ.'],
    bp_herbcrate: ['...T...L..T...', '..TLT.LNL.TL..', '.TLNTTLNLTLNT.', '.dTLTdTLTdTLd.', 'ZZZZZZZZZZZZZZ', 'ZARXAAOOAAEEAZ', 'ZAxRAA6OAAgEAZ', 'ZZZZZZZZZZZZZZ', 'ZBBBbBBBBbBBBZ', 'ZBBBbBBBBbBBBZ', 'ZbbbzbbbbzbbbZ', 'ZBBBbBBBBbBBBZ', 'ZBBBbBBBBbBBBZ', 'ZbbbzbbbbzbbbZ', '.ZZZZZZZZZZZZ.'],
    bp_beetlecase: ['ZZZZZZZZZZZZZZZZ', 'ZBBBBBBBBBBBBBbZ', 'ZBSSSSSSSSSSSSbZ', 'ZBSTSSUSSXSSESbZ', 'ZBSdSSuSSxSSgSbZ', 'ZBSSSSSSSSSSSAbZ', 'ZBSSQSSNSSOSSSbZ', 'ZBSSqSSdSS6SSSbZ', 'ZBSSSSSSSSSSSAbZ', 'ZBS3SSXSSUSS7SbZ', 'ZBSkSSrSSvSStSbZ', 'ZBSSAAAAAAAAAAbZ', 'ZbbbbbbbbbbbbbbZ', 'ZZZZZZZZZZZZZZZZ'],
    bp_rabbit: ['..kk....kk..', '.kWHk..kHWk.', '.kWsk..ksWk.', '.kWsk..ksWk.', '.kWWkkkkWWk.', '.kHWWWWWWWk.', 'kHWkWWWWkW1k', 'kWWWWppWWW1k', '.kWWWWWWW1k.', '.kW1WWWW1Wk.', 'kkWW1WW11Wkk', 'kURRRRRRRRUk', 'kuUUUUUUUUuk', '.kkkkkkkkkk.'],
    bp_pinboard: ['ZZZZZZZZZZZZZZZZZZ', 'ZFFFFFFFFFFFFFFFFZ', 'ZFHHHHFFXFFHHHHHFZ', 'ZFHUUHFSSSFHccHHFZ', 'ZFHUUHFSRSFHccHHFZ', 'ZFH22HFSSSFH222HFZ', 'ZFHHHHFS2SFHHHHHFZ', 'ZFFFFFFSSSFFFFEFFZ', 'ZFEFHHHFFFFHHHHFFZ', 'ZFFFHNHFFBFHmmHFFZ', 'ZFFFHNHFFFFH22HFFZ', 'ZFBFHHHFFFFHHHHFBZ', 'ZBBBBBBBBBBBBBBBBZ', 'ZZZZZZZZZZZZZZZZZZ'],
    bp_boots: ['.kkkk..kkkk...', '.k4yk..k4yk...', '.k4yk..k4yk...', '.k44k..k44k...', '.k44kk.k44kk..', '.k4yy4kk4yy4k.', '.k44444k44444k', '.kkkkkkkkkkkkk', 'ZZZZZZZZZZZZZZ', 'ZAAAAAAAAAAAgZ', 'ZBBBBkkkkBBBBZ', 'ZBBBBBBBBBBBBZ', 'ZbbbbbbbbbbbbZ', '.ZZZZZZZZZZZZ.'],
    bp_teatray: ['......kk......', '....kkRRkk....', '...kRHRRHRk...', '..kRRHRRHRRk.k', '.kkRRRRRRRxkkW', 'kWkRHRRHRRxk1k', 'k1kRRHRRHRxkk.', '.kkRRRRRRxxk..', '..kkkkkkkkkk..', 'ZZZZZZZZZZZZZZ', 'ZAAAAAAAAAAAgZ', 'ZZbZZZZZZZZbZZ', '.ZbZ......ZbZ.', '.ZbZ......ZbZ.', '.ZZZ......ZZZ.'],
    bp_rose: ['kkkkkkkkkkkk', 'k4444444443k', 'k4SSSSSSSS3k', 'k4SSSr0SSS3k', 'k4SSr0rrSS3k', 'k4SSrr0rSS3k', 'k4SSSrrSSS3k', 'k4SSSS7SSS3k', 'k4SS7S7SSS3k', 'k4SSS77SSS3k', 'k4SSSS7S7S3k', 'k4SSSS77SS3k', 'k4SSSS7SSA3k', 'k4SSSSSAAA3k', 'k3333333333k', 'kkkkkkkkkkkk'],
    bp_watchbox: ['ZZZZZZZZZZZZZZZZ', 'ZBBBBBBBBBBBBBbZ', 'ZBrrrrrrrrrrrrbZ', 'ZBrrEEErrr1r2rbZ', 'ZBrEHHHErrrrrrbZ', 'ZBrEHkHErrgrgrbZ', 'ZBrEHHHErrrgrrbZ', 'ZBrrEEErrrgrgrbZ', 'ZBr2r1rrrrrrYrbZ', 'ZBrrrrxxxxxxxxbZ', 'ZbbbbbbbbbbbbbbZ', 'ZZZZZZZZZZZZZZZZ'],
    bp_sockrack: ['Z..............Z', 'ZZZZZZZZZZZZZZZZ', 'ZAAAAAAAAAAAAAgZ', 'ZZZZZZZZZZZZZZZZ', 'Zb.kk..kk..kk.bZ', 'ZbkHHkkRRkkUUkbZ', 'ZbkHHkkRRkkUUkbZ', 'ZbkH1kkRxkkUukbZ', 'ZbkHHkkRRkkUUkbZ', 'ZbkHHHkRRRkUUUkZ', 'Zbk11HkxxRkuuUkZ', 'Zb.kkk.kkk.kkkbZ', 'Zb............bZ', 'ZZb..........bZZ', '.Zb..........bZ.', '.ZZ..........ZZ.'],
    bp_cashbox: ['...kkkkkkkk...', '..kNNNNNNNNk..', '..kNdddddNdk..', '..kNNNEENNdk..', '..kddddddddk..', '.kkkkkkkkkkkk.', 'kxRRRRRRRRRRSk', 'kxRRRRRRRRRRSk', 'kkkkkkkkkkkkkk', 'ZAAAAAAAAAAAgZ', 'ZBBBBbBBBbBBBZ', 'ZbbbbzbbbzbbbZ', '.ZZZZZZZZZZZZ.'],
    bp_rope: ['....kkkkkk....', '..kkOOoOOOkk..', '.kOoOOOOoOOOk.', 'kOOOkkkkkkOoOk', 'koOk......kOOk', 'kOOk......kOok', 'kOOOkkkkkkO6Ok', '.koOOOoOO666k.', '..kkO66666kk1k', '....kkkkkkk1Yk', '.........k1kYk', '..........kkk.'],
    bp_candles: ['.....kk.....', '.....SS.....', '....k44k....', '.kk.k43k.kk.', '.SS.k44k.SS.', 'k44kk43kk44k', 'k43kk44kk43k', 'k44kk43kk44k', 'k43kk44kk43k', 'k44kk44kk44k', 'kkkkkkkkkkkk', 'kY1111111Y2k', '.kkkkkkkkkk.'],
    bp_gloves: ['......kk......', '.....k22k.....', '....kS..Sk....', '...kS....Sk...', '..kkk....kkk..', '.kXXXk..kXXXk.', 'kXRXXXkkXXXRXk', 'kXRXXXkkXXXRXk', 'kXXXXXkkXXXXXk', 'kXXXXxkkxXXXXk', '.kXXxk..kxXXk.', '.kHHHk..kHHHk.', '.k111k..k111k.', '..kkk....kkk..'],
    bp_blankets: ['.kkkkkkkkkkkk.', 'kRRxRRxRRxRRRk', 'kxxxxxxxxxxxxk', 'kkkkkkkkkkkkkk', 'kUUuUUuUUuUUUk', 'kUUuUUuUUuUUUk', 'kuuuuuuuuuuuuk', 'kkkkkkkkkkkkkk', 'kAAgAAgAAgAAAk', 'kAAgAAgAAgAAAk', 'kggggggggggggk', '.kkkkkkkkkkkk.'],
    bp_caseboard: ['ZZZZZZZZZZZZZZZZZZZZ', 'ZFFFFFFFFFFFFFFFFFFZ', 'ZFHHHFFFFXFFFFHHHHFZ', 'ZFH2HXXXXFXXFFH22HFZ', 'ZFHHHFFFFFFFXXHHHHFZ', 'ZFFFXFFEEEFFFFFXFFFZ', 'ZFFFFXFEEEFFFFXFFFFZ', 'ZFFFFFXFFFFFFXFFFFFZ', 'ZFSSSFFXFFFFXFFHHHFZ', 'ZFS2SFFFXXXXFFFH2HFZ', 'ZFSSSFFFFFFFFFFH2HFZ', 'ZFS2SFFFFNNNFFFHHHFZ', 'ZFSSSFFFFNNNFFFFFFFZ', 'ZBBBBBBBBBBBBBBBBBBZ', 'ZZZZZZZZZZZZZZZZZZZZ'],
    bp_casefiles: ['......kkk.....', '.....kIcIk....', '.....kcHck....', '.....kIcIk....', '......kkkb....', '.kkkkkkkkkbkk.', 'kAAAAAAAAAAbAk', 'kggggggggggggk', 'kkkkkkkkkkkkkk', 'kSSSSSSSSSSSSk', 'kAAAAAAAAAAAAk', 'kggggggggggggk', '.kkkkkkkkkkkk.'],
    bp_dino: ['.......kkkk...', '......kNNNNk..', '......kNkNNNk.', '......kNNNHHk.', '.k....kNNkkk..', 'kNk..kNNNk....', 'kNNkkNNNNkk...', '.kNNNNNdNNk...', '..kNNNddNk....', '..kdNkkNdk....', '..kNk..kNk....', 'ZZZZZZZZZZZZZZ', 'ZAAAAAAAAAAAgZ', 'ZBBBbBBBBbBBBZ', 'ZbbbzbbbbzbbbZ', '.ZZZZZZZZZZZZ.'],
    bp_toolbox: ['....kkkkkk....', '...k2kkkk2k...', '.kkkkkkkkkkkk.', 'kXXXXXXXXXXXXk', 'kXRRRRRRRRRRXk', 'kxxxxxEExxxxxk', 'kXXXXXXXXXGGGk', 'kXXXXXXXXGAGAk', 'kXXXXXXXXGGAGk', 'kxxxxxxxxgGGgk', 'kkkkkkkkkkgGgk', '..........kkk.'],
  };
  const WALL = { bp_beetlecase: 1, bp_pinboard: 1, bp_rose: 1, bp_watchbox: 1, bp_gloves: 1, bp_caseboard: 1 };
  const LOOK = {
    bp_flask: 'Freya’s enamel coffee flask and a tin mug, parked on a crate. The flask is still warm. It usually is.',
    bp_herbcrate: 'Hedda’s crate: tomatoes, carrots and a row of potted herbs. The basil is winning.',
    bp_beetlecase: 'Trixie’s beetle case. Twelve beetles on pins, each with a tiny handwritten tag.',
    bp_rabbit: 'A plush rabbit on a cushion, one ear bent. It is Inya’s, and it has clearly been hugged a lot.',
    bp_pinboard: 'Livvie’s pinboard: card sketches on design paper, pinned in rows and redrawn more than once.',
    bp_boots: 'Rana’s boots on a shoe-shine box, polished black enough to show you the ceiling.',
    bp_teatray: 'Maisie’s teapot under a knitted cozy, with one cup beside it. The cozy has seen a few winters.',
    bp_rose: 'A dried rose pressed behind glass, in a narrow black frame. It is Fiona’s. Nobody else here would hang it.',
    bp_watchbox: 'Leona’s shadow box: a pocket watch taken apart, every wheel and spring pinned in its place.',
    bp_sockrack: 'Viktor’s drying rack. Three socks, bone dry, lined up by color.',
    bp_cashbox: 'Tomi’s cash box, sitting on a receipt book as thick as a brick. The box is locked. The book is all numbers.',
    bp_rope: 'Ed’s climbing rope, coiled the proper way, with a carabiner clipped through the coil.',
    bp_candles: 'Sammy’s black candles on a tin tray. None of them is lit. All of them have been.',
    bp_gloves: 'Tobias’s boxing gloves, hung up by the laces. The leather is cracked across the knuckles.',
    bp_blankets: 'Dmitri’s blankets, three of them, folded square. On an island this warm.',
    bp_caseboard: 'Nathan’s corkboard: clippings, index cards and a length of red string running from pin to pin.',
    bp_casefiles: 'A stack of Nathan’s folders with a magnifying glass on top, placed exactly where you will trip over it.',
    bp_dino: 'Baylee’s model dinosaur, standing guard on a crate. Somebody has glued its tail back on, very carefully.',
    bp_toolbox: 'Baylee’s toolbox, with a pair of work gloves over the lid. The gloves are worn through at the thumbs.',
    i_bed_red_own: 'Your bed. Iron frame, thin mattress, and a pillow that already knows the shape of your head. Somehow it is the best bed you have ever had.',
    i_bed_teal_own: 'Your bed, under the window. Iron frame, thin mattress, and the sea turning over in its sleep on the other side of the shutters. Somehow it is the best bed you have ever had.',
    i_chest_own: 'Your trunk. Everything you brought to the island fits inside with room to spare, and you have stopped minding that. There is space in here for whatever comes next.',
  };
  // Wer was mitbringt, je Bungalow (Karten-Id). Bungalow 7 (commons__6) steht unten mit festen Wunschplätzen.
  const ROOMS = {
    commons__1: ['bp_flask', 'bp_herbcrate', 'bp_beetlecase'],
    commons__2: ['bp_rabbit', 'bp_boots', 'bp_pinboard'],
    commons__3: ['bp_teatray', 'bp_rose', 'bp_watchbox'],
    commons__4: ['bp_sockrack', 'bp_cashbox', 'bp_rope'],
    commons__5: ['bp_candles', 'bp_blankets', 'bp_gloves'],
  };
  const B7 = 'commons__6';
  // Bungalow 7: Wunschzelle je Stück (Boden: Zelle; Wand: Spalte der Rückwand). Ist sie belegt, sucht das Stück selbst einen Platz.
  const B7_ITEMS = [['bp_caseboard', 4], ['bp_casefiles', 10, 3], ['bp_toolbox', 1, 7], ['bp_dino', 1, 9]];
  // Freie Stellplätze in Bungalow 7 für spätere eigene Stücke (S.vars.bungalowItems): Boden [Zelle x, y], Wand = Spalte
  const SLOTS = { floor: [[9, 3], [15, 8], [13, 9], [3, 9], [15, 9]], wall: [15, 9] };
  const DROP = /^(i_xcello|i_xdrum|i_xguitar|i_xlampf|i_floorlamp|i_xeasel|i_xsuitcase|i_xtrunk)/;   // beliebige Deko, die weicht
  const WALLDROP = /^(i_hang_painting|i_poster)/;                                                   // beliebige Bilder, die ein Wandstück ersetzen darf

  const bytes = (v) => { if (typeof v !== 'string') return v; const s = atob(v), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  const canvasOf = (rows, pal) => { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const g = c.getContext('2d');
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const col = (pal || PAL)[row[x]]; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } }); return c; };
  const DEF = {};                                    // spätere eigene Stücke: id -> { sprite | art, wall, look }
  const IDX = {};                                    // Sprite-Name -> Nummer
  let world = null, base7 = null, sig = null;                    // base7: Sperrzellen von Bungalow 7 ohne die eigenen Stücke

  function addSprite(D, name, rows, wall) {
    if (IDX[name] != null) return IDX[name];
    const c = canvasOf(rows); IDX[name] = D.names.length; D.names.push(name);
    D.ometa.push([0, 0, c.width, c.height, wall ? 0 : 1, wall ? 0 : 1, wall ? 1 : 0, 0, c.width >> 1, null, null, c]);
    return IDX[name];
  }
  // Ein zweiter Name für ein Sprite der Karte (eigenes Bett, eigene Truhe) mit eigenem Text: eine eigene Leinwand, in die das Bild
  // aus dem Nachmittagsblatt kopiert wird (so dunkelt die Engine sie im unbeleuchteten Raum ab wie jedes Laufzeit-Sprite).
  // Bis das Blatt geladen ist, bleibt das Original stehen (ready).
  const ready = {}, FROM = {};                       // FROM: Zweitname -> Nummer des Originals
  function alias(D, name, from) {
    if (D.replace && D.replace[from] && D.names.indexOf(D.replace[from]) >= 0) from = D.replace[from];   // Möbel in Figurengröße (world.json › replace)
    const i = D.names.indexOf(from), md = D.ometa[i]; FROM[name] = i; if (i < 0 || IDX[name] != null || !md || typeof md[11] !== 'number' || !D.sheets || !D.sheets[md[11]]) return;
    const c = document.createElement('canvas'); c.width = md[2]; c.height = md[3];
    IDX[name] = D.names.length; D.names.push(name); D.ometa.push([0, 0, md[2], md[3], md[4], md[5], md[6], md[7], md[8], null, null, c]);
    if (D.side && D.side[from]) D.side[name] = D.side[from];
    const im = new Image();
    im.onload = () => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, md[0], md[1], md[2], md[3], 0, 0, md[2], md[3]); c.ppVer = (c.ppVer || 0) + 1; ready[name] = true; sig = null; };
    im.src = 'assets/map/obj_' + D.sheets[md[11]].id + '.png';
  }
  const boxOf = (D, o) => { const md = D.ometa[o[0]]; return [o[1] - md[8], o[2] - md[3], o[1] - md[8] + md[2], o[2]]; };
  const hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  // Zustand eines Raums zum Stellen: Sperrzellen, Figurenzellen, Erreichbarkeit
  function roomOf(D, id) {
    const m = D.maps[id]; if (!m || !m.inside || !Array.isArray(m.objs) || !m.spawn) return null;
    const B = Uint8Array.from(bytes(m.block)), w = m.w, h = m.h, keep = new Set();
    const K = window.PPKeepCells || {}; for (const c of ((K.rooms || {})[id] || [])) keep.add(c[1] * w + c[0]);
    let top = 0; for (let y = 0; y < h; y++) { let any = false; for (let x = 0; x < w; x++) if (B[y * w + x] !== 1) any = true; if (any) { top = y; break; } }
    const reach = () => { const seen = new Uint8Array(w * h), q = []; const go = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (B[i] === 1 || seen[i]) return; seen[i] = 1; q.push(i); };
      go(m.spawn[0], m.spawn[1]); for (let k = 0; k < q.length; k++) { const i = q[k], x = i % w, y = (i - x) / w; go(x + 1, y); go(x - 1, y); go(x, y + 1); go(x, y - 1); } return q.length; };
    return { m, B, w, h, keep, top, reach };
  }
  // Darf ein Bodenstück (Sprite s) auf die Zelle? Frei, keine Figurenzelle, nicht am Eingang, überlappt kein stehendes Ding und
  // kein Wandstück, und der Raum bleibt ganz erreichbar.
  function floorOk(D, R, s, x, y, loose) {
    const { m, B, w, h } = R, i = y * w + x;
    if (x < 1 || y < R.top || x >= w - 1 || y >= h - 1 || B[i] === 1 || R.keep.has(i)) return false;
    if (Math.abs(x - m.spawn[0]) <= 1 && y >= m.spawn[1] - 2) return false;
    if (!loose) { const box = boxOf(D, [s, x * T + 8, y * T + 16]); box[0] -= 2; box[2] += 2; box[1] -= 6;   // etwas Luft: nichts klemmt unter einem Bettende
      for (const o of m.objs) { const md = D.ometa[o[0]]; if (!md) continue; if (md[6] && o[2] > (R.top + 1) * T) continue; if (hits(box, boxOf(D, o))) return false; } }
    const before = R.reach(); B[i] = 1; const ok = R.reach() === before - 1; B[i] = 0; return ok;
  }
  function putFloor(D, R, s, x, y) { R.B[y * R.w + x] = 1; const o = [s, x * T + 8, y * T + 16]; R.m.objs.push(o); return o; }
  // Wandstück: mittig auf Höhe der Bilder (die Wand endet über der ersten Bodenzeile)
  function wallObj(D, R, s, px) { const md = D.ometa[s]; return [s, px, R.top * T - 16 + (md[3] >> 1)]; }
  function wallOk(D, R, s, px) {
    const box = boxOf(D, wallObj(D, R, s, px)); if (box[0] < T + 1 || box[2] > (R.w - 1) * T - 1) return false;
    for (const o of R.m.objs) if (hits(box, boxOf(D, o))) return false;
    return true;
  }
  function furnish(D, id, list) {
    const R = roomOf(D, id); if (!R) return;
    const m = R.m, name = (o) => D.names[o[0]] || '';
    const freed = [];                                // Zellen entfernter Deko (bleiben frei, wenn kein Stück sie braucht)
    m.objs = m.objs.filter(o => { if (!DROP.test(name(o))) return true; const x = Math.floor(o[1] / T), y = Math.floor((o[2] - 1) / T); freed.push([x, y]); R.B[y * R.w + x] = 0; return false; });
    // Wandstücke hängen, wo man davortreten kann (freie Bodenzelle darunter): zuerst statt eines beliebigen Bilds, sonst an freier Wand
    const below = (px) => R.B[R.top * R.w + Math.floor(px / T)] !== 1;
    const pics = m.objs.filter(o => WALLDROP.test(name(o))).sort((a, b) => a[1] - b[1]);
    for (const n of list) {
      const s = IDX[n]; if (s == null) continue;
      if (WALL[n]) {
        let old = pics.find(o => below(o[1])), px = null;
        if (!old) for (let x = 1; x < R.w - 1 && px == null; x++) if (below(x * T + 8) && wallOk(D, R, s, x * T + 8)) px = x * T + 8;
        if (!old && px == null) old = pics[0];
        if (old) { pics.splice(pics.indexOf(old), 1); m.objs.splice(m.objs.indexOf(old), 1); px = old[1]; }
        if (px != null) m.objs.push(wallObj(D, R, s, px));
        continue;
      }
      let at = null;
      for (let x = 1; x < R.w - 1 && !at; x++) if (floorOk(D, R, s, x, R.top)) at = [x, R.top];                       // Rückwand
      for (let y = R.top + 1; y < R.h - 2 && !at; y++) for (const x of [1, R.w - 2]) if (!at && floorOk(D, R, s, x, y)) at = [x, y];   // Seitenwände
      for (const c of freed) if (!at && floorOk(D, R, s, c[0], c[1], true)) at = c;                                  // Platz der entfernten Deko
      if (at) putFloor(D, R, s, at[0], at[1]);
    }
    m.block = R.B;
  }
  function furnish7(D) {
    const R = roomOf(D, B7); if (!R) return;
    for (const [n, x, y] of B7_ITEMS) {
      const s = IDX[n]; if (s == null) continue;
      if (WALL[n]) { if (wallOk(D, R, s, x * T + 8)) R.m.objs.push(wallObj(D, R, s, x * T + 8)); else { for (let c = 1; c < R.w - 1; c++) if (wallOk(D, R, s, c * T + 8)) { R.m.objs.push(wallObj(D, R, s, c * T + 8)); break; } } continue; }
      if (floorOk(D, R, s, x, y, true)) { putFloor(D, R, s, x, y); continue; }
      let done = false; for (let c = 1; c < R.w - 1 && !done; c++) if (floorOk(D, R, s, c, R.top)) { putFloor(D, R, s, c, R.top); done = true; }
    }
    R.m.block = R.B; base7 = Uint8Array.from(R.B);
  }

  Object.assign(window.CalderaIsland ? window.CalderaIsland.LOOK : {}, LOOK);       // engine.js fragt diese Texte vor den eingebauten
  (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
    if (!D || !D.names || !D.ometa || !D.maps || D.__bungalowItems) return D; D.__bungalowItems = true; world = D;
    for (const n of Object.keys(ART)) addSprite(D, n, ART[n], !!WALL[n]);
    for (const id of Object.keys(DEF)) { const d = DEF[id]; if (d.art) addSprite(D, 'bp_own_' + id, d.art, !!d.wall); }
    alias(D, 'i_bed_red_own', 'i_bed_red'); alias(D, 'i_bed_teal_own', 'i_bed_teal'); alias(D, 'i_chest_own', 'i_chest');
    for (const id of Object.keys(ROOMS)) { try { furnish(D, id, ROOMS[id]); } catch (e) { console.warn('[bungalow]', id, e); } }
    try { furnish7(D); } catch (e) { console.warn('[bungalow] 7', e); }
    return D;
  });

  // ── Bungalow 7 im laufenden Spiel: eigenes Bett, eigene Truhe, eigene Stücke ──
  const st = () => { try { return (typeof S !== 'undefined' && S) || null; } catch (e) { return null; } };
  const mp = () => { try { return (typeof CMAP !== 'undefined' && CMAP && CMAP.D && CMAP) || null; } catch (e) { return null; } };
  const ownBed = (s) => { const v = s && s.vars && s.vars.bed_rowan; return v == null ? null : (v === 'window' || v === 'left') ? 'teal' : 'red'; };   // wie ROWAN_BED (05-helpers.js)
  const items = (s) => (s && s.vars && Array.isArray(s.vars.bungalowItems) ? s.vars.bungalowItems.filter(id => DEF[id]) : []);
  const spriteOf = (D, id) => { const d = DEF[id]; if (!d) return -1; return d.art ? (IDX['bp_own_' + id] != null ? IDX['bp_own_' + id] : -1) : D.names.indexOf(d.sprite); };
  // Stellplätze der eigenen Stücke in der Reihenfolge des Spielstands: [[id, 'floor' | 'wall', Platz] …]
  function places(s) { let f = 0, w = 0; const out = []; for (const id of items(s)) { const d = DEF[id]; if (d.wall) { if (w < SLOTS.wall.length) out.push([id, 'wall', SLOTS.wall[w++]]); } else if (f < SLOTS.floor.length) out.push([id, 'floor', SLOTS.floor[f++]]); } return out; }
  const mineObjs = new Set(); let lastD = null;
  function sync() {
    const s = st(), C = mp(); if (!s || !C || !base7) return false;
    const D = C.D, m = D.maps[B7]; if (!m || !Array.isArray(m.objs) || D !== world) return false;
    if (D !== lastD) { lastD = D; sig = null; mineObjs.clear(); }
    const bed = ownBed(s), pl = places(s), now = (bed || '-') + '|' + pl.map(p => p[0]).join(',');
    if (now === sig) return false; sig = now;
    // eigenes Bett und die Truhe an seinem Fußende
    const sw = (a, on) => { for (const o of m.objs) if (o[0] === IDX[a] || o[0] === FROM[a]) o[0] = on ? IDX[a] : FROM[a]; };
    if (ready.i_bed_red_own) sw('i_bed_red_own', bed === 'red');
    if (ready.i_bed_teal_own) sw('i_bed_teal_own', bed === 'teal');
    if (ready.i_chest_own) {
      const iC = FROM.i_chest_own, bedO = bed ? m.objs.find(o => o[0] === IDX['i_bed_' + bed + '_own']) : null;
      let best = null; for (const o of m.objs) { if (o[0] !== iC && o[0] !== IDX.i_chest_own) continue; o[0] = iC; if (bedO && o[2] > bedO[2] && Math.abs(o[1] - bedO[1]) <= 12 && (!best || o[2] < best[2])) best = o; }
      if (best) best[0] = IDX.i_chest_own;
    }
    // eigene Stücke
    m.objs = m.objs.filter(o => !mineObjs.has(o)); mineObjs.clear();
    const B = Uint8Array.from(base7), R = roomOf(D, B7);
    for (const [id, kind, at] of pl) {
      const sp = spriteOf(D, id); if (sp < 0) continue;
      const o = kind === 'wall' ? wallObj(D, R, sp, at * T + 8) : [sp, at[0] * T + 8, at[1] * T + 16];
      if (kind === 'floor') B[at[1] * m.w + at[0]] = 1;
      m.objs.push(o); mineObjs.add(o);
    }
    m.block = B;
    if (C.addMap) C.addMap(B7, m);                   // die Engine baut den Raum neu (auch wenn der Spieler gerade darin steht)
    return true;
  }
  setInterval(() => { try { sync(); } catch (e) { console.warn('[bungalow]', e); } }, 500);

  const change = (fn) => { const s = st(); if (!s) return false; try { if (typeof mutate === 'function') mutate(fn); else fn(s); } catch (e) { return false; } sync(); return true; };
  window.PPBungalow = {
    SLOTS, ART, PAL, LOOK, sync,
    define(id, d) { if (!id || !d || (!d.sprite && !d.art)) return false; DEF[id] = { sprite: d.sprite, art: d.art, wall: !!d.wall, look: d.look || '' };
      if (d.look && d.art && window.CalderaIsland) window.CalderaIsland.LOOK['bp_own_' + id] = d.look;   // ein vorhandenes Sprite behält seinen Text
      if (d.art && world && IDX['bp_own_' + id] == null) console.warn('[bungalow] define("' + id + '") mit eigener Grafik kam nach dem Start der Karte: das Stück erscheint erst nach dem Neuladen');
      return true; },
    has: (id) => items(st()).indexOf(id) >= 0,
    free() { const pl = places(st()); return { floor: SLOTS.floor.length - pl.filter(p => p[1] === 'floor').length, wall: SLOTS.wall.length - pl.filter(p => p[1] === 'wall').length }; },
    add(id) { const s = st(), d = DEF[id]; if (!s || !d || items(s).indexOf(id) >= 0) return false; if (this.free()[d.wall ? 'wall' : 'floor'] < 1) return false;
      return change(z => { const v = (z.vars = z.vars || {}); (v.bungalowItems = Array.isArray(v.bungalowItems) ? v.bungalowItems : []).push(id); }); },
    remove(id) { const s = st(); if (!s || items(s).indexOf(id) < 0) return false; return change(z => { z.vars.bungalowItems = z.vars.bungalowItems.filter(x => x !== id); }); },
  };
})();
