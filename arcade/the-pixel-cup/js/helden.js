// THE PIXEL CUP: die Kämpfer mit Werten, Texten und Ersatzfarben. Neuer Kämpfer: Eintrag hier, Bewegung in ART (figur.js), Wirkung der Fähigkeiten in
// Kampf.schlag (kampf.js), Verhalten der CPU in cpu.js, Blätter aus tools/figuren.py.
// Es gibt KEINE Abklingzeiten (Spielgestalter 2.1.2027: „wie in Smash Bros.“): Jede Fähigkeit ist immer da, ihr Risiko steckt in den Zeiten (Sekunden):
//   vor = Startup bis zum Schlag, nach = End-Lag danach (volle Blöße, wenn sie verfehlt), treff = nach einem TREFFER darf man den End-Lag schon so früh abbrechen und
//   nachsetzen. schaden = Lebenspunkte. D ist bei jedem ein einfacher Nahkampfangriff; Besonderheiten sind Passiven. musik = bgm_<name> des Hauptspiels, läuft, wenn man gegen ihn antritt.
export const HELDEN = {
  monia: {
    name: 'Monia', voll: 'Cool Rescuer Monia', lp: 100, musik: 'monia', passiv: ['Hover', 'Flies over anything on the ground.'],
    faehig: {
      w: { name: 'Air Star', vor: .05, nach: .32, schaden: 2, text: 'Punches a fast star of compressed air.' },
      a: { name: 'Rocket Slam', vor: .4, nach: .5, treff: .2, schaden: 6, text: 'Crashes down. The quake stuns everybody nearby.' },
      s: { name: 'Jet Dash', vor: .07, nach: .34, treff: .1, schaden: 6, text: 'Dashes ahead and hurls away whoever is in the way.' },
      d: { name: 'Hook', vor: .07, nach: .27, treff: .12, schaden: 5, text: 'A quick punch with a little knockback.' },
    },
  },
  bartas: {
    name: 'Bartas', voll: 'Bomb Berserker Bartas', lp: 180, musik: 'bartas', passiv: ['Explosive Touch', 'His punch makes the target explode. Too close, and Bartas blows up, too!'],
    beruehrung: { radius: 25, schaden: 12 },      // Explosive Touch: Die Explosion sitzt auf dem getroffenen Ziel; wer näher als `radius` dran ist, auch Bartas selbst, explodiert mit
    faehig: {
      w: { name: 'X Marks the Spot', vor: .08, nach: .34, schaden: 20, text: 'Blows up after one second. Hits Bartas, too!' },
      a: { name: 'Big Bang', vor: 1, nach: .55, schaden: 30, text: 'Charges up and blasts all around him. Easy to interrupt!' },
      s: { name: 'Triple X', vor: .2, nach: .5, schaden: 16, text: 'Three marks, one after another. They hit Bartas, too!' },
      d: { name: 'Punch', vor: .1, nach: .36, treff: .16, schaden: 3, text: 'A heavy straight punch.' },
    },
  },
};
export const KOEPFE = Object.keys(HELDEN);
export const GEWICHT_TEXT = { leicht: ['Light', 'fast, but easy to interrupt'], mittel: ['Medium', 'balanced'], schwer: ['Heavy', 'slow, but hard to interrupt'] };
export const TASTEN = ['w', 'a', 's', 'd'];

// Ersatzfarben für Spiegelkämpfe (dunkle Fassung): Blattfarbe → Palettenfarbe; was fehlt, bleibt. Monia: rotes Haar, violetter Anzug, blaue Flammen.
// Bartas: rotes Haar, aschblaue Haut wie ein Geist.
export const ERSATZ = {
  monia: {
    '001a33': '#2a0404', '002546': '#520a0c', '002e5a': '#710122', '003667': '#8c0014', '083d76': '#a60f39', '014483': '#b5171c', '1e39ff': '#ff9a1a', '7e92ff': '#fff196',
    '000082': '#520a0c', '1000c5': '#c80000', '00fbfc': '#ff8566',
    '40413f': '#401a66', '383937': '#2e0a51', '4d4f4c': '#47117e', '5c5e5b': '#58238c', '2f312e': '#2b0b47', '232422': '#1a0a3a', '1f201e': '#1a0a3a', '1d1f1c': '#170b28', '191b18': '#170b28',
    ca2c29: '#0351c9', f47b22: '#1ca9fd', f6e70e: '#6be9fa', f7f5b8: '#e5f5fa', ffa5a5: '#b3e8f9',
  },
  bartas: {
    676763: '#9d342f', 454542: '#6a1c14', f6bd7b: '#89abdc', ffd5a4: '#b4cff8', f6cd8b: '#b3d8f9', ffe6d5: '#e5edfa', d5a462: '#4e82cb', b47b31: '#405f8c',
    '733900': '#2d4362', '532900': '#223962', 944118: '#2b457e', 665231: '#47117e', '725c36': '#58238c', ffff00: '#b866ff', 848400: '#6618b4', 292114: '#170b28', acd5ff: '#ff9a1a',
  },
};
