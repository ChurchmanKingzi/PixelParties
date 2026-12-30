// ═════════════════════════════════════════════════════════════════
//  app-fx-153 — Opfer-Auftritt: die Comic-Tafel vor jeder Beschwörung, für die Creatures geopfert wurden   (Pixelart, eine fensterfüllende Leinwand, 30 Hz; Bühne: app-fx-136)
//
//  Vorlage: die Tafel für Black-Thorn Dragon in Folge 5 der Videoserie (`cutin` in scripts/film/buehne/regie.js; Spielgestalter 31.12.2026: „actually cool. Bau die für alle Sacrifice-Beschwörungen … ein").
//  `ppFx153Opfer({ cardName, opfer, zoneEl, rechts })`  Ereignis `play_sacrifice_summon` (cards/effects/_opfer-auftritt.js: WANN sie kommt, entscheidet der Tribut-Stempel der Engine, keine Kartenliste).
//    Schräges Band mit Tempolinien in den Farben der Beschwörungsszene der Creature (app-fx-142), die Figur stürmt vom Rand herein (eigene Seite links, Gegner rechts), daneben Name und wer dafür ging.
//  PIXELGRÖSSE: das Band im Hero-Pixel, die Figur 2- bis 4-fach groß (ganzzahlig, wie im Film). `false` = keine Tafel (Animationen aus, Retro, reduzierte Bewegung) — die Creature landet dann wie bisher.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const St = root.ppFilmStift; if (!St) return;
  const { dz, kasten, flaeche, k01, lerp, rr, ri } = St;
  const DAUER = 1500, raus = (t) => 1 - (1 - t) ** 4;
  // Rampen, die als Bandfarbe zu grau oder zu bunt wären
  const STATT = { schwarz: 'lila', bunt: 'gold', asche: 'glut', weiss: 'eis', stein: 'erde' };

  // ── Schrift „Pixel Intv“, einmal je Zeichen gerastert (1 Schrift-Einheit = 1 Zelle), Versalhöhe Zeile 3 bis 9 ──
  const GLYPH = {}, WORT = {};
  function glyph(z) {
    if (GLYPH[z]) return GLYPH[z];
    const k = document.createElement('canvas'); k.width = 24; k.height = 14; const g = k.getContext('2d', { willReadFrequently: true });
    g.font = "10px 'Pixel Intv'"; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffffff'; g.fillText(z, 4, 10);
    const d = g.getImageData(0, 0, 24, 14).data, m = []; let a = 99, b = -1;
    for (let i = 0; i < 336; i++) if (d[i * 4 + 3] > 120) { const x = i % 24; m.push([x, (i / 24) | 0]); a = Math.min(a, x); b = Math.max(b, x); }
    return (GLYPH[z] = b < 0 ? { m: [], w: 3 } : { m: m.map(([x, y]) => [x - a, y]), w: b - a + 1 });
  }
  function wort(t) { if (WORT[t]) return WORT[t]; let X = 0; const m = []; for (const z of t) { const g = glyph(z); for (const [x, y] of g.m) m.push([X + x, y]); X += g.w + 1; } return (WORT[t] = { m, w: Math.max(0, X - 1) }); }
  /** Text mit linker (`al` 0) oder rechter (`al` 1) Kante bei x, Oberkante y, Stufe s; `schatten` = harter Umriss. */
  function schrift(c, t, x, y, s, farbe, schatten, al) {
    const W = wort(t), X = Math.round(x - W.w * s * (al || 0)), Y = Math.round(y);
    c.fillStyle = schatten; for (const [a, b] of W.m) for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1], [1, 2], [2, 2]]) c.fillRect(X + a * s + u, Y + b * s + v, s, s);
    c.fillStyle = farbe; for (const [a, b] of W.m) c.fillRect(X + a * s, Y + b * s, s, s);
  }
  const breite = (t, s) => wort(t).w * s;

  /** Wer dafür ging: ein oder zwei Namen, sonst die Zahl. */
  function zeile(opfer) {
    const N = (opfer || []).filter(Boolean); if (!N.length) return ['SACRIFICE SUMMON'];
    const Z = N.map((n) => String(n).toUpperCase()), kurz = N.length === 1 ? 'SACRIFICED A CREATURE' : `SACRIFICED ${N.length} CREATURES`;
    if (Z.length > 2) return [kurz]; const L = Z.length === 2 && Z[0] === Z[1] ? [`SACRIFICED 2× ${Z[0]}`] : [`SACRIFICED ${Z.join(' + ')}`];
    return [...L, kurz];
  }

  root.ppFx153Opfer = function (o) {
    try {
      if (!o || !o.cardName || !root.ppFilmBuehne) return false;
      const s = root.ppFilmBuehne(o.zoneEl, DAUER); if (!s) return false;
      const e = root.ppFx142 && root.ppFx142.KREATUR[o.cardName], R = root.ppFx141.R, r = R[STATT[e && e.r] || (e && e.r)] || R.lila;
      const W = s.W, H = s.H, M = Math.round(H / 2), dir = o.rechts ? -1 : 1, hoch = Math.round(Math.min(150, H * 0.44) / 2), schraeg = Math.round(Math.min(22, W * 0.035));
      // Figur: Blatt aus data/creature-animations (meist schon vorgeladen); fehlt sie, bleibt die Tafel bei Schrift und Linien
      let fig = null; const A = root.HeroIdleAnims; if (A) { const k = A.kreaturKey(o.cardName); fig = A.schonDa(k) || null; if (!fig) A.ladeKreaturListe().then(() => A.hole(k)).then((x) => { fig = x || null; }).catch(() => {}); }
      try { if (document.fonts && document.fonts.load) document.fonts.load("10px 'Pixel Intv'"); } catch (x) { /* Rückfallschrift */ }
      const platz = Math.round(W * 0.2), tx0 = Math.round(W * 0.36), rand = 10, LIM = W - tx0 - rand - schraeg;
      // Name so groß wie möglich: in einer Zeile oder am besten Wortabstand in zwei; ein Beiname („Foresta, the Guard“) entfällt nur, wenn der Rufname dadurch deutlich größer wird
      const voll = String(o.cardName).toUpperCase(), ruf = voll.split(',')[0].trim(), us = W >= 420 ? 2 : 1;
      const stufe = (Z) => [6, 5, 4, 3, 2].find((q) => Z.every((z) => breite(z, q) <= LIM) && Z.length * q * 9 + 12 * us < hoch * 1.5) || 0;
      const zwei = (t) => { const w = t.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const Z = [w.slice(0, i).join(' '), w.slice(i).join(' ')], b = Math.max(...Z.map((z) => breite(z, 1))); if (!best || b < best[1]) best = [Z, b]; } return best ? best[0] : [t]; };
      const besser = (A, B) => (stufe(B) > stufe(A) ? B : A), ganz = besser([voll], zwei(voll)), kurzN = besser([ruf], zwei(ruf)), name = stufe(kurzN) >= stufe(ganz) + 2 ? kurzN : ganz, ns = stufe(name) || 1;
      const sub = zeile(o.opfer), unter = sub.find((t) => breite(t, us) <= LIM) || sub[sub.length - 1], nb = Math.max(...name.map((z) => breite(z, ns)));
      const LINIEN = Array.from({ length: 46 }, () => [rr(0, W), rr(M - hoch, M + hoch), rr(30, 160), rr(1.2, 3.5), ri(1, 2)]);
      const kante = (y, d) => [[0, y + schraeg * dir], [W, y - schraeg * dir], [W, y - schraeg * dir + d], [0, y + schraeg * dir + d]];
      s.fx(DAUER, (c, p, t) => {
        const auf = t < 130 ? raus(t / 130) : t > DAUER - 130 ? 1 - (t - DAUER + 130) / 130 : 1, h = hoch * auf, weg = t > DAUER - 130 ? (t - DAUER + 130) / 130 : 0; if (h < 1) return;
        kasten(c, 0, 0, W, H, dz('#000000', 0.55 * auf));
        flaeche(c, [[0, M - h + schraeg * dir], [W, M - h - schraeg * dir], [W, M + h - schraeg * dir], [0, M + h + schraeg * dir]], r[5]);
        flaeche(c, [[0, M - h * 0.8 + schraeg * dir], [W, M - h * 0.8 - schraeg * dir], [W, M + h * 0.8 - schraeg * dir], [0, M + h * 0.8 + schraeg * dir]], dz(r[4], 0.5));
        // Tempolinien, nur innerhalb des Bandes
        c.fillStyle = r[3]; for (const [x, y, l, v, d] of LINIEN) { const X = ((x - dir * t * v) % (W + 200) + W + 200) % (W + 200) - 160, m = schraeg * dir * (1 - 2 * k01((X + l / 2) / W)); if (Math.abs(y - M) < h - 3) c.fillRect(Math.round(X), Math.round(y + m), Math.round(l), d); }
        for (const [q, f, d] of [[1, r[2], 4], [1.05, r[0], 2]]) for (const m of [-1, 1]) flaeche(c, kante(M + m * h * q, d), f);
        // Die Figur stürmt herein und schiebt sich dann langsam weiter
        if (fig && fig.img && auf > 0.2) {
          const m = fig.meta, fw = m.frameWidth, fh = m.frameHeight, sicht = fh - (m.padTop || 0) - (m.padBottom || 0), n = Math.max(1, Math.min(4, Math.floor(hoch * 2 * 0.98 / sicht), Math.floor(W * 0.36 / Math.max(1, fw - (m.padLeft || 0) - (m.padRight || 0))) || 1));
          const an = raus(k01((t - 60) / 260)), X = dir > 0 ? lerp(-fw * n, platz + t * 0.008, an) - weg * 200 : lerp(W + fw * n, W - platz - t * 0.008, an) + weg * 200, bild = Math.floor((t + 300) / (m.frameMs || 80)) % m.frames, quer = m.layout !== 'vertical';
          const x = Math.round(X - fw * n / 2), y = Math.round(M + schraeg * dir * (1 - 2 * k01(X / W)) + sicht * n / 2 - (fh - (m.padBottom || 0)) * n);
          c.imageSmoothingEnabled = false; c.drawImage(fig.img, quer ? bild * fw : 0, quer ? 0 : bild * fh, fw, fh, x, y, fw * n, fh * n);
        }
        // Name und Unterzeile
        const b = raus(k01((t - 150) / 260));
        if (t > 150 && !weg) {
          const x = dir > 0 ? lerp(W + 60, tx0, b) - t * 0.006 : lerp(-60 - nb, W - tx0, b) + t * 0.006, al = dir > 0 ? 0 : 1, my = M + schraeg * dir * (1 - 2 * k01((x + dir * nb / 2) / W)), zh = ns * 9, oben = Math.round(my - (name.length * zh + 11 * us) / 2);
          schrift(c, unter, x + 2 * dir, oben - 3 * us, us, r[1], '#000000', al); name.forEach((z, i) => schrift(c, z, x, oben + 11 * us - 3 * ns + i * zh, ns, '#ffffff', r[4], al));
          const L = Math.round(nb * b); kasten(c, dir > 0 ? x : x - L, oben + 11 * us + name.length * zh, L, 2, r[2]);
        }
        if (t < 70) kasten(c, 0, 0, W, H, dz('#ffffff', 0.8 * (1 - t / 90)));
      }, { z: 5 });
      // Aufreißen, Heranstürmen, Einschlag des Namens, Zuschlagen
      s.ton(0, 'pull_reveal', 0.45, 0.8); s.ton(0, 'elem_wind', 0.5, 1.3); s.ton(130, 'heavy_impact', 0.45, 1.1); s.ton(330, 'elem_dark', 0.35, 0.7); s.ton(DAUER - 150, 'booster_slide', 0.4, 0.8); s.ruck(130, 220, 2);
      return s.los();
    } catch (err) { return false; }
  };
  root.ppFx153Zeile = zeile;
})(window);
