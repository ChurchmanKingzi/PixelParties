'use strict';
// Folge 5 „Marbles“: Georgie (Spieler 0, unten, beginnt: Hatchery) gegen Branden (Spieler 1, oben: Hot Stuff). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
const EL = 0, RU = 1, MA = 2, AL = 0, LB = 1, BA = 2;   // Heldenplätze
const SM = 'Summoning Magic', DM = 'Destruction Magic', SHIM = 'Shimmering Dragonegg', ICY = 'Icy Dragonegg', FLAM = 'Flaming Dragonegg', RED = 'Red Dragoneer', GRN = 'Green Dragoneer', BLK = 'Black-Thorn Dragon', IDOL = 'Deepsea Idol', FB = 'Fireball', TRUHE = 'Treasure Chest', ANKH = 'Golden Ankh', SQ = 'Candlestick Squire', HW = 'Heat Wave', HOM = 'Heart of the Mountain', KIAI = 'Luna Kiai', HARP = 'Grunge Harpyformer', DANCE = 'Dance of the Flame Pillars', GIFT = 'Divine Gift of Fire', OIL = 'Boiling Oil', OUT = 'Outbreak', MTR = 'Mountain Tear River', SHIELD = 'Fireshield', CAFE = 'Coffee', GOFF = 'Goff, the Burnbringer', WHI = 'White Dragoneer', SAFT = 'Juice', CL = 'Chain Lightning';
const hand = n => gs => ({ cardName: n, handIndex: gs.players[0].hand.indexOf(n) }), handB = n => gs => ({ cardName: n, handIndex: gs.players[1].hand.indexOf(n), heroIdx: LB });
const ja = { confirmed: true }, hol = (cardName, source = 'deck') => ({ cardName, source }), H = (p, h) => [`hero-${p}-${h}`];
module.exports = {
  spieler: 'Georgie', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'dueltisch', serie: 2, gegnerDeck: 'campaign-academy_branden',
  deck: {
    helden: [{ hero: 'Elana, the Rocky Rebel', ability1: 'Creativity', ability2: 'Creativity' }, { hero: 'Rubin, the Dragoneer Champion', ability1: DM, ability2: 'Resistance' }, { hero: 'Maho, the Cute Magical Girl', ability1: 'Adventurousness', ability2: 'Charme' }],
    main: { Alchemy: 6, [BLK]: 2, 'Blue-Ice Dragon': 2, [OIL]: 1, [CL]: 4, [IDOL]: 3, [DM]: 9, [GIFT]: 1, 'Energy Drain': 1, 'Eraser Beam': 1, [FB]: 1, [SHIELD]: 1, [FLAM]: 4, [ANKH]: 2, [GRN]: 2, [HARP]: 4, [ICY]: 4, [SAFT]: 2, 'Laser Volley': 4, [RED]: 1, [SHIM]: 1, [WHI]: 4 },
    pot: { 'Elixir of Quickness': 2, 'Monster in a Bottle': 2, 'Resuscitation Potion': 1 },
  },
  zieht: [
    { main: [DM, DM, SHIM, WHI, GRN, /* Z1 */ BLK, /* Elana, Creativity */ GRN, SAFT, /* Z3 */ DM, /* Squire */ FB, IDOL, SAFT, CL, /* White Dragoneer */ HARP, /* Z5 */ BLK, /* Z7 */ 'Laser Volley'], pot: [] },
    { main: [DM, SM, HW, TRUHE, HOM, /* Z2 */ OUT, /* Luna */ CAFE, DANCE, KIAI, OIL, /* Heart of the Mountain */ SHIELD, GIFT, MTR, GOFF, /* Z4 */ TRUHE, /* Luna, Divine Gift */ HARP, /* Kiai */ HOM, /* Z6 */ TRUHE, /* Heart of the Mountain */ ANKH, KIAI, SQ], pot: [] },
  ],
  zuege: {
    async 1(z) { await z.A(DM, RU, 0); await z.A(DM, EL, 0); await z.S(SHIM, RU, 0); await z.S(WHI, RU, 1, [['equip-0-1-0'], hol(ICY)]); await z.PH(3); await z.S(ICY, RU, 2); },
    async 2(z) { await z.A(DM, LB, 0); await z.A(SM, AL, 2, [hol(DM), { heroIdx: LB, zoneSlot: 0 }]); await z.N(TRUHE); await z.PH(3); await z.SP(HW, LB); await z.N(HOM); },
    async 3(z) { await z.A(DM, RU, 0); await z.FA(MA, 1, 'Charme', [['ability-1-1-1'], ['equip-1-2-0']]); await z.PH(3); await z.S(BLK, RU, 1, [{ optionId: 'one' }, hand(FB), [...H(1, AL), ...H(1, BA)]]); },
    async 4(z) { await z.N(TRUHE); await z.N(CAFE, H(1, LB)); await z.SP(GIFT, LB, [{ playerIdx: 0 }]); await z.K(KIAI, [H(1, LB)]); await z.S(KIAI, BA, 0); await z.PH(3); await z.S(GOFF, LB, 1); },
    async 5(z) { await z.CR(RU, 1, BLK, [H(1, AL)]); await z.PH(3); await z.S(BLK, RU, 0, [{ optionId: 'one' }, hand(CL), { selectedTargets: ['hero-1-0', 'hero-1-2', 'hero-1-1'].map(id => ({ id })) }]); await z.CR(RU, 2, GRN, [H(1, BA), ['equip-0-1-2']]); },
    async 6(z) { await z.N(TRUHE); await z.N(HOM); await z.N(ANKH, H(1, AL)); await z.S(HARP, LB, 0, [ja]); await z.CR(LB, 1, GOFF); await z.PH(3); await z.S(KIAI, AL, 0); await z.PH(4); await z.U(MTR, LB); },
    async 7(z) { await z.CR(RU, 1, BLK, [H(1, LB)]); await z.CR(RU, 0, BLK, [H(1, LB)]); },
  },
  frage: (gs, pi, d, art) => { const t = d?.title || '';
    if (/^Barker/.test(t)) return { antwort: d.type === 'confirm' ? ja : d.type === 'cardGallery' ? hol(SQ) : { heroIdx: BA, slotIdx: 0 } };
    if (t === ICY && art === 'ziel') return { antwort: H(1, LB) };
    if (/^Coffee/.test(t) && d.type === 'statusSelect') return { antwort: { selectedStatuses: ['frozen'] } };
    if (t === 'Coffee' && d.type === 'heroAction') return { antwort: handB(DANCE)(gs) };
    if (t === DANCE) return { antwort: ['equip-0-1-0', 'equip-0-1-2', 'hero-0-2'] };
    if ((t === MTR || t === SHIELD) && d.type === 'confirm') return { antwort: gs.turn === 7 ? ja : null };   // in Zug 5 behält er Fireshield: Rubin ist gegen Spells immun
    if (/^Juice —/.test(t)) return { antwort: { selectedStatuses: ['burned'] } };
    if (t === SAFT) return { antwort: d.type !== 'confirm' ? [gs.turn === 2 ? 'equip-0-1-1' : 'equip-0-1-0'] : (gs.turn === 2 && gs.currentPhase >= 3 && gs.players[0].heroes[0].statuses?.burned) || (gs.turn === 4 && gs.currentPhase >= 4) ? ja : null };
    if (t === MTR && art === 'ziel') return { antwort: ['hero-0-1', 'equip-0-1-0'] };
    if (t === IDOL) return { antwort: ja };
    if (t === 'Hand Limit' && pi === 1 && gs.turn === 2) { const h = gs.players[1].hand, i = h.indexOf(OUT) >= 0 ? h.indexOf(OUT) : h.indexOf(OIL); return { antwort: { cardName: h[i], handIndex: i } }; }
    if (t === GRN && d.type === 'confirm') return { antwort: ja };
  },
  karten: [SM, DM, SHIM, ICY, FLAM, RED, GRN, WHI, BLK, IDOL, SAFT, FB, CL, TRUHE, ANKH, SQ, HW, HOM, KIAI, HARP, DANCE, GIFT, OIL, OUT, MTR, SHIELD, CAFE, GOFF, 'Gon, the Frostbringer', 'Laser Volley', 'Charme', 'Singing',
    /* Slot drei */ 'Wall Breaker General Ralzish', 'Ingo, Investor of Evil', 'Alice, the Puppeteer Girl', 'Kazena, the Storming Rebel', 'Natas, the Master of Hell', 'Silent Water Mizune'],
  figuren: ['natas-the-master-of-hell', 'kent-the-indebted-apprentice', 'elana-the-rocky-rebel', 'rubin-the-dragoneer-champion', 'maho-the-cute-magical-girl', 'alex-trainer-of-heroes', 'luna-pele-the-flame-dancer', 'barker-the-monster-tamer',
    'shimmering-dragonegg', 'icy-dragonegg', 'white-dragoneer', 'green-dragoneer', 'black-thorn-dragon', 'candlestick-squire', 'luna-kiai', 'grunge-harpyformer', 'goff-the-burnbringer',
    /* Vorstellungskarten */ 'fiedel-the-mercenary-mage', 'maya-the-nature-fairy', 'kazena-the-storming-rebel', 'kit-the-shark-researcher', 'codumbus-the-clueless-voyager', 'boris-the-guardian-of-blackport'],
};
