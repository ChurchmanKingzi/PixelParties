// THE PIXEL CUP: Bomb Berserker Bartas, Anzeige. B = Bild (js/bild.js), f = Figur, k = Kampf; alles in ganzen Pixeln und Palettenfarben. Die Haken erklärt js/kaempfer/LIES-MICH.js.
export default {
  symbole: {
    w: ({ fx }) => fx('kreuz', 2, 17, 17),
    a: ({ S, g, fig }) => { const q = S.b['fx-explosion-gross'], [ax, ay] = q.m.anker; g.drawImage(q.bild, 3 * q.m.frameWidth + ax - 17, ay - 30, 34, 34, 0, 0, 34, 34); fig('los', 'schlag', 2, 17, 33); },
    s: ({ fx }) => { fx('kreuz', 2, 8, 23); fx('kreuz', 2, 27, 23); fx('kreuz', 2, 17, 10); }, d: ({ fx, fig }) => { fx('faustknall', 1, 27, 18); fig('d', 'schlag', 0, 11, 32); },
  },
  /** Beim Aufladen lodert seine Aura, und er zittert. */
  unter(B, f) { if (f.anim !== 'a' || f.teil !== 'schleife') return; const a = B.b['fx-aura'], k = Math.floor(f.uhr * 14) % a.m.frames; B.zelle(a, 0, k, f.x - a.m.anker[0], f.y - a.m.anker[1] + 4); },
  versatz: (f) => (f.anim === 'a' && f.teil === 'schleife' ? Math.floor(f.uhr * 30) % 2 : 0),
  vorfuehrung: { fern: { s: 70 } },      // das Dreierkreuz liegt weiter draußen: der Partner läuft hinein
};
