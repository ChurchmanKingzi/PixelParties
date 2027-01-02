// THE PIXEL CUP: Beato, the Butterfly Witch, Daten. Nur Zahlen, Texte und kleine Rechnungen, KEINE Importe (wird als Erstes geladen). Was die Felder bedeuten: js/kaempfer/LIES-MICH.js.
export default {
  held: {
    name: 'Beato', voll: 'Beato, the Butterfly Witch', lp: 130, musik: 'beato', passiv: ['Golden Butterflies', 'Any damage releases slow butterflies that turn enemies into kittens.'],
    faehig: {
      w: { name: 'Butterfly Swarm', art: 'magisch', vor: .2, nach: .52, schaden: 1, anzahl: 7, text: 'They chase enemies. Five quick hits turn one into a kitten!' },
      a: { name: 'Golden Gust', art: 'magisch', vor: .26, nach: .52, treff: .28, schaden: 8, text: 'Her wings blow enemies away. Hitting a wall hurts!' },
      s: { name: 'Butterfly Cloud', art: 'magisch', vor: .42, nach: 0, schaden: 1, anzahl: 16, text: 'Hold to fly as a golden butterfly inside a biting swarm.' },
      d: { name: 'Slap', art: 'physisch', vor: .09, nach: .38, treff: .14, schaden: 5, text: 'A slap that makes a kitten for a moment.' },
    },
  },
  skins: { 'beato-the-golden-witch': 'Beato the Golden Witch' },
  koerper: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  extra: ['falter'], gleich: ['falter'], zusatz: ['beato-fluegel'],      // als Schmetterling sieht sie mit jedem Skin gleich aus
  ausfall: 80, arm: 38,
  effekte: ['falter', 'boe'],
  klaenge: { wolke: ['federn', 1.1, 1.1], fluegel: ['federn', 1, .7], windstoss: { spiel: 'elem_wind', volume: .9, rate: 1.25 }, verpuppen: ['licht', .8, 1.3], gestalt: ['verwandlung', 1.1, .9] },
  farbteile: { beato: { was: [338, 372], ohne: ['crimson'] }, 'beato-the-golden-witch': { was: [338, 372], ohne: ['crimson'] } },
  raeumt: ['d', 34], stoert: (d) => [.2 + d / 100, 130],
  labor: {
    weite: { w: [0, 165, 99], a: [0, 80, 14], s: [0, 120, 99], d: [0, 30, 99] }, platz: { w: 100, a: 45, s: 60, d: 18 },
  },
};
