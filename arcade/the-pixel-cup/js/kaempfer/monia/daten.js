// THE PIXEL CUP: Cool Rescuer Monia, Daten. Nur Zahlen, Texte und kleine Rechnungen, KEINE Importe (wird als Erstes geladen). Was die Felder bedeuten: js/kaempfer/LIES-MICH.js.
export default {
  held: {
    name: 'Monia', voll: 'Cool Rescuer Monia', lp: 120, musik: 'monia', passiv: ['Hover', 'Flies over anything on the ground.'],
    faehig: {
      w: { name: 'Air Star', art: 'physisch', vor: .05, nach: .38, schaden: 2, text: 'Punches a fast star of compressed air.' },
      a: { name: 'Rocket Slam', art: 'physisch', vor: .4, nach: .6, treff: .2, schaden: 6, text: 'Crashes down. The quake stuns everybody nearby.' },
      s: { name: 'Jet Dash', art: 'physisch', vor: .14, nach: .96, treff: .42, schaden: 5, text: 'Dashes ahead and hurls away whoever is in the way.' },
      d: { name: 'Hook', art: 'physisch', vor: .07, nach: .43, treff: .14, schaden: 5, text: 'A quick punch with a little knockback.' },
    },
  },
  skins: { 'lightning-fast-monia': 'Lightning-Fast Monia', 'delusional-monia': 'Delusional Monia' },
  koerper: { gewicht: 'leicht', schwebt: 8, gang: 'flug',      // schwebt: Höhe über dem Boden; Fallen am Boden treffen sie nicht
    /** Zusätzliche Höhe (Pixel) während einer Bewegung; p = 0..1 innerhalb des Teils. */
    hoehe: (f, p) => (f.anim !== 'a' ? 0 : f.teil === 'steigen' ? 24 * (1 - (1 - p) ** 2) : f.teil === 'sturz' ? 24 * (1 - p * p) : 0) },
  biegt: { w: 170, s: 100 },
  ausfall: 130, arm: 38,
  effekte: ['stern', 'sternknall', 'beben'],
  klaenge: { stern: ['schuss_boss', 1, 1.3], sternknall: ['bluete', .8, 1.3], dash: ['anlauf', 1.1, 1.1], abheben: ['ramme', .9, 1.3], einschlag: ['explosion', 1.2, .6] },
  farbteile: { monia: { was: [195, 240], ohne: ['azure'] }, 'lightning-fast-monia': { was: [34, 56], ohne: ['gold'] }, 'delusional-monia': { was: [228, 285], ohne: ['violet'] } },
  raeumt: ['d', 34], stoert: [.14, 86],
  labor: {
    weite: { w: [0, 160, 9], a: [0, 54, 99], s: [0, 92, 14], d: [0, 30, 99] }, platz: { w: 90, a: 26, s: 60, d: 18 },
  },
};
