// app-fx-84: Jack, the Crooked Killer — Nebelschwaden hüllen ihn ein (`jack_fog`, Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/jack-the-crooked-killer.js) schickt `play_zone_animation { type: 'jack_fog', owner, heroIdx, zoneSlot: -1, duration }`, sobald Jack einen seiner beiden Kill-Schutzzustände
//  erreicht („Hidden from Creatures" / „Hidden from All"). Die Zonenanimation bekommt das Zonen-Element (`zoneEl`, PP_SQUASH_ANIMS), daraus die Figur (`_ppFigurPlatz`).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppFxZelleFuer`, via `ppR1Leinwand`). Die Leinwand deckt die Figur samt Rand ab; bewegt sich die Figur (Angriffsausfall, Rückkehr), wird ihre Lage
//  (Mitte, Fußpunkt; ohne Rammstreckung) alle ~66 ms (während der Fahrt jedes Bild) gemessen und die ganze Leinwand mitverschoben.
//  Ablauf (2200 ms): 0–800 ms wabernde Schwaden ziehen von außen heran (waagerechte Wolkenbänder mit Lücken, feste Pixelflächen, nur der Rand im Bayer-Dither, nie Alpha), 800–1500 ms Jack ist
//  eingehüllt und schimmert durch, 1500–2200 ms der Nebel löst sich im Dither auf. (Ein eigens gezeichnetes Gesicht wurde verworfen: es ließ sich nicht verlässlich auf die Figur legen.)
//  Klang: `ZONE_ANIM_SFX.jack_fog` (app-shared.jsx): Wind tief beim Aufziehen, dunkles Raunen beim Verdichten.
// ═════════════════════════════════════════════════════════════════
const PP_FX84_FARBEN = { dunkel: ppHex('#59606e'), mittel: ppHex('#9aa3b6'), hell: ppHex('#e5edfa') };
const PP_FX84_DAUER = 2200, PP_FX84_RAND = 9;           // Rand in Sprite-Pixeln um die Figur
const ppFx84Lerp = (a, b, u) => a + (b - a) * u;
const ppFx84Hash = (x, y) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const ppFx84Rausch = (x, y) => {                          // weicher Wertrausch (bilinear, geglättet)
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return ppFx84Lerp(ppFx84Lerp(ppFx84Hash(xi, yi), ppFx84Hash(xi + 1, yi), u), ppFx84Lerp(ppFx84Hash(xi, yi + 1), ppFx84Hash(xi + 1, yi + 1), u), v);
};

/** Rechteck der Figur ohne Rammstreckung: `scale` des Canvas (Rammen/Federung, app-fx-27, Drehpunkt Fußpunkt) wird herausgerechnet — Breite durch sx, Höhe aus dem Seitenverhältnis des Frames; Mitte (x) und Fußpunkt (Unterkante) bleiben. Ohne das saß der Nebel bei gestreckter Figur zu hoch und zu breit. */
function ppFx84Nominal(cv) {
  const q = cv.getBoundingClientRect(), asp = cv.height / cv.width;
  const sc = String(cv.style.scale || '').trim().split(/\s+/).map(Number);
  const sx = Math.abs(sc[0]) > 0.05 ? Math.abs(sc[0]) : 1;
  const w = q.width / sx, h = w * asp, cx = q.left + q.width / 2;
  return { left: cx - w / 2, top: q.bottom - h, width: w, height: h, cx, cy: q.bottom - h / 2 };
}

/** Bindet den Nebel an die aktuelle Figur der Zone (`zone._ppFigurPlatz`) und hängt den Beobachter um. */
function ppFx84Binde(geo) {
  try {
    const platz = geo.zoneEl && geo.zoneEl._ppFigurPlatz, cv = platz && platz.isConnected && platz.querySelector && platz.querySelector('canvas.hero-idle-canvas');
    if (!cv || !(cv.width > 0)) return;
    geo.cv = cv;
    if (geo.beob) geo.beob.disconnect();
    if (window.MutationObserver) {
      geo.beob = new MutationObserver(() => ppFx84Folge(geo));
      geo.beob.observe(platz, { attributes: true, attributeFilter: ['style'] });
      geo.beob.observe(cv, { attributes: true, attributeFilter: ['style'] });
    }
  } catch (e) { /* Figur weg */ }
}

