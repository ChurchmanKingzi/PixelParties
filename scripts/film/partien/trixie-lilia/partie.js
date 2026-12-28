'use strict';
// Die Partie des fünften Films: zwei Figuren der Kampagne sitzen am Tisch, das Spiel ist nur ein Spiel. Trixie (Spieler 0, unten, beginnt: Bomble That Bee) gegen Lilia (Spieler 1, oben: Cool Gang). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
// Bogen: Bienen gehen hoch, wenn auf Lilias Seite etwas besiegt wird, also schenkt Trixie ihr eine Hind und besiegt sie selbst (Z3, Z5: Cooldin fällt) → Lilia schont sie sichtbar: ihr Burning Finger in Z4 macht genau 220, Mizune hat genau 220 HP, sie trifft trotzdem nur Dive Bomblebee („siebzig Prozent“)
// → Z6: Lilia räumt die zweite Carpet Bomblebee mit Coolness Overcharge ab (sonst fiele Thorad gleich mit), Burning Fuse reißt Freshya mit; der Clown stoppt Heavy Hit und setzt Thorad (150 HP) einen Plant Golem hin; Lilia bleibt nur eine verdeckte Karte → Z7: Trixie besiegt den Golem mit Vermin, 150 + 80 wären genug, aber die Booby Trap besiegt Bomblebee vorher; Carpet Bomblebee allein lässt Thorad 70 HP, und er ist frei
// → Z8: Lilia fehlt genau eine Karte. Sie zieht Thieving Strike, Prophecy holt Swellpnir auf den Stack, und Thorad besiegt mit sieben Karten im Stack (+280) alle drei Heroes.
const MI = 0, TF = 1, NO = 2, CO = 0, TH = 1, FR = 2;   // Heldenplätze
const SM = 'Summoning Magic', BEE = 'Bomblebee', CARPET = 'Carpet Bomblebee', DIVE = 'Dive Bomblebee', CLUSTER = 'Bomblebee Cluster', VERMIN = 'Afflicted Vermin', HIND = 'Elusive Hind', CLOWN = 'Creepy Clown in the Box', GOLEM = 'Plant Golem', FUSE = 'Burning Fuse';
const WOW = 'Wowhalla, the Hall of the Cool', PROPH = 'Prophecy of Coolness', SWELL = 'Swellpnir, Mount of Coolness', OVER = 'Coolness Overcharge', FINGER = 'Burning Finger', QUICK = 'Quick Attack', HEAVY = 'Heavy Hit', THIEF = 'Thieving Strike', TRAP = 'Booby Trap';
const ja = { confirmed: true }, nein = { confirmed: false };
const hol = (cardName, source = 'deck') => ({ cardName, source }), platz = (heroIdx, slotIdx, owner) => ({ heroIdx, slotIdx, ...(owner == null ? {} : { owner }) });
const aus = (pi, n) => gs => ({ cardName: n, handIndex: gs.players[pi].hand.indexOf(n) });
module.exports = {
  spieler: 'Trixie', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'holoarena', serie: true, gegnerDeck: 'sample-Structure Deck Cool Gang',
  deck: {
    helden: [{ hero: 'Silent Water Mizune', ability1: 'Magic Arts', ability2: SM }, { hero: 'Tri Fecta, the Puppet Master', ability1: 'Creativity', ability2: 'Inventing' }, { hero: 'Nomu, Wanderer of Worlds', ability1: 'Magic Arts', ability2: 'Training' }],
    main: { '500 Piranhas in a Monster Suit': 2, [VERMIN]: 3, [BEE]: 5, [CLUSTER]: 5, [FUSE]: 3, [CARPET]: 5, [CLOWN]: 2, 'Deepsea Idol': 3, 'Defending the Gate': 4, [DIVE]: 3, [HIND]: 5, 'Golden Ankh': 2, [GOLEM]: 2, [SM]: 8, 'The Sacred Blade': 4, 'Time Bomblebee': 3, 'Tri Ad, the Puppet Mistress': 1 },
    pot: {},
  },
  zieht: [
    { main: [SM, SM, SM, BEE, CARPET, /* Z1 */ VERMIN, DIVE, /* Z3 */ HIND, SM, /* Z5 */ CARPET, CLOWN, /* Z7 */ CARPET, SM], pot: [] },
    { main: ['Fighting', PROPH, FINGER, 'Juice', HEAVY, /* Z2 */ QUICK, /* Stack */ 'Toughness', 'Fireshield', /* Z4 */ 'Fighting', /* Elixir */ 'Toughness', 'Golden Ankh', TRAP, /* Freshya */ FINGER, 'Fighting', HEAVY, /* Stack */ 'Hammer Throw', /* Z6 */ PROPH, /* Freshya */ OVER, QUICK, PROPH, /* Stack */ 'Ragnarock', /* Z8 */ THIEF], pot: ['Elixir of Quickness'] },
  ],
  zuege: {
    async 1(z) { await z.A(SM, MI, 1); await z.A(SM, NO, 2); await z.FA(NO, 1, 'Training', [{ cardName: SM, zoneSlot: 2 }]); await z.CR(TF, 1, 'Creative Puppet Brammi', [hol(CLUSTER)]); await z.U(VERMIN, MI); await z.PH(3); await z.S(BEE, MI, 0); },
    async 2(z) { await z.A('Fighting', TH, 2); await z.SP(QUICK, TH, [['hero-0-0']]); await z.PH(3); await z.SP(FINGER, TH, [['hero-0-0']]); await z.PH(4); await z.H(CO, 'Cooldin', [hol(WOW)]); },
    async 3(z) { await z.CR(TF, 1, 'Creative Puppet Brammi', [hol(FUSE)]); await z.S(HIND, NO, 0, [platz(FR, 0, 1)]); await z.PH(3); await z.S(DIVE, NO, 0); },
    async 4(z) { await z.FA(CO, 0, 'Alchemy', [ja]); await z.PO('Elixir of Quickness'); await z.H(FR, 'Freshya', [aus(1, 'Juice')]); await z.SP(PROPH, TH, [hol('Divine Gift of Coolness')]); await z.A('Toughness', TH, 1); await z.PH(3); await z.SP(FINGER, TH, [['equip-0-2-0']]); },
    async 5(z) { await z.CR(MI, 2, VERMIN); await z.U(CLOWN, TF); await z.S(HIND, NO, 0, [platz(FR, 0, 1)]); await z.PH(3); await z.S(CARPET, NO, 0); },
    async 6(z) { await z.H(FR, 'Freshya', [aus(1, 'Golden Ankh')]); await z.SP(PROPH, TH, [hol(WOW)]); await z.A('Fighting', TH, 2); await z.SP(OVER, FR, [['equip-0-2-0']]); await z.PH(3); await z.SP(HEAVY, TH, [['hero-0-1']]); await z.PH(4); await z.U(TRAP, TH); },
    async 7(z) { await z.CR(MI, 2, VERMIN); await z.PH(3); await z.S(BEE, MI, 0); },
    async 8(z) { await z.SP(PROPH, TH, [hol(SWELL)]); await z.ST(SWELL, [['hero-1-1']]); await z.A('Fighting', TH, 2); await z.SP(QUICK, TH, [['hero-0-0']]); await z.PH(3); await z.SP(HEAVY, TH, [['hero-0-1']]); await z.SP(THIEF, TH, [['hero-0-2']]); },
  },
  frage: (gs, pi, d, art) => {
    const t = d?.title || '', m = d?.message || d?.description || '', N = gs.turn, opfer = () => { for (let h = 0; h < 3; h++) for (let s = 0; s < 3; s++) if ((gs.players[1].supportZones[h]?.[s] || []).includes(N === 7 ? GOLEM : HIND)) return `equip-1-${h}-${s}`; };   // womit Trixie Lilias Seite sprengt
    if (art === 'ziel') { if (t === DIVE) return { antwort: ['area-1-0'] }; if (t === VERMIN) return { antwort: [opfer()] }; if (t === BEE) { const k = gs._filmBiene = (gs._filmBiene || 0) + 1; return { antwort: [{ 1: 'hero-1-0', 2: 'hero-1-0', 3: 'hero-1-2', 4: 'hero-1-1', 5: 'hero-1-1' }[k]] }; } }
    if (t === VERMIN && d.type === 'confirm') { const los = opfer() && !/summoned Elusive Hind/.test(m) && (N !== 7 || /Carpet/.test(m)); return { ...(los ? { beat: `t${N}.falle.Vermin` } : {}), antwort: los ? ja : nein }; }
    if (t === CLUSTER && d.type === 'confirm') return N === 1 || N === 7 ? { beat: `t${N}.cluster`, antwort: ja } : { antwort: nein };
    if (t === CLUSTER && d.type === 'cardGallery') return { antwort: hol(CARPET, 'hand') };
    if (t === CLOWN && d.type === 'handPick') return { antwort: { selectedCards: [{ handIndex: gs.players[0].hand.indexOf(GOLEM), cardName: GOLEM }] } };
    if (t === CLOWN && d.type === 'zonePick') return { antwort: platz(TH, 0, 1) };
    if (/^Thieving Strike/.test(t) && d.type === 'blindHandPick') return { antwort: null };   // das Spiel ist entschieden
    if (d.type === 'optionPicker') return { antwort: { optionId: 'hero-0' } };   // Mizune wirkt Cluster und Fuse
    if (t === WOW) return { antwort: ja };
    if (t === HIND && d.type === 'cardGalleryMulti') return { antwort: { selectedCards: N === 3 ? [HIND, GOLEM] : [BEE, CLUSTER] } };
    if (t === HIND && d.type === 'forceDiscard') return { antwort: null };   // Lilia lässt jede Hind fallen
    if (t === FUSE && d.type === 'confirm') return N === 6 ? { beat: 't6.lunte', antwort: ja } : { antwort: nein };
    if (t === TRAP && d.type === 'confirm') return N === 7 ? { beat: 't7.booby', antwort: ja } : { antwort: nein };
    if (t === CLOWN && d.type === 'confirm') return { beat: 't6.clown', antwort: ja };
  },
  karten: ['Silent Water Mizune', 'Tri Fecta, the Puppet Master', 'Nomu, Wanderer of Worlds', 'Cooldin, King of Coolness', 'Thorad, Strength of Coolness', 'Freshya, Beauty of Coolness', SM, BEE, CARPET, DIVE, CLUSTER, VERMIN, HIND, CLOWN, GOLEM, FUSE, WOW, PROPH, SWELL, OVER, FINGER, QUICK, HEAVY, THIEF, 'Fighting', 'Alchemy', 'Elixir of Quickness', 'Golden Ankh', 'Juice', TRAP, 'Creative Puppet Brammi', 'Toughness', 'Fireshield', 'Divine Gift of Coolness', 'Hammer Throw', 'Ragnarock'],
  figuren: ['silent-water-mizune', 'tri-fecta-the-puppet-master', 'nomu-wanderer-of-worlds', 'cooldin-king-of-coolness', 'thorad-strength-of-coolness', 'freshya-beauty-of-coolness', 'bomblebee', 'carpet-bomblebee', 'dive-bomblebee', 'elusive-hind', 'afflicted-vermin', 'plant-golem', 'destructive-puppet-shishi', 'creative-puppet-brammi', 'preserving-puppet-vinny',
    /* Silhouetten in der Einführung */ 'maya-the-nature-fairy', 'boris-the-guardian-of-blackport', 'bakhm-the-desert-digger', 'thep-the-court-scribe', 'ghuanjun-the-undead-martial-artist', 'rubin-the-dragoneer-champion',
    /* Heroes des Battle Teams */ 'bow-sniper-darge', 'toras-master-of-all-weapons', 'siphem-the-deepsea-demon', 'ida-the-adept-of-destruction', 'kasperov-the-king-of-kings-b'],
};
