// THE PIXEL CUP: Grand Inquisitor Karian, Daten. Nur Zahlen, Texte und kleine Rechnungen, KEINE Importe (wird als Erstes geladen). Was die Felder bedeuten: js/kaempfer/LIES-MICH.js.
export default {
  held: {
    name: 'Karian', voll: 'Grand Inquisitor Karian', lp: 160, musik: 'theme_trials', passiv: ['Snake Sword', 'His slash snaps far ahead and even pierces his own boulders.'],
    faehig: {
      w: { name: 'Boulder', art: 'physisch', vor: .18, nach: .34, schaden: 0, text: 'A pebble grows into a solid boulder with 10 HP. Great cover!' },
      a: { name: 'Bed of Spikes', art: 'physisch', vor: .3, nach: .4, schaden: 2, text: 'Spikes that hurt with every step, Karian included.' },
      s: { name: 'Serpent Spin', art: 'physisch', vor: .6, nach: .54, treff: .3, schaden: 12, crash: 16, text: 'Hurls everybody away. Into a boulder hurts a lot more!' },
      d: { name: 'Snake Slash', art: 'physisch', vor: .38, nach: .32, treff: .14, schaden: 3, text: 'Snaps forward with a very long reach.' },
    },
  },
  skins: { 'mega-warrior-karian': 'Mega-Warrior Karian' },
  koerper: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  ausfall: 15, arm: 80,
  effekte: ['fels', 'stachel'],
  klaenge: { griff: ['anlauf', .6, 1.6], wurf: { spiel: 'slash', volume: .4, rate: .8 }, streuen: ['bluete', .7, .8], stacheln: ['einschlag', 1, 1.3], ausholen: ['aufladen', .7, 2.2], klinge: { spiel: 'slash', volume: .7, rate: 1.8 }, wirbelklinge: { spiel: 'slash', volume: 1, rate: .75 } },
  farbteile: { karian: { was: [340, 371], ohne: ['crimson', 'violet'] }, 'mega-warrior-karian': { was: [340, 372], ohne: ['crimson'] } },      // nur die Schärpe; das Violett der Robe hat auch seine Klinge
  raeumt: ['d', 62], stoert: [.38, 68],
  labor: {
    weite: { w: [30, 130, 30], a: [20, 76, 24], s: [0, 53, 99], d: [0, 72, 9] }, platz: { w: 60, a: 55, s: 30, d: 56 },
    mos: {      // wo eine Spielweise des Labors für ihn anders aussieht
      'Abstand halten': { was: (b, f, d) => (d < 72 ? b.treffbar('d') : b.treffbar('a') || (b.k.dinge.length < 2 ? b.treffbar('w') : null)), nah: () => 67 },
      'Wegstoßen': { was: (b, f, d) => (d < 50 ? b.treffbar('s') : b.treffbar('d') || b.treffbar('a')), nah: () => 52 },
    },
  },
};
