'use strict';
// Folge 6 „Phase 1: Start!“: Inya (Spieler 0, unten, beginnt: Hop & Pop) gegen Gideon (Spieler 1, oben: Guardians of the Treasure Cave). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
const AL = 0, BU = 1, MY = 2, CO = 0, MAO = 1, AG = 2;   // Heldenplätze
const SM = 'Summoning Magic', DM = 'Destruction Magic', SUP = 'Support Magic', ROA = 'Rain of Arrows', HAR = 'Haressassin', WH = 'Winged Haressassin', JIG = 'Mr. Jiggles', BUN = 'Cute Bunny', CHEER = 'Cheering Rabbit', BOMB = 'Bunny Bombs', CHOIR = 'Harpyformer Choir', ATG = 'Aggressive Town Guard', IDOL = 'Deepsea Idol', TRUHE = 'Treasure Chest', HEAL = 'Heal',
  MA = 'Guardian Beast Ma', TU = 'Guardian Beast Tu', GOU = 'Guardian Beast Gou', HU = 'Guardian Beast Hu', LONG = 'Guardian Beast Long', HOU = 'Guardian Beast Hou', JI = 'Guardian Beast Ji', SHE = 'Guardian Beast She', ZHU = 'Guardian Beast Zhu', YANG = 'Guardian Beast Yang', GIFT = 'Divine Gift of the Guardian', KREIS = 'The First Circle of Hell', LEAD = 'Leadership', ALCH = 'Alchemy', CHEESE = 'Cute Cheese';
