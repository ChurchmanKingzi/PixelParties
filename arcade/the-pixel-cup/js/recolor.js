// THE PIXEL CUP: Recolors. Kämpfen mehr Kopien eines Kämpfers mit, als es Aussehen gibt, tragen die übrigen eine Farbvariante; der Spieler darf sie immer frei wählen (Spielgestalter 2.1.2027).
// Es gibt dafür KEINE Blätter: Die Farben werden beim ersten Gebrauch aus denen des Aussehens umgerechnet, darum hat jeder neue Kämpfer und jeder neue Skin sofort alle Recolors. Umgefärbt wird
// nur, was Kleidung oder Haar ist; Haut, Umrisse, Augenweiß, Flammen, Falter und Waffen bleiben. Was das ist, findet `teile` selbst heraus (die auffälligste Farbfamilie, sonst das Grau);
// passt das einmal nicht, bekommt das Aussehen eine Zeile in TEILE. Alle Zielfarben stehen in data/palette.json.
// Ein Aussehen mit Recolor heißt `<look>~<farbe>` (monia~emerald), ohne ist es das Aussehen selbst. Ohne Browser nutzbar bis auf `RecolorBlaetter`.
import { looks, lookName } from './helden.js';

/** Die Farben mit ihren Rampen von dunkel nach hell, in der Reihenfolge, in der sie von selbst vergeben werden (benachbarte sehen sich nie ähnlich). */
export const FARBEN = {
  crimson: { name: 'Crimson', rampe: ['#2a0404', '#520a0c', '#8b0d0d', '#b21a29', '#e73b41', '#fe7476', '#f9b3b3'] }, emerald: { name: 'Emerald', rampe: ['#0f2412', '#1a4128', '#167927', '#20ac37', '#3ddc57', '#75f091', '#b3f9b8'] },
  gold: { name: 'Gold', rampe: ['#332300', '#8b5b04', '#c68206', '#c79e05', '#f8ca21', '#ffe469', '#fff196'] }, azure: { name: 'Azure', rampe: ['#00213f', '#02398c', '#0351c9', '#3866f0', '#4580f6', '#66b6ff', '#b4dff8'] },
  violet: { name: 'Violet', rampe: ['#170b28', '#401a66', '#58238c', '#7a2bd0', '#a159e9', '#b38ed7', '#d9c0ec'] }, ember: { name: 'Ember', rampe: ['#311402', '#7d3911', '#aa5300', '#cf5f00', '#ff8b1a', '#f4ae64', '#f7e0b5'] },
  aqua: { name: 'Aqua', rampe: ['#00213f', '#223962', '#1788bd', '#07aec5', '#3adfcb', '#7ce9dc', '#b6eff7'] }, rose: { name: 'Rose', rampe: ['#4b1021', '#710122', '#c80480', '#ea2f80', '#fc69c6', '#f8b4df', '#fae5eb'] },
  silver: { name: 'Silver', rampe: ['#222222', '#3e3e51', '#59606e', '#808898', '#a5b0c0', '#d2d2db', '#ffffff'] },
};
/** Setts Umriss auf seinem Porträt (28×28): die spitze Kapuze, darunter die Schultern. */
const KUTTE = (x, y) => (y < 11 ? Math.abs(x - 14) < 1.5 + Math.max(0, y - 2) * .62 : Math.abs(x - 13.5) < 9.5) && y > 0;
/** Ausnahmen von der Automatik: umriss = (x, y) → gehört im Porträt zur Figur (sonst zählen nur die Farben); was = Farbton von…bis (Grad, darf über 360 laufen), 'grau' oder 'haut'; ohne = Recolors, die dem Aussehen selbst zu ähnlich sehen. */
const TEILE = {
  monia: { was: [195, 240], ohne: ['azure'] }, 'lightning-fast-monia': { was: [34, 56], ohne: ['gold'] }, 'delusional-monia': { was: [228, 285], ohne: ['violet'] },
  bartas: { was: 'grau', ohne: ['silver'] }, 'alien-invader-bartas': { was: 'haut', ohne: ['ember', 'gold'] },
  beato: { was: [338, 372], ohne: ['crimson'] }, 'beato-the-golden-witch': { was: [338, 372], ohne: ['crimson'] },
  karian: { was: [340, 371], ohne: ['crimson', 'violet'] }, 'mega-warrior-karian': { was: [340, 372], ohne: ['crimson'] },      // Karian: nur die Schärpe; das Violett der Robe hat auch seine Klinge
  ida: { was: [338, 372], ohne: ['crimson'] }, 'ida-the-fire-princess': { was: [338, 372], ohne: ['crimson'] },
  sett: { was: 'grau', ohne: ['silver'], umriss: KUTTE }, 'sett-dunking-on-you': { was: 'grau', ohne: ['silver'], umriss: KUTTE },      // die Felsen auf seinem Kartenbild sind so grau wie er
};

