'use strict';
// Hilfsprozess zu `abschluss-j.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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

const SZENEN = {
  // Krates gibt dem Suchenden eine andere Karte: „that Creature", „that card", „that name", „it" meinen die Karte, die wirklich auf die Hand kam (Mini, Pinaxolotl, Bishop of Kings [W], Ancient Guardian Statue, Cool Cheese, Gate to the Armory, Cleansing of the Land)
  krates: async () => {
    const K = () => ({ heroes: [{}, { name: 'Krates, the Smartass' }, {}] }), r = [];
    let g = await game({ hand: ['Beer', 'Heal', 'Wheels'], heroes: [{ name: 'Cute Annoyance Mini', abil: [SM] }], deck: ['Cute Bird', 'Cute Dog', 'Cute Cat', 'Cute Bunny'] }, K(), { phase: 2 });
    g.on(/Cute Annoyance Mini/, 'Cute Bird', { p: 0, kind: 'cardGallery' }); g.on(/Krates/, ['Cute Bunny', 'Cute Cat'], { p: 0 }); g.on(/YOUR hand/, 'Cute Bird', { p: 1 }); g.on(/Choose 1 of these/, 'Cute Bunny', { p: 1 }); await g.heroFx(0, 0); r.push(['Mini', g.ps[0].supportZones[0].flat(), g.ps[1].hand]);
    g = await game({ heroes: [{ sup: ['Pinaxolotl'], abil: [SM] }], deck: ['Barkeeper', 'Cute Bunny', 'Bird'] }, K(), { phase: 2 });
    g.on(/Pinaxolotl/, 'Barkeeper', { p: 0, kind: 'cardGallery' }); g.on(/Choose 1 of these/, 'Bird', { p: 1 }); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1, heroIdx: 0 }, g.inst(0, 0, 0))); await g.settle(); r.push(['Pinaxolotl', g.ps[0].supportZones.flat(2), g.ps[1].hand]);
    g = await game({ area: 'Board of Kings', heroes: [{ sup: ['Bishop of Kings [W]'], abil: [SM] }], deck: ['Heal', 'Pawn of Kings [W]', 'Pawn of Kings [B]'] }, K(), { active: 1, phase: 2 });
    g.on(/Bishop/, 'Pawn of Kings [B]', { p: 0, kind: 'cardGallery' }); g.on(/YOUR hand/, 'Pawn of Kings [B]', { p: 1 }); await g.end(); r.push(['Bishop: Pawn bei Krates', zahl(g, /Place Pawn/), g.ps[1].hand.filter(n => n.startsWith('Pawn'))]);
    g = await game({ hand: ['Ancient Guardian Statue'], heroes: [{ abil: [SM] }], deck: ['Fireball', 'Heal', 'Phoenix Tackle'] }, K(), { phase: 3 });
    g.on(/YOUR hand/, 'Fireball', { p: 1 }); await g.play(0, 'Ancient Guardian Statue', { hero: 0, slot: 0 }); r.push(['Statue', Object.keys(g.ps[0]._permanentlyRevealedHandIndices || {}).map(i => g.ps[0].hand[i]), g.ps[0].hand]);
    g = await game({ hand: ['Cool Cheese'], heroes: [{ abil: [KF] }], deck: ['Quick Attack', 'Knife Throw', 'Rocket Fist'] }, K(), { phase: 2 }); g.ps[0].hand = ['Cool Cheese'];
    g.on(/Cool Cheese/, 'Rocket Fist', { p: 0, kind: 'cardGallery' }); g.on(/YOUR hand/, 'Rocket Fist', { p: 1 }); g.on(/Choose 1 of these/, 'Knife Throw', { p: 1 }); g.on(/Pay 4/, 'no'); await g.play(0, 'Cool Cheese'); r.push(['Cheese', [...(g.ps[0]._creationLockedNames || [])], g.ps[0].hand]);
    g = await game({ hand: ['Gate to the Armory'], heroes: [{ abil: [MA] }], deck: ['Beer', 'Future Tech Gear', 'Wheels'] }, K(), { phase: 3 });
    g.on(/Gate/, 'Beer', { p: 0, kind: 'cardGallery' }); g.on(/YOUR hand/, 'Beer', { p: 1 }); g.on(/Choose 1 of these/, 'Future Tech Gear', { p: 1 }); await g.play(0, 'Gate to the Armory', { hero: 0 }); r.push(['Gate', g.ps[0].supportZones.flat(2), g.ps[1].hand, gesamt(g, 'Future Tech Gear'), g.inv.length]);
    g = await game({ hand: ['Cleansing of the Land'], heroes: [{ abil: [MA, SM, DE] }], deck: ['The Cosmic Depths', 'Board of Kings', 'Slippery Ice'] }, K(), { phase: 3 });
    g.on(/Cleansing/, 'Board of Kings', { p: 0, kind: 'cardGallery' }); g.on(/YOUR hand/, 'Board of Kings', { p: 1 }); g.on(/Choose 1 of these/, 'Slippery Ice', { p: 1 }); await g.play(0, 'Cleansing of the Land', { hero: 0 }); r.push(['Cleansing', g.gs.areaZones[0], g.ps[1].hand]);
    return r;
  },
  // Vampire on Fire löscht oder Cybug BEE nimmt die gesuchte Karte: keine Frage mehr nach ihr — Cool Cheese verlangt kein Gold, Bishop of Kings [W] keine Zone, Cleansing of the Land bietet die Area nicht an
  gesuchtWeg: async () => {
    const r = [];
    for (const wer of ['Vampire on Fire', 'Cybug BEE']) {
      const G = () => wer === 'Cybug BEE' ? { hand: ['Magnetic Glove'], heroes: [{}, {}, { sur: wer, abil: [SM] }] } : { hand: [wer], heroes: [{ abil: [DE, DM, MA] }] };
      let g = await game({ hand: ['Cool Cheese'], heroes: [{ abil: [KF] }], deck: ['Rocket Fist'] }, G(), { phase: 2 }); await g.play(0, 'Cool Cheese'); r.push([wer, 'Cheese', zahl(g, /Pay 4/), g.ps[0].gold, [...(g.ps[0]._creationLockedNames || [])]]);
      g = await game({ area: 'Board of Kings', heroes: [{ sup: ['Bishop of Kings [W]'], abil: [SM] }], deck: ['Heal', 'Pawn of Kings [W]'] }, G(), { active: 1, phase: 2 }); await g.end(); r.push(['Bishop', zahl(g, /Place Pawn/)]);
      g = await game({ hand: ['Cleansing of the Land', 'Board of Kings'], heroes: [{ abil: [MA, SM, DE] }], deck: ['Board of Kings'] }, G(), { phase: 3 }); await g.play(0, 'Cleansing of the Land', { hero: 0 }); r.push(['Cleansing', zahl(g, /Immediately use/)]);
    }
    return r;
  },
  // The Second Circle of Hell bietet eine Ability, die Madame Guillotine bis zum Zugende gelöscht hält, nicht an — ist nur sie gelöscht, entfällt die Frage
  zweiterKreis: async () => {
    const r = [];
    for (const deleted of [[], ['Bird']]) {
      const g = await game({ heroes: [{ name: 'Madame Guillotine, the Great Equalizer' }] }, { hand: ['Quick Attack'], deleted, area: 'The Second Circle of Hell', heroes: [{ abil: [['Fighting', 'Fighting'], ['Wisdom']] }] }, { active: 1, phase: 3, turn: 6 });
      g.on(/Guillotine/, (x) => [(x.validTargets || []).find(t => (t.id || '').startsWith('ability-1-0-1'))?.id], { p: 0, always: true }); await g.play(1, 'Quick Attack', { hero: 0 }); const weg = [...g.ps[1].deletedPile];
      await g.run(g.e.removeArea(g.e.cardInstances.find(c => c.zone === 'area'), 'x')); await g.settle(); r.push([weg, g.find(/Second Circle/).flatMap(p => p.ep.cards.map(c => c.name)), g.ps[1].hand.filter(n => n === 'Bird')]); }
    return r;
  },
  // Aurora Borealis: hat Vampire on Fire die gewählten Spells gelöscht, wird nicht mehr nach dem dritten gefragt — alte Kopien auf der Hand bleiben liegen
  aurora: async () => {
    const r = [];
    for (const vamp of [1, 0]) { const g = await game({ hand: ['Aurora Borealis', 'Fireball', 'Heal', 'Teleport'], heroes: [{ abil: [MA, DM] }], deck: ['Fireball', 'Heal', 'Teleport'] }, { hand: vamp ? ['Vampire on Fire'] : [], heroes: [{ abil: [DE, DM, MA] }] }, { phase: 3 });
      g.on(/Aurora/, ['Fireball', 'Heal', 'Teleport'], { p: 0, kind: 'cardGalleryMulti' }); g.on(/Delete 2/, 'no'); await g.play(0, 'Aurora Borealis', { hero: 0 }); r.push([vamp, zahl(g, /Delete 2/), g.ps[0].hand.length]); }
    return r;
  },
  // Cybug BEE reagiert auch auf Kit, the Shark Researcher (aufgedeckte Creature) und Mass Multiplication (je Kopie aus dem Deck): die Karte geht an den Gegner, der Rest kommt auf die Hand
  biene: async () => {
    const r = [];
    for (const wer of ['Kit', 'MM']) {
      const g = await game({ hand: wer === 'Kit' ? ['Magic Arts'] : ['Mass Multiplication', 'Bird'], heroes: [{ name: wer === 'Kit' ? 'Kit, the Shark Researcher' : undefined, abil: wer === 'Kit' ? [] : [MA] }], deck: ['Bird', 'Bird', 'Bird'] }, { hand: ['Magnetic Glove'], heroes: [{}, {}, { sur: 'Cybug BEE', abil: [SM] }] }, { phase: wer === 'Kit' ? 2 : 3 });
      g.on(/Mass Multiplication/, { optionId: 'n-2' }, { p: 0, kind: 'optionPicker' }); await g.play(0, wer === 'Kit' ? 'Magic Arts' : 'Mass Multiplication', { hero: 0, slot: 0 }); r.push([wer, zahl(g, /Cybug BEE/) > 0, g.ps[0].hand.filter(n => n === 'Bird').length, g.ps[1].hand.filter(n => n === 'Bird').length, gesamt(g, 'Bird')]); }
    return r;
  },
  // Lizbeth wirkt Love Shot mit geliehenem Charme und Thieving Strike mit geliehenem Thieving, ohne die Schulen selbst zu haben
  lizbeth: async () => {
    const r = [];
    for (const [k, ab] of [['Love Shot', 'Charme'], ['Thieving Strike', 'Thieving'], ['Love Shot', null], ['Thieving Strike', null]]) {
      const g = await game({ hand: [k], heroes: [{ name: 'Lizbeth, the Reaper of the Light' }] }, { hand: ['Heal'], heroes: [{ abil: ab ? [[ab]] : [] }] }, { phase: 3 });
      r.push([k, ab, !!(await g.play(0, k, { hero: 0 }))]); }
    return r;
  },
  // Wirkt Time Distortion oder Call for Help einen Spell aus dem Deck, ist die auflösende Karte keine Handkarte: Mass Multiplication verlangt nur bis zum Handlimit, Love Shot bietet sie nicht an, eine zweite Mass Multiplication bleibt auf der Hand
  aufloesend: async () => {
    const r = [];
    for (const A of ['Time Distortion', 'Call for Help']) for (const [n, hand] of [['Mass Multiplication', ['Bird', 'Beer', 'Cute Dog', 'Heal', 'Cute Bird']], ['Mass Multiplication', ['Mass Multiplication', 'Bird']], ['Love Shot', ['Bird', 'Heal']]]) {
      const g = await game({ hand: [A, ...hand], deck: [n, 'Bird', 'Heal', 'Bird', 'Bird'], gold: 40, heroes: [{ sup: ['Cute Dog'], abil: [MA, DM, ['Support Magic', 'Support Magic', 'Decay Magic']] }] }, { hand: ['Bird'], heroes: [{ abil: [KF, MA] }] }, { phase: 3 });
      if (A === 'Call for Help') { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1, heroIdx: 0 }, g.inst(0, 0, 0))); await g.settle(); }
      g.on(new RegExp(A), n, { p: 0, kind: 'cardGallery' }); g.on(/Mass Multiplication/, 'Bird', { p: 0, kind: 'cardGallery' }); g.on(/Mass Multiplication/, { optionId: 'n-3' }, { p: 0, kind: 'optionPicker' });
      const wahl = []; g.on(/Love Shot/, (ep) => { wahl.push(...ep.eligibleIndices.map(i => g.ps[0].hand[i])); return { cancelled: true }; }, { p: 0, kind: 'handPick' });
      await g.play(0, A, { hero: 0 }); r.push([A, n, g.prompts.find(p => p.title === 'Pollution')?.msg, wahl.includes(A), g.ps[0].hand.filter(x => x === 'Mass Multiplication').length, gesamt(g, 'Mass Multiplication')]); }
    return r;
  },
  // Potion of Greed (2 Potions), Leadership und Horn in a Bottle (Potion + Karte) sind EIN Ziehvorgang: Cute Meanie Melissa zieht einmal, Dirty Smuggler rechnet mit 2 Karten, Skeleton Demon trifft einmal mit 100
  einZiehen: async () => {
    const r = [];
    for (const k of ['Potion of Greed', 'Horn in a Bottle', 'Leadership', 'Haste']) for (const gold of [40, 0]) {
      const g = await game({ hand: k === 'Leadership' ? ['Healing Potion', BIRD] : [k, 'Healing Potion', BIRD].slice(0, k === 'Horn in a Bottle' ? 3 : 1), gold, potions: ['Acid Vial', 'Healing Potion', 'Acid Vial'], heroes: [{ abil: [['Leadership', 'Leadership'], SU] }] }, { heroes: [{ name: 'Cute Meanie Melissa' }, { sup: ['Dirty Smuggler', 'Skeleton Demon'] }] }, { phase: k === 'Haste' ? 3 : 2 });
      if (gold === 0) g.ps[0].gold = 0; g.on(/Leadership|Horn in/, ['Healing Potion', BIRD], { p: 0, kind: 'handPick' }); g.on(/Skeleton Demon/, null, { kind: 'target', always: true });
      if (k === 'Leadership') await g.freeAbility(0, 0, 0); else await g.play(0, k, { hero: 0 });
      r.push([k, gold, zahl(g, /Melissa/), g.find(/Dirty Smuggler/).map(p => (p.msg.match(/drew \d+/) || [])[0]), g.find(/Skeleton Demon/).map(p => p.msg.match(/50 × \d+/)[0]), g.ps[1].hand.length]); }
    return r;
  },
  // Nomu gibt auch nach genau 1 Karte aus dem Potion Deck (Alchemy) oder aus dem Deck des Gegners (Love Shot) eine Zusatzkarte; ein Effekt mit 1 Potion + 1 Karte zieht 2 und gibt keine
  nomu: async () => {
    const r = [], N = 'Nomu, Wanderer of Worlds';
    { const g = await game({ potions: ['Acid Vial'], heroes: [{ name: N, abil: [['Alchemy', 'Alchemy', 'Alchemy']] }] }, {}, { phase: 2 }); const v = g.ps[0].hand.length; await g.freeAbility(0, 0, 0); r.push(['Alchemy', g.ps[0].hand.length - v]); }
    { const g = await game({ hand: ['Love Shot'], heroes: [{ name: N, abil: [MA] }] }, { deck: ['Beer'] }, { phase: 3 }); const v = g.ps[0].hand.length; g.on(/Love Shot/, 'no', { kind: 'handPick' }); await g.play(0, 'Love Shot', { hero: 0 }); r.push(['Love Shot', g.ps[0].hand.length - v + 1]); }
    { const g = await game({ hand: ['Healing Potion', BIRD], potions: ['Acid Vial'], heroes: [{ name: N, abil: [['Leadership', 'Leadership']] }] }, {}, { phase: 2 }); const v = g.ps[0].hand.length; g.on(/Leadership/, ['Healing Potion', BIRD], { kind: 'handPick' }); await g.freeAbility(0, 0, 0); r.push(['Leadership', g.ps[0].hand.length - v]); }
    return r;
  },
  // The Eighth Circle of Hell wird bei einem Potion-Deck-Zug des Gegners nur angeboten, wenn das eigene Potion Deck eine Karte hat
  achterKreis: async () => {
    const r = [];
    for (const potions of [[], ['Acid Vial', 'Healing Potion']]) { const g = await game({ hand: ['Potion of Greed'], potions: ['Acid Vial', 'Healing Potion'] }, { area: 'The Eighth Circle of Hell', potions }, { phase: 2 }); await g.play(0, 'Potion of Greed'); r.push([potions.length, zahl(g, /Eighth Circle/), g.gs.areaZones[1].length, g.ps[1].hand.length]); }
    return r;
  },
  // Aus dem Deck des Gegners ziehen (Cell Escape, Love Shot): Future Tech Gear mühlt nicht („from their deck"), Orphy wird angeboten, Vampire on Fire nicht (Ziehen ist kein Hinzufügen); Birthday Present und Magic Lamp lösen Future Tech Gear aus
  fremdesDeck: async () => {
    const r = [];
    for (const k of ['Cell Escape', 'Love Shot', 'Haste', 'Birthday Present', 'Magic Lamp']) {
      const phase = ['Birthday Present', 'Magic Lamp'].includes(k) ? 2 : 3;
      let g = await game({ hand: [k, 'Beer'], heroes: [{ abil: [SU, MA, DE], sup: ['Bonded Companion Orphy'] }], deck: [BIRD, 'Beer', 'Heal', 'Wheels'] }, { deck: ['Beer', 'Heal', 'Wheels'], heroes: [{ sup: ['Future Tech Gear'] }], discard: ['Future Tech Gear'] }, { phase });
      g.on(/Orphy|Love Shot/, 'no', { kind: 'handPick' }); await g.play(0, k, { hero: 0 }); const a = [zahl(g, /Orphy/) > 0, g.gs.hoptUsed?.['ft-gear-fired:1'] === g.gs.turn];
      g = await game({ hand: [k], heroes: [{ abil: [SU, MA, DE] }], deck: [BIRD, 'Beer', 'Heal', 'Wheels'] }, { hand: ['Vampire on Fire'], deck: ['Beer', 'Heal'], heroes: [{ abil: [DE, DM, MA] }] }, { phase });
      g.on(/Love Shot|Vampire/, 'no', { always: true, kind: 'handPick' }); await g.play(0, k, { hero: 0 }); r.push([k, ...a, zahl(g, /Vampire/) > 0]); }
    return r;
  },
  // Lilly zieht auch, wenn die Karte aus dem Gegnerdeck über Cybug BEE, Krates oder Sparkfly Queen auf die Hand kommt
  lilly: async () => {
    const r = [], L = 'Lilly, the Charming Infiltrator', n = (g) => g.log(/lilly/).length;
    { const g = await game({ hand: ['Magnetic Glove'], heroes: [{ name: L, sur: 'Cybug BEE', abil: [SM] }] }, { hand: ['Cute Cheese'], deck: [BIRD, BIRD] }, { active: 1, phase: 2 }); await g.play(1, 'Cute Cheese'); r.push(['BEE', n(g)]); }
    { const g = await game({ heroes: [{ name: L }, 'Krates, the Smartass'] }, { hand: ['Cute Cheese'], deck: [BIRD, 'Cute Dog', 'Cute Bird'] }, { active: 1, phase: 2 }); await g.play(1, 'Cute Cheese'); r.push(['Krates', n(g)]); }
    { const g = await game({ heroes: [{ name: L, sup: ['Sparkfly Queen'] }] }, { deck: [BIRD, 'Heal'] }, { phase: 2 }); await g.creature(0, 0, 0); r.push(['Queen', n(g)]); }
    return r;
  },
  // Skeleton Demon: 1 Karte aus Ablage oder Deck (Shooting Star, Magic Sapphire, Nerdy Cheese) = 50 Schaden; vom Brett zurückgenommene Karten (Deepsea Bats, Shapeshift), Rocket Fist, Key, Hunting und Fun-Fun Circus Director lösen ihn und Analyzer ebenfalls aus
  daemon: async () => {
    const r = [], KRAFT = [KF, SM, ['Magic Arts', 'Support Magic', 'Support Magic']];
    const P1 = (o = {}) => ({ hand: o.hand || [], heroes: [{ abil: [DM, SM], sup: ['Skeleton Demon', 'Analyzer from the Cosmic Depths'] }, { sup: o.ziel ? ['Cute Dog'] : [] }] });
    const los = async (name, p0, p1, o, f) => { const g = await game(p0, p1, o); g.on(/Skeleton Demon/, null, { kind: 'target', always: true }); g.on(/^(Rocket Fist|Quick Attack)/, ['equip-1-1-0'], { p: 0, kind: 'target' }); g.on(/^Fireball/, ['equip-0-0-1'], { p: 1, kind: 'target' }); await f(g); r.push([name, g.find(/Skeleton Demon/).map(p => p.msg.match(/50 × \d+/)[0]), g.inst(1, 0, 1)?.counters.changeCounter || 0]); };
    await los('Shooting Star', { hand: ['Shooting Star'], discard: ['Heal'], heroes: [{ abil: KRAFT }] }, P1(), { phase: 3 }, g => g.play(0, 'Shooting Star', { hero: 0 }));
    await los('Magic Sapphire', { hand: ['Magic Sapphire'], discard: ['Heal'], heroes: [{ abil: KRAFT }] }, P1(), { phase: 2 }, g => g.play(0, 'Magic Sapphire'));
    await los('Nerdy Cheese', { hand: ['Nerdy Cheese'], deck: ['Fire Bolts', 'Teleport', 'Teleport'], heroes: [{ abil: KRAFT }] }, P1(), { phase: 2 }, g => { g.on(/Nerdy/, 'Teleport', { p: 0, kind: 'cardGallery' }); return g.play(0, 'Nerdy Cheese'); });
    await los('Deepsea Bats', { hand: ['Deepsea Bats'], heroes: [{ abil: KRAFT, sup: ['Deepsea Pirate'] }] }, P1(), { phase: 3 }, g => g.play(0, 'Deepsea Bats', { hero: 0, slot: 0 }));
    await los('Shapeshift', { hand: ['Shapeshift', BIRD], heroes: [{ abil: KRAFT, sup: ['Cute Dog'] }] }, P1(), { phase: 3 }, g => g.play(0, 'Shapeshift', { hero: 0 }));
    await los('Rocket Fist', { hand: ['Rocket Fist'], heroes: [{ atk: 200, abil: KRAFT }] }, P1({ ziel: 1 }), { phase: 3 }, g => g.play(0, 'Rocket Fist', { hero: 0 }));
    await los('Hunting', { hand: ['Quick Attack'], heroes: [{ atk: 200, abil: [['Hunting'], KF] }] }, P1({ ziel: 1 }), { phase: 3 }, g => g.play(0, 'Quick Attack', { hero: 0 }));
    await los('Key', { heroes: ['Key, the Cursed Thief'] }, P1({ hand: ['Beer'] }), { active: 1, phase: 2 }, g => g.play(1, 'Beer'));
    await los('Director', { hand: [BIRD, 'Beer'], heroes: [{ sup: ['Fun-Fun Circus Director', 'Fun-Fun Circus Elephant'] }] }, P1({ hand: ['Fireball'] }), { active: 1, phase: 3 }, g => g.play(1, 'Fireball', { hero: 0 }));
    return r;
  },
  // Fun-Fun Circus Director und Sas'Za nehmen eine besiegte Creature vom Brett auf die Hand: Teppes zieht, Siphem bekommt seinen Deepsea Counter
  kadaver: async () => {
    const r = [];
    for (const [n, sup, ziel] of [['Fun-Fun Circus Director', ['Fun-Fun Circus Director', 'Fun-Fun Circus Elephant'], 'equip-0-0-1'], ["Sas'Za, the Snaka Adventurer", ['Cute Dog'], 'equip-0-0-0']]) {
      const g = await game({ hand: [BIRD, 'Beer'], heroes: [{ name: n.startsWith('Sas') ? n : undefined, sup }, 'Teppes, the Deepsea Vampire', 'Siphem, the Deepsea Demon'] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      g.on(/Fireball/, [ziel], { p: 1, kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([n, g.ps[0].hand.filter(c => sup.includes(c)), g.log(/teppes/).length > 0, g.ps[0].heroes[2].deepseaCounters || 0]); }
    return r;
  },
  // Albrecht bietet das Aufdecken eines Double Spells auch an, wenn er gestohlen, aus dem Gegnerdeck genommen oder über Birthday Present geholt wurde — je Karte eine Frage, auch nach einem Nein
  albrecht: async () => {
    const r = [], X = 'Gather Intel', los = async (n, p0, p1, phase, f) => { const g = await game({ ...p0, heroes: [{ abil: [MA, SU, DE], sup: ['Albrecht, the Nerd'] }, { abil: [['Infiltration']] }] }, p1, { phase }); g.on(/Albrecht/, 'no', { always: true }); await f(g); r.push([n, zahl(g, /Albrecht/)]); };
    await los('Secret Entrance', { hand: ['Secret Entrance'] }, { hand: [X] }, 3, g => g.play(0, 'Secret Entrance', { hero: 0 }));
    await los('Infiltration', {}, { deck: [X, BIRD] }, 2, g => g.freeAbility(0, 1, 0));
    await los('Cell Escape', { hand: ['Cell Escape'] }, { deck: [X, BIRD, BIRD] }, 3, g => g.play(0, 'Cell Escape', { hero: 0 }));
    await los('Birthday Present', { hand: ['Birthday Present'], deck: [X, 'Beer', BIRD] }, {}, 2, g => { g.on(/Birthday/, (ep) => ({ cardName: BIRD, optionId: BIRD }), { p: 1 }); return g.play(0, 'Birthday Present'); });
    return r;
  },
  // Salute to the Fallen ist mit leerem Deck nicht spielbar
  salute: async () => {
    const r = [];
    for (const leer of [1, 0]) { const g = await game({ hand: ['Salute to the Fallen'], heroes: [{ abil: [MA] }] }, {}, { phase: 3 }); if (leer) g.ps[0].mainDeck = []; r.push([leer, !!(await g.play(0, 'Salute to the Fallen', { hero: 0 })), g.ps[0].discardPile]); }
    return r;
  },
  // Friedhelm wirkt Pillar of Light, At the Source of the Light, Mission of the Light Brigade und The Final Trial aus dem Deck: seine verbuchte Action ist die, mit der die Karte bezahlt wird
  friedhelm: async () => {
    const r = [];
    for (const k of ['Pillar of Light', 'At the Source of the Light', 'Mission of the Light Brigade', 'The Final Trial']) {
      const g = await game({ heroes: [{ name: 'Friedhelm, the Misled Avenger', abil: [SU, KF, [k.startsWith('Mission') ? 'Support Magic' : 'Magic Arts']] }] }, { hand: ['Beer'], deck: [BIRD] }, { phase: 3 }); g.ps[0].mainDeck = [k, BIRD];
      g.ps[0]._oncePerGameUsed = new Set(['trialOfAnnoyance', 'trialOfCoolness', 'trialOfDominance', 'trialOfKnowledge', 'trialOfLoyalty']); await g.heroFx(0, 0); r.push([k, g.find(/Friedhelm/).map(p => p.ep.cards.map(c => c.name)).flat(), g.ps[0].discardPile, g.gs.currentPhase, g.over?.r || g.gs.result?.reason || null]); }
    return r;
  },
  // Bamboo Shield, Spectral Armor und Sculpture Guards schützen auch, wenn sie aus True Fairy Crestinas Vorrat gespielt werden
  vorrat: async () => {
    const r = [];
    for (const n of ['Bamboo Shield', 'Spectral Armor', 'Sculpture Guards']) { const g = await game({ gold: 60, heroes: [{ hp: 400, abil: [MA, SU, DE], st: n === 'Sculpture Guards' ? { frozen: { appliedTurn: 4 } } : {} }, 'True Fairy Crestina, the Primordial Goddess'] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3, mut: (g) => { g.ps[0].creationZone.push(n); g.e._trackCard(n, 0, 'creationZone', -1, -1); } });
      g.on(/Fireball/, ['hero-0-0'], { p: 1, kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([n, g.hp(0, 0), g.ps[0].creationZone, g.ps[0].discardPile]); }
    return r;
  },
  // Cooldin spielt eine Area aus dem Deck, nichts kommt auf die Hand: Cybug BEE, Krates, Future Tech Gear, Skeleton Demon und Analyzer reagieren nicht; Pyramid of Schemers fragt nach ihrem Preis
  cooldin: async () => {
    const r = [], C = 'Cooldin, King of Coolness';
    for (const p1 of [{ hand: ['Magnetic Glove'], heroes: [{ sur: 'Cybug BEE', abil: [SM] }] }, { heroes: ['Krates, the Smartass'] }, { heroes: [{ sup: ['Future Tech Gear', 'Skeleton Demon', 'Analyzer from the Cosmic Depths'] }], discard: ['Future Tech Gear'] }]) {
      const g = await game({ deck: ['Board of Kings', 'Dark Ocean'], heroes: [C] }, p1, { phase: 2 }); g.on(/Cooldin/, 'Board of Kings', { p: 0, kind: 'cardGallery' }); await g.heroFx(0, 0);
      r.push([g.gs.areaZones[0], zahl(g, /Cybug BEE|Krates|Skeleton Demon/), g.gs.hoptUsed?.['ft-gear-fired:1'] === g.gs.turn, g.inst(1, 0, 2)?.counters.changeCounter || 0]); }
    { const g = await game({ deck: ['Pyramid of Schemers'], heroes: [C] }, {}, { phase: 2 }); await g.heroFx(0, 0); r.push([g.gs.areaZones[0], zahl(g, /How much Gold/)]); }
    return r;
  },
  // Gatherer am übernommenen Hero verschiebt eigene Change Counters auf eine andere Cosmic-Depths-Creature
  gatherer: async () => {
    const G = 'Gatherer from the Cosmic Depths', r = [];
    for (const s of [0, 1]) { const g = await game({ hand: [G], heroes: [s ? {} : { abil: [SM] }, { sup: ['Life-Searcher from the Cosmic Depths'] }] }, { heroes: [{ abil: [SM] }] }, { phase: 2 });
      if (s) await klau(g, 0, 1, 0); await g.phase(3); await g.play(0, G, { hero: 0, slot: 1, ...(s ? { charmedOwner: 1 } : {}) }); await g.end(); await g.end();
      const i = g.e.cardInstances.find(c => c.name === G && c.zone === 'support'); i.counters.changeCounter = 2; g.def = 'yes'; g.on(/Gatherer/, 'move', { kind: 'optionPicker' }); g.on(/Move 1 counter ONTO/, ['equip-0-1-0'], { kind: 'target' });
      await g.creature(0, 0, 1, s ? { charmedOwner: 1 } : {}); r.push([s, i.counters.changeCounter, g.inst(0, 1, 0).counters.changeCounter || 0]); }
    return r;
  },
  // The Final Trial und die fünf Trials sind als Folgekarte einer noch laufenden Aktion nicht wählbar (Love Shot, You are the Chosen One!!!, Compulsory Body Swap, Time Distortion); nach Coffee ist The Final Trial noch die erste Aktion
  trials: async () => {
    const r = [], ALLE = ['trialOfAnnoyance', 'trialOfCoolness', 'trialOfDominance', 'trialOfKnowledge', 'trialOfLoyalty'];
    for (const [k, n] of [['Love Shot', 'The Final Trial'], ['Love Shot', 'Trial of Coolness'], ['You are the Chosen One!!!', 'The Final Trial'], ['You are the Chosen One!!!', 'Trial of Dominance'], ['Compulsory Body Swap', 'The Final Trial'], ['Time Distortion', 'Trial of Loyalty'], ['Coffee', 'The Final Trial']]) {
      const g = await game({ hand: k === 'Time Distortion' ? [k] : [k, n], deck: k === 'Time Distortion' ? [n, BIRD, BIRD, BIRD] : [BIRD], gold: 40, heroes: [{ abil: [MA, DM, SU], st: k === 'Coffee' ? { poisoned: { appliedTurn: 3, appliedBy: 1, stacks: 1 } } : undefined }, { abil: [SM, DE, KF] }] }, { heroes: [{ abil: [SM, KF, DM] }] }, { phase: k === 'Coffee' ? 2 : 3 });
      if (n === 'The Final Trial') g.ps[0]._oncePerGameUsed = new Set(ALLE);
      const ang = []; g.on(/./, (ep) => { ang.push(...(ep.eligibleCards || [])); return ep.eligibleCards?.includes(n) ? { cardName: n, heroIdx: 0, handIndex: g.ps[0].hand.indexOf(n) } : { cancelled: true }; }, { p: 0, kind: 'heroAction', always: true });
      g.on(/Love Shot/, (ep) => { ang.push(...ep.eligibleIndices.map(i => g.ps[0].hand[i])); return { cancelled: true }; }, { p: 0, kind: 'handPick' }); g.on(/Time Distortion/, (ep) => { ang.push(...ep.cards.map(c => c.name)); return { cancelled: true }; }, { p: 0, kind: 'cardGallery' });
      g.on(/Coffee/, ['hero-0-0'], { kind: 'target' }); g.on(/Compulsory/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, n, ang.includes(n) || g.ps[0].discardPile.includes(n), g.over?.r || null]); }
    return r;
  },
  // Über Love Shot gewirkt kosten Cold Coffin 2 Pollution Tokens und Pyramid of Schemers den gewählten Goldpreis; auch Archibald zahlt für Cold Coffin
  gusskosten: async () => {
    const r = [], tok = (g) => g.ps.map(p => p.supportZones.flat(2).filter(n => n === 'Pollution Token').length);
    for (const n of ['Cold Coffin', 'Pyramid of Schemers']) { const g = await game({ hand: ['Love Shot', n], gold: 30, heroes: [{ abil: [MA] }] }, { heroes: [{ abil: [DE, SM] }] }, { phase: 3 }); g.on(/How much Gold/, '5'); g.on(/Love Shot/, [n], { p: 0, kind: 'handPick' }); await g.play(0, 'Love Shot', { hero: 0 }); r.push([n, tok(g), zahl(g, /How much Gold/), g.ps[0].gold]); }
    { const g = await game({ hand: ['Cold Coffin', 'Wheels', 'Beer', 'Beer'], heroes: [{ name: 'Archibald, the Archmage', abil: [['Wisdom', 'Wisdom', 'Wisdom']] }] }, {}, { phase: 2 }); await g.run(g.e.actionDiscardHandCard(0, 'Cold Coffin', 0, { source: 'x' })); await g.settle(); r.push(['Archibald', zahl(g, /Archibald/) > 0, tok(g)]); }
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
