'use strict';
// Die Partie des fünften Films: zwei Figuren der Kampagne sitzen am Tisch, das Spiel ist nur ein Spiel. Trixie (Spieler 0, unten, beginnt: Bomble That Bee) gegen Lilia (Spieler 1, oben: Cool Gang). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
// Bogen: Bienen gehen hoch, wenn auf Lilias Seite etwas besiegt wird, also schenkt Trixie ihr eine Hind und besiegt sie selbst (Z3, Z5: Cooldin fällt) → Lilia spart in Z4 sichtbar Karten auf („siebzig Prozent“) → Z6: Burning Fuse reißt Freshya mit, der Clown stoppt Heavy Hit und setzt Thorad (130 HP) einen Plant Golem hin: er kann nichts mehr tun
// → Z7: der letzte Knall fehlt, weil Lilia die dritte Hind mit zwei Handkarten schützt → Z8, alles auf eine Karte: Golden Ankh holt Freshya für einen Zug zurück, sie zieht zwei Overcharges; einer nimmt Bomblebee, einer den Golem. Carpet Bomblebee kostet beide 80 (Thorad 50, Freshya 20), dann besiegt Thorad mit acht Karten im Stack alle drei Heroes.
const MI = 0, TF = 1, NO = 2, CO = 0, TH = 1, FR = 2;   // Heldenplätze
const SM = 'Summoning Magic', BEE = 'Bomblebee', CARPET = 'Carpet Bomblebee', DIVE = 'Dive Bomblebee', CLUSTER = 'Bomblebee Cluster', VERMIN = 'Afflicted Vermin', HIND = 'Elusive Hind', CLOWN = 'Creepy Clown in the Box', GOLEM = 'Plant Golem', FUSE = 'Burning Fuse';
const WOW = 'Wowhalla, the Hall of the Cool', PROPH = 'Prophecy of Coolness', SWELL = 'Swellpnir, Mount of Coolness', OVER = 'Coolness Overcharge', FINGER = 'Burning Finger', QUICK = 'Quick Attack', HEAVY = 'Heavy Hit', THIEF = 'Thieving Strike';
const ja = { confirmed: true }, nein = { confirmed: false };
const hol = (cardName, source = 'deck') => ({ cardName, source }), platz = (heroIdx, slotIdx, owner) => ({ heroIdx, slotIdx, ...(owner == null ? {} : { owner }) });
const aus = (pi, n) => gs => ({ cardName: n, handIndex: gs.players[pi].hand.indexOf(n) });
module.exports = {
  spieler: 'Trixie', beginnt: 0, blick: 0, offen: true, ohneSkins: true, feld: 'holoarena', gegnerDeck: 'sample-Structure Deck Cool Gang',
  deck: {
    helden: [{ hero: 'Silent Water Mizune', ability1: 'Magic Arts', ability2: SM }, { hero: 'Tri Fecta, the Puppet Master', ability1: 'Creativity', ability2: 'Inventing' }, { hero: 'Nomu, Wanderer of Worlds', ability1: 'Magic Arts', ability2: 'Training' }],
    main: { '500 Piranhas in a Monster Suit': 2, [VERMIN]: 3, [BEE]: 5, [CLUSTER]: 5, [FUSE]: 3, [CARPET]: 5, [CLOWN]: 2, 'Deepsea Idol': 3, 'Defending the Gate': 4, [DIVE]: 3, [HIND]: 5, 'Golden Ankh': 2, [GOLEM]: 2, [SM]: 8, 'The Sacred Blade': 4, 'Time Bomblebee': 3, 'Tri Ad, the Puppet Mistress': 1 },
    pot: {},
  },
  zieht: [
    { main: [SM, SM, SM, BEE, CARPET, /* Z1 */ VERMIN, DIVE, /* Z3 */ HIND, SM, /* Z5 */ BEE, CLOWN, /* Z7 */ BEE, CARPET], pot: [] },
    { main: ['Fighting', PROPH, FINGER, 'Alchemy', 'Juice', /* Z2 */ QUICK, /* Stack */ 'Toughness', 'Fireshield', /* Z4 */ 'Fighting', /* Elixir */ HEAVY, 'Golden Ankh', 'Booby Trap', /* Freshya */ HEAVY, 'Fighting', FINGER, /* Stack */ 'Hammer Throw', /* Z6 */ PROPH, /* Freshya */ PROPH, THIEF, 'Golden Ankh', /* Stack */ 'Ragnarock', /* Z8 */ 'Juice', /* Freshya */ OVER, THIEF, OVER], pot: ['Elixir of Quickness'] },
  ],
  zuege: {
    async 1(z) { await z.A(SM, MI, 1); await z.A(SM, NO, 2); await z.FA(NO, 1, 'Training', [{ cardName: SM, zoneSlot: 2 }]); await z.CR(TF, 1, 'Creative Puppet Brammi', [hol(CLUSTER)]); await z.U(VERMIN, MI); await z.PH(3); await z.S(BEE, MI, 0); },
    async 2(z) { await z.A('Fighting', TH, 2); await z.A('Alchemy', CO, 0); await z.PH(3); await z.SP(FINGER, TH, [['hero-0-0']]); await z.PH(4); await z.H(CO, 'Cooldin', [hol(WOW)]); },
    async 3(z) { await z.CR(TF, 1, 'Creative Puppet Brammi', [hol(FUSE)]); await z.S(HIND, NO, 0, [platz(FR, 0, 1)]); await z.PH(3); await z.S(DIVE, NO, 0); },
    async 4(z) { await z.FA(CO, 0, 'Alchemy', [ja]); await z.PO('Elixir of Quickness'); await z.H(FR, 'Freshya', [aus(1, 'Juice')]); await z.SP(PROPH, TH, [hol('Divine Gift of Coolness')]); await z.A('Fighting', TH, 2); await z.PH(3); await z.SP(FINGER, TH, [['equip-0-2-0']]); },
    async 5(z) { await z.CR(MI, 2, VERMIN); await z.U(CLOWN, TF); await z.S(HIND, NO, 0, [platz(FR, 0, 1)]); await z.PH(3); await z.S(BEE, NO, 0); },
    async 6(z) { await z.H(FR, 'Freshya', [aus(1, 'Booby Trap')]); await z.SP(PROPH, TH, [hol(WOW)]); await z.A('Fighting', TH, 2); await z.PH(3); await z.SP(HEAVY, TH, [['hero-0-1']]); },
    async 7(z) { await z.CR(MI, 2, VERMIN); await z.CR(TF, 1, 'Creative Puppet Brammi', [hol(CLUSTER)]); await z.S(HIND, NO, 0, [platz(TH, 1, 1)]); await z.PH(3); await z.S(BEE, MI, 0); },
    async 8(z) { await z.N('Golden Ankh', ['hero-1-2']); await z.H(FR, 'Freshya', [aus(1, 'Juice')]); await z.SP(PROPH, FR, [hol(SWELL)]); await z.ST(SWELL, [['hero-1-1']]); await z.SP(OVER, FR, [['equip-0-0-0']]); await z.SP(OVER, FR, [['equip-1-1-0']]); await z.SP(QUICK, TH, [['hero-0-0']]); await z.PH(3); await z.SP(HEAVY, TH, [['hero-0-1']]); await z.SP(THIEF, TH, [['hero-0-2']]); },
  },
  frage: (gs, pi, d, art) => {
    const t = d?.title || '', m = d?.message || d?.description || '', N = gs.turn, hind = () => { for (let h = 0; h < 3; h++) for (let s = 0; s < 3; s++) if ((gs.players[1].supportZones[h]?.[s] || []).includes(HIND)) return `equip-1-${h}-${s}`; };
    if (art === 'ziel') { if (t === DIVE) return { antwort: ['area-1-0'] }; if (t === VERMIN) return { antwort: [hind()] }; if (t === BEE) { const k = gs._filmBiene = (gs._filmBiene || 0) + 1; return { antwort: [{ 1: 'hero-1-0', 2: 'hero-1-0', 3: 'hero-1-1', 4: 'hero-1-2', 5: 'hero-1-2' }[k]] }; } }
    if (t === VERMIN && d.type === 'confirm') { const los = hind() && !/summoned Elusive Hind/.test(m) && (N !== 7 || /Carpet/.test(m)); return { ...(los ? { beat: `t${N}.falle.Vermin` } : {}), antwort: los ? ja : nein }; }
    if (t === CLUSTER && d.type === 'confirm') return N === 1 || N === 7 ? { beat: `t${N}.cluster`, antwort: ja } : { antwort: nein };
    if (t === CLUSTER && d.type === 'cardGallery') return { antwort: hol(CARPET, 'hand') };
    if (t === CLOWN && d.type === 'zonePick') return { antwort: platz(TH, 0, 1) };
    if (/^Thieving Strike/.test(t) && d.type === 'blindHandPick') return { antwort: null };   // das Spiel ist entschieden
    if (d.type === 'optionPicker') return { antwort: { optionId: 'hero-0' } };   // Mizune wirkt Cluster und Fuse
    if (t === WOW) return { antwort: ja };
    if (t === HIND && d.type === 'cardGalleryMulti') return { antwort: { selectedCards: N === 3 ? [HIND, GOLEM] : [HIND, CARPET] } };
    if (t === HIND && d.type === 'forceDiscard') { const w = gs.players[1].hand.filter(n => n === 'Golden Ankh').length > 1 ? 'Golden Ankh' : THIEF; return { antwort: N === 7 ? { cardName: w, handIndex: gs.players[1].hand.indexOf(w) } : null }; }
    if (t === FUSE && d.type === 'confirm') return N === 6 ? { beat: 't6.lunte', antwort: ja } : { antwort: nein };
    if (t === CLOWN && d.type === 'confirm') return { beat: 't6.clown', antwort: ja };
  },
  karten: ['Silent Water Mizune', 'Tri Fecta, the Puppet Master', 'Nomu, Wanderer of Worlds', 'Cooldin, King of Coolness', 'Thorad, Strength of Coolness', 'Freshya, Beauty of Coolness', SM, BEE, CARPET, DIVE, CLUSTER, VERMIN, HIND, CLOWN, GOLEM, FUSE, WOW, PROPH, SWELL, OVER, FINGER, QUICK, HEAVY, THIEF, 'Fighting', 'Alchemy', 'Elixir of Quickness', 'Golden Ankh', 'Juice', 'Booby Trap', 'Creative Puppet Brammi'],
  figuren: ['silent-water-mizune', 'tri-fecta-the-puppet-master', 'nomu-wanderer-of-worlds', 'cooldin-king-of-coolness', 'thorad-strength-of-coolness', 'freshya-beauty-of-coolness', 'bomblebee', 'carpet-bomblebee', 'dive-bomblebee', 'elusive-hind', 'afflicted-vermin', 'plant-golem', 'destructive-puppet-shishi', 'creative-puppet-brammi', 'preserving-puppet-vinny'],
};