/** Setzt die Nebel-Leinwand (`geo.huelle`) so, dass ihre Mitte auf der Mitte der Figur liegt (die Leinwand ist symmetrisch um die Figur gelegt: Rand M ringsum). Gemessen wird die Leinwand SELBST (abzüglich ihres eigenen `translate`) — kein Bezug auf eine Startmessung, damit Mount-Verzug und Startlage der Figur nichts verschieben. */
function ppFx84Folge(geo) {
  const h = geo.huelle;
  if (!h) return;
  // Figur neu gemountet (Zustandsabgleich nach dem Treffer, Tod, Neuaufbau)? Die Zone kennt immer die aktuelle Figur (`_ppFigurPlatz`); weicht sie von der gebundenen ab — oder ist die gebundene weg bzw. ausgeblendet —, an die neue binden. Sonst bliebe der Nebel mitten im Ausfall stehen (die alte Leinwand liefert keine Lage mehr).
  try {
    const platz = geo.zoneEl && geo.zoneEl._ppFigurPlatz, cvNeu = platz && platz.isConnected && platz.querySelector && platz.querySelector('canvas.hero-idle-canvas');
    if (cvNeu && cvNeu !== geo.cv && platz.style.display !== 'none') ppFx84Binde(geo);
    else if (!geo.cv || !geo.cv.isConnected) ppFx84Binde(geo);
  } catch (e) { /* ohne Zone: bei der gebundenen Figur bleiben */ }
  if (!geo.cv || !geo.cv.isConnected) return;
  if (!h.isConnected) { if (geo.beob) { geo.beob.disconnect(); geo.beob = null; } return; }
  try {
    const q = ppFx84Nominal(geo.cv), r = h.getBoundingClientRect();
    if (!(q.width > 0) || !(r.width > 0)) return;
    const tx = geo.tx || 0, ty = geo.ty || 0;
    geo.tx = Math.round(q.cx - (r.left + r.width / 2 - tx));
    geo.ty = Math.round(q.cy - (r.top + r.height / 2 - ty));
    h.style.translate = geo.tx + 'px ' + geo.ty + 'px';
  } catch (e) { /* Figur weg: Nebel bleibt stehen */ }
}

/** Geometrie der Figur (einmal beim Start): Leinwandmaß, Sprite-Pixelgröße, Lage der Figur in der Leinwand. */
function ppFx84Geom(props) {
  if (props.__fx84) return props.__fx84;
  let cv = null, fr = null, zr = null;
  try {
    const ze = props.zoneEl;
    zr = ze && ze.getBoundingClientRect();
    const platz = ze && ze._ppFigurPlatz;
    cv = platz && platz.querySelector && platz.querySelector('canvas.hero-idle-canvas');
    if (cv && !(cv.width > 0)) cv = null;
    fr = cv ? ppFx84Nominal(cv) : null;
  } catch (e) { cv = null; fr = null; }
  const w = props.w || 68, h = props.h || 96;
  if (!zr) zr = { left: props.x - w / 2, top: props.y - h / 2, width: w, height: h };
  let px;
  if (cv && fr && fr.width > 0) px = fr.width / cv.width;
  else { px = Math.max(2, zr.width / 24); fr = { left: zr.left + zr.width * 0.15, top: zr.top + zr.height * 0.1, width: zr.width * 0.7, height: zr.height * 0.8 }; }
  const M = Math.round(PP_FX84_RAND * px);
  const zcx = zr.left + zr.width / 2, zcy = zr.top + zr.height / 2;
  const geo = {
    cv, px, M, breite: Math.ceil(fr.width + 2 * M), hoehe: Math.ceil(fr.height + 2 * M),
    ax: M + (zcx - fr.left), ay: M + (zcy - fr.top), f0: { cx: fr.left + fr.width / 2, cy: fr.top + fr.height / 2 },
    figB: fr.width, figH: fr.height,
  };
  props.__fx84 = geo;
  // Beobachter: das Rammen (app-fx-27) schreibt `translate` am Platz und `scale` am Canvas — der Nebel folgt im selben Augenblick (Mikroaufgabe vor dem Zeichnen), ohne eigenen Takt.
  geo.zoneEl = props.zoneEl || null;
  if (cv) ppFx84Binde(geo);
  return geo;
}

