// Future Tech Fists — Raketen-Rammen (`play_ram_animation` mit `trailType: 'rakete'`, Spielgestalter 22.12.2026): der Held rammt mit Raketenantrieb und Squash & Stretch ins Ziel.
//
// Die FIGUR fährt in app-fx-27.jsx (Art 'rakete': Zeitlinie `PP_FX27_RAKETE`, kräftige Streckung/Stauchung, glühende Nachbilder); dieses Modul zeichnet dazu auf EINER Pixel-Leinwand in der
// Sprite-Ebene (gleiche Koordinaten wie die Figur, folgt Neigung/Kamera/Scroll von allein):
//   0 – zuenden      Zündung: stotternde kleine Flamme am Rücken, die länger wird, dazu Funken — die Figur hockt und zittert (app-fx-27)
//   start – aufprall Raketenflug: lange flackernde Flamme (weiß → creme → gelb → orange → rot) entgegen der Flugrichtung, Rauchballen bleiben auf der Bahn stehen und lösen sich im
//                    Bayer-Raster auf
//   aufprall         Einschlag (45 %, der Server teilt dann den Schaden aus): weißer Blitzstern, Stoßring in Stufen, Funken und Metallsplitter fliegen mit Schwerkraft
//   halt – heim      Rückflug mit kleinerer Flamme zum Ziel hin (Bremsdüse), weniger Rauch; Landung macht app-fx-27 (Staubwolke + Federung)
// Pixelregeln: Zelle = Hero-Pixel der Figur (Leinwandbreite der Figur / Frame-Breite, ganzzahlig, mindestens 2), `image-rendering: pixelated`, feste Palette, Ausblenden nur per Bayer-Raster
// (kein Alpha), Takt 30 Hz (`ppTaktRaf`), keine Drehung, kein Schein. Klänge an den Bildzeitpunkten (Zünden, Start, Einschlag, Rückflug, Landung).
// Alle Namen tragen das Präfix `ppFx133`/`PP_FX133` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich). Notausschalter: `window.__ppFx133Aus`.

const PP_FX133_F = {
  weiss: '#ffffff', creme: '#fffbd2', hellgelb: '#fff196', gelb: '#ffe23d', orange: '#ff9a1a', rot: '#ff491a', dunkelrot: '#b5171c',
  rauch1: '#e6e6e6', rauch2: '#a8a8a8', rauch3: '#686868', stahl: '#d2d2db',
};
const PP_FX133_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const PP_FX133_NACHLAUF = 700;   // Rauch und Funken klingen nach der Landung noch aus

/** Zelle bei (x, y) zeigen, wenn die Deckung `a` (0…1) die Bayer-Schwelle schlägt — Ausblenden ohne Alpha. */
function ppFx133Deckt(x, y, a) {
  if (a >= 1) return true;
  if (a <= 0) return false;
  return PP_FX133_BAYER[(y & 3) * 4 + (x & 3)] < a * 16;
}

/** Flamme aus Zellen: Ursprung (ex, ey), Richtung (ux, uy) weg vom Körper, Länge L und halbe Breite W in Zellen. Von der Spitze zur Düse gemalt, damit der heiße Kern oben liegt. */
function ppFx133Flamme(g, ex, ey, ux, uy, L, W, zufall) {
  const px = -uy, py = ux;
  for (let k = L; k >= 0; k -= 0.5) {
    const f = k / Math.max(1, L);
    const breite = W * (f < 0.18 ? 0.65 + f * 2 : 1 - (f - 0.18) * 0.75);
    const zitter = (zufall() - 0.5) * (0.4 + f * 1.4);
    for (let j = -breite; j <= breite; j += 0.5) {
      const x = Math.round(ex + ux * k + px * (j + zitter)), y = Math.round(ey + uy * k + py * (j + zitter));
      if (f > 0.65 && !ppFx133Deckt(x, y, (1 - f) / 0.35 + 0.2)) continue;   // ausfransende Spitze
      const h = f + Math.abs(j) / Math.max(0.5, breite) * 0.35 + zufall() * 0.15;
      g.fillStyle = h < 0.22 ? PP_FX133_F.weiss : h < 0.36 ? PP_FX133_F.creme : h < 0.48 ? PP_FX133_F.hellgelb : h < 0.62 ? PP_FX133_F.gelb
        : h < 0.8 ? PP_FX133_F.orange : h < 0.98 ? PP_FX133_F.rot : PP_FX133_F.dunkelrot;
      g.fillRect(x, y, 1, 1);
    }
  }
}