const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m; let h = 0; if (c) h = M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4; return [h * 60, M ? c / M : 0, r * .3 + g * .59 + b * .11, c]; };      // Farbton, Sättigung, Helligkeit, Buntheit
const zahl = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const haut = (h, s, l) => h >= 12 && h <= 42 && l > .5 && s > .1 && s < .72;
const im = (h, [a, b]) => (h >= a && h <= b) || (h + 360 >= a && h + 360 <= b);
const FEUER = new Set([0xca2c29, 0xf47b22, 0xf6e70e, 0xf7f5b8, 0xff292d, 0xff0000, 0x00ecfe]);      // Flammen (Monia, Ida) und glühende Augen behalten immer ihre Farbe
const passt = (art, [h, s, l, c]) => l > .035 && (art === 'haut' ? h >= 12 && h <= 42 && l > .22 && s > .3 : haut(h, s, l) ? false : art === 'grau' ? c < .1 && l < .62 : c > .07 && s > .22 && im(h, art));

/** Was lässt sich an diesem Aussehen umfärben? farben: Map Farbe (0xRRGGBB) → Zahl der Pixel, aus seiner Grundhaltung. Rückgabe { art, von, bis }: welche Farben, und ihre Helligkeit. */
export function teile(look, farben) {
  const L = [...farben].map(([f, n]) => ({ n, q: hsl(f >> 16, f >> 8 & 255, f & 255) })); let art = (TEILE[look] || {}).was;
  if (!art) {
    const menge = (a, wert = () => 1) => L.reduce((z, { n, q }) => z + (passt(a, q) ? n * wert(q) : 0), 0); let best = [0, 'grau']; for (let a = 45; a < 360; a += 10) { const w = menge([a, a + 60], q => .3 + q[3]); if (w > best[0]) best = [w, [a, a + 60]]; }      // ab 45°: davor liegen Haut, Leder und Flammen
    art = best[0] && menge(best[1]) > L.reduce((z, { n, q }) => z + (q[2] > .035 ? n : 0), 0) * .12 ? best[1] : 'grau';
  }
  const h = L.filter(({ q }) => passt(art, q)).map(({ q }) => q[2]); return { art, von: h.length ? Math.min(...h) : 0, bis: h.length ? Math.max(...h) : 1 };
}
/** Die umgerechnete Farbe (0xRRGGBB) oder dieselbe, wenn sie bleibt. T = Ergebnis von `teile`. Gleiche Helligkeitsstufen wie im Original, nur etwas gespreizt, damit dunkle Kleider Farbe zeigen. */
export function umgefaerbt(f, { art, von, bis }, farbe) {
  if (FEUER.has(f)) return f; const q = hsl(f >> 16, f >> 8 & 255, f & 255); if (!passt(art, q)) return f; const p = Math.max(0, Math.min(1, (q[2] - von) / (bis - von || 1))), ziel = .4 * q[2] + .6 * (.14 + p ** .75 * .7) + (art === 'grau' ? .06 : .05);
  const z = FARBEN[farbe].rampe.map(zahl).reduce((x, y) => (Math.abs(hsl(...y)[2] - ziel) < Math.abs(hsl(...x)[2] - ziel) ? y : x)); return z[0] << 16 | z[1] << 8 | z[2];
}

// ── Namen ──
export const grund = (look) => look.split('~')[0], farbeVon = (look) => look.split('~')[1] || null;
export const mitFarbe = (look, farbe) => (farbe ? grund(look) + '~' + farbe : grund(look));
/** Alle Recolors eines Aussehens (ohne das Aussehen selbst). */
export const recolors = (look) => Object.keys(FARBEN).filter(f => !((TEILE[grund(look)] || {}).ohne || []).includes(f)).map(f => mitFarbe(look, f));
export const vollerName = (id, look) => lookName(id, grund(look));
export const farbName = (look) => (farbeVon(look) ? FARBEN[farbeVon(look)].name : 'Original');
export const farbton = (look) => (farbeVon(look) ? FARBEN[farbeVon(look)].rampe : null);
/** Alles, was ein Kämpfer tragen kann, in der Reihenfolge, in der es vergeben wird: erst jedes echte Aussehen, dann Recolors. */
export const alleLooks = (id) => [...looks(id), ...Object.keys(FARBEN).flatMap(f => looks(id).filter(l => recolors(l).includes(mitFarbe(l, f))).map(l => mitFarbe(l, f)))];

