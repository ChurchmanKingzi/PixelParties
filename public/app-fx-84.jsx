// app-fx-84: Jack, the Crooked Killer — Nebelschwaden hüllen ihn ein, nur Augen und Grinsen bleiben sichtbar (`jack_fog`, Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/jack-the-crooked-killer.js) schickt `play_zone_animation { type: 'jack_fog', owner, heroIdx, zoneSlot: -1, duration }`, sobald Jack einen seiner beiden Kill-Schutzzustände
//  erreicht („Hidden from Creatures" / „Hidden from All"). Die Zonenanimation bekommt das Zonen-Element (`zoneEl`, PP_SQUASH_ANIMS), daraus die Figur (`_ppFigurPlatz`).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppFxZelleFuer`, via `ppR1Leinwand`). Die Leinwand deckt die Figur samt Rand ab; je Zelle wird der darunterliegende Sprite-Pixel der LAUFENDEN Figur gelesen
//  (aus dem Sheet, Frame `_ppFrame`; Rückfall: Zonenmitte), damit der Nebel genau seiner Silhouette folgt und das Gesicht frei bleibt.
//  Ablauf (2200 ms): 0–800 ms wabernde Schwaden ziehen von außen heran (waagerechte Wolkenbänder mit Lücken, Deckung höchstens ~3/4 als Bayer-Dither, nie Alpha), 800–1500 ms Jack ist eingehüllt, schimmert aber durch;
//  Augen und Grinsen (die weißen Pixel der Maske, Helligkeit > 200; die graue Nase bleibt außen vor) werden in Weiß ÜBER den Nebel gezeichnet, 1500–2200 ms der Nebel löst sich im Dither auf.
//  Klang: `ZONE_ANIM_SFX.jack_fog` (app-shared.jsx): Wind tief beim Aufziehen, dunkles Raunen beim Verdichten.
// ═════════════════════════════════════════════════════════════════
const PP_FX84_FARBEN = { dunkel: ppHex('#59606e'), mittel: ppHex('#9aa3b6'), hell: ppHex('#e5edfa') };
const PP_FX84_DAUER = 2200, PP_FX84_RAND = 9, PP_FX84_SPIEL = 90;           // Rand in Sprite-Pixeln um die Figur
const PP_FX84_GESICHT = { x: 30.5, y: 16.5, rx: 5.5, ry: 6.0 };   // Maske (Frame-Pixel), Rückfall, wenn das Sheet kein faceX/faceY nennt
const ppFx84Lerp = (a, b, u) => a + (b - a) * u;
const ppFx84Hash = (x, y) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const ppFx84Rausch = (x, y) => {                          // weicher Wertrausch (bilinear, geglättet)
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return ppFx84Lerp(ppFx84Lerp(ppFx84Hash(xi, yi), ppFx84Hash(xi + 1, yi), u), ppFx84Lerp(ppFx84Hash(xi, yi + 1), ppFx84Hash(xi + 1, yi + 1), u), v);
};

