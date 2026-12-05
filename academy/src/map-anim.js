// Lebendige Karte: Laufzeit-Animationen auf den begehbaren Maps (engine.js ruft die Haken; die Chipsets bleiben unverändert).
//   • Uhren (clock_tower in allen acht Richtungen, Wanduhr i_clock): die gemalten Zeiger werden mit Zifferblatt-Pixeln desselben
//     Blatts überdeckt und als ganze Pixel (Bresenham) neu gezeichnet; sie zeigen die SPIELZEIT (opt.minutes der Engine, im Spiel
//     S.minutes). Der Minutenzeiger springt im Minutentakt, springt die Spielzeit (Szene, Wegezeit), springen die Zeiger mit.
//     Tick-Zeichen: am Turm (frontale Blätter) ein Sekundenzeiger im Sekundentakt, an der Wanduhr blinkt die Achse.
//   • Rauch und Dampf: Schornsteine aller Gebäude mit Kamin (automatisch an den Chipsets vermessen), Fabrikschlot der Print Works,
//     Schiffsschlot (Fähre am Kai und von oben auf dem Deck), Ofenrohr (i_stove), Kaminfeuer (i_fire: Funken), Lagerfeuer, Fackeln,
//     Feuerschalen, heiße Quellen, Badewannen, Dampfspalten (vent), glühendes Lavagestein, Laborkolben, das Becken im Spa.
//   • Kielwasser der Fähre (Map mit ship_base_0): wandernde Schaumkämme hinter dem Heck, aufsteigende Blasen am Heck,
//     laufende Kämme auf den beiden Bugwellen-Armen und Schaumflocken an der Bordwand.
// Stil (CLAUDE.md): ein Kartenpixel = eine Zelle, ganze Pixel, kein Alpha (Auflösen als 4×4-Bayer-Raster), ruhiger Takt
// (8 Bilder/s), feste Farbreihen aus data/palette.json je Tageszeit (Tag, Dämmerung, Nacht/dunkler Raum). Uhrzeiger und
// Kielwasser nehmen ihre Farben aus dem gerade gezeigten Chipset (ein Pixel des Sprites), passen also zu jeder Tageszeit.
// Alles ist eine reine Funktion der Zeit (keine Partikel-Zustände): nichts flackert beim Neuzeichnen, nichts läuft weiter,
// wenn die Karte nicht gezeichnet wird, und gezeichnet wird nur, was im Bildausschnitt liegt.
// Ton: bewusst stumm. Rauch, Dampf und Kielwasser sind Dauer-Kulisse ohne Aufbruch/Aufprall (ein Dauerton je Quelle würde
// Musik und Wetter überlagern). Die Uhr tickt nicht hörbar: der einzige passende Klang in public/sounds (doom_tick) ist ein
// 0,6 s langer, tonaler Schlag — im Sekundentakt neben jeder Wanduhr würde er stören.
// Anker: [dx, up] relativ zum Fußpunkt des Objekts (o[1], o[2]) — der ist in allen Tageszeit-Blättern derselbe, auch wenn der
// Schatten das Sprite verbreitert. Gemessen an objects.png.
(function () {
  'use strict';
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const STEP = 125;                                   // Takt von Rauch und Wasser: 8 Bilder/s
  function hash(n) { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return (n ^ (n >>> 16)) >>> 0; }
  const h01 = (n) => hash(n) / 4294967296;
  const mod = (a, n) => ((a % n) + n) % n;

  // ───────── Farbreihen (Palette) je Ton: 0 Tag / heller Raum, 1 Dämmerung, 2 Nacht / dunkler Raum; je [Licht, Körper, Schatten] ─────────
  const RAMP = {
    smoke: [['#e6e6e6', '#b9b9b9', '#929292'], ['#c5b7a0', '#9aa3b6', '#7e7d9b'], ['#808898', '#59606e', '#3e3e51']],
    dark: [['#929292', '#686868', '#535353'], ['#7e7d9b', '#59606e', '#3e3e51'], ['#59606e', '#3e3e51', '#282834']],
    steam: [['#ffffff', '#e5edfa', '#b4cff8'], ['#f1e5fa', '#d2d2db', '#9ba3ca'], ['#d2d2db', '#9aa3b6', '#7e7d9b']]
  };
  const EMBER = ['#fffbd2', '#ffd066', '#ff8b1a', '#ee6428'];

  // ───────── Arten von Quellen ─────────
  // n Wölkchen im Umlauf P (ms); sie steigen `rise` Pixel, wachsen von Radius r0 auf r1, neigen sich im Wind um bis zu `lean`,
  // pendeln um `wob`, entstehen in einem Feld sx × sy um den Anker. ember: Funken (Anzahl, Steighöhe er, Breite es).
  // over: über allem zeichnen (Dächer, flache Dinge); sonst in der Tiefenordnung des Objekts (Figuren davor verdecken den Fuß).
  const KIND = {
    chimney: { ramp: 'smoke', n: 9, P: 6800, rise: 40, r0: 1, r1: 5, lean: 18, wob: 1.5, sx: 2, over: 1 },
    stack: { ramp: 'dark', n: 11, P: 8400, rise: 58, r0: 2, r1: 7, lean: 30, wob: 2, sx: 4, over: 1 },
    funnel: { ramp: 'dark', n: 8, P: 7200, rise: 40, r0: 2, r1: 6, lean: 20, wob: 2, sx: 12, over: 1 },
    funnelTop: { ramp: 'dark', n: 11, P: 6400, rise: 78, r0: 3, r1: 9, lean: 10, wob: 5, sx: 8, sy: 6, over: 1 },   // Draufsicht: zieht nach achtern (oben)
    pipe: { ramp: 'smoke', n: 4, P: 3800, rise: 13, r0: 0, r1: 2, lean: 0, wob: 1.5 },
    camp: { ramp: 'smoke', n: 8, P: 6000, rise: 38, r0: 1, r1: 4, lean: 14, wob: 2, sx: 2, ember: 5, er: 17, es: 7 },
    torch: { ramp: 'smoke', n: 2, P: 3000, rise: 11, r0: 0, r1: 1, lean: 5, wob: 1, ember: 2, er: 8, es: 2 },
    bowl: { ramp: 'smoke', n: 3, P: 3400, rise: 16, r0: 0, r1: 2, lean: 0, wob: 1.5, ember: 3, er: 12, es: 5 },
    hearth: { n: 0, ember: 4, er: 9, es: 9 },
    steam: { ramp: 'steam', n: 6, P: 3200, rise: 14, r0: 1, r1: 3, lean: 6, wob: 2 },
    bath: { ramp: 'steam', n: 3, P: 3300, rise: 10, r0: 0, r1: 2, lean: 0, wob: 1.5 },
    vent: { ramp: 'steam', n: 5, P: 3600, rise: 22, r0: 0, r1: 3, lean: 10, wob: 2, sx: 2, over: 1 },
    fume: { ramp: 'dark', n: 2, P: 5200, rise: 13, r0: 0, r1: 2, lean: 6, wob: 1.5, sx: 8 },
    flask: { ramp: 'steam', n: 2, P: 2600, rise: 6, r0: 0, r1: 1, lean: 0, wob: 1 },
    pool: { ramp: 'steam', n: 3, P: 3800, rise: 13, r0: 1, r1: 4, lean: 0, wob: 2, sx: 30, sy: 14, over: 1 }
  };

  // ───────── Quellen je Sprite: Name → [[Art, dx, up, sx?, sy?], …] ─────────
  const EMIT = {
    ferry: [['funnel', 61, 131]],
    bonfire: [['camp', 0, 18]], torch: [['torch', 0, 23]], i_torch_in: [['torch', -1, 27]], i_brazier: [['bowl', 0, 32]],
    spring: [['steam', 0, 9, 20, 8]], spring_s: [['bath', 0, 7, 12, 5]], vent: [['vent', 0, 9]], lava_rock2: [['fume', -1, 15]],
    i_flasks: [['flask', 2, 30]],
    i_stove: [['pipe', 0, 44]], i_stove_e: [['pipe', -4, 43]], i_stove_n: [['pipe', 0, 38]], i_stove_ne: [['pipe', -2, 42]],
    i_stove_nw: [['pipe', 2, 42]], i_stove_se: [['pipe', -3, 48]], i_stove_sw: [['pipe', 2, 48]], i_stove_w: [['pipe', 2, 43]],
    i_fire: [['hearth', 0, 16]], i_fire_se: [['hearth', 1, 25, 5]], i_fire_sw: [['hearth', -2, 25, 5]],
    i_tub: [['bath', -1, 18, 22, 4]], i_tub_n: [['bath', -1, 18, 20, 4]], i_tub_e: [['bath', 0, 27, 5, 20]], i_tub_w: [['bath', -1, 28, 5, 22]],
    i_tub_ne: [['bath', 0, 27, 14, 12]], i_tub_nw: [['bath', 0, 27, 14, 12]], i_tub_se: [['bath', 0, 27, 14, 12]], i_tub_sw: [['bath', -1, 27, 14, 12]]
  };
  // Schornsteine: Mitte der Kaminöffnung (automatisch gesucht: dunkles Feld in der grauen Kaminkappe), alle acht Richtungen
  'b_bar:27,108;b_bar_e:-8,163;b_bar_n:-29,96;b_bar_ne:-26,147;b_bar_nw:-15,108;b_bar_se:14,159;b_bar_sw:24,119;b_bar_w:7,107;b_cafeteria:51,108;b_cafeteria_e:-8,211;b_cafeteria_n:-53,96;b_cafeteria_ne:-43,181;b_cafeteria_nw:-32,108;b_cafeteria_se:31,193;b_cafeteria_sw:41,119;b_cafeteria_w:7,107;b_cottage:11,106;b_cottage_e:-8,129;b_cottage_n:-13,94;b_cottage_ne:-15,122;b_cottage_nw:-4,106;b_cottage_se:3,134;b_cottage_sw:13,116;b_cottage_w:7,105;b_inn:43,138;b_inn_e:-8,225;b_inn_n:-45,126;b_inn_ne:-37,200;b_inn_nw:-26,138;b_inn_se:25,211;b_inn_sw:36,148;b_inn_w:7,137;b_kitchen:28,110;b_kitchen_e:-8,165;b_kitchen_n:-28,98;b_kitchen_ne:-25,149;b_kitchen_nw:-15,110;b_kitchen_se:14,161;b_kitchen_sw:25,121;b_kitchen_w:7,109;b_spa:27,108;b_spa_e:-8,163;b_spa_n:-29,96;b_spa_ne:-26,147;b_spa_nw:-15,108;b_spa_se:14,159;b_spa_sw:24,119;b_spa_w:7,107;b_umbra:52,168;b_umbra_e:-8,271;b_umbra_n:-52,156;b_umbra_ne:-42,241;b_umbra_nw:-32,168;b_umbra_se:31,253;b_umbra_sw:42,179;b_umbra_w:7,167;b_workshop:28,112;b_workshop_e:-8,165;b_workshop_n:-28,98;b_workshop_ne:-25,149;b_workshop_nw:-15,110;b_workshop_se:14,161;b_workshop_sw:25,121;b_workshop_w:7,109;house0:11,106;house0_e:-8,129;house0_n:-13,94;house0_ne:-15,122;house0_nw:-4,106;house0_se:3,134;house0_sw:13,116;house0_w:7,105;house2:11,106;house2_e:-8,129;house2_n:-13,94;house2_ne:-15,122;house2_nw:-4,106;house2_se:3,134;house2_sw:13,116;house2_w:7,105;house4:11,106;house4_e:-8,129;house4_n:-13,94;house4_ne:-15,122;house4_nw:-4,106;house4_se:3,134;house4_sw:13,116;house4_w:7,105;works:81,182;works_e:-17,328;works_n:-83,150;works_ne:-70,282;works_nw:-47,167;works_se:46,306;works_sw:69,189;works_w:15,164'.split(';').forEach((e) => { const [n, v] = e.split(':'), [dx, up] = v.split(',').map(Number); EMIT[n] = [[n.indexOf('works') === 0 ? 'stack' : 'chimney', dx, up]]; });

  // Karten, deren Kamine kalt bleiben: verlassene Gebäude (laut Ortstexten in world.json zugewachsen bzw. gesperrt)
  const COLD = { print_works: 1, umbra: 1 };

  // ───────── Uhren: je Sprite die Zifferblätter ─────────
  // px, py: Achse (bei t = 2 die linke obere Zelle des 2×2-Achsblocks) · k: Stauchung der Waagerechten (schräge Wand) · s: Scherung
  // (±1: die Wand läuft schräg nach unten/oben) · lm, lh, ls: Zeigerlängen in Pixeln (0 = keiner) · y0, rows: sichtbare Fläche des
  // Blatts je Zeile [x0, x1] (Zeiger werden daran beschnitten, z. B. wo das Dach das Blatt verdeckt) · fix: [x, y, vonX, vonY, …]
  // gemalte Zeigerpixel und das Blattpixel gleicher Rasterlage, das sie ersetzt · hc, sc: Pixel mit Zeigerfarbe / Farbe des Tick-Zeichens
  const CLOCK = {
    clock_tower: [{px:-1,py:-100,t:2,k:1.0,s:0,lm:8,lh:5,ls:8,y0:-110,rows:[[-5,4],[-6,5],[-8,7],[-8,7],[-9,8],[-10,9],[-10,9],[-11,10],[-11,10],[-11,10],[-11,10],[-11,10],[-11,10],[-11,10],[-10,9],[-10,9],[-9,8],[-8,7],[-8,7],[-6,5],[-5,4]],fix:[-1,-108,-1,-110,-1,-107,-1,-109,-1,-106,-3,-106,-1,-105,-3,-105,-1,-104,-3,-104,-1,-103,-3,-103,-1,-102,-3,-102,-1,-101,-3,-101,-1,-100,-3,-100,-1,-99,-3,-99,0,-109,-2,-109,0,-108,0,-110,0,-107,-2,-107,0,-106,-2,-106,0,-105,-2,-105,0,-104,-2,-104,0,-103,-2,-103,0,-102,-2,-102,0,-101,-2,-101,0,-100,-2,-100,0,-99,-2,-99,1,-99,1,-101,1,-98,1,-100,2,-99,2,-101,2,-98,2,-100,2,-97,0,-97,3,-98,3,-100,3,-97,3,-99,4,-97,4,-99,4,-96,4,-98,5,-97,5,-99,5,-96,5,-98],hc:[-1,-108],sc:[-1,-89]}],
    clock_tower_e: [{px:-2,py:-111,t:2,k:1.0,s:0,lm:7,lh:4,ls:7,y0:-120,rows:[[-5,2],[-7,4],[-8,5],[-9,6],[-10,7],[-10,7],[-11,8],[-11,8],[-11,8],[-11,8],[-11,8],[-11,8],[-11,8],[-10,7],[-10,7],[-9,6],[-8,5],[-7,4],[-5,2]],fix:[-2,-118,-2,-120,-2,-117,-2,-119,-2,-116,-4,-116,-2,-115,-4,-115,-2,-114,-4,-114,-2,-113,-4,-113,-2,-112,-4,-112,-2,-111,-4,-111,-2,-110,-4,-110,-1,-119,-3,-119,-1,-118,-1,-120,-1,-117,-3,-117,-1,-116,-3,-116,-1,-115,-3,-115,-1,-114,-3,-114,-1,-113,-3,-113,-1,-112,-3,-112,-1,-111,-3,-111,-1,-109,-3,-109,0,-110,0,-112,0,-109,0,-111,1,-109,1,-111,1,-108,1,-110,2,-109,2,-111,2,-107,0,-107,3,-108,3,-110,3,-107,3,-109],hc:[-2,-118],sc:[-2,-101]}],
    clock_tower_n: [{px:-1,py:-98,t:2,k:1.0,s:0,lm:8,lh:5,ls:8,y0:-108,rows:[[-5,4],[-6,5],[-8,7],[-8,7],[-9,8],[-10,9],[-10,9],[-11,10],[-11,10],[-11,10],[-11,10],[-11,10],[-11,10],[-11,10],[-10,9],[-10,9],[-9,8],[-8,7],[-8,7],[-6,5],[-5,4]],fix:[-1,-106,-1,-108,-1,-105,-1,-107,-1,-104,-3,-104,-1,-103,-3,-103,-1,-102,-3,-102,-1,-101,-3,-101,-1,-100,-3,-100,-1,-99,-3,-99,-1,-98,-3,-98,-1,-97,-3,-97,0,-107,-2,-107,0,-106,0,-108,0,-105,-2,-105,0,-104,-2,-104,0,-103,-2,-103,0,-102,-2,-102,0,-101,-2,-101,0,-100,-2,-100,0,-99,-2,-99,0,-98,-2,-98,0,-97,-2,-97,1,-97,1,-99,1,-96,1,-98,2,-97,2,-99,2,-96,2,-98,2,-95,0,-95,3,-96,3,-98,3,-95,3,-97,4,-95,4,-97,4,-94,4,-96,5,-95,5,-97,5,-94,5,-96],hc:[-1,-106],sc:[-1,-87]}],
    clock_tower_ne: [{px:-11,py:-120,t:1,k:0.73,s:1,lm:8,lh:5,ls:0,y0:-133,rows:[[-16,-14],[-18,-13],[-18,-12],[-18,-11],[-18,-10],[-18,-9],[-18,-8],[-18,-8],[-18,-7],[-18,-7],[-18,-6],[-18,-6],[-17,-6],[-17,-5],[-16,-5],[-16,-5],[-16,-5],[-15,-4],[-15,-4],[-14,-4],[-14,-4],[-13,-4],[-12,-4],[-11,-4],[-10,-5],[-9,-5],[-8,-6]],fix:[-11,-129,-13,-129,-11,-128,-11,-130,-11,-127,-13,-127,-11,-126,-13,-126,-11,-125,-13,-125,-11,-124,-13,-124,-11,-123,-13,-123,-11,-122,-13,-122,-11,-121,-13,-121,-11,-120,-13,-120,-11,-119,-13,-119,-10,-118,-10,-120,-10,-117,-10,-119,-9,-117,-9,-119,-9,-116,-9,-118,-9,-115,-11,-115,-8,-114,-8,-116,-8,-113,-8,-115,-7,-113,-7,-115,-7,-112,-7,-114,-6,-111,-6,-113],hc:[-11,-128],sc:[-14,-111]},{px:11,py:-117,t:1,k:0.7,s:-1,lm:7,lh:4,ls:0,y0:-129,rows:[[14,17],[13,17],[12,18],[11,18],[10,18],[9,18],[9,18],[8,18],[8,18],[7,17],[7,17],[6,17],[6,17],[6,14],[6,15],[5,15],[5,15],[5,14],[5,14],[5,12],[5,11],[5,11],[6,10],[6,8]],fix:[11,-124,11,-126,11,-123,11,-125,11,-122,9,-122,11,-121,9,-121,11,-120,9,-120,11,-119,9,-119,11,-118,9,-118,11,-117,9,-117,11,-116,9,-116,12,-126,14,-126,12,-125,12,-127,12,-124,10,-124,12,-123,10,-123,12,-122,10,-122,12,-121,10,-121,12,-120,10,-120,12,-119,10,-119,12,-118,10,-118,12,-116,10,-116,13,-117,13,-119,13,-116,13,-118,14,-118,14,-120,14,-116,14,-114,15,-118,15,-120,15,-117,15,-119,16,-118,16,-120],hc:[11,-124],sc:[18,-118]}],
    clock_tower_nw: [{px:10,py:-121,t:1,k:0.73,s:-1,lm:8,lh:5,ls:0,y0:-134,rows:[[13,15],[12,17],[11,17],[10,17],[9,17],[8,17],[7,17],[7,17],[6,17],[6,17],[5,17],[5,17],[5,15],[4,14],[4,15],[4,14],[4,15],[3,14],[3,14],[3,12],[3,11],[3,12],[3,11],[3,10],[4,9],[4,8],[5,7]],fix:[10,-129,10,-131,10,-128,10,-130,10,-127,8,-127,10,-126,8,-126,10,-125,8,-125,10,-124,8,-124,10,-123,8,-123,10,-122,8,-122,10,-121,8,-121,10,-120,8,-120,11,-121,11,-123,11,-120,11,-122,12,-122,12,-124,12,-121,12,-123,12,-120,14,-120,13,-121,13,-123,13,-120,13,-122,14,-122,14,-124,14,-121,14,-123],hc:[10,-129],sc:[16,-119]},{px:-13,py:-118,t:1,k:0.7,s:1,lm:7,lh:4,ls:0,y0:-130,rows:[[-18,-15],[-18,-14],[-19,-13],[-19,-12],[-19,-11],[-19,-10],[-19,-10],[-19,-9],[-19,-9],[-18,-8],[-18,-8],[-18,-7],[-18,-7],[-17,-7],[-17,-7],[-16,-6],[-16,-6],[-15,-6],[-15,-6],[-14,-6],[-13,-6],[-12,-6],[-11,-7],[-10,-7]],fix:[-13,-126,-13,-128,-13,-125,-13,-127,-13,-124,-15,-124,-13,-123,-15,-123,-13,-122,-15,-122,-13,-121,-15,-121,-13,-120,-15,-120,-13,-119,-15,-119,-13,-118,-15,-118,-12,-126,-14,-126,-12,-125,-12,-127,-12,-124,-14,-124,-12,-123,-14,-123,-12,-122,-14,-122,-12,-121,-14,-121,-12,-120,-14,-120,-12,-119,-14,-119,-12,-118,-14,-118,-12,-116,-14,-116,-11,-115,-11,-117,-11,-114,-11,-116,-10,-114,-10,-116,-10,-112,-12,-112,-9,-112,-9,-114,-9,-111,-9,-113,-8,-110,-8,-112],hc:[-13,-125],sc:[-16,-112]}],
    clock_tower_se: [{px:9,py:-121,t:1,k:0.73,s:-1,lm:8,lh:5,ls:0,y0:-135,rows:[[12,14],[11,15],[10,15],[9,16],[8,16],[7,16],[6,16],[6,16],[5,16],[5,16],[4,15],[4,15],[4,15],[3,15],[3,13],[2,14],[2,13],[2,13],[1,12],[1,12],[1,12],[1,10],[1,9],[1,9],[1,7],[2,6],[4,6]],fix:[8,-129,8,-131,8,-128,8,-130,8,-127,6,-127,8,-126,6,-126,8,-125,6,-125,8,-124,6,-124,8,-123,6,-123,8,-122,6,-122,8,-121,6,-121,8,-120,6,-120,9,-131,11,-131,9,-130,9,-132,9,-129,7,-129,9,-128,7,-128,9,-127,7,-127,9,-126,7,-126,9,-125,7,-125,9,-124,7,-124,9,-123,7,-123,9,-122,7,-122,9,-121,7,-121,10,-122,10,-124,10,-121,10,-123,11,-122,11,-124,11,-121,11,-123,12,-122,12,-124,12,-121,12,-123],hc:[8,-129],sc:[15,-121]},{px:-14,py:-119,t:1,k:0.79,s:1,lm:7,lh:4,ls:0,y0:-131,rows:[[-18,-18],[-20,-16],[-21,-15],[-21,-14],[-21,-13],[-21,-12],[-21,-12],[-21,-11],[-21,-10],[-20,-10],[-20,-9],[-20,-9],[-19,-9],[-19,-8],[-18,-8],[-18,-8],[-18,-7],[-17,-7],[-16,-7],[-16,-7],[-15,-7],[-14,-7],[-13,-7],[-12,-8],[-10,-9]],fix:[-14,-126,-14,-128,-14,-125,-14,-127,-14,-124,-16,-124,-14,-123,-16,-123,-14,-122,-16,-122,-14,-121,-16,-121,-14,-120,-16,-120,-14,-119,-16,-119,-14,-118,-16,-118,-13,-117,-13,-119,-13,-116,-13,-118,-12,-115,-12,-117,-12,-114,-12,-116,-11,-113,-11,-115,-11,-112,-11,-114],hc:[-14,-125],sc:[-17,-112]}],
    clock_tower_sw: [{px:-10,py:-122,t:1,k:0.77,s:1,lm:8,lh:5,ls:0,y0:-135,rows:[[-15,-13],[-16,-12],[-16,-11],[-17,-10],[-17,-9],[-17,-8],[-17,-7],[-17,-7],[-17,-6],[-17,-6],[-16,-5],[-16,-5],[-16,-5],[-16,-4],[-15,-4],[-15,-3],[-15,-3],[-14,-3],[-13,-2],[-13,-2],[-13,-2],[-12,-2],[-11,-2],[-10,-2],[-9,-2],[-8,-3],[-7,-5]],fix:[-10,-130,-10,-132,-10,-129,-10,-131,-10,-128,-12,-128,-10,-127,-12,-127,-10,-126,-12,-126,-10,-125,-12,-125,-10,-124,-12,-124,-10,-123,-12,-123,-10,-122,-12,-122,-10,-121,-12,-121,-9,-130,-11,-130,-9,-129,-9,-131,-9,-128,-11,-128,-9,-127,-11,-127,-9,-126,-11,-126,-9,-125,-11,-125,-9,-124,-11,-124,-9,-123,-11,-123,-9,-122,-11,-122,-9,-121,-11,-121,-9,-120,-11,-120,-8,-119,-8,-121,-8,-118,-8,-120,-8,-117,-10,-117,-7,-117,-7,-119,-7,-116,-7,-118,-6,-115,-6,-117,-6,-114,-6,-116],hc:[-10,-129],sc:[-12,-113]},{px:13,py:-119,t:1,k:0.79,s:-1,lm:7,lh:4,ls:0,y0:-131,rows:[[17,17],[15,19],[14,20],[13,20],[12,20],[11,20],[11,20],[10,20],[9,20],[9,18],[8,19],[8,18],[8,18],[7,18],[7,17],[7,17],[6,17],[6,16],[6,15],[6,14],[6,14],[6,12],[6,11],[7,11],[8,9]],fix:[13,-127,15,-127,13,-126,13,-128,13,-125,11,-125,13,-124,11,-124,13,-123,11,-123,13,-122,11,-122,13,-121,11,-121,13,-120,11,-120,13,-119,11,-119,13,-117,11,-117,14,-119,14,-121,14,-118,14,-120,15,-119,15,-121,15,-118,15,-120,16,-119,16,-121,16,-118,16,-120],hc:[13,-127],sc:[19,-119]}],
    clock_tower_w: [{px:0,py:-111,t:2,k:1.0,s:0,lm:7,lh:4,ls:7,y0:-120,rows:[[-3,4],[-5,6],[-6,7],[-7,8],[-8,9],[-8,9],[-9,10],[-9,10],[-9,10],[-9,10],[-9,10],[-9,10],[-9,10],[-8,9],[-8,9],[-7,8],[-6,7],[-5,6],[-3,4]],fix:[0,-118,0,-120,0,-117,0,-119,0,-116,-2,-116,0,-115,-2,-115,0,-114,-2,-114,0,-113,-2,-113,0,-112,-2,-112,0,-111,-2,-111,0,-110,-2,-110,1,-119,-1,-119,1,-118,1,-120,1,-117,-1,-117,1,-116,-1,-116,1,-115,-1,-115,1,-114,-1,-114,1,-113,-1,-113,1,-112,-1,-112,1,-111,-1,-111,1,-109,-1,-109,2,-110,2,-112,2,-109,2,-111,3,-109,3,-111,3,-108,3,-110,4,-109,4,-111,4,-107,2,-107,5,-108,5,-110,5,-107,5,-109],hc:[0,-118],sc:[0,-101]}],
    i_clock: [{px:-1,py:-20,t:1,k:1,s:0,lm:3,lh:2,ls:0,y0:-23,rows:[[-3,2],[-3,2],[-3,2],[-4,2],[-3,2],[-3,2],[-1,-1]],fix:[-1,-23,-3,-23,-1,-22,-3,-22,-1,-21,-3,-21,0,-20,0,-22,1,-20,1,-22],hc:[-1,-23],sc:[-1,-20],blink:1}]
  };

  // ───────── Wölkchen: vorgezeichnete Pixelscheiben je Farbreihe, Ton, Radius und Auflösungsstufe ─────────
  const puffs = new Map();
  // Form: eine Scheibe mit einem kleineren Buckel daneben (drei Varianten), Licht oben links, Schattenrand unten rechts;
  // das Raster der Auflösung sitzt am Wölkchen (wandert mit ihm, flimmert also nicht)
  const LOBE = [[-0.55, -0.35], [0.6, -0.2], [0.1, -0.6]];
  function puff(ramp, tone, r, lvl, v) {
    if (r < 2) v = 0;
    const key = ramp + tone + ':' + r + ':' + lvl + ':' + v; let c = puffs.get(key); if (c) return c;
    const col = RAMP[ramp][tone], R = r + 2, d = 2 * R + 1; c = document.createElement('canvas'); c.width = c.height = d;
    const x2 = c.getContext('2d'), lim = r * r + r * 0.8, thr = [0, 5, 9, 13][lvl], lx = Math.round(LOBE[v][0] * r * 1.1), ly = Math.round(LOBE[v][1] * r * 1.1), lr = r * 0.62, llim = lr * lr + lr * 0.8;
    const inside = (x, y) => x * x + y * y <= lim || (r >= 2 && (x - lx) * (x - lx) + (y - ly) * (y - ly) <= llim);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      if (!inside(x, y)) continue;
      if (lvl && B4[((x + 16) & 3) + ((y + 16) & 3) * 4] < thr) continue;
      let t = 1;
      if (r >= 2) { if (!inside(x + 1, y + 1) || (r >= 4 && !inside(x + 2, y + 2) && ((x + y) & 1))) t = 2; else if (lvl < 2 && (!inside(x - 1, y - 1) || (r >= 4 && !inside(x - 2, y - 2) && ((x + y) & 1)))) t = 0; }
      else if (r === 1 && y === -1 && !lvl) t = 0;
      x2.fillStyle = col[t]; x2.fillRect(x + R, y + R, 1, 1);
    }
    c.ppR = R; puffs.set(key, c); return c;
  }

  // Wind draußen: weht nach Osten, schwillt langsam an und ab (alle Fahnen der Karte neigen sich gemeinsam)
  const wind = (t) => 0.55 + 0.4 * Math.sin(t / 11000) + 0.15 * Math.sin(t / 3700 + 1);

  // eine Quelle zeichnen: Anker (x, y) in Leinwandpixeln, e = [Art, dx, up, sx, sy], seed fest je Quelle
  function emit(g, x, y, e, seed, t, tone, windy) {
    const K = KIND[e[0]], f = Math.floor(t / STEP), tt = f * STEP, sx = e[3] != null ? e[3] : (K.sx || 0), sy = e[4] != null ? e[4] : (K.sy || 0);
    if (K.n) {
      const w = windy ? wind(tt) * K.lean : 0, jit = (seed % 977) / 977, list = [];
      for (let i = 0; i < K.n; i++) {
        const ph = tt / K.P + i / K.n + jit, c = Math.floor(ph), a = ph - c, h = hash(seed + i * 7919 + c * 104729);
        const h1 = (h & 255) / 255, h2 = ((h >>> 8) & 255) / 255, h3 = ((h >>> 16) & 255) / 255, h4 = (h >>> 24) / 255;
        const rise = K.rise * (0.85 + 0.3 * h1) * a * (1.2 - 0.2 * a);
        const px = Math.round((h3 - 0.5) * sx + w * a * a + Math.sin(a * 7 + h2 * 6.283) * K.wob * (0.3 + a));
        const py = Math.round((h4 - 0.5) * sy - rise);
        const r = Math.round(K.r0 + (K.r1 - K.r0) * Math.sqrt(a) * (0.8 + 0.3 * h2));
        list.push([a, px, py, r, a < 0.45 ? 0 : a < 0.63 ? 1 : a < 0.82 ? 2 : 3, h % 3]);
      }
      list.sort((p, q) => q[0] - p[0]);                 // alte (große, hohe) zuerst, junge davor
      for (const p of list) { const im = puff(K.ramp, tone, p[3], p[4], p[5]); g.drawImage(im, x + p[1] - im.ppR, y + p[2] - im.ppR); }
    }
    if (K.ember) {
      const f2 = Math.floor(t / 83), t2 = f2 * 83;      // Funken: 12 Bilder/s
      for (let i = 0; i < K.ember; i++) {
        const ph = t2 / 1300 + i / K.ember + (seed % 331) / 331, c = Math.floor(ph), a = ph - c, h = hash(seed * 3 + i * 6151 + c * 92821);
        if (a > 0.92 || (f2 + i) % 5 === 0) continue;   // kurz aus: Funken glimmen unruhig
        const ex = Math.round(((h & 255) / 255 - 0.5) * (e[3] != null ? e[3] : K.es) + Math.sin(a * 9 + (h >>> 8)) * 1.5), ey = -Math.round(K.er * a * (0.6 + 0.4 * ((h >>> 16) & 255) / 255));
        g.fillStyle = EMBER[a < 0.3 ? 0 : a < 0.55 ? 1 : a < 0.8 ? 2 : 3]; g.fillRect(x + ex, y + ey, 1, 1);
      }
    }
  }

  // ───────── Farbe eines Sprite-Pixels (für Kielwasser): je Bild einmal gelesen ─────────
  const sampled = new WeakMap();
  let probe = null;
  function colorAt(img, x, y) {
    let m = sampled.get(img); if (!m) sampled.set(img, (m = new Map()));
    const k = x + ',' + y; let c = m.get(k); if (c) return c;
    try {
      if (!probe) { const cv = document.createElement('canvas'); cv.width = cv.height = 1; probe = cv.getContext('2d', { willReadFrequently: true }); }
      probe.clearRect(0, 0, 1, 1); probe.drawImage(img, x, y, 1, 1, 0, 0, 1, 1);
      const d = probe.getImageData(0, 0, 1, 1).data; c = d[3] ? '#' + ((1 << 24) | (d[0] << 16) | (d[1] << 8) | d[2]).toString(16).slice(1) : null;
    } catch (e) { c = null; }
    m.set(k, c || ''); return c || '';
  }

  // ───────── Uhr ─────────
  function line(x0, y0, x1, y1, put) {                 // Bresenham, ganze Pixel
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
    for (;;) { put(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  function drawClock(g, faces, img, sx, sy, bx, by, minutes, time) {
    const min = mod(Math.floor(minutes), 720), sec = Math.floor(time / 1000) % 60;
    for (const F of faces) {
      const fix = F.fix;
      for (let i = 0; i < fix.length; i += 4) g.drawImage(img, sx + fix[i + 2], sy + fix[i + 3], 1, 1, bx + fix[i], by + fix[i + 1], 1, 1);
      const dot = (src) => (x, y) => { const r = F.rows[y - F.y0]; if (r && x >= r[0] && x <= r[1]) g.drawImage(img, sx + src[0], sy + src[1], 1, 1, bx + x, by + y, 1, 1); };
      const hand = (turn, len, thick, src) => {
        const a = turn * 6.283185307, u = Math.sin(a) * len * F.k, tx = Math.round(u), ty = Math.round(F.s * u - Math.cos(a) * len), put = dot(src);
        if (thick < 2) { line(F.px + (F.t === 2 && tx > 0 ? 1 : 0), F.py + (F.t === 2 && ty > 0 ? 1 : 0), F.px + (F.t === 2 && tx > 0 ? 1 : 0) + tx, F.py + (F.t === 2 && ty > 0 ? 1 : 0) + ty, put); return; }
        if (Math.abs(ty) >= Math.abs(tx)) { const y0 = F.py + (ty > 0 ? 1 : 0); line(F.px, y0, F.px + tx, y0 + ty, put); line(F.px + 1, y0, F.px + 1 + tx, y0 + ty, put); }
        else { const x0 = F.px + (tx > 0 ? 1 : 0); line(x0, F.py, x0 + tx, F.py + ty, put); line(x0, F.py + 1, x0 + tx, F.py + 1 + ty, put); }
      };
      hand(min / 720, F.lh, F.t, F.hc);                 // Stundenzeiger: rückt mit jeder Minute ein Stück
      hand((min % 60) / 60, F.lm, F.t, F.hc);           // Minutenzeiger: springt im Minutentakt
      if (F.ls) hand(sec / 60, F.ls, 1, F.sc);          // Sekundenzeiger (Tick-Zeichen), in der Farbe des Blattrands
      const pin = dot(F.hc);
      if (F.t === 2) { pin(F.px, F.py); pin(F.px + 1, F.py); pin(F.px, F.py + 1); pin(F.px + 1, F.py + 1); }
      else if (F.blink) { if (sec % 2) pin(F.px, F.py); else dot(F.sc)(F.px, F.py); }
      else pin(F.px, F.py);
    }
  }

  // ───────── Kielwasser (Koordinaten relativ zur linken oberen Ecke von ship_base_0; Schiffsmitte x = 264, Heckkante y ≈ 60) ─────────
  const WAKE = { cx: 264, stern: 57, w0: 74, grow: 0.55, armTop: 152, armBottom: 414, armX: 251, armSlope: 0.316, hullL: 129, hullR: 406, hullTop: 76, hullBottom: 396,
    cols: [[215, 10], [214, 10], [203, 10], [201, 10], [200, 10]] };   // Pixel des Sprites mit Schaumweiß und vier Türkistönen
  function drawWake(g, img, isx, isy, ox, oy, VW, VH, t) {
    const f = Math.floor(t / STEP), W = WAKE, C = W.cols.map(c => colorAt(img, isx + c[0], isy + c[1]));
    if (!C[0]) return;
    const cx = ox + W.cx;
    // 1) Schaumkämme hinter dem Heck: gebogene, unterbrochene Linien (weißer Kamm, türkise Mulde darunter), sie wandern nach
    //    achtern (oben), die Mitte eilt voraus; mit dem Alter reißen sie auf (Raster) und werden kürzer
    if (oy + W.stern >= 0 && oy < VH) {
      const GAP = 11, SPAN = 66;
      for (let k = 0; k < SPAN / GAP; k++) {
        const age = mod(f + k * GAP, SPAN), cyc = Math.floor((f + k * GAP) / SPAN), hs = hash(k * 131 + cyc * 7 + 5);
        const hw = Math.round(W.w0 + age * W.grow) - 3, keep = age < 14 ? 13 : age < 30 ? 10 : age < 46 ? 7 : 4;
        for (let pass = 0; pass < (age < 24 ? 3 : 2); pass++) {       // junge Kämme werfen eine breitere Mulde
          g.fillStyle = C[pass === 0 ? 0 : pass === 1 ? 3 : 2]; g.beginPath();
          for (let dx = -hw; dx <= hw; dx++) {
            const seg = hash(hs + ((dx + 400) >> 3) * 31) & 15; if (seg >= keep) continue;                // Lücken: Stücke von 8 Pixeln
            if (age > 30 && B4[((dx + 400) & 3) + (k & 3) * 4] < (age - 30) / 3) continue;                // Ausdünnen im Raster
            const yy = W.stern - age + Math.round(2.4 * Math.sin((dx + hs % 50) / 9) + dx * dx / 1500) + pass;
            if (yy < 0 || yy > W.stern) continue;
            g.rect(cx + dx, oy + yy, 1, 1);
          }
          g.fill();
        }
      }
      // 2) Blasen direkt am Heck: Punkt, kleiner Ring, aufgerissener Ring (je drei Bilder), an festen Stellen je Umlauf
      for (let i = 0; i < 16; i++) {
        const ph = f + i * 5, st = mod(ph, 12), h = hash(i * 977 + Math.floor(ph / 12) * 613), bx = cx + (h % 131) - 65, by = oy + W.stern - 2 - ((h >>> 8) % 12);
        if (st >= 9) continue;
        g.fillStyle = C[st < 3 ? 4 : 3];
        if (st < 3) g.fillRect(bx, by, 1, 1);
        else if (st < 6) { g.fillRect(bx - 1, by, 1, 1); g.fillRect(bx + 1, by, 1, 1); g.fillRect(bx, by - 1, 1, 1); g.fillRect(bx, by + 1, 1, 1); }
        else { g.fillRect(bx - 2, by - 1, 1, 1); g.fillRect(bx + 2, by, 1, 1); g.fillRect(bx - 1, by + 2, 1, 1); g.fillRect(bx + 1, by - 2, 1, 1); }
      }
    }
    // 3) Bugwelle: auf beiden Armen des V laufen helle Kämme nach achtern (über die gemalten Striche hinweg)
    const LEN = W.armBottom - W.armTop;
    for (let j = 0; j < 7; j++) {
      const pos = mod(f + j * 38, LEN), y0 = W.armBottom - pos, n = pos < 20 ? 4 : pos > LEN - 30 ? 5 : 10;
      if (oy + y0 + n < 0 || oy + y0 > VH) continue;
      for (let i = 0; i < n; i++) {
        const y = y0 + i; if (y > W.armBottom) break;
        const off = Math.round(W.armX - (y - W.armTop + 1) * W.armSlope);
        g.fillStyle = C[0]; g.fillRect(cx - off, oy + y, 2, 1); g.fillRect(cx + off - 1, oy + y, 2, 1);
        if (i > 1 && i < n - 2) { g.fillStyle = C[2]; g.fillRect(cx - off - 1, oy + y, 1, 1); g.fillRect(cx + off + 1, oy + y, 1, 1); }
      }
    }
    // 4) Schaumflocken an der Bordwand, sie gleiten nach achtern
    const HL = W.hullBottom - W.hullTop;
    for (let j = 0; j < 14; j++) {
      const pos = mod(f * 2 + j * 23, HL), y = oy + W.hullBottom - pos, lane = j & 1;
      if (y < -4 || y > VH) continue;
      g.fillStyle = C[lane ? 1 : 0];
      g.fillRect(ox + W.hullL - lane, y, 1, 3 - lane); g.fillRect(ox + W.hullR + lane, y + 5, 1, 3 - lane);
    }
  }

  // ───────── Anbindung an die Engine ─────────
  // create({ D, T, minutes }) → { enter(A), obj(g, o, m, img, cam, time, tone, windy), flat(…), over(…) }
  function create(o) {
    const D = o.D, T = o.T || 16, minutes = o.minutes || (() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); });
    const fxOf = [];                                   // je Sprite-Index: { clock, own: [Quellen in Tiefenordnung] } oder null
    const overOf = [];                                 // je Sprite-Index: Quellen, die über allem liegen
    function look(i) {
      if (fxOf[i] !== undefined) return fxOf[i];
      const n = D.names[i], m = D.ometa[i], e = EMIT[n] || [], own = [], over = [];
      for (const q of e) (KIND[q[0]].over || (m && m[6]) ? over : own).push(q);
      overOf[i] = over.length ? over : null;
      return (fxOf[i] = CLOCK[n] || own.length ? { clock: CLOCK[n] || null, own } : null);
    }
    let cur = null;                                    // die Karte, auf der wir stehen: { over: [[x, y, Quelle, seed]], wake }
    function enter(A) {
      cur = { id: A.id, over: [], wake: null };
      for (const ob of A.objs) {
        look(ob[0]); const ov = overOf[ob[0]];
        if (ov) for (const q of ov) if (!(COLD[A.id] && (q[0] === 'chimney' || q[0] === 'stack'))) cur.over.push([ob[1] + q[1], ob[2] - q[2], q, ob[1] * 31 + ob[2] * 17 + 3]);
        const n = D.names[ob[0]];
        if (n === 'ship_base_0' || n === 'ship_base_0_roof') {
          const m = D.ometa[ob[0]], ox = ob[1] - m[8], oy = ob[2] - m[3];
          cur.wake = { idx: ob[0], ox, oy };
          cur.over.push([ox + 264, oy + 221, ['funnelTop'], 4711]);          // Schlot des Deckshauses, von oben gesehen
        }
      }
      // dampfendes Becken (Bodenkacheln spring0…2) in Bädern
      const S0 = D.decoIdx && D.decoIdx.spring0;
      if (S0 != null && A.inside && /spa|bath|sauna|spring|onsen/i.test((A.name || '') + ' ' + A.id)) {
        for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const k = A.deco[y * A.w + x]; if (k >= S0 && k <= S0 + 2 && ((x + y * 3) % 4 === 0)) cur.over.push([x * T + 8, y * T + 10, ['pool'], x * 131 + y * 71]); }
      }
    }
    return {
      enter,
      has: (i) => !!look(i),
      // direkt nach dem Sprite (Tiefenordnung des Objekts): Uhrzeiger und bodennahe Quellen
      obj(g, ob, m, img, cam, time, tone, windy) {
        const fx = look(ob[0]); if (!fx) return;
        const bx = ob[1] - cam.x, by = ob[2] - cam.y;
        if (fx.clock) drawClock(g, fx.clock, img, m[0] + m[8], m[1] + m[3], bx, by, minutes(), time);
        for (const q of fx.own) emit(g, bx + q[1], by - q[2], q, ob[1] * 31 + ob[2] * 17 + 3, time, tone, windy);
      },
      // nach den flachen Dingen, vor den Figuren: Kielwasser
      flat(g, VW, VH, cam, time, imgOf) {
        if (!cur || !cur.wake) return;
        const w = cur.wake, src = imgOf(w.idx);
        if (src) drawWake(g, src.img, src.x, src.y, w.ox - cam.x, w.oy - cam.y, VW, VH, time);
      },
      // über Figuren und Dächern, unter dem Wetter: Schornsteine, Schlote, Dampfspalten, Becken
      over(g, VW, VH, cam, time, tone, windy) {
        if (!cur) return;
        for (const e of cur.over) {
          const K = KIND[e[2][0]], x = e[0] - cam.x, y = e[1] - cam.y, pad = K.rise + K.r1 + 12;
          if (x < -pad - K.lean || x > VW + pad || y < -8 || y > VH + pad + K.rise) continue;
          emit(g, x, y, e[2], e[3], time, tone, windy);
        }
      }
    };
  }
  window.ppMapAnim = { create, KIND, EMIT, CLOCK };
})();
