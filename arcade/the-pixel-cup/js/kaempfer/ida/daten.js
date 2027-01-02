// THE PIXEL CUP: Ida, the Adept of Destruction, Daten. Nur Zahlen, Texte und kleine Rechnungen, KEINE Importe (wird als Erstes geladen). Was die Felder bedeuten: js/kaempfer/LIES-MICH.js.
export default {
  held: {      // Paare [kalt, glühend]: je mehr Leben sie verloren hat, desto weiter rechts (ida.js)
    name: 'Ida', voll: 'Ida, the Adept of Destruction', lp: 160, musik: 'lunapele', passiv: ['Burning Rage', 'Starts weak, but every wound makes her hotter and stronger!'],
    faehig: {
      w: { name: 'Wildfire', art: 'magisch', vor: [.66, .5], nach: [1.05, .7], treff: .5, schaden: [2, 6], dauer: [.45, .75], tempo: [270, 380], r: [0, 5], brand: [1, 1.6], brennt: [1.6, 3.5], fleck: [5, 9], text: 'Zigzags ahead as a flame and sets the ground on fire.' },
      a: { name: 'Crossfire', art: 'magisch', vor: [.4, .2], nach: [.55, .34], schaden: [1.75, 3.5], anzahl: [1, 2], tempo: [180, 250], leben: [.3, .6], r: [4, 9], frisst: [1, 2], text: 'Flames shoot out in an X, but never straight ahead!' },
      s: { name: 'Flame Avalanche', art: 'magisch', vor: [1.2, .9], nach: [1, .65], schaden: [12, 25], breit: [16, 50], tief: [7, 15], tempo: [52, 74], leben: [3, 7], text: 'A huge wall of fire rolls ahead. Easy to interrupt!' },
      d: { name: 'Burning Fist', art: 'physisch', vor: [.16, .1], nach: [.52, .36], treff: .14, schaden: [2, 7], weite: [16, 21], stoss: [130, 230], text: 'A simple punch with a fist on fire.' },
    },
  },
  skins: { 'ida-the-fire-princess': 'Ida the Fire Princess' },
  koerper: { gewicht: 'mittel', schwebt: 0, gang: 'lauf', wehrlos: 's', schleifen: true,
    hoehe: (f) => (f.anim === 'w' && f.teil === 'schleife' ? 6 : 0) },
  ausfall: 110, arm: 42,
  effekte: [],
  klaenge: { entflammt: { spiel: 'elem_fire', volume: .8, rate: 1.1 }, zischt: ['ramme', 1, 1.5], funken: ['zisch', .8, 1.2], feuerstoss: { spiel: 'elem_fire', volume: .7, rate: 1.5 }, glimmt: ['aufladen', 1, 1.3], lawine: { spiel: 'explosion_big', volume: .9, rate: .8 }, grollt: ['feuer', .9, .7], brennt: { spiel: 'burn', volume: .7, rate: 1.2 }, zisch: ['zisch', .6, 1.5, .1] },
  farbteile: { ida: { was: [338, 372], ohne: ['crimson'] }, 'ida-the-fire-princess': { was: [338, 372], ohne: ['crimson'] } },
  raeumt: ['d', 32], stoert: [.3, 50],
  labor: {
    weite: { w: [20, 140, 26], a: [0, 95, 14], s: [40, 220, 30], d: [0, 29, 99] }, platz: { w: 80, a: 55, s: 130, d: 18 },
    dreh: { a: 1 },      // ihr X geht nie geradeaus
  },
};
