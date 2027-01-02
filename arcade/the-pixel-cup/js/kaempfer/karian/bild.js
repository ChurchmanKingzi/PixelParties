// THE PIXEL CUP: Grand Inquisitor Karian, Anzeige. B = Bild (js/bild.js), f = Figur, k = Kampf; alles in ganzen Pixeln und Palettenfarben. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { zerbrich } from '../../objekte.js';
import { DREHUNG } from '../../karian.js';

export default {
  symbole: {
    w: ({ S, M }) => M.zelle(S.b['fx-fels'], 0, 5, -5, -3), a: ({ S, M }) => { for (const [v, x, y] of [[0, 17, 15], [1, 8, 20], [2, 26, 20], [0, 4, 30], [2, 14, 29], [1, 22, 30], [0, 31, 31]]) M.zelle(S.b['fx-stachel'], v, 3, x - 6, y - 14); },
    s: ({ M, fig }) => { M.schweif({ winkel: 5.9, x: 17, y: 27, imTeil: 9, klein: true }); fig('d', 'aktiv', 0, 12, 32); }, d: ({ fig }) => fig('d', 'aktiv', 1, 8, 27),
  },
  /** Sein Schlangenschwert ist eine eigene Ebene (`glieder`, `klinge` in js/bild.js). */
  unter: (B, f, x, y, reihe, k) => B.klinge(f, x, y, reihe, false, k),
  ueber: (B, f, x, y, reihe, k) => B.klinge(f, x, y, reihe, true, k),
  /** Wirbelattacke: seine Schlagpose durch alle acht Richtungen. */
  reihe: (f) => (f.anim === 's' && f.teil === 'schleife' ? (f.blick + Math.floor(f.imTeil / DREHUNG * 8)) % 8 : f.reihe),
  vorfuehrung: {
    fern: { w: 66, a: 74, s: 30, d: 48 },
    /** Der Partner läuft durch die Stacheln; der Fels verschwindet wieder. */
    takt(p, dt) { const { kampf } = p; p.steht += dt; if (kampf.stacheln.length && p.steht > 1) p.fern = Math.floor(p.steht / .9) % 2 ? 26 : 74; if (p.steht > 3.4) kampf.dinge.forEach(d => zerbrich(kampf, d)); },
  },
};
