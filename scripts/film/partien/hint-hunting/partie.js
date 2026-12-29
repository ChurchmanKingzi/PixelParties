'use strict';
// Folge 3 „Hint Hunting“: keine Partie, sondern drei Puzzles aus der Bibliothek des Spiels (data/puzzles). Welches aufgenommen und gezeigt wird, sagt die Szene (FILM_SZENE):
// p1 „Already Burning“ · p2 „Return to Sender“ · p3a „Spend It for Her“, Dexters Fehlversuch · p3b dasselbe, Inyas Lösung. Alle anderen Szenen zeigen kein Spielfeld (lib/flach.js); dort ist die Aufnahme ohne Bedeutung.
const ja = { confirmed: true }, ALICE = ['hero-1-0'], STELLAN = ['hero-1-1'], BEIDE = ['hero-1-0', 'hero-1-2'];   // 0 Alice · 1 Stellan · 2 Barker
const PUZZLES = {
  p1: { puzzle: 'easy/Already Burning', zug: async z => { await z.Q(1, 0, 'Pocket Catapult', [['hero-1-1']]); await z.PH(3); await z.SP('Heat Wave', 0); } },
  p2: { puzzle: 'medium/Return to Sender', zug: async z => { await z.H(0, 'Kazena'); await z.H(0, 'Mumie', [['hero-1-2']]); await z.PH(3); await z.SP('Boiling Oil', 1); } },
  // Dexter antwortet auf das erste Martyry mit The Master's Plan: Cute Camera negiert ihn, am Ende steht Stellan mit genau 60
  p3a: { puzzle: 'hard/Spend It for Her', zug: async z => { await z.CR(1, 0, 'Haressassin', [ALICE, { cardName: "The Master's Plan", source: 'hand' }]); await z.CR(0, 0, 'Cosmic Skeleton', [ALICE, ja]); await z.CR(1, 1, 'Mr. Jiggles', [BEIDE]); } },
  // Inya gibt zuerst Shamanic Curse her. Die Camera kostet 7 Gold, für die zweite reichen die letzten 3 nicht, und der Plan geht durch: 2 Poison auf Stellan
  p3b: { puzzle: 'hard/Spend It for Her', zug: async z => { await z.CR(1, 0, 'Haressassin', [ALICE, { cardName: 'Shamanic Curse', source: 'hand' }]); await z.CR(0, 0, 'Cosmic Skeleton', [ALICE, ja, STELLAN]); await z.CR(1, 1, 'Mr. Jiggles', [BEIDE]); } },
};
const P = PUZZLES[process.env.FILM_SZENE] || PUZZLES.p1;
module.exports = {
  spieler: 'Dexter', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'dueltisch', serie: true, gegnerDeck: 'campaign-academy_dom', puzzle: P.puzzle, zuege: { 1: P.zug },
  deck: require('../nathan-dom/partie.js').deck /* nur, damit das Filmkonto ein Deck hat */, zieht: [{ main: [], pot: [] }, { main: [], pot: [] }],
  karten: ['Silent Water Mizune', /* Szene 2 */ 'Tharx, the Never-Losing General', 'Layn, Defender of Deri', 'Ingo, Investor of Evil', 'Alice, the Puppeteer Girl', 'Wall Breaker General Ralzish', 'Gathering Storm',
    /* Puzzles */ 'Pocket Catapult', 'Heat Wave', 'Fireball', 'Burning Finger', 'Boiling Oil', 'Mummy Maker Machine', 'Mummy Token', 'Tempeste, the Weather Fairy', 'Kazena, the Storming Rebel', 'Haressassin', 'Cosmic Skeleton', 'Mr. Jiggles', 'Martyry', 'Cute Camera', "The Master's Plan", 'Shamanic Curse', 'Natas, the Master of Hell', 'Rusty Touch', 'Tool Freezer', 'Off Duty'],
  figuren: ['chuck-the-crazy-veteran', 'wall-breaker-general-ralzish', /* Puzzles */ 'thorad-strength-of-coolness', 'baaliel-the-demon-general', 'saya-the-plant-princess', 'klaus-the-cult-leader', 'fiedel-the-mercenary-mage', 'rafflesia-the-poison-princess', 'kazena-the-storming-rebel', 'gon-the-frostbringer', 'damus-the-prophet-of-apocalypse', 'heragas-the-monster-slayer', 'tempeste-the-weather-fairy', 'natas-the-master-of-hell', 'sabrina-the-psychic-witch', 'alice-the-puppeteer-girl', 'stellan-the-calm-cat', 'barker-the-monster-tamer', 'haressassin', 'mr-jiggles', 'cosmic-skeleton'],
};