/** Geometrie der Figur (einmal beim Start): Leinwandmaß, Sprite-Pixelgröße, Lage der Figur in der Leinwand. */
function ppFx84Geom(props) {
  if (props.__fx84) return props.__fx84;
  let cv = null, fr = null, zr = null, meta = null, platz = null, img = null;
  try {
    const ze = props.zoneEl;
    zr = ze && ze.getBoundingClientRect();
    platz = ze && ze._ppFigurPlatz;
    cv = platz && platz.querySelector && platz.querySelector('canvas');
    if (cv && !(cv.width > 0)) cv = null;
    fr = cv ? cv.getBoundingClientRect() : null;
    meta = platz && platz._ppEintrag && platz._ppEintrag.meta;
    img = platz && platz._ppEintrag && platz._ppEintrag.img;
  } catch (e) { cv = null; fr = null; }
  const w = props.w || 68, h = props.h || 96;
  if (!zr) zr = { left: props.x - w / 2, top: props.y - h / 2, width: w, height: h };
  let fw = 0, fh = 0, px;
  if (cv && fr && fr.width > 0) { fw = cv.width; fh = cv.height; px = fr.width / fw; }
  else { px = Math.max(2, zr.width / 24); fr = { left: zr.left + zr.width * 0.15, top: zr.top + zr.height * 0.1, width: zr.width * 0.7, height: zr.height * 0.8 }; }
  const E = Math.round(PP_FX84_SPIEL), M = Math.round(PP_FX84_RAND * px) + E;   // E: Spielraum, damit der Nebel einer Figur folgen kann, die sich bewegt (Angriffsausfall …)
  const zcx = zr.left + zr.width / 2, zcy = zr.top + zr.height / 2;
  const geo = {
    cv, platz, img, vert: !!(meta && meta.layout === 'vertical'), fw, fh, px, M, breite: Math.ceil(fr.width + 2 * M), hoehe: Math.ceil(fr.height + 2 * M),
    ax: M + (zcx - fr.left), ay: M + (zcy - fr.top), E, f0: { left: fr.left, top: fr.top },
    figB: fr.width, figH: fr.height,
    gx: meta && Number.isFinite(meta.faceX) ? meta.faceX : PP_FX84_GESICHT.x,
    gy: meta && Number.isFinite(meta.faceY) ? meta.faceY : PP_FX84_GESICHT.y,
  };
  props.__fx84 = geo;
  return geo;
}

