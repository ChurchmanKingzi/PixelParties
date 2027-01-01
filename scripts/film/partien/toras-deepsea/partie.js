'use strict';
// Die Partie des dritten Werbefilms: Deepsea Terror (Spieler 0, im Film unten: Teppes/Siphem/Barker) gegen den Great Weapon Master (Spieler 1, oben: Arthor/Toras/Fiona, er beginnt). Beide Seiten spielen regelgerecht; Zahlen rechnet die Engine.
// Bogen: Fiona vergiftet sich für Gold → Critical Strike lässt Barker 30 HP und ein tödliches Gift, Book of Doom fegt das Feld leer → Juice rettet Barker, die Tiefsee holt sich alles zurück und lähmt Toras → der Harpyformer
// erledigt Barker trotzdem → Dark Deepsea God und Siphem töten Toras, Loot the Leftovers leert dafür die Hand → Golden Ankh: Toras kehrt zurück, stiehlt mit dem letzten Gold den Gott, erschlägt Teppes und opfert sich für Fiona →
// Siphem allein ruft den zweiten Gott: er vernichtet den ersten → Fiona bleiben 90 HP, und ihr eigenes Gift kostet genau 90.
const TE = 0, SI = 1, BA = 2, AR = 0, TO = 1, FI = 2;   // Heldenplätze
const PR = 'Deepsea Primordium', WI = 'Deepsea Witch', MO = 'Deepsea Monstrosity', PI = 'Deepsea Pirate', MU = 'Deepsea Mummy', WW = 'Deepsea Werewolf', GOTT = 'Dark Deepsea God', SM = 'Summoning Magic';
const KL = 'Blade of the Swamp Witch';
const ja = { confirmed: true }, nein = { confirmed: false };
const hol = (cardName, source = 'deck') => ({ cardName, source }), platz = (heroIdx, slotIdx) => ({ heroIdx, slotIdx });
const hand = pi => (...namen) => gs => { const h = gs.players[pi].hand, frei = h.map((c, i) => i), sel = namen.map(n => { const i = frei.find(k => h[k] === n); frei.splice(frei.indexOf(i), 1); return { handIndex: i, cardName: n }; }); return { selectedCards: sel }; };
const abwurf = (pi, n) => gs => ({ cardName: n, handIndex: gs.players[pi].hand.indexOf(n) });
module.exports = {
  bausteine: ['tiefsee'], spieler: 'Kingzi', beginnt: 1, blick: 0, offen: true /* auch die Hand des Gegners liegt offen */, ohneSkins: true /* Toras in seiner Originalgestalt statt im Skin des Übungsdecks */, gegnerDeck: 'sample-Structure Deck Great Weapon Master',
  tausch: [[1, 'Cool Cheese', 'Book of Doom'], [1, 'Cool Cheese', 'Dark Gear'], [1, 'The Sun Sword', 'Shield of Death']],
  deck: {
    helden: [{ hero: 'Teppes, the Deepsea Vampire', ability1: 'Necromancy', ability2: 'Necromancy' }, { hero: 'Siphem, the Deepsea Demon', ability1: 'Decay Magic', ability2: 'Leadership' }, { hero: 'Barker, the Monster Tamer', ability1: SM, ability2: 'Training' }],
    main: { 'Alchemy': 4, 'Leadership': 3, 'Juice': 2, 'Cute Cheese': 5, [GOTT]: 2, 'Deepsea Bats': 2, "Deepsea Jack O' Lantern": 2, [MO]: 3, [MU]: 3, [PI]: 4, [PR]: 3, [WW]: 4, [WI]: 4, 'Golden Ankh': 4, 'Sandy Blob': 3, [SM]: 12 },
    pot: { 'Monster in a Bottle': 3, 'Magnetic Potion': 4 },
  },
  zieht: [
    { main: ['Cute Cheese', 'Alchemy', 'Leadership', SM, 'Sandy Blob', /* Z2 */ 'Juice', /* Leadership */ PI, /* Teppes */ MU, /* Z4 */ SM, /* Teppes */ WW, /* Z6 */ 'Cute Cheese', /* Teppes, dreimal */ SM, SM, 'Juice', /* Z8 */ 'Cute Cheese', SM, SM], pot: ['Monster in a Bottle'] },
    { main: ['Sickly Cheese', 'Sickly Cheese', KL, 'Metal Harpyformer', 'Wheels', /* Z1 */ 'Critical Strike', /* Wheels */ 'Book of Doom', 'Golden Ankh', 'Vampiric Sword', /* Z3 */ 'Wheels', /* Wheels */ 'Critical Strike', KL, 'Shield of Life', /* Z5 */ 'Wheels', /* Wheels */ 'Fighting', 'Sickly Cheese', 'Shield of Death', /* Z7 */ 'Wheels', /* Wheels */ 'Dark Gear', 'Shield of Death', 'Quick Attack', /* Z9 */ 'Golden Ankh'], pot: [] },
  ],
  zuege: {
    async 1(z) { await z.N('Sickly Cheese', ['hero-1-2']); await z.N('Sickly Cheese', ['hero-1-2']); await z.E(KL, TO, 0); await z.S('Metal Harpyformer', AR, 0, [ja]); await z.A('Fighting', TO, 1); await z.N('Wheels'); },
    async 2(z) { await z.A(SM, BA, 0); await z.FA(BA, 1, 'Training', [hol('Alchemy', 'hand')]); await z.A('Leadership', SI, 1); await z.N('Cute Cheese', []); await z.S(WI, BA, 1, [ja, hol(MO)]); await z.FA(SI, 1, 'Leadership', [hand(0)('Sandy Blob')]);
      await z.PH(3); await z.S(MO, BA, 2, [ja, platz(BA, 0), ja]); await z.PH(4); await z.S(PI, BA, 0); },
    async 3(z) { await z.PH(3); await z.SP('Critical Strike', TO, [['hero-0-2']]); await z.PH(4); await z.N('Book of Doom', ['equip-0-2-0', 'equip-0-2-1', 'equip-0-2-2', 'hero-0-0', 'hero-0-1']); await z.N('Wheels'); },
    async 4(z) { await z.A(SM, TE, 0); await z.FA(TE, 1, 'Necromancy', [hol(PI, 'discard'), platz(TE, 0)]); await z.PH(3); await z.S(PR, BA, 2, [ja]); await z.PH(4); await z.S(MU, BA, 0, [ja, ['hero-1-1']]); await z.FA(BA, 2, 'Alchemy', [ja]); await z.PO('Monster in a Bottle', null, [hol(MO, 'discard'), platz(BA, 1), ja, platz(BA, 2), ja]);
      await z.S(WW, BA, 2, [['hero-1-0']]); },
    async 5(z) { await z.N('Wheels'); await z.N('Sickly Cheese', ['hero-1-2']); await z.CR(AR, 0, 'Metal Harpyformer', [abwurf(1, 'Fighting'), ['hero-0-2']]); },
    async 6(z) { await z.N('Cute Cheese', []); await z.S(PR, TE, 0, [ja]); await z.A(SM, TE, 0); await z.S(PI, BA, 0); await z.PH(3); await z.S(GOTT, BA, 1, [['equip-0-2-1', 'equip-0-2-2'], platz(BA, 1)]); await z.S(WW, TE, 1, [['hero-1-0']]); await z.PH(4); await z.FA(TE, 1, 'Necromancy', [hol(WI, 'discard')]);
      await z.H(SI, 'Siphem', [{ optionId: 'n-4' }, ['hero-1-1']]); },
    async 7(z) { await z.N('Wheels'); await z.N('Golden Ankh', ['hero-1-1']); await z.E(KL, TO, 0); await z.N('Dark Gear', ['equip-0-2-1']); await z.SP('Quick Attack', TO, [['hero-0-1']]); await z.PH(3); await z.SP('Critical Strike', TO, [['hero-0-0']]); await z.PH(4); await z.SP('Divine Gift of Sacrifice', AR, [['hero-1-1'], ['hero-1-2']]); },
    async 8(z) { await z.N('Cute Cheese', []); await z.S(MO, BA, 0, [ja, platz(TE, 0), ja]); await z.PH(3); await z.S(GOTT, TE, 1, [['equip-0-0-1', 'equip-0-0-2'], platz(TE, 1)]); await z.PH(4); await z.H(SI, 'Siphem', [{ optionId: 'n-4' }, ['hero-1-2']]); },
    async 9(z) { },
  },
  // Fragen außerhalb der Schritte (Zugbeginn, Reaktionen) und wiederkehrende Fragen; undefined = die Antwort steht im Schritt. `beat` eröffnet einen eigenen Filmschritt.
  frage: (gs, pi, d) => {
    const t = d?.title || '', nehmen = n => abwurf(pi, n)(gs), H = gs.players[pi].hand;
    if (t.startsWith('Wheels')) return { antwort: d.type === 'optionPicker' ? { optionId: 'draw3' } : nehmen({ 1: 'Vampiric Sword', 3: 'Shield of Life', 5: 'Shield of Death', 7: 'Shield of Death' }[gs.turn]) };
    if (t === 'Barker, the Monster Tamer') return d.type === 'confirm' ? { beat: 't2.held.Barker', antwort: ja } : { antwort: d.type === 'cardGallery' ? hol(PR) : platz(BA, 0) };
    if (t === PR && gs.turn === 2 && gs.currentPhase < 2) return { antwort: ja };
    if (t === 'Sickly Cheese') return { antwort: hol(gs.turn > 1 ? 'Controlled Attack' : H.includes('Loot the Leftovers') ? 'Divine Gift of Sacrifice' : 'Loot the Leftovers') };
    if (t === 'Cute Cheese') return { antwort: hol(gs.turn > 2 ? GOTT : WI) };
    if (t === 'Dark Gear — Placement') return { antwort: platz(TO, 1) };
    if (d?.type === 'blindHandPick') { const i = [SM, MU].map(n => gs.players[0].hand.indexOf(n)); return { antwort: { selectedIndices: i } }; }
    if (t === 'Arthor, the King of Blackport') return { antwort: nehmen('Juice') };
    if (t.startsWith('Loot the Leftovers') && d.type === 'confirm') return { beat: 't' + gs.turn + '.reaktion.Loot', antwort: ja };
    if (t.startsWith('Juice')) { const reif = gs.turn === 3 && gs.players[0].heroes[BA].hp < 100 && gs.currentPhase >= 4; return d.type === 'confirm' ? (reif ? { beat: 't3.reaktion.Juice', antwort: ja } : { antwort: nein }) : { antwort: d.type === 'statusSelect' ? { selectedStatuses: ['poisoned'] } : ['hero-0-2'] }; }
  },
  // Für die Einblendungen
  karten: ['Teppes, the Deepsea Vampire', 'Siphem, the Deepsea Demon', 'Barker, the Monster Tamer', 'Arthor, the King of Blackport', 'Toras, Master of all Weapons', 'Fiona, the Princess of Blackport', PR, WI, MO, PI, MU, WW, GOTT, 'Cute Cheese', 'Juice', 'Alchemy', 'Leadership', 'Training', 'Necromancy', SM, 'Monster in a Bottle',
    'Sickly Cheese', KL, 'Metal Harpyformer', 'Fighting', 'Wheels', 'Critical Strike', 'Quick Attack', 'Controlled Attack', 'Book of Doom', 'Golden Ankh', 'Dark Gear', 'Loot the Leftovers', 'Divine Gift of Sacrifice'],
  figuren: ['teppes-the-deepsea-vampire', 'siphem-the-deepsea-demon', 'barker-the-monster-tamer', 'arthor-the-king-of-blackport', 'toras-master-of-all-weapons', 'fiona-the-princess-of-blackport', 'deepsea-primordium', 'deepsea-witch', 'deepsea-monstrosity', 'deepsea-pirate', 'deepsea-mummy', 'deepsea-werewolf', 'dark-deepsea-god', 'metal-harpyformer', 'deepsea-bats', 'deepsea-skeleton', 'deepsea-jack-o-lantern', 'deepsea-zombie'],
};
