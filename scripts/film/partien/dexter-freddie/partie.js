'use strict';
// Folge 8 „Stormy Sea“: Dexter (Spieler 0, unten, beginnt: Gather That Storm!) gegen Freddie (Spieler 1, oben: Aquatic). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
const NI = 0, TA = 1, SE = 2, MI = 0, KI = 1, MA = 2;   // Heldenplätze
const DM = 'Destruction Magic', LEAD = 'Leadership', SM = 'Summoning Magic', SUP = 'Support Magic', ADV = 'Adventurousness', STURM = 'Gathering Storm', AUGE = 'The White Eye', INSEL = "Tarleinn's Floating Island", HAUB = 'Lifeforce Howitzer', FINGER = 'Burning Finger', PFEILE = 'Magic Arrows', FELS = 'Rockfall', GLOVE = 'Magnetic Glove', ANKH = 'Golden Ankh', LAWINE = 'Flame Avalanche', WHEELS = 'Wheels', WALL = 'Firewall', TRAP = 'Booby Trap', BLITZ = 'Flashbang', CLOUD = 'Cloud in a Bottle', HOME = 'Homerun!', KATA = 'Cataclysm',
  SKEL = 'Cosmic Skeleton', GOLEM = 'Water Golem', GARDE = 'Noble Mummy Guards', MASCH = 'Mummy Maker Machine', PEST = 'Afflicted Pests', VERM = 'Afflicted Vermin', KAKT = 'Cactus Creature', SPIN = 'Spider Avalanche', TELE = 'Telekinesis', DOOM = 'Book of Doom', REGEN = 'Rain of Arrows', CHEESE = 'Cute Cheese', GATE = 'Defending the Gate', AQUA = 'Aquatic Arrows', USH = 'Ushabti of the Great Pharaoh', TRUHE = 'Treasure Chest', GEAR = 'Dark Gear', TEE = 'Tea', BEER = 'Beer', RUCK = "Treasure Hunter's Backpack", HORN = 'Horn in a Bottle', QUICK = 'Elixir of Quickness';
