'use strict';
// Folge 4 „Coolest Tournament Ever!“: Leona (Spieler 0, unten: Borrowed Brilliance) gegen Ed (Spieler 1, oben, beginnt: Monkee Rodeo). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
const EN = 0, LI = 1, GA = 2, GU = 0, LO = 1, RO = 2;   // Heldenplätze
// Rechnung: Ed ist nach Zug 6 pleite und müsste in Zug 7 angreifen: 11 Counters, beide Cheekys je zweimal und Logan wären 335 Schaden gegen Lillys 330 HP. Er ist vorsichtig und lässt sich das Gold von Logan zurückzahlen (11 Counters bleiben liegen).
// Zug 8: Leona erschießt beide Cheekys. Damit reicht es für Ed auch mit Trade nicht mehr (120 bzw. 145 gegen 170 HP), außer er zieht nach: Treasure Chest allein genau 170, Golden Bananas ohne Trade 160, mit Trade 185. Er zieht die Bananas und wirft trotzdem niemanden weg
const SM = 'Summoning Magic', TRUHE = 'Treasure Chest', BAN = 'Golden Bananas', CHEEKY = 'Cheeky Monkee', NIM = 'Nimble Monkee', MIMIC = 'Mimic', COIN = 'Smug Coin', KAT = 'Pocket Catapult', ANKH = 'Golden Ankh', APFEL = 'Golden Apple', HARE = 'Haressassin', FI = 'Fighting', QUICK = 'Quick Attack', MINE = 'Mine! Mine! Mine!';
const ja = { confirmed: true }, hol = (cardName, source = 'deck') => ({ cardName, source }), alles = rest => gs => ({ optionId: String(gs.players[1].gold - rest) }), H = (p, h) => [`hero-${p}-${h}`];
module.exports = {
  spieler: 'Leona', beginnt: 1, blick: 0, offen: true, ohneSkins: true, feld: 'dueltisch', serie: 2, bausteine: ['affen'], gegnerDeck: 'campaign-academy_ed',
  deck: {
    helden: [{ hero: 'Enigma, the Seller of Secrets', ability1: 'Premonition', ability2: 'Trade' }, { hero: 'Lilly, the Charming Infiltrator', ability1: 'Charme', ability2: 'Infiltration' }, { hero: 'Gabby, the Boarding Broad', ability1: 'Charme', ability2: 'Thieving' }],
    main: { 'Cell Escape': 3, Charme: 5, 'Decay Magic': 3, [FI]: 3, 'Gather Intel': 3, [ANKH]: 2, [APFEL]: 3, [HARE]: 3, Infiltration: 5, Informant: 3, 'Live Show': 3, 'Love Shot': 4, 'Magic Arts': 2, [MINE]: 3, [QUICK]: 3, 'Secret Entrance': 3, [SM]: 3, 'Thieving Strike': 3, [TRUHE]: 3 },
    pot: {},
  },
  zieht: [
    { main: [SM, FI, QUICK, HARE, APFEL, /* Z2 */ 'Love Shot', /* Lilly: Infiltration, Enigma */ MINE, SM, HARE, /* Z4 */ QUICK, /* Gabby fällt */ QUICK, /* Z6 */ HARE, /* Z8 */ 'Charme', /* Z10 */ 'Live Show', /* Z12 */ 'Informant'], pot: [] },
    { main: [SM, TRUHE, TRUHE, CHEEKY, BAN, /* Z1 */ KAT, /* Infiltration nimmt */ COIN, /* er zieht */ NIM, /* Enigma nimmt */ MIMIC, ANKH, /* Z3 */ TRUHE, /* Z5 */ CHEEKY, /* Z7 */ BAN, /* Z9 */ BAN, /* Z11 */ 'Juice'], pot: [] },
  ],
  zuege: {
    async 1(z) { await z.A(SM, LO, 2); await z.N(TRUHE); await z.N(TRUHE); await z.N(BAN); await z.PH(3); await z.S(CHEEKY, LO, 0); await z.PH(4); await z.H(LO, 'Logan', [alles(1)]); },
    async 2(z) { await z.FA(LI, 1, 'Infiltration'); await z.H(EN, 'Enigma', [hol(MIMIC), hol(ANKH)]); await z.FA(GA, 1, 'Thieving'); await z.A(SM, LI, 2); await z.A(FI, GA, 2); await z.SP(QUICK, GA, [H(1, GU)]); await z.PH(3); await z.S(MIMIC, GA, 0); },
    async 3(z) { await z.N(TRUHE); await z.E(KAT, RO, 0); await z.Q(RO, 0, KAT, [H(0, LI)]); await z.PH(3); await z.S(NIM, LO, 1); await z.PH(4); await z.H(LO, 'Logan', [alles(15)]); },
    async 4(z) { await z.FA(GA, 1, 'Thieving'); await z.SP(QUICK, GA, [H(1, GU)]); await z.SP(MINE, GA, [['equip-1-2-0'], { optionId: 'equip' }, ['equip-0-2-1']]); await z.Q(GA, 1, KAT, [H(1, GU)]); await z.A(SM, LI, 2); await z.PH(3); await z.S(HARE, LI, 0); await z.PH(4); await z.N(APFEL, H(1, LO)); },
    async 5(z) { await z.PH(3); await z.S(CHEEKY, LO, 2); await z.PH(4); await z.CR(LO, 0, CHEEKY, [H(0, LI)]); await z.H(LO, 'Logan', [alles(11)]); },
    async 6(z) { await z.N(ANKH, H(0, GA)); await z.FA(GA, 1, 'Thieving'); await z.SP(QUICK, GA, [H(1, RO)]); await z.CR(LI, 0, HARE, [H(1, RO)]); await z.PH(3); await z.S(HARE, LI, 1); },
    async 7(z) { await z.N(BAN); await z.H(LO, 'Logan', [alles(1)]); },
    async 8(z) { await z.CR(LI, 0, HARE, [['equip-1-1-0']]); await z.CR(LI, 1, HARE, [['equip-1-1-2']]); await z.PH(3); await z.S(HARE, LI, 2); },
    async 9(z) { await z.N(BAN); await z.H(LO, 'Logan', [alles(1)]); },
    async 10(z) { await z.CR(LI, 0, HARE, [H(1, LO)]); await z.CR(LI, 1, HARE, [H(1, LO)]); await z.CR(LI, 2, HARE, [H(1, LO)]); },
    async 11() {},
    async 12(z) { await z.CR(LI, 0, HARE, [H(1, RO)]); await z.CR(LI, 1, HARE, [H(1, RO)]); },
  },
  frage: (gs, pi, d, art) => { const t = d?.title || '', N = gs.turn;
    if (/^Logan/.test(t) && art === 'frage' && !d.renderAs) return { antwort: { optionId: N === 1 || N === 7 ? 'gold' : 'damage' } };
    if (/^Logan/.test(t) && art === 'ziel') return { antwort: { 3: H(0, EN), 4: H(1, GU), 5: H(0, GA), 7: H(0, LI), 9: H(0, LI) }[N] };
    if (t === CHEEKY && d.type === 'confirm') return { antwort: N === 7 && /gained 4 /.test(d.message) ? ja : null };
    if (t === 'Hand Limit') { const h = gs.players[pi].hand, i = h.indexOf('Love Shot'); return { antwort: { cardName: h[i], handIndex: i } }; }
    if (t === NIM && d.type === 'confirm') return { antwort: null };
    if (t === CHEEKY && art === 'ziel' && N === 7) return { antwort: H(0, LI) };
  },
  karten: [SM, FI, TRUHE, BAN, CHEEKY, NIM, MIMIC, COIN, KAT, ANKH, APFEL, HARE, QUICK, MINE, 'Juice', 'Love Shot', 'Charme', 'Live Show', 'Informant', 'Infiltration', 'Thieving', /* Leonas Akte */ 'Heat Wave', 'Mummy Maker Machine', /* End-Card */ 'Enigma, the Seller of Secrets', 'Logan, the Investment Monkee'],
  figuren: ['enigma-the-seller-of-secrets', 'lilly-the-charming-infiltrator', 'gabby-the-boarding-broad', 'logan-the-investment-monkee', 'g-ldefaber-the-king-of-dwarfs', 'rool-the-troll-guard', 'haressassin', 'cheeky-monkee', 'nimble-monkee', 'mimic',
    /* Vorstellungskarten */ 'orthos-the-loyal-guard-dog', 'hatusbal-the-leader-of-tusca', 'bakhm-the-desert-digger', 'calamitusk-the-chaorc-war-chief', 'sid-the-king-of-thieves', 'vacarn-the-dark-goblin-necromancer', 'shu-chaku-the-blood-moon-projection', 'kit-the-shark-researcher'],
};
