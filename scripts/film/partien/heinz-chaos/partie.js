'use strict';
// Die Partie des Werbefilms: Kingzi (Future Tech) gegen Chaos-Diamond. Beide Seiten spielen regelgerecht nach diesem Ablauf; Zahlen rechnet die Engine.
// Bogen: Chaos-Diamond schlägt zuerst zu → Heinz steigt auf → Victorica löscht ihn mit Eraser Beam aus → Resuscitation Potion → Konter, zwei K.o. →
// Tryse erschlägt Heinz und danach Kazena → Moana steht allein → Golden Ankh → letzter Schuss.
const MO = 0, HE = 1, KA = 2, VI = 0, CD = 1, TR = 2;   // Heldenplätze
const FT = 'Future Tech ', LC = FT + 'Laser Cannon', PL = FT + 'Potion Launcher';
const ja = { confirmed: true };
const handkarten = (name, n) => gs => ({ selectedCards: gs.players[0].hand.map((c, i) => ({ handIndex: i, cardName: c })).filter(c => c.cardName === name).slice(0, n) });
const abwurf = name => gs => ({ cardName: name, handIndex: gs.players[0].hand.indexOf(name) });
module.exports = {
  spieler: 'Kingzi', beginnt: 1, gegnerDeck: 'sample-Structure Deck Spellbound Chaos',
  tausch: [[1, 'Null Zone', 'Eraser Beam']],   // das Struktur-Deck führt Eraser Beam nur im Potion Deck; für den Film liegt eine Kopie im Hauptdeck
  deck: {
    helden: [{ hero: 'Tempeste Moana, the Rain Singer', ability1: 'Magic Arts', ability2: 'Singing' }, { hero: 'Visionary Genius Heinz', ability1: 'Inventing', ability2: 'Inventing' }, { hero: 'Kazena, the Storming Rebel', ability1: 'Adventurousness', ability2: 'Support Magic' }],
    main: { 'Alchemy': 5, 'Attack': 2, 'Charm of Balance': 4, [FT + 'Fists']: 4, [FT + 'Laser Cannon']: 4, [FT + 'Mecha Pilot Heinz']: 2, [FT + 'Potion Launcher']: 4, [FT + 'Prototypes']: 4, 'Golden Ankh': 4, 'Golden Bananas': 4, 'Juice': 3, 'Performance': 4, 'Pocket Catapult': 4, 'Secret Lab Entrance': 4, 'Ska Harpyformer': 4, 'Treasure Chest': 4 },
    pot: { 'Magnetic Potion': 4, 'Acid Vial': 3, 'Elixir of Quickness': 4, 'Fire Bomb': 2, 'Resuscitation Potion': 2 },
  },
  // Reihenfolge, in der gezogen/aufgedeckt wird (Starthand zuerst)
  zieht: [
    { main: [LC, LC, LC, 'Alchemy', 'Performance', /* Z2 */ 'Pocket Catapult', /* Heinz */ FT + 'Mecha Pilot Heinz', 'Attack', 'Charm of Balance', /* Kazena */ LC, PL, PL, 'Pocket Catapult', /* Z4 */ 'Golden Bananas', /* Kazena */ 'Pocket Catapult', FT + 'Fists', FT + 'Prototypes', /* Z6 */ 'Treasure Chest', /* Kazena */ FT + 'Fists', 'Golden Bananas', FT + 'Prototypes', /* Z8 */ 'Ska Harpyformer', /* Z10 */ 'Golden Ankh'],
      pot: ['Resuscitation Potion', 'Fire Bomb', 'Acid Vial'] },
    { main: ['Fighting', 'Performance', 'Performance', 'Aggressive Town Guard', 'Leadership', /* Z1 */ 'Leadership', /* Z3 */ 'Fighting', /* Intrude */ 'Eraser Beam', 'Heavy Hit', 'Heavy Hit', /* Z5 */ 'Treasure Chest', /* Z7 */ 'Beer', /* Z9 */ 'Beer'],
      pot: ['Laser Volley', 'Intrude'] },
  ],
  zuege: {
    async 1(z) { await z.A('Fighting', TR, 0); await z.A('Performance', CD, 0); await z.A('Performance', VI, 0); },
    async 2(z) { await z.A('Alchemy', MO, 2); await z.A('Performance', KA, 0); await z.H(HE, 'Heinz', [handkarten(LC, 3)]); await z.E('Pocket Catapult', HE, 1); await z.Q(HE, 1, 'Pocket Catapult', [['hero-1-1']]); await z.H(KA, 'Kazena', [ja]); },
    async 3(z) { await z.S('Aggressive Town Guard', TR, 2); await z.PH(3); await z.H(CD, 'Chaos-Diamond', [abwurf(PL), { cardName: 'Visionary Genius Heinz', source: 'hero-0-1' }, abwurf('Pocket Catapult'), { cardName: 'Pocket Catapult', source: 'equip-0-1-1' }, null, ['equip-1-1-2']]); },
    async 4(z) { await z.E('Charm of Balance', HE, 0); await z.E(LC, HE, 2); await z.Q(HE, 2, LC, [['hero-1-1']]); await z.Q(HE, 1, 'Pocket Catapult', [['hero-1-1']]); await z.H(KA, 'Kazena', [ja, { option: 'third' }]);
      await z.PH(3); await z.AA(KA, 0, 'Adventurousness'); await z.PH(4); await z.H(MO, 'Moana', [['hero-1-1']]); await z.AUF(HE, FT + 'Mecha Pilot Heinz', [['equip-0-1-0', 'equip-0-1-1', 'equip-0-1-2']]); },
    async 5(z) { await z.PH(3); await z.SP('Eraser Beam', VI, [{ heroIdx: 0, slotIdx: 0 }, { heroIdx: 1, slotIdx: 0 }, { heroIdx: 2, slotIdx: 0 }, ['hero-0-1']]); },
    async 6(z) { await z.N('Treasure Chest'); await z.E('Pocket Catapult', MO, 0); await z.Q(MO, 0, 'Pocket Catapult', [['hero-1-1']]); await z.FA(MO, 2, 'Alchemy', [ja]); await z.PO('Resuscitation Potion', ['hero-0-1']); await z.E(PL, HE, 1); await z.H(MO, 'Moana', [['hero-1-0']]);
      await z.Q(HE, 1, PL, [{ cardName: 'Fire Bomb', source: 'potionDeck' }, ['ability-1-2-1'], { cardName: 'Acid Vial', source: 'potionDeck' }, ['hero-1-0']]); await z.H(KA, 'Kazena', [ja]); },
    async 7(z) { await z.CR(TR, 2, 'Aggressive Town Guard', [['hero-0-0']]); await z.PH(3); await z.letzteKarte(() => z.SP('Heavy Hit', TR, [['hero-0-1']])); },
    async 8(z) { await z.S('Ska Harpyformer', KA, 1, [ja]); await z.FA(MO, 1, 'Singing', [['equip-1-2-2'], ['hero-1-2']]); await z.H(MO, 'Moana', [['hero-1-2']]); },
    async 9(z) { await z.CR(TR, 2, 'Aggressive Town Guard', [['hero-0-0']]); await z.PH(3); await z.letzteKarte(() => z.SP('Heavy Hit', TR, [['hero-0-2']])); },
    async 10(z, gs) {
      // Abweichung vom Spiel: Resuscitation Potion schreibt Heinz' max HP auf 50 fest, die Engine deckelt Golden Ankh darauf. Der Film zeigt die 100 HP des Kartentexts.
      const h = gs.players[0].heroes[HE]; h.maxHp = h.maxHpCapped = 100;
      await z.N('Golden Ankh', ['hero-0-1']); await z.PH(3); await z.SP('Attack', HE, [['hero-1-2']]); },
  },
  // Pflichtabwürfe außerhalb der Schritte (Handlimit durch Pollution): die unwichtigste Karte des Gegners
  ablegen: (gs, pi) => { const h = gs.players[pi].hand, i = h.findLastIndex(c => c !== 'Heavy Hit' && c !== 'Eraser Beam'); return { cardName: h[i], handIndex: i }; },
  // Für die Einblendungen
  karten: ['Chaos-Diamond, the Cracked Keeper', 'Victorica, the Eternal Empress', 'Tryse, the Shadow Slayer', 'Visionary Genius Heinz', 'Tempeste Moana, the Rain Singer', 'Kazena, the Storming Rebel', FT + 'Mecha Pilot Heinz', 'Terror', 'Treasure Chest', 'Pocket Catapult', 'Laser Volley', 'Intrude', 'Charm of Balance', FT + 'Laser Cannon', 'Adventurousness', 'Aggressive Town Guard', 'Eraser Beam', 'Alchemy', 'Resuscitation Potion', FT + 'Potion Launcher', 'Fire Bomb', 'Acid Vial', 'Heavy Hit', 'Ska Harpyformer', 'Singing', 'Golden Ankh', 'Attack'],
  figuren: ['chaos-diamond-the-cracked-keeper', 'kazena-the-storming-rebel', 'tempeste-moana-the-rain-singer', 'visionary-genius-heinz', 'future-tech-mecha-pilot-heinz', 'tryse-the-shadow-slayer', 'victorica-the-eternal-empress', 'aggressive-town-guard'],
};
