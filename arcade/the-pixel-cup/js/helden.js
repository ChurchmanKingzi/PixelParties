// THE PIXEL CUP: die Kämpfer mit Werten, Texten und Skins. Neuer Kämpfer: Eintrag hier, Bewegung in ART (figur.js), Wirkung der Fähigkeiten in
// Kampf.schlag (kampf.js), Verhalten der CPU in cpu.js, Blätter aus tools/figuren.py, Skins aus tools/skins.py.
// Es gibt KEINE Abklingzeiten (Spielgestalter 2.1.2027: „wie in Smash Bros.“): Jede Fähigkeit ist immer da, ihr Risiko steckt in den Zeiten (Sekunden):
//   vor = Startup bis zum Schlag, nach = End-Lag danach (volle Blöße, wenn sie verfehlt), treff = nach einem TREFFER darf man den End-Lag schon so früh abbrechen und
//   nachsetzen. schaden = Lebenspunkte. D ist bei jedem ein einfacher Nahkampfangriff; Besonderheiten sind Passiven. musik = bgm_<name> des Hauptspiels, läuft, wenn man gegen ihn antritt.
export const HELDEN = {
  monia: {
    name: 'Monia', voll: 'Cool Rescuer Monia', lp: 120, musik: 'monia', passiv: ['Hover', 'Flies over anything on the ground.'],
    faehig: {
      w: { name: 'Air Star', vor: .05, nach: .38, schaden: 2, text: 'Punches a fast star of compressed air.' },
      a: { name: 'Rocket Slam', vor: .4, nach: .6, treff: .2, schaden: 6, text: 'Crashes down. The quake stuns everybody nearby.' },
      s: { name: 'Jet Dash', vor: .14, nach: .96, treff: .42, schaden: 5, text: 'Dashes ahead and hurls away whoever is in the way.' },
      d: { name: 'Hook', vor: .07, nach: .43, treff: .14, schaden: 5, text: 'A quick punch with a little knockback.' },
    },
  },
  bartas: {
    name: 'Bartas', voll: 'Bomb Berserker Bartas', lp: 150, musik: 'bartas', passiv: ['Explosive Touch', 'His punch makes the target explode. Too close, and Bartas blows up, too!'],
    beruehrung: { radius: 25, weit: 30, schaden: 8 },      // Explosive Touch: Die Explosion sitzt auf dem getroffenen Ziel; wer näher als `weit` dran ist, explodiert mit, Bartas selbst erst näher als `radius`
    faehig: {
      w: { name: 'X Marks the Spot', vor: .08, nach: .34, schaden: 15, text: 'Blows up after one second. Hits Bartas, too!' },
      a: { name: 'Big Bang', vor: 1, nach: .7, schaden: 26, text: 'Charges up and blasts all around him. Easy to interrupt!' },
      s: { name: 'Triple X', vor: .2, nach: .5, schaden: 10, text: 'Three marks, one after another. They hit Bartas, too!' },
      d: { name: 'Punch', vor: .14, nach: .5, treff: .16, schaden: 3, text: 'A heavy straight punch.' },
    },
  },
  beato: {
    name: 'Beato', voll: 'Beato, the Butterfly Witch', lp: 130, musik: 'beato', passiv: ['Golden Butterflies', 'Any damage releases slow butterflies that turn enemies into kittens.'],
    faehig: {
      w: { name: 'Butterfly Swarm', vor: .2, nach: .52, schaden: 1, anzahl: 7, text: 'They chase enemies. Five quick hits turn one into a kitten!' },
      a: { name: 'Golden Gust', vor: .26, nach: .52, treff: .28, schaden: 8, text: 'Her wings blow enemies away. Hitting a wall hurts!' },
      s: { name: 'Butterfly Cloud', vor: .42, nach: 0, schaden: 1, anzahl: 16, text: 'Hold to fly as a golden butterfly inside a biting swarm.' },
      d: { name: 'Slap', vor: .09, nach: .38, treff: .14, schaden: 5, text: 'A slap that makes a kitten for a moment.' },
    },
  },
  karian: {
    name: 'Karian', voll: 'Grand Inquisitor Karian', lp: 160, musik: 'theme_trials', passiv: ['Snake Sword', 'His slash snaps far ahead and even pierces his own boulders.'],
    faehig: {
      w: { name: 'Boulder', vor: .18, nach: .34, schaden: 0, text: 'A pebble grows into a solid boulder with 10 HP. Great cover!' },
      a: { name: 'Bed of Spikes', vor: .3, nach: .4, schaden: 2, text: 'Spikes that hurt with every step, Karian included.' },
      s: { name: 'Serpent Spin', vor: .6, nach: .54, treff: .3, schaden: 12, crash: 16, text: 'Hurls everybody away. Into a boulder hurts a lot more!' },
      d: { name: 'Snake Slash', vor: .38, nach: .32, treff: .14, schaden: 3, text: 'Snaps forward with a very long reach.' },
    },
  },
  ida: {                                               // Paare [kalt, glühend]: je mehr Leben sie verloren hat, desto weiter rechts (ida.js)
    name: 'Ida', voll: 'Ida, the Adept of Destruction', lp: 160, musik: 'lunapele', passiv: ['Burning Rage', 'Starts weak, but every wound makes her hotter and stronger!'],
    faehig: {
      w: { name: 'Wildfire', vor: [.6, .42], nach: [1.05, .7], treff: .5, schaden: [2, 6], dauer: [.45, .75], tempo: [270, 380], r: [0, 5], brand: [1, 1.6], brennt: [1.6, 3.5], fleck: [5, 9], text: 'Zigzags ahead as a flame and sets the ground on fire.' },
      a: { name: 'Crossfire', vor: [.4, .2], nach: [.55, .34], schaden: [1.75, 3.5], anzahl: [1, 2], tempo: [180, 250], leben: [.3, .6], r: [4, 9], frisst: [1, 2], text: 'Flames shoot out in an X, but never straight ahead!' },
      s: { name: 'Flame Avalanche', vor: [1.2, .9], nach: [1, .65], schaden: [12, 25], breit: [16, 50], tief: [7, 15], tempo: [52, 74], leben: [3, 7], text: 'A huge wall of fire rolls ahead. Easy to interrupt!' },
      d: { name: 'Burning Fist', vor: [.16, .1], nach: [.52, .36], treff: .14, schaden: [2, 7], weite: [16, 21], stoss: [130, 230], text: 'A simple punch with a fist on fire.' },
    },
  },
};
export const KOEPFE = Object.keys(HELDEN);
export const GEWICHT_TEXT = { leicht: ['Light', 'fast, but easy to interrupt'], mittel: ['Medium', 'balanced'], schwer: ['Heavy', 'slow, but hard to interrupt'] };
export const TASTEN = ['w', 'a', 's', 'd'];

