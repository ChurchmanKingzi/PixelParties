// THE PIXEL CUP: Cool Rescuer Monia, Anzeige. B = Bild (js/bild.js), f = Figur, k = Kampf; alles in ganzen Pixeln und Palettenfarben. Die Haken erklärt js/kaempfer/LIES-MICH.js.
export default {
  symbole: {
    w: ({ S, M }) => M.zelle(S.b['fx-stern'], 0, 2, 7, 7),
    a: ({ fig }) => fig('a', 'sturz', 2, 17, 32), s: ({ fig }) => fig('s', 'schleife', 0, 21, 31), d: ({ fig }) => fig('d', 'schlag', 0, 13, 32),
  },
  /** Die Flammen ihres Jetpacks, von hinten gesehen liegen sie vor den Beinen. */
  unter: (B, f, x, y) => B.flammen(f, x, y, f.bild),
  ueber: (B, f, x, y) => { if (f.blick >= 5) B.flammen(f, x, y, f.bild, true); },
  schatten: (B, k) => { for (const s of k.sterne) B.ellipse(s.x, s.y, 5, 2, '#08060c', 8); },
  mitte: (B, k) => k.sterne.map(s => [s.y, () => { const q = B.b['fx-stern']; B.zelle(q, 0, Math.floor(s.t * 22) % q.m.frames, s.x - 10, s.y - s.z - 10); }]),
  vorfuehrung: { blick: { a: 2 } },
};
