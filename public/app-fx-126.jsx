// The Light Brigade Marches — Prozession der Light Brigade (`play_zone_animation`, Typ `light_brigade_march`; Server: cards/effects/the-light-brigade-marches.js). PIXELART, EINE Leinwand über dem ganzen Bild.
//
//  Neun Helden in ihren Idle-Sprites (Hero-Pixel = eine Zelle je Sprite-Pixel, ganzzahlig, `image-rendering: pixelated`, kein Drehen, keine Überblendung — Auf-/Abtritt per Schachbrett-Raster):
//    Lolek vorn · dahinter Bartas + Tryse · Gon + Nomu · Doq + Saya · Toras + Rha'Bi.
//  Sie marschieren hintereinander auf EINEM Weg (die Nachfolgenden gehen die Spur der Spitze ab, das Paar wechselt an Kurven mit): aus der Hand zum GELÖSCHT-Stapel (die gewählten Handkarten fliegen
//  in ihrer Mitte mit — das sind die echten Kartenflüge des Servers), weiter zur ABLAGE (ohne Karten), dann zurück zur Hand (die gewählten Ablagekarten fliegen eskortiert mit); am Ende treten alle ab.
//  Ohne gelöschte Karten (`nDel` 0) entfällt der erste Abschnitt: Hand → Ablage → Hand.
//  Zeiten (ms) kommen mit dem Ereignis (`zeiten`) und spiegeln `LB` im Skript: ENTER (Auftritt), je Abschnitt LEG_KARTEN (mit Karten) bzw. LEG_LEER (ohne), PAUSE an den Stapeln, EXIT (Abtritt).
//  Klang: Fanfare beim Auftritt (zwei `pull_note`), Marschschritte im Takt (`footstep`), `placement` beim Erreichen von Gelöscht-Stapel und Ablage, Abtritt mit `pull_sparkle`.
// Alle Namen tragen das Präfix `ppFx126`/`PP_FX126` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); Hilfen: `HeroIdleAnims`/`ppFxZelleFuer` (app-board.jsx), `ppFx27Raster` (app-fx-27.jsx).

const PP_FX126 = { ENTER: 350, LEG_KARTEN: 1500, LEG_LEER: 850, PAUSE: 700, EXIT: 400, REIHE: 200 };
// Reihenfolge der Prozession: je Reihe ein oder zwei Helden (Grundformen der Light Brigade, wie im Ratssaal der Light Brigade Conference).
const PP_FX126_REIHEN = [
  ['lolek-the-shard-knight'],
  ['bomb-berserker-bartas', 'tryse-the-shadow-slayer'],
  ['gon-the-frostbringer', 'nomu-wanderer-of-worlds'],
  ['great-detective-doq', 'saya-the-plant-princess'],
  ['toras-master-of-all-weapons', 'rha-bi-the-living-skeleton'],
];
const PP_FX126_SCHATTEN = ppHex('#222222');

/** Stapel-Element der eigenen/gegnerischen Seite (`[data-my-deleted]` …). */
function ppFx126Stapel(art, ich) { return document.querySelector(ich ? `[data-my-${art}]` : `[data-opp-${art}]`); }

/**
 * Startet die Prozession. `p`: { owner, myIdx, nDel, nAdd, zeiten }. Gibt true zurück, wenn sie läuft (false: ohne Figuren/Elemente — die Kartenflüge laufen trotzdem).
 */