/** Gefüllte Pixelscheibe (Rauchballen), Rand dunkler, Deckung `a` per Bayer-Raster. */
function ppFx133Scheibe(g, cx, cy, r, innen, rand, a) {
  const r2 = r * r, ri2 = (r - 1) * (r - 1);
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d2 > r2 || !ppFx133Deckt(x, y, a)) continue;
      g.fillStyle = d2 > ri2 ? rand : innen;
      g.fillRect(x, y, 1, 1);
    }
  }
}

/** Ring aus Zellen (Stoßwelle), ein bis zwei Zellen dick. */
function ppFx133Ring(g, cx, cy, r, dicke, farbe, a) {
  const aussen = r * r, innen = Math.max(0, r - dicke) ** 2;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d2 > aussen || d2 < innen || !ppFx133Deckt(x, y, a)) continue;
      g.fillStyle = farbe;
      g.fillRect(x, y, 1, 1);
    }
  }
}

function ppFx133Ton(name, opt, verzug) {
  if (!window.playSFX) return;
  window.playSFX(name, { dedupe: 0, category: null, ...opt, delay: Math.max(0, Math.round(verzug)) });
}

/**
 * Startet Flamme, Rauch, Einschlag und Klänge für eine fahrende Figur (`fig` aus `ppFx27Figur`, schon gebunden; `t0` = Startzeit ihrer Zeitlinie, `dur` = Dauer des Rammens).
 */