const ppFx84Bild = ppR1Leinwand((g, t, sz, geo) => {
  const S = sz.S, gw = sz.gw, gh = sz.gh, px = geo.px, M = geo.M, C = PP_FX84_FARBEN;
  if (t > PP_FX84_DAUER) return;
  // Figur folgt: Lage der laufenden Figur gegenüber dem Start (alle ~66 ms gemessen, kein Layout-Lesen in jedem Bild); der Nebel wird um ganze Zellen mitverschoben
  if (geo.cv && (geo.nachlese == null || t - geo.nachlese >= 66)) {
    geo.nachlese = t;
    try {
      if (geo.cv.isConnected) {
        const q = geo.cv.getBoundingClientRect(), gr = geo.E;
        if (q.width > 0) { geo.ox = Math.max(-gr, Math.min(gr, Math.round((q.left - geo.f0.left) / S) * S)); geo.oy = Math.max(-gr, Math.min(gr, Math.round((q.top - geo.f0.top) / S) * S)); }
      }
    } catch (e) { /* Figur weg: Versatz bleibt */ }
  }
  const ox = geo.ox || 0, oy = geo.oy || 0;
  // laufende Figur lesen (Alpha + Helligkeit je Sprite-Pixel): aktueller Frame des Sheets (`platz._ppFrame`), unabhängig von der Live-Leinwand
  let alpha = null, hell = null;
  const fw = geo.fw, fh = geo.fh;
  if (geo.img && fw > 0) {
    try {
      if (!geo.lese) { geo.lese = document.createElement('canvas'); geo.lese.width = fw; geo.lese.height = fh; geo.leseG = geo.lese.getContext('2d', { willReadFrequently: true }); }
      const f = (geo.platz && Number.isFinite(geo.platz._ppFrame)) ? geo.platz._ppFrame : 0;
      geo.leseG.clearRect(0, 0, fw, fh);
      if (geo.vert) geo.leseG.drawImage(geo.img, 0, f * fh, fw, fh, 0, 0, fw, fh); else geo.leseG.drawImage(geo.img, f * fw, 0, fw, fh, 0, 0, fw, fh);
      const d = geo.leseG.getImageData(0, 0, fw, fh).data;
      alpha = new Uint8Array(fw * fh); hell = new Uint8Array(fw * fh);
      for (let i = 0; i < fw * fh; i++) { alpha[i] = d[i * 4 + 3] > 0 ? 1 : 0; hell[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) > 600 ? 1 : 0; }
    } catch (e) { alpha = null; hell = null; }
  }
  const bau = ppR1Weich(ppR1Klemme(t / 800)), aus = 1 - ppR1Weich(ppR1Klemme((t - 1500) / 700));
  const mx = M + geo.figB / 2, my = M + geo.figH / 2, rx = geo.figB * 0.62, ry = geo.figH * 0.6;
  const front = 1.5 - 1.7 * bau;                            // Nebelfront von außen nach innen
  const fx = geo.gx, fy = geo.gy, G = PP_FX84_GESICHT;
  const anwesend = bau * aus;                               // wie stark der Nebel gerade steht (0..1)
  // Wabernde Schwaden: breite, waagerecht gezogene Wolkenbänder; jede Zeile schwingt eigenständig, Bänder treiben und steigen langsam
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      const X = (gx + 0.5) * S - ox, Y = (gy + 0.5) * S - oy, dx = X - mx, dy = Y - my;
      const e = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry), rN = Math.sqrt(e);
      const wob = Math.sin(Y / (px * 3.4) + t * 0.0042) * px * 1.1 + Math.sin(Y / (px * 7.5) - t * 0.0027) * px * 2.4;
      const u = (X + wob + t * 0.011 * px) / (px * 9), w = (Y + t * 0.004 * px) / (px * 4.4);
      const warp = ppFx84Rausch(u * 0.7 + 3.1, w * 0.7 - t * 0.0003);
      const n1 = 0.6 * ppFx84Rausch(u + warp * 1.4, w + warp * 0.9 - t * 0.0006) + 0.4 * ppFx84Rausch(u * 2.1 - t * 0.0004 + 9, w * 2.2 + warp * 1.5);
      const huelle = ppR1Klemme(1.4 - rN * 1.1 + (n1 - 0.5) * 0.5, 0, 1);       // Schwaden bleiben um die Figur, franst am Rand aus
      const bandl = ppR1Klemme((n1 - 0.46) * 7, 0, 1);                           // Lücken zwischen den Bändern
      const kommt = ppR1Klemme((rN - front) * 3.2, 0, 1);
      const v = ppR1Klemme((huelle * bandl - 0.12) * 3.2, 0, 1) * kommt * aus;   // fast Alles-oder-nichts: feste Schwaden, nur der Rand im Dither (kein Rauschteppich)
      if (v <= 0.04) continue;
      const n2 = ppFx84Rausch(u * 1.6 + 31 + warp, w * 1.8 - t * 0.0005);
      g.put(gx, gy, n2 < 0.36 ? C.dunkel : n2 < 0.7 ? C.mittel : C.hell, Math.min(1, v));
    }
  }
  // Augen und Grinsen: die hellen Gesichtspixel in Weiß ÜBER dem Nebel (blenden im Dither mit dem Nebel ein und aus)
  if (alpha && anwesend > 0.12) {
    const x0 = Math.floor((M + ox + (fx - G.rx - 1) * px) / S), x1 = Math.ceil((M + ox + (fx + G.rx + 1) * px) / S);
    const y0 = Math.floor((M + oy + (fy - G.ry - 1) * px) / S), y1 = Math.ceil((M + oy + (fy + G.ry + 1) * px) / S);
    for (let gy = Math.max(0, y0); gy <= Math.min(gh - 1, y1); gy++) {
      for (let gx = Math.max(0, x0); gx <= Math.min(gw - 1, x1); gx++) {
        const sx = ((gx + 0.5) * S - ox - M) / px, sy = ((gy + 0.5) * S - oy - M) / px, ix = Math.floor(sx), iy = Math.floor(sy);
        if (Math.abs(sx - fx) > G.rx || Math.abs(sy - fy) > G.ry || ix < 0 || iy < 0 || ix >= fw || iy >= fh || !hell[iy * fw + ix]) continue;
        g.put(gx, gy, C.hell, Math.min(1, anwesend * 1.6));
      }
    }
  }
}, PP_FX84_DAUER, (props) => { const q = ppFx84Geom(props); return { breite: q.breite, hoehe: q.hoehe, ankerX: q.ax, ankerY: q.ay }; }, {
  z: 10105,
  vorbereiten: (sz) => ppFx84Geom(sz.props),
});

ppFxUeberschreiben('jack_fog', ppFx84Bild);
