// THE PIXEL CUP: Ida, the Adept of Destruction, Anzeige. B = Bild (js/bild.js), f = Figur, k = Kampf; alles in ganzen Pixeln und Palettenfarben. Die Haken erklärt js/kaempfer/LIES-MICH.js.
export default {
  symbole: {
    w: ({ M, g }) => { const L = M.lohe; L.ball(g, 21, 20, 7, .5, 3, 1.1); for (const [x, y, t] of [[4, 29, 1], [10, 23, 1.3], [5, 17, 1.6]]) L.boden(g, { x, y: y + 2, r: 3, t, leben: 9, phase: x }); },
    a: ({ M, g, fig }) => { fig('a', 'aktiv', 2, 17, 30); for (const [x, y] of [[6, 9], [28, 9], [6, 29], [28, 29]]) M.lohe.ball(g, x, y, 2, .4, x, .6); },
    s: ({ M, g }) => { for (const [, mal] of M.lohe.lawine(g, { x: 17, y: 30, u: [0, 1], t: 1.1, leben: 9, breit: 13, tief: 7, glut: .25 })) mal(); }, d: ({ M, g, fig }) => { fig('d', 'aktiv', 0, 11, 32); M.lohe.ball(g, 27, 19, 3, .4, 5, .8); },
  },
  /** Ihr Feuer malt js/lohe.js: die Aura um jede Haltung, das gesammelte Feuer in den Händen, Flammen, Brandstellen und die Lawine. */
  unter: (B, f, x, y, reihe) => B.lohe.aura(B.g, f, x, y, reihe),
  ueber: (B, f, x, y, reihe) => B.lohe.haende(B.g, f, x, y, reihe),
  boden: (B, k) => { for (const q of k.feuer) B.ellipse(q.x, q.y, q.r + 2, (q.r + 2) * .45, '#1a1a2e', 6); for (const s of k.flammen) if (s.t > 0) B.ellipse(s.x, s.y, s.r, s.r * .4, '#08060c', 7); },
  mitte: (B, k) => [...k.feuer.map(q => [q.y - 1, () => B.lohe.boden(B.g, q)]), ...k.flammen.filter(s => s.t > 0).map(s => [s.y, () => B.lohe.ball(B.g, s.x, s.y - 9, s.r * .62, s.t, s.phase)]), ...k.lawinen.flatMap(l => B.lohe.lawine(B.g, l))],
  vorfuehrung: {
    blick: { a: 2 }, fern: { w: 50, a: 46, s: 62 }, wartet: ['lawinen', 'flammen'],
    /** In der Vorführung wird sie mit jeder Fähigkeit heißer: kalt, halb, glühend. */
    vorher(p) { p.f.hitze = p.hitze = ((p.zahl = (p.zahl || 0) + 1) % 3 + 2) % 3 / 2; },
    takt(p) { p.f.hitze = p.hitze = p.hitze || 0; },
  },
};
