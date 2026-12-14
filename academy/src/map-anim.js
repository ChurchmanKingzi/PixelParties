// Lebendige Karte: Laufzeit-Animationen auf den begehbaren Maps (engine.js ruft die Haken; die Chipsets bleiben unverändert).
//   • Uhren (clock_tower in allen acht Richtungen, Wanduhr i_clock): die gemalten Zeiger werden mit Zifferblatt-Pixeln desselben
//     Blatts überdeckt und als ganze Pixel (Bresenham) neu gezeichnet; sie zeigen die SPIELZEIT (opt.minutes der Engine, im Spiel
//     S.minutes). Der Minutenzeiger springt im Minutentakt, springt die Spielzeit (Szene, Wegezeit), springen die Zeiger mit.
//     Tick-Zeichen: am Turm (frontale Blätter) ein Sekundenzeiger im Sekundentakt, an der Wanduhr blinkt die Achse.
//   • Rauch und Dampf: Schornsteine aller Gebäude mit Kamin (automatisch an den Chipsets vermessen), Fabrikschlot der Print Works,
//     Schiffsschlot (Fähre am Kai und von oben auf dem Deck), Ofenrohr (i_stove), Kaminfeuer (i_fire: Funken), Lagerfeuer, Fackeln,
//     Feuerschalen, heiße Quellen, Badewannen, Dampfspalten (vent), glühendes Lavagestein, Laborkolben, das Becken im Spa.
//   • Springbrunnen (Sprite fountain): überlaufende Schale, Wasserbögen, Aufschlag, Ringe, Glitzern — im Sprite steht nur
//     ruhiges Wasser.
//   • Kielwasser der Fähre (Map mit ship_base_0): der ganze Schaum ist Animation, im Sprite steht keiner mehr — fließender
//     Schaumteppich hinter dem Heck, Schaumsaum an der Bordwand, Polster am Bug und die beiden auslaufenden Bugwellen-Kämme.
//   • Fahnen im Wind (world.json › c5.alt, Art flag; tools/mapgen/c5_flags.py): die Karten-Sprites tragen nur den Mast, das Tuch
//     ist eine Bildfolge auf demselben Blatt (acht Bilder, die Welle läuft nach außen). Takt nach dem Wetter (weather.js, ppWind):
//     ruhig 6 Bilder/s, Regen/Schnee/Hagel 12, Sturm 20. Fahnenmasten, Wimpel am Pool, Flagge am Heck der Fähre, Randfahnen der Arena.
//     Runde 6: JEDES Tuch der Karten bewegt sich als Tuch (keines wechselt nur Töne): die Hausflagge am Mast der Fähre weht
//     seitlich aus, die Banner am Arena-Eingang hängen frei an Stangen und schwingen (Saum hebt und senkt sich), jede Fahne im
//     Publikum weht an ihrem Stock, durch die Blocktücher auf den Rängen läuft eine Welle, Bänder der Windharfe und der Wimpel
//     der Wetterstation flattern; drinnen schwingen Wandbanner und Standfahnen im Luftzug (ein Bild je zwei Takte, drei Bilder je Sekunde); im vollen Haus läuft hier und da eine Welle durchs Publikum (Art ola).
//     Leistung: weiterhin nur drawImage aus dem Blatt des Sprites, nichts wird im Takt gemessen; Bildfolgen außerhalb der
//     Leinwand werden übersprungen (die volle Arena trägt über hundert davon).
//   • Spieler an den Duelltischen (Art lay): alle paar Sekunden legt einer der beiden eine Karte (Arm über dem Tisch), dazu leise
//     der Kartenton (placement) — nur wenn der Tisch im Bild steht. Projektion der Holo-Tische (Art cyc): vier Bilder, Abtastzeile.
//   • Gründerbrunnen des Quad (Sprites fount_s0…, c5.fount): fünf Wasserstrahlen aus den Speiern der Trommel ins untere Becken,
//     Aufschlag und Ringe, Ringe um den Sockel; die Wasserflächen selbst glitzern wie jedes Wasser in den Dingen (PX_WATER).
//     Der Brunnen ist in aufrechte Scheiben geschnitten (jede mit eigenem Fußpunkt): die Animation wird je Scheibe beschnitten.
// Stil (CLAUDE.md): ein Kartenpixel = eine Zelle, ganze Pixel, kein Alpha (Auflösen als 4×4-Bayer-Raster), ruhiger Takt
// (8 Bilder/s, Wasser 12), feste Farbreihen je Tageszeit (Tag, Dämmerung, Nacht/dunkler Raum): Rauch und Dampf aus
// data/palette.json, das Kielwasser in den Wasser- und Schaumtönen der Kartenpalette. Die Uhrzeiger nehmen ihre Farbe aus
// dem gerade gezeigten Chipset (ein Pixel des Sprites), passen also zu jeder Tageszeit.
// Alles ist eine reine Funktion der Zeit (keine Partikel-Zustände): nichts flackert beim Neuzeichnen, nichts läuft weiter,
// wenn die Karte nicht gezeichnet wird, und gezeichnet wird nur, was im Bildausschnitt liegt.
// Ton: Fahnen und Brunnen bewusst stumm (Dauer-Kulisse wie Rauch und Kielwasser; Wind und Regen klingen schon über weather.js).
// Ton: bewusst stumm. Rauch, Dampf, Kielwasser, Flammenflackern und Wasserglitzern sind Dauer-Kulisse ohne Aufbruch/Aufprall (ein Dauerton je Quelle würde
// Musik und Wetter überlagern). Die Uhr tickt nicht hörbar: der einzige passende Klang in public/sounds (doom_tick) ist ein
// 0,6 s langer, tonaler Schlag — im Sekundentakt neben jeder Wanduhr würde er stören.
// Anker: [dx, up] relativ zum Fußpunkt des Objekts (o[1], o[2]) — der ist in allen Tageszeit-Blättern derselbe, auch wenn der
// Schatten das Sprite verbreitert. Gemessen am Nachmittagsblatt.
(function () {
  'use strict';
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const STEP = 125;                                   // ruhiger Takt (Blasen, Ringe): 8 Bilder/s; Rauch, Dampf und Wasser laufen mit 12 (83 ms)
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
    funnelTop: { ramp: 'dark', n: 15, P: 9200, rise: 78, r0: 3, r1: 9, lean: 10, wob: 5, sx: 8, sy: 6, over: 1 },   // Draufsicht: zieht nach achtern (oben)
    pipe: { ramp: 'smoke', n: 4, P: 3800, rise: 13, r0: 0, r1: 2, lean: 0, wob: 1.5 },
    camp: { ramp: 'smoke', n: 8, P: 6000, rise: 38, r0: 1, r1: 4, lean: 14, wob: 2, sx: 2, ember: 5, er: 17, es: 7 },
    torch: { ramp: 'smoke', n: 2, P: 3000, rise: 11, r0: 0, r1: 1, lean: 5, wob: 1, ember: 2, er: 8, es: 2 },
    bowl: { ramp: 'smoke', n: 3, P: 3400, rise: 16, r0: 0, r1: 2, lean: 0, wob: 1.5, ember: 3, er: 12, es: 5 },
    hearth: { n: 0, ember: 4, er: 9, es: 9 },
    steam: { ramp: 'steam', n: 9, P: 5600, rise: 20, r0: 0, r1: 4, lean: 7, wob: 1.5 },
    bath: { ramp: 'steam', n: 6, P: 5200, rise: 13, r0: 0, r1: 3, lean: 0, wob: 1.2 },
    vent: { ramp: 'steam', n: 9, P: 5200, rise: 46, r0: 1, r1: 6, lean: 20, wob: 3, sx: 3, over: 1 },     // Dampfspalte: kräftige Fahne, klar größer als Schornsteinrauch
    // Kratersee eines Vulkans: breite, träge quellende Dampfsäulen (die größten Wolken der Karte), eine Hauptsäule in der Mitte
    crater: { ramp: 'steam', n: 9, P: 12000, rise: 76, r0: 3, r1: 12, lean: 34, wob: 4, sx: 26, sy: 12, over: 1 },
    craterMain: { ramp: 'steam', n: 20, P: 15000, rise: 130, r0: 5, r1: 17, lean: 48, wob: 5, sx: 32, sy: 16, over: 1 },
    fume: { ramp: 'dark', n: 4, P: 5600, rise: 22, r0: 0, r1: 3, lean: 10, wob: 2, sx: 8 },
    flask: { ramp: 'steam', n: 2, P: 2600, rise: 6, r0: 0, r1: 1, lean: 0, wob: 1 },
    pool: { ramp: 'steam', n: 4, P: 5600, rise: 13, r0: 1, r1: 4, lean: 0, wob: 2, sx: 30, sy: 14, over: 1 },
    spray: { ramp: 'steam', n: 6, P: 3000, rise: 12, r0: 0, r1: 4, lean: 0, wob: 2, sx: 14, sy: 5, over: 1 }      // Gischt am Fuß eines Wasserfalls
  };

  // ───────── Quellen je Sprite: Name → [[Art, dx, up, sx?, sy?], …] ─────────
  const EMIT = {
    ferry: [['funnel', 54, 131]],
    bonfire: [['camp', 0, 18]], torch: [['torch', 0, 23]], i_torch_in: [['torch', -1, 27]], i_brazier: [['bowl', 0, 32]],
    spring: [['steam', 0, 9, 20, 8]], spring_s: [['bath', 0, 7, 12, 5]], vent: [['vent', 0, 9]], lava_rock2: [['fume', -1, 15]],
    i_flasks: [['flask', 2, 30]],
    i_stove: [['pipe', 0, 44]], i_stove_e: [['pipe', -4, 43]], i_stove_n: [['pipe', 0, 38]], i_stove_ne: [['pipe', -2, 42]],
    i_stove_nw: [['pipe', 2, 42]], i_stove_se: [['pipe', -3, 48]], i_stove_sw: [['pipe', 2, 48]], i_stove_w: [['pipe', 2, 43]],
    i_fire: [['hearth', 0, 16]], i_fire_se: [['hearth', 1, 25, 5]], i_fire_sw: [['hearth', -2, 25, 5]],
    i_tub: [['bath', -1, 18, 22, 4]], i_tub_n: [['bath', -1, 18, 20, 4]], i_tub_e: [['bath', 0, 27, 5, 20]], i_tub_w: [['bath', -1, 28, 5, 22]],
    i_tub_ne: [['bath', 0, 27, 14, 12]], i_tub_nw: [['bath', 0, 27, 14, 12]], i_tub_se: [['bath', 0, 27, 14, 12]], i_tub_sw: [['bath', -1, 27, 14, 12]],
    // Öfen und Räucherschrank der Inselerweiterung (Rohrmündung oben, gemessen am Nachmittagsblatt)
    i_stovex_red: [['pipe', -1, 30]], i_stovex_slate: [['pipe', -1, 30]], i_stovex_white: [['pipe', -1, 30]], i_xpotbelly: [['pipe', 0, 30]], i_xsmoker: [['pipe', 0, 11, 14]],
    // Möbel in Figurengröße (w6_home): Ofenrohr und Wannendampf, gemessen am Nachmittagsblatt
    i_ystove2: [['pipe', 6, 55]], i_ypotbelly: [['pipe', -1, 57]], i_ytub: [['bath', 0, 22, 32, 4]], i_ytub2: [['bath', 0, 22, 32, 4]], i_ytub2_n: [['bath', 0, 22, 32, 4]]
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
    // der Uhrturm im Figurenmaßstab (tools/mapgen/w4_buildings.py: k5_clock_tower; vermessen am gebauten Sprite, Zeiger 2 px breit)
    k5_clock_tower: [{px:-1,py:-164,t:2,k:1.0,s:0,lm:12,lh:8,ls:13,y0:-178,rows:[[-3,2],[-6,5],[-8,7],[-9,8],[-10,9],[-11,10],[-12,11],[-13,12],[-13,12],[-14,13],[-14,13],[-14,13],[-14,13],[-14,13],[-14,13],[-14,13],[-14,13],[-14,13],[-14,13],[-14,13],[-13,12],[-13,12],[-12,11],[-11,10],[-10,9],[-9,8],[-8,7],[-6,5],[-3,2]],fix:[6,-174,5,-175,4,-173,3,-174,5,-173,4,-174,4,-172,3,-173,5,-172,6,-173,3,-171,2,-172,4,-171,3,-172,3,-170,2,-171,4,-170,5,-171,2,-169,1,-170,3,-169,2,-170,-7,-168,-8,-169,1,-168,0,-169,2,-168,1,-169,-7,-167,-8,-168,-6,-167,-5,-168,-5,-167,-6,-168,1,-167,0,-168,2,-167,3,-168,-6,-166,-7,-165,-5,-166,-4,-167,-4,-166,-3,-167,0,-166,-1,-167,1,-166,0,-167,-4,-165,-3,-166,-3,-165,-2,-166,-2,-165,-3,-166,0,-165,-1,-166,1,-165,2,-166,-3,-164,-4,-163,-2,-164,-1,-165,-1,-164,-2,-163,0,-164,-1,-165,-1,-163,-2,-162],hc:[-1,-164],sc:[-1,-180]}],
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
    const col = RAMP[ramp][tone], R = r + 2 + Math.ceil(r * 0.3), d = 2 * R + 1; c = document.createElement('canvas'); c.width = c.height = d;
    const x2 = c.getContext('2d'), lim = r * r + r * 0.8, thr = [0, 4, 7, 10, 13, 15][lvl], lx = Math.round(LOBE[v][0] * r * 1.1), ly = Math.round(LOBE[v][1] * r * 1.1), lr = r * 0.62, llim = lr * lr + lr * 0.8;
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
    const K = KIND[e[0]], f = Math.floor(t / 83), tt = f * 83, sx = e[3] != null ? e[3] : (K.sx || 0), sy = e[4] != null ? e[4] : (K.sy || 0);
    if (K.n) {
      const w = windy ? wind(tt) * K.lean : 0, jit = (seed % 977) / 977, list = [];
      for (let i = 0; i < K.n; i++) {
        const ph = tt / K.P + i / K.n + jit, c = Math.floor(ph), a = ph - c, h = hash(seed + i * 7919 + c * 104729);
        const h1 = (h & 255) / 255, h2 = ((h >>> 8) & 255) / 255, h3 = ((h >>> 16) & 255) / 255, h4 = (h >>> 24) / 255;
        const rise = K.rise * (0.85 + 0.3 * h1) * a * (1.2 - 0.2 * a);
        const px = Math.round((h3 - 0.5) * sx + w * a * a + Math.sin(a * 7 + h2 * 6.283) * K.wob * (0.3 + a));
        const py = Math.round((h4 - 0.5) * sy - rise);
        // wächst aus dem Nichts (erstes Zehntel), quillt stetig weiter und löst sich über fünf Rasterstufen auf — nie ein Sprung
        const r = Math.round((K.r0 + (K.r1 - K.r0) * Math.sqrt(a) * (0.8 + 0.3 * h2)) * Math.min(1, a / 0.1));
        list.push([a, px, py, r, a < 0.4 ? 0 : a < 0.52 ? 1 : a < 0.64 ? 2 : a < 0.76 ? 3 : a < 0.88 ? 4 : 5, h % 3]);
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

  // ───────── Uhr ─────────
  function line(x0, y0, x1, y1, put) {                 // Bresenham, ganze Pixel
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
    for (;;) { put(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  // ───────── Barbierstab: die Streifen laufen um ─────────
  // Sprite → [x, y, b, h, Periode] des gestreiften Glases im Sprite (tools/mapgen/w5_salon.py, POLE_BAND; die Streifen wiederholen sich
  // alle `Periode` Zeilen). Das Band wird aus dem Blatt der laufenden Tageszeit um ganze Pixel versetzt neu gelegt (zwei Kopien, keine
  // neue Farbe). Bewusst stumm: eine leise Dauerbewegung der Kulisse wie Uhrzeiger und Rauch, kein Ereignis.
  const POLE = { p5_barberpole: [3, 10, 6, 12, 6] };
  function drawPole(g, P, m, img, bx, by, time) {
    const k = Math.floor(time / 160) % P[4]; if (!k) return;
    const sx = m[0] + P[0], sy = m[1] + P[1], dx = bx - m[8] + P[0], dy = by - m[3] + P[1];
    g.drawImage(img, sx, sy + k, P[2], P[3] - k, dx, dy, P[2], P[3] - k);
    g.drawImage(img, sx, sy + P[4] - k, P[2], k, dx, dy + P[3] - k, P[2], k);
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

  // ───────── Kielwasser und Bugwelle der Fähre ─────────
  // Das Schiffs-Sprite (ship_base_0…2) zeigt nur noch Rumpf und Rumpfschatten; ALLER Schaum entsteht hier, jedes Bild neu:
  //   1) der Schaumteppich hinter dem Heck (aufgewühlt direkt an der Heckkante, dahinter Bahnen und Löcher, die nach achtern ziehen),
  //   2) der Schaumsaum an der Bordwand und das Schaumpolster am Bug,
  //   3) die beiden Kämme, die der Bug wirft: sie lösen sich an den Schultern und laufen schräg nach achtern aus.
  // Formen und Schwellen folgen dem früher gemalten Standbild (Generator ship_art.py: gleiche Breiten, gleiche Tonstufen mit
  // Schachbrett-Mischung), nur wandert das Rauschmuster jetzt mit dem Wasser nach achtern (ein Pixel je Bild, 12 Bilder/s);
  // das Mischraster hängt am Muster, nicht am Bildschirm, es flimmert also nicht. Gerechnet wird in eine eigene Ebene in
  // Schiffsgröße, nur die sichtbaren Zeilen und nur, wenn das Bild wechselt.
  // Farben: die fünf Wasser-/Schaumtöne der Karte je Palette (Tag, Dämmerung, Nacht) — dieselben, die das Standbild hatte.
  const FOAM = [['#f6fbf4', '#d8f2ea', '#a8e0dc', '#8cd6d0', '#58b4c4'], ['#ffdbd5', '#ead4cd', '#b8c4c2', '#9bbcb8', '#659eae'], ['#5975ab', '#4f71a5', '#3f6a9d', '#356596', '#23578f']];
  const SW = 528, SH = 736, SCX = 264, WSTEP = 83;
  // halbe Rumpfbreite (mit Umriss) je Zeile, lauflängencodiert; der Rumpf ist spiegelgleich um x = 264
  const HULL = (() => { const a = []; '0*59,30,46,55,62,68,73,78,82,85,89,91,94,97,99,101,103,105,107,108,110,111,113,114,115,116,117,118,119,120,121,122*2,123,124*2,125*2,126*2,127*3,128*5,129*398,128*13,127*9,126*6,125*6,124*5,123*4,122*4,121*4,120*4,119*3,118*3,117*3,116*2,115*3,114*2,113*3,112*2,111*2,110*2,109*2,108*2,107*2,106*2,105*2,104*2,103,102*2,101*2,100,99*2,98,97*2,96,95,94*2,93,92,91,90*2,89,88,87,86,85,84,83,82,81,80,79,78,77,76,75,74,73,72,70,69,68,67,65,64,62,61,59,58,56,54,52,51,49,46,44,42,40,37,34,31,27,23,18,10,0*76'.split(',').forEach((e) => { const q = e.split('*'); for (let i = 0; i < (+q[1] || 1); i++) a.push(+q[0]); }); return a; })();
  const lat = (ix, iy) => (hash((Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0) & 0xffff) / 65535;
  function vn(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = lat(ix, iy), b = lat(ix + 1, iy), c = lat(ix, iy + 1), d = lat(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm(x, y, o) { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); t += a; x = x * 2 + 17.3; y = y * 2 + 9.1; a *= 0.5; } return s / t; }
  const capHalf = (y) => { if (y < 452) return 128; const t = (y + 0.5 - 452) / 176; return 128 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.3))); };   // halbe Breite der Reling (Bug)
  function wakeLayer() {
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
    const cx = cv.getContext('2d'), im = cx.createImageData(SW, SH), px = new Uint32Array(im.data.buffer);
    // Abstand jedes Wasserpixels zum Rumpf (Chamfer 3/4, also Drittel-Pixel), einmal gerechnet
    const dist = new Uint8Array(SW * SH).fill(255);
    for (let y = 0; y < SH; y++) { const h = HULL[y]; for (let x = SCX - h; x < SCX + h; x++) dist[y * SW + x] = 0; }
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = y * SW + x; let d = dist[i]; if (x && dist[i - 1] + 3 < d) d = dist[i - 1] + 3; if (y) { if (dist[i - SW] + 3 < d) d = dist[i - SW] + 3; if (x && dist[i - SW - 1] + 4 < d) d = dist[i - SW - 1] + 4; if (x < SW - 1 && dist[i - SW + 1] + 4 < d) d = dist[i - SW + 1] + 4; } dist[i] = d; }
    for (let y = SH - 1; y >= 0; y--) for (let x = SW - 1; x >= 0; x--) { const i = y * SW + x; let d = dist[i]; if (x < SW - 1 && dist[i + 1] + 3 < d) d = dist[i + 1] + 3; if (y < SH - 1) { if (dist[i + SW] + 3 < d) d = dist[i + SW] + 3; if (x < SW - 1 && dist[i + SW + 1] + 4 < d) d = dist[i + SW + 1] + 4; if (x && dist[i + SW - 1] + 4 < d) d = dist[i + SW - 1] + 4; } dist[i] = d; }
    const word = (h) => (0xff000000 | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16)) >>> 0;
    const COL = FOAM.map(r => r.map(word));
    // Das Rauschen des Heckteppichs hängt nur an der mitwandernden Zeile (y + Bild): je Bild kommt genau eine neue Zeile dazu,
    // die übrigen bleiben gemerkt — sonst kostete der Teppich ein Vielfaches.
    const rowN = new Map();
    const sternRow = (yy) => { let r = rowN.get(yy); if (!r) { r = new Float32Array(SW); for (let x = 116; x < 412; x++) r[x] = 0.6 * fbm(x / 8, yy / 19 + 40, 3) + 0.4 * fbm(x / 3, yy / 6 + 9, 2); rowN.set(yy, r); } return r; };
    let key = '';
    return function (f, tone, y0, y1) {
      y0 = Math.max(0, y0); y1 = Math.min(SH, y1); if (y1 <= y0) return null;
      const k = f + '|' + tone + '|' + y0 + '|' + y1; if (k === key) return cv; key = k;
      if (rowN.size > 240) for (const q of rowN.keys()) if (q < f || q > f + 100) rowN.delete(q);
      const C = COL[tone], W = C[0], F1 = C[1], F0 = C[2], S3 = C[3], S2 = C[4];
      for (let y = y0; y < y1; y++) {
        const row = y * SW, yy = y + f; px.fill(0, row, row + SW);
        // 1) Schaumteppich hinter dem Heck (reicht um die Heckrundung herum bis Zeile 100)
        if (y < 100) {
          const wv = 58 + (100 - y) * 0.5, age = 60 - y, xa = Math.max(116, Math.ceil(SCX - wv * 1.35)), xb = Math.min(412, Math.floor(SCX + wv * 1.35)), rn = sternRow(yy);
          for (let x = xa; x < xb; x++) {
            if (!dist[row + x]) continue;
            const dx = Math.abs(x + 0.5 - SCX) / wv, n = rn[x];
            let v = n + 0.12 * Math.cos(dx * 7.854) + Math.max(0, 1 - (100 - y) / 110) * 0.16 + 0.3 * (1 - Math.pow(dx, 2.2)) - 0.32;
            if (age < 16) v += (16 - age) * 0.012 * (0.5 + fbm(x / 5, (y + 3 * f) / 5, 1));      // an der Heckkante kocht es: dichter, schneller
            else v -= (age - 16) * (age - 16) * 0.00005;                                          // nach achtern dünnt der Teppich aus
            const par = (x + yy) & 1;
            px[row + x] = v > 0.5 ? W : v > 0.44 ? (par ? W : F1) : v > 0.37 ? (par ? F1 : F0) : v > 0.3 ? (par ? F0 : S3) : v > 0.2 ? (par ? S3 : S2) : v > 0.12 && !par ? S2 : 0;
          }
        }
        // 2) Schaumsaum an der Bordwand, Polster am Bug (wächst zum Steven hin)
        if (y >= 36 && y < 684) {
          const bw = Math.min(1, Math.max(0, (y - 470) / 150)), add = 13 * Math.pow(bw, 1.6), lim = y < 116 ? 30 : Math.ceil((7.4 + add + (y > 643 ? 3 : 0)) * 3);   // weiter außen kann kein Schaum liegen
          for (let x = SCX - 152; x < SCX + 152; x++) {
            const d3 = dist[row + x]; if (!d3 || d3 > lim) continue;
            const e = d3 / 3, n = fbm(x / 7, yy / 11, 3), par = (x + yy) & 1;
            let th = y < 116 ? 2 + 5 * n : 1.2 + 4.2 * (n - 0.25) + add; if (y > 643) th += 3;
            const c = e <= th * 0.4 ? W : e <= th * 0.72 ? (par || n > 0.55 ? F1 : W) : e <= th ? (par || n > 0.5 ? F0 : F1) : e <= th + 3 && !par ? (e <= th + 1.5 ? S3 : S2) : 0;
            if (c) px[row + x] = c;
          }
        }
        // 3) die beiden Bugwellen-Kämme: Lücken und Dicke wandern mit dem Wasser nach achtern, die Linie selbst steht
        if (y > 150 && y <= 566) {
          const kk = (566 - y) / 416, thick = 5 - 3.5 * kk, hwl = capHalf(y - 31);
          for (let sd = -1; sd <= 1; sd += 2) {
            const n = fbm(yy / 8, 20 + sd, 2); if (kk > 0.35 && n < 0.1 + 0.42 * kk) continue;
            const off = 2 + Math.max(0, 548 - y) * 0.3 + 7 * Math.min(1, kk * 3) * (fbm(y / 31, sd * 3 + 7, 2) - 0.5), m = Math.round(thick + 1.5 * n);
            for (let i = -3; i < m + 4; i++) {
              const x = Math.floor(SCX + sd * (hwl + off + i)); if (x < 0 || x >= SW || px[row + x] || !dist[row + x]) continue;
              const par = (x + yy) & 1;
              if (i >= 0 && i < m) px[row + x] = i >= m - 2 && kk < 0.7 ? (par || kk < 0.3 ? W : F1) : kk < 0.55 ? (par ? F1 : F0) : (par ? F0 : S3);
              else if (!par && kk < 0.8) px[row + x] = i < 0 ? S3 : S2;
            }
          }
        }
      }
      cx.putImageData(im, 0, 0, 0, y0, SW, y1 - y0);
      return cv;
    };
  }
  let wakeOf = null;
  // ox, oy: linke obere Ecke von ship_base_0 auf der Leinwand
  function drawWake(g, ox, oy, VW, VH, t, tone) {
    if (ox > VW || ox + SW < 0 || oy > VH || oy + SH < 0) return;
    if (!wakeOf) wakeOf = wakeLayer();
    const f = Math.floor(t / WSTEP), y0 = Math.max(0, -oy), y1 = Math.min(SH, VH - oy), cv = wakeOf(f, tone, y0, y1);
    if (cv) g.drawImage(cv, 0, y0, SW, y1 - y0, ox, oy + y0, SW, y1 - y0);
    // Blasen direkt an der Heckkante: Punkt, kleiner Ring, aufgerissener Ring, an festen Stellen je Umlauf
    if (oy + 60 < 0) return;
    const C = FOAM[tone], cx = ox + SCX, f2 = Math.floor(t / STEP);
    for (let i = 0; i < 18; i++) {
      const ph = f2 + i * 5, st = mod(ph, 12), h = hash(i * 977 + Math.floor(ph / 12) * 613), bx = cx + (h % 141) - 70, by = oy + 55 - ((h >>> 8) % 12);
      if (st >= 9) continue;
      g.fillStyle = C[st < 3 ? 4 : 3];
      if (st < 3) g.fillRect(bx, by, 1, 1);
      else if (st < 6) { g.fillRect(bx - 1, by, 1, 1); g.fillRect(bx + 1, by, 1, 1); g.fillRect(bx, by - 1, 1, 1); g.fillRect(bx, by + 1, 1, 1); }
      else { g.fillRect(bx - 2, by - 1, 1, 1); g.fillRect(bx + 2, by, 1, 1); g.fillRect(bx - 1, by + 2, 1, 1); g.fillRect(bx + 1, by - 2, 1, 1); }
    }
  }

  // ───────── Springbrunnen (Sprite fountain, 136 × 110, Fußpunkt unten Mitte) ─────────
  // Im Sprite steht nur noch das Becken mit ruhigem Wasser. Alles Bewegte kommt von hier: das Wasser läuft aus der oberen
  // Schale über und fällt in sieben Bögen ins Becken (die Bögen atmen: Reichweite und Scheitel steigen und fallen), es
  // spritzt, wo sie auftreffen, Ringe laufen zum Rand und verlieren sich, die Fläche glitzert, am Schaft rinnt es herab.
  // Koordinaten im Sprite; Farben: die Wasser-/Schaumtöne der Karte je Tageszeit (FOAM). Bewusst stumm wie alle Dauerläufer.
  const FMASK = '62-63,73-74;61-63,73-75;60-63,73-76;59-63,73-77;58-63,73-78;57-62,74-79;57-62,74-79;57-62,74-79;56-62,74-80;56-62,74-80;56-62,74-80;56-62,74-80;56-62,74-80;56-63,73-80;52-53,57-63,73-79,83-84;51-53,57-64,72-79,83-85;50-53,57-66,70-79,83-86;49-53,58-78,83-87;47-53,59-77,83-89;47-54,60-76,82-89;46-54,61-75,82-90;45-54,62-74,82-91;44-55,65-71,81-92;43-56,80-93;43-56,80-93;42-57,79-94;42-58,78-94;41-60,76-95;41-61,75-95;41-61,75-95;40-61,75-96;40-61,75-96;40-61,76-96;40-61,76-96;39-61,76-97;39-61,76-97;39-61,76-97;39-61,76-97;39-61,76-97;39-61,75-97;39-61,75-97;39-61,75-97;39-62,74-97;39-63,73-97;40-64,72-96;40-65,71-96;40-96;40-96;41-95;41-95;41-95;42-94;42-94;43-93;43-93;44-92;45-91;46-90;47-89;47-89;49-87;50-86;51-85;52-84;54-82;56-80;59-77;63-73;'.split(';').map(r => r ? r.split(',').map(q => q.split('-').map(Number)) : []);   // Wasserpixel je Zeile ab y = 26
  const fWater = (x, y) => { const r = FMASK[y - 26]; if (r) for (const q of r) if (x >= q[0] && x < q[1]) return true; return false; };
  function drawFountain(g, bx, by, t, tone, seed) {
    const C = FOAM[tone], f = Math.floor(t / WSTEP), f8 = Math.floor(t / STEP), ox = bx - 68, oy = by - 110;
    const dot = (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, 1, 1); };
    const tri = mod(f8 + seed, 40) / 40, pulse = tri < 0.5 ? tri * 2 : 2 - tri * 2, R = 17 + Math.round(pulse * 4);   // 5 s je Atemzug
    // Rinnsale am Schaft
    for (let k = 0; k < 3; k++) { const x = 63 + k * 5; for (let y = 50; y < 71 - (k !== 1); y++) { const q = mod(y - f - k * 2, 6); if (q < 3) dot(x, y, q === 2 ? C[0] : C[1]); } }
    // Ringe auf dem Becken
    for (let j = 0; j < 3; j++) {
      const a = mod(f8 + j * 8 + seed, 24) / 24, r = R + 3 + a * 9, c = a < 0.35 ? C[1] : a < 0.7 ? C[2] : C[3];
      for (let i = 0; i < 120; i++) {
        if ((a > 0.4 && (i + j) % 2) || (a > 0.7 && i % 4 !== j)) continue;
        const an = i * 0.05236, x = Math.round(68 + r * Math.cos(an)), y = Math.round(66.5 + 0.93 * r * Math.sin(an));
        if (y < 50 && x > 54 && x < 82) continue;
        if (fWater(x, y)) dot(x, y, c);
      }
    }
    // Glitzern
    for (let i = 0; i < 9; i++) {
      const ph = f8 + i * 3 + seed, st = mod(ph, 11); if (st > 3) continue;
      const h = hash(i * 131 + Math.floor(ph / 11) * 7919 + seed), x = 39 + (h % 58), y = 44 + ((h >>> 8) % 50);
      if (!fWater(x, y) || !fWater(x - 1, y) || !fWater(x + 1, y)) continue;
      dot(x, y, C[0]); if (st > 1) { dot(x - 1, y, C[1]); dot(x + 1, y, C[1]); dot(x, y - 1, C[1]); dot(x, y + 1, C[1]); }
    }
    // die Bögen aus der Schale und ihr Aufschlag
    for (let k = 0; k < 7; k++) {
      const an = (-12 + k * 34) * 0.017453, cs = Math.cos(an), sn = Math.sin(an), wide = sn > 0.5 ? 2 : 1;
      const x0 = 68 + 15 * cs, y0 = 39 + 12 * sn, x1 = 68 + R * cs, y1 = 66.5 + 0.93 * R * sn, arc = 2 + 3 * pulse, n = 48;
      let lx = -1, ly = -1, c = 0;
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = Math.round(x0 + (x1 - x0) * u * (1.5 - 0.5 * u)), y = Math.round(y0 + (y1 - y0) * u * u - arc * 4 * u * (1 - u) * (1 - u));
        if (x === lx && y === ly) continue; lx = x; ly = y; c++;
        const q = mod(c - f - k * 3, 6); if (q > 3) continue;
        g.fillStyle = q < 2 ? C[0] : C[1]; g.fillRect(ox + x, oy + y, wide, 1);
      }
      const X = Math.round(x1), Y = Math.round(y1), p = (f8 + k) & 1;
      g.fillStyle = C[0]; g.fillRect(ox + X - 1, oy + Y, 3, 2); g.fillRect(ox + X - (p ? 2 : 0), oy + Y - 1, 2, 1);
      g.fillStyle = C[1]; g.fillRect(ox + X - 3 + p, oy + Y + (p ? 1 : 0), 1, 1); g.fillRect(ox + X + 2 + p, oy + Y + (p ? 0 : 1), 1, 1); g.fillRect(ox + X - 1 + 2 * p, oy + Y + 2, 2, 1);
      const hp = mod(f8 + k * 2, 5); if (hp < 3) dot(X + (k & 1 ? 3 : -3) + (hp === 1 ? (k & 1 ? 1 : -1) : 0), Y - 1 - (hp === 1 ? 2 : hp ? 0 : 1), C[0]);   // ein Tropfen springt ab
    }
  }

  // ───────── Wasserfall (Säule aus bewegten Wasserkacheln; x, y, w, h in Leinwandpixeln) ─────────
  // Die Kacheln selbst wechseln nur gemächlich drei Bilder und haben schnurgerade Ränder. Darüber, 12 Bilder/s:
  // Strähnen, die in der Säule herabschießen; Ausbuchtungen, die an beiden Rändern herablaufen (die Kontur ist nie zweimal
  // dieselbe); Spritzer, die seitlich abspringen (unten mehr); am Fuß ein kochender Schaumwall mit hochgeworfenen Tropfen
  // und Ringen, die ins Becken hinauslaufen. Der Dunst darüber kommt als Quelle „spray“. Farben: FOAM je Tageszeit.
  function drawFall(g, X, Y, W, H, t, tone, seed) {
    const C = FOAM[tone], f = Math.floor(t / 83);
    // Strähnen
    for (let i = 0, n = Math.round(W / 3); i < n; i++) {
      const h = hash(seed + i * 911), len = 5 + (h % 9), sp = 2 + ((h >>> 4) % 2), x = X + 2 + ((h >>> 8) % (W - 4)), yy = mod((h >>> 16) + f * sp, H + len) - len;
      const a = Math.max(0, yy), b = Math.min(H, yy + len); if (b <= a) continue;
      g.fillStyle = C[1]; g.fillRect(x, Y + a, 1, b - a); g.fillStyle = C[0]; g.fillRect(x, Y + Math.max(a, b - 3), 1, b - Math.max(a, b - 3));
    }
    // lebende Ränder
    for (let sd = 0; sd < 2; sd++) for (let y = 0; y < H; y++) {
      const n = vn((y - 2 * f) / 6 + sd * 37.3 + seed, 0.5) + 0.35 * vn((y - 3 * f) / 2.5 + sd * 11.1, 7.5), b = n > 1.02 ? 4 : n > 0.9 ? 3 : n > 0.75 ? 2 : n > 0.6 ? 1 : 0; if (!b) continue;
      const x = sd ? X + W : X - b; g.fillStyle = C[3]; g.fillRect(x, Y + y, b, 1);
      if (b > 1) { g.fillStyle = C[0]; g.fillRect(sd ? X + W + b - 1 : X - b, Y + y, 1, 1); g.fillStyle = C[4]; g.fillRect(sd ? X + W : X - 1, Y + y, 1, 1); }
    }
    // Spritzer von den Seiten
    for (let i = 0; i < 22; i++) {
      const P = 9 + (i % 5), ph = f + i * 4, a = mod(ph, P) / P, h = hash(seed * 5 + i * 331 + Math.floor(ph / P) * 6007), sd = i & 1 ? 1 : -1;
      const y0 = H * (0.25 + 0.75 * Math.sqrt((h & 255) / 255)), reach = 4 + ((h >>> 8) % 10), up = 2 + ((h >>> 12) % 5);
      const x = Math.round((sd > 0 ? X + W : X - 1) + sd * reach * a), y = Math.round(Y + y0 - up * 4 * a * (1 - a) + 7 * a * a);
      if (y > Y + H + 4) continue;
      g.fillStyle = a < 0.6 ? C[0] : C[1]; g.fillRect(x, y, 1, 1); if (a < 0.3 && h & 1) g.fillRect(x - sd, y, 1, 1);
    }
    // Schaumwall am Fuß
    for (let x = -5; x < W + 5; x++) {
      const edge = Math.min(1, Math.min(x + 6, W + 5 - x) / 6), hg = Math.round((3 + 6 * vn(x / 3.5 + seed, f / 4)) * edge), lo = 2 + Math.round(2 * vn(x / 5 + 9, f / 6 + 3) * edge);
      if (hg < 1) continue;
      g.fillStyle = C[0]; g.fillRect(X + x, Y + H - hg, 1, hg + lo);
      g.fillStyle = C[1]; g.fillRect(X + x, Y + H - hg, 1, 1); if ((x + f) & 1) g.fillRect(X + x, Y + H + lo - 1, 1, 1);
      g.fillStyle = C[2]; if (!((x + (f >> 1)) & 1)) g.fillRect(X + x, Y + H + lo, 1, 1);
    }
    // hochgeworfene Tropfen
    for (let i = 0; i < 16; i++) {
      const P = 8 + (i % 4), ph = f + i * 3, a = mod(ph, P) / P, h = hash(seed * 7 + i * 173 + Math.floor(ph / P) * 4733);
      const x0 = -4 + (h % (W + 8)), vx = ((h >>> 8) % 13) - 6, up = 5 + ((h >>> 12) % 9);
      g.fillStyle = a < 0.7 ? C[0] : C[1]; g.fillRect(Math.round(X + x0 + vx * a), Math.round(Y + H - 2 - up * 4 * a * (1 - a)), 1, 1);
    }
    // Ringe ins Becken
    for (let j = 0; j < 3; j++) {
      const a = mod(f + j * 12, 36) / 36, rx = W / 2 + 5 + a * 16, ry = 5 + a * 10, c = a < 0.4 ? C[1] : a < 0.7 ? C[2] : C[3], n = Math.round(rx * 3);
      g.fillStyle = c;
      for (let i = 1; i < n; i++) { if ((a > 0.35 && i % 2) || (a > 0.7 && i % 4)) continue; const an = i / n * Math.PI; g.fillRect(Math.round(X + W / 2 + rx * Math.cos(an)), Math.round(Y + H + 3 + ry * Math.sin(an)), 1, 1); }
    }
  }

  // ───────── Flammen und Wasser in den Dingen ─────────
  // Die Sprites tragen ihr Feuer und ihr Wasser als gemalte Pixel; welche das sind, steht in ihren Farben: Flammen in den
  // Leuchtreihen lava/yellow (bleiben zu jeder Tageszeit gleich, phases.py), Wasser in sea/deep (glass nur in Becken).
  // Die Reihen liefert world.json (fxCols, Tagblatt). Masken werden einmal am Tagblatt gemessen (relativ zum Fußpunkt,
  // der in allen Blättern derselbe ist); die Farben fürs Wasser kommen aus dem gerade gezeigten Blatt (Dämmerung, Nacht,
  // dunkler Raum), die Flammenfarben sind überall die des Tagblatts.
  //   • offenes Feuer (Kamin, Lagerfeuer, Fackel, Kerzen, Esse): die Glut „steigt“ — ein Rauschfeld wandert nach oben und hebt
  //     oder senkt jeden Flammenpixel um eine Stufe seiner Reihe; die Spitzen züngeln ein bis zwei Pixel höher oder ducken sich.
  //   • Feuer hinter Ofentür oder Sichtfenster: dasselbe Flackern, ohne Züngeln (die Flamme bleibt hinter dem Rahmen).
  //   • Gasflamme hinter Glas (Laterne, Gaslaterne): ruhig, zuckt nur selten um eine Stufe.
  //   • Wasser in Trog, Wanne, Brunnen, Becken, Aquarium …: schräge Lichtbänder ziehen langsam über die Fläche, einzelne Pixel
  //     glitzern auf; der Rand (jeder Pixel mit einem Nachbarn außerhalb des Wassers) bleibt, wie er gemalt ist.
  // 12 Bilder/s fürs Feuer, 8 fürs Wasser; reine Funktion der Zeit; ganze Pixel, nur Farben aus dem Sprite und seiner Reihe.
  const PX_OPEN = /^(bonfire|torch|i_torch|i_brazier|i_fire|i_candles|i_xcandelabra|i_xforge)/;
  const PX_BOX = /^(i_stove|i_ystove|i_xkachel|i_ykachel|i_xpotbelly|i_ypotbelly|i_xsmoker)/;
  const PX_GLOW = /^(i_xlantern|st_gaslamp)/;
  const PX_WATER = /^(fount_s|c5_birdbath|c5_lilybasin|c5_fishfount|i_c5_prismfount|trough|pump|well$|i_tub|i_xtub|i_ytub|i_sink|i_ysink|i_ywashstand|i_xwashstand|i_xaquarium|i_xfont|i_xwaterbarrel|spring)/;
  const pxKind = (n) => PX_OPEN.test(n) ? 'open' : PX_BOX.test(n) ? 'box' : PX_GLOW.test(n) ? 'glow' : PX_WATER.test(n) ? 'water' : null;
  // Glut einer offenen Feuerstelle ohne eigene Quelle: Funken über der Flamme (Mitte und Breite der Maske)
  const PX_EMBER = /^(i_firex|i_xforge)/;
  const rgbKey = (r, g, b) => (r << 16) | (g << 8) | b;
  const css = (k) => 'rgb(' + (k >> 16) + ',' + ((k >> 8) & 255) + ',' + (k & 255) + ')';
  function rectPixels(img, x, y, w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, x, y, w, h, 0, 0, w, h);
    return cx.getImageData(0, 0, w, h).data;
  }
  // Maske am Tagblatt: [{ dx, up, r (Reihe), k (Stufe 0…3), in (Innenpixel), a1/a2 (darüber darf gezüngelt werden) }]
  function pxMask(D, day, i, kind) {
    const m = D.ometa[i], C = D.fxCols, map = new Map();
    const rows = kind === 'water' ? (/^(spring|i_c5_prism)/.test(D.names[i]) ? ['glass'] : ['sea', 'deep']) : ['lava', 'yellow'];
    rows.forEach((r, ri) => C[r].forEach((c, k) => map.set(rgbKey(c[0], c[1], c[2]), [ri, k])));
    const px = rectPixels(day, m[0], m[1], m[2], m[3]), w = m[2], h = m[3];
    const at = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return null; const o = (y * w + x) * 4; return px[o + 3] ? map.get(rgbKey(px[o], px[o + 1], px[o + 2])) || null : null; };
    const dark = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return true; const o = (y * w + x) * 4; return !px[o + 3] || px[o] + px[o + 1] + px[o + 2] < 200; };
    const list = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = at(x, y); if (!q) continue;
      const p = { dx: x - m[8], up: m[3] - y, r: q[0], k: q[1], sx: x, sy: y };
      p.in = !!(at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1));
      p.top = !at(x, y - 1); p.a1 = p.top && dark(x, y - 1) && !at(x, y - 1); p.a2 = p.a1 && dark(x, y - 2);
      list.push(p);
    }
    if (!list.length) return null;
    // Spitzen nur über Säulen mit mindestens zwei Flammenpixeln (keine Einzelpixel am Rand)
    for (const p of list) if (p.top) p.col = list.filter(q => q.sx === p.sx).length;
    // Funken nur über dem größten zusammenhängenden Feuer (nicht über den Kerzen auf dem Kaminsims)
    const id = new Map(list.map((p, j) => [p.sx + ',' + p.sy, j])), comp = new Int32Array(list.length).fill(-1), size = [];
    list.forEach((p, j) => { if (comp[j] >= 0) return; const c = size.length, st = [j]; comp[j] = c; let n = 0;
      while (st.length) { const q = list[st.pop()]; n++; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = id.get((q.sx + ax) + ',' + (q.sy + ay)); if (k != null && comp[k] < 0) { comp[k] = c; st.push(k); } } }
      size.push(n); });
    const big = size.indexOf(Math.max(...size));
    let x0 = 1e9, x1 = -1e9, u1 = -1e9; list.forEach((p, j) => { if (comp[j] !== big) return; x0 = Math.min(x0, p.dx); x1 = Math.max(x1, p.dx); u1 = Math.max(u1, p.up); });
    return { list, rows, x0, x1, u1, area: list.filter(p => p.in).length };
  }
  // Farben der Wasserstufen im gezeigten Blatt: je Reihe und Stufe die Farbe eines Maskenpixels dieser Stufe
  function pxTones(mask, img, m) {
    const px = rectPixels(img, m[0], m[1], m[2], m[3]), T = mask.rows.map(() => [null, null, null, null]);
    for (const p of mask.list) {
      if (T[p.r][p.k] != null) continue;
      const x = m[8] + p.dx, y = m[3] - p.up; if (x < 0 || y < 0 || x >= m[2] || y >= m[3]) continue;
      const o = (y * m[2] + x) * 4; if (px[o + 3]) T[p.r][p.k] = css(rgbKey(px[o], px[o + 1], px[o + 2]));
    }
    return T;
  }
  function drawFire(g, M, C, bx, by, t, seed, kind, img, sx0, sy0) {
    const f = Math.floor(t / 83), rows = M.rows.map(r => C[r].map(c => css(rgbKey(c[0], c[1], c[2])))), s = (seed % 97) * 1.37;
    const put = (p, k) => { g.fillStyle = rows[p.r][Math.max(0, Math.min(3, k))]; g.fillRect(bx + p.dx, by - p.up, 1, 1); };
    if (kind === 'glow') {                                // Gasflamme: alle ~2 s zuckt sie kurz um eine Stufe
      const st = hash(Math.floor(f / 2) * 131 + seed) % 23; if (st > 1) return;
      for (const p of M.list) if (st === 0 || p.top) put(p, p.k - 1);
      return;
    }
    for (const p of M.list) {
      const n = vn(p.dx / 2.1 + s, (-p.up + f * 0.85) / 1.7) * 0.75 + 0.25 * vn(p.dx / 1.1 + 40 + s, f / 3);
      const d = n > 0.64 ? 1 : n < 0.36 ? -1 : 0;
      if (d && p.k + d >= 0 && p.k + d <= 3) put(p, p.k + d);
      if (kind !== 'open' || !p.top || p.col < 2) continue;
      const z = vn(p.dx / 1.6 + s + 9, f / 2.3);
      if (z > 0.7 && p.a1) { put({ r: p.r, dx: p.dx, up: p.up + 1 }, p.k - 1); if (z > 0.82 && p.a2) put({ r: p.r, dx: p.dx, up: p.up + 2 }, p.k - 2); }
      else if (z < 0.22 && p.a1 && img) g.drawImage(img, sx0 + p.dx, sy0 - p.up - 1, 1, 1, bx + p.dx, by - p.up, 1, 1);   // die Spitze duckt sich
    }
  }
  function drawWater(g, M, T, bx, by, t, seed) {
    const f = Math.floor(t / STEP), fw = Math.floor(t / 250), s = seed & 15;
    const tone = (p, k) => { const row = T[p.r]; k = Math.max(0, Math.min(3, k)); while (k > 0 && !row[k]) k--; return row[k]; };
    for (const p of M.list) {
      if (!p.in) continue;
      const y = -p.up, b = mod(p.dx + 2 * y + (hash(y * 7 + seed) & 3) - fw, 11);
      const c = b === 0 ? tone(p, p.k + 1) : b === 6 && p.k > 1 ? tone(p, p.k - 1) : null;
      if (c && c !== tone(p, p.k)) { g.fillStyle = c; g.fillRect(bx + p.dx, by - p.up, 1, 1); }
    }
    const inner = M.list.filter(p => p.in); if (!inner.length) return;
    for (let i = 0, n = Math.max(1, Math.round(M.area / 70)); i < n; i++) {   // Glitzern: auf, Kreuz, aus
      const ph = f + i * 5 + s, st = mod(ph, 14); if (st > 2) continue;
      const p = inner[hash(i * 131 + Math.floor(ph / 14) * 7919 + seed) % inner.length], hi = tone(p, 3);
      g.fillStyle = hi; g.fillRect(bx + p.dx, by - p.up, 1, 1);
      if (st === 1 && M.area > 24) { g.fillStyle = tone(p, 2); g.fillRect(bx + p.dx - 1, by - p.up, 1, 1); g.fillRect(bx + p.dx + 1, by - p.up, 1, 1); }
    }
  }

  // ───────── Runde 5: Bildfolgen neben dem Sprite (Fahnen, Kartenlegen, Projektion) und der Gründerbrunnen ─────────
  // world.json › c5.alt: { Sprite: [[Art, Name der Bildfolge, dx (ab Anker = Fußpunkt-x), dy (ab oberster Zeile des Sprites), Bildbreite, Bildhöhe, …]] }
  // (der Anker liegt zu jeder Tageszeit gleich, die linke Kante nicht: Schatten und der Rand der Arena verbreitern das Sprite).
  // Die Bildfolge liegt auf dem Blatt ihres Sprites (sheets.py), also im selben Bild `img`; ihre Lage steht in der Tabelle der
  // gerade gezeigten Tageszeit. Liegt sie (ungenutztes Sprite) auf einem anderen Blatt, bleibt das Sprite still.
  const OLA_STEP = 110;                                 // ms je Bild einer Welle im Publikum
  const FLAG_STEP = [166, 83, 50];                      // ms je Bild: ruhig, Wind (Regen, Schnee, Hagel), Sturm
  const windLevel = () => { try { return typeof window.ppWind === 'function' ? window.ppWind() : 0; } catch (e) { return 0; } };
  const laid = new Map();                               // Tisch+Seite → { c: Umlauf, t: zuletzt gezeichnet } (Ton genau einmal je Karte)
  function drawAlt(g, alt, tab, ob, m, img, lx, ty, time, windy) {   // lx: Anker-x auf der Leinwand, ty: oberste Zeile
    const CW = g.canvas.width, CH = g.canvas.height, step = FLAG_STEP[windy ? windLevel() : 0];
    for (let k = 0; k < alt.length; k++) {
      const a = alt[k], am = tab[a.ai]; if (!am || am[11] !== m[11]) continue;
      if (a.kind === 'flag') {
        const X = lx + a.dx, Y = ty + a.dy; if (X >= CW || Y >= CH || X + a.fw <= 0 || Y + a.fh <= 0) continue;   // nicht im Bild
        const f = mod(Math.floor(time / (step * a.slow)) + ob[1] * 3 + ob[2] + k * 5, a.n);
        g.drawImage(img, am[0] + f * a.fw, am[1], a.fw, a.fh, X, Y, a.fw, a.fh);
      } else if (a.kind === 'ola') {
        // La Ola im Publikum (c5_flags.ola): alle a.step Takte läuft eine Welle aus a.n Bildern durch diesen Abschnitt der Ränge,
        // dazwischen steht das Standbild. Jeder Abschnitt hat seinen eigenen Umlauf, es wogt also immer nur hier und da.
        // Stumm: Dauer-Kulisse wie die Fahnen (der Jubel des vollen Hauses klingt schon über die Arena-Szene).
        const X = lx + a.dx, Y = ty + a.dy; if (X >= CW || Y >= CH || X + a.fw <= 0 || Y + a.fh <= 0) continue;
        const f = mod(Math.floor(time / OLA_STEP) + k * 23 + ob[1] * 7, a.step);
        if (f < a.n) g.drawImage(img, am[0] + f * a.fw, am[1], a.fw, a.fh, X, Y, a.fw, a.fh);
      } else if (a.kind === 'cyc') {
        const f = mod(Math.floor(time / a.step) + ob[1], a.n);
        if (f) g.drawImage(img, am[0] + f * a.fw, am[1], a.fw, a.fh, lx + a.dx, ty + a.dy, a.fw, a.fh);
      } else if (a.kind === 'lay') {
        const seed = ob[1] * 7 + ob[2] * 13, P = 9000 + (seed % 5) * 1300, tt = time + seed * 137 + a.side * (P >> 1), c = Math.floor(tt / P), ph = tt - c * P;
        const key = ob[1] + ',' + ob[2] + ',' + a.side, L = laid.get(key) || { c: -1, t: -1e9 }, live = time - L.t < 300;   // live: der Tisch wurde eben noch gezeichnet (nicht das einmalige Kartenbild hinter einem Gespräch)
        if (ph < 660) {
          g.drawImage(img, am[0], am[1], a.fw, a.fh, lx + a.dx, ty + a.dy, a.fw, a.fh);
          if (L.c !== c) {
            if (live && ph < 200 && lx + a.dx < g.canvas.width && lx + a.dx + a.fw > 0 && ty < g.canvas.height && ty + m[3] > 0 && typeof sfx === 'function') {
              try { sfx('placement', 0.1, { rate: 1.3 + (seed % 3) * 0.08 }); } catch (e) {}
            }
            L.c = c;
          }
        }
        L.t = time; laid.set(key, L);
      }
    }
  }
  // Gründerbrunnen: Koordinaten im ungeschnittenen Bild (c5_marks.FOUNT); xa, top: linke obere Ecke der Scheibe darin
  function drawFount(g, F, sl, w, lx, ty, t, tone) {
    const C = FOAM[tone], f = Math.floor(t / WSTEP), f8 = Math.floor(t / STEP), xa = sl[0], top = sl[1];
    const dot = (x, y, c) => { if (x >= xa && x < xa + w && y >= top) { g.fillStyle = c; g.fillRect(lx + x - xa, ty + y - top, 1, 1); } };
    const e1 = F.e1, e2 = F.e2, e4 = F.e4, big = e1[2] / 39;   // 39: das Becken der ersten Fassung; Ringe und Aufschlag wachsen mit dem Becken
    // Ringe um den Sockel im oberen Becken (vordere Hälfte)
    for (let j = 0; j < 2; j++) {
      const a = mod(f8 + j * 6, 12) / 12, rx = e4[2] + 2 + a * 5 * big, ry = e4[3] + 1 + a * 2 * big, cy = e4[1] + F.wall4 - 1;
      for (let i = 2; i < 46; i++) { if ((i + j + (a > 0.5 ? f8 : 0)) % 2) continue; const an = 0.2094 + (i - 2) * 0.0619; dot(Math.round(e4[0] + rx * Math.cos(an)), Math.round(cy + ry * Math.sin(an)), a < 0.5 ? C[0] : C[1]); }
    }
    // die Strahlen aus den Speiern und ihr Aufschlag
    const tri = mod(f8, 40) / 40, pulse = tri < 0.5 ? tri * 2 : 2 - tri * 2;
    for (let k = 0; k < F.spouts.length; k++) {
      const an = F.spouts[k], cs = Math.cos(an), sn = Math.sin(an);
      const x0 = e2[0] + e2[2] * cs, y0 = e2[1] + e2[3] * sn + (big > 1.2 ? 9 : 7), r = 0.74 + 0.08 * pulse, x1 = e1[0] + e1[2] * r * cs, y1 = e1[1] + e1[3] * r * sn + 2, n = Math.round(24 * big);
      let px = -1, py = -1, c = 0;
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = Math.round(x0 + (x1 - x0) * u * (1.4 - 0.4 * u)), y = Math.round(y0 + (y1 - y0) * u * u - (2 + 2 * pulse) * 4 * u * (1 - u) * (1 - u));
        if (x === px && y === py) continue; px = x; py = y; c++;
        const q = mod(c - f - k * 3, 6); if (q > 3) continue;
        dot(x, y, q < 2 ? C[0] : C[1]);
      }
      const X = Math.round(x1), Y = Math.round(y1), p = (f8 + k) & 1;
      dot(X - 1, Y, C[0]); dot(X, Y, C[0]); dot(X + 1, Y, C[0]); dot(X + (p ? -1 : 1), Y - 1, C[0]);
      const a = mod(f8 + k * 3, 8) / 8, rr = 2 + a * 4 * big;
      for (let i = 0; i < 24; i++) { if ((i + k) % 2 && a > 0.4) continue; const q = i * 0.2618; dot(Math.round(X + rr * Math.cos(q)), Math.round(Y + rr * 0.45 * Math.sin(q)), a < 0.5 ? C[1] : C[2]); }
    }
  }

  const HOOKS = [];
  // ───────── Anbindung an die Engine ─────────
  // create({ D, T, minutes }) → { enter(A), obj(g, o, m, img, cam, time, tone, windy), flat(…), over(…) }
  function create(o) {
    // day: (Sprite-Nummer) => das Nachmittagsblatt dieses Sprites oder null, solange es noch lädt (oder ein Bild für alle)
    const D = o.D, T = o.T || 16, DAY = o.day || null, dayOf = typeof DAY === 'function' ? DAY : () => DAY, minutes = o.minutes || (() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); });
    // Warmes Becken: die drei Kacheln spring0…2 sind drei Fassungen desselben Schimmers; die Karten legen nur die erste.
    // Als Bildfolge der Engine (wie der Wasserfall) eingetragen, steht die Wasserfläche unter dem Dampf nicht mehr still.
    { const q = D.decoIdx || {}, a = q.spring0; if (a != null && q.spring1 === a + 1 && q.spring2 === a + 2 && D.anim && !D.anim[a]) D.anim[a] = 3; }
    const fxOf = [];                                   // je Sprite-Index: { clock, own: [Quellen in Tiefenordnung] } oder null
    const overOf = [];                                 // je Sprite-Index: Quellen, die über allem liegen
    function look(i) {
      if (fxOf[i] !== undefined) return fxOf[i];
      const n = D.names[i], m = D.ometa[i], sm = D.smoke && D.smoke[n], e = sm ? (EMIT[n] || []).filter(q => q[0] !== 'chimney').concat([['chimney', sm[0], sm[1]]]) : (EMIT[n] || []), own = [], over = [];   // D.smoke: Kamine, vom Kartengenerator am Sprite vermessen (gilt vor der Tabelle oben: die Häuser wurden tiefer, ihre Kamine sind gewandert)
      for (const q of e) (KIND[q[0]].over || (m && m[6]) ? over : own).push(q);
      overOf[i] = over.length ? over : null;
      const pk = DAY && D.fxCols ? pxKind(n) : null;
      let hook = null; for (const h of HOOKS) { hook = h(D, n); if (hook) break; }   // eigene Zeichner je Sprite (z. B. arena-board.js)
      const c5 = D.c5 || {}, ar = c5.alt && c5.alt[n], fs = c5.fount && c5.fount.slices && c5.fount.slices[n] || null;
      const alt = ar ? ar.map(q => ({ kind: q[0], ai: D.names.indexOf(q[1]), dx: q[2], dy: q[3], fw: q[4], fh: q[5], n: q[6], side: q[6], step: q[7] || 250, slow: q[0] === 'flag' && q[7] || 1 })).filter(q => q.ai >= 0) : null;
      if (alt && alt.length || fs) return (fxOf[i] = { hook, clock: CLOCK[n] || null, pole: POLE[n] || null, own, fount: false, pk, i, ember: false, alt: alt && alt.length ? alt : null, fs });
      return (fxOf[i] = CLOCK[n] || POLE[n] || own.length || n === 'fountain' || pk || hook ? { hook, clock: CLOCK[n] || null, pole: POLE[n] || null, own, fount: n === 'fountain', pk, i, ember: pk === 'open' && !EMIT[n] && PX_EMBER.test(n) } : null);
    }
    // die Tabelle der Tageszeit, aus der die Zeile m des Sprites i stammt (dort liegt auch seine Bildfolge)
    const tabs = new WeakMap();
    function tableOf(m, i) {
      let t = tabs.get(m); if (t) return t;
      t = D.ometa; if (D.ometaP) for (const P of D.ometaP) if (P && P[i] === m) { t = P; break; }
      tabs.set(m, t); return t;
    }
    let cur = null;                                    // die Karte, auf der wir stehen: { over: [[x, y, Quelle, seed]], wake }
    function enter(A) {
      cur = { id: A.id, over: [], wake: null, falls: [] };
      for (const ob of A.objs) {
        look(ob[0]); const ov = overOf[ob[0]];
        if (ov) for (const q of ov) if (!((COLD[A.id] || A.cold) && (q[0] === 'chimney' || q[0] === 'stack'))) cur.over.push([ob[1] + q[1], ob[2] - q[2], q, ob[1] * 31 + ob[2] * 17 + 3]);
        const n = D.names[ob[0]];
        if (n === 'ship_base_0' || n === 'ship_base_0_roof') {
          const m = D.ometa[ob[0]], ox = ob[1] - m[8], oy = ob[2] - m[3];
          cur.wake = { idx: ob[0], ox, oy };
          cur.over.push([ox + 264, oy + 221, ['funnelTop'], 4711]);          // Schlot des Deckshauses, von oben gesehen
        }
      }
      // dampfendes Becken (Bodenkacheln spring0…2) in Bädern
      const S0 = D.decoIdx && D.decoIdx.spring0;
      // Kratersee: ein vom Land umschlossenes Wasser in einer Aschelandschaft (mehr als 40 % Asche) dampft im großen Maßstab —
      // Quellen auf jeder ~20. Kachel im Inneren des Sees, dazu eine Hauptsäule über seiner Mitte.
      if (!A.inside && A.terr && D.terrains) {
        const ASH = D.terrains.indexOf('ash'), SEA = D.terrains.indexOf('sea'); let ash = 0, n = 0, sx = 0, sy = 0, open = false; const lake = [];
        const wat = (x, y) => x >= 0 && y >= 0 && x < A.w && y < A.h && A.terr[y * A.w + x] <= SEA;
        for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const v = A.terr[y * A.w + x]; if (v === ASH) ash++; if (v <= SEA) { if (!x || !y || x === A.w - 1 || y === A.h - 1) open = true; n++; sx += x; sy += y; if (wat(x - 2, y) && wat(x + 2, y) && wat(x, y - 2) && wat(x, y + 2)) lake.push([x, y]); } }
        if (ASH >= 0 && !open && n > 40 && ash > A.w * A.h * 0.4) {
          for (const q of lake) if (hash(q[0] * 73 + q[1] * 151) % 20 === 0) cur.over.push([q[0] * T + 8, q[1] * T + 8, ['crater'], q[0] * 31 + q[1] * 57]);
          cur.over.push([Math.round(sx / n * T) + 8, Math.round(sy / n * T) + 8, ['craterMain'], 9001]);
        }
      }
      // Gischt am Fuß jedes Wasserfalls: unterste Kachel einer bewegten Wasserkachel-Säule im Freien
      if (!A.inside && D.anim) for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
        const k = A.deco[y * A.w + x]; if (!k || k === S0 || k === (D.decoIdx || {}).lava0 || !D.anim[k] || (y + 1 < A.h && A.deco[(y + 1) * A.w + x] === k)) continue;
        cur.over.push([x * T + 8, y * T + 15, ['spray'], x * 57 + y * 113]);
        let y0 = y; while (y0 > 0 && A.deco[(y0 - 1) * A.w + x] === k) y0--;
        const L = cur.falls[cur.falls.length - 1];
        if (L && L.y === y0 * T && L.b === (y + 1) * T && L.x + L.w === x * T) L.w += T; else cur.falls.push({ x: x * T, y: y0 * T, w: T, b: (y + 1) * T });
      }
      if (S0 != null && A.inside && /spa|bath|sauna|spring|onsen/i.test((A.name || '') + ' ' + A.id)) {
        for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const k = A.deco[y * A.w + x]; if (k >= S0 && k <= S0 + 2 && ((x + y * 3) % 4 === 0)) cur.over.push([x * T + 8, y * T + 10, ['pool'], x * 131 + y * 71]); }
      }
    }
    // Flammen und Wasser eines Dings (Maske einmal je Sprite, Wasserfarben einmal je Blatt)
    const masks = [], tonesOf = new WeakMap();
    function drawPx(g, fx, m, img, bx, by, time, seed, tone, windy) {
      let M = masks[fx.i];
      if (M === undefined) { const day = dayOf(fx.i); if (!day) return;   // das Tagblatt lädt noch: so lange steht das Ding still
        try { M = pxMask(D, day, fx.i, fx.pk); } catch (e) { M = null; } masks[fx.i] = M; }
      if (!M) return;
      if (fx.pk === 'water') {
        let per = tonesOf.get(img); if (!per) tonesOf.set(img, (per = new Map()));
        let Tn = per.get(fx.i); if (Tn === undefined) { try { Tn = pxTones(M, img, m); } catch (e) { Tn = null; } per.set(fx.i, Tn); }
        if (Tn) drawWater(g, M, Tn, bx, by, time, seed);
        return;
      }
      drawFire(g, M, D.fxCols, bx, by, time, seed, fx.pk, img, m[0] + m[8], m[1] + m[3]);
      if (fx.ember) emit(g, bx + Math.round((M.x0 + M.x1) / 2), by - M.u1, ['hearth', 0, 0, Math.max(3, M.x1 - M.x0 - 2)], seed, time, tone, windy);
    }
    return {
      enter,
      has: (i) => !!look(i),
      // direkt nach dem Sprite (Tiefenordnung des Objekts): Uhrzeiger und bodennahe Quellen
      obj(g, ob, m, img, cam, time, tone, windy) {
        const fx = look(ob[0]); if (!fx) return;
        const bx = ob[1] - cam.x, by = ob[2] - cam.y;
        if (fx.hook) fx.hook(g, ob, m, bx - m[8], by - m[3], time, tone);   // linke obere Ecke des Sprites auf der Leinwand
        if (fx.fount) drawFountain(g, bx, by, time, tone, (ob[1] * 7 + ob[2]) % 40);
        if (fx.alt) drawAlt(g, fx.alt, tableOf(m, ob[0]), ob, m, img, bx, by - m[3], time, windy);
        if (fx.clock) drawClock(g, fx.clock, img, m[0] + m[8], m[1] + m[3], bx, by, minutes(), time);
        if (fx.pole) drawPole(g, fx.pole, m, img, bx, by, time);
        if (fx.pk && (m[11] == null || typeof m[11] === 'number')) drawPx(g, fx, m, img, bx, by, time, ob[1] * 31 + ob[2] * 17 + 3, tone, windy);
        if (fx.fs) drawFount(g, D.c5.fount, fx.fs, m[2], bx - m[8], by - m[3], time, tone);   // nach dem Wasserglitzern der Scheibe
        for (const q of fx.own) emit(g, bx + q[1], by - q[2], q, ob[1] * 31 + ob[2] * 17 + 3, time, tone, windy);
      },
      // nach den flachen Dingen, vor den Figuren: Kielwasser
      flat(g, VW, VH, cam, time, tone) {
        if (!cur) return;
        if (cur.wake) drawWake(g, cur.wake.ox - cam.x, cur.wake.oy - cam.y, VW, VH, time, tone);
        for (const F of cur.falls) { const x = F.x - cam.x, y = F.y - cam.y; if (x < VW + 24 && x + F.w > -24 && y < VH && F.b - cam.y > -24) drawFall(g, x, y, F.w, F.b - F.y, time, tone, F.x + F.y); }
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
  // hook(fn): fn(D, Spritename) → Zeichner (g, ob, m, links, oben, time, tone) oder null; er läuft direkt nach dem Sprite, also in
  // dessen Tiefenordnung, auch im Kartenbild für Gesprächs-Hintergründe. Vor dem Start der Karte anmelden (Skript nach diesem laden).
  window.ppMapAnim = { create, KIND, EMIT, CLOCK, emit, hook: (fn) => { HOOKS.push(fn); } };
})();
