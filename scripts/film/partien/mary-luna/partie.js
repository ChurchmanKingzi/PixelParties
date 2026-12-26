'use strict';
// Die Partie des vierten Werbefilms, das Weihnachtsduell: Crystal Gifts mit den drei Crestmas-Heroes (Spieler 0, unten: Santa Klaus/Mary Crestmas/Saint Nicolas) gegen Burning Inferno (Spieler 1, oben: Alex/Luna Pele/Barker, er beginnt).
// Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
// Bogen: Luna Pele zündet ihr eigenes Team an (Brand zieht Karten, Kiai macht ihn zu HP) → Mary verschenkt Kristalle, Santa räumt mit Laser Volley ab, sein Brief stiehlt das zweite Kiai → Lunas Hand besteht nur noch aus Geschenken; sie zieht Gift of Fire und setzt alles in Brand
// → Elixir, Live Show, Divinity 3 und der Baum → Luna wirft jedes Geschenk weg, das sie bezahlen kann; Heat Wave träfe Alex und Barker (je 150 HP), also tanzen die Flammensäulen: Mary allein mit 30 HP, Heat Wave bleibt auf Lunas Hand
// → der Baum verschenkt den letzten Brief, Mary nimmt genau diese Heat Wave (kein Laser Volley: gegen Heat Wave hilft kein Abwerfen): Alex, Barker und Kiai fallen, Luna bleibt mit 50 HP und stirbt zu Beginn ihres Zugs am Feuer, das sie in Zug 1 selbst gelegt hat.
const SA = 0, MA = 1, NI = 2, AL = 0, LU = 1, BA = 2;   // Heldenplätze
const DM = 'Destruction Magic', SM = 'Summoning Magic', KIAI = 'Luna Kiai', GRUNGE = 'Grunge Harpyformer', SQUIRE = 'Candlestick Squire', WELL = 'Crystal Well', BRIEF = 'Letter of Misinformations', TREE = 'The Root of all Presents', HW = 'Heat Wave', TANZ = 'Dance of the Flame Pillars', OEL = 'Boiling Oil', DICH = 'Dichotomy of Luna and Tempeste', GABE = 'Divine Gift of Fire', GOFF = 'Goff, the Burnbringer', RIVER = 'Mountain Tear River';
const WEAK = 'Weakening Crystal', MANA = 'Mana Absorbing Crystal', DIST = 'Distracting Crystal', RUST = 'Rusting Crystal', TREA = 'Treacherous Crystal';
const ja = { confirmed: true }, nein = { confirmed: false };
const hol = (cardName, source = 'deck') => ({ cardName, source }), platz = (heroIdx, slotIdx) => ({ heroIdx, slotIdx });
const frei = (gs, d, pi, n) => { const h = gs.players[pi].hand, e = d?.eligibleIndices; return h.findIndex((c, i) => c === n && (!e || e.includes(i))); };
const aus = (pi, n) => (gs, d) => ({ cardName: n, handIndex: frei(gs, d, pi, n) });   // eine Karte aus der Hand von `pi`
const mehrere = (pi, ...namen) => (gs, d) => { const h = gs.players[pi].hand, da = new Set(), i = namen.map(n => { const j = h.findIndex((c, k) => c === n && !da.has(k) && (!d?.eligibleIndices || d.eligibleIndices.includes(k))); da.add(j); return j; }); return { selectedIndices: i, selectedCards: i.map((j, k) => ({ handIndex: j, cardName: namen[k] })) }; };
const ids = (gs, pi, ...namen) => namen.map(n => `hand-${pi}-${gs.players[pi].hand.indexOf(n)}`);
module.exports = {
  spieler: 'Kingzi', beginnt: 1, blick: 0, offen: true, ohneSkins: true, feld: 'hof' /* der Burghof des Spiels, verschneit (feld/) */, gegnerDeck: 'sample-Structure Deck Burning Inferno',
  deck: {
    helden: [{ hero: 'Santa Klaus', ability1: 'Divinity', ability2: 'Infiltration' }, { hero: 'Mary Crestmas', ability1: 'Charme', ability2: 'Divinity' }, { hero: 'Saint Nicolas', ability1: 'Alchemy', ability2: 'Divinity' }],
    main: { [WEAK]: 2, [MANA]: 2, [DIST]: 1, [RUST]: 2, [TREA]: 1, [BRIEF]: 4, 'Cool Presents': 4, 'Live Show': 4, [WELL]: 3, 'Laser Volley': 4, [TREE]: 4, 'Performance': 4, [DM]: 7, [SM]: 6, 'Magic Amber': 4, 'Treasure Chest': 4, 'Golden Ankh': 4 },
    pot: { 'Elixir of Quickness': 2, 'Bottled Flame': 2, 'Potion of Greed': 2 },
  },
  zieht: [
    { main: ['Performance', SM, WELL, WEAK, 'Treasure Chest', /* Z2 */ 'Cool Presents', /* Well */ DIST, BRIEF, /* Cool Presents */ 'Laser Volley', 'Performance', /* Z4 */ 'Live Show', /* Heart */ RUST, BRIEF, /* Santa */ TREA, MANA, /* Well */ 'Performance', DM,
      /* Z6 */ TREE, /* Elixir (kein Weakening Crystal: es nähme Nicolas den Effekt, bevor er die Potion weiterreicht) */ MANA, BRIEF, 'Magic Amber', /* Well */ SM, 'Golden Ankh', /* Live Show */ DM, 'Cool Presents', /* Z8 */ BRIEF, /* Elixir */ WEAK, RUST, 'Treasure Chest', /* Tree */ 'Cool Presents', 'Live Show', 'Laser Volley', DM, SM, 'Magic Amber'], pot: ['Elixir of Quickness'] },
    { main: [DM, DM, KIAI, SQUIRE, 'Treasure Chest', /* Z1 */ 'Angry Cheese', /* Luna */ 'Heart of the Mountain', /* Z3 */ 'Treasure Chest', /* Luna */ OEL, /* Squire */ GRUNGE, SM, /* Z4: Santa nimmt */ 'Treasure Chest', /* dafür */ RIVER, /* Z5 */ GABE, /* Luna */ HW, GOFF, OEL, RIVER,
      /* Z7 */ TANZ, /* Elixir */ HW, 'Heart of the Mountain', 'Angry Cheese'], pot: [] },
  ],
  zuege: {
    async 1(z) { await z.A(DM, AL, 2, [hol(DM), { heroIdx: LU, zoneSlot: 0 }]); await z.FA(AL, 1, 'Training', [{ cardName: DM, zoneSlot: 2 }, hol(DM), { heroIdx: LU, zoneSlot: 0 }]); await z.N('Treasure Chest'); await z.K(KIAI, [['hero-1-1']]); await z.N('Angry Cheese', ['hero-1-2']); await z.PH(3); await z.S(SQUIRE, BA, 1, [null]); },
    async 2(z, gs) { await z.N('Treasure Chest'); await z.A(SM, SA, 2); await z.PH(3); await z.SP(WELL, MA); await z.PH(4); await z.AR(WELL, [aus(0, WEAK)]); await z.N('Cool Presents', ids(gs, 0, DIST, BRIEF)); },
    async 3(z) { await z.N('Treasure Chest'); await z.N(WEAK, []); await z.K(KIAI, [['hero-1-0']]); await z.CR(BA, 1, SQUIRE); await z.S(GRUNGE, AL, 0, [ja]); await z.A(DM, BA, 2); await z.A(SM, LU, 2); await z.PH(3); await z.SP(OEL, LU); },
    async 4(z) { await z.FA(SA, 1, 'Infiltration'); await z.N('Treasure Chest'); await z.A('Performance', SA, 0); await z.A('Performance', MA, 1); await z.N('Heart of the Mountain'); await z.PH(3);
      await z.SP('Laser Volley', SA, [aus(1, BRIEF), hol(KIAI, 'equip-1-2-0'), aus(1, RIVER), hol('Luna Pele, the Flame Dancer', 'hero-1-1'), { cancelled: true }, aus(0, BRIEF), aus(0, RUST)]); await z.PH(4); await z.AR(WELL, [aus(0, MANA)]); /* erst jetzt: vor der Volley hätte Luna ihn als Schild abgeworfen */ },
    async 5(z) { await z.N(BRIEF, []); await z.K(MANA, [['hero-1-1']]); await z.SP(GABE, LU, [{ playerIdx: 0 }]); await z.PH(3); await z.SP(HW, LU); },
    async 6(z) { await z.FA(NI, 0, 'Alchemy', [ja]); await z.PO('Elixir of Quickness'); await z.AR(WELL, [aus(0, MANA)]); await z.SP('Live Show', MA, [mehrere(0, TREA, BRIEF)]); await z.A('Performance', MA, 1); await z.PH(3); await z.S(TREE, SA, 0); },
    async 7(z) { await z.N(MANA, []); await z.N(BRIEF, []); await z.PO('Elixir of Quickness'); await z.PH(3); await z.SP(TANZ, LU, [['hero-0-0', 'hero-0-1', 'hero-0-2', 'equip-0-0-0']]); },
    async 8(z) { await z.PO('Elixir of Quickness'); await z.CR(SA, 0, TREE, [mehrere(0, BRIEF, WEAK, RUST)]); await z.PH(3); await z.SP(HW, MA); },
    async 9(z) { },
  },
  // Fragen außerhalb der Schritte und wiederkehrende Fragen; undefined = die Antwort steht im Schritt. `beat` eröffnet einen eigenen Filmschritt.
  frage: (gs, pi, d) => {
    const t = d?.title || '', H = gs.players[pi].hand;
    if (t === 'Barker, the Monster Tamer') return d.type === 'confirm' ? { beat: 't1.held.Barker', antwort: ja } : { antwort: d.type === 'cardGallery' ? hol(KIAI) : platz(BA, 0) };
    if (t === 'Angry Cheese') return { antwort: hol(DICH) };
    if (t === 'Mary Crestmas') { if (d.type === 'forceDiscard') { const g = [DIST, RUST, TREA, MANA, BRIEF].find(n => frei(gs, d, pi, n) >= 0); return { antwort: { cardName: g, handIndex: frei(gs, d, pi, g) } }; }
      if (/take 50 damage/.test(d.message)) return { antwort: null };   // den Preis von Performance zahlt sie selbst, die Geschenke hebt sie auf
      return /would take/.test(d.message) ? { beat: 't' + gs.turn + '.held.Mary', antwort: ja } : { antwort: ja }; }
    if (t === BRIEF && d.type === 'pickFromOppHand' && gs.turn < 10) { const opp = 1 - pi, w = { 2: ['Heart of the Mountain', DICH], 4: [KIAI], 6: [OEL, GOFF], 8: [HW, 'Heart of the Mountain'] }[gs.turn] || [], g = w.find(n => frei(gs, d, opp, n) >= 0); return { antwort: g ? { cardName: g, handIndex: frei(gs, d, opp, g) } : { cancelled: true } }; }
    if (t === 'Hand Limit') { const g = [DICH, SM, 'Magic Amber', 'Golden Ankh', DM, GRUNGE, 'Performance', GOFF].find(n => H.includes(n)); return { antwort: { cardName: g, handIndex: H.indexOf(g) } }; }
  },
  karten: ['Santa Klaus', 'Mary Crestmas', 'Saint Nicolas', 'Alex, Trainer of Heroes', 'Luna Pele, the Flame Dancer', 'Barker, the Monster Tamer', 'Treasure Chest', KIAI, 'Angry Cheese', SQUIRE, DICH, WELL, WEAK, DIST, BRIEF, 'Cool Presents', 'Heart of the Mountain', OEL, GRUNGE, 'Laser Volley', MANA, 'Magic Amber', 'Golden Ankh', GABE, HW,
    'Live Show', TREE, GOFF, 'Elixir of Quickness', TANZ, RUST, TREA, 'Performance', DM, SM, 'Alchemy', 'Infiltration', 'Mountain Tear River'],
  figuren: ['santa-klaus', 'mary-crestmas', 'saint-nicolas', 'the-root-of-all-presents', 'alex-trainer-of-heroes', 'luna-pele-the-flame-dancer', 'barker-the-monster-tamer', 'luna-kiai', 'grunge-harpyformer', 'candlestick-squire'],
};