const ppFx84Bild = ppR1Leinwand((g, t, sz, geo, huelle) => {
  const S = sz.S, gw = sz.gw, gh = sz.gh, px = geo.px, M = geo.M, C = PP_FX84_FARBEN;
  if (t > PP_FX84_DAUER) { if (geo.beob) { geo.beob.disconnect(); geo.beob = null; } return; }
  // Figur folgt: ihre Lage (Mitte/Fußpunkt) gegenüber dem Start wird gemessen und die ganze Nebel-Leinwand um ganze Bildschirm-Pixel mitverschoben (Angriffsausfall und Rückkehr legen weite Wege
  // zurück). Während der Fahrt folgt der Nebel SOFORT: ein Beobachter (`ppFx84Folge`, in `ppFx84Geom` angelegt) misst in derselben Bildfolge, in der das Rammen den Platz verschiebt — eine Messung
  // im eigenen Takt hinkte bei bis zu 3500 px/s um ein ganzes Bild (100+ px) hinterher. In Ruhe zusätzlich alle ~66 ms (Auflösung, Tod, Neuaufbau).
  geo.huelle = huelle;
  if (geo.nachlese == null || t - geo.nachlese >= 66) { geo.nachlese = t; ppFx84Folge(geo); }
  const bau = ppR1Weich(ppR1Klemme(t / 800)), aus = 1 - ppR1Weich(ppR1Klemme((t - 1500) / 700));
  const mx = M + geo.figB / 2, my = M + geo.figH / 2, rx = geo.figB * 0.62, ry = geo.figH * 0.6;
  const front = 1.5 - 1.7 * bau;                            // Nebelfront von außen nach innen
  // Wabernde Schwaden: breite, waagerecht gezogene Wolkenbänder; jede Zeile schwingt eigenständig, Bänder treiben und steigen langsam
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      const X = (gx + 0.5) * S, Y = (gy + 0.5) * S, dx = X - mx, dy = Y - my;
      const e = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry), rN = Math.sqrt(e);
      const wob = Math.sin(Y / (px * 3.4) + t * 0.0042) * px * 1.1 + Math.sin(Y / (px * 7.5) - t * 0.0027) * px * 2.4;
      const u = (X + wob + t * 0.011 * px) / (px * 9), w = (Y + t * 0.004 * px) / (px * 4.4);
      const warp = ppFx84Rausch(u * 0.7 + 3.1, w * 0.7 - t * 0.0003);
      const n1 = 0.6 * ppFx84Rausch(u + warp * 1.4, w + warp * 0.9 - t * 0.0006) + 0.4 * ppFx84Rausch(u * 2.1 - t * 0.0004 + 9, w * 2.2 + warp * 1.5);
      const huelle = ppR1Klemme(1.5 - rN * 1.05 + (n1 - 0.5) * 0.5, 0, 1);       // Schwaden bleiben um die Figur, franst am Rand aus
      const bandl = ppR1Klemme((n1 - 0.40) * 7, 0, 1);                           // Lücken zwischen den Bändern
      const kommt = ppR1Klemme((rN - front) * 3.2, 0, 1);
      const v = ppR1Klemme((huelle * bandl - 0.12) * 3.2, 0, 1) * kommt * aus;   // fast Alles-oder-nichts: feste Schwaden, nur der Rand im Dither (kein Rauschteppich)
      if (v <= 0.04) continue;
      const n2 = ppFx84Rausch(u * 1.6 + 31 + warp, w * 1.8 - t * 0.0005);
      g.put(gx, gy, n2 < 0.36 ? C.dunkel : n2 < 0.7 ? C.mittel : C.hell, Math.min(1, v));
    }
  }
}, PP_FX84_DAUER, (props) => { const q = ppFx84Geom(props); return { breite: q.breite, hoehe: q.hoehe, ankerX: q.ax, ankerY: q.ay }; }, {
  z: 10105,
  vorbereiten: (sz) => ppFx84Geom(sz.props),
});

ppFxUeberschreiben('jack_fog', ppFx84Bild);
