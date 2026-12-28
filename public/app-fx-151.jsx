// ═════════════════════════════════════════════════════════════════
//  app-fx-151 — Talismans of Fate: ein Bild je aktivierbarem Effekt   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppTalismanFx(d, { zone, hand })`: Ereignis `play_talisman_fx` (`_talisman-shared.zeige`) mit `typ`, `from`, `targets`, `n`, `pl`, `art`.
//  `zone(o)` liefert das Brettfeld eines Eintrags `{ owner, heroIdx, zoneSlot, zoneType }`, `hand(sitz, idx)` eine Handkarte bzw. die Handreihe.
//  Die Zeiten passen zu den Wartezeiten der Skripte (Wirkung bei rund 60 %); der Rest (Funken, Rauch) läuft aus.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const BILD = {
    kappe: [
      '..........kk...........',
      '.........kwyk..........',
      '.....k...kyyyk...k.....',
      '.kk.krk...kyk...kbkkk..',
      'kwykrrk..kgggk..kbbwyk.',
      'kyyyrrrk.kgggk.kbbbyyyk',
      '.kyrrrrk.kgggk.kbbbbyk.',
      '.krrrrrrkkgggkkbbbbbbk.',
      '..krrrrrkgggggkbbbbbk..',
      '..krrrrrkgggggkbbbbbk..',
      '..krrrrrrgggggbbbbbbk..',
      '..krrrrrrgggggbbbbbbk..',
      '...krrrrgggggbbbbbbk...',
      '...kyyyyyyyyyyyyyyyk...',
      '...kyyryyryyryyryyyk...',
      '...kyyyyyyyyyyyyyyyk...',
      '....kkkkkkkkkkkkkkk....'],
    stab: [
      '.........k.........',
      '........kyk........',
      '........kyk........',
      '.......kyyyk.......',
      '.......kywyk.......',
      '......kyywyyk......',
      '.kkkkkkywwwykkkkkk.',
      'kyyyyyyywwwyyyyyyyk',
      '.kkyyywwwwwwwyyykk.',
      '...kyyyywwwyyyyk...',
      '....kkyyywyyykk....',
      '.....kyyywyyyk.....',
      '....kyyyyyyyyyk....',
      '....kyyyyooyyyk....',
      '....kyykyookyyk....',
      '...kyykkyookkyyk...',
      '...kyk.kyook.kyk...',
      '....k..kyook..k....',
      '.......kyook.......',
      '.......kyook.......',
      '......kyyyyyk......',
      '......kyyyyyk......',
      '.......kkkkk.......'],
    maske: [
      '.....kkyyyyyyykk.....',
      '....kyykwwwwwkyyk....',
      '...kykwwwwbwwwwkyk...',
      '..kykwwwwwbwwwwwkyk..',
      '..kywwwwwwwwwwwwwyk..',
      '..kwwwwwwwwwwwwwwwk..',
      '..kwwbbbwwwwwbbbwwk..',
      '.kwwbwbbbwwwbwbbbwwk.',
      '.kwwbbbbbwwwbbbbbwwk.',
      '.kwwwbbbwwowwbbbwwwk.',
      '.kwwwwwwwwowwwwwwwwk.',
      '.kwwwwwwwwowwwwwwwwk.',
      '.kwwwwwwwwwwwwwwwwk..',
      '..kwwwwwwwwwwwwwwwk..',
      '...kwwwrrrrrrrwwwk...',
      '....kwwwwrrrwwwwk....',
      '.....kwwwwwwwwwk.....',
      '......kkwwwwwkk......',
      '........kkkkk........'],
    zepter: [
      '......kkk......',
      '....kkyyykk....',
      '...kyyyyyyyk...',
      '...kyyrrryyk...',
      '..kyyrwrrryyk..',
      '..kyyrrrrryyk..',
      '..kyyrrrrryyk..',
      '...kyyrrryyk...',
      '...kyyyyyyyk...',
      '....kkyyykk....',
      '....kyyyyyk....',
      '....kyyyyyk....',
      '.....kyook.....',
      '.....kyook.....',
      '....kkyookk....',
      '...kyyyyyyyk...',
      '....kkyookk....',
      '.....kyook.....',
      '.....kyook.....',
      '.....kyook.....',
      '.....kyyyk.....',
      '....kyyyyyk....',
      '....kyyyyyk....',
      '.....kyyyk.....',
      '......kkk......'],
    krone: [
      '..........kwk..........',
      '..k......kwwwk......k..',
      '.kwk......kwk......kwk.',
      'kwwwk....kyyyk....kwwwk',
      '.kwk.....kyyyk.....kwk.',
      '.kyyk...kyyyyyk...kyyk.',
      '.kyywk..kyyyyyk..kyyyk.',
      '.kyywykkyyyyyyykkyyyyk.',
      '.kyywyykyyyyyyykyyyyyk.',
      '.kyywyyyyyyyyyyyyyyyyk.',
      '.kyyyyyyyyyyyyyyyyyyyk.',
      '.kyyyyyyyyyyyyyyyyyyyk.',
      '.kooorrooobbooorrooook.',
      '.kooorrooobbooorrooook.',
      '.koooooooooooooooooook.',
      '..kkkkkkkkkkkkkkkkkkk..',
      '.......................'],
    schluessel: [
      '....kkk................',
      '..kkyyykk..............',
      '.kywyyyyyk.............',
      '.kyykkkyykkkkkkkkkkkk..',
      'kyyk...kyywwwwwwwwwwyk.',
      'kyyk...kyyyyyyyyyyyyyk.',
      'kyyk...kyyyyyyyyyyyyyk.',
      '.kyykkkyykkkkkkyykkyyk.',
      '.kyyyyyyyk....kyykkyyk.',
      '..kkyyykk.....kyykkyyk.',
      '....kkk........kk..kk..'],
    laterne: [
      '.....koook.....',
      '....kokkkok....',
      '...kok...kok...',
      '...kokkkkkok...',
      '....koooook....',
      '...koooooook...',
      '..koooooooook..',
      '..koyyyyyyyok..',
      '..koyyywyyyok..',
      '..koyywwwyyok..',
      '..koywwwwwyok..',
      '..koywwwwwyok..',
      '..koywwwwwyok..',
      '..koywwwwwyok..',
      '..koyywwwyyok..',
      '..koyyywyyyok..',
      '..koyyyyyyyok..',
      '.koooooooooook.',
      '.koooooooooook.',
      '..kkoooooookk..',
      '....kkkkkkk....'],
    ahorn: ['..g..', '.ggg.', 'gglgg', '.ggg.', '..g..'],
    laterne: ['...kkk...', '..k...k..', '.kkkkkkk.', '.kyyyyyk.', '.kywwyyk.', '.kywwyyk.', '.kyyyyyk.', '.kkkkkkk.', '..kkkkk..'],
    ziffer: {
      '+': ['.....', '..w..', '..w..', 'wwwww', '..w..', '..w..', '.....'],
      '-': ['.....', '.....', '.....', 'wwwww', '.....', '.....', '.....'],
      '1': ['..w..', '.ww..', '..w..', '..w..', '..w..', '..w..', '.www.'],
    },
  };
  const FARBE = { k: '#2a0404', w: '#ffffff', o: '#be680e', y: '#fad54a', r: '#c80000', b: '#3866f0', g: '#20ac37', l: '#3ddc57' };

  const sprite = (zeilen) => { const c = document.createElement('canvas'); c.width = zeilen[0].length; c.height = zeilen.length; const x = c.getContext('2d'); zeilen.forEach((z, j) => [...z].forEach((q, i) => { if (FARBE[q]) { x.fillStyle = FARBE[q]; x.fillRect(i, j, 1, 1); } })); return c; };
  const BILDER = {};
  const bild = (n) => BILDER[n] || (BILDER[n] = sprite(BILD[n]));

  /** Text aus den Pixelzeichen (5×7), mit dunklem Rand. */
  function zahl(c, text, x, y, farbe) {
    let X = Math.round(x - text.length * 3);
    for (const z of text) {
      const Z = BILD.ziffer[z];
      if (Z) {
        for (const [dx, dy, f] of [[1, 0, FARBE.k], [-1, 0, FARBE.k], [0, 1, FARBE.k], [0, -1, FARBE.k], [1, 1, FARBE.k], [0, 0, farbe]]) {
          c.fillStyle = f; Z.forEach((r, j) => [...r].forEach((q, i) => { if (q === 'w') c.fillRect(X + i + dx, Math.round(y) + j + dy, 1, 1); }));
        }
      }
      X += 6;
    }
  }
  const stempel = (c, name, x, y, faktor) => { const b = bild(name), f = faktor || 1; c.drawImage(b, Math.round(x - b.width * f / 2), Math.round(y - b.height * f / 2), b.width * f, b.height * f); };
  /** Sprite steigt aus dem Feld auf, bleibt kurz, verschwindet. */
  function steigt(s, name, ort, o) {
    const { d = 700, hoch = 20, ab = 0, faktor = 1 } = o || {}, { aus, ueber, k01 } = root.ppFilmStift;
    s.fx(d, (c, p, t) => { const e = ueber(k01(t / 180)); if (p > 0.82 && (Math.floor(t / 66) & 1)) return; stempel(c, name, ort.x, ort.mitte - aus(k01(t / d)) * hoch * s.k - (1 - e) * 4, faktor); }, { ab, z: 12 });
  }

  const SZENE = {
    // Narrenkappe: die Kappe hüpft, je gezogener Karte fliegt ein Kartenrücken mit buntem Funkenschweif herunter.
    cap(s, v, d) {
      const { RAMPE, lerp, scheibe, dz } = root.ppFilmStift;
      steigt(s, 'kappe', v, { d: 900, hoch: 24 }); s.ton(0, 'booster_card_whoosh', 0.6, 1.3); s.ton(420, 'draw', 0.7);
      s.burst(v.x, v.mitte, { n: 18, ramp: RAMPE.gold, v: [20, 90], auf: 30, s: [1, 2], ab: 200 });
      for (let i = 0; i < Math.min(5, d.n || 1); i++) {
        const ziel = [v.x + (i - ((d.n || 1) - 1) / 2) * 12 * s.k, v.foot + 30 * s.k];
        s.fx(360, (c, p) => { const x = lerp(v.x, ziel[0], p), y = lerp(v.mitte - 24 * s.k, ziel[1], p) - Math.sin(p * Math.PI) * 10; c.fillStyle = FARBE.k; c.fillRect(Math.round(x - 3), Math.round(y - 4), 7, 9); c.fillStyle = i & 1 ? FARBE.r : FARBE.b; c.fillRect(Math.round(x - 2), Math.round(y - 3), 5, 7); c.fillStyle = FARBE.y; c.fillRect(Math.round(x - 1), Math.round(y - 1), 3, 3); scheibe(c, x, y, 6, dz(FARBE.y, 0.3)); }, { ab: 260 + i * 110, z: 13 });
        s.ton(260 + i * 110, 'booster_card_land', 0.4, 1.2 + i * 0.05);
      }
    },
    // Zauberstab: ein Stern blitzt auf, „+1" steigt.
    staff(s, v) {
      const { RAMPE } = root.ppFilmStift;
      steigt(s, 'stab', v, { d: 650, hoch: 14 }); s.stern(v.x, v.mitte - 14 * s.k, { r: 18, ramp: RAMPE.gold, ab: 80 }); s.burst(v.x, v.mitte - 14 * s.k, { n: 22, ramp: RAMPE.gold, v: [30, 120], auf: 20, s: [1, 2], ab: 100 });
      s.fx(700, (c, p) => zahl(c, '+1', v.x, v.mitte - 22 * s.k - p * 14, FARBE.y), { ab: 180, z: 14 });
      s.ton(0, 'buff', 0.5, 1.4); s.ton(150, 'booster_glitter', 0.5, 1.2);
    },
    // Maske der Hohepriesterin: die geschickten Karten lösen sich in blaue Lichter auf, die in die Maske fließen; die Augen leuchten.
    mask(s, v, d, Z) {
      const { RAMPE, scheibe, dz } = root.ppFilmStift;
      steigt(s, 'maske', v, { d: 1200, hoch: 18, faktor: 1 }); s.ton(0, 'elem_water', 0.6, 1.1); s.kreis(v.x, v.foot, { r: 34, d: 1200, ramp: RAMPE.wasser });
      for (const z of Z) {
        s.ladung(v.x, v.mitte - 18 * s.k, { n: 1, d: 1 });
        for (let i = 0; i < 24; i++) s.teil({ x: z.x, y: z.mitte, x0: z.x + root.ppFilmStift.rr(-6, 6), y0: z.mitte + root.ppFilmStift.rr(-6, 6), nach: [v.x, v.mitte - 18 * s.k], ph: i, sw: 8, ramp: RAMPE.wasser, L: 500, s: 2, ab: 150 + i * 12 });
        s.shock(z.x, z.foot, { r: 20, ramp: RAMPE.wasser, th: 4, ab: 120 });
      }
      s.fx(500, (c, p) => { scheibe(c, v.x, v.mitte - 18 * s.k, 10 + p * 14, dz(RAMPE.wasser[2], 0.8 - p)); }, { ab: 700, z: 11 });
      s.ton(650, 'reveal', 0.6, 1.1);
    },
    // Zepter der Herrscherin: ein goldener Strahl zum Ziel, das Ziel wird gekrönt.
    scepter(s, v, d, Z) {
      const { RAMPE } = root.ppFilmStift; const z = Z[0]; if (!z) return;
      steigt(s, 'zepter', v, { d: 700, hoch: 12 }); s.ton(0, 'ability_activate', 0.7, 0.9);
      s.laser(v.x, v.mitte - 14 * s.k, z.x, z.mitte, { d: 560, th: 6, ramp: RAMPE.gold, ab: 140, blitze: false, kopf: 0.9 });
      s.stern(z.x, z.mitte, { r: 24, ramp: RAMPE.gold, ab: 430 }); s.shock(z.x, z.foot, { r: 32, ramp: RAMPE.gold, th: 6, ab: 430 }); s.burst(z.x, z.mitte, { n: 30, ramp: RAMPE.gold, v: [40, 140], auf: 30, ab: 440, s: [1, 2] });
      steigt(s, 'krone', z, { d: 650, hoch: 20, ab: 440 }); s.ton(430, 'booster_glitter', 0.6, 0.9); s.ton(450, 'buff', 0.5, 1);
    },
    // Krone des Kaisers: die Krone fällt auf das Ziel, ein roter Bannring schließt sich, Ketten klemmen.
    crown(s, v, d, Z) {
      const { RAMPE, ring, dz, lerp, k01, kasten } = root.ppFilmStift; const z = Z[0]; if (!z) return;
      steigt(s, 'krone', v, { d: 500, hoch: 16 }); s.ton(0, 'war_horn', 0.45, 1.3);
      s.fx(360, (c, p) => stempel(c, 'krone', lerp(v.x, z.x, p), lerp(v.mitte - 16 * s.k, z.top - 4, p) - Math.sin(p * Math.PI) * 24 * s.k, 1), { ab: 180, z: 13 });
      s.fx(700, (c, p, t) => stempel(c, 'krone', z.x, z.top - 2 + k01(t / 90) * 4, 1 + 0), { ab: 540, z: 13 });
      s.fx(760, (c, p, t) => {
        const r = lerp(46 * s.k, 17 * s.k, k01(p * 1.8));
        ring(c, z.x, z.mitte, r, 2, dz(RAMPE.blut[2], p > 0.8 ? 1.6 - p * 1.5 : 1), 0.55);
        if (p > 0.45) for (let i = -3; i <= 3; i++) { const y = z.mitte + i * 2.5; kasten(c, z.x - r + Math.abs(i), y, 3, 2, FARBE.w); kasten(c, z.x + r - 3 - Math.abs(i), y, 3, 2, FARBE.w); kasten(c, z.x + i * 5, z.mitte + r * 0.55 - (i & 1), 3, 2, '#a8a8a8'); }
      }, { ab: 420, z: 12 });
      s.burst(z.x, z.top, { n: 24, ramp: RAMPE.blut, v: [30, 110], ab: 560, s: [1, 2] }); s.ruck(560, 260, 3);
      s.ton(540, 'heavy_impact', 0.7, 0.9); s.ton(620, 'negate', 0.6, 1);
    },
    // Schlüssel des Hierophanten: Schlüssel dreht (zwei Zeichnungen), Münzen spritzen.
    keys(s, v, d) {
      const { RAMPE, k01 } = root.ppFilmStift;
      s.fx(620, (c, p, t) => { const b = bild('schluessel'), dreh = t > 260 && (Math.floor(t / 90) & 1); c.drawImage(b, 0, 0, b.width, b.height, Math.round(v.x - (dreh ? b.width / 4 : b.width / 2)), Math.round(v.mitte - 14 * s.k - b.height / 2), dreh ? Math.round(b.width / 2) : b.width, b.height); }, { z: 13 });
      s.muenzen(v.x, v.mitte - 8 * s.k, { n: Math.min(60, 10 + (d.n || 2) * 4), boden: v.foot, ab: 300, breit: 70 }); s.shock(v.x, v.foot, { r: 30, ramp: RAMPE.gold, th: 5, ab: 300 });
      s.ton(0, 'ui_click', 0.7, 0.7); s.ton(300, 'gold_gain', 0.8, 1); s.ton(420, 'booster_glitter', 0.4, 1.4);
    },
    // Zügel des Wagens: Seile schießen zu jeder Karte, ziehen sich straff und reißen sie zum Wagen.
    reins(s, v, d, Z) {
      const { RAMPE, linie, ring, lerp, k01, dz } = root.ppFilmStift;
      s.shock(v.x, v.foot, { r: 28, ramp: RAMPE.gold, th: 4 });
      Z.forEach((z, i) => {
        s.fx(760, (c, p, t) => {
          const a = k01(t / 220), zurueck = k01((t - 420) / 300), ex = lerp(lerp(v.x, z.x, a), v.x, zurueck), ey = lerp(lerp(v.mitte, z.mitte, a), v.mitte, zurueck), durch = Math.sin(t / 30) * 4 * (1 - a);
          linie(c, v.x, v.mitte, (v.x + ex) / 2, (v.mitte + ey) / 2 + 8 * (1 - a) + durch, 2, FARBE.k); linie(c, (v.x + ex) / 2, (v.mitte + ey) / 2 + 8 * (1 - a) + durch, ex, ey, 2, '#be680e');
          linie(c, v.x, v.mitte - 1, (v.x + ex) / 2, (v.mitte + ey) / 2 + 7 * (1 - a) + durch, 1, '#f9ac20'); ring(c, ex, ey, 6, 2, FARBE.y, 0.8); if (zurueck > 0.6) return; ring(c, ex, ey, 9, 1, dz(FARBE.w, 0.5), 0.8);
        }, { ab: i * 80, z: 13 });
        s.burst(z.x, z.mitte, { n: 14, ramp: RAMPE.stein, v: [20, 90], ab: 260 + i * 80, s: [1, 2] });
        s.ton(40 + i * 80, 'chain_add', 0.6, 1.1); s.ton(430 + i * 80, 'slash', 0.45, 0.8);
      });
    },
    // Girlande der Kraft: ein Blattkranz um das Ziel, grüne Tropfen wandern zur Handkarte, darüber „-1".
    garland(s, v, d, Z, H) {
      const { RAMPE, ring, dz, k01 } = root.ppFilmStift; const z = Z[0], h = H;
      const kranz = (o, ab) => s.fx(900, (c, p, t) => {
        const R = 24 * s.k, n = 14, zeig = Math.min(n, Math.floor(t / 34) + 1);
        ring(c, o.x, o.mitte, R, 1, dz(FARBE.g, p > 0.85 ? (1 - p) * 6 : 1), 0.9);
        if (p > 0.9) return;
        for (let i = 0; i < zeig; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; stempel(c, 'ahorn', o.x + Math.cos(a) * R, o.mitte + Math.sin(a) * R * 0.9 + Math.sin(t / 130 + i) * 0.6, 1); }
      }, { ab, z: 11 });
      kranz(v, 0);
      if (z) { kranz(z, 120); s.burst(z.x, z.mitte, { n: 22, ramp: RAMPE.blut, v: [20, 100], ab: 360, s: [1, 2] }); }
      if (h) {
        for (let i = 0; i < 18; i++) s.teil({ x: v.x, y: v.mitte, x0: v.x, y0: v.mitte, nach: [h.x, h.mitte], ph: i, sw: 12, ramp: [FARBE.w, FARBE.l, FARBE.g, FARBE.g], L: 520, s: 2, ab: 180 + i * 14 });
        s.fx(700, (c, p) => zahl(c, '-1', h.x, h.top - 6 - p * 10, FARBE.l), { ab: 650, z: 14 });
        s.shock(h.x, h.foot, { r: 22, ramp: RAMPE.weiss, th: 3, ab: 650 });
      }
      s.ton(0, 'heal', 0.6, 0.8); s.ton(350, 'damage', 0.6); s.ton(660, 'debuff', 0.55, 1.2);
    },
    // Laterne des Eremiten: Lichtkegel auf die Hand, Karten zerfallen zu Asche, neue blitzen auf.
    lantern(s, v, d, Z, H) {
      const { RAMPE, flaeche, dz, scheibe } = root.ppFilmStift; const h = H || { x: v.x, mitte: v.foot + 60, foot: v.foot + 70, top: v.foot + 40, w: 40 };
      const breit = Math.min(h.w / 2, 24 * s.k);
      steigt(s, 'laterne', v, { d: 1500, hoch: 30 }); s.ton(0, 'elem_fire', 0.5, 0.8);
      s.fx(1100, (c, p) => { const a = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) * 4 : 1; scheibe(c, v.x, v.mitte - 20 * s.k, 12 * s.k + Math.sin(p * 40), dz(RAMPE.gold[2], 0.35 * a)); flaeche(c, [[v.x - 3, v.mitte - 16 * s.k], [v.x + 3, v.mitte - 16 * s.k], [h.x + breit, h.mitte], [h.x - breit, h.mitte]], dz(RAMPE.gold[1], 0.2 * a)); }, { z: 5 });
      const n = d.n || 1;
      for (let i = 0; i < n; i++) {
        const x = h.x + (i - (n - 1) / 2) * 16 * s.k;
        s.burst(x, h.mitte, { n: 16, ramp: RAMPE.stein, v: [15, 70], auf: 50, ab: 260 + i * 60, s: [1, 2] }); s.ton(260 + i * 60, 'burn', 0.4, 1.2);
        s.stern(x, h.mitte, { r: 14, ramp: RAMPE.gold, ab: 720 + i * 90 }); s.ton(720 + i * 90, 'booster_card_land', 0.55, 1.1);
      }
      s.ton(700, 'reveal', 0.5, 1.2);
    },
    // Rad des Schicksals: ein großes Rad mit Speichen (jedes Bild neu gezeichnet), Zeiger oben, bremst und rastet; die geschickten Karten werden hineingezogen.
    wheel(s, v, d, Z) {
      const { RAMPE, ring, scheibe, linie, kasten, k01, dz } = root.ppFilmStift, R = 34 * s.k, cx = v.x, cy = v.mitte - 34 * s.k, n = 8, farben = ['#c80000', '#3866f0', '#20ac37', '#f9ac20'];
      s.fx(1250, (c, p, t) => {
        const g = k01(t / 150), r = R * g, u = k01(t / 1000), winkel = (1 - (1 - u) ** 3) * 14 + 0.2;
        scheibe(c, cx, cy, r + 2, FARBE.k); scheibe(c, cx, cy, r, '#5a3c14');
        for (let i = 0; i < n; i++) { const a = winkel + i / n * Math.PI * 2; linie(c, cx, cy, cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, 2, farben[i % 4]); scheibe(c, cx + Math.cos(a + 0.39) * r * 0.68, cy + Math.sin(a + 0.39) * r * 0.68, 2.4, farben[(i + 1) % 4]); }
        ring(c, cx, cy, r, 3, FARBE.y, 1); ring(c, cx, cy, r + 3, 1, dz(FARBE.w, 0.6), 1); scheibe(c, cx, cy, 4, FARBE.y); scheibe(c, cx, cy, 2, FARBE.w);
        kasten(c, cx - 3, cy - r - 6, 7, 3, FARBE.w); kasten(c, cx - 2, cy - r - 3, 5, 3, FARBE.w); kasten(c, cx - 1, cy - r, 3, 3, FARBE.w);
      }, { z: 10 });
      for (let i = 0; i < 9; i++) s.ton(80 + Math.round(Math.pow(i / 9, 1.8) * 850), 'booster_slide', 0.35, 1.5 - i * 0.04);
      Z.forEach((z, i) => { for (let j = 0; j < 14; j++) s.teil({ x: z.x, y: z.mitte, x0: z.x, y0: z.mitte, nach: [cx, cy], ph: i + j, sw: 10, ramp: RAMPE.gold, L: 500, s: 2, ab: 300 + i * 60 + j * 14 }); });
      s.stern(cx, cy, { r: 30, ramp: RAMPE.gold, ab: 1050 }); s.ton(1050, 'ping', 0.7, 0.8);
    },
    // Der Schlag des Rads: Blitze vom Rad zum Ziel, dann Einschlag.
    wheel_hit(s, v, d, Z) {
      const { RAMPE } = root.ppFilmStift; const z = Z[0]; if (!z) return;
      s.blitze(v.x, v.mitte - 34 * s.k, z.x, z.mitte, { d: 320, ramp: RAMPE.gold, j: 14, th: [5, 3, 1] }); s.blitze(v.x, v.mitte - 34 * s.k, z.x, z.mitte, { d: 320, ramp: RAMPE.gold, j: 22, th: [3, 1, 1], ab: 40 });
      s.stern(z.x, z.mitte, { r: 26 + Math.min(20, (d.n || 1) * 3), ramp: RAMPE.feuer, ab: 200 }); s.burst(z.x, z.mitte, { n: 40, ramp: RAMPE.feuer, v: [50, 200], auf: 40, ab: 220 }); s.shock(z.x, z.foot, { r: 40, ramp: RAMPE.gold, th: 8, ab: 220 }); s.ruck(200, 380, 4);
      s.ton(0, 'elem_lightning', 0.7, 1.1); s.ton(200, 'explosion_big', 0.65, 1.1);
    },
    // Waage der Gerechtigkeit: eine Waage neigt sich (ziehen: zur Seite des Spielers hoch, abwerfen: tief), Licht fällt auf dessen Hand.
    scales(s, v, d, Z, H) {
      const { RAMPE, linie, ring, scheibe, kasten, k01, dz, lerp } = root.ppFilmStift, cx = v.x, cy = v.mitte - 20 * s.k, B = 26 * s.k;
      const unten = d.pl != null && H && H.mitte > cy;
      const ziel = d.art === 'discard' ? 1 : d.art === 'play' ? 0 : -1, seite = unten ? 1 : -1;
      s.fx(1100, (c, p, t) => {
        const a = k01((t - 160) / 420), wipp = Math.sin(t / 90) * 3 * (1 - a), kipp = ziel * seite * 9 * s.k * a + wipp * (ziel ? 0.5 : 1);
        const lx = cx - B, rx = cx + B, ly = cy - kipp, ry = cy + kipp;
        kasten(c, cx - 1, cy - 8, 3, 20 * s.k + 6, '#be680e'); kasten(c, cx - 8, cy + 20 * s.k - 2, 17, 3, '#be680e');
        linie(c, lx, ly - 6, rx, ry - 6, 2, FARBE.y); scheibe(c, cx, cy - 8, 3, FARBE.w);
        for (const [x, y] of [[lx, ly], [rx, ry]]) { linie(c, x, y - 6, x - 6, y + 7, 1, '#f9ac20'); linie(c, x, y - 6, x + 6, y + 7, 1, '#f9ac20'); kasten(c, x - 8, y + 7, 17, 2, FARBE.y); kasten(c, x - 6, y + 9, 13, 2, '#be680e'); }
        if (t > 600 && (Math.floor(t / 80) & 1)) ring(c, cx, cy, B + 8, 1, dz(FARBE.w, 0.5), 0.6);
      }, { z: 12 });
      if (H) { s.fx(600, (c, p) => scheibe(c, H.x, H.mitte, 8 + p * 30, dz(RAMPE.gold[2], 0.7 - p * 0.7), 0.4), { ab: 500, z: 6 }); s.burst(H.x, H.top, { n: 14, ramp: d.art === 'discard' ? RAMPE.blut : RAMPE.gold, v: [20, 80], ab: 560, s: [1, 2] }); }
      s.ton(0, 'ui_prompt_open', 0.5, 0.8); s.ton(200, 'chain_add', 0.5, 0.7); s.ton(520, d.art === 'discard' ? 'discard' : d.art === 'play' ? 'revive' : 'draw', 0.7);
    },
  };

  const DAUER = { cap: 1500, staff: 1000, mask: 1700, scepter: 1400, crown: 1500, keys: 1700, reins: 1200, garland: 1500, lantern: 1800, wheel: 1600, wheel_hit: 1200, scales: 1500 };

  root.ppTalismanFx = function (d, el) {
    try {
      const szene = d && SZENE[d.typ], von = d && d.from && el.zone(d.from);
      if (!szene || !von || !root.ppFilmBuehne || !root.ppFilmStift) return false;
      const s = root.ppFilmBuehne(von, DAUER[d.typ] || 1500);
      if (!s) return false;
      const v = s.ort(von), Z = (d.targets || []).map((t) => el.zone(t)).filter(Boolean).map((e) => s.ort(e));
      let H = null;
      if (d.pl != null) { const e = el.hand(d.pl, d.typ === 'garland' ? d.n : null); if (e) H = s.ort(e); }
      szene(s, v, d, Z, H);
      return s.los();
    } catch (e) { return false; }
  };
})(window);
