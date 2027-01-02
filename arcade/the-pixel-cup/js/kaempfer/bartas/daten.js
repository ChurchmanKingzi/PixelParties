// THE PIXEL CUP: Bomb Berserker Bartas, Daten. Nur Zahlen, Texte und kleine Rechnungen, KEINE Importe (wird als Erstes geladen). Was die Felder bedeuten: js/kaempfer/LIES-MICH.js.
export default {
  held: {
    name: 'Bartas', voll: 'Bomb Berserker Bartas', lp: 150, musik: 'bartas', passiv: ['Explosive Touch', 'His punch makes the target explode. Too close, and Bartas blows up, too!'],
    beruehrung: { radius: 25, weit: 30, schaden: 8 },      // Explosive Touch: Die Explosion sitzt auf dem getroffenen Ziel; wer näher als `weit` dran ist, explodiert mit, Bartas selbst erst näher als `radius`
    faehig: {
      w: { name: 'X Marks the Spot', art: 'magisch', vor: .08, nach: .34, schaden: 15, text: 'Blows up after one second. Hits Bartas, too!' },
      a: { name: 'Big Bang', art: 'magisch', vor: 1, nach: .7, schaden: 26, text: 'Charges up and blasts all around him. Easy to interrupt!' },
      s: { name: 'Triple X', art: 'magisch', vor: .2, nach: .5, schaden: 10, text: 'Three marks, one after another. They hit Bartas, too!' },
      d: { name: 'Punch', art: 'physisch', vor: .14, nach: .5, treff: .16, schaden: 3, text: 'A heavy straight punch.' },
    },
  },
  skins: { 'alien-invader-bartas': 'Alien Invader Bartas' },
  koerper: { gewicht: 'schwer', schwebt: 0, gang: 'lauf', wurfhoehe: 9, wummst: true },
  extra: ['los'],
  ausfall: 45, arm: 44,
  effekte: ['aura', 'wirbel'],
  klaenge: { aufladen: ['aufladen', 1.1, 1.7] },
  farbteile: { bartas: { was: 'grau', ohne: ['silver'] }, 'alien-invader-bartas': { was: 'haut', ohne: ['ember', 'gold'] } },
  raeumt: ['d', 38], stoert: [.14, 34],
  labor: {
    weite: { w: [18, 74, 24], a: [0, 80, 99], s: [40, 110, 34], d: [0, 36, 99] }, platz: { w: 46, a: 30, s: 78, d: 30 },
    mos: {      // wo eine Spielweise des Labors für ihn anders aussieht
      'Abstand halten': { was: (b, f, d) => (d < 32 ? b.treffbar('d') : b.treffbar('w') || b.treffbar('s')) },
      'Wegstoßen': { was: (b, f, d) => (d < 60 ? b.treffbar('d') : b.treffbar('w')) },
    },
  },
};
