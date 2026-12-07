// app-fx-89: Disease Fairy Leprochaun — GIFTTROPFEN (`leprochaun_drop`; Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/disease-fairy-leprochaun.js) schickt `play_zone_animation { type: 'leprochaun_drop', owner, heroIdx, zoneSlot, duration: 700 }` auf die Zone, in die ein
//  Leprochaun Token gelegt wird (der Token selbst landet mit der Standard-Beschwörungsanimation).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppR1Leinwand` → `ppFxZelleGedeckelt`). Kein Alpha (Deckung nur als Bayer-Dither), keine Drehung, keine Verläufe.
//  0–350 ms: giftgrüne und lila Tropfen fallen von oben in die Zone, kleine Kleeblatt-Funken (grüne Kreuze) wirbeln dazu. 300 ms: Aufprall — Dither-Pfütze, Spritzer, ein Ring.
//  Danach löst sich der Dunst im Dither auf. Klang: `ZONE_ANIM_SFX.leprochaun_drop` (app-shared.jsx).
// ═════════════════════════════════════════════════════════════════
const PP_FX89_C = { dunkel: ppHex('#401a66'), lila: ppHex('#7e41ba'), gift: ppHex('#20ac37'), hell: ppHex('#cbff66'), weiss: ppHex('#e5fae7') };
const PP_FX89_DAUER = 700, PP_FX89_AUFPRALL = 300, PP_FX89_TROPFEN = 9;
const ppFx89K = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ppFx89Hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };

const ppFx89Tropfen = ppR1Leinwand((g, t, sz) => {
  if (t > PP_FX89_DAUER) return;
  const C = PP_FX89_C, cx = sz.cx, cy = sz.cy, hw = sz.hw, hh = sz.hh;
  const fall = hh * 1.4;                                         // Fallhöhe in Zellen

  // ── fallende Tropfen (Kopf + Schweif), die zum Aufprall unten ankommen ──
  for (let i = 0; i < PP_FX89_TROPFEN; i++) {
    const t0 = ppFx89Hash(i * 3 + 1) * 160, u = (t - t0) / (PP_FX89_AUFPRALL - 40);
    if (u <= 0 || u >= 1) continue;
    const x = Math.round(cx + (ppFx89Hash(i * 3 + 2) - 0.5) * hw * 1.1), y = Math.round(cy - fall * (1 - u * u) + hh * 0.25);
    const farbe = i % 3 === 0 ? C.lila : C.gift;
    g.block(x, y - 3, 1, 1, C.dunkel, 1); g.block(x, y - 2, 1, 1, farbe, 1);
    g.block(x - 1, y - 1, 3, 2, farbe, 1); g.put(x, y - 1, C.hell, 1); g.put(x, y + 1, C.dunkel, 1);
  }

  // ── Kleeblatt-Funken (grüne Kreuze), wirbeln um die Zone ──
  for (let i = 0; i < 6; i++) {
    const u = ppFx89K((t - i * 28) / 420);
    if (u <= 0 || u >= 1) continue;
    const w = ppFx89Hash(i * 7 + 3) * Math.PI * 2 + u * 2.4, r = hw * (0.25 + 0.55 * u);
    const x = Math.round(cx + Math.cos(w) * r), y = Math.round(cy - u * hh * 0.5 + Math.sin(w) * r * 0.45), a = 1 - ppFx89K((u - 0.6) / 0.4);
    g.block(x, y - 1, 1, 3, C.hell, a); g.block(x - 1, y, 3, 1, C.hell, a); g.put(x, y, C.weiss, a);
  }

  // ── Aufprall: Pfütze, Ring, Spritzer ──
  const te = t - PP_FX89_AUFPRALL;
  if (te >= 0) {
    const k = ppFx89K(te / 380), deck = 1 - ppFx89K((te - 160) / 220);
    g.glow(cx, cy + hh * 0.3, hw * (0.55 + 0.35 * k), hh * 0.28, [C.dunkel, C.gift, C.hell], deck, 0.9);
    if (te < 200) g.ring(cx, cy + hh * 0.3, hw * (0.2 + 0.7 * te / 200) - 1, hw * (0.2 + 0.7 * te / 200), C.hell, 1 - te / 200);
    for (let i = 0; i < 10; i++) {
      const u = ppFx89K((te - i * 8) / 300);
      if (u <= 0 || u >= 1) continue;
      const w = Math.PI * (1 + ppFx89Hash(i * 5 + 4)), r = u * hw * 0.8;
      g.put(cx + Math.cos(w) * r, cy + hh * 0.3 + Math.sin(w) * r * 0.9 + u * u * 4, i % 2 ? C.gift : C.hell, 1 - u);
    }
  }
}, PP_FX89_DAUER, (p) => ({ breite: Math.max(p.w || 70, 70) * 1.5, hoehe: Math.max(p.h || 96, 96) * 1.6 }), { z: 10106 });

ppFxUeberschreiben('leprochaun_drop', ppFx89Tropfen);