// ── Blätter (nur im Browser) ──
const HOECHSTENS = 7;      // so viele umgefärbte Aussehen bleiben im Speicher (je eines rund 20 MB)
export class RecolorBlaetter {
  /** blaetter: Name → { bild, m } (main.js); bilder: Name → Bild (Porträts). Danach gibt es blaetter['monia~gold-idle'] und bilder['portraet-monia~gold']. */
  constructor(blaetter, bilder) { Object.assign(this, { blaetter, bilder, lager: new Map(), T: {}, tafel: {} }); }
  melde(id, look, bewegungen) {
    for (const r of recolors(look)) {
      for (const a of bewegungen) { const von = this.blaetter[look + '-' + a], n = r + '-' + a; if (!von) continue; const ich = this; this.blaetter[n] = a === 'falter' ? von : { get bild() { return ich.blatt(r, n, von.bild); }, get m() { return von.m; } }; }      // als Falter sieht Beato immer gleich aus
      const ich = this, p = this.bilder['portraet-' + look]; let fertig = null; Object.defineProperty(this.bilder, 'portraet-' + r, { configurable: true, enumerable: true, get() { return fertig || (fertig = ich.faerbe(p, r, true)); } });
    }
  }
  blatt(look, n, bild) {
    let L = this.lager.get(look); if (L) this.lager.delete(look); else L = new Map(); this.lager.set(look, L); if (!L.has(n)) L.set(n, this.faerbe(bild, look));
    while (this.lager.size > HOECHSTENS) this.lager.delete(this.lager.keys().next().value); return L.get(n);
  }
  daten(bild) { const c = document.createElement('canvas'); c.width = bild.width; c.height = bild.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bild, 0, 0); return [c, g, g.getImageData(0, 0, c.width, c.height)]; }
  teileVon(look) { const l = grund(look); if (this.T[l]) return this.T[l]; const d = this.daten(this.blaetter[l + '-idle'].bild)[2].data, n = new Map(); for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 127) { const f = d[i] << 16 | d[i + 1] << 8 | d[i + 2]; n.set(f, (n.get(f) || 0) + 1); } this.farben = this.farben || {}; this.farben[l] = n; return this.T[l] = teile(l, n); }
  /** nurSprite: im Porträt (Kartenbild) nur Farben anfassen, die es so ähnlich in den umgefärbten Teilen der Figur gibt, damit der Hintergrund bleibt. */
  faerbe(bild, look, nurSprite = false) {
    const T = this.teileVon(look), farbe = farbeVon(look), M = this.tafel[look] = this.tafel[look] || new Map(), [c, g, d] = this.daten(bild), p = new Uint32Array(d.data.buffer), eigene = nurSprite && [...this.farben[grund(look)].keys()].filter(f => umgefaerbt(f, T, farbe) !== f), nah = (f) => eigene.some(e => Math.hypot((e >> 16) - (f >> 16), (e >> 8 & 255) - (f >> 8 & 255), (e & 255) - (f & 255)) < 22); const umriss = nurSprite && (TEILE[grund(look)] || {}).umriss; let alt = -1, neu = 0;
    for (let i = 0; i < p.length; i++) {
      const v = p[i]; if (v >>> 24 < 128) continue; if (v === alt && !umriss) { p[i] = neu; continue; } alt = v; const f = (v & 255) << 16 | v & 0xff00 | v >> 16 & 255; let z = M.get(f); if (z === undefined) M.set(f, z = umgefaerbt(f, T, farbe)); if (nurSprite && (!nah(f) || (umriss && !umriss(i % bild.width, Math.floor(i / bild.width))))) z = f;
      neu = p[i] = (v & 0xff000000 | (z & 255) << 16 | z & 0xff00 | z >> 16) >>> 0;
    }
    g.putImageData(d, 0, 0); return c;
  }
}