function ppFx133Rakete({ fig, srcEl, dur, t0 }) {
  if (window.__ppFx133Aus || !fig || !fig.vek || !fig.vek.a || !window.HeroIdleAnims) return;
  const ebene = window.HeroIdleAnims.ebene();
  if (!ebene || !ebene.isConnected) return;
  const K = window.PP_FX27_RAKETE || { zuenden: 0.22, start: 0.27, aufprall: 0.45, halt: 0.56, heim: 0.88 };
  const T = { zuenden: dur * K.zuenden, start: dur * K.start, aufprall: dur * K.aufprall, halt: dur * K.halt, heim: dur * K.heim };
  const a = fig.vek.a, vx = fig.vek.x, vy = fig.vek.y, vlen = Math.hypot(vx, vy) || 1, ux = vx / vlen, uy = vy / vlen;

  // Zelle = Hero-Pixel der Figur in Koordinaten der Sprite-Ebene (Layout-Pixel je Sprite-Pixel), ganzzahlig, mindestens 2
  let S = 3;
  try { const cv = fig.canvas; if (cv && cv.width > 0 && cv.offsetWidth > 0) S = Math.max(2, Math.round(cv.offsetWidth / cv.width)); } catch (e) { /* Standard */ }
  // Körpermitte über der Zonenmitte (Bildschirmpixel → Ebene); einmal gemessen
  let kDy = 0;
  try { const zr = srcEl.getBoundingClientRect(); kDy = zr.height > 0 ? fig.koerperDy() * (a.h / zr.height) : 0; } catch (e) { /* Zonenmitte */ }
  const heimX = a.x + a.w / 2, heimY = a.y + a.h / 2 + kDy;
  // Halbe Ausdehnung der Figur entlang der Flugachse (Leinwand der Figur, einmal gemessen; das Sprite hat leere Ränder, daher × 0,62): die Düse sitzt am Rücken der GESTRECKTEN Figur,
  // der Einschlag vor ihrer Front
  let halb = a.w * 0.3;
  try { const cv = fig.canvas; if (cv && cv.offsetWidth > 0) halb = (Math.abs(ux) * cv.offsetWidth + Math.abs(uy) * cv.offsetHeight) / 2 * 0.62; } catch (e) { /* Schätzung */ }
  const laengs = () => { const st = fig.streck; return st ? Math.abs(ux) * st.sx + Math.abs(uy) * st.sy : 1; };   // aktuelle Streckung längs der Flugachse
  const front = halb * 0.9;

  // Leinwand: Rechteck um Start und Ziel plus Rand für Flamme, Ring und Funken
  const rand = Math.max(a.w, a.h) * 1.15;
  const x0 = Math.floor(Math.min(heimX, heimX + vx) - rand), y0 = Math.floor(Math.min(heimY, heimY + vy) - rand);
  const x1 = Math.ceil(Math.max(heimX, heimX + vx) + rand), y1 = Math.ceil(Math.max(heimY, heimY + vy) + rand);
  const gw = Math.max(1, Math.ceil((x1 - x0) / S)), gh = Math.max(1, Math.ceil((y1 - y0) / S));
  const c = document.createElement('canvas');
  c.className = 'pp-fx133-rakete';
  c.width = gw; c.height = gh;
  c.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${gw * S}px;height:${gh * S}px;image-rendering:pixelated;pointer-events:none;`;
  c.setAttribute('data-pp-px', 'aus');   // schon Pixelart: der Pixelierer lässt sie in Ruhe
  ebene.appendChild(c);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const zelle = (ex, ey) => [(ex - x0) / S, (ey - y0) / S];

  // Kleiner deterministischer Zufall je Bild (Flackern ohne Math.random im Malweg)
  let saat = (Math.random() * 1e9) | 0;
  const zufall = () => { saat = (saat * 1664525 + 1013904223) | 0; return ((saat >>> 8) & 0xffff) / 0x10000; };

  // Klänge an den Bildzeitpunkten (relativ zum Start der Zeitlinie)
  const jetzt0 = performance.now() - t0;
  ppFx133Ton('elem_fire', { rate: 0.7, volume: 0.45 }, 0 - jetzt0);                                   // Zünden
  ppFx133Ton('attack_ram', { rate: 0.85, volume: 0.9 }, T.start - jetzt0);                             // Start
  ppFx133Ton('projectile', { rate: 0.6, volume: 0.6 }, T.start + 30 - jetzt0);                         // Raketenschub
  ppFx133Ton('heavy_impact', { volume: 0.95 }, T.aufprall - jetzt0);                                   // Einschlag
  ppFx133Ton('critical_strike', { rate: 1.35, volume: 0.4 }, T.aufprall + 20 - jetzt0);                // Metallklang der Faust
  ppFx133Ton('elem_fire', { rate: 1.3, volume: 0.32 }, T.halt - jetzt0);                               // Rückflug
  ppFx133Ton('footstep', { rate: 0.8, volume: 0.6 }, T.heim - jetzt0);                                 // Landung

  const rauch = [];
  const funken = [];
  let einschlag = null, letzt = -1;
  const lage = () => {
    const l = fig.beendet ? null : fig.letzt;
    return { x: heimX + (l ? l.x : 0), y: heimY + (l ? l.y : 0) };
  };
  const raf = window.ppTaktRaf || window.requestAnimationFrame;

  const schritt = () => {
    if (!c.isConnected) return;
    const t = performance.now() - t0;
    if (t > T.heim + PP_FX133_NACHLAUF) { c.remove(); return; }
    const takt = Math.floor(t / (1000 / 30));
    if (takt !== letzt) {
      letzt = takt;
      g.clearRect(0, 0, gw, gh);
      const P = lage();

      // Flamme: Richtung immer entgegen der Bewegung (Hinweg: nach hinten, Rückweg: zum Ziel hin)
      let flamme = null;
      if (t < T.start) {
        const u = Math.min(1, t / T.zuenden);
        if (zufall() < 0.35 + u * 0.6) flamme = { L: 2 + u * 6 + zufall() * 2, W: 1 + u * 1, rueck: false };   // stotternd, wird länger
      } else if (t < T.aufprall) {
        flamme = { L: 15 + zufall() * 6, W: 3.2 + zufall() * 0.9, rueck: false };
      } else if (t < T.halt) {
        if (zufall() < 0.4) flamme = { L: 1.5 + zufall() * 1.5, W: 0.9, rueck: false };                                   // nachglühend
      } else if (t < T.heim) {
        flamme = { L: 7 + zufall() * 3, W: 2 + zufall() * 0.5, rueck: true };
      }
      if (flamme) {
        const dx = flamme.rueck ? ux : -ux, dy = flamme.rueck ? uy : -uy;   // Ausstoßrichtung
        const ruecken = halb * laengs() * 0.85;
        const [ex, ey] = zelle(P.x + dx * ruecken, P.y + dy * ruecken);
        ppFx133Flamme(g, ex, ey, dx, dy, flamme.L, flamme.W, zufall);
        // Rauchballen bleiben auf der Bahn stehen (nicht beim Zünden)
        if (t >= T.start && (t < T.aufprall || (t >= T.halt && zufall() < 0.5))) {
          const ende = flamme.L * 0.8;
          rauch.push({ x: ex + dx * ende + (zufall() - 0.5) * 2, y: ey + dy * ende + (zufall() - 0.5) * 2, geboren: t,
            leben: 420 + zufall() * 200, r1: (flamme.rueck ? 2 : 2.6) + zufall() * 1.6, dx: dx * 0.004, dy: dy * 0.004 - 0.003 });
        }
        // Zündfunken
        if (t < T.start && zufall() < 0.5) {
          funken.push({ x: ex, y: ey, vx: dx * 0.02 + (zufall() - 0.5) * 0.03, vy: dy * 0.02 - zufall() * 0.03, geboren: t, leben: 220, farbe: zufall() < 0.5 ? PP_FX133_F.gelb : PP_FX133_F.orange });
        }
      }

      // Einschlag (einmal, beim Aufprall): Blitz, Stoßring, Funken und Metallsplitter
      if (!einschlag && t >= T.aufprall) {
        const [cx, cy] = zelle(P.x + ux * front, P.y + uy * front);
        einschlag = { x: cx, y: cy, t };
        for (let i = 0; i < 16; i++) {
          const w = Math.atan2(uy, ux) + (zufall() - 0.5) * Math.PI * 1.5, v = 0.035 + zufall() * 0.05;
          funken.push({ x: cx, y: cy, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 0.02, geboren: t, leben: 300 + zufall() * 160,
            farbe: i % 4 === 0 ? PP_FX133_F.stahl : (i % 4 === 1 ? PP_FX133_F.weiss : (i % 4 === 2 ? PP_FX133_F.gelb : PP_FX133_F.orange)), lang: i % 4 !== 0 });
        }
      }

      // Rauch (hinter den Funken): wächst, zieht leicht auf, löst sich im Raster auf
      for (let i = rauch.length - 1; i >= 0; i--) {
        const r = rauch[i], u = (t - r.geboren) / r.leben;
        if (u >= 1) { rauch.splice(i, 1); continue; }
        const alter = t - r.geboren;
        const rr = 1 + (r.r1 - 1) * Math.min(1, u * 1.6);
        ppFx133Scheibe(g, r.x + r.dx * alter, r.y + r.dy * alter, rr, u < 0.25 ? PP_FX133_F.creme : PP_FX133_F.rauch1, u < 0.5 ? PP_FX133_F.rauch2 : PP_FX133_F.rauch3, u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6);
      }

      // Stoßring und Blitz in harten Stufen
      if (einschlag) {
        const e = t - einschlag.t, stufe = Math.floor(e / 45);   // 6 Stufen à 45 ms
        if (stufe < 2) {
          g.fillStyle = PP_FX133_F.weiss;
          const arm = stufe === 0 ? 6 : 4;
          g.fillRect(Math.round(einschlag.x) - arm, Math.round(einschlag.y), arm * 2 + 1, 1);
          g.fillRect(Math.round(einschlag.x), Math.round(einschlag.y) - arm, 1, arm * 2 + 1);
          g.fillRect(Math.round(einschlag.x) - 1, Math.round(einschlag.y) - 1, 3, 3);
          if (stufe === 0) { g.fillStyle = PP_FX133_F.creme; for (const [sx, sy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.fillRect(Math.round(einschlag.x) + sx, Math.round(einschlag.y) + sy, 1, 1); }
        }
        if (stufe < 6) {
          const r = 3 + stufe * 2.2;
          ppFx133Ring(g, einschlag.x, einschlag.y, r, stufe < 2 ? 2 : 1, stufe < 2 ? PP_FX133_F.creme : (stufe < 4 ? PP_FX133_F.gelb : PP_FX133_F.orange), stufe < 4 ? 1 : (6 - stufe) / 3);
        }
      }

      // Funken: Strich aus aktueller und voriger Lage, Schwerkraft, am Ende im Raster weg
      for (let i = funken.length - 1; i >= 0; i--) {
        const f = funken[i], alter = t - f.geboren, u = alter / f.leben;
        if (u >= 1) { funken.splice(i, 1); continue; }
        const x = f.x + f.vx * alter, y = f.y + f.vy * alter + 0.00012 * alter * alter;
        const xr = Math.round(x), yr = Math.round(y);
        if (!ppFx133Deckt(xr, yr, u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4)) continue;
        g.fillStyle = f.farbe;
        g.fillRect(xr, yr, 1, 1);
        if (f.lang && u < 0.7) { const a2 = Math.max(0, alter - 33); g.fillRect(Math.round(f.x + f.vx * a2), Math.round(f.y + f.vy * a2 + 0.00012 * a2 * a2), 1, 1); }
      }
    }
    raf(schritt);
  };
  schritt();
}
window.ppFx133Rakete = ppFx133Rakete;
