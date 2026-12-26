// app-figur-schatten: Bodenschatten der Brettfiguren (Hero- und Creature-Idles)
//
// ═════════════════════════════════════════════════════════════════
//  Früher war der Schatten ein flacher CSS-Strich über 80 % der SPRITE-Breite — bei Flügeln, Flammen und breiten Waffen also hässlich gestreckt und oft
//  neben der Figur. Jetzt:
//    • Lage und Größe kommen aus dem Sheet: `data/figur-schatten.json` (vermessen von scripts/grafik/figur_schatten.py, Sonderfälle in
//      scripts/grafik/figur_schatten_hand.json), der Server hängt sie als `meta.schatten` an die Sheet-Angaben. Ellipsen stehen unter den FÜSSEN, mehrere
//      Körper (Weather Orchestra) haben mehrere, Schwebende einen gerasterten mit Abstand unter sich.
//    • Gemalt wird Pixelart im Raster der Figur (ein Leinwandpixel = ein Sprite-Pixel): voller Kern, Schachbrett-Rand, EINE Palettenfarbe, kein Alpha.
//    • Hüpft die Figur (`hub`: Ziffer je Bild), schrumpft der Schatten in bis zu drei Stufen; neu gemalt wird nur beim Stufenwechsel (sonst steht die Leinwand).
//  `schatten` = { teile: [[mitteX, mitteY, breite, höhe], …], schwebt?: 1, hub?: '0012…' }, alles in Frame-Pixeln des Sheets.
// ═════════════════════════════════════════════════════════════════
(function () {
  const FARBE = '#08060c';
  const SCHRUMPF = [1, 0.86, 0.74, 0.62];   // je Hub-Stufe

  /** Pixel einer Ellipse (Frame-Koordinaten): ruft setze(x, y). Schachbrett in Frame-Koordinaten, damit Nachbar-Ellipsen dasselbe Raster haben. */
  function ellipse(teil, schwebt, f, setze) {
    const [cx, cy] = teil, b = Math.max(3, teil[2] * f), h = Math.max(2, teil[3] * f), kern = schwebt ? 0.16 : 0.58;
    for (let y = Math.floor(cy - h / 2) - 1; y <= cy + h / 2 + 1; y++) {
      for (let x = Math.floor(cx - b / 2) - 1; x <= cx + b / 2 + 1; x++) {
        const qx = (x + 0.5 - cx) / (b / 2), qy = (y + 0.5 - cy) / (h / 2), q = qx * qx + qy * qy;
        if (q <= 1 && (q <= kern || !((x + y) & 1))) setze(x, y);
      }
    }
  }

  /** Rückfall ohne Vermessung (ganz neues Sheet, `npm test` meldet es): schmale Ellipse unter der Mitte der Figur. */
  function rueckfall(mitteX, fussY, breite) {
    const b = Math.max(8, Math.min(30, Math.round(breite * 0.5)));
    return { teile: [[mitteX, fussY - 0.5, b, Math.max(4, Math.round(b * 0.27))]] };
  }

  /** Umschließender Kasten aller Teile (ganze Frame-Pixel); null = kein Schatten. */
  function kasten(sch) {
    if (!sch || !Array.isArray(sch.teile) || !sch.teile.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [cx, cy, b, h] of sch.teile) {
      x0 = Math.min(x0, Math.floor(cx - b / 2)); x1 = Math.max(x1, Math.ceil(cx + b / 2));
      y0 = Math.min(y0, Math.floor(cy - h / 2)); y1 = Math.max(y1, Math.ceil(cy + h / 2));
    }
    return { x0, y0, w: x1 - x0, h: y1 - y0 };
  }

  /** Hub-Stufe des Bildes `frame` (0 = am Boden). */
  function stufe(sch, frame) { return sch && sch.hub ? (sch.hub.charCodeAt(frame) - 48) & 3 : 0; }

  /** Leinwand malen: Stufe des Hubs und `wuchs` (0 … 1, Auftritt: der Schatten wächst). Gleicher Stand → nichts tun. */
  function male(cv, sch, st, wuchs) {
    const k = kasten(sch);
    if (!cv || !k) return;
    if (st == null) st = cv._ppStufe || 0;
    cv._ppStufe = st;
    if (wuchs == null) wuchs = cv._ppWuchs == null ? 1 : cv._ppWuchs;
    cv._ppWuchs = wuchs;
    const f = SCHRUMPF[st] * wuchs, schluessel = st + '|' + wuchs.toFixed(2);
    if (cv._ppStand === schluessel && cv._ppSch === sch) return;
    cv._ppStand = schluessel; cv._ppSch = sch;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = FARBE;
    for (const t of sch.teile) ellipse(t, !!sch.schwebt, f, (x, y) => ctx.fillRect(x - k.x0, y - k.y0, 1, 1));
  }

  window.ppFigurSchatten = { ellipse, kasten, stufe, male, rueckfall };
})();