function ppFx126Marsch(p) {
  const ich = p.owner === p.myIdx;
  const Z = { ...PP_FX126, ...(p.zeiten || {}) };
  const H = window.HeroIdleAnims;
  const hand = document.querySelector(ich ? '.game-hand-me' : '.game-hand-opp');
  const gel = ppFx126Stapel('deleted', ich), abl = ppFx126Stapel('discard', ich);
  if (!H || !hand || !abl || (p.nDel > 0 && !gel)) return false;
  const S = Math.max(2, Math.round(window.ppFxZelleFuer ? window.ppFxZelleFuer({}) : 3));
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
  const hm = mitte(hand), gm = gel ? mitte(gel) : null, am = mitte(abl);
  // Standpunkte (Füße): an der Hand knapp VOR der Handkante (zum Brett hin), an den Stapeln etwas unterhalb der Mitte
  const handPunkt = { x: hm.x, y: ich ? hm.r.top - 2 * S : hm.r.bottom + 6 * S };
  const stapelPunkt = (m) => ({ x: m.x, y: m.y + m.r.height * 0.32 });
  const wps = [handPunkt, ...(p.nDel > 0 ? [stapelPunkt(gm)] : []), stapelPunkt(am), handPunkt];
  // Abschnitte: Zeit-Fenster je Etappe; Karten-Etappen sind Hand→Gelöscht (nDel > 0) und Ablage→Hand
  const beine = [];
  let t = Z.ENTER;
  for (let i = 0; i < wps.length - 1; i++) {
    const mitKarten = (i === 0 && p.nDel > 0) || i === wps.length - 2;
    const dauer = mitKarten ? Z.LEG_KARTEN : Z.LEG_LEER;
    beine.push({ von: wps[i], nach: wps[i + 1], t0: t, t1: t + dauer, karten: mitKarten });
    t += dauer + (i < wps.length - 2 ? Z.PAUSE : 0);
  }
  const R = PP_FX126_REIHEN.length, LAG = Z.REIHE;                 // jede Reihe geht dieselbe Spur LAG ms nach der Reihe davor (gleiche Geschwindigkeit, gleicher Abstand; an den Stapeln rücken alle nach)
  const tEnde = t, tAus = tEnde + (R - 1) * LAG + Z.EXIT;
  const SEITE = 13 * S;
  // Weg mit Anlauf VOR der Hand: alle marschieren während des Auftritts mit der Geschwindigkeit der ersten Etappe herein
  const L0 = Math.hypot(wps[1].x - wps[0].x, wps[1].y - wps[0].y) || 1, v0 = L0 / Math.max(1, beine[0].t1 - beine[0].t0);   // px/ms
  const d0 = { x: (wps[1].x - wps[0].x) / L0, y: (wps[1].y - wps[0].y) / L0 };
  const anlauf = v0 * (Z.ENTER + (R - 1) * LAG) + 4 * S;
  const pts = [{ x: wps[0].x - d0.x * anlauf, y: wps[0].y - d0.y * anlauf }, ...wps];
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const wpDist = wps.map((_, i) => cum[i + 1]);
  const punktBei = (s) => {
    s = Math.max(0, Math.min(cum[cum.length - 1], s));
    let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const a = pts[i - 1], b = pts[i], L = (cum[i] - cum[i - 1]) || 1, u = (s - cum[i - 1]) / L;
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, hx: (b.x - a.x) / L, hy: (b.y - a.y) / L };
  };
  const wegBei = (zeit) => {   // zurückgelegte Strecke einer Reihe zur (um ihre Verzögerung verschobenen) Zeit
    if (zeit <= Z.ENTER) return wpDist[0] - v0 * (Z.ENTER - zeit);
    for (let i = 0; i < beine.length; i++) {
      const b = beine[i];
      if (zeit < b.t0) return wpDist[i];
      if (zeit <= b.t1) return wpDist[i] + (wpDist[i + 1] - wpDist[i]) * ((zeit - b.t0) / (b.t1 - b.t0));
    }
    return wpDist[wpDist.length - 1];
  };
  // Leinwand
  const vw = window.innerWidth, vh = window.innerHeight, gw = Math.ceil(vw / S), gh = Math.ceil(vh / S);
  const wrap = document.createElement('div');
  wrap.setAttribute('aria-hidden', 'true'); wrap.setAttribute('data-pp-px', 'aus');
  wrap.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:10100';
  const cv = document.createElement('canvas'); cv.width = gw; cv.height = gh;
  cv.style.cssText = `display:block;width:${gw * S}px;height:${gh * S}px;image-rendering:pixelated`;
  wrap.appendChild(cv); document.body.appendChild(wrap);
  const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const tmp = document.createElement('canvas'); const tg = tmp.getContext('2d'); tg.imageSmoothingEnabled = false;
  let lebt = true;
  const ende = () => { lebt = false; wrap.remove(); };
  // Figuren laden
  const namen = PP_FX126_REIHEN.map((r, ri) => r.map((slug, k) => ({ slug, reihe: ri, seite: r.length === 1 ? 0 : (k === 0 ? -1 : 1) }))).flat();
  Promise.all(namen.map((n) => Promise.resolve(H.schonDa(H.slug ? H.slug(n.slug) : n.slug) || H.hole(H.slug ? H.slug(n.slug) : n.slug)).then((e) => (e && e.meta && e.img ? { ...n, e } : null)).catch(() => null)))
    .then((liste) => {
      const figuren = liste.filter(Boolean);
      if (!lebt) return;
      if (!figuren.length) { ende(); return; }
      const takt = window.ppTaktRaf || window.requestAnimationFrame;
      const t0 = performance.now(), frame0 = figuren.map((_, i) => (i * 5) % 7);
      const flip = new Map();
      const SFX = (name, o) => { try { if (window.playSFX) window.playSFX(name, { category: null, dedupe: 0, ...o }); } catch (e) { /* ohne Klang */ } };
      // Klang-Plan: Fanfare, Schritte im Takt, Ankunft an den Stapeln, Abtritt
      const marker = [];
      marker.push([60, () => SFX('pull_note', { rate: 0.9, volume: 0.55 })], [160, () => SFX('pull_note', { rate: 1.19, volume: 0.5 })]);
      beine.forEach((b, i) => {
        for (let s = b.t0 + 120; s < b.t1; s += 300) marker.push([s, () => SFX('footstep', { rate: 0.85 + (i % 2) * 0.1, volume: 0.32 })]);
        marker.push([b.t1, () => SFX(i === beine.length - 1 ? 'pull_sparkle' : 'placement', { rate: i === beine.length - 1 ? 1.1 : 0.75, volume: 0.55 })]);
      });
      marker.push([tEnde + (R - 1) * LAG + 60, () => SFX('pull_sparkle', { rate: 1.3, volume: 0.45 })]);
      marker.sort((a, b) => a[0] - b[0]);
      let mi = 0, letzt = -1;
      const rasterStufe = (zeit, an) => {   // 0 = unsichtbar, 1 = Schachbrett, 2 = voll; `an`: Auftritt (true) oder Abtritt
        const u = an ? zeit / 240 : (tAus - zeit) / 240;
        return u <= 0 ? 0 : u < 0.5 ? 1 : 2;
      };
      const schritt = () => {
        if (!lebt) return;
        const zeit = performance.now() - t0;
        if (zeit > tAus + 120) { ende(); return; }
        const fr = Math.floor(zeit / 33);
        while (mi < marker.length && marker[mi][0] <= zeit) { marker[mi][1](); mi++; }
        if (fr !== letzt) {
          letzt = fr;
          ctx.clearRect(0, 0, gw, gh);
          const marschiert = (r) => { const z = zeit - r * LAG; return z < Z.ENTER || beine.some(b => z >= b.t0 && z <= b.t1); };
          const stufe = zeit < 240 ? rasterStufe(zeit, true) : (zeit > tAus - 240 ? rasterStufe(zeit, false) : 2);
          if (stufe > 0) {
            // zeichnen nach Tiefe (Füße weiter unten = später)
            const arr = figuren.map((f, i) => {
              const q = punktBei(wegBei(zeit - f.reihe * LAG));
              const lx = -q.hy * f.seite * SEITE, ly = q.hx * f.seite * SEITE;   // seitlich zur Marschrichtung
              return { f, i, x: q.x + lx, y: q.y + ly, hx: q.hx, hy: q.hy, geht: marschiert(f.reihe) };
            }).sort((a, b) => a.y - b.y);
            for (const a of arr) {
              const { meta, img } = a.f.e;
              const fw = meta.frameWidth, fh = meta.frameHeight, frames = Math.max(1, meta.frames | 0), ms = Math.max(16, Number(meta.frameMs) || 90), vert = meta.layout === 'vertical';
              const fx = Number.isFinite(meta.faceX) ? meta.faceX : fw / 2, fy = Number.isFinite(meta.footY) ? meta.footY : fh - 2;
              if (Math.abs(a.hx) > 0.25) flip.set(a.i, a.hx < 0);
              const gespiegelt = !!flip.get(a.i);
              const hop = a.geht && (Math.floor((zeit + a.i * 70) / 150) % 2 === 0) ? 1 : 0;
              const cx = Math.round(a.x / S), cy = Math.round(a.y / S) - hop;
              const f = (frame0[a.i] + Math.floor(zeit / ms)) % frames;
              // Schatten (harte Kanten, zwei Zeilen)
              ctx.fillStyle = PP_FX126_SCHATTEN; ctx.fillRect(cx - 6, Math.round(a.y / S) - 1, 12, 2); ctx.fillRect(cx - 4, Math.round(a.y / S) + 1, 8, 1);
              tmp.width = fw; tmp.height = fh; tg.imageSmoothingEnabled = false;
              if (gespiegelt) { tg.translate(fw, 0); tg.scale(-1, 1); }
              tg.drawImage(img, vert ? 0 : f * fw, vert ? f * fh : 0, fw, fh, 0, 0, fw, fh);
              if (gespiegelt) tg.setTransform(1, 0, 0, 1, 0, 0);
              if (stufe === 1 && typeof ppFx27Raster === 'function') { tg.globalCompositeOperation = 'destination-out'; tg.fillStyle = ppFx27Raster(tg, (a.i + fr) & 1); tg.fillRect(0, 0, fw, fh); tg.globalCompositeOperation = 'source-over'; }
              ctx.drawImage(tmp, cx - Math.round(gespiegelt ? fw - fx : fx), cy - Math.round(fy));
            }
          }
        }
        takt(schritt);
      };
      schritt();
    });
  return true;
}
window.ppFx126Marsch = ppFx126Marsch;
