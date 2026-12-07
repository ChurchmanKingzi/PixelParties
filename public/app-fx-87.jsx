// app-fx-87: Unguarded Gate — DAS TOR SPRINGT AUF (`gate_open`; Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/unguarded-gate.js) schickt `play_zone_animation { type: 'gate_open', owner, heroIdx, zoneSlot: -1, duration: 1100 }` auf den wirkenden Helden.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppR1Leinwand` → `ppFxZelleGedeckelt`). Kein Alpha (Deckung nur als Bayer-Dither), keine Drehung, keine Verläufe.
//  0–250 ms: ein Holztor mit Eisenbändern und Steinrahmen baut sich im Dither auf (geschlossen). 250–700 ms: die beiden Flügel schwingen auf (die Flügel werden schmaler, wie von
//  der Seite gesehen) und Licht strömt aus dem Spalt. 700 ms: Lichtblitz, Funken steigen auf. 850–1100 ms: Tor und Licht lösen sich im Dither auf.
//  Klang: `ZONE_ANIM_SFX.gate_open` (app-shared.jsx).
// ═════════════════════════════════════════════════════════════════
const PP_FX87_C = {
  holz: ppHex('#6e4421'), holzDunkel: ppHex('#3a2412'), holzHell: ppHex('#9d612f'), eisen: ppHex('#3e3e51'), eisenHell: ppHex('#9aa3b6'),
  stein: ppHex('#808898'), steinDunkel: ppHex('#3e3e51'), licht: ppHex('#f9ecb3'), gold: ppHex('#fad54a'), weiss: ppHex('#ffffff'),
};
const PP_FX87_DAUER = 1100, PP_FX87_AUF = 250, PP_FX87_OFFEN = 700;
const ppFx87K = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ppFx87Hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };

const ppFx87Tor = ppR1Leinwand((g, t, sz) => {
  if (t > PP_FX87_DAUER) return;
  const C = PP_FX87_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const gw = Math.max(8, Math.round(sz.hw * 0.62)), gh = Math.max(12, Math.round(sz.hh * 0.95));   // halbe Torbreite / halbe Torhöhe in Zellen
  const ein = ppFx87K(t / PP_FX87_AUF), aus = ppFx87K((t - 850) / 250), deck = ein * (1 - aus);
  const auf = ppFx87K((t - PP_FX87_AUF) / (PP_FX87_OFFEN - PP_FX87_AUF)), schwung = auf * auf * (3 - 2 * auf);   // 0 zu → 1 offen (ease)
  const x0 = cx - gw, x1 = cx + gw, y0 = cy - gh, y1 = cy + gh;

  // ── Licht hinter den Flügeln (nur sichtbar, wo die Flügel auseinanderstehen) ──
  const spalt = Math.round(schwung * gw * 0.8);
  if (spalt > 0) {
    g.block(cx - spalt, y0 + 2, spalt * 2, gh * 2 - 2, C.licht, deck);
    g.block(cx - Math.max(1, spalt - 2), y0 + 2, Math.max(2, spalt * 2 - 4), gh * 2 - 2, C.weiss, deck * 0.9);
    // Strahlen nach vorn: gestrichelte Lichtbahnen, die mit dem Öffnen länger werden
    for (let i = -3; i <= 3; i++) {
      const bx = cx + i * Math.max(2, Math.round(spalt / 3)), l = Math.round(schwung * gh * (0.7 + 0.2 * ((i + 3) % 2)));
      for (let s = 0; s < l; s += 2) g.put(bx, y1 + 1 + s, i % 2 ? C.gold : C.licht, deck * (1 - s / (l + 1)));
    }
  }

  // ── Torflügel: Planken, Eisenbänder, Nieten; schmaler beim Aufschwingen ──
  const lw = Math.max(2, Math.round(gw * (1 - schwung * 0.78)));       // Breite je Flügel
  for (const seite of [-1, 1]) {
    const fx = seite < 0 ? x0 : x1 - lw;                                // Flügel hängen an den Außenkanten
    g.block(fx, y0, lw, gh * 2, C.holz, deck);
    for (let i = 0; i < lw; i += 3) g.block(fx + i, y0, 1, gh * 2, C.holzDunkel, deck);                 // Plankenfugen
    for (let i = 1; i < lw; i += 6) g.block(fx + i, y0 + 1, 1, gh * 2 - 2, C.holzHell, deck * 0.8);       // Plankenlicht
    for (const by of [y0 + Math.round(gh * 0.5), y0 + Math.round(gh * 1.5)]) {                          // Eisenbänder
      g.block(fx, by - 1, lw, 3, C.eisen, deck);
      g.block(fx, by - 1, lw, 1, C.eisenHell, deck);
      for (let i = 2; i < lw - 1; i += 6) g.put(fx + i, by, C.eisenHell, deck);                         // Nieten
    }
    g.block(seite < 0 ? fx + lw - 1 : fx, y0, 1, gh * 2, C.holzDunkel, deck);                           // Innenkante des Flügels
  }
  // Ring-Griffe in der Mitte, solange das Tor fast zu ist
  if (schwung < 0.25) { g.disc(cx - 2, cy, 2, C.eisenHell, deck); g.disc(cx + 2, cy, 2, C.eisenHell, deck); }

  // ── Steinrahmen: Pfosten + Sturz, im Takt der Bayer-Deckung ──
  g.block(x0 - 3, y0 - 3, 3, gh * 2 + 3, C.stein, deck); g.block(x1, y0 - 3, 3, gh * 2 + 3, C.stein, deck);
  g.block(x0 - 3, y0 - 4, gw * 2 + 6, 4, C.stein, deck);
  g.block(x0 - 3, y0 - 1, gw * 2 + 6, 1, C.steinDunkel, deck);
  g.block(x0 - 3, y0 - 3, 1, gh * 2 + 3, C.steinDunkel, deck); g.block(x1 + 2, y0 - 3, 1, gh * 2 + 3, C.steinDunkel, deck);

  // ── Lichtblitz beim vollen Öffnen ──
  if (t >= PP_FX87_OFFEN && t < PP_FX87_OFFEN + 220) {
    const k = (t - PP_FX87_OFFEN) / 220;
    g.glow(cx, cy, gw * (1.2 + k), gh * (0.9 + 0.5 * k), [C.gold, C.licht, C.weiss], 1 - k, 0.8);
  }
  // ── Funken steigen aus dem Spalt auf ──
  for (let i = 0; i < 16; i++) {
    const t0 = PP_FX87_OFFEN - 120 + i * 18, u = ppFx87K((t - t0) / 520);
    if (u <= 0 || u >= 1) continue;
    const x = cx + (ppFx87Hash(i * 7 + 3) - 0.5) * gw * 1.6, y = cy + gh * 0.5 - u * gh * (1.4 + ppFx87Hash(i * 7 + 4) * 0.8);
    g.put(x, y, i % 3 === 0 ? C.weiss : (i % 3 === 1 ? C.licht : C.gold), 1 - u);
    if (u < 0.5) g.put(x, y + 1, C.gold, 1 - u * 2);
  }
}, PP_FX87_DAUER, (props) => {
  const w = Math.max(props.w || 70, 70), h = Math.max(props.h || 96, 96);
  return { breite: Math.ceil(w * 2.2), hoehe: Math.ceil(h * 2.2) };
}, { z: 10106 });

ppFxUeberschreiben('gate_open', ppFx87Tor);
