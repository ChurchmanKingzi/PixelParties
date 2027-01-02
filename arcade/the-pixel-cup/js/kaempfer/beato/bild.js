// THE PIXEL CUP: Beato, the Butterfly Witch, Anzeige. B = Bild (js/bild.js), f = Figur, k = Kampf; alles in ganzen Pixeln und Palettenfarben. Die Haken erklärt js/kaempfer/LIES-MICH.js.
export default {
  symbole: {
    w: ({ S, M }) => { const q = S.b['fx-falter']; for (const [r, i, x, y] of [[2, 0, 5, 4], [0, 0, 17, 3], [2, 1, 24, 11], [1, 0, 11, 13], [3, 0, 20, 20], [0, 1, 4, 22], [2, 0, 13, 24]]) M.zelle(q, r, i, x, y); },
    a: ({ S, g, fig }) => { const q = S.b['fx-boe']; g.drawImage(q.bild, 30, 8, 22, 40, 13, -3, 22, 40); fig('a', 'aktiv', 0, 11, 33); }, s: ({ S, M }) => M.zelle(S.b['beato-falter'], 2, 0, -15, -16), d: ({ fx, fig }) => { fx('faustknall', 1, 27, 18); fig('d', 'aktiv', 0, 13, 32); },
  },
  /** Ihre Flügel; und beim Verpuppen wird sie immer goldener, bis sie ein Falter ist. */
  unter: (B, f, x, y) => B.fluegel(f, x, y, false),
  ueber(B, f, x, y) { B.fluegel(f, x, y, true); if (f.anim === 's') { const blatt = f.look + '-s'; B.zelle(B.b[blatt], f.reihe, f.bild, x, y, B.ton(blatt, f.bild % 2 ? '#ffe469' : '#f0f075', Math.min(16, 3 * f.bild + 1))); } },
  schatten: (B, k) => { for (const s of k.falter) B.ellipse(s.x, s.y, 2.4, 1.2, '#08060c', 9); },
  mitte: (B, k) => [...k.falter.map(s => [s.y, () => B.falter(s)]), ...k.boeen.map(s => [s.y, () => { const q = B.b['fx-boe']; if (s.t > .3 && Math.floor(s.t * 30) % 2) return; B.zelle(q, s.blick, Math.floor(s.t * 20) % q.m.frames, s.x - q.m.anker[0], s.y - 12 - q.m.anker[1]); }])],
  vorfuehrung: {
    fern: { w: 46 }, wartet: ['falter'],
    beginnt(p, t) { p.halte = t === 's' ? 2.6 : 0; },
    /** S „gedrückt halten“: eine Runde als Schmetterling. */
    takt(p, dt) { const { f, kampf } = p; f.gedrueckt = p.halte > 0 ? 's' : null; if (p.halte > 0) { p.halte -= dt; if (f.anim === 'falter') { const w = kampf.zeit * 2.6; p.geh(f, 212 + Math.cos(w) * 30, 154 + Math.sin(w) * 17); } } },
    /** Steht sie nur gegenüber, verwandeln ihre Falter den Vorführenden nicht. */
    gegenueber(kampf, ziel) { kampf.falter = kampf.falter.filter(q => q.von !== ziel); },
  },
};
