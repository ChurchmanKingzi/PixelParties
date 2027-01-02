// THE PIXEL CUP: die Kämpfer mit Werten, Texten und Skins. Neuer Kämpfer: Eintrag hier, Bewegung in ART (figur.js), Wirkung der Fähigkeiten in
// Kampf.schlag (kampf.js), Verhalten der CPU in cpu.js, Blätter aus tools/figuren.py, Skins aus tools/skins.py.
// Es gibt KEINE Abklingzeiten (Spielgestalter 2.1.2027: „wie in Smash Bros.“): Jede Fähigkeit ist immer da, ihr Risiko steckt in den Zeiten (Sekunden):
//   vor = Startup bis zum Schlag, nach = End-Lag danach (volle Blöße, wenn sie verfehlt), treff = nach einem TREFFER darf man den End-Lag schon so früh abbrechen und
//   nachsetzen. art = 'physisch' oder 'magisch' (Spielgestalter 2.1.2027: JEDE Fähigkeit ist das eine oder das andere): Wer stumm ist (sett.js), kann nichts Magisches. schaden = Lebenspunkte. D ist bei jedem ein einfacher Nahkampfangriff; Besonderheiten sind Passiven. musik = bgm_<name> des Hauptspiels, läuft, wenn man gegen ihn antritt.
export const HELDEN = {
  monia: {
    name: 'Monia', voll: 'Cool Rescuer Monia', lp: 120, musik: 'monia', passiv: ['Hover', 'Flies over anything on the ground.'],
    faehig: {
      w: { name: 'Air Star', art: 'physisch', vor: .05, nach: .38, schaden: 2, text: 'Punches a fast star of compressed air.' },
      a: { name: 'Rocket Slam', art: 'physisch', vor: .4, nach: .6, treff: .2, schaden: 6, text: 'Crashes down. The quake stuns everybody nearby.' },
      s: { name: 'Jet Dash', art: 'physisch', vor: .14, nach: .96, treff: .42, schaden: 5, text: 'Dashes ahead and hurls away whoever is in the way.' },
      d: { name: 'Hook', art: 'physisch', vor: .07, nach: .43, treff: .14, schaden: 5, text: 'A quick punch with a little knockback.' },
    },
  },
  bartas: {
    name: 'Bartas', voll: 'Bomb Berserker Bartas', lp: 150, musik: 'bartas', passiv: ['Explosive Touch', 'His punch makes the target explode. Too close, and Bartas blows up, too!'],
    beruehrung: { radius: 25, weit: 30, schaden: 8 },      // Explosive Touch: Die Explosion sitzt auf dem getroffenen Ziel; wer näher als `weit` dran ist, explodiert mit, Bartas selbst erst näher als `radius`
    faehig: {
      w: { name: 'X Marks the Spot', art: 'magisch', vor: .08, nach: .34, schaden: 15, text: 'Blows up after one second. Hits Bartas, too!' },
      a: { name: 'Big Bang', art: 'magisch', vor: 1, nach: .7, schaden: 26, text: 'Charges up and blasts all around him. Easy to interrupt!' },
      s: { name: 'Triple X', art: 'magisch', vor: .2, nach: .5, schaden: 10, text: 'Three marks, one after another. They hit Bartas, too!' },
      d: { name: 'Punch', art: 'physisch', vor: .14, nach: .5, treff: .16, schaden: 3, text: 'A heavy straight punch.' },
    },
  },
  beato: {
    name: 'Beato', voll: 'Beato, the Butterfly Witch', lp: 130, musik: 'beato', passiv: ['Golden Butterflies', 'Any damage releases slow butterflies that turn enemies into kittens.'],
    faehig: {
      w: { name: 'Butterfly Swarm', art: 'magisch', vor: .2, nach: .52, schaden: 1, anzahl: 7, text: 'They chase enemies. Five quick hits turn one into a kitten!' },
      a: { name: 'Golden Gust', art: 'magisch', vor: .26, nach: .52, treff: .28, schaden: 8, text: 'Her wings blow enemies away. Hitting a wall hurts!' },
      s: { name: 'Butterfly Cloud', art: 'magisch', vor: .42, nach: 0, schaden: 1, anzahl: 16, text: 'Hold to fly as a golden butterfly inside a biting swarm.' },
      d: { name: 'Slap', art: 'physisch', vor: .09, nach: .38, treff: .14, schaden: 5, text: 'A slap that makes a kitten for a moment.' },
    },
  },
  karian: {
    name: 'Karian', voll: 'Grand Inquisitor Karian', lp: 160, musik: 'theme_trials', passiv: ['Snake Sword', 'His slash snaps far ahead and even pierces his own boulders.'],
    faehig: {
      w: { name: 'Boulder', art: 'physisch', vor: .18, nach: .34, schaden: 0, text: 'A pebble grows into a solid boulder with 10 HP. Great cover!' },
      a: { name: 'Bed of Spikes', art: 'physisch', vor: .3, nach: .4, schaden: 2, text: 'Spikes that hurt with every step, Karian included.' },
      s: { name: 'Serpent Spin', art: 'physisch', vor: .6, nach: .54, treff: .3, schaden: 12, crash: 16, text: 'Hurls everybody away. Into a boulder hurts a lot more!' },
      d: { name: 'Snake Slash', art: 'physisch', vor: .38, nach: .32, treff: .14, schaden: 3, text: 'Snaps forward with a very long reach.' },
    },
  },
  ida: {                                               // Paare [kalt, glühend]: je mehr Leben sie verloren hat, desto weiter rechts (ida.js)
    name: 'Ida', voll: 'Ida, the Adept of Destruction', lp: 160, musik: 'lunapele', passiv: ['Burning Rage', 'Starts weak, but every wound makes her hotter and stronger!'],
    faehig: {
      w: { name: 'Wildfire', art: 'magisch', vor: [.66, .5], nach: [1.05, .7], treff: .5, schaden: [2, 6], dauer: [.45, .75], tempo: [270, 380], r: [0, 5], brand: [1, 1.6], brennt: [1.6, 3.5], fleck: [5, 9], text: 'Zigzags ahead as a flame and sets the ground on fire.' },
      a: { name: 'Crossfire', art: 'magisch', vor: [.4, .2], nach: [.55, .34], schaden: [1.75, 3.5], anzahl: [1, 2], tempo: [180, 250], leben: [.3, .6], r: [4, 9], frisst: [1, 2], text: 'Flames shoot out in an X, but never straight ahead!' },
      s: { name: 'Flame Avalanche', art: 'magisch', vor: [1.2, .9], nach: [1, .65], schaden: [12, 25], breit: [16, 50], tief: [7, 15], tempo: [52, 74], leben: [3, 7], text: 'A huge wall of fire rolls ahead. Easy to interrupt!' },
      d: { name: 'Burning Fist', art: 'physisch', vor: [.16, .1], nach: [.52, .36], treff: .14, schaden: [2, 7], weite: [16, 21], stoss: [130, 230], text: 'A simple punch with a fist on fire.' },
    },
  },
  sett: {                                              // seine Skelette mit allen Werten: SKELETT in skelette.js
    name: 'Sett', voll: 'Sett, the Adept of Necromancy', lp: 100, musik: 'theme_skeletons', passiv: ['Bone Dust', 'Skeletons crumble to dust. It blinds foes and makes his next one bigger!'],
    faehig: {
      w: { name: 'Skeleton Archer', art: 'magisch', vor: .45, nach: .45, schaden: 0, text: 'Keeps its distance and shoots. Charged up: a rain of arrows!' },
      a: { name: 'Skeleton Death Knight', art: 'magisch', vor: .75, nach: .6, schaden: 0, text: 'Its blade silences magic. Charged up: it slashes the air!' },
      s: { name: 'Skeleton Bard', art: 'magisch', vor: .6, nach: .5, schaden: 0, text: 'Its song helps Sett and all skeletons. The solo protects!' },
      d: { name: 'Bone Grab', art: 'physisch', vor: .2, nach: .55, treff: .22, schaden: 3, text: 'A long arm of bones grabs someone and throws them away.' },
    },
  },
};
export const KOEPFE = Object.keys(HELDEN);
export const GEWICHT_TEXT = { leicht: ['Light', 'fast, but easy to interrupt'], mittel: ['Medium', 'balanced'], schwer: ['Heavy', 'slow, but hard to interrupt'] };
export const TASTEN = ['w', 'a', 's', 'd'];

