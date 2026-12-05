// app-fx-83: Assault for Teocuilatl — sechs „Warrior of Teocuilatl“ stürmen aus der Surprise, umschwärmen die angreifende Creature und verschleppen dann deren Karte oder zwei Handkarten (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/assault-for-teocuilatl.js) schickt:
//   • `play_assault_swarm { phase: 'start', from: { owner, heroIdx }, target: { owner, heroIdx, zoneSlot } }` — die Krieger brechen aus der Surprise Zone (`from`) hervor, laufen zur Creature (`target`) und kreisen um sie,
//     solange die Auswahl des Gegners offen ist (Schwarm bleibt bis `end`, spätestens 30 s).
//   • `play_assault_swarm { phase: 'hand', handOwner }` — die Krieger laufen zur Hand des Gegners und warten dort, während er seine zwei Karten bestimmt.
//   • `play_pile_transfer { flightStyle: 'assault', from: 'support' | 'hand', to: 'discard' | 'deleted', … }` — die Engine schickt den ohnehin vorhandenen Abgangs-Flug (`_actionDestroyCardKern`, `actionPromptForceDiscard`);
//     `ppFx83Tragen` (Handler `onPileTransfer`, app-board.jsx) übernimmt ihn: Krieger heben die Karte auf und tragen sie zum Stapel (Creature: alle sechs, Handkarte: je drei). Gibt `null` zurück, wenn kein Schwarm läuft →
//     der Handler spielt den normalen Flug.
//   • `play_assault_swarm { phase: 'end' }` — die übrigen Krieger lösen sich auf (Schach-Dither). Getragene Karten werden noch zu Ende gebracht.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppFxZelle` am Ziel); die Figur ist das Creature-Sheet `data/creature-animations/warrior-of-teocuilatl` (30×36, Idle-Schleife), ein Leinwandpixel = ein Bildschirmpixel, die Figur wird ganzzahlig
//  um S vergrößert (`imageSmoothingEnabled = false`), alle Positionen rasten auf S. Kein Drehen, kein Alpha: Erscheinen/Auflösen im Schachbrett-Dither (zwei Stufen). Eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Rückfall (Animationen aus, Retro, `__ppFxAlt`, `__ppFx83Aus`, Sheet nicht geladen, Geometrie fehlt): Funktionen geben null/false zurück; der Server wartet trotzdem dieselbe Zeit.
//  Zeiten (ms): Aufbruch je Krieger 90 ms versetzt, Lauf zur Creature 600 ms; Hand: 700 ms + 60 ms je Krieger; Tragen: Aufnehmen 200 ms, Weg 700–1500 ms (nach Strecke), danach Auflösen 200 ms.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const KR_NAME = 'Warrior of Teocuilatl';
  const N = 6, TAKT = 1000 / 30;
  const RAUS_MS = 600, RAUS_VERSATZ = 90, HAND_MS = 700, HAND_VERSATZ = 60, AUFNEHMEN_MS = 200, AUFLOESEN_MS = 200, MAX_MS = 30000;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const glatt = (u) => { u = k01(u); return u * u * (3 - 2 * u); };
  const rd = Math.round;
  let SW = null;                                              // laufender Schwarm
  /** Klang nach `ms` ms (ohne Sammelkategorie, jeder Aufruf spielt): Klänge der Animation hängen an ihren Bildzeitpunkten. */
  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  const RASTER = {};
  function raster(g, phase) {
    if (!RASTER[phase]) {
      const c = document.createElement('canvas'); c.width = 2; c.height = 2;
      const h = c.getContext('2d'); h.fillStyle = '#000';
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) if (((x + y + phase) & 1)) h.fillRect(x, y, 1, 1);
      RASTER[phase] = g.createPattern(c, 'repeat');
    }
    return RASTER[phase];
  }

  function erlaubt() {
    return !(root.__ppFx83Aus || root.__ppFxAlt || root._playAnimations === false || !root.HeroIdleAnims);
  }
  function sheet() {
    const H = root.HeroIdleAnims;
    const key = H.kreaturKey(KR_NAME);
    return { key, ein: H.schonDa(key) };
  }
  root.ppFx83Moeglich = () => { try { return erlaubt() && !!SW && SW.bereit && !SW.beendet; } catch (e) { return false; } };
  root.PP_FX83_TRAG_MS = 1500 + AUFNEHMEN_MS + AUFLOESEN_MS;

  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };

  function aufraeumen() {
    if (!SW) return;
    const s = SW; SW = null;
    s.beendet = true; s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    try { s.cvs.remove(); } catch (e) { /* weg */ }
  }

  /** Schwarm starten: `{ srcEl: Surprise Zone, tgtEl: Zone der Creature }`. Lädt das Sheet bei Bedarf nach (die Krieger erscheinen dann etwas später). */
  root.ppFx83Schwarm = function (o) {
    try {
      if (!erlaubt() || !o || !o.srcEl || !o.tgtEl) return false;
      if (SW) aufraeumen();
      const { key, ein } = sheet();
      const sw = SW = { bereit: false, beendet: false, tot: false, o, krieger: [], jobs: [] };
      const starten = (e) => {
        if (sw.tot || SW !== sw || !e || !e.meta || !e.img) return;
        const { meta, img } = e;
        const fw = meta.frameWidth, fh = meta.frameHeight, frames = Math.max(1, meta.frames | 0), ms = Math.max(16, Number(meta.frameMs) || 75), vert = meta.layout === 'vertical';
        const sr = mitte(o.srcEl), tr = mitte(o.tgtEl);
        const S = Math.max(2, Math.round(root.ppFxZelle ? root.ppFxZelle(o.tgtEl, tr.w) : 3));
        const fuss = Number.isFinite(meta.footY) ? meta.footY : fh - (meta.padBottom || 0), ax = Number.isFinite(meta.anchorX) ? meta.anchorX : (Number.isFinite(meta.faceX) ? meta.faceX : fw / 2);
        const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
        const cvs = document.createElement('canvas');
        cvs.width = W; cvs.height = Hh;
        cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
        cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
        document.body.appendChild(cvs);
        const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
        const tmp = document.createElement('canvas'); tmp.width = fw; tmp.height = fh;
        const tg = tmp.getContext('2d'); tg.imageSmoothingEnabled = false;
        Object.assign(sw, {
          cvs, g, tmp, tg, W, Hh, S, fw, fh, frames, ms, vert, img, fuss, ax, t0: performance.now(),
          ring: { x: tr.x, y: tr.y + tr.h * 0.28, rx: Math.max(tr.w * 0.85, fw * S * 0.9), ry: Math.max(tr.h * 0.3, 7 * S) },
          ursprung: { x: sr.x, y: sr.y + sr.h * 0.3 },
        });
        for (let i = 0; i < N; i++) {
          sw.krieger.push({ i, a0: (i / N) * Math.PI * 2, f0: Math.floor(Math.random() * frames), modus: 'raus', m0: sw.t0 + i * RAUS_VERSATZ, lx: sw.ursprung.x, ly: sw.ursprung.y, flip: !!(i & 1), job: null });
        }
        sw.bereit = true;
        // Klang: dunkles Raunen aus der Surprise, die Krieger stürmen nacheinander los (Laufschritte + Speerklirren), dann umkreisen sie die Creature (Wind).
        klang('elem_dark', { rate: 1.25, volume: 0.45 }, 0);
        for (let i = 0; i < N; i++) klang('attack_ram', { rate: 1.7 + (i % 3) * 0.12, volume: 0.22 }, i * RAUS_VERSATZ);
        klang('slash', { rate: 1.9, volume: 0.35 }, RAUS_MS * 0.8);
        klang('elem_wind', { rate: 1.05, volume: 0.22 }, RAUS_MS + N * RAUS_VERSATZ * 0.5);
        klang('elem_wind', { rate: 1.2, volume: 0.18 }, RAUS_MS + N * RAUS_VERSATZ * 0.5 + 900);
        sw.sicher = setTimeout(() => { sw.beendet = true; for (const w of sw.krieger) if (w.modus !== 'weg') { w.modus = 'weg'; w.m0 = performance.now(); w.job = null; } }, MAX_MS);
        const raf = root.ppTaktRaf || root.requestAnimationFrame;
        let nr = -1;
        const schritt = () => {
          if (sw.tot) return;
          const jetzt = performance.now(), n = Math.floor(jetzt / TAKT);
          if (n !== nr) { nr = n; try { zeichne(sw, jetzt); } catch (err) { aufraeumen(); return; } }
          raf(schritt);
        };
        schritt();
      };
      if (ein && ein.meta && ein.img) starten(ein);
      else Promise.resolve(root.HeroIdleAnims.hole(key)).then(starten).catch(() => { if (SW === sw) aufraeumen(); });
      return true;
    } catch (err) { aufraeumen(); return false; }
  };

  /** Die Krieger laufen zur Hand (`handEl`) und warten dort. */
  root.ppFx83ZurHand = function (o) {
    try {
      const sw = SW;
      if (!sw || !sw.bereit || !o || !o.handEl) return false;
      const hr = mitte(o.handEl), jetzt = performance.now();
      sw.hand = { x: hr.x, y: hr.t + hr.h * 0.35 };
      for (let i = 0; i < N; i++) klang('attack_ram', { rate: 1.6 + (i % 3) * 0.1, volume: 0.2 }, i * HAND_VERSATZ);
      klang('ping', { rate: 0.7, volume: 0.4 }, HAND_MS + (N - 1) * HAND_VERSATZ * 0.6);   // Ankunft an der Hand: sie ziehen die Speere

      sw.krieger.forEach((w, i) => {
        if (w.modus === 'weg' || w.job) return;
        w.modus = 'hand'; w.m0 = jetzt + i * HAND_VERSATZ; w.von = { x: w.lx, y: w.ly };
        w.nach = { x: sw.hand.x + (i - (N - 1) / 2) * sw.fw * sw.S * 0.8, y: sw.hand.y + (i & 1) * sw.S * 3 };
      });
      return true;
    } catch (err) { return false; }
  };

  /** Ende: die nicht tragenden Krieger lösen sich nacheinander auf; Träger bringen ihre Karte noch zu Ende. */
  root.ppFx83Ende = function () {
    const sw = SW;
    if (!sw) return;
    sw.beendet = true;
    const jetzt = performance.now();
    if (sw.krieger.some(w => !w.job && w.modus !== 'weg')) klang('status_remove', { rate: 1.3, volume: 0.45 }, 0);   // Auflösen
    sw.krieger.forEach((w, i) => { if (w.job || w.modus === 'weg') return; w.modus = 'weg'; w.m0 = jetzt + i * 50; });
  };

  /**
   * Eine Karte (Brett-Creature oder Handkarte) wird von Kriegern zum Stapel getragen. `o`: { srcEl, tgtEl, cardName, from, delayMs }.
   * Gibt `{ landungMs }` zurück (Zeit bis die Karte am Stapel liegt, ab Ereignis) oder `null` (kein Schwarm → normaler Flug).
   */
  root.ppFx83Tragen = function (o) {
    try {
      const sw = SW;
      if (!sw || !sw.bereit || sw.tot || !o || !o.srcEl || !o.tgtEl) return null;
      const frei = sw.krieger.filter(w => w.modus !== 'weg' && !w.job);
      const wieviele = o.from === 'support' ? N : 3;
      const traeger = frei.slice(0, Math.min(wieviele, frei.length));
      if (!traeger.length) return null;
      const sr = mitte(o.srcEl), tr = mitte(o.tgtEl), dist = Math.hypot(tr.x - sr.x, tr.y - sr.y);
      const dauer = Math.round(Math.max(700, Math.min(1500, 500 + dist * 0.9)) / TAKT) * TAKT;
      const img = new Image();
      const url = o.cardName && root.cardImageUrl ? root.cardImageUrl(o.cardName) : null;
      if (url) img.src = url;
      const cw = Math.max(24, rd(sr.w)), ch = Math.max(32, rd(sr.h));
      const start = performance.now() + (o.delayMs || 0);
      const job = { t0: start, dauer, sx: sr.x, sy: sr.y, tx: tr.x, ty: tr.y, cw, ch, img, bereit: false, traeger };
      img.onload = () => { job.bereit = true; };
      if (img.complete && img.naturalWidth) job.bereit = true;
      traeger.forEach((w, k) => { w.job = job; w.modus = 'trage'; w.k = k; w.von = { x: w.lx, y: w.ly }; });
      sw.jobs.push(job);
      // Klang: Aufheben (Karte), Schritte der Träger, Ablegen auf dem Stapel, Auflösen. Eine fallende Creature bekommt dazu ihren Untergangsklang.
      const d0 = o.delayMs || 0, land = d0 + AUFNEHMEN_MS + dauer;
      if (o.from === 'support') klang('creature_destroyed', { volume: 0.55 }, d0);
      else klang('draw', { rate: 0.8, volume: 0.6 }, d0);
      klang('slash', { rate: 1.6, volume: 0.3 }, d0 + 60);
      for (let k = 0; k < 3; k++) klang('attack_ram', { rate: 1.9, volume: 0.16 }, d0 + AUFNEHMEN_MS + Math.round(dauer * (0.2 + 0.25 * k)));
      klang('discard', { volume: 0.8 }, land);
      klang('status_remove', { rate: 1.4, volume: 0.35 }, land + 60);
      return { landungMs: (o.delayMs || 0) + AUFNEHMEN_MS + dauer };
    } catch (err) { return null; }
  };

  function ringPos(sw, w, t) {
    const a = w.a0 + (t - sw.t0) * (Math.PI * 2 / 1700);
    return { x: sw.ring.x + Math.cos(a) * sw.ring.rx, y: sw.ring.y + Math.sin(a) * sw.ring.ry };
  }

  /** Mittelpunkt der getragenen Karte zur Zeit t (Bogen über dem Weg, ganze Pixel). */
  function kartePos(sw, job, t) {
    const u = glatt((t - job.t0 - AUFNEHMEN_MS) / job.dauer);
    const dist = Math.hypot(job.tx - job.sx, job.ty - job.sy), bogen = Math.min(60, dist * 0.12) * Math.sin(Math.PI * u);
    return { x: job.sx + (job.tx - job.sx) * u, y: job.sy + (job.ty - job.sy) * u - bogen, u };
  }

  /** Halteplatz des Trägers k neben der Karte (Fußpunkt). */
  function halte(sw, job, w, c) {
    const S = sw.S, seite = (w.k & 1) ? 1 : -1, reihe = w.k >> 1;
    return { x: c.x + seite * (job.cw / 2 + sw.fw * S * 0.28 + (reihe & 1) * S * 2), y: c.y + job.ch * 0.42 - reihe * sw.fh * S * 0.26 };
  }

  function zeichne(sw, t) {
    const { g, S, fw, fh } = sw;
    g.clearRect(0, 0, sw.W, sw.Hh);
    const zeichnen = [];
    let lebende = 0;
    for (const w of sw.krieger) {
      if (w.modus === 'tot') continue;
      let p = null, dith = 0, sichtbar = true, bob = 0;
      if (w.modus === 'raus') {
        const u = (t - w.m0) / RAUS_MS;
        if (t < w.m0) sichtbar = false;
        else {
          const r = ringPos(sw, w, t), e = glatt(u);
          p = { x: sw.ursprung.x + (r.x - sw.ursprung.x) * e, y: sw.ursprung.y + (r.y - sw.ursprung.y) * e - Math.sin(Math.PI * k01(u)) * S * 6 };
          if (t - w.m0 < TAKT * 2) dith = 1;
          if (u >= 1) w.modus = 'kreisen';
          bob = (Math.floor(t / 66) & 1) ? S : 0;
        }
      } else if (w.modus === 'kreisen') {
        p = ringPos(sw, w, t); bob = (Math.floor(t / 66) & 1) ? S : 0;
      } else if (w.modus === 'hand') {
        const u = (t - w.m0) / (HAND_MS);
        if (t < w.m0) p = { x: w.von.x, y: w.von.y };
        else {
          const e = glatt(u);
          p = { x: w.von.x + (w.nach.x - w.von.x) * e, y: w.von.y + (w.nach.y - w.von.y) * e };
          if (u < 1) bob = (Math.floor(t / 66) & 1) ? S : 0; else w.modus = 'warten';
        }
      } else if (w.modus === 'warten') {
        p = { x: w.nach.x, y: w.nach.y + ((Math.floor(t / 400) + w.i) & 1 ? 0 : -S) };
      } else if (w.modus === 'trage') {
        const job = w.job;
        if (!job) { w.modus = 'weg'; w.m0 = t; p = { x: w.lx, y: w.ly }; }
        else {
          const c0 = kartePos(sw, job, Math.max(t, job.t0 + AUFNEHMEN_MS));
          const ziel = halte(sw, job, w, c0);
          if (t < job.t0) p = { x: w.von.x, y: w.von.y };
          else if (t < job.t0 + AUFNEHMEN_MS) { const e = glatt((t - job.t0) / AUFNEHMEN_MS); const z0 = halte(sw, job, w, { x: job.sx, y: job.sy }); p = { x: w.von.x + (z0.x - w.von.x) * e, y: w.von.y + (z0.y - w.von.y) * e }; bob = 0; }
          else { p = ziel; bob = (Math.floor(t / 66) & 1) ? S : 0; }
          if (t >= job.t0 + AUFNEHMEN_MS + job.dauer) { w.modus = 'weg'; w.m0 = t; w.job = null; if (!job.fertig) { job.fertig = true; } p = ziel; bob = 0; }
        }
      }
      if (w.modus === 'weg') {
        if (!p) p = { x: w.lx, y: w.ly };
        const a = t - w.m0;
        if (a < 0) dith = 0; else if (a < AUFLOESEN_MS / 2) dith = 1; else if (a < AUFLOESEN_MS) dith = 2; else { w.modus = 'tot'; continue; }
      }
      lebende++;
      if (!p || !sichtbar) continue;
      const x = rd(p.x / S) * S, y = rd(p.y / S) * S - bob;
      if (Math.abs(x - w.lx) > S * 0.5) w.flip = x < w.lx;
      w.lx = x; w.ly = y + bob;
      zeichnen.push({ w, x, y, dith });
    }
    // Karten (hinter den Kriegern unterhalb der Mitte, vor denen oberhalb)
    const karten = [];
    for (const job of sw.jobs) {
      if (job.erledigt) continue;
      const jetzt = t;
      if (jetzt < job.t0) continue;
      if (jetzt >= job.t0 + AUFNEHMEN_MS + job.dauer) { job.erledigt = true; continue; }
      const c = kartePos(sw, job, Math.max(jetzt, job.t0 + AUFNEHMEN_MS));
      karten.push({ job, x: rd(c.x / S) * S, y: rd(c.y / S) * S });
    }
    const zeichneKarte = (k) => {
      const { job } = k, x0 = rd(k.x - job.cw / 2), y0 = rd(k.y - job.ch / 2);
      g.fillStyle = '#fffbd2'; g.fillRect(x0 - S, y0 - S, job.cw + 2 * S, job.ch + 2 * S);                      // harter Rahmen
      if (job.bereit) g.drawImage(job.img, 0, 0, job.img.naturalWidth, job.img.naturalHeight, x0, y0, job.cw, job.ch);
      else { g.fillStyle = '#12101f'; g.fillRect(x0, y0, job.cw, job.ch); }
    };
    const zeichneKrieger = (z) => {
      const { w, x, y, dith } = z;
      const f = (w.f0 + Math.floor(Math.max(0, t) / sw.ms)) % sw.frames;
      sw.tg.globalCompositeOperation = 'source-over'; sw.tg.clearRect(0, 0, fw, fh);
      sw.tg.drawImage(sw.img, sw.vert ? 0 : f * fw, sw.vert ? f * fh : 0, fw, fh, 0, 0, fw, fh);
      if (dith >= 1) { sw.tg.globalCompositeOperation = 'destination-out'; sw.tg.fillStyle = raster(sw.tg, 0); sw.tg.fillRect(0, 0, fw, fh); if (dith >= 2) { sw.tg.fillStyle = raster(sw.tg, 1); sw.tg.fillRect(0, 0, fw, fh); } }
      const left = x - sw.ax * S, top = y - sw.fuss * S;
      if (w.flip) { g.save(); g.translate(left + fw * S, 0); g.scale(-1, 1); g.drawImage(sw.tmp, 0, 0, fw, fh, 0, top, fw * S, fh * S); g.restore(); }
      else g.drawImage(sw.tmp, 0, 0, fw, fh, left, top, fw * S, fh * S);
    };
    zeichnen.sort((a, b) => a.y - b.y);
    // Krieger oberhalb ihrer Karte zuerst, dann die Karte, dann der Rest
    const kartenY = karten.length ? Math.min(...karten.map(k => k.y)) : Infinity;
    for (const z of zeichnen) if (z.w.job == null || z.y < kartenY) zeichneKrieger(z);
    for (const k of karten) zeichneKarte(k);
    for (const z of zeichnen) if (z.w.job != null && z.y >= kartenY) zeichneKrieger(z);
    // Ende: keine lebenden Krieger und keine laufenden Karten mehr
    if (!lebende && sw.beendet && !sw.jobs.some(j => !j.erledigt)) aufraeumen();
    else if (!lebende && !sw.jobs.some(j => !j.erledigt) && t - sw.t0 > 2000 && sw.krieger.every(w => w.modus === 'tot')) aufraeumen();
  }
})(window);
