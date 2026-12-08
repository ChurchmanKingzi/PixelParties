// app-fx-86: Soul Absorption — SEELENSOG (`soul_absorb`; Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/soul-absorption.js) schickt `play_zone_animation { type: 'soul_absorb', owner, heroIdx, zoneSlot: -1, duration: 1700 }` auf den gefallenen Helden.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppR1Leinwand` → `ppFxZelleGedeckelt`). Kein Alpha (Deckung nur als Bayer-Dither), keine Drehung, keine Verläufe.
//  0–1000 ms: ein dunkler Strudel (zwei gegenläufige Pixelringe, die sich zusammenziehen) saugt Seelenfunken ein — 28 Funken starten auf einem weiten Ring und spiralen mit zunehmender
//  Geschwindigkeit zur Mitte; ab 600 ms steigen blasse Wolkenfetzen auf. 1000 ms: weißer Blitz (Dither) und ein Strahlenkranz, die Mitte bleibt dunkel (der Held geht — Engine-Flug).
//  1000–1700 ms: letzte Funken stieben nach oben, der Strudel löst sich im Dither auf.
//  Klang: `ZONE_ANIM_SFX.soul_absorb` (app-shared.jsx).
// ═════════════════════════════════════════════════════════════════
const PP_FX86_C = {
  tief: ppHex('#170b28'), dunkel: ppHex('#401a66'), mittel: ppHex('#7e41ba'), hell: ppHex('#c98aff'), weiss: ppHex('#f1e5fa'), seele: ppHex('#7ce9dc'), blitz: ppHex('#ffffff'),
};
const PP_FX86_DAUER = 1700, PP_FX86_BLITZ = 1000, PP_FX86_FUNKEN = 28;
const ppFx86K = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ppFx86Hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };

const ppFx86Sog = ppR1Leinwand((g, t, sz) => {
  if (t > PP_FX86_DAUER) return;
  const C = PP_FX86_C, cx = sz.cx, cy = sz.cy, hw = sz.hw, hh = sz.hh;
  const R = Math.max(hw, hh) * 1.15;                              // Strudelradius in Zellen
  const bis = ppFx86K(t / PP_FX86_BLITZ);                          // 0 → 1 bis zum Blitz
  const aus = ppFx86K((t - 1300) / 400);                           // Auflösung am Ende
  const deck = 1 - aus;

  // ── Strudel: zwei gegenläufige gestrichelte Ringe, die sich zusammenziehen (Dither blendet am Ende aus) ──
  if (t < PP_FX86_BLITZ + 250) {
    const r1 = R * (1 - 0.75 * bis * bis), r2 = R * 0.8 * (1 - 0.7 * bis);
    const a = ppFx86K(t / 140) * (t < PP_FX86_BLITZ ? 1 : 1 - (t - PP_FX86_BLITZ) / 250);
    g.ring(cx, cy * 1 + hh * 0.05, r1 - 1, r1 + 1, C.dunkel, a);
    g.ring(cx, cy + hh * 0.05, r2 - 1, r2, C.mittel, a);
    g.disc(cx, cy, Math.max(1, r2 * 0.55), C.tief, a * 0.85);
  }

  // ── Seelenfunken: auf einem weiten Ring gestartet, spiralen nach innen (ease-in) ──
  for (let i = 0; i < PP_FX86_FUNKEN; i++) {
    const start = ppFx86Hash(i * 3 + 1) * 380, dauer = 520 + ppFx86Hash(i * 3 + 2) * 180;
    const u = (t - start) / dauer;
    if (u <= 0 || u >= 1.05) continue;
    const e = u * u * (0.4 + 0.6 * u);                            // zieht immer schneller an
    const w0 = ppFx86Hash(i * 3 + 3) * Math.PI * 2, r0 = R * (0.95 + ppFx86Hash(i * 7) * 0.35);
    const w = w0 + e * 5.2, r = r0 * (1 - ppFx86K(e));
    const x = cx + Math.cos(w) * r, y = cy + Math.sin(w) * r * 0.85;
    const farbe = i % 3 === 0 ? C.seele : (i % 3 === 1 ? C.hell : C.weiss);
    const a = ppFx86K(1 - (u - 0.85) / 0.2);
    g.put(x, y, farbe, a);
    if (u > 0.15) { const w2 = w - 0.28, r2 = r0 * (1 - ppFx86K(e * 0.92)); g.put(cx + Math.cos(w2) * r2, cy + Math.sin(w2) * r2 * 0.85, C.mittel, a * 0.8); }   // Schweif
    if (i % 2 === 0) g.put(x + 1, y, farbe, a);
  }

  // ── blasse Wolkenfetzen steigen auf (ab 600 ms) ──
  for (let i = 0; i < 6; i++) {
    const t0 = 600 + i * 70, u = ppFx86K((t - t0) / 700);
    if (u <= 0 || u >= 1) continue;
    const x = cx + (ppFx86Hash(i * 5 + 11) - 0.5) * hw * 1.3, y = cy + hh * 0.4 - u * hh * 1.6;
    g.disc(x, y, 2 + Math.floor(u * 2), i % 2 ? C.dunkel : C.mittel, (1 - u) * 0.8 * deck);
  }

  // ── Blitz und Strahlenkranz bei 1000 ms ──
  if (t >= PP_FX86_BLITZ && t < PP_FX86_BLITZ + 300) {
    const k = (t - PP_FX86_BLITZ) / 300;
    g.disc(cx, cy, R * (0.4 + 0.5 * k), C.blitz, 0.8 * (1 - k));
    for (let i = 0; i < 8; i++) {
      const w = i * Math.PI / 4, l0 = R * 0.3 * (1 + k), l1 = R * (0.55 + k * 0.9);
      for (let s = Math.floor(l0); s < l1; s++) g.put(cx + Math.cos(w) * s, cy + Math.sin(w) * s, i % 2 ? C.hell : C.weiss, 1 - k);
    }
  }

  // ── letzte Funken stieben nach oben ──
  for (let i = 0; i < 12; i++) {
    const t0 = PP_FX86_BLITZ + 40 + i * 25, u = ppFx86K((t - t0) / 600);
    if (u <= 0 || u >= 1) continue;
    const x = cx + (ppFx86Hash(i * 13 + 5) - 0.5) * hw * 1.2, y = cy - u * hh * 1.8 * (0.6 + ppFx86Hash(i * 13 + 6) * 0.6);
    g.put(x, y, i % 2 ? C.seele : C.weiss, 1 - u);
    if (u < 0.5) g.put(x, y + 1, C.hell, 1 - u * 2);
  }
}, PP_FX86_DAUER, (props) => {
  const w = Math.max(props.w || 70, 70), h = Math.max(props.h || 96, 96);
  return { breite: Math.ceil(w * 2.4), hoehe: Math.ceil(h * 2.4) };
}, { z: 10106 });

ppFxUeberschreiben('soul_absorb', ppFx86Sog);
