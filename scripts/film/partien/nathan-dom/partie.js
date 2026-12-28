'use strict';
// Folge 2 „This Year's First-Years“: Nathan (Spieler 0, unten, beginnt: War Room) gegen Dom (Spieler 1, oben: Endgame Study). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
const TX = 0, LA = 1, MZ = 2, JU = 0, KA = 1, PX = 2;   // Heldenplätze
const SM = 'Summoning Magic', CHOR = 'Harpyformer Choir', HARP = 'Harpthenean War Counselor', MINO = 'Minocrete War Counselor', CYK = 'Cykyran War Counselor', GOR = 'Gorinthian War Counselor', THEB = 'Thebinxan War Counselor', CENS = 'Censpartan War Counselor', CHEST = 'War Chest';
const PW = 'Pawn of Kings [W]', PB = 'Pawn of Kings [B]', NW = 'Knight of Kings [W]', NB = 'Knight of Kings [B]', QW = 'Queen of Kings [W]', QB = 'Queen of Kings [B]', RB = 'Rook of Kings [B]', BB = 'Bishop of Kings [B]', BRETT = 'Board of Kings', ANKH = 'Golden Ankh', TRUHE = 'Treasure Chest', CUTE = 'Cute Conversion', MA = 'Magic Arts';
const PIX = 'Von Pixmarck, the Iron Chancellor';
const ja = { confirmed: true }, nein = { confirmed: false }, hol = (cardName, source = 'deck') => ({ cardName, source });
module.exports = {
  spieler: 'Nathan', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'dueltisch', serie: true, gegnerDeck: 'campaign-academy_dom',
  deck: {
    helden: [{ hero: 'Tharx, the Never-Losing General', ability1: 'Leadership', ability2: 'Leadership' }, { hero: 'Layn, Defender of Deri', ability1: 'Leadership', ability2: 'Toughness' }, { hero: 'Silent Water Mizune', ability1: MA, ability2: SM }],
    main: { [CENS]: 4, 'Cute Cheese': 3, [CYK]: 4, 'Deepsea Idol': 3, [ANKH]: 2, [GOR]: 4, [HARP]: 4, [CHOR]: 4, Leadership: 3, [MA]: 2, 'Magnetic Glove': 2, [MINO]: 4, [SM]: 10, [THEB]: 4, [CHEST]: 4, 'War Council Gathering Place': 3 },
    pot: {},
  },
  // Dom gewinnt nicht durch Nachziehen: Cute Conversion und Board of Kings hat er von der ersten Hand an (Spielgestalter 28.12.2026: ab Zug 4 dominiert er vollständig, kein knappes Duell)
  zieht: [
    { main: [SM, CHOR, HARP, MINO, CHEST, /* Choir */ SM, /* Z3 */ CHEST, /* Tharx */ CHOR, SM, /* Z5 */ CYK, /* Tharx */ THEB, /* Z7 */ 'Leadership', /* Tharx */ SM, 'Deepsea Idol', /* Z9 */ 'Leadership', /* Thebinxan */ SM, CHOR], pot: [] },
    { main: [CUTE, BRETT, PW, TRUHE, TRUHE, /* Z2 */ MA, /* Z4 */ PW, /* Z6 */ TRUHE, /* Z8 */ SM, /* aufgedeckt von Thebinxan */ RB, /* Z10 */ NB, BB], pot: [] },
  ],
  zuege: {
    async 1(z) { await z.A(SM, MZ, 1); await z.S(CHOR, LA, 0, [ja]); await z.PH(3); await z.S(HARP, MZ, 0); await z.PH(4); await z.N(CHEST); },
    async 2() { },
    async 3(z) { await z.H(TX, 'Tharx', [ja]); await z.A(SM, LA, 2); await z.PH(3); await z.S(MINO, MZ, 1); await z.PH(4); await z.N(CHEST); await z.CR(MZ, 0, HARP); },
    async 4(z) { await z.N(TRUHE); await z.N(TRUHE); await z.A(MA, JU, 2); await z.PH(3); await z.S(PW, JU, 1); },
    async 5(z) { await z.H(TX, 'Tharx', [ja]); await z.A(SM, LA, 2); await z.S(CHOR, LA, 1, [nein]); await z.PH(3); await z.S(CYK, MZ, 0); },
    async 6(z) { await z.N(TRUHE); await z.PH(3); await z.SP(BRETT, JU, [nein, null]); /* Learning böte jetzt noch einen Spell an: er lehnt ab */ await z.S(PW, PX, 1); await z.FA(PX, 1, 'Diplomacy'); },
    async 7(z) { await z.H(TX, 'Tharx', [ja]); await z.PH(3); await z.S(THEB, MZ, 0); },
    async 8(z) { await z.PH(3); await z.SP(CUTE, PX); await z.PH(4); await z.CR(MZ, 0, THEB, null, 0); await z.CR(JU, 0, HARP); await z.CR(PX, 0, CYK); await z.CR(JU, 2, MINO); },
    async 9(z) { await z.CR(MZ, 0, THEB); },
    async 10(z) { await z.CR(JU, 0, HARP); await z.CR(JU, 2, MINO); },
  },
  // Pixmarck am Zugende: 2 Dom lehnt ab · 4 Dom nimmt Harpthenean und Minocrete · 5 Nathan holt beide zurück · 6 Dom nimmt sie wieder (Cykyran holt Diplomacy), alle drei stehen neben einem Pawn und sind durch Board of Kings gedeckt · 7 und 9 Nathan bleibt nur der Schaden
  frage: (gs, pi, d, art) => { const t = d?.title || '', N = gs.turn;
    if (t === PIX && d.type === 'optionPicker') return { antwort: N === 2 ? null : { optionId: N === 7 || N === 9 ? 'damage' : 'control' } };
    if (t === PIX && art === 'ziel') return { antwort: { 2: null, 4: ['equip-0-2-0', 'equip-0-2-1'], 5: ['equip-1-0-0', 'equip-1-0-2'], 6: ['equip-0-0-0', 'equip-0-0-1'], 7: ['hero-1-0'], 9: ['hero-1-2'] }[N] };
    if (t === 'Diplomacy' && art === 'ziel') return { antwort: ['equip-0-2-0'] };
    if (d.type === 'zonePick') { const n = [HARP, MINO, CYK].find(k => (d.message || d.description || '').includes(k)), P = { 4: { [HARP]: [JU, 0], [MINO]: [JU, 2] }, 5: { [HARP]: [TX, 0], [MINO]: [TX, 1] }, 6: { [HARP]: [JU, 0], [MINO]: [JU, 2], [CYK]: [PX, 0] } }[N][n]; return { antwort: { heroIdx: P[0], slotIdx: P[1], owner: pi } }; }
    if (t === HARP && d.type === 'optionPicker') return { antwort: { optionId: 'damage' } };
    if (t === CYK && d.type === 'optionPicker') return { antwort: { optionId: '1-2' } };   // Pixmarcks Angriff, verdoppelt
    if (t === THEB && d.type === 'optionPicker') return { antwort: { optionId: N === 8 ? 'artifact' : 'ability' } };   // Zug 8: Nathan rät falsch (es ist ein Rook) · Zug 9: Dom rät richtig
    if (art === 'ziel' && [HARP, MINO, CYK].includes(t)) return { antwort: [{ [HARP]: { 3: 'hero-1-1', 8: 'hero-0-2', 10: 'hero-0-1' }, [MINO]: { 8: 'hero-0-0', 10: 'hero-0-1' }, [CYK]: { 8: 'hero-0-0' } }[t][N]] };
  },
  karten: [SM, MA, CHOR, HARP, MINO, CYK, THEB, CHEST, PW, QW, RB, TRUHE, CUTE, BRETT, 'Diplomacy'],
  figuren: ['tharx-the-never-losing-general', 'layn-defender-of-deri', 'silent-water-mizune', 'junshi-the-tactical-genius', 'kasperov-the-king-of-kings-b', 'von-pixmarck-the-iron-chancellor',
    /* Vorstellungskarten */ 'ghuanjun-the-undead-martial-artist', 'mao-the-vengeful-guardian', 'mary-crestmas', 'klaus-the-cult-leader', 'baaliel-the-demon-general', 'tarleinn-the-traveler', 'tri-fecta-the-puppet-master', 'cute-annoyance-mini', 'bubbles-the-bouncy-bunny', 'alleria-the-queen-of-spiders',
    /* Schlagbilder */ 'harpthenean-war-counselor', 'minocrete-war-counselor', 'cykyran-war-counselor'],
};