// AUSSEHEN („Look“): die Grundfigur und ihre Skins aus Pixel Parties (data/skins.json). Die Blätter eines Skins (tools/skins.py) haben dieselben Bilder, Zeiten und Düsen wie das
// Original, nur das Aussehen ist anders; darum gibt es für sie keine eigene .json. Regeln (Spielgestalter 1.1.2027): Selbst spielen darf man einen Skin nur, wenn man ihn in Pixel
// Parties freigeschaltet hat; der Gegner darf jeden tragen. Zwei Kämpfer sehen nie gleich aus; reichen die Skins nicht, tragen die übrigen Recolors (recolor.js, aufstellung.js).
export const SKINS = { monia: { 'lightning-fast-monia': 'Lightning-Fast Monia', 'delusional-monia': 'Delusional Monia' }, bartas: { 'alien-invader-bartas': 'Alien Invader Bartas' }, beato: { 'beato-the-golden-witch': 'Beato the Golden Witch' }, karian: { 'mega-warrior-karian': 'Mega-Warrior Karian' }, ida: { 'ida-the-fire-princess': 'Ida the Fire Princess' } };
export const looks = (id) => [id, ...Object.keys(SKINS[id] || {})];
export const lookName = (id, look) => (SKINS[id] && SKINS[id][look]) || HELDEN[id].voll;
/** besitz: Menge der freigeschalteten Skins (Namen). */
export const lookFrei = (id, look, besitz) => look === id || besitz.has(lookName(id, look));
/** Was der Gegner tragen darf; im Spiegelkampf alles außer dem eigenen Aussehen. */
export const gegnerLooks = (id, ich, ichLook) => looks(id).filter(l => id !== ich || l !== ichLook);