// AUSSEHEN („Look“): die Grundfigur und ihre Skins aus Pixel Parties (data/skins.json). Die Blätter eines Skins (tools/skins.py) haben dieselben Bilder, Zeiten und Düsen wie das
// Original, nur das Aussehen ist anders; darum gibt es für sie keine eigene .json. Regeln (Spielgestalter 1.1.2027): Selbst spielen darf man einen Skin nur, wenn man ihn in Pixel
// Parties freigeschaltet hat; der Gegner darf jeden tragen. Zwei Kämpfer sehen nie gleich aus; reichen die Skins nicht, tragen die übrigen Recolors (recolor.js, aufstellung.js).
export const SKINS = { monia: { 'lightning-fast-monia': 'Lightning-Fast Monia', 'delusional-monia': 'Delusional Monia' }, bartas: { 'alien-invader-bartas': 'Alien Invader Bartas' }, beato: { 'beato-the-golden-witch': 'Beato the Golden Witch' }, karian: { 'mega-warrior-karian': 'Mega-Warrior Karian' }, ida: { 'ida-the-fire-princess': 'Ida the Fire Princess' }, sett: { 'sett-dunking-on-you': 'Sett Dunking on You' } };
export const looks = (id) => [id, ...Object.keys(SKINS[id] || {})];
export const lookName = (id, look) => (SKINS[id] && SKINS[id][look]) || HELDEN[id].voll;
/** besitz: Menge der freigeschalteten Skins (Namen). */
export const lookFrei = (id, look, besitz) => look === id || besitz.has(lookName(id, look));
/** Was der Gegner tragen darf; im Spiegelkampf alles außer dem eigenen Aussehen. */
export const gegnerLooks = (id, ich, ichLook) => looks(id).filter(l => id !== ich || l !== ichLook);
