// app-fx-96: Zähler-Plaketten auf Brettkarten (Bunny Bombs, Hydra, Demon, Pythia, Carris, Logan …) und Anstieg-/Verbrauch-Animation (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Spielgestalter (nach der Terror-Plakette, app-fx-95.jsx): „Other inherently placed counters like those of Bunny Bombs should be
//  prettied up comparably." — dieselbe Bildsprache wie die Terror-Plakette, für JEDEN Zähler, der auf einer Karte am Brett liegt.
//
//  1) PLAKETTE (`window.PpFx96Plakette`, gerendert in app-board.jsx: `PpZaehlerKreatur` / `PpZaehlerHeld` / Doom Clock an der Area):
//     dunkle Tafel mit hartem Doppelrahmen (schwarz + Farbring), Sprite-Symbol der Zählerart (7×7), große fette Pixelzahl (5×7, obere
//     Zeilen heller). Zähler mit SCHWELLE (Pythia 3 → Ziel besiegt, Carris 3 → Partie verloren, Doom Clock 20 → verloren) zeigen klein
//     „/T" und eine Segmentleiste und färben sich wie Terror: grau (0) → gelb → orange (ab der Hälfte) → ROT und blinkend, wenn nur noch
//     EINER fehlt, rot bei erreichter Schwelle. HITZE (Bunny Bombs: 20 Schaden je Zähler an ALLES; Hot Skull Potato: 50 + 50 je Zähler):
//     gelb → orange (ab 3) → rot (ab 5). HÖCHSTENS (Pseudonia 3 Aufnahmen): Leiste in der Artfarbe, keine Gefahrfarben.
//     Gezeichnet als SVG-Sprite (crispEdges), Rasterzelle = Hero-Pixel (2,8125 · --board-scale, gerundet, mind. 2), passt sich wie die
//     Terror-Plakette der Kartenbreite an: mehrere Plaketten einer Karte (`anzahl`) teilen sich die Breite nebeneinander (nach oben
//     umgebrochen ständen sie unter der Figur), und es wird stufenweise kleiner (schmale Ziffern, MINI ohne Innenrand, ohne Symbol), ehe
//     etwas über die Karte ragt. Auf schmalen Karten (Handy) gleich MINI, damit die Plakette unter der Creature-Figur bleibt.
//     Steigt die Zahl, blitzt das Zahlfeld dreimal weiß (einmalige CSS-steps(1)-Animation). Das Blinken der Gefahrstufe läuft NICHT als
//     Dauer-CSS-Animation (jede laufende CSS-Animation kostet im Takt einen Style-Neuaufbau, CLAUDE.md „Offene Baustellen"), sondern über
//     EINEN gemeinsamen 2-Hz-Zeitgeber, der nur das Attribut `visibility` der Blink-Gruppen umschaltet.
//  2) ANSTIEG / VERBRAUCH (`window.ppFx96Tick`, ausgelöst über `window.ppFx96Melden` aus dem Zustandsvergleich in app-board.jsx):
//     Anstieg: Rahmen-Puls um die Plakette, Funkelsterne springen in der Artfarbe nach außen, „+N" springt über der Plakette hoch und
//     verblasst (Dither); fehlt nur noch einer: rotes „1 LEFT" (blinkt). Verbrauch (Zahl sinkt, Karte bleibt): „−N" sinkt ab, Splitter
//     fallen mit Schwerkraft aus der Plakette und lösen sich auf — auch wenn die Plakette dabei verschwindet (letzte Lage wird beim Aushängen
//     gemerkt). Eine gemeinsame fensterfüllende Leinwand nur für die Dauer der Effekte, gezeichnet nur beim Bildwechsel (30 Hz).
//  Klänge: Anstieg zwei steigende `ping` (der bisherige Zähler-Klang) + Akzent je Art (Zündschnur `burn`, Uhr `doom_tick` …), Gefahr
//  `doom_tick` + `elem_dark`; Verbrauch `status_remove` + tiefes `ping`. Zähler mit EIGENER Animation samt Klang (Change Counter
//  `cosmic_counter_add`, Time Bomblebee `bomblebee_tick`, Applause `applause_gain`) bekommen beim Anstieg nur das stumme „+N";
//  die Doom Clock hat ihre eigene „+1"-Animation (`doom_counter`) und hier nur die Plakette.
//  Rückfall (Animationen aus, Retro, `__ppFx96Aus`): keine Leinwand, Klänge bleiben, die Plakette bleibt.
//  Neue Zählerart: Eintrag in `ARTEN` (Symbol, Farben, Modus) und in `FELDER_KREATUR`/`FELDER_HELD`, Plakette in app-board.jsx.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const AUF_MS = 950, AB_MS = 850;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const rd = Math.round;
  // Palettenfarben (data/palette.json)
  const F = {
    schwarz: '#000000', tafel: '#12101f', leer: '#3e3e51', grau: '#808898', knochen: '#d2d2db', weiss: '#ffffff',
    gelb: '#ffdd00', hellgelb: '#fff196', orange: '#ff8b1a', glut: '#cf5f00', rot: '#ff1a1a', dunkelrot: '#b21a29', umriss: '#12101f',
  };
  // Stufenfarben wie die Terror-Plakette: 0 = noch nichts, 1 = ruhig, 2 = angespannt, 3 = letzter fehlt, 4 = Schwelle erreicht
  const STUFE = [
    { d: F.leer, b: F.grau, h: F.knochen },
    { d: F.glut, b: F.gelb, h: F.hellgelb },
    { d: F.glut, b: F.orange, h: F.gelb },
    { d: F.dunkelrot, b: F.rot, h: F.orange },
    { d: F.dunkelrot, b: F.rot, h: F.orange },
  ];
  function stufeSchwelle(n, T) {
    if (!(T > 0)) return 0;
    if (n >= T) return 4;
    if (n === T - 1) return 3;
    if (n <= 0) return 0;
    return n * 2 >= T ? 2 : 1;
  }
  const stufeHitze = (n) => (n <= 0 ? 0 : n >= 5 ? 4 : n >= 3 ? 2 : 1);

  // ── Symbole (7×7). Zeichen → Farbe je Art in `pal`; '.' bleibt Tafel. ──
  const SYM = {
    // rote Bombe mit brennender Zündschnur (Bunny Bombs)
    bunny: ['.....YW', '....o.Y', '..ho...', '.hRRRd.', '.RRRRd.', '.RRRdd.', '..ddd..'],
    // schwarze Bombe (Time Bomblebee)
    bombe: ['.....YW', '....o.Y', '..ho...', '.hKKKk.', '.KKKKk.', '.KKKkk.', '..kkk..'],
    // Totenschädel mit glühenden Augen (Hot Skull Potato; Doom Clock mit roten Augen)
    schaedel: ['.WWWWW.', 'WWWWWWw', 'WooWoow', 'WooWoow', 'WWW.WWw', '.WWWww.', '.W.W.w.'],
    // Dämonenkopf mit Hörnern
    daemon: ['H.....H', 'HH...HH', '.MMMMM.', 'MyMMMym', 'MMMMMMm', 'MMkkkMm', '.Mmmmm.'],
    // drei Hydra-Köpfe
    hydra: ['hh...hh', 'hV.h.Vh', '.V.h.V.', '.VVVVV.', '..VVV..', '.VVVVV.', '.V...V.'],
    // Kristallkugel auf goldenem Fuß (Pythia)
    kugel: ['..GGG..', '.GgGGG.', 'GgGGGGd', 'GGGGGGd', '.GGGdd.', '..bbb..', '.bbbbb.'],
    // vierzackiger Stern (Change Counter, Cosmic Depths)
    stern: ['...w...', '...v...', '..vVv..', 'wvVWVvw', '..vVv..', '...v...', '...w...'],
    // Waage (Charm of Balance)
    waage: ['...h...', 'hYYYYYh', 'Y..Y..Y', 'Y..Y..Y', 'dddYddd', '..YYY..', '.YYYYY.'],
    // Kleeblatt (Luck Counter)
    klee: ['.gG.Gg.', 'GGGgGGG', '.GGGGG.', 'GGGgGGG', '.gG.Gg.', '....d..', '...d...'],
    // Schloss (Preserve Counter)
    schloss: ['..sss..', '.s...s.', '.s...s.', 'hBBBBBB', 'hBBkBBd', 'BBBkBBd', 'BBBBBdd'],
    // Sanduhr (Carris: Time Counter)
    sanduhr: ['bbbbbbb', '.g...g.', '..gyg..', '...y...', '..g.g..', '.gyyyg.', 'bbbbbbb'],
    // Wassertropfen (Siphem: Deepsea Counter)
    tropfen: ['...C...', '...C...', '..CCC..', '.wCCCC.', '.wCCCc.', '.CCCcc.', '..ccc..'],
    // Anch (Pharaoh: Divinity Counter)
    anch: ['..hYY..', '.h...Y.', '.Y...Y.', '..YYY..', 'hYYYYYd', '...Y...', '...d...'],
    // Zahn (Pseudonia: verschlungene Heldeneffekte)
    zahn: ['.WWWWW.', 'WWWWWWw', 'WWWWWWw', '.WWWWw.', '.WW.Ww.', '.W...w.', '.W...w.'],
    // Doppelhelix (Waflav: Evolution Counter)
    helix: ['G.....B', '.GwwwB.', '..G.B..', '...X...', '..B.G..', '.BwwwG.', 'B.....G'],
    // Goldmünze (Logan: Invest Counter) — exakt die Münzfarben des Spielgestalters (data/palette-fest.json)
    muenze: ['..KKK..', '.KgHHK.', 'KgHHHoK', 'KHHHHoK', 'KHHHooK', '.KooOK.', '..KKK..'],
    // Skorpion (Serket: Prey Counter)
    skorpion: ['....SS.', '......S', '......S', 'C.SSSS.', 'CSSSSSs', 'C.s.s..', '.......'],
    // Geist (Styx: wiederbelebte Helden)
    geist: ['..WWW..', '.WWWWw.', 'WWoWoWw', 'WWWWWWw', 'WWWWWWw', 'WWWWWww', 'W.W.W.w'],
    // rosa Herz (Cool Birthday Girl Monia: verbleibende Schutz-Ladungen)
    schutz: ['.RR.RR.', 'RhRRRRR', 'RhRRRRd', 'RRRRRdd', '.RRRdd.', '..Rdd..', '...d...'],
    // klatschende Hände mit Funken (Applause Counter)
    applaus: ['Y.....Y', '.Y.H.Y.', '..HHH..', '.HHHHH.', '.HHHHh.', '..HhH..', '...h...'],
    // rote Blüte mit gelber Mitte auf grünem Stiel (Bloom Counter der Heirloom Flowers)
    bluete: ['.RR.RR.', 'RhRRRRR', 'RRRyRRd', 'RRRRRdd', '.RRRdd.', '...G...', '..GG...'],
    // Ameisenei mit Glanz (Brutmarker der Mut-Ants)
    brut: ['..WWW..', '.WhYYd.', '.hYYYd.', 'hYYoYYd', 'YYoYoYd', '.YYYYd.', '..ddd..'],
  };
  const P_BOMBE = { Y: '#ffdd00', W: '#ffffff', o: '#c5b7a0', h: '#ff8566' };
  /** Zählerarten: Symbol, Farbpalette des Symbols, Artfarben (d dunkel / b Grund / h hell), Modus, Schwelle, Klang-Akzent, eigene Animation */
  const ARTEN = {
    bunny: { sym: 'bunny', pal: { ...P_BOMBE, R: '#ff491a', d: '#b62600' }, f: { d: '#b62600', b: '#ff491a', h: '#ff8566' }, modus: 'hitze',
      akzent: [['burn', { rate: 1.7, volume: 0.3, delay: 30 }]] },
    bombe: { sym: 'bombe', pal: { ...P_BOMBE, h: '#d2d2db', K: '#59606e', k: '#3e3e51' }, f: { d: '#aa5300', b: '#ff9a1a', h: '#ffd066' }, eigeneFx: true },
    schaedel: { sym: 'schaedel', pal: { W: '#ebdcc1', w: '#c5b7a0', o: '#e92f38' }, f: { d: '#b62600', b: '#ff491a', h: '#ff8566' }, modus: 'hitze',
      akzent: [['doom_tick', { rate: 1.35, volume: 0.45, delay: 20 }]] },
    daemon: { sym: 'daemon', pal: { H: '#ebdcc1', M: '#e92f38', m: '#b5171c', y: '#ffdd00', k: '#2a0404' }, f: { d: '#8b0d0d', b: '#ff6666', h: '#f9b3b3' },
      akzent: [['elem_dark', { rate: 1.45, volume: 0.25, delay: 30 }]] },
    hydra: { sym: 'hydra', pal: { h: '#c98aff', V: '#7a2bd0' }, f: { d: '#5a023a', b: '#fa6bed', h: '#f8b4df' } },
    kugel: { sym: 'kugel', pal: { G: '#4ceb70', g: '#e5fae7', d: '#20ac37', b: '#c68206' }, f: { d: '#167927', b: '#3ddc57', h: '#b3f9b8' }, modus: 'schwelle', schwelle: 3,
      akzent: [['pull_sparkle', { rate: 1.1, volume: 0.35, delay: 20 }]] },
    stern: { sym: 'stern', pal: { w: '#f1e5fa', v: '#a952ff', V: '#d6b3f9', W: '#ffffff' }, f: { d: '#47117e', b: '#b866ff', h: '#f1e5fa' }, eigeneFx: true },
    waage: { sym: 'waage', pal: { h: '#fff196', Y: '#fad54a', d: '#c68206' }, f: { d: '#8b5b04', b: '#fad54a', h: '#fff196' } },
    klee: { sym: 'klee', pal: { g: '#b3f9b8', G: '#3ddc57', d: '#20ac37' }, f: { d: '#167927', b: '#3ddc57', h: '#b3f9b8' },
      akzent: [['pull_sparkle', { rate: 1.3, volume: 0.3, delay: 20 }]] },
    schloss: { sym: 'schloss', pal: { s: '#a8a8a8', B: '#4e82cb', h: '#b4cff8', d: '#2d4362', k: '#12101f' }, f: { d: '#223962', b: '#6d9bf8', h: '#b4cff8' } },
    sanduhr: { sym: 'sanduhr', pal: { b: '#c68206', g: '#b3e8f9', y: '#fad54a' }, f: { d: '#8b5b04', b: '#ffd61a', h: '#fffbd2' }, modus: 'schwelle', schwelle: 3,
      akzent: [['doom_tick', { rate: 1.5, volume: 0.5, delay: 20 }]] },
    tropfen: { sym: 'tropfen', pal: { C: '#1ac6ff', c: '#1788bd', w: '#b3e8f9' }, f: { d: '#02398c', b: '#1ac6ff', h: '#b3e8f9' },
      akzent: [['elem_water', { rate: 1.4, volume: 0.25, delay: 20 }]] },
    anch: { sym: 'anch', pal: { h: '#fff196', Y: '#fad54a', d: '#c68206' }, f: { d: '#8b5b04', b: '#ffd61a', h: '#fffbd2' },
      akzent: [['elem_holy', { rate: 1.4, volume: 0.25, delay: 20 }]] },
    schutz: { sym: 'schutz', pal: { R: '#fe6794', h: '#f3bad3', d: '#ae264c' }, f: { d: '#ae264c', b: '#fe6794', h: '#f3bad3' }, modus: 'hoechstens', schwelle: 3 },
    zahn: { sym: 'zahn', pal: { W: '#fff8e8', w: '#c5b7a0' }, f: { d: '#710122', b: '#fe5154', h: '#f8b4c8' }, modus: 'hoechstens', schwelle: 3 },
    helix: { sym: 'helix', pal: { G: '#4ceb70', B: '#7ce9dc', w: '#e5fae7', X: '#ffffff' }, f: { d: '#1a4128', b: '#4bcd7c', h: '#b3f9cf' } },
    muenze: { sym: 'muenze', pal: { K: '#b62600', g: '#f7f7ad', H: '#fad54a', o: '#f29a3e', O: '#ee6428' }, f: { d: '#b62600', b: '#fad54a', h: '#f7f7ad' },
      akzent: [['gold_gain', { rate: 1.4, volume: 0.2, delay: 30 }]] },
    skorpion: { sym: 'skorpion', pal: { S: '#ca874e', s: '#8e503a', C: '#f29a3e' }, f: { d: '#7d3911', b: '#f29a3e', h: '#f7e0b5' } },
    geist: { sym: 'geist', pal: { W: '#e5edfa', w: '#9ba3ca', o: '#12101f' }, f: { d: '#405f8c', b: '#9ba3ca', h: '#e5edfa' } },
    applaus: { sym: 'applaus', pal: { Y: '#ffdd00', H: '#ffb91a', h: '#be680e' }, f: { d: '#aa5300', b: '#ffb91a', h: '#fbe181' }, eigeneFx: true },
    bluete: { sym: 'bluete', pal: { R: '#e73b41', h: '#f0bfbc', d: '#c0141c', y: '#ffe469', G: '#5b9438' }, f: { d: '#780014', b: '#e73b41', h: '#f0bfbc' }, modus: 'schwelle', schwelle: 4,
      akzent: [['pull_sparkle', { rate: 1.2, volume: 0.3, delay: 20 }]] },
    brut: { sym: 'brut', pal: { W: '#fff8e8', h: '#fff196', Y: '#fad54a', d: '#c68206', o: '#8b5b04' }, f: { d: '#8b5b04', b: '#fad54a', h: '#fff196' },
      akzent: [['pull_sparkle', { rate: 1.0, volume: 0.3, delay: 20 }]] },
    doom: { sym: 'schaedel', pal: { W: '#fff8e8', w: '#c5b7a0', o: '#ff1a1a' }, f: { d: '#b21a29', b: '#ff1a1a', h: '#ff8566' }, modus: 'schwelle', schwelle: 20, keinTick: true },
  };
  /** Zählerfelder an Kreaturen/Equips (`creatureCounters[cKey]`) bzw. Helden → Art */
  const FELDER_KREATUR = {
    bunnyBombCounter: 'bunny', bombCounters: 'bombe', skullCounter: 'schaedel', demonCounter: 'daemon', headCounter: 'hydra',
    pythiaCounters: 'kugel', changeCounter: 'stern', balance: 'waage', luck: 'klee', preserve: 'schloss', applause: 'applaus', bloomCounter: 'bluete', incubationCounter: 'brut',
  };
  const FELDER_HELD = {
    _luckCounter: 'klee', deepseaCounters: 'tropfen', _timeCounters: 'sanduhr', _divinityCounters: 'anch', _pseudoniaAbsorbiert: 'zahn',
    _evolutionCounters: 'helix', _investCounters: 'muenze', _preyCounters: 'skorpion', _changeCounters: 'stern', _moniaLadungen: 'schutz', _incubationCounters: 'brut',
  };

  // ── Pixelschriften ──
  // fett 5×7 (Zahl der Plakette)
  const G5 = {
    '0': ['.###.', '##.##', '##.##', '##.##', '##.##', '##.##', '.###.'], '1': ['..##.', '.###.', '..##.', '..##.', '..##.', '..##.', '.####'],
    '2': ['.###.', '##.##', '...##', '..##.', '.##..', '##...', '#####'], '3': ['####.', '...##', '...##', '.###.', '...##', '...##', '####.'],
    '4': ['...##', '..###', '.#.##', '##.##', '#####', '...##', '...##'], '5': ['#####', '##...', '####.', '...##', '...##', '##.##', '.###.'],
    '6': ['.###.', '##...', '##...', '####.', '##.##', '##.##', '.###.'], '7': ['#####', '...##', '...##', '..##.', '..##.', '.##..', '.##..'],
    '8': ['.###.', '##.##', '##.##', '.###.', '##.##', '##.##', '.###.'], '9': ['.###.', '##.##', '##.##', '.####', '...##', '...##', '.###.'],
  };
  // 3×5 (klein: „/T", schmale Plakette, „+N"/„−N" der Animation ×2, „1 LEFT")
  const G3 = {
    '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['###', '..#', '###', '#..', '###'],
    '3': ['###', '..#', '###', '..#', '###'], '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '###', '..#', '###'],
    '6': ['###', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'], '8': ['###', '#.#', '###', '#.#', '###'],
    '9': ['###', '#.#', '###', '..#', '###'], '/': ['..#', '..#', '.#.', '#..', '#..'], '+': ['...', '.#.', '###', '.#.', '...'],
    '-': ['...', '...', '###', '...', '...'], L: ['#..', '#..', '#..', '#..', '###'], E: ['###', '#..', '##.', '#..', '###'],
    F: ['###', '#..', '##.', '#..', '#..'], T: ['###', '.#.', '.#.', '.#.', '.#.'], ' ': ['.', '.', '.', '.', '.'],
  };
  const breite = (s, G, k) => [...s].reduce((n, ch, i) => n + ((G[ch] || G[' '] || G['0'])[0].length + (i ? 1 : 0)) * k, 0);
  function zellen(s, G, x0, y0, k) {
    const out = [];
    let x = x0;
    for (const ch of s) {
      const g = G[ch] || G[' '] || G['0'];
      for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i] === '#') {
        for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) out.push({ x: x + i * k + a, y: y0 + j * k + b, j });
      }
      x += (g[0].length + 1) * k;
    }
    return out;
  }

  /** Farben einer Art beim Stand n (Stufe, Rahmen, Zahl) */
  function lage(art, n) {
    const A = ARTEN[art] || ARTEN.waage;
    let st = -1;
    if (A.modus === 'schwelle') st = stufeSchwelle(n, A.schwelle);
    else if (A.modus === 'hitze') st = stufeHitze(n);
    const f = st >= 0 ? STUFE[st] : A.f;
    return { A, st, f, T: A.modus === 'schwelle' || A.modus === 'hoechstens' ? A.schwelle : 0 };
  }

  // ═══════════════════════════ 1) PLAKETTE ═══════════════════════════
  function heldZelle() {
    let bs = 1;
    try { bs = parseFloat(document.documentElement.style.getPropertyValue('--board-scale')) || 1; } catch (e) { /* 1 */ }
    return Math.max(2, rd(2.8125 * bs));
  }
  // Gemeinsamer Blink-Takt (2 Hz) für alle Plaketten in Gefahrstufe — schaltet nur `visibility` der Blink-Gruppen, kein CSS-Dauerlauf
  const BLINKER = new Set();
  let blinkUhr = null, blinkAn = true;
  function blinkAnmelden(el) {
    if (!el) return;
    BLINKER.add(el);
    if (!blinkUhr) blinkUhr = setInterval(() => {
      blinkAn = !blinkAn;
      for (const e of BLINKER) { if (!e.isConnected) { BLINKER.delete(e); continue; } e.setAttribute('visibility', blinkAn ? 'visible' : 'hidden'); }
      if (!BLINKER.size) { clearInterval(blinkUhr); blinkUhr = null; }
    }, 500);
  }
  function blinkAbmelden(el) { BLINKER.delete(el); }
  // Auch die Terror-Plakette (app-fx-95.jsx) blinkt über diesen Takt statt über eine endlose CSS-Animation
  root.ppPlakettenBlink = { an: blinkAnmelden, ab: blinkAbmelden };
  // Breite der Zone beobachten (EIN gemeinsamer ResizeObserver): beim ersten Einhängen steht das Brett oft noch nicht in seiner Endgröße
  const BEOB = new Map();
  let ro = null;
  function beobachten(zone, fn) {
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', fn); return () => window.removeEventListener('resize', fn); }
    if (!ro) ro = new ResizeObserver((eintraege) => { for (const e of eintraege) { const fs = BEOB.get(e.target); if (fs) fs.forEach(f => f()); } });
    let fs = BEOB.get(zone);
    if (!fs) { fs = new Set(); BEOB.set(zone, fs); ro.observe(zone); }
    fs.add(fn);
    return () => { fs.delete(fn); if (!fs.size) { BEOB.delete(zone); try { ro.unobserve(zone); } catch (e) { /* weg */ } } };
  }
  // Zuletzt gemessene Lage je Plakette (Schlüssel `zkey`) beim Aushängen — für die Verbrauch-Animation, wenn der Zähler auf 0 fällt
  const WEG = root.__ppFx96Weg = root.__ppFx96Weg || {};

  /**
   * Varianten der Plakette, von groß nach klein: Symbol + fette Ziffern (+ „/T") · Symbol + schmale Ziffern · MINI mit Symbol ·
   * fette Ziffern · schmale Ziffern · MINI ohne Symbol. MINI = ohne Innenrand, Leiste 1 Zelle hoch (Handy, mehrere Zähler auf einer Karte).
   */
  const VARIANTEN = [
    { sym: true, fett: true, pad: 1, klein: true }, { sym: true, fett: false, pad: 1 }, { sym: true, fett: false, pad: 0 },
    { sym: false, fett: true, pad: 1 }, { sym: false, fett: false, pad: 1 }, { sym: false, fett: false, pad: 0 },
  ];
  /** Aufbau in Zellen. Rand = schwarzer Ring + Farbring (2) + Innenrand. */
  function aufbau(n, T, va) {
    const zahl = String(Math.min(Math.max(0, n), 999));
    const { fett, sym, pad } = va;
    const lh = pad ? 2 : 1, seg = pad ? 3 : 2;   // Leistenhöhe, Segmentraster (Segment + Lücke)
    const zb = fett ? breite(zahl, G5, 1) : breite(zahl, G3, 1);
    const klein = T > 0 && va.klein ? '/' + T : '';
    const kb = klein ? 1 + breite(klein, G3, 1) : 0;
    const kopfB = (sym ? 7 + pad : 0) + zb + kb;   // MINI: Ziffern direkt neben dem Symbol
    const leisteB = T > 0 ? (T <= 8 ? T * seg - 1 : Math.min(30, Math.max(kopfB, pad ? 16 : 5))) : 0;
    const innenB = Math.max(kopfB, leisteB);
    const ch = sym || fett ? 7 : 5;   // Höhe der Kopfzeile (Symbol bzw. fette Ziffern 7, schmale Ziffern ohne Symbol 5)
    const rand = 2 + pad;
    return { zahl, fett, sym, pad, lh, seg, rand, zb, klein, kopfB, leisteB, innenB, ch,
      B: innenB + 2 * rand, H: 2 * rand + ch + (T > 0 ? 1 + lh : 0) };
  }

  function PpFx96Plakette({ art, count, zkey, anzahl, unten, durch, onEnter, onLeave }) {
    const n = Math.max(0, count | 0);
    const { A, st, f, T } = lage(art, n);
    const ref = React.useRef(null);
    const blinkRef = React.useRef(null);
    const [zoneB, setZoneB] = React.useState(0);
    const [luecke, setLuecke] = React.useState(0);
    React.useLayoutEffect(() => {
      const el = ref.current;
      const zone = el && (el.closest('.board-zone') || el.parentElement);
      if (!zone) return undefined;
      // In einer Zähler-Reihe (Kreatur: `.pp-zaehler-reihe`, Held: `.badge-zaehler-unten`) gehen deren Lücken ab
      const reihe = el.parentElement && /pp-zaehler-reihe|badge-zaehler-unten/.test(el.parentElement.className) ? el.parentElement : null;
      try { if (reihe) setLuecke(parseFloat(getComputedStyle(reihe).columnGap) || 0); } catch (e) { /* 0 */ }
      const messen = () => setZoneB(zone.offsetWidth || 0);
      messen();
      const ab = beobachten(zone, messen);
      return () => {
        ab();
        // Lage merken: fällt der Zähler auf 0, verschwindet die Plakette — die Verbrauch-Animation braucht ihren letzten Platz
        try { if (zkey && el.isConnected) { const r = el.getBoundingClientRect(); if (r.width > 0) WEG[zkey] = { r: { left: r.left, top: r.top, width: r.width, height: r.height }, t: performance.now(), zone }; } } catch (e) { /* weg */ }
      };
    }, [zkey]);
    // Steigt die Zahl, blitzt das Zahlfeld (nicht beim ersten Einhängen)
    const vorher = React.useRef(n);
    const [blitz, setBlitz] = React.useState(0);
    React.useLayoutEffect(() => {
      if (n > vorher.current && root._playAnimations !== false) setBlitz(b => b + 1);
      vorher.current = n;
    }, [n]);
    React.useEffect(() => {
      const g = blinkRef.current;
      if (!g) return undefined;
      blinkAnmelden(g);
      return () => blinkAbmelden(g);
    }, [st === 3]);

    // Spielgestalter 14.12.2026: „Sie sind *zu* groß." — Zähler sind Abzeichen, keine Effekt-Animation: Rasterzelle = halbes Hero-Pixel
    // (mind. 2 px, ganzzahlig), und eine Plakette nimmt höchstens gut die halbe Kartenbreite ein (mehrere teilen sich höchstens die
    // ganze). Reicht der Platz nicht, greift wie bisher die nächst kleinere Variante (schmale Ziffern, ohne Innenrand, ohne Symbol).
    const S0 = Math.max(2, rd(heldZelle() / 2));
    // Platz: Kartenbreite, geteilt durch die Zahl der Plaketten in derselben Reihe (`anzahl`) — sonst bräche die zweite nach oben unter die Figur
    const k = Math.max(1, anzahl | 0);
    const platz = zoneB > 0 ? Math.min(zoneB * 0.55, (zoneB * 0.97 - (k - 1) * luecke) / k) : 0;
    const passt = (va) => platz <= 0 || aufbau(n, T, va).B * Math.min(S0, 2) <= platz;
    // Schmale Karte (Handy, unter ~24 Zellen): nur MINI — sonst reichte die Plakette unter die Creature-Figur, die über der Karte steht
    const eng = zoneB > 0 && zoneB / Math.min(S0, 2) < 24;
    const va = VARIANTEN.find(x => (!eng || !x.pad) && passt(x)) || VARIANTEN[VARIANTEN.length - 1];
    const a = aufbau(n, T, va);
    const { B, H, rand } = a;
    const S = Math.max(2, Math.min(S0, platz > 0 ? Math.floor(platz / B) : 99));
    const rects = [];
    const r = (x, y, w, h, c, k) => rects.push(<rect key={k} x={x} y={y} width={w} height={h} fill={c} />);
    // Tafel: schwarzer Außenring mit abgeschnittenen Ecken, Farbring, dunkle Fläche, eine helle Kante oben im Farbring (Licht von oben)
    r(1, 0, B - 2, H, F.schwarz, 'r0a'); r(0, 1, B, H - 2, F.schwarz, 'r0b');
    r(1, 1, B - 2, H - 2, f.d, 'r1');
    r(2, 1, B - 4, 1, f.b, 'r1h');
    r(2, 2, B - 4, H - 4, F.tafel, 'fl');
    // Kopfzeile mittig: Symbol, Zahl, „/T"
    let x = rand + Math.floor((a.innenB - a.kopfB) / 2);
    const y0 = rand;
    if (a.sym) {
      const sp = SYM[A.sym] || [];
      sp.forEach((zeile, j) => [...zeile].forEach((ch, i) => {
        const c = ch !== '.' && A.pal[ch];
        if (c) r(x + i, y0 + j, 1, 1, st === 0 && A.modus === 'schwelle' && ch !== 'W' ? F.grau : c, 's' + i + '-' + j);
      }));
      x += 7 + a.pad;
    }
    const zx = x;
    const zy = a.fett || !a.sym ? y0 : y0 + 1;
    zellen(a.zahl, a.fett ? G5 : G3, zx, zy, 1).forEach((z, i) => r(z.x, z.y, 1, 1, z.j < (a.fett ? 3 : 2) ? f.h : f.b, 'z' + i));
    if (a.klein) zellen(a.klein, G3, zx + a.zb + 1, y0 + 2, 1).forEach((z, i) => r(z.x, z.y, 1, 1, st === 0 ? F.grau : F.knochen, 'k' + i));
    // Leiste: ein Segment je Zähler bis zur Schwelle (gefüllt in der Stufenfarbe, Oberkante heller), lange Schwellen als durchgehende Leiste
    const ly = y0 + a.ch + 1, lh = a.lh, sw = a.seg - 1;
    let naechstX = -1, naechstW = 0;
    if (T > 0) {
      const lx = rand + Math.floor((a.innenB - a.leisteB) / 2);
      if (T <= 8) {
        for (let i = 0; i < T; i++) {
          const voll = i < n, sx = lx + i * a.seg;
          if (voll) { r(sx, ly, sw, lh, f.b, 'v' + i); if (lh > 1) r(sx, ly, sw, 1, f.h, 'vh' + i); }
          else r(sx, ly, sw, lh, st === 3 && i === n ? F.dunkelrot : F.leer, 'l' + i);
          if (i === n) { naechstX = sx; naechstW = sw; }
        }
      } else {
        // lange Schwelle (Doom Clock 20): durchgehende Leiste, Kerbe alle 5
        const voll = Math.min(a.leisteB, Math.round(a.leisteB * Math.min(n, T) / T));
        r(lx, ly, a.leisteB, lh, F.leer, 'lb');
        if (voll > 0) { r(lx, ly, voll, lh, f.b, 'lv'); if (lh > 1) r(lx, ly, voll, 1, f.h, 'lvh'); }
        for (let k = 5; k < T; k += 5) r(lx + Math.round(a.leisteB * k / T), ly + lh - 1, 1, 1, F.tafel, 'kb' + k);
        if (n < T) { naechstX = lx + voll; naechstW = Math.max(1, Math.round(a.leisteB / T)); }
      }
    }
    const zbox = { x: zx - 1, y: zy - 1, w: a.zb + 2, h: (a.fett ? 7 : 5) + 2 };
    return (
      <div ref={ref} className={'pp-zaehler-plakette' + (unten ? ' pp-zaehler-unten-mitte' : '')} data-pp-px="aus" data-pp-zaehler={zkey || undefined}
        data-pp-zaehler-art={art} onMouseEnter={onEnter} onMouseLeave={onLeave}
        style={{ width: B * S, height: H * S, pointerEvents: durch ? 'none' : undefined }}>
        <svg width={B * S} height={H * S} viewBox={`0 0 ${B} ${H}`} shapeRendering="crispEdges" style={{ display: 'block', imageRendering: 'pixelated' }}>
          {rects}
          {/* Neuer Stand: das Zahlfeld blitzt dreimal weiß auf (CSS steps(1), einmalig; Schlüssel je Anstieg → läuft bei jedem Anstieg neu) */}
          {blitz > 0 && <rect key={'neu' + blitz} className="pp-zaehler-neu" x={zbox.x} y={zbox.y} width={zbox.w} height={zbox.h} fill={F.weiss} />}
          {/* Blink-Ebene (gemeinsamer 2-Hz-Zeitgeber, kein CSS-Dauerlauf): fehlt nur noch einer, leuchten Rahmen und nächstes Segment hellrot */}
          {st === 3 && <g ref={blinkRef}>
            <rect x={1} y={1} width={B - 2} height={1} fill={F.rot} /><rect x={1} y={H - 2} width={B - 2} height={1} fill={F.rot} />
            <rect x={1} y={1} width={1} height={H - 2} fill={F.rot} /><rect x={B - 2} y={1} width={1} height={H - 2} fill={F.rot} />
            {naechstX >= 0 && <rect x={naechstX} y={ly} width={naechstW} height={lh} fill={F.rot} />}
          </g>}
        </svg>
      </div>
    );
  }
  root.PpFx96Plakette = PpFx96Plakette;
  root.PpFx96Felder = { kreatur: FELDER_KREATUR, held: FELDER_HELD };   // welche Zählerfelder eine Plakette tragen (der Puzzle-Editor zeigt genau diese als Plakette, den Rest als Abzeichen)
  root.PP_FX96_ARTEN = ARTEN;

  // ═══════════════════════════ 2) STÄNDE + MELDEN ═══════════════════════════
  /** Alle Zählerstände am Brett: Schlüssel (wie `zkey` der Plaketten) → { art, feld, n, traeger } */
  root.ppFx96Staende = function (gs) {
    const out = {};
    try {
      const pl = (gs && gs.players) || [];
      const cc = (gs && gs.creatureCounters) || {};
      for (const cKey of Object.keys(cc)) {
        const c = cc[cKey];
        if (!c) continue;
        const [pi, hi, si] = cKey.split('-').map(Number);
        const slot = (((pl[pi] || {}).supportZones || [])[hi] || [])[si] || [];
        const traeger = slot[slot.length - 1] || '';
        for (const feld of Object.keys(FELDER_KREATUR)) {
          const v = c[feld];
          if (typeof v === 'number' && v > 0) out['c:' + cKey + ':' + feld] = { art: FELDER_KREATUR[feld], feld, n: v, traeger: cKey + '|' + traeger };
          else if (traeger) out['c:' + cKey + ':' + feld] = { art: FELDER_KREATUR[feld], feld, n: 0, traeger: cKey + '|' + traeger };
        }
      }
      pl.forEach((p, pi) => ((p && p.heroes) || []).forEach((h, i) => {
        if (!h || !h.name) return;
        for (const feld of Object.keys(FELDER_HELD)) {
          const roh = h[feld];
          const v = Array.isArray(roh) ? roh.length : (typeof roh === 'number' ? roh : 0);
          out['h:' + pi + ':' + i + ':' + feld] = { art: FELDER_HELD[feld], feld, n: Math.max(0, v), traeger: pi + '-' + i + '|' + h.name };
        }
      }));
      // Change Counters auf Areas (`a:<seite>-<platz>`) und offenen Surprises (`x:<seite>-<held>`)
      for (const z of (gs && gs.zonenZaehler) || []) {
        const ort = z.zone === 'area' ? 'a:' + z.seite + '-' + z.platz : 'x:' + z.seite + '-' + z.heroIdx;
        out[ort + ':changeCounter'] = { art: 'stern', feld: 'changeCounter', n: z.n, traeger: ort };
      }
      const sx = gs && gs.styxReviveCounter;
      if (sx && typeof sx.count === 'number') out.styx = { art: 'geist', feld: 'styx', n: sx.count, traeger: 'styx' };
    } catch (e) { /* leer */ }
    return out;
  };
  /**
   * Vergleicht zwei Stände und startet je geänderter Plakette die Animation (samt Klang).
   * Steigt ein Zähler auf einer Karte, die schon da war — oder kommt eine Karte MIT Zählern dazu, während die Summe dieser Zählerart
   * steigt (Beschwörung mit Zählern; ein bloßer Umzug ändert die Summe nicht) —, gibt es den Anstieg; sinkt er auf derselben Karte, den Verbrauch.
   * Rückgabe: Menge der Zählerfelder, deren Anstieg hier hörbar gemeldet wurde (der Sammelklang in app-board.jsx lässt sie aus).
   */
  root.ppFx96Melden = function (vorher, jetzt) {
    const gemeldet = new Set();
    if (!vorher || !jetzt) return gemeldet;
    try {
      const summe = (m) => { const s = {}; for (const k of Object.keys(m)) s[m[k].feld] = (s[m[k].feld] || 0) + m[k].n; return s; };
      const sv = summe(vorher), sj = summe(jetzt);
      let zahl = 0;
      klangSchon = new Set();
      for (const k of Object.keys(jetzt)) {
        const j = jetzt[k], v = vorher[k];
        const gleich = v && v.traeger === j.traeger;
        let d = 0;
        if (gleich) d = j.n - v.n;
        else if (j.n > 0 && (sj[j.feld] || 0) > (sv[j.feld] || 0)) d = j.n;
        if (!d || zahl >= 12) continue;
        const els = [...document.querySelectorAll('[data-pp-zaehler="' + k + '"]')];
        if (d > 0 && !els.length) continue;
        zahl++;
        if (root.ppFx96Tick({ els, zkey: k, art: j.art, alt: gleich ? v.n : 0, neu: j.n }) && d > 0) gemeldet.add(j.feld);
      }
    } catch (e) { /* still */ }
    klangSchon = null;
    return gemeldet;
  };

  // ═══════════════════════════ 3) ANSTIEG / VERBRAUCH ═══════════════════════════
  // Steigen viele Zähler im selben Zustand (Bunny Bombs beider Seiten am Zugende, Baaliel an allen Horned Demons), klingt jeder Klang nur EINMAL
  let klangSchon = null;
  function klang(name, opts) {
    const k = name + '|' + ((opts && opts.rate) || 1);
    if (klangSchon) { if (klangSchon.has(k)) return; klangSchon.add(k); }
    try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ }
  }
  function erlaubt() { return !(root.__ppFx96Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const zeigt = (i, j, a) => a >= 1 || (a > 0 && BAYER[((j % 4) + 4) % 4][((i % 4) + 4) % 4] < a * 16);
  const RICHTUNG = [[1, 0], [0.7, -0.7], [0, -1], [-0.7, -0.7], [-1, 0], [-0.7, 0.7], [0, 1], [0.7, 0.7], [0.92, -0.38], [-0.92, -0.38], [0.92, 0.38], [-0.92, 0.38]];
  let LW = null;   // gemeinsame Leinwand { cvs, g, W, H, laeufe: [], sicher }

  function leinwandWeg() {
    const l = LW; LW = null;
    if (!l) return;
    clearTimeout(l.sicher);
    try { l.cvs.remove(); } catch (e) { /* weg */ }
  }
  function leinwand() {
    if (LW && LW.cvs.isConnected) return LW;
    const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = Hh;
    cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
    cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10105;image-rendering:pixelated`;
    document.body.appendChild(cvs);
    const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
    const l = LW = { cvs, g, W, Hh, laeufe: [], sicher: 0 };
    const raf = root.ppTaktRaf || root.requestAnimationFrame;
    let nr = -1;
    const schritt = () => {
      if (LW !== l) return;
      const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
      if (nn !== nr) {
        nr = nn;
        try {
          g.clearRect(0, 0, W, Hh);
          l.laeufe = l.laeufe.filter(x => zeichne(g, x, jetzt - x.t0));
        } catch (err) { l.laeufe = []; }
        if (!l.laeufe.length) { leinwandWeg(); return; }
      }
      raf(schritt);
    };
    raf(schritt);
    return l;
  }

  /** `o`: { els: [Element…], zkey, art, alt, neu }. Gibt true zurück, wenn ein Klang oder Bild lief. */
  root.ppFx96Tick = function (o) {
    try {
      if (!o) return false;
      const A = ARTEN[o.art];
      if (!A || A.keinTick) return false;
      const d = (o.neu | 0) - (o.alt | 0);
      if (!d) return false;
      const { st, f, T } = lage(o.art, o.neu | 0);
      // ── Klänge (auch ohne Bild: sie sind die Ansage) ──
      if (d > 0 && !A.eigeneFx) {
        if (st === 3 && A.modus === 'schwelle') { klang('doom_tick', { volume: 0.9, rate: 0.7 }); klang('elem_dark', { volume: 0.35, rate: 1.2, delay: 40 }); }
        else if (st === 4 && A.modus === 'schwelle') { klang('doom_tick', { volume: 1, rate: 0.55 }); klang('heavy_impact', { volume: 0.35, rate: 0.8, delay: 60 }); }
        else {
          klang('ping', { rate: 1.2, volume: 0.6 });
          klang('ping', { rate: 1.6, volume: 0.45, delay: 70 });
          for (const [name, opts] of (A.akzent || [])) klang(name, opts);
        }
      } else if (d < 0) {
        klang('status_remove', { rate: 1.2, volume: 0.45 });
        klang('ping', { rate: 0.8, volume: 0.3, delay: 60 });
      }
      if (!erlaubt()) return d > 0 ? !A.eigeneFx : true;
      // ── Lage: Plakette(n) am Brett, sonst die gemerkte Lage beim Aushängen (Zähler auf 0) ──
      const orte = [];
      for (const el of (o.els || []).slice(0, 4)) if (el && el.isConnected) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) orte.push({ r, zone: el.closest('.board-zone') || el });
      }
      if (!orte.length && d < 0 && o.zkey && WEG[o.zkey] && performance.now() - WEG[o.zkey].t < 1500) orte.push(WEG[o.zkey]);
      if (!orte.length) return d > 0 ? !A.eigeneFx : true;
      const l = leinwand();
      for (const ort of orte) {
        const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(ort.zone && ort.zone.isConnected ? ort.zone : null).px : 3));
        l.laeufe.push({ t0: performance.now(), S, r: ort.r, d, n: o.neu | 0, T, st, f, A, schwelle: A.modus === 'schwelle', nurZahl: d > 0 && !!A.eigeneFx });
      }
      clearTimeout(l.sicher);
      l.sicher = setTimeout(leinwandWeg, Math.max(AUF_MS, AB_MS) + 1500);
      return d > 0 ? !A.eigeneFx : true;
    } catch (err) { leinwandWeg(); return false; }
  };

  /** Text mit dunklem 1-Zellen-Umriss; obere Zeilen in `hell` */
  function schrift(g, S, s, k, x0, y0, a, hell, farbe) {
    const zz = zellen(s, G3, x0, y0, k);
    const bes = new Set(zz.map(z => z.x + ',' + z.y));
    g.fillStyle = F.umriss;
    for (const z of zz) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const qx = z.x + di, qy = z.y + dj;
      if (!bes.has(qx + ',' + qy) && zeigt(qx, qy, a)) g.fillRect(qx * S, qy * S, S, S);
    }
    for (const z of zz) if (zeigt(z.x, z.y, a)) { g.fillStyle = z.y - y0 < (5 * k) / 2 ? hell : farbe; g.fillRect(z.x * S, z.y * S, S, S); }
  }

  function zeichne(g, x, t) {
    const S = x.S;
    const dauer = x.d > 0 ? AUF_MS : AB_MS;
    if (t > dauer) return false;
    const fr = Math.floor(t / TAKT);
    const zelle = (i, j, c) => { g.fillStyle = c; g.fillRect(i * S, j * S, S, S); };
    const cx = rd((x.r.left + x.r.width / 2) / S), cy = rd((x.r.top + x.r.height / 2) / S);
    const hw = Math.ceil(x.r.width / S / 2), hh = Math.ceil(x.r.height / S / 2);
    const f = x.f;
    if (x.d > 0) {
      const gefahr = x.schwelle && x.st >= 3;
      // ── Rahmen-Puls: zwei Bilder weiß direkt am Rand, zwei Bilder in der Artfarbe eine Zelle weiter ──
      if (!x.nurZahl && fr < 4) {
        const w = fr < 2 ? 0 : 1, c = fr < 2 ? F.weiss : (gefahr ? F.rot : f.h);
        g.fillStyle = c;
        const l0 = cx - hw - 1 - w, r0 = cx + hw + w, o0 = cy - hh - 1 - w, u0 = cy + hh + w;
        g.fillRect(l0 * S, o0 * S, (r0 - l0 + 1) * S, S); g.fillRect(l0 * S, u0 * S, (r0 - l0 + 1) * S, S);
        g.fillRect(l0 * S, o0 * S, S, (u0 - o0 + 1) * S); g.fillRect(r0 * S, o0 * S, S, (u0 - o0 + 1) * S);
      }
      // ── Funkelsterne: springen von der Plakette nach außen (0–480 ms), lösen sich per Dither auf (360–620 ms) ──
      if (!x.nurZahl && t < 620) {
        const u = Math.min(1, t / 480), weg = rd(1 + 6 * (1 - (1 - u) * (1 - u)) * (gefahr ? 1.4 : 1));
        const a = t < 360 ? 1 : 1 - (t - 360) / 260;
        const kern = F.weiss, mitte = gefahr ? F.rot : f.h, rand = gefahr ? F.dunkelrot : f.b;
        RICHTUNG.forEach(([dx, dy], k) => {
          if (k >= 8 && !gefahr) return;
          const ex = cx + rd(dx * (hw + 1 + weg)), ey = cy + rd(dy * (hh + 1 + weg));
          const lang = (fr + k) % 4 < 2;
          const pts = [[0, 0, kern], [1, 0, mitte], [-1, 0, mitte], [0, 1, mitte], [0, -1, mitte]];
          if (lang) pts.push([2, 0, rand], [-2, 0, rand], [0, 2, rand], [0, -2, rand]);
          for (const [i, j, c] of pts) if (zeigt(ex + i, ey + j, a)) zelle(ex + i, ey + j, c);
        });
      }
      // ── „+N" über der Plakette: springt hoch (Überschwinger), hält, steigt und verblasst (560–950 ms) ──
      const text = '+' + Math.min(x.d, 99);
      const k = 2, tb = breite(text, G3, k), th = 5 * k;
      const sprung = t < 80 ? 3 : t < 160 ? -1 : 0;
      const steig = t < 560 ? 0 : rd(5 * (t - 560) / 390);
      const a = t < 560 ? 1 : 1 - (t - 560) / 390;
      const x0 = cx - Math.floor(tb / 2), y0 = cy - hh - th - (x.schwelle && x.st === 3 ? 10 : 3) + sprung - steig;
      schrift(g, S, text, k, x0, y0, a, gefahr ? F.orange : f.h, gefahr ? F.rot : f.b);
      // ── fehlt nur noch einer: „1 LEFT" (blinkt, steps) ──
      if (x.schwelle && x.st === 3 && Math.floor(t / 133) % 2 === 0) {
        const zb = breite('1 LEFT', G3, 1);
        schrift(g, S, '1 LEFT', 1, cx - Math.floor(zb / 2), y0 + th + 2, a, F.weiss, F.weiss);
      }
    } else {
      // ── Verbrauch: Rahmen kurz dunkel, Splitter fallen aus der Plakette, „−N" sinkt ab und verblasst ──
      if (fr < 3) {
        g.fillStyle = F.knochen;
        const l0 = cx - hw - 1, r0 = cx + hw, o0 = cy - hh - 1, u0 = cy + hh;
        g.fillRect(l0 * S, o0 * S, (r0 - l0 + 1) * S, S); g.fillRect(l0 * S, u0 * S, (r0 - l0 + 1) * S, S);
        g.fillRect(l0 * S, o0 * S, S, (u0 - o0 + 1) * S); g.fillRect(r0 * S, o0 * S, S, (u0 - o0 + 1) * S);
      }
      const a = t < 420 ? 1 : 1 - (t - 420) / (AB_MS - 420);
      const s = t / 1000;
      // Splitter (2×2: helle Ecke, Grundfarbe, dunkle Kante) fliegen seitlich aus der Plakette und fallen mit Schwerkraft
      const SPL = [[-1.0, -1.6], [-0.6, -2.2], [-0.2, -1.4], [0.3, -2.0], [0.7, -1.5], [1.1, -2.3], [-1.3, -0.8], [1.4, -0.9], [-0.4, -2.6], [0.5, -2.7]];
      SPL.forEach(([vx, vy], k) => {
        const px = cx + rd(vx * (hw + 14) * s * (1 + (k % 3) * 0.2)), py = cy - rd(hh / 2) + rd(vy * 20 * s + 46 * s * s);
        const hell = k % 2 ? f.h : F.knochen;
        if (zeigt(px, py, a)) zelle(px, py, hell);
        if (zeigt(px + 1, py, a)) zelle(px + 1, py, f.b);
        if (zeigt(px, py + 1, a)) zelle(px, py + 1, f.b);
        if (zeigt(px + 1, py + 1, a)) zelle(px + 1, py + 1, f.d);
      });
      const text = '-' + Math.min(-x.d, 99);
      const k = 2, tb = breite(text, G3, k);
      const sink = rd(4 * Math.min(1, t / AB_MS));
      schrift(g, S, text, k, cx - Math.floor(tb / 2), cy - hh - 5 * k - 2 + sink, a, F.knochen, F.grau);
    }
    return true;
  }
})(typeof window !== 'undefined' ? window : globalThis);
