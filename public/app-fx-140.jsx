// ═══════════════════════════════════════════════════════════
//  app-fx-140 — Rettungs-Dash (Spielgestalter 24.12.2026): Cool Rescuer Monia, Cool Birthday Girl Monia (Schild-Blase), Martyry und Challenge (der Anwender steckt den Treffer ein)
//
//  Ereignisse (Server: cards/effects/_schutz-regie.js):
//    play_schutz_dash      { id, art: 'schild'|'opfer', sourceOwner, sourceHeroIdx, ziele: [{ owner, heroIdx, zoneSlot }], flug, weiter }
//    play_schutz_dash_vor  { sourceOwner, sourceHeroIdx }  Monias Karteneinblendung beginnt: ihre Figur steht ab jetzt (bis zum Dash) davor
//    play_schild_treffer   { id }  der Angriff schlägt ein: er prallt an jeder Blase dieses Dashs sichtbar ab (Delle, Blitz, Wellen über die Haut, abspritzende Funken)
//    play_schutz_dash_ende { id, rueck, tot }
//  Ablauf: Hocke (1 Bild) → Flug mit Nachbildern (`flug` ms ≈ 6 Bilder, je weiterem Ziel `weiter` ms; Tempo: _schutz-regie.js), WÄHREND die Animation des Angriffs läuft → Ankunft: um jedes gerettete Ziel wächst eine Blase
//  (Dither-Füllung, deckend weißer Rand, wandernder Glanz) → beim Ende-Ereignis platzt sie, und die Figur fliegt in `rueck` ms langsamer im Bogen heim. 'opfer': keine Blase, die Figur steht VOR dem Ziel,
//  zuckt beim Schaden (`ppFx140Treffer`) und trägt Schadenszahl und HP-Balken mit (`zone._ppFx140Ort`).
//  Die Figur ist eine Kopie auf eigener Leinwand (eine Zelle je Sprite-Pixel), das Original ist solange verborgen: nur so liegt sie ÜBER der Karteneinblendung links (z 10050) und über allen Brettkarten.
//  Ebenen: Figur 10090 < Zonen-Animationen 10100 < Blase 10105.
// ═══════════════════════════════════════════════════════════
(function (root) {
  const BILD = 1000 / 30, NETZ_MS = 9000;
  const F = { weiss: '#ffffff', eis: '#e5f5fa', blau: '#7fdfff', creme: '#f9ecb3', gelb: '#ffe23d', orange: '#ff9a1a', rot: '#e92f38', grau: '#a5b0c0' };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dicht = (x, y, a) => BAYER[(y & 3) * 4 + (x & 3)] < a * 16;
  const k01 = (v) => Math.max(0, Math.min(1, v));
  const DASH = new Map();
  const ton = (name, volume, rate, delay = 0) => { if (root.playSFX) root.playSFX(name, { volume, rate, dedupe: 0, category: null, delay: Math.max(0, Math.round(delay)) }); };

  function schicht(id, z) {
    let l = document.getElementById(id);
    if (!l || !l.isConnected) {
      l = document.createElement('div'); l.id = id; l.className = 'fx-welt-lock'; l.setAttribute('aria-hidden', 'true'); l.setAttribute('data-pp-px', 'aus');
      l.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:' + z;
      document.body.appendChild(l);
    }
    return l;
  }
  function leinwand(s, x, y, gw, gh, px) {
    const c = document.createElement('canvas'); c.width = gw; c.height = gh; c.setAttribute('data-pp-px', 'aus');
    c.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${gw * px}px;height:${gh * px}px;image-rendering:pixelated;pointer-events:none;`;
    s.appendChild(c);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    return { c, g };
  }
  const versatz = () => (root.ppFxScrollOffset ? root.ppFxScrollOffset() : { dx: 0, dy: 0 });
  /** Zonenrechteck in Feldkoordinaten. */
  const lage = (el) => { const r = el.getBoundingClientRect(), fo = versatz(); return { x: r.left + fo.dx, y: r.top + fo.dy, w: r.width, h: r.height, cx: r.left + r.width / 2 + fo.dx, cy: r.top + r.height / 2 + fo.dy }; };

  // ── Schild-Blase ──────────────────────────────────────────
  function blase(el, srcEl) {
    const S = typeof ppFxZelle === 'function' ? ppFxZelle(el) : 3, r = lage(el);
    const rx = Math.max(11, Math.round(r.w * 0.66 / S)), ry = Math.max(14, Math.round(r.h * 0.72 / S)), M = 15;
    const gw = 2 * (rx + M) + 1, gh = 2 * (ry + M) + 1, mx = rx + M, my = ry + M, my0 = my;
    const { c, g } = leinwand(schicht('pp-fx140-blase', 10105), Math.round(r.cx - gw * S / 2), Math.round(r.cy - r.h * 0.12 - gh * S / 2), gw, gh, S);
    const B = { auf: performance.now(), zu: 0, weg: false };
    const tropfen = Array.from({ length: 16 }, (_, i) => ({ w: i / 16 * Math.PI * 2 + (i % 3) * 0.13, v: 3 + (i * 7 % 5) }));
    const GROSS = [0.3, 0.68, 0.96, 1.1, 1.05, 0.98];
    // Einschlag: der Angriff kommt von der anderen Brettseite, leicht schräg von der Seite, auf der Monia NICHT steht
    const oben = r.cy > innerHeight / 2 + versatz().dy ? -1 : 1, seite = srcEl && lage(srcEl).cx > r.cx ? -1 : 1;
    const PX = Math.round(mx + seite * rx * 0.42), PY = Math.round(my + oben * ry * 0.9), W0 = Math.atan2(PY - my, PX - mx);
    const DELLE = [[1.1, 0.84, 2], [1.14, 0.8, 3], [1.06, 0.92, 2], [0.95, 1.06, 0], [0.97, 1.03, 0], [1.02, 0.98, 0]];
    let funken = [];
    B.prall = () => {
      if (B.zu || B.weg) return;
      B.hit = performance.now();
      funken = Array.from({ length: 18 }, (_, i) => { const w = W0 + ((i + 0.5) / 18 - 0.5) * 2.7, v = 1.1 + (i * 5 % 7) * 0.27; return { x: PX, y: PY, vx: Math.cos(w) * v, vy: Math.sin(w) * v, l: 7 + (i * 3 % 6), s: i % 3 ? 1 : 2, f: [F.weiss, F.gelb, F.blau, F.creme][i % 4] }; });
    };
    /** Stern am Einschlagpunkt und abspritzende Funken (h = Bilder seit dem Einschlag). */
    const stern = (h) => {
      const lang = [4, 8, 10, 7, 0][Math.min(4, h)], innen = [0, 0, 3, 5, 0][Math.min(4, h)];
      if (lang) for (let k = 0; k < 8; k++) for (let i = innen; i <= (k % 2 ? lang * 0.6 : lang); i++) { g.fillStyle = i < lang * 0.45 ? F.weiss : h < 2 ? F.gelb : F.orange; g.fillRect(PX + Math.round(Math.cos(k * Math.PI / 4) * i) - 1, PY + Math.round(Math.sin(k * Math.PI / 4) * i) - 1, i < lang * 0.5 ? 3 : 2, i < lang * 0.5 ? 3 : 2); }
      for (const t of funken) { t.x += t.vx; t.y += t.vy; t.vy += 0.07; t.l--; if (t.l > 0) { g.fillStyle = t.f; g.fillRect(Math.round(t.x), Math.round(t.y), t.s, t.s); } }
      funken = funken.filter(t => t.l > 0);
    };
    B.tick = (jetzt) => {
      g.clearRect(0, 0, gw, gh);
      if (B.zu) {   // Platzen: Rand reißt in Bögen auf, Tropfen fliegen
        const q = Math.floor((jetzt - B.zu) / BILD);
        if (q >= 9) { B.weg = true; c.remove(); return; }
        const a = rx + 1 + q * 0.7, b = ry + 1 + q * 0.7;
        if (q < 5) for (let i = 0; i < 160; i++) { const w = i / 160 * Math.PI * 2; if (Math.floor(i / 8) % 2 && q > 0) continue; if (q > 2 && i % 8 > 3) continue; g.fillStyle = q < 2 ? F.weiss : F.blau; g.fillRect(Math.round(mx + Math.cos(w) * a), Math.round(my + Math.sin(w) * b), q < 2 ? 2 : 1, q < 2 ? 2 : 1); }
        for (const t of tropfen) { if (q > 5 && (t.v & 1)) continue; const d = 1 + t.v * q / 9; g.fillStyle = q < 5 ? F.weiss : F.eis; g.fillRect(Math.round(mx + Math.cos(t.w) * (rx + d)), Math.round(my + Math.sin(t.w) * (ry + d) + q * q * 0.05), q < 4 ? 2 : 1, q < 4 ? 2 : 1); }
        return;
      }
      const q = Math.floor((jetzt - B.auf) / BILD), f = q < GROSS.length ? GROSS[q] : 1;
      const h = B.hit ? Math.floor((jetzt - B.hit) / BILD) : 99, delle = DELLE[h] || [1, 1, 0], my = my0 - oben * delle[2];   // Delle: gestaucht und vom Einschlag weggedrückt
      const a = rx * f * delle[0] + 0.4, b = ry * f * delle[1] + 0.4, ai = a - 2, bi = b - 2, glanz = ((q - 5) % 34) / 20;   // Glanzstreifen: 20 Bilder Lauf, 14 Bilder Pause
      for (let y = Math.max(0, Math.floor(my - b)); y <= Math.min(gh - 1, my + b); y++) for (let x = Math.max(0, Math.floor(mx - a)); x <= Math.min(gw - 1, mx + a); x++) {
        const dx = x - mx, dy = y - my, d = dx * dx / (a * a) + dy * dy / (b * b);
        if (d > 1) continue;
        const innen = dx * dx / (ai * ai) + dy * dy / (bi * bi);
        let farbe = null;
        if (innen >= 1) farbe = F.weiss;                                                       // deckend weißer Rand (2 Zellen)
        else if (h < 11) {                                                                     // Einschlag: Aufblitzen, dann zwei Wellen vom Einschlagpunkt über die ganze Haut
          const w = Math.hypot(x - PX, y - PY), R = 3 + h * 5;
          if (Math.abs(w - R) < 1.6) farbe = F.weiss;
          else if (h > 1 && Math.abs(w - R + 9) < 1.3) farbe = dicht(x, y, 0.75) ? F.eis : null;
          else if (w < R && dicht(x, y, h < 2 ? 0.9 : h < 4 ? 0.55 : innen > 0.86 ? 0.5 : 0.25)) farbe = h < 3 ? F.weiss : F.blau;
          else if (dicht(x, y, innen > 0.86 ? 0.5 : 0.2)) farbe = F.blau;
        } else {
          const u = (dx / a + dy / b * 0.6 + 1.3) / 2.6;                                       // 0 links oben … 1 rechts unten
          if (q >= 5 && glanz <= 1 && Math.abs(u - (glanz * 1.3 - 0.15)) < 0.05) farbe = dicht(x, y, 0.75) ? F.weiss : null;
          else if (q >= 5 && glanz <= 1 && Math.abs(u - (glanz * 1.3 - 0.26)) < 0.02) farbe = dicht(x, y, 0.6) ? F.weiss : null;
          const lx = dx / a + 0.48, ly = dy / b + 0.52;                                         // fester Lichtreflex links oben
          if (!farbe && innen > 0.5 && innen < 0.72 && lx * lx + ly * ly < 0.075) farbe = F.weiss;
          if (!farbe && dicht(x, y, innen > 0.86 ? 0.5 : innen > 0.62 ? 0.25 : 0.125)) farbe = innen > 0.86 ? F.eis : F.blau;
        }
        if (farbe) { g.fillStyle = farbe; g.fillRect(x, y, 1, 1); }
      }
      if (h < 14) stern(h);
    };
    B.platzen = () => { if (!B.zu) B.zu = performance.now(); };
    B.ende = () => { B.weg = true; c.remove(); };
    return B;
  }

  // ── Figur ─────────────────────────────────────────────────
  const platzVon = (el) => { const p = el._ppFigurPlatz; return p && p.isConnected ? p : null; };
  const kannFigur = (el) => !!(typeof ppFx27KannFigur === 'function' && ppFx27KannFigur(el));

  function figur(D) {
    const el = D.srcEl;
    if (!kannFigur(el)) return null;
    const cv = platzVon(el).querySelector('canvas.hero-idle-canvas'), holo = platzVon(el).querySelector('.hero-idle-holo'), fo = versatz();
    // Gemessen wird die RUHELAGE: nach einer Zielwahl taucht die Figur gerade erst wieder auf (`heroHoloAuftauchen`), mitten darin läge sie zu tief und wäre gestaucht
    const anim = holo && holo.style.animation;
    if (holo) holo.style.animation = 'none';
    const r = cv.getBoundingClientRect();
    if (holo) holo.style.animation = anim;
    if (!(cv.width > 0 && r.width > 4)) return null;
    const px = r.width / cv.width, fw = cv.width, fh = cv.height, q = lage(el), heim = { x: r.left + fo.dx, y: r.top + fo.dy };
    // Wegpunkte (linke obere Ecke der Figur); die Retterin hält neben dem Ziel, das Opfer deckt es ganz
    const punkte = [heim];
    let vor = { x: q.cx, y: q.cy };
    for (const z of D.zielEls) {
      const t = lage(z), dx = t.cx - vor.x, dy = t.cy - vor.y, len = Math.hypot(dx, dy) || 1, kurz = D.art === 'opfer' ? 0 : Math.min(len * 0.45, t.w * 0.9);
      punkte.push({ x: heim.x + t.cx - dx / len * kurz - q.cx, y: heim.y + t.cy - dy / len * kurz - q.cy });
      vor = { x: t.cx, y: t.cy };
    }
    const rand = 16 * px, hoch = 30 * px;
    const alle = D.ab ? [...punkte, D.ab] : punkte;
    const x0 = Math.min(...alle.map(p => p.x)) - rand, y0 = Math.min(...alle.map(p => p.y)) - hoch;
    const gw = Math.ceil((Math.max(...alle.map(p => p.x)) + r.width + rand - x0) / px), gh = Math.ceil((Math.max(...alle.map(p => p.y)) + r.height + rand - y0) / px);
    const { c, g } = leinwand(schicht('pp-fx140-figur', 10090), x0, y0, gw, gh, px);
    const zell = punkte.map(p => ({ x: (p.x - x0) / px, y: (p.y - y0) / px }));
    const ab = D.ab ? { x: (D.ab.x - x0) / px, y: (D.ab.y - y0) / px } : zell[0];   // Folgetreffer: Start dort, wo sie gerade ist
    // Fußlinie: unterstes deckendes Pixel des Sprites (Drehpunkt der Stauchung)
    const tmp = document.createElement('canvas'); tmp.width = fw; tmp.height = fh;
    const tg = tmp.getContext('2d', { willReadFrequently: false }); tg.imageSmoothingEnabled = false;
    const eintrag = platzVon(el)._ppEintrag, fuss = eintrag && eintrag.meta && Number.isFinite(eintrag.meta.footY) ? eintrag.meta.footY : fh - 1;
    let versteckt = null, alteVis = '';
    const verbergen = () => {
      const p = platzVon(el);
      if (p === versteckt && (!p || p.style.visibility === 'hidden')) return;
      if (versteckt && versteckt !== p) versteckt.style.visibility = alteVis;
      if (p) { if (p !== versteckt) alteVis = p.style.visibility === 'hidden' ? '' : p.style.visibility; p.style.visibility = 'hidden'; }
      versteckt = p;
    };
    const zeigen = () => { if (versteckt) versteckt.style.visibility = alteVis; versteckt = null; };
    el._ppRammt = (el._ppRammt || 0) + 1;
    if (root.HeroIdleAnims && root.HeroIdleAnims.markiere) root.HeroIdleAnims.markiere();
    const G = { x: ab.x, y: ab.y, ab, zell, hist: [], teile: [], px, x0, y0 };
    /** Silhouette der Figur in einer Farbe, im Raster ausgedünnt (`d` = Dichte). */
    const silhouette = (quelle, farbe, d, versatzBild) => {
      tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, fw, fh); tg.drawImage(quelle, 0, 0, fw, fh);
      tg.globalCompositeOperation = 'source-in'; tg.fillStyle = farbe; tg.fillRect(0, 0, fw, fh);
      if (d < 1) { tg.globalCompositeOperation = 'destination-in'; tg.fillStyle = muster(d, versatzBild); tg.fillRect(0, 0, fw, fh); }
      tg.globalCompositeOperation = 'source-over';
      return tmp;
    };
    const MUSTER = new Map();
    const muster = (d, v) => {
      const k = Math.round(d * 16) + '|' + v; if (MUSTER.has(k)) return MUSTER.get(k);
      const m = document.createElement('canvas'); m.width = m.height = 4; const mg = m.getContext('2d'); mg.fillStyle = '#ffffff';
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (dicht(x + v, y, d)) mg.fillRect(x, y, 1, 1);
      const p = tg.createPattern(m, 'repeat'); MUSTER.set(k, p); return p;
    };
    const mal = (bild, x, y, sx, sy) => { const w = Math.round(fw * sx), h = Math.round(fh * sy); g.drawImage(bild, Math.round(x + (fw - w) / 2), Math.round(y + fuss - fuss * sy), w, h); };
    const funke = (n, farben, streu, auf) => { for (let i = 0; i < n; i++) G.teile.push({ x: G.x + fw / 2 + (Math.random() - 0.5) * fw * 0.5, y: G.y + fuss - Math.random() * fh * 0.4, vx: (Math.random() - 0.5) * streu, vy: -Math.random() * auf, l: 6 + (Math.random() * 7 | 0), f: farben[Math.random() * farben.length | 0], s: Math.random() < 0.4 ? 2 : 1 }); };
    /** Ein Bild. z = { x, y, sx, sy, fahrt, geister, funken, dx, ton: Farbe der Silhouette, deckung } */
    G.pose = (z) => {
      verbergen();
      const p = platzVon(el), q2 = p && p.querySelector('canvas.hero-idle-canvas');
      if (q2 && q2.width === fw) G.quelle = q2;
      if (!G.quelle) return;
      g.clearRect(0, 0, gw, gh);
      G.x = z.x; G.y = z.y;
      G.hist.unshift({ x: z.x, y: z.y }); G.hist.length = Math.min(G.hist.length, 9);
      if (z.geister) for (let i = 4; i >= 1; i--) {
        const h = G.hist[i * 2 - 1]; if (!h || Math.hypot(h.x - z.x, h.y - z.y) < 3) continue;
        mal(silhouette(G.quelle, [F.creme, F.gelb, F.orange, F.orange][i - 1], 0.62 - i * 0.11, i), h.x, h.y, z.sx, z.sy);
      }
      if (z.funken) funke(z.funken, [F.gelb, F.creme, F.orange], 1.2, 0.9);
      for (const t of G.teile) { t.x += t.vx; t.y += t.vy; t.vy += 0.09; t.l--; if (t.l > 2 || t.l & 1) { g.fillStyle = t.f; g.fillRect(Math.round(t.x), Math.round(t.y), t.s, t.s); } }
      G.teile = G.teile.filter(t => t.l > 0);
      const d = z.deckung == null ? 1 : z.deckung;
      if (z.ton) mal(silhouette(G.quelle, z.ton, 1, 0), z.x + (z.dx || 0), z.y, z.sx, z.sy);
      else if (d >= 1) mal(G.quelle, z.x + (z.dx || 0), z.y, z.sx, z.sy);
      else if (d > 0) { tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, fw, fh); tg.drawImage(G.quelle, 0, 0, fw, fh); tg.globalCompositeOperation = 'destination-in'; tg.fillStyle = muster(d, 0); tg.fillRect(0, 0, fw, fh); tg.globalCompositeOperation = 'source-over'; mal(tmp, z.x, z.y, z.sx, z.sy); }
    };
    G.staub = (n) => { for (let i = 0; i < n; i++) G.teile.push({ x: G.x + fw / 2 + (i / n - 0.5) * fw * 0.5, y: G.y + fuss, vx: (i / n - 0.5) * 2.6, vy: -0.3 - Math.random() * 0.6, l: 7 + (i % 5), f: [F.creme, F.grau, F.eis][i % 3], s: i % 2 ? 2 : 1 }); };
    /** Wo steht die Figur gerade (Feldkoordinaten)? Schadenszahl und HP-Balken richten sich danach. */
    G.ort = () => ({ cx: x0 + (G.x + fw / 2) * px, top: y0 + (G.y + Math.max(0, fuss - fh * 0.72)) * px });
    G.stelle = () => ({ x: x0 + G.x * px, y: y0 + G.y * px });
    G.ende = () => { zeigen(); c.remove(); el._ppRammt = Math.max(0, (el._ppRammt || 1) - 1); if (root.HeroIdleAnims && root.HeroIdleAnims.markiere) root.HeroIdleAnims.markiere(); };
    return G;
  }

  // ── Ablauf ────────────────────────────────────────────────
  /** o = { id, art, srcEl, zielEls, flug, weiter }. Gibt { figur: bool } oder false (nicht möglich) zurück. */
  function start(o) {
    try {
      if (root._playAnimations === false || !o.srcEl || !(o.warten || (o.zielEls || []).length) || document.hidden) return false;
      let ab = null; const alte = [];
      for (const alt of DASH.values()) if (alt.srcEl === o.srcEl) { if (alt.G && !alt.warten && !alt.tot) ab = alt.G.stelle(); alte.push(...alt.blasen.filter(b => !b.weg)); alt.blasen = []; alt.schluss(); }   // Folgetreffer: ihre bisherigen Blasen platzen, während sie weiterfliegt
      const D = { ...o, ab: ab && !o.warten ? ab : null, blasen: alte, t0: performance.now(), zu: 0, hit: 0, prall: 0, fertig: false };
      alte.forEach(b => { if (!b.hit) b.platzen(); else setTimeout(b.platzen, Math.max(0, 330 - (performance.now() - b.hit))); });   // erst den Einschlag ausspielen
      const G = D.G = figur(D);
      if (!G && o.art === 'opfer') return false;
      if (!G && o.warten) return false;
      const flug = o.flug || 200, weiter = o.weiter || 140, HOCKE = o.art === 'opfer' ? 66 : 33, n = o.zielEls.length;
      const an = o.zielEls.map((_, i) => flug + i * weiter);
      const sound = G ? 1 : 0;
      if (sound && !o.warten) ton('attack_ram', 0.8, 1.1);
      if (o.art === 'schild') an.forEach((t, i) => { ton('buff', 0.55, 1.35 + i * 0.08, t - 40); ton('booster_glitter', 0.4, 1.2, t + 160); }); else ton('footstep', 0.7, 0.8, flug);
      if (o.art === 'opfer') o.srcEl._ppFx140Ort = G.ort;
      D.schluss = () => {
        if (D.fertig) return;
        D.fertig = true; DASH.delete(D.id);
        if (o.srcEl._ppFx140Ort === (G && G.ort)) delete o.srcEl._ppFx140Ort;
        if (o.srcEl._ppFx140 === D) delete o.srcEl._ppFx140;
        D.blasen.forEach(b => b.ende());
        if (G) G.ende();
      };
      o.srcEl._ppFx140 = D;
      DASH.set(D.id, D);
      let letzt = -1, gelandet = 0, heimStaub = false;
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      const schritt = () => {
        if (D.fertig) return;
        const jetzt = performance.now(), nr = Math.floor(jetzt / BILD);
        if (nr !== letzt) {
          letzt = nr;
          try { bild(jetzt); } catch (e) { D.schluss(); return; }
          if (D.fertig) return;
        }
        raf(schritt);
      };
      const bild = (jetzt) => {
        const t = jetzt - D.t0;
        if (!o.srcEl.isConnected) return D.schluss();
        if (t > NETZ_MS && !D.zu) { D.zu = jetzt; D.rueck = 750; }
        while (gelandet < n && t >= an[gelandet] - 40) { if (o.art === 'schild' && !D.zu) D.blasen.push(blase(o.zielEls[gelandet], o.srcEl)); gelandet++; }
        D.blasen.forEach(b => { if (!b.weg) b.tick(jetzt); });
        if (!G) { if (D.zu && D.blasen.every(b => b.weg)) D.schluss(); return; }
        const Z = G.zell;
        if (o.warten) return t > 3500 ? D.schluss() : G.pose({ x: Z[0].x, y: Z[0].y, sx: 1, sy: 1 });   // steht daheim VOR der Karteneinblendung, bis der Dash sie ablöst
        if (D.zu) {
          const u = k01((jetzt - D.zu) / D.rueck);
          if (D.tot) { const q = Math.floor((jetzt - D.zu) / BILD); if (q >= 10) return D.schluss(); return G.pose({ x: D.von.x, y: D.von.y, sx: 1, sy: 1, deckung: 1 - q / 10, funken: q < 6 ? 2 : 0 }); }
          if (u >= 1) return (document.querySelector('.card-reveal-stack > *') && jetzt - D.zu < 5000) ? G.pose({ x: Z[0].x, y: Z[0].y, sx: 1, sy: 1 }) : D.schluss();   // daheim: vor der Karteneinblendung, solange sie steht
          const e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), hoch = Math.sin(Math.PI * e) * Math.min(20, 6 + Math.hypot(Z[0].x - D.von.x, Z[0].y - D.von.y) * 0.12);
          if (u > 0.93 && !heimStaub) { heimStaub = true; G.staub(8); }
          return G.pose({ x: D.von.x + (Z[0].x - D.von.x) * e, y: D.von.y + (Z[0].y - D.von.y) * e - hoch, sx: u > 0.94 ? 1.08 : 1, sy: u > 0.94 ? 0.92 : 1, funken: (nrGerade(jetzt) && u < 0.9) ? 1 : 0 });
        }
        if (t < HOCKE) return G.pose({ x: G.ab.x, y: G.ab.y, sx: 1.12, sy: 0.86 });
        const i = an.findIndex(a => t < a);
        if (i >= 0) {
          const ab = i ? an[i - 1] : HOCKE, u = k01((t - ab) / (an[i] - ab)), e = 1 - Math.pow(1 - u, 1.7), A = i ? Z[i] : G.ab;
          if (t - HOCKE < BILD * 1.5 && !G.los) { G.los = true; G.staub(12); }
          return G.pose({ x: A.x + (Z[i + 1].x - A.x) * e, y: A.y + (Z[i + 1].y - A.y) * e, sx: u > 0.9 ? 1 : 1.14, sy: u > 0.9 ? 1 : 0.92, geister: true, funken: 3 });
        }
        const P = Z[n], q = Math.floor((t - an[n - 1]) / BILD);
        if (!G.da) { G.da = true; G.staub(12); }
        const h = D.hit ? Math.floor((jetzt - D.hit) / BILD) : 99;
        if (h < 9) return G.pose({ x: P.x, y: P.y, sx: h < 2 ? 1.12 : 1, sy: h < 2 ? 0.88 : 1, dx: [3, -3, 3, -2, 2, -2, 1, -1, 0][h], ton: h === 0 || h === 2 ? F.weiss : h === 1 || h === 3 ? F.rot : null });
        const pr = D.prall ? Math.floor((jetzt - D.prall) / BILD) : 99;
        if (pr < 6) return G.pose({ x: P.x, y: P.y, sx: pr < 2 ? 1.1 : 1, sy: pr < 2 ? 0.9 : 1, dx: [2, -2, 2, -1, 1, 0][pr] });   // sie stemmt sich gegen den Einschlag
        G.pose({ x: P.x, y: P.y, sx: [1.14, 1.08, 0.96, 1][Math.min(3, q)], sy: [0.86, 0.94, 1.05, 1][Math.min(3, q)], geister: q < 3 });
      };
      const nrGerade = (jetzt) => (Math.floor(jetzt / BILD) & 3) === 0;
      schritt();
      return { figur: !!G };
    } catch (e) { try { console.warn('ppFx140', e); } catch (e2) { /* still */ } return false; }
  }

  function ende(o) {
    const D = DASH.get(o.id);
    if (!D || D.zu) return;
    D.zu = performance.now(); D.rueck = o.rueck || 750; D.tot = !!o.tot;
    if (D.G) D.von = { x: D.G.x, y: D.G.y };
    if (D.blasen.length) { ton('pull_shatter', 0.35, 1.5); D.blasen.forEach(b => b.platzen()); }
    if (D.G && !D.tot) { ton('booster_card_whoosh', 0.5, 0.75, 40); ton('footstep', 0.5, 1, D.rueck - 40); }
    if (D.tot) ton('pull_crack', 0.4, 0.9);
  }

  /** Der Angriff schlägt ein und prallt an den Blasen dieses Dashs ab. */
  function prall(o) {
    const D = DASH.get(o.id);
    if (!D || D.zu) return;
    const da = D.blasen.filter(b => !b.zu && !b.weg);
    if (!da.length) return;
    D.prall = performance.now();
    da.forEach(b => b.prall());
    ton('heavy_impact', 0.5, 1.45); ton('negate', 0.35, 1.5, 30); ton('booster_glitter', 0.4, 1.5, 110);
  }

  root.ppFx140Dash = start;
  root.ppFx140Prall = prall;
  root.ppFx140Ende = ende;
  root.ppFx140Vor = (srcEl) => start({ id: 'vor', art: 'schild', warten: true, srcEl, zielEls: [] });
  /** Der Held dieser Zone steckt gerade am Platz eines anderen einen Treffer ein: die Kopie zuckt (statt der verborgenen Figur daheim). `true` = übernommen. */
  root.ppFx140Treffer = (el) => { const D = el && el._ppFx140; if (!D || D.art !== 'opfer' || D.zu || !D.G) return false; D.hit = performance.now(); return true; };
})(window);
