// app-fx-90: Blessing of the Sun — SONNENSEGEN (`blessing_sun`; Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/blessing-of-the-sun.js) schickt `play_zone_animation { type: 'blessing_sun', owner, heroIdx, zoneSlot, zoneType: 'ability', duration: 900 }` auf die Zone der
//  geschützten Ability (ohne `zoneType` auf eine Support Zone).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppR1Leinwand` → `ppFxZelleGedeckelt`). Kein Alpha (Deckung nur als Bayer-Dither), keine Drehung, keine Verläufe.
//  0–250 ms: eine Pixel-Sonne (Scheibe mit Kranz aus Strahlen) geht über der Zone auf. 200 ms: die Strahlen schießen in die Zone und bilden einen goldenen Schutzring; 250–650 ms: Ring
//  und Funkeln halten, dann dithert alles weg (900 ms). Klang: `ZONE_ANIM_SFX.blessing_sun` (app-shared.jsx).
// ═════════════════════════════════════════════════════════════════
const PP_FX90_C = { dunkel: ppHex('#aa5300'), orange: ppHex('#ff8b1a'), gold: ppHex('#f8ca21'), hell: ppHex('#fffbd2'), weiss: ppHex('#ffffff') };
const PP_FX90_DAUER = 900, PP_FX90_STRAHL = 200, PP_FX90_STRAHLEN = 12;
const ppFx90K = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ppFx90Hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };

const ppFx90Sonne = ppR1Leinwand((g, t, sz) => {
  if (t > PP_FX90_DAUER) return;
  const C = PP_FX90_C, cx = sz.cx, cy = sz.cy, hw = sz.hw, hh = sz.hh;
  const sx = cx, sy = cy - hh * 0.95;                              // Sonne über der Zone
  const auf = ppFx90K(t / 250), weg = 1 - ppFx90K((t - 650) / 250);  // Aufgang / Verschwinden (Deckung nur als Dither)
  const r = Math.max(2, Math.round(hw * 0.32 * auf));

  // ── Sonnenscheibe mit Kranz ──
  if (auf > 0) {
    g.glow(sx, sy, r * 2.1, r * 2.1, [C.dunkel, C.orange, C.gold], weg * auf, 0.8);
    g.ring(sx, sy, 0, r, C.gold, weg);
    g.ring(sx, sy, 0, Math.max(1, r - 2), C.hell, weg);
    for (let i = 0; i < 8; i++) {
      const w = (i / 8) * Math.PI * 2, r0 = r + 2, r1 = r + 2 + Math.round(r * 0.6 * auf);
      g.line(Math.round(sx + Math.cos(w) * r0), Math.round(sy + Math.sin(w) * r0), Math.round(sx + Math.cos(w) * r1), Math.round(sy + Math.sin(w) * r1), i % 2 ? C.orange : C.gold, weg);
    }
  }

  // ── Strahlen schießen von der Sonne in die Zone (harte Linien, versetzt) ──
  const te = t - PP_FX90_STRAHL;
  if (te >= 0) {
    for (let i = 0; i < PP_FX90_STRAHLEN; i++) {
      const u = ppFx90K((te - i * 12) / 260);
      if (u <= 0) continue;
      const zx = cx + (i / (PP_FX90_STRAHLEN - 1) - 0.5) * hw * 1.5, zy = cy + (ppFx90Hash(i + 11) - 0.5) * hh * 0.5;
      const kopfX = sx + (zx - sx) * u, kopfY = sy + (zy - sy) * u, fuss = Math.max(0, u - 0.28);
      g.line(Math.round(sx + (zx - sx) * fuss), Math.round(sy + (zy - sy) * fuss), Math.round(kopfX), Math.round(kopfY), i % 3 === 0 ? C.hell : C.gold, weg);
      g.put(Math.round(kopfX), Math.round(kopfY), C.weiss, weg);
    }
    // ── goldener Schutzring um die Zone ──
    const k = ppFx90K((te - 150) / 200);
    if (k > 0) {
      const rr = hw * (0.9 + 0.12 * Math.sin(te / 90));
      g.ring(cx, cy, Math.round(rr) - 1, Math.round(rr), C.gold, weg * k);
      g.ring(cx, cy, Math.round(rr) - 3, Math.round(rr) - 2, C.hell, weg * k * 0.6);
      for (let i = 0; i < 8; i++) {                                // Funkeln: kleine Kreuze, blinken im Bildtakt
        if (Math.floor(te / 66 + i) % 3) continue;
        const w = ppFx90Hash(i * 5 + 2) * Math.PI * 2, rf = rr * (0.4 + 0.5 * ppFx90Hash(i * 3 + 9));
        const x = Math.round(cx + Math.cos(w) * rf), y = Math.round(cy + Math.sin(w) * rf * 0.8);
        g.block(x, y - 1, 1, 3, C.hell, weg); g.block(x - 1, y, 3, 1, C.hell, weg); g.put(x, y, C.weiss, weg);
      }
    }
  }
}, PP_FX90_DAUER, (p) => ({ breite: Math.max(p.w || 70, 70) * 1.7, hoehe: Math.max(p.h || 96, 96) * 2.1 }), { z: 10106 });

ppFxUeberschreiben('blessing_sun', ppFx90Sonne);
