'use strict';
// Hilfsprozess zu `abschluss-w.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const fremd = (s) => ({ hero: 0, heroOwner: s, charmedOwner: s });
/** Wie oft gibt es die Karte (Hand, Deck, Ablage, Gelöscht, Brett beider Seiten)? */
const gesamt = (g, name) => g.ps.reduce((n, p) => n + [p.hand, p.mainDeck, p.potionDeck || [], p.discardPile, p.deletedPile, ...p.supportZones.flat(), ...(p.surpriseZones || [])].flat().filter(c => c === name).length, 0);
/** Coolness Stack von Spieler 0 (letzte = oberste). */
const mitStapel = (karten, a, b, o) => game({ area: WOW, ...a }, b, { ...o, mut: (g) => { for (const c of karten) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
const vomStapel = async (g) => { const r = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle(); return !!r; };
/** Sofortige Zusatzaktion (Coffee): die genannte Karte wählen, wenn sie angeboten wird. */
const sofort = (g, name) => g.on(/./, (ep) => ep.eligibleCards?.includes(name) ? { cardName: name, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[ep.ownerIdx].hand.indexOf(name) } : { cancelled: true }, { kind: 'heroAction' });

const BRENNT = { burned: { appliedTurn: 3, appliedBy: 1 } };
/** Coffee auf den verbrannten Hero 0. */
const kaffee = (g) => { g.on(/Coffee/, 'hero-0-0', { kind: 'target' }); g.on(/Coffee/, { selectedStatuses: ['burned'] }, { kind: 'statusSelect' }); };
/** In den Fenstern der äußeren Karte (`re`) die Karte `n` wählen: Bestätigung, Galerie, Handwahl, geschenkte Action (die nur einmal). */
const waehle = (g, re, n) => {
  let k = 0;
  for (const kind of ['confirm', 'cardGallery', 'handPick', 'pickHandCard', 'heroAction']) g.on(re, (ep) => {
    const hand = g.ps[ep.ownerIdx].hand, i = (ep.eligibleIndices || hand.map((_, j) => j)).find(j => hand[j] === n);
    if (kind === 'confirm') return { confirmed: true };
    if (kind === 'cardGallery') { const c = ep.cards.find(c => c.name === n); return c ? { cardName: n, source: c.source } : { cancelled: true }; }
    if (kind === 'heroAction') return k++ || !(ep.eligibleCards || [n]).includes(n) ? { cancelled: true } : { cardName: n, handIndex: hand.lastIndexOf(n), heroIdx: ep.heroIdx ?? 0, zoneSlot: 0, heroOwner: ep.heroOwner };
    return i == null ? { cancelled: true } : kind === 'handPick' ? { selectedCards: [{ handIndex: i, cardName: n }] } : { handIndex: i, cardName: n };
  }, { kind, always: true, p: 0 });
};
/** Die erste geschenkte Action beschwört bzw. wirkt `n`, danach keine mehr. */
const gewaehrt = (g, n) => waehle(g, /./, n);
/** Exemplare auf Hand, Deck, Stapeln und Brett samt Area Zones. */
const imSpiel = (g, n) => gesamt(g, n) + g.gs.areaZones.flat().filter(c => c === n).length;

const SZENEN = {
  // Coffee, Attack mit Legendary Sword of a Barbarian King, Compulsory Body Swap: nimmt die gewährte Creature den Platz einer anderen ein (Deepsea-Tausch, Suspicious Monster), geht die gewährende Karte normal in die Ablage
  aeussereBleibt: async () => {
    const r = [];
    for (const [karte, extra, ph] of [['Coffee', '', 4], ['Attack', 'Legendary Sword of a Barbarian King', 3], ['Compulsory Body Swap', '', 3]]) for (const n of ['Suspicious Monster', 'Deepsea Skeleton', '500 Piranhas in a Monster Suit']) {
      const g = await game({ hand: [karte, n, n], gold: 40, heroes: [{ abil: [SM, karte === 'Attack' ? KF : MA], sup: ['', 'Cute Bird', extra], st: BRENNT }, { abil: [SM], sup: ['Deepsea Bats', BIRD, BIRD] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: ph });
      kaffee(g); g.on(/Body Swap/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); g.on(/Attack/, 'hero-1-0', { kind: 'target' }); gewaehrt(g, n);
      await g.play(0, karte, { hero: 0 }); r.push([karte, n, g.ps[0].discardPile.includes(karte), imSpiel(g, karte), imSpiel(g, n)]); }
    return r;
  },
  // Compulsory Body Swap bietet sich in seiner eigenen Folgeaktion nie selbst an, auch nicht als Zusatzaktion gewirkt (Coffee, You are the Chosen One!!!)
  tauschNichtEndlos: async () => {
    const r = [], n = 'Compulsory Body Swap';
    for (const o of ['Coffee', 'You are the Chosen One!!!']) { const g = await game({ hand: [o, n, BIRD], heroes: [{ abil: [MA, KF, SU], st: BRENNT }] }, { heroes: [{}, { abil: [MA, KF, SU] }] }, { phase: o === 'Coffee' ? 4 : 3 }); kaffee(g);
      g.on(/Body Swap/, ['hero-0-0', 'hero-1-1'], { kind: 'target', always: true }); let k = 0;
      g.on(/./, ep => { const da = (ep.eligibleCards || []).includes(n); if (/Body/.test(ep.title) && da) k++; return da && k < 4 ? { cardName: n, handIndex: g.ps[0].hand.lastIndexOf(n), heroIdx: 0 } : { cancelled: true }; }, { kind: 'heroAction', always: true });
      await g.play(0, o, { hero: 0 }); r.push([o, k]); }
    return r;
  },
  // Taio: eine Folgekarte, die sich anlegt (Alliance, Dichotomy of Luna and Tempeste) oder auf die Hand zurückkehrt (Rocket Fist), entscheidet nur über sich selbst; die auslösende Karte geht in die Ablage
  taioFolgekarte: async () => {
    const r = [];
    for (const [o, n] of [['Fire Bolts', 'Alliance'], ['Attack', 'Dichotomy of Luna and Tempeste'], ['Burning Finger', 'Rocket Fist']]) {
      const g = await game({ hand: [o, n], heroes: [{ name: "Taio, Absorber of the Mountain's Heart", abil: [DM, KF, MA] }] }, { heroes: [{}, { sup: [BIRD] }] }, { phase: 3 });
      waehle(g, /^Taio/, n); g.on(/Fire Bolts/, 'no', { kind: 'confirm' }); g.on(/Burning/, 'hero-1-0', { kind: 'target' }); g.on(/Rocket/, 'equip-1-1-0', { kind: 'target' });
      await g.play(0, o, { hero: 0 }); r.push([o, n, g.ps[0].hand, g.ps[0].discardPile, g.gs.players.some(p => p.supportZones.flat(2).includes(n))]); }
    return r;
  },
  // Live Show, The Light Brigade Marches als Zusatzaktion: weder die Karte selbst noch die Karte, die sie gewährt, ist wählbar
  keineEigeneKarte: async () => {
    const r = [];
    for (const n of ['Live Show', 'The Light Brigade Marches']) for (const o of ['Coffee', 'You are the Chosen One!!!']) {
      const g = await game({ hand: [o, n, BIRD, 'Cute Bird'], discard: Array(5).fill('Heal'), heroes: [{ abil: [MA, SU, KF], st: BRENNT }] }, { hand: ['Heal', 'Heal'] }, { phase: o === 'Coffee' ? 4 : 3 }); kaffee(g); waehle(g, /Coffee|Chosen/, n);
      let w = null; g.on(new RegExp(n), ep => { w = w || ep.eligibleIndices.map(i => g.ps[0].hand[i]); return { selectedCards: ep.eligibleIndices.slice(0, 2).map(i => ({ handIndex: i, cardName: g.ps[0].hand[i] })) }; }, { kind: 'handPick' });
      await g.play(0, o, { hero: 0 }); r.push([o, n, w.filter(x => x !== 'Quick Attack'), imSpiel(g, n), imSpiel(g, o)]); }
    return r;
  },
  // Pollution Tokens als Kosten eines als Zusatzaktion gewirkten Spells (Null Zone): der Spell ist keine Handkarte mehr — 2 Token, Handlimit 5, 7 weitere Karten: 2 Löschungen
  tokenKosten: async () => {
    const r = [];
    for (const o of ['Coffee', 'You are the Chosen One!!!', 'Learning']) { const l = o === 'Learning';
      const g = await game({ hand: [l ? 'Fire Bolts' : o, 'Null Zone', ...Array(6).fill(BIRD)], rawDeck: Array(12).fill('Quick Attack'), heroes: [{ abil: [MA, l ? DM : DE, l ? ['Learning', 'Learning', 'Learning'] : KF], st: BRENNT }, {}] }, {}, { phase: o === 'Coffee' ? 4 : 3 });
      kaffee(g); waehle(g, /Coffee|Chosen|^Learning/, 'Null Zone'); g.on(/Fire Bolts/, 'no', { kind: 'confirm' }); let n = 0; const w = new Set();
      g.on(/Pollution/, ep => { n++; (ep.eligibleIndices || []).forEach(i => w.add(g.ps[0].hand[i])); return { handIndex: ep.eligibleIndices.find(i => g.ps[0].hand[i] === BIRD), cardName: BIRD }; }, { kind: 'forceDiscard', always: true });
      await g.play(0, l ? 'Fire Bolts' : o, { hero: 0 }); r.push([o, n, g.ps[0].hand.length, w.has('Null Zone')]); }
    return r;
  },
  // Acid Rain: ein als Zusatzaktion gewirkter Spell zählt nicht als Handkarte, bezahlt sich nie selbst, und der Spell, der Acid Rain ins Spiel brachte, wird nicht bestraft
  saurerRegen: async () => {
    const r = [];
    { const g = await game({ hand: ['Coffee', 'Burning Finger'], rawDeck: Array(9).fill(BIRD), area: 'Acid Rain', heroes: [{ abil: [DM], st: BRENNT }] }, {}, { phase: 4 }); kaffee(g); waehle(g, /Coffee/, 'Burning Finger'); await g.play(0, 'Coffee', { hero: 0 }); r.push(zahl(g, /Pick your penalty/)); }
    { const g = await game({ hand: ['Fire Bolts', 'Burning Finger'], rawDeck: Array(9).fill(BIRD), area: 'Acid Rain', heroes: [{ abil: [DM, ['Learning', 'Learning', 'Learning']] }] }, {}, { phase: 3 }); g.on(/Fire Bolts/, 'no', { kind: 'confirm' }); waehle(g, /^Learning/, 'Burning Finger'); await g.play(0, 'Fire Bolts', { hero: 0 }); r.push(g.ps[0].deletedPile); }
    { const g = await game({ hand: ['Coffee', 'Reality Crack', BIRD, BIRD], deck: ['Acid Rain'], heroes: [{ abil: [MA], st: BRENNT }] }, {}, { phase: 4 }); kaffee(g); waehle(g, /Coffee/, 'Reality Crack'); g.on(/Reality/, () => ({ cardName: 'Acid Rain', source: 'deck' }), { kind: 'cardGallery' }); await g.play(0, 'Coffee', { hero: 0 }); r.push([g.gs.areaZones[0], zahl(g, /^Acid Rain/)]); }
    return r;
  },
  // Learning: eine Karte, die sich selbst früh ablegt (Mass Multiplication, Live Show), liegt danach genau einmal in der Ablage; ein von Ghostly Warning negierter Spell wird gelöscht
  lernen: async () => {
    const r = [], L = ['Learning', 'Learning', 'Learning'];
    for (const n of ['Mass Multiplication', 'Live Show']) { const g = await game({ hand: ['Icebolt', n], discard: [BIRD], deck: [BIRD, BIRD, BIRD], heroes: [{ abil: [n === 'Live Show' ? SU : MA, L, DE] }] }, {}, { phase: 3 }); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); waehle(g, /^Learning/, n); await g.play(0, 'Icebolt', { hero: 0 }); r.push([n, imSpiel(g, n), imSpiel(g, 'Icebolt')]); }
    const g = await game({ hand: ['Fire Bolts', 'Icebolt'], heroes: [{ abil: [DM, DE, L] }] }, { hand: ['Ghostly Warning'], heroes: [{ abil: [MA] }] }, { phase: 3 }); waehle(g, /^Learning/, 'Icebolt'); g.on(/Fire Bolts/, 'no', { kind: 'confirm', p: 0 });
    g.on(/./, ep => ({ confirmed: /Icebolt/.test((ep.title || '') + ep.message) }), { kind: 'confirm', p: 1, always: true }); await g.play(0, 'Fire Bolts', { hero: 0 }); r.push([g.ps[0].discardPile, g.ps[0].deletedPile]);
    return r;
  },
  // Finders Keepers, Cell Escape u. a. legen als Zusatzaktion nur sich selbst früh ab; die Karte, die sie gewährt, löst noch auf und liegt nicht in der Ablage
  fruehAblegen: async () => {
    const r = [];
    for (const n of ['Finders Keepers']) { const g = await game({ hand: ['You are the Chosen One!!!', n], rawDeck: Array(8).fill('Quick Attack'), heroes: [{ abil: [MA, SU, KF] }] }, { deck: ['Meditation', BIRD, BIRD, BIRD] }, { phase: 3 });
      waehle(g, /Chosen/, n); let k = 0, a = null; g.rules.unshift({ t: /Finders/, kind: 'heroAction', always: true, a: ep => { a = a || g.ps[0].discardPile.slice(); return k++ ? { cancelled: true } : { cardName: 'Meditation', handIndex: g.ps[0].hand.indexOf('Meditation'), heroIdx: 0 }; } });
      await g.play(0, 'You are the Chosen One!!!', { hero: 0 }); r.push([n, a, imSpiel(g, n), g.ps[0].discardPile.includes('You are the Chosen One!!!')]); }
    return r;
  },
  // Guardian Beast Hu, Ellie, Cute Familiar: führt ein Hero die gewährte Action aus, ist ER der Angreifer (Booby Trap, Frost Rune) und „the user" (Hand of Death), nicht die Creature
  heldGreiftAn: async () => {
    const r = [], W = { Hu: ['Guardian Beast Hu', 'Attack'], Ellie: ['Ellie, the Class President', 'Energy Drain'], Familiar: ['Cute Familiar', 'Attack'] };
    const start = async (w, n, sur) => { const g = await game({ hand: [n], discard: Array(6).fill('Heal'), heroes: [{ hp: 350, maxHp: 400, abil: [w === 'Ellie' || n === 'Hand of Death' ? DM : KF, w === 'Ellie' ? SU : ['Charme', 'Charme', 'Charme']] }, { sup: [W[w][0]] }] }, { heroes: [{ hp: 900, maxHp: 900, sur, abil: [sur === 'Booby Trap' ? DM : DE] }] }, { phase: 4 });
      waehle(g, /^Guardian Beast Hu|Ellie|Cute Familiar/, n); g.rules.unshift({ t: /Hu/, kind: 'cardGalleryMulti', always: true, a: ep => ({ selectedCards: ep.cards.slice(0, 5) }) }); g.on(/Ellie|Familiar/, 'hero-0-0', { kind: 'target' }); g.on(new RegExp('^' + n), 'hero-1-0', { kind: 'target' });
      await g.creature(0, 1, 0); return g; };
    for (const w of Object.keys(W)) for (const sur of ['Booby Trap', 'Frost Rune']) { const g = await start(w, W[w][1], sur); r.push([w, sur, !!g.inst(0, 1, 0), !!g.inst(0, 1, 0)?.counters.frozen, !!g.ps[0].heroes[0].statuses.frozen, g.hp(1, 0)]); }
    const g = await start('Hu', 'Hand of Death', ''); await g.end(); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 1, 0), {})); const k = g.prompts.length; await g.end(); r.push(g.prompts.slice(k).some(p => /Hand of Death/.test(p.title)));
    return r;
  },
  // Skeleton Wizard wirkt Live Show und hat eine zweite auf der Hand: nur die gewirkte geht in die Ablage; Cooldin: eine von Lunar Eclipse negierte Area wird gelöscht
  weitereWege: async () => {
    const r = [];
    { const g = await game({ hand: ['Live Show', 'Live Show', BIRD, BIRD], heroes: [{ sup: ['Skeleton Wizard'] }] }, { hand: ['Heal'] }, { phase: 4 }); waehle(g, /Skeleton Wizard/, 'Live Show'); g.on(/Live Show/, ep => ({ selectedCards: ep.eligibleIndices.filter(i => g.ps[0].hand[i] === BIRD).map(i => ({ handIndex: i, cardName: BIRD })) }), { kind: 'handPick' });
      await g.creature(0, 0, 0); r.push([g.ps[0].hand, g.ps[0].discardPile, imSpiel(g, 'Live Show')]); }
    { const g = await game({ hand: ['Slippery Ice'], heroes: [{ name: 'Cooldin, King of Coolness' }] }, { heroes: [{ abil: [MA, DE], sup: ['Lunatic Cycle - New Moon'], sur: 'Lunar Eclipse' }] }, { phase: 4 }); waehle(g, /Cooldin/, 'Slippery Ice'); g.on(/./, { confirmed: true }, { kind: 'confirm', p: 1, always: true }); await g.heroFx(0, 0); r.push([g.ps[0].discardPile, g.ps[0].deletedPile, g.gs.areaZones[0]]); }
    return r;
  },
  // Archibald wirkt eine abgeworfene Karte aus der Ablage: Meditation mischt sich nicht selbst ins Deck, eine Area liegt nur auf dem Brett, ein von Ghostly Warning negierter Spell wird gelöscht
  archibald: async () => {
    const r = [];
    for (const n of ['Meditation', 'Slippery Ice', 'Icebolt']) { const g = await game({ hand: [n, BIRD, BIRD, BIRD, BIRD], discard: ['Fireball'], heroes: [{ name: 'Archibald, the Archmage', abil: [x3('Wisdom'), MA] }] }, { hand: n === 'Icebolt' ? ['Ghostly Warning'] : [], heroes: [{ abil: [MA] }] }, { phase: 3 });
      g.on(/Archibald/, 'yes', { kind: 'confirm' }); g.on(/./, { confirmed: true }, { kind: 'confirm', p: 1, always: true }); let w = null; g.on(/Meditation/, { optionId: 'mischen' }, { kind: 'optionPicker' }); g.on(/Meditation/, (ep) => { w = ep.cards.map(c => c.name); return { selectedCards: w }; }, { kind: 'cardGalleryMulti' });
      await g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'Test', source: 'Test', eligibleIndices: [0] })); await g.settle();
      r.push([n, w, imSpiel(g, n), g.ps[0].discardPile.includes(n), g.ps[0].deletedPile.includes(n), g.gs.areaZones[0]]); }
    return r;
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
