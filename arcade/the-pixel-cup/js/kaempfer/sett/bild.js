// THE PIXEL CUP: Sett, the Adept of Necromancy, Anzeige. B = Bild (js/bild.js), f = Figur, k = Kampf; alles in ganzen Pixeln und Palettenfarben. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { Figur } from '../../figur.js';
import { zerfalle } from '../../skelette.js';
const skelett = ({ M, g }, n, r, k, x, y) => { const e = M.gruft.gross(n, r, k, 1); g.drawImage(e.c, x - e.x, y - e.y); };

export default {
  /** W, A, S: das Skelett selbst; D: der Arm. */
  symbole: {
    w: (q) => skelett(q, 'archer-w', 0, 1, 15, 33), a: (q) => skelett(q, 'knight-d', 7, 2, 11, 36), s: (q) => skelett(q, 'bard-idle', 0, 20, 16, 32),
    d: ({ S, M, look }) => { const f = new Figur('sett', S.fb.sett, 7, 33, 0); f.look = look; f.starte('d'); f.ereignisse = []; f._teil(1); f.bild = f.a; f.imTeil = 1; f.hoehe = f.z = 0; f.arm = { weit: 13 }; M.figur(f); },
  },
  /** Der Knochenarm; Skelette, Staub, Pfeile und Risse malt js/gruft.js. */
  unter: (B, f) => B.gruft.arm(f, false),
  ueber: (B, f) => B.gruft.arm(f, true),
  boden: (B, k) => { for (const h of k.hagel) B.gruft.ziel(h); for (const s of k.pfeile) B.ellipse(s.x - s.dx * 4, s.y - s.dy * 3, 4, 1.6, '#08060c', 8); for (const s of k.risse) B.ellipse(s.x, s.y, s.lang * (.35 + .65 * Math.abs(s.dy)), 3 + s.lang * .4 * Math.abs(s.dx), '#08060c', 5); },
  mitte: (B, k) => [...k.staub.map(s => [s.y - 3, () => B.gruft.staub(s)]), ...k.pfeile.map(s => [s.y, () => B.gruft.fliegt(s)]), ...k.hagel.map(h => [h.y + h.r * .4, () => B.gruft.hagel(h)]), ...k.risse.map(s => [s.y + 4, () => B.gruft.riss(s)])],
  effekt: (B, e) => B.gruft.effekt(e),
  /** Ein Diener: sein Bild und die Anzeige darüber. */
  diener: { bild: (B, d) => B.gruft.skelett(d), darueber: (B, d) => B.gruft.balken(d) },
  /** Neben den HP über seinem Kopf: So viel Knochenstaub hat er bei sich. */
  marke(S, f, x, y) { if (f.pulver > 0) S.pulver(f.pulver, x, y); },
  vorfuehrung: {
    fern: { w: 62, a: 50, s: 56, d: 12 },
    /** Erst ein paar normale Angriffe, dann das Kunststück, dann zerfällt es, und er holt sich den Staub. */
    takt(p, dt) { const { kampf } = p; for (const d of kampf.diener) { if (!(d.auftritt > 0) && !d.gezeigt) { d.gezeigt = true; d.ladung = .62; } if (d.id === 'bard') d.ladung = Math.min(1, d.ladung + dt * .2); if (d.uhr - (d.seitwann || (d.seitwann = d.uhr)) > 7.5) zerfalle(kampf, d); } },
  },
};