const ja = { confirmed: true }, nein = { confirmed: false }, hol = (cardName, source = 'deck') => ({ cardName, source }), platz = (heroIdx, slotIdx) => ({ heroIdx, slotIdx }), H = (p, h) => [`hero-${p}-${h}`], E = (p, h, s) => [`equip-${p}-${h}-${s}`], wahl = optionId => ({ optionId });
// überzählige Karten wandern in dieser Reihenfolge in die Ablage
const ablage = (gs, pi) => { const h = gs.players[pi].hand, c = [TEE, BEER, INSEL, GLOVE, FINGER, HOME, LEAD, FELS].find(k => h.includes(k)); return { cardName: c, handIndex: h.indexOf(c) }; };
module.exports = {
  spieler: 'Dexter', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'dueltisch', serie: 4, bausteine: ['strand'], gegnerDeck: 'campaign-academy_freddie',
  deck: {   // Rowans Deck aus der Kampagne; für diese Folge zwei Golden Ankh und zwei Flame Avalanche (statt Beer, Horn in a Bottle, Boiling Oil und einem Rockfall)
    helden: [{ hero: 'Nicolas, the Hidden Alchemist', ability1: 'Alchemy', ability2: 'Alchemy' }, { hero: 'Tarleinn the Traveler', ability1: DM, ability2: SUP }, { hero: 'Treasure Huntress Semi', ability1: ADV, ability2: ADV }],
    main: { [ANKH]: 2, [LAWINE]: 2, [TRAP]: 1, [FINGER]: 4, [KATA]: 2, [CLOUD]: 2, 'Dark Gear': 2, [DM]: 9, 'Elixir of Mana': 1, 'Fire Bomb': 1, [WALL]: 1, [BLITZ]: 1, [STURM]: 2, [HOME]: 2, [LEAD]: 6, [BEER]: 1, [HAUB]: 1, [PFEILE]: 4, [GLOVE]: 2, 'Resuscitation Potion': 1, [FELS]: 2, 'Snow Cannon': 1, [INSEL]: 2, Tea: 2, [AUGE]: 1, 'The Yeeting': 2, "Treasure Hunter's Backpack": 1, [WHEELS]: 2 },
    pot: { [HORN]: 2, [QUICK]: 1, [BLITZ]: 1, 'Magic Lamp': 1 },   // fünf Potions, eine je Runde: Alchemy läuft in jedem seiner Züge, bis das Potion Deck leer ist (Spielgestalter 2.1.2027)
  },
  tausch: [[1, TRUHE, GATE]],
  zieht: [
    { main: [DM, INSEL, FINGER, PFEILE, KATA, /* Z1 */ DM, /* Horn */ HOME, FINGER, /* Z3 */ INSEL, /* Quickness */ FINGER, BEER, HOME, /* Z5 */ WHEELS, /* Wheels */ CLOUD, TEE, FINGER, /* Insel */ PFEILE, /* Z7 */ GEAR, /* Insel */ PFEILE, /* Z9 */ KATA, /* Horn */ GLOVE, HAUB, RUCK, GLOVE, /* Insel */ LAWINE, /* Z11 */ ANKH, /* Insel */ DM, /* Z13 */ FELS], pot: [HORN, QUICK, BLITZ, 'Magic Lamp', HORN] },
    { main: [SKEL, GATE, GARDE, SM, SM, /* Z2 */ DM, /* Kit */ GOLEM, /* Z4 */ AQUA, /* Kit */ SKEL, /* Mizune */ REGEN, GATE, /* Z6 */ ADV, /* Kit */ KAKT, /* Mizune */ ADV, MASCH, /* Z8 */ ADV, /* Kit */ USH, /* Mizune */ SKEL, KAKT, /* Z10 */ TELE, /* Kit */ DOOM, /* Mizune */ TRAP, GATE, /* Z12 */ TELE, /* Mizune */ TRAP, SM], pot: [] },
  ],
  // Was nebenbei gefragt wird und immer gleich beantwortet werden kann
  zuege: {
    async 1(z) { await z.A(DM, TA, 0); await z.FA(NI, 1, 'Alchemy'); await z.SP(INSEL, TA); await z.PO(HORN); await z.PH(3); await z.AA(SE, 1, 'Adventurousness'); },
    async 2(z) { await z.A(DM, MI, 2); await z.A(SM, KI, 1, [hol(VERM), wahl('B'), [...H(0, NI), ...H(0, TA)]]); await z.U(GARDE, KI); await z.U(GATE, MI); await z.PH(3); await z.S(SKEL, MI, 0); },
    async 3(z) { await z.FA(NI, 1, 'Alchemy'); await z.PO(QUICK); await z.A(DM, TA, 0); await z.PH(3); await z.SP(PFEILE, TA, [[...E(1, MI, 0), ...H(1, MI), ...H(1, KI)]]); },
    async 4(z) { await z.A(SM, KI, 1, [hol(MASCH), wahl('B'), [...H(0, SE), ...H(0, TA)]]); await z.U(GOLEM, KI); await z.U(AQUA, MI); await z.H(MI, 'Mizune', [['surprise-1-0'], ja, H(0, SE), null, hol(AQUA)]); await z.CR(MI, 0, SKEL, [H(0, NI)]); await z.PH(3); await z.S(SKEL, MI, 1); },
    async 5(z) { await z.FA(NI, 1, 'Alchemy'); await z.N(WHEELS); await z.PO(BLITZ); await z.A(SUP, TA, 1); await z.PH(3); await z.SP(FINGER, TA, [E(1, MI, 0), H(0, NI)]); },
    async 6(z) { await z.H(MI, 'Mizune', [['surprise-1-0'], null, hol(AQUA)]); await z.CR(MI, 1, SKEL, [H(0, NI)]); await z.A(ADV, KI, 2, [hol(PEST), wahl('B'), [...H(0, NI), ...H(0, TA)]]); await z.PH(3); await z.SP(REGEN, MI); },
    async 7(z) { await z.FA(NI, 1, 'Alchemy'); await z.PO('Magic Lamp'); await z.N(GEAR, E(1, MI, 1)); await z.PH(3); await z.SP(STURM, TA, [platz(TA, 1), H(0, TA)]); await z.PH(4); await z.E(AUGE, TA, 2); },
    async 8(z) { await z.A(ADV, KI, 2, [hol(VERM), wahl('B'), [...H(0, TA), ...H(0, SE)]]); await z.H(MI, 'Mizune', [['surprise-1-0'], E(0, TA, 0)]); await z.U(GATE, MI); await z.PH(3); await z.S(SKEL, MI, 0); },
    async 9(z) { await z.FA(NI, 1, 'Alchemy'); await z.PO(HORN); await z.PH(3); await z.SP(PFEILE, TA, [[...E(1, MI, 0), ...H(1, MI), ...H(1, MA)], H(0, TA)]); },
    async 10(z) { await z.A(ADV, KI, 2, [hol(SKEL), wahl('A')]); await z.U(KAKT, MI); await z.H(MI, 'Mizune', [['surprise-1-0']]); await z.CR(MI, 0, SKEL, [H(0, TA)]); await z.N(DOOM, [...H(0, NI), ...H(0, TA), ...H(0, SE)]); await z.U(TRAP, MI); await z.SP(TELE, MI, [['surprise-1-0'], H(0, TA)]); await z.U(GATE, MI); await z.PH(3); await z.S(SKEL, MI, 1); },
    async 11(z) { await z.N(ANKH, H(0, TA)); await z.PH(3); await z.SP(LAWINE, TA, [H(0, NI)]); },
    async 12(z) { await z.U(KAKT, MI); await z.H(MI, 'Mizune', [['surprise-1-0']]); await z.CR(MI, 0, SKEL, [H(0, SE)]); await z.U(TRAP, MI); await z.SP(TELE, MI, [['surprise-1-0'], H(0, SE)]); await z.CR(MI, 1, SKEL, [H(0, NI)]); },
    async 13(z) { await z.A(DM, NI, 0); await z.PH(3); await z.SP(PFEILE, NI, [H(1, MI)]); },
  },
  frage: (gs, pi, d, art) => { const t = d?.title || '', n = gs.turn;
    if (t === 'Alchemy') return { antwort: ja };
    if (t === HORN) { const h = gs.players[pi].hand, i = h.map((c, k) => (n === 1 ? [KATA] : [HOME, KATA]).includes(c) ? k : -1).filter(k => k >= 0); return { antwort: { selectedCards: i.map(k => ({ cardName: h[k], handIndex: k })) } }; }   // Zug 1: Cataclysm träfe auch ihn; Zug 9: lauter Karten, die er gerade nicht spielen kann
    if (t === INSEL) return { antwort: ja };
    if (t === CLOUD) return { antwort: ja };
    if (/^Wheels/.test(t)) return { antwort: d.type === 'optionPicker' ? wahl(d.options[0].id) : ablage(gs, pi) };
    if (t === GARDE) return { antwort: ja };
    if (t === GATE) return { antwort: ja };
    if (t === 'Magic Lamp') return { antwort: pi ? hol(LAWINE, 'revealed') : { selectedCards: [STURM, AUGE, LAWINE] } };
    if (/Dark Gear/.test(t) && d.type === 'zonePick') return { antwort: platz(TA, 0) };
    if (t === STURM && art === 'ziel') return { antwort: n === 8 ? [...E(1, KI, 0), ...H(1, KI), ...H(1, MA)] : [...H(1, MI), ...H(1, KI), ...H(1, MA)] };
    if (t === 'Hand Limit') return { antwort: ablage(gs, pi) };
  },
  karten: [DM, LEAD, SM, SUP, ADV, STURM, AUGE, INSEL, HAUB, FINGER, PFEILE, FELS, GLOVE, ANKH, LAWINE, WHEELS, WALL, TRAP, BLITZ, CLOUD, HOME, GEAR, TEE, BEER, RUCK, KATA, 'Magic Lamp', HORN, QUICK, SKEL, GOLEM, GARDE, MASCH, PEST, VERM, KAKT, SPIN, TELE, DOOM, REGEN, CHEESE, GATE, AQUA, USH, TRUHE, 'Alchemy', 'Magic Arts', 'Creativity', 'Navigation', 'Nicolas, the Hidden Alchemist', 'Tarleinn the Traveler', 'Treasure Huntress Semi', 'Silent Water Mizune', 'Kit, the Shark Researcher', 'Madaga, the Forsaken Seafarer'],
  figuren: ['nicolas-the-hidden-alchemist', 'tarleinn-the-traveler', 'treasure-huntress-semi', 'silent-water-mizune', 'kit-the-shark-researcher', 'madaga-the-forsaken-seafarer', 'cosmic-skeleton', 'water-golem', 'noble-mummy-guards', /* Kits Haie */ 'salt-shark', 'greatmaw-shark', /* Vorstellungskarte */ 'bow-sniper-darge'],
};
