'use strict';
// Folge 7 „Shark“: Ed (Spieler 0, unten, beginnt: Monkee Rodeo) gegen Saoirse (Spieler 1, oben: Deepsea Terror). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
const GU = 0, LO = 1, RO = 2, TE = 0, SI = 1, BA = 2;   // Heldenplätze
const SM = 'Summoning Magic', TRUHE = 'Treasure Chest', BAN = 'Golden Bananas', NIM = 'Nimble Monkee', CRIM = 'Criminal Monkee', MIMIC = 'Mimic', CHEEKY = 'Cheeky Monkee', NFM = 'Non-Fungible Monkee', WEALTH = 'Wealth',
  PR = 'Deepsea Primordium', WI = 'Deepsea Witch', MO = 'Deepsea Monstrosity', PI = 'Deepsea Pirate', MU = 'Deepsea Mummy', WW = 'Deepsea Werewolf', BAT = 'Deepsea Bats', JACK = "Deepsea Jack O' Lantern", GOTT = 'Dark Deepsea God', CHEESE = 'Cute Cheese', BLOB = 'Sandy Blob';
const ja = { confirmed: true }, nein = { confirmed: false }, hol = (cardName, source = 'deck') => ({ cardName, source }), platz = (heroIdx, slotIdx) => ({ heroIdx, slotIdx }), H = (p, h) => [`hero-${p}-${h}`], E = (p, h, s) => `equip-${p}-${h}-${s}`, wahl = optionId => ({ optionId }), alles = rest => gs => wahl(String(gs.players[0].gold - rest));   // Logan: alles bis auf `rest` anlegen
module.exports = {
  spieler: 'Ed', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'dueltisch', serie: 3, bausteine: ['tiefsee', 'affen', 'strand'], gegnerDeck: 'campaign-academy_saoirse',
  deck: {
    helden: [{ hero: 'Güldefaber, the King of Dwarfs', ability1: 'Toughness', ability2: WEALTH }, { hero: 'Logan, the Investment Monkee', ability1: 'Trade', ability2: WEALTH }, { hero: 'Rool, the Troll Guard', ability1: 'Pillage', ability2: WEALTH }],
    main: { 'Bamboo Shield': 2, 'Cheeky Monkee': 4, [CRIM]: 4, 'Deepsea Idol': 2, 'Golden Ankh': 3, 'Golden Apple': 2, [BAN]: 4, Juice: 2, 'Magic Ruby': 2, [MIMIC]: 3, [NIM]: 4, 'Non-Fungible Monkee': 4, 'Play Money': 2, 'Pocket Catapult': 3, 'Resilient Monkee': 4, 'Smug Coin': 1, [SM]: 4, Trade: 2, [TRUHE]: 4, [WEALTH]: 4 },
    pot: {},
  },
  zieht: [
    { main: [NIM, BAN, MIMIC, SM, CRIM, /* Z1 */ WEALTH, /* Z3 */ TRUHE, /* Nimble */ CHEEKY, BAN, /* Z5 */ TRUHE], pot: [] },
    { main: [MO, SM, WW, BLOB, SM, /* Z2 */ WW, /* Teppes */ WI, /* Z3 Pillage */ PI, /* Z4 */ SM, /* Teppes */ MU, MO, PR, /* Z5 Pillage */ BAT, /* Z6 */ SM, /* Teppes */ JACK, CHEESE, SM, SM], pot: [] },
  ],
  zuege: {
    async 1(z) { await z.A(SM, LO, 2); await z.A(WEALTH, GU, 1); await z.N(BAN); await z.PH(3); await z.S(MIMIC, GU, 0); await z.PH(4); await z.H(LO, 'Logan', [alles(1)]); },
    async 2(z) { await z.A(SM, BA, 0); await z.A(SM, TE, 0); await z.PH(3); await z.S(BLOB, SI, 0); await z.S(MO, BA, 2, [ja, platz(BA, 0), ja, H(0, LO)]); await z.S(WW, BA, 0, [H(0, GU), H(0, LO)]); },
    async 3(z) { await z.FA(RO, 0, 'Pillage'); await z.CR(LO, 0, CRIM); await z.CR(LO, 1, NIM); await z.N(TRUHE); await z.N(BAN); await z.PH(3); await z.H(GU, 'Güldefaber'); await z.PH(4); await z.H(LO, 'Logan', [alles(7)]); },
    async 4(z) { await z.A(SM, TE, 0); await z.FA(TE, 1, 'Necromancy', [hol(PI, 'discard'), platz(TE, 0)]); await z.PH(3); await z.S(PR, TE, 1, [ja, H(0, LO)]); await z.S(WW, BA, 2, [H(0, GU), H(0, RO)]); await z.S(MO, BA, 0, [ja, platz(BA, 2), H(0, GU), H(0, RO)]); await z.S(WI, BA, 2, [ja, hol(GOTT)]); await z.H(SI, 'Siphem', [wahl('n-4'), H(0, LO)]); },
    async 5(z) { await z.FA(RO, 0, 'Pillage'); await z.N(TRUHE); await z.PH(3); await z.H(GU, 'Güldefaber'); },
    async 6(z) { await z.S(PR, TE, 0, [ja, H(0, GU)]); await z.S(WW, TE, 1, [H(0, GU), H(0, GU)]); await z.S(MO, TE, 2, [ja, platz(TE, 1), H(0, GU), H(0, RO)]); await z.H(SI, 'Siphem', [wahl('n-3'), H(0, RO)]); await z.PH(3); await z.S(GOTT, BA, 0, [[E(1, BA, 0), E(1, BA, 2)], platz(BA, 0)]); },
  },
  frage: (gs, pi, d, art) => { const t = d?.title || '', N = gs.turn;
    if (/^Barker/.test(t)) return { antwort: d.type === 'confirm' ? ja : d.type === 'cardGallery' ? hol(PR) : platz(BA, 0) };
    if (t === PR && N === 2 && gs.currentPhase < 2) return { antwort: ja };
    if (t === CRIM || t === NIM) return { antwort: d.type === 'confirm' ? ja : platz(LO, t === NIM ? 1 : 0) };
    if (/^Logan/.test(t) && !d.renderAs) return { antwort: art === 'ziel' ? H(1, SI) : wahl(N === 1 ? 'gold' : 'damage') };
  },
  karten: [SM, CHEEKY, NFM, TRUHE, BAN, NIM, CRIM, MIMIC, WEALTH, 'Pillage', 'Trade', 'Toughness', PR, WI, MO, PI, MU, WW, BAT, JACK, GOTT, CHEESE, BLOB, 'Necromancy', 'Logan, the Investment Monkee', 'Siphem, the Deepsea Demon', 'Barker, the Monster Tamer', 'Teppes, the Deepsea Vampire', 'Güldefaber, the King of Dwarfs', 'Rool, the Troll Guard'],
  figuren: ['g-ldefaber-the-king-of-dwarfs', 'logan-the-investment-monkee', 'rool-the-troll-guard', 'teppes-the-deepsea-vampire', 'siphem-the-deepsea-demon', 'barker-the-monster-tamer', 'nimble-monkee', 'criminal-monkee', 'mimic', 'deepsea-primordium', 'deepsea-witch', 'deepsea-monstrosity', 'deepsea-pirate', 'deepsea-mummy', 'deepsea-werewolf', 'deepsea-bats', 'deepsea-jack-o-lantern', 'dark-deepsea-god', 'sandy-blob'],
};
