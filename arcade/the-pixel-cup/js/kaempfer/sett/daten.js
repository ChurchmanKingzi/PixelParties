// THE PIXEL CUP: Sett, the Adept of Necromancy, Daten. Nur Zahlen, Texte und kleine Rechnungen, KEINE Importe (wird als Erstes geladen). Was die Felder bedeuten: js/kaempfer/LIES-MICH.js.
/** Setts Umriss auf seinem Porträt (28×28): die spitze Kapuze, darunter die Schultern. */
const KUTTE = (x, y) => (y < 11 ? Math.abs(x - 14) < 1.5 + Math.max(0, y - 2) * .62 : Math.abs(x - 13.5) < 9.5) && y > 0;
export default {
  held: {      // seine Skelette mit allen Werten: SKELETT in skelette.js
    name: 'Sett', voll: 'Sett, the Adept of Necromancy', lp: 100, musik: 'theme_skeletons', passiv: ['Bone Dust', 'Skeletons crumble to dust. It blinds foes and makes his next one bigger!'],
    faehig: {
      w: { name: 'Skeleton Archer', art: 'magisch', vor: .45, nach: .45, schaden: 0, text: 'Keeps its distance and shoots. Charged up: a rain of arrows!' },
      a: { name: 'Skeleton Death Knight', art: 'magisch', vor: .75, nach: .6, schaden: 0, text: 'Its blade silences magic. Charged up: it slashes the air!' },
      s: { name: 'Skeleton Bard', art: 'magisch', vor: .6, nach: .5, schaden: 0, text: 'Its song helps Sett and all skeletons. The solo protects!' },
      d: { name: 'Bone Grab', art: 'physisch', vor: .2, nach: .55, treff: .22, schaden: 3, text: 'A long arm of bones grabs someone and throws them away.' },
    },
  },
  skins: { 'sett-dunking-on-you': 'Sett Dunking on You' },
  koerper: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  ausfall: 0, arm: 66,
  /** Seine Skelette als Figuren (Werte und Verhalten: js/skelette.js). bewegungen = Blätter; wurzelt: lässt sich nicht umwerfen; lockt: [Vorrang, Umkreis], in dem Gegner von sich aus auf es losgehen. */
  diener: {
    archer: { koerper: { gewicht: 'leicht', schwebt: 0, gang: 'lauf' }, bewegungen: ['idle', 'lauf', 'w', 'd', 's', 'treffer', 'schleudern', 'wackeln'] },
    knight: { koerper: { gewicht: 'schwer', schwebt: 0, gang: 'lauf' }, bewegungen: ['idle', 'lauf', 'd', 's', 'treffer', 'schleudern', 'wackeln'] },
    bard: { koerper: { gewicht: 'mittel', schwebt: 0, gang: 'lauf', wurzelt: true, lockt: [30, 60] }, bewegungen: ['idle', 's', 'treffer', 'schleudern', 'wackeln'] },
  },
  effekte: [],
  klaenge: { murmelt: ['dunkel', .7, 1.5], beschwoert: { spiel: 'summon', volume: .75, rate: .8 }, verstaerkt: { spiel: 'buff', volume: .8, rate: .8 }, greift: { spiel: 'pull_crack', volume: .8, rate: 1.1 }, schleudert: ['anlauf', 1.1, .8], saugt: { spiel: 'pull_swell', volume: .6, rate: 1.5 }, zerfaellt: ['zerschellt', 1, 1.25], spannt: ['federn', .9, .8], schiesst: { spiel: 'projectile', volume: .7, rate: 1.3 }, hagel: { spiel: 'elem_wind', volume: .6, rate: 1.7 }, einschlaege: ['einschlag', .7, 1.9], pfeiltrifft: ['treffer', .8, 1.5], knochenhieb: { spiel: 'slash', volume: .7, rate: .9 }, riss: { spiel: 'elem_dark', volume: .8, rate: 1.3 }, solo: ['show', 1, 1.15] },
  farbteile: { sett: { was: 'grau', ohne: ['silver'], umriss: KUTTE }, 'sett-dunking-on-you': { was: 'grau', ohne: ['silver'], umriss: KUTTE } },      // die Felsen auf seinem Kartenbild sind so grau wie er
  raeumt: ['d', 54], stoert: [.3, 56],
  labor: {
    weite: { w: [0, 400, 99], a: [0, 400, 99], s: [0, 400, 99], d: [0, 62, 11] }, platz: { w: 120, a: 110, s: 130, d: 45 },
  },
};