const ja = { confirmed: true }, hol = (cardName, source = 'deck') => ({ cardName, source }), H = (p, h) => [`hero-${p}-${h}`], E = (p, h, s) => [`equip-${p}-${h}-${s}`], wahl = optionId => ({ optionId });
// Guardian Beasts löschen Karten aus beiden Ablagen: so viele aus der eigenen (Gideon), so viele aus der des Gegners
const weg = (eigene, fremde) => (gs, d) => { const je = [0, 0], max = [eigene, fremde]; return { selectedIndices: d.cards.map((c, i) => [i, +(c.pileSide === 'opp')]).filter(([, s]) => je[s]++ < max[s]).map(([i]) => i) }; };
module.exports = {
  spieler: 'Inya', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'dueltisch', serie: 3, gegnerDeck: 'campaign-academy_gideon',
  deck: {
    helden: [{ hero: 'Alice, the Puppeteer Girl', ability1: DM, ability2: SM }, { hero: 'Bubbles, the Bouncy Bunny', ability1: 'Friendship', ability2: 'Toughness' }, { hero: 'Maya, the Nature Fairy', ability1: 'Friendship', ability2: SM }],
    main: { [ATG]: 3, [BOMB]: 4, 'Cannon Tower': 1, [CHEER]: 3, [ROA]: 1 /* nur in Phase 1, extra für Gideon (statt Cloud Pillow) */, [BUN]: 4, [IDOL]: 3, Friendship: 2, 'Golden Ankh': 2, [HAR]: 4, [CHOIR]: 3, [HEAL]: 3, Juice: 2, [JIG]: 2, 'Skull Necklace': 3, [SM]: 5, [SUP]: 3, 'Teal Fishing Rod': 2, Thicket: 2, Toughness: 2, [TRUHE]: 3, [WH]: 3 },
    pot: {},
  },
  zieht: [
    { main: [SM, SM, CHOIR, HAR, SUP, /* Z1 */ BUN, /* Z3 */ JIG, /* Z4 Ma */ TRUHE, 'Juice', 'Skull Necklace', /* Z5 */ CHEER, /* Z6 Bubbles */ TRUHE, 'Thicket', HAR, IDOL, ATG, ROA, /* Z7 */ WH, /* Z9 */ BOMB], pot: [] },
    { main: [MA, TU, CHEESE, LEAD, ROA, /* Z2 */ GIFT, /* Z4 */ IDOL, /* Z4 Ma */ LEAD, YANG, ALCH, /* Tu */ CHEESE, ZHU, /* Z6 */ ROA, /* Z8 */ CHEESE], pot: [] },
  ],
  // Mayas 50 HP gehen immer an Bubbles: Er fängt ab, was die Creatures treffen soll. The First Circle of Hell liegt ab Zug 2: ungerade Ablage zu Zugbeginn = gelöscht, gerade Zahl gelöschter Karten am Zugende = zurück
  zuege: {
    async 1(z) { await z.A(SM, AL, 1); await z.S(CHOIR, MY, 0, [ja, H(0, BU)]); await z.A(SM, MY, 1); await z.PH(3); await z.S(HAR, AL, 0, [H(0, BU)]); },
    async 2(z) { await z.A(LEAD, CO, 1); await z.S(MA, MAO, 0); await z.PH(3); await z.S(TU, MAO, 1); await z.PH(4); await z.H(CO, 'Cooldin', [hol(KREIS)]); },
    async 3(z) { await z.A(SUP, MY, 2); await z.CR(AL, 0, HAR, [E(1, 1, 0)]); await z.H(AL, 'Alice', [H(1, CO)]); await z.PH(3); await z.S(JIG, MY, 1, [H(0, BU)]); },
    async 4(z) { await z.N(CHEESE, []); await z.CR(MAO, 0, MA, [wahl('n-3')]); await z.CR(MAO, 1, TU, [weg(4, 2)]); await z.S(GOU, MAO, 2); await z.H(AG, 'Alice', [H(0, MY)]); await z.PH(3); await z.SP(ROA, AG); },
    async 5(z) { await z.CR(AL, 0, HAR, [E(1, 1, 0)]); await z.CR(MY, 1, JIG, [[...E(1, 1, 1), ...E(1, 1, 2)]]); await z.A(SM, AL, 1); await z.PH(3); await z.S(CHEER, AL, 1, [H(0, BU)]); await z.PH(4); await z.H(AL, 'Alice', [H(1, AG)]); },
    async 6(z) { await z.H(AG, 'Alice', [H(0, BU)]); await z.N(CHEESE, []); await z.CR(MAO, 2, GOU, [weg(1, 0), H(1, AG)]); await z.S(HOU, MAO, 0); await z.PH(3); await z.SP(ROA, AG); },
    async 7(z) { await z.S(ATG, AL, 2, [H(0, AL)]); await z.CR(AL, 0, HAR, [E(1, 1, 2)]); await z.PH(3); await z.SP(ROA, AL); await z.PH(4); await z.CR(MY, 1, JIG, [[...H(1, AG), ...H(1, MAO)]]); await z.H(AL, 'Alice', [H(1, CO)]); },
    async 8(z) { await z.N(CHEESE, []); },
    async 9(z) { await z.CR(AL, 0, HAR, [H(1, MAO)]); await z.CR(AL, 2, ATG, [H(1, MAO)]); },
  },
  frage: (gs, pi, d, art) => { const t = d?.title || '';
    if (t === GIFT) return { antwort: gs.turn === 3 ? ja : null };
    if (t === IDOL) return { antwort: ja };
    if (t === CHEESE) return { antwort: hol(gs.turn === 4 ? GOU : gs.turn === 6 ? HOU : MA) };
    if (/^Bubbles/.test(t)) return { antwort: gs.turn % 2 || gs.turn === 6 && d.showCardLeft === CHOIR ? null : ja };   // in Zug 6 reicht es nur für drei von vieren: das Choir ist am ehesten zu entbehren
  },
  karten: [SM, DM, SUP, ROA, HAR, JIG, CHOIR, CHEER, ATG, TRUHE, HEAL, IDOL, WH, BUN, MA, TU, GOU, HOU, ZHU, YANG, GIFT, KREIS, LEAD, ALCH, CHEESE, 'Friendship', 'Toughness', 'Cannibalism', 'Juice', 'Skull Necklace', 'Thicket', 'Bubbles, the Bouncy Bunny', 'Cooldin, King of Coolness', 'Charme', 'Stealth', 'Creativity', 'Wisdom', 'Chuck, the Crazy Veteran', 'Cute Bunny'],
  figuren: ['alice-the-puppeteer-girl', 'bubbles-the-bouncy-bunny', 'maya-the-nature-fairy', 'cooldin-king-of-coolness', 'mao-the-vengeful-guardian',
    'harpyformer-choir', 'haressassin', 'mr-jiggles', 'cheering-rabbit', 'aggressive-town-guard', 'guardian-beast-ma', 'guardian-beast-tu', 'guardian-beast-gou', 'guardian-beast-hou',
    /* Vorstellungskarten */ 'nao-the-barrier-priestess', 'nicolas-the-hidden-alchemist', 'arnold-the-maximum-lotl'],
};
