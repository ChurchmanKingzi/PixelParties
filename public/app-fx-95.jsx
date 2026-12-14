// app-fx-95: Terror — Zähler-Plakette auf der Ability und Schreck-Animation, wenn ein neuer Name gezählt wird (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Spielgestalter 10.12.2026: „Die Counter sehen furchtbar aus, schlecht zu sehen, man bekommt keine richtige Animation, wenn welche dazukommen …
//  das Turn-End kann sehr plötzlich kommen."
//
//  1) PLAKETTE (`window.PpFx95Plakette`, gerendert in app-board.jsx auf jeder Ability-Zone mit Terror obenauf):
//     dunkle Tafel mit hartem Rahmen am unteren Kartenrand — Totenschädel, große Zahl der gezählten Namen, kleine Schwelle („4/7"),
//     darunter eine Leiste mit einem Segment je Name bis zur Schwelle. Farbe nach Lage: grau (0) → gelb → orange (ab der Hälfte) →
//     ROT und blinkend (steps), wenn nur noch EIN Name fehlt („der nächste beendet den Zug"), rot gefüllt bei erreichter Schwelle.
//     Gezeichnet als SVG-Sprite (crispEdges), Rasterzelle = Hero-Pixel (2,8125 · --board-scale, gerundet, mind. 2).
//  2) SCHRECK (`window.ppFx95Tick({ zonen, count, threshold })`, ausgelöst von app-board.jsx, wenn `terrorCount` im selben Zug steigt):
//     gelbe Schreck-Zacken wie auf dem Kartenbild springen um die Karte nach außen, über der Karte springt die neue Zahl hoch und verblasst
//     (Dither). Fehlt nur noch ein Name: rote Zahl + blinkendes „1 LEFT". Schwelle erreicht: rote Zahl, roter Zackenkranz, „TURN END".
//     Eine fensterfüllende Leinwand für die Dauer des Effekts (TICK_MS), nur beim Bildwechsel gezeichnet; Rasterzelle = Hero-Pixel der Zone.
//  Klänge: Anstieg `doom_tick` (tief), letzter Name `doom_tick` + `elem_dark`, Zugende `jumpscare` + `heavy_impact`.
//  Rückfall (Animationen aus, Retro, `__ppFx95Aus`): kein Schreck, die Plakette bleibt.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const TICK_MS = 1150;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const rd = Math.round;
  // Palettenfarben (data/palette.json)
  const F = {
    schwarz: '#000000', tafel: '#12101f', leer: '#3e3e51', leerHell: '#59606e', grau: '#808898', knochen: '#d2d2db', weiss: '#ffffff',
    gelb: '#ffdd00', hellgelb: '#fff196', orange: '#ff8b1a', glut: '#cf5f00', rot: '#ff1a1a', dunkelrot: '#b21a29', blut: '#710122', umriss: '#2a0404',
  };
  /** Farbstufe zur Lage: 0 = noch nichts, 1 = ruhig, 2 = angespannt, 3 = letzter Name fehlt, 4 = Schwelle erreicht. */
  function stufe(count, threshold) {
    if (!(threshold > 0)) return 0;
    if (count >= threshold) return 4;
    if (count === threshold - 1) return 3;
    if (count <= 0) return 0;
    return count * 2 >= threshold ? 2 : 1;
  }
  const AKZENT = [F.grau, F.gelb, F.orange, F.rot, F.rot];
  const AKZENT_HELL = [F.knochen, F.hellgelb, F.gelb, F.orange, F.orange];
  const AKZENT_DUNKEL = [F.leer, F.glut, F.glut, F.dunkelrot, F.dunkelrot];

  // ── 3×5-Pixelschrift (Ziffern, „/", Buchstaben für „1 LEFT" / „TURN END") ──
  const GL = {
    '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['###', '..#', '###', '#..', '###'],
    '3': ['###', '..#', '###', '..#', '###'], '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '###', '..#', '###'],
    '6': ['###', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'], '8': ['###', '#.#', '###', '#.#', '###'],
    '9': ['###', '#.#', '###', '..#', '###'], '/': ['..#', '..#', '.#.', '#..', '#..'],
    L: ['#..', '#..', '#..', '#..', '###'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
    T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
    N: ['#.#', '###', '###', '#.#', '#.#'], D: ['##.', '#.#', '#.#', '#.#', '##.'], ' ': ['.', '.', '.', '.', '.'],
  };
  /** Breite eines Textes in Zellen (Zeichen 3 breit bzw. Leerzeichen 1, je 1 Zelle Abstand) bei Vergrößerung `k`. */
  const textBreite = (s, k) => [...s].reduce((n, ch, i) => n + ((GL[ch] || GL[' '])[0].length + (i ? 1 : 0)) * k, 0);
  /** Text als Zellen-Liste [{x, y}] ab (x0, y0), Vergrößerung `k`. */
  function textZellen(s, x0, y0, k) {
    const out = [];
    let x = x0;
    for (const ch of s) {
      const g = GL[ch] || GL[' '];
      for (let j = 0; j < 5; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i] === '#') {
        for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) out.push({ x: x + i * k + a, y: y0 + j * k + b });
      }
      x += (g[0].length + 1) * k;
    }
    return out;
  }
  // Totenschädel der Plakette (7×5): K = Knochen, o = Augen (Akzentfarbe)
  const SCHAEDEL = ['.KKKKK.', 'KKKKKKK', 'KooKooK', 'KKKKKKK', '.K.K.K.'];

  // ═══════════════════════════ 1) PLAKETTE ═══════════════════════════
  /** Rasterzelle der Plakette: Hero-Pixel aus `--board-scale` (gerundet, mind. 2). */
  function plakettenZelle() {
    let bs = 1;
    try { bs = parseFloat(document.documentElement.style.getPropertyValue('--board-scale')) || 1; } catch (e) { /* 1 */ }
    return Math.max(2, rd(2.8125 * bs));
  }
  function PpFx95Plakette({ count, threshold, onEnter, onLeave }) {
    const n = Math.max(0, count | 0), T = Math.max(1, threshold | 0);
    const st = stufe(n, T);
    // Breite der Zone (ungedrehte CSS-Pixel der Brettebene): die Plakette bleibt innerhalb der Kartenbreite — sonst verdeckt sie die Nachbarzonen
    const ref = React.useRef(null);
    const [zoneB, setZoneB] = React.useState(0);
    React.useLayoutEffect(() => {
      const zone = ref.current && ref.current.parentElement;
      if (!zone) return undefined;
      const messen = () => setZoneB(zone.offsetWidth || 0);
      messen();
      window.addEventListener('resize', messen);
      return () => window.removeEventListener('resize', messen);
    }, []);
    // Aufbau in Zellen: Rand 2 · Kopfzeile (Schädel 7, Abstand 2, große Zahl ×2, „/T" ×1) · Abstand 2 · Leiste (je Name 2 breit, 1 Abstand)
    const gross = String(Math.min(n, 99)), klein = '/' + T;
    const kopfB = 7 + 2 + textBreite(gross, 2) + 1 + textBreite(klein, 1);
    const leisteB = T * 3 - 1;
    const innenB = Math.max(kopfB, leisteB), B = innenB + 4, H = 2 + 10 + 2 + 2 + 2;
    const S = Math.max(2, Math.min(plakettenZelle(), zoneB > 0 ? Math.floor(zoneB * 0.94 / B) : 99));
    const rects = [];
    const r = (x, y, w, h, c, k) => rects.push(<rect key={k || (x + ':' + y + ':' + c)} x={x} y={y} width={w} height={h} fill={c} />);
    // Tafel: äußerer schwarzer Ring, innerer Ring in der Lage-Farbe, dunkle Fläche
    r(0, 0, B, H, F.schwarz, 'ring0');
    r(1, 1, B - 2, H - 2, AKZENT_DUNKEL[st], 'ring1');
    r(2, 2, B - 4, H - 4, F.tafel, 'flaeche');
    // Kopfzeile, mittig
    const kx = 2 + Math.floor((innenB - kopfB) / 2);
    SCHAEDEL.forEach((zeile, j) => [...zeile].forEach((ch, i) => {
      if (ch === '.') return;
      r(kx + i, 4 + j + 2, 1, 1, ch === 'o' ? AKZENT[st] : (st === 0 ? F.grau : F.knochen), 's' + i + '-' + j);
    }));
    const zx = kx + 9;
    textZellen(gross, zx, 2, 2).forEach((z, i) => r(z.x, z.y, 1, 1, AKZENT_HELL[st], 'g' + i));
    textZellen(klein, zx + textBreite(gross, 2) + 1, 7, 1).forEach((z, i) => r(z.x, z.y, 1, 1, st === 0 ? F.grau : F.knochen, 'k' + i));
    // Leiste: ein Segment je Name bis zur Schwelle; gefüllt in der Lage-Farbe (Oberkante heller), leer dunkel; das NÄCHSTE Segment blinkt, wenn es das letzte ist
    const lx = 2 + Math.floor((innenB - leisteB) / 2), ly = 14;
    for (let i = 0; i < T; i++) {
      const voll = i < n, naechstes = st === 3 && i === n;
      if (voll) { r(lx + i * 3, ly, 2, 2, AKZENT[st], 'v' + i); r(lx + i * 3, ly, 2, 1, AKZENT_HELL[st], 'vh' + i); }
      else r(lx + i * 3, ly, 2, 2, naechstes ? F.dunkelrot : F.leer, 'l' + i);
    }
    // Blinken beim letzten fehlenden Namen: gemeinsamer 2-Hz-Takt der Zähler-Plaketten (`ppPlakettenBlink`, app-fx-96.jsx) schaltet nur
    // `visibility` der Blink-Gruppe — keine endlose CSS-Animation (jede kostet im Takt einen Style-Neuaufbau, CLAUDE.md „Offene Baustellen").
    const blinkRef = React.useRef(null);
    React.useEffect(() => {
      const g = blinkRef.current, B = window.ppPlakettenBlink;
      if (!g || !B) return undefined;
      B.an(g);
      return () => B.ab(g);
    }, [st === 3]);
    const blink = st === 3 ? ' pp-terror-letzter' : st === 4 ? ' pp-terror-voll' : '';
    return (
      <div ref={ref} className={'pp-terror-plakette' + blink} data-pp-px="aus" onMouseEnter={onEnter} onMouseLeave={onLeave}
        style={{ width: B * S, height: H * S }}>
        <svg width={B * S} height={H * S} viewBox={`0 0 ${B} ${H}`} shapeRendering="crispEdges" style={{ display: 'block', imageRendering: 'pixelated' }}>
          {rects}
          {/* Neu gezähltes Segment blitzt dreimal weiß auf (CSS steps(1), einmalig; Schlüssel je Stand → läuft bei jedem Anstieg neu) */}
          {n > 0 && n <= T && <rect key={'neu' + n} className="pp-terror-neu" x={lx + (n - 1) * 3 - 1} y={ly - 1} width={4} height={4} fill={F.weiss} />}
          {/* Blink-Ebene (gemeinsamer 2-Hz-Takt): beim letzten fehlenden Namen leuchten Rahmen und nächstes Segment hellrot auf */}
          {st === 3 && <g ref={blinkRef} className="pp-terror-blink">
            <rect x={1} y={1} width={B - 2} height={1} fill={F.rot} /><rect x={1} y={H - 2} width={B - 2} height={1} fill={F.rot} />
            <rect x={1} y={1} width={1} height={H - 2} fill={F.rot} /><rect x={B - 2} y={1} width={1} height={H - 2} fill={F.rot} />
            <rect x={lx + n * 3} y={ly} width={2} height={2} fill={F.rot} />
          </g>}
        </svg>
      </div>
    );
  }
  root.PpFx95Plakette = PpFx95Plakette;

  // ═══════════════════════════ 2) SCHRECK ═══════════════════════════
  let ST = null;
  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() { return !(root.__ppFx95Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  function aufraeumen() {
    const s = ST; ST = null;
    if (!s) return;
    s.tot = true;
    clearTimeout(s.sicher);
    try { s.cvs.remove(); } catch (e) { /* weg */ }
  }
  const lage = (el) => { if (!el || !el.isConnected) return null; const r = el.getBoundingClientRect(); return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null; };
  /** Deckung per Bayer-Dither: Zelle (i, j) bei Deckung a zeichnen? */
  const zeigt = (i, j, a) => a >= 1 || (a > 0 && BAYER[((j % 4) + 4) % 4][((i % 4) + 4) % 4] < a * 16);
  // Schreck-Zacken (wie die gelben Funken auf dem Kartenbild): kleines Plus mit Zickzack-Schweif, je Richtung
  const ZACKEN = [[1, 0], [0.7, -0.7], [0, -1], [-0.7, -0.7], [-1, 0], [-0.7, 0.7], [0, 1], [0.7, 0.7], [0.92, -0.38], [-0.92, -0.38], [0.92, 0.38], [-0.92, 0.38]];

  /** `o`: { zonen: [Element…], count, threshold }. Gibt false zurück, wenn nichts gezeigt wird. */
  root.ppFx95Tick = function (o) {
    try {
      if (!o || !o.zonen || !o.zonen.length) return false;
      const T = o.threshold | 0, n = o.count | 0, st = stufe(n, T);
      // Klänge auch ohne Bild (Animationen aus): sie sind die Ansage, dass gezählt wurde
      if (st === 4) { klang('jumpscare', { volume: 0.55, rate: 0.85 }, 0); klang('heavy_impact', { volume: 0.4, rate: 0.7 }, 60); }
      else if (st === 3) { klang('doom_tick', { volume: 0.9, rate: 0.7 }, 0); klang('elem_dark', { volume: 0.35, rate: 1.2 }, 40); }
      else klang('doom_tick', { volume: 0.7, rate: 0.9 }, 0);
      if (!erlaubt()) return false;
      if (ST) aufraeumen();
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(o.zonen[0]).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10110;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = ST = { tot: false, cvs, g, W, Hh, S, t0: performance.now(), zonen: o.zonen.slice(0, 4), n, T, st };
      s.sicher = setTimeout(aufraeumen, TICK_MS + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot || ST !== s) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) { nr = nn; try { if (!zeichne(s, jetzt - s.t0)) { aufraeumen(); return; } } catch (err) { aufraeumen(); return; } }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { aufraeumen(); return false; }
  };

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    if (t > TICK_MS) return false;
    const fr = Math.floor(t / TAKT);
    const zelle = (i, j, c) => { g.fillStyle = c; g.fillRect(i * S, j * S, S, S); };
    let irgendwo = false;
    for (const el of s.zonen) {
      const m = lage(el);
      if (!m) continue;
      irgendwo = true;
      const cx = rd(m.x / S), cy = rd(m.y / S), hw = Math.ceil(m.w / S / 2), hh = Math.ceil(m.h / S / 2);
      // ── Schreck-Zacken: springen von der Kartenkante nach außen (0–520 ms), lösen sich per Dither auf (420–700 ms) ──
      if (t < 700) {
        const u = Math.min(1, t / 520), weg = rd(2 + 9 * (1 - (1 - u) * (1 - u)) * (s.st === 4 ? 1.5 : 1));
        const a = t < 420 ? 1 : 1 - (t - 420) / 280;
        const kern = F.weiss, mitte = s.st >= 3 ? F.rot : F.gelb, rand = s.st >= 3 ? F.dunkelrot : F.orange;
        ZACKEN.forEach(([dx, dy], k) => {
          const ex = cx + rd(dx * (hw + weg)), ey = cy + rd(dy * (hh + weg));
          if (k >= 8 && s.st < 3) return;                          // die vier Zusatz-Zacken nur bei Gefahr
          // Plus (5 Zellen) + Zickzack-Schweif zur Karte hin (3 Zellen, versetzt)
          // Funkelstern (Mitte weiß, Arme 2 Zellen, Spitzen dunkler) — im Takt von 4 Bildern wechselt er zwischen langem und kurzem Kreuz
          const lang = (fr + k) % 4 < 2;
          const pts = [[0, 0, kern], [1, 0, mitte], [-1, 0, mitte], [0, 1, mitte], [0, -1, mitte]];
          if (lang) pts.push([2, 0, rand], [-2, 0, rand], [0, 2, rand], [0, -2, rand]);
          else pts.push([1, 1, rand], [-1, -1, rand], [1, -1, rand], [-1, 1, rand]);
          // Zickzack-Schweif zur Karte hin
          const sx = -Math.sign(rd(dx * 2)), sy = -Math.sign(rd(dy * 2)), w = (fr % 2 ? 1 : -1);
          pts.push([sx * 3 + w * (sy ? 1 : 0), sy * 3 + w * (sx ? 1 : 0), mitte], [sx * 4 - w * (sy ? 1 : 0), sy * 4 - w * (sx ? 1 : 0), rand]);
          for (const [i, j, c] of pts) if (zeigt(ex + i, ey + j, a)) zelle(ex + i, ey + j, c);
        });
      }
      // ── Zahl über der Karte: springt von 4 Zellen tiefer hoch (Überschwinger), hält, steigt 6 Zellen und verblasst (700–1150 ms) ──
      const text = Math.min(s.n, 99) + '/' + s.T;
      const k = 2, tb = textBreite(text, k), th = 5 * k;
      const sprung = t < 90 ? 4 : t < 170 ? -1 : 0;
      const steig = t < 700 ? 0 : rd(6 * (t - 700) / 450);
      const a = t < 700 ? 1 : 1 - (t - 700) / 450;
      const x0 = cx - Math.floor(tb / 2), y0 = cy - hh - th - (s.st >= 3 ? 10 : 3) + sprung - steig;
      const farbe = s.st >= 3 ? F.rot : s.st === 2 ? F.orange : F.gelb, hell = s.st >= 3 ? F.orange : s.st === 2 ? F.gelb : F.hellgelb;
      const zellen = textZellen(text, x0, y0, k);
      const besetzt = new Set(zellen.map(z => z.x + ',' + z.y));
      // dunkler 1-Zellen-Umriss, dann die Ziffern (obere Hälfte heller: Licht von oben)
      for (const z of zellen) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const qx = z.x + di, qy = z.y + dj;
        if (!besetzt.has(qx + ',' + qy) && zeigt(qx, qy, a)) zelle(qx, qy, F.umriss);
      }
      for (const z of zellen) if (zeigt(z.x, z.y, a)) zelle(z.x, z.y, z.y - y0 < th / 2 ? hell : farbe);
      // ── Zusatzzeile: „1 LEFT" (blinkt, steps) bzw. „TURN END" ──
      const zusatz = s.st === 3 ? '1 LEFT' : s.st === 4 ? 'TURN END' : '';
      if (zusatz && (s.st === 4 || Math.floor(t / 133) % 2 === 0)) {
        const zb = textBreite(zusatz, 1), zx = cx - Math.floor(zb / 2), zy = y0 + th + 2;
        const zz = textZellen(zusatz, zx, zy, 1), zbes = new Set(zz.map(z => z.x + ',' + z.y));
        for (const z of zz) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const qx = z.x + di, qy = z.y + dj;
          if (!zbes.has(qx + ',' + qy) && zeigt(qx, qy, a)) zelle(qx, qy, F.umriss);
        }
        for (const z of zz) if (zeigt(z.x, z.y, a)) zelle(z.x, z.y, F.weiss);
      }
    }
    return irgendwo;
  }
})(typeof window !== 'undefined' ? window : globalThis);
