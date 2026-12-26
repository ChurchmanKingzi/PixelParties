'use strict';
// Hilfsprozess zu `abschluss-mb.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Definitely not Andras trifft auch mit Breaking Strike, Weapon Storm und I Found You! alle Ziele, Andras damit ein zweites: gleicher Multiplikator, nichts wird erneut abgeworfen oder von der Gegnerhand geworfen
  alleZiele: async () => {
    const r = [], DA = 'Definitely not Andras, the Human Weapon', AN = 'Andras, the Human Weapon';
    for (const held of [DA, AN]) for (const k of ['Breaking Strike', 'Weapon Storm', 'I Found You!']) { const g = await game({ hand: [k], heroes: [{ name: held, abil: [KF], sup: ['Diver Helmet', 'Wanted Poster'] }] }, { hand: Array(8).fill(BIRD) }, { phase: 3 });
      let n = 0, wahl = 0; g.on(/ \| Deal/, () => [['hero-1-0', 'hero-1-1'][n++]], { kind: 'target', always: true }); g.on(/^(Breaking Strike|Weapon Storm)/, () => (++wahl > 1 ? null : ['equip-0-0-0']), { kind: 'target', always: true });
      await g.play(0, k, { hero: 0 }); r.push([k, [0, 1, 2].map(i => 400 - g.hp(1, i)), g.sup(0)[0].filter(Boolean).length, g.ps[1].hand.length]); }
    return r;
  },
  // Definitely not Andras: das Ziel von „can never hit more than 1 target" (Off with His Head!, Gravedigger Slap) und die Beute von Loot the Princess und Mine! Mine! Mine! wählt der Spieler
  eineWahl: async () => {
    const r = [];
    for (const [k, z] of [['Off with His Head!', 'hero-1-2'], ['Gravedigger Slap', 'hero-1-2'], ['Loot the Princess', 'equip-1-1-0'], ['Mine! Mine! Mine!', 'equip-1-1-0']]) { const g = await game({ hand: [k], discard: [BIRD, 'Archer'], heroes: [{ name: 'Definitely not Andras, the Human Weapon', abil: [KF] }, { hp: 0 }] }, { heroes: [{ sup: ['Diver Helmet'] }, { sup: ['Club of Gobbo'] }] }, { phase: 3 });
      g.on(/./, (ep) => ep.validTargets?.some(t => t.id === z && !t.ineligible) ? [z] : undefined, { kind: 'target', always: true });
      await g.play(0, k, { hero: 0 }); r.push([k, [0, 1, 2].map(i => 400 - g.hp(1, i)), g.sup(1).map(s => s[0])]); }
    return r;
  },
  // Nieht: Pusher, Ultimate Destroyer Punch, Midnight Assault und Vengeful Attack werden nur angeboten, wenn sie „the same target" treffen können, und treffen dann genau dieses
  nieht: async () => {
    const r = [];
    for (const k of ['Pusher', 'Ultimate Destroyer Punch', 'Midnight Assault', 'Vengeful Attack']) for (const z of ['hero-1-0', 'equip-1-0-0']) { const mid = k[0] === 'M';
      const g = await game({ hand: ['Heavy Hit', k], heroes: [{ name: 'Nieht, the Blitz Blade', abil: [KF] }, { hp: k[0] === 'U' ? 0 : 400, sup: mid ? ['', 'Cannon Tower', 'Demon\'s Gate'] : [] }] }, { heroes: [{ hp: 900, maxHp: 900, sup: ['Cannon Tower'] }, { sup: ['Loyal Bone Dog'] }] }, { phase: 3 });
      g.on(/Heavy/, z); g.on(/Nieht/, 'yes', { kind: 'confirm' }); let da = false; g.on(/Nieht/, (ep) => { da = ep.cards.some(c => c.name === k); return da ? { cardName: k } : { cancelled: true }; }, { kind: 'cardGallery' }); g.on(new RegExp('^' + k), ['equip-1-1-0'], { kind: 'target' });
      if (k[0] === 'V') g.e.rachezieleFuer = () => [{ art: 'hero', seite: 1, heroIdx: 0 }];   // Täter: der erste Hero
      await g.play(0, 'Heavy Hit', { hero: 0 }); r.push([k, z, da, g.sup(1)[1][0], g.ps[0].hand.includes(k)]); }
    return r;
  },
  // Thieving Strike ist für einen Nutzer mit Thieving überall Stufe 0: Gobbo verliert nichts, Nieht darf sie als Bonus-Attack nehmen, Glass Wall darf reagieren (auch mit einem übernommenen Hero)
  diebstahl: async () => {
    const r = [];
    for (const ab of [[], [['Thieving']]]) { const g = await game({ hand: ['Thieving Strike'], heroes: [{ name: 'Gobbo, Chief of Goblin', abil: ab }] }, { hand: [BIRD] }, { phase: 3 }); g.on(/Deal/, 'hero-1-0'); await g.play(0, 'Thieving Strike', { hero: 0 }); r.push(g.ps[0].heroes[0].maxHp); }
    { const g = await game({ hand: ['Heavy Hit', 'Thieving Strike'], heroes: [{ name: 'Nieht, the Blitz Blade', abil: [['Fighting'], ['Thieving']] }] }, { hand: [BIRD] }, { phase: 3 }); g.on(/Heavy/, 'hero-1-0'); await g.play(0, 'Heavy Hit', { hero: 0 }); r.push(g.ps[0].discardPile.includes('Thieving Strike')); }
    for (const nimm of [false, true]) { const w = { sur: 'Glass Wall', abil: [['Magic Arts']] }, g = await game({ hand: ['Thieving Strike'], heroes: nimm ? [] : [{ name: 'Gobbo, Chief of Goblin', abil: [['Thieving']] }] }, { hand: [BIRD, BIRD], heroes: [nimm ? { name: 'Gobbo, Chief of Goblin', abil: [['Thieving']] } : {}, w] }, { phase: 3 });
      if (nimm) await klau(g, 0, 1, 0); g.on(/Deal/, 'hero-1-1'); await g.play(0, 'Thieving Strike', nimm ? fremd(1) : { hero: 0 }); r.push([zahl(g, /Glass Wall/) > 0, g.ps[nimm ? 1 : 0].heroes[0].maxHp]); }
    return r;
  },
  // Von Tempeste Moana erweckte Artifacts und Spells bleiben „equipped/attached": Loot the Princess, Inheritance Ceremony, Pressure Projectile und Javelin Throw dürfen sie nehmen
  erweckt: async () => {
    const r = [];
    for (const held of ['Tempeste Moana, the Rain Singer', 'Gon, the Frostbringer']) for (const k of ['Loot the Princess', 'Pressure Projectile', 'Inheritance Ceremony', 'Javelin Throw']) { const eigen = /^[IJ]/.test(k);
      const g = await game({ hand: eigen ? [] : [k], heroes: [{ abil: [KF, DE, DM] }] }, { hand: ['Club of Gobbo', 'Siege', ...(eigen ? [k] : [])], gold: 50, heroes: [{ name: held, abil: [MA, KF] }] }, { active: 1, phase: 2 });
      await g.play(1, 'Club of Gobbo', { hero: 0, slot: 0 }); await g.phase(3); g.on(/Siege/, 'hero-1-0'); await g.play(1, 'Siege', { hero: 0, slot: 1 }); if (g.gs.activePlayer === 1) await g.end(); if (eigen) await g.end(); await g.phase(k[0] === 'J' ? 2 : 3); g.prompts.length = 0;
      g.on(/ \| (Deal|Choose another|.*damage)/, eigen ? 'hero-1-1' : 'hero-1-0', { kind: 'target' }); await g.play(eigen ? 1 : 0, k, { hero: 0 }); r.push([k, g.prompts.filter(p => k[0] !== 'P' || !/Deal/.test(p.msg)).slice(k[0] === 'L' ? 1 : 0).map(p => p.ids.filter(i => /^equip-1-0/.test(i)).join()).filter(Boolean), [...g.ps[1].discardPile].sort()]); }
    return r;
  },
  // Loot the Princess ist auch für einen geblendeten Hero spielbar (eigenes Ziel; die Beute ist nur „may"); die Zielfrage von Hammer Throw nennt die wirkliche Folge
  geblendet: async () => {
    const g = await game({ hand: ['Loot the Princess'], heroes: [{ abil: [KF], st: { blinded: { appliedTurn: 5, appliedBy: 1, duration: 3 } } }] }, {}, { phase: 3 }); g.on(/Deal/, 'hero-0-1'); const a = [await g.play(0, 'Loot the Princess', { hero: 0 }), g.hp(0, 1)];
    const h = await game({ hand: ['Hammer Throw'], heroes: [{ abil: [KF] }] }, {}, { phase: 3 }); await h.play(0, 'Hammer Throw', { hero: 0 });
    return [...a, h.prompts[0].msg];
  },
  // Der Angreifer ist kein Ziel seiner eigenen Attack: Transdimensional Stab, Kappa Sword Slash, Midnight Assault
  selbst: async () => {
    const r = [];
    for (const k of ['Transdimensional Stab', 'Kappa Sword Slash', 'Midnight Assault']) { const g = await game({ hand: [k], discard: ['Rebelliokai Camouflaged Kappa', 'Rebelliokai Kind Kitsune'], heroes: [{ hp: 100, abil: [KF] }] }, { hand: Array(4).fill(BIRD), heroes: [{ hp: 100 }] }, { phase: 3 }); await g.play(0, k, { hero: 0 }); r.push([k, g.prompts.find(p => p.kind === 'target').ids.includes('hero-0-0')]); }
    return r;
  },
  // Über Ushabti eingelagerte Creatures kommen ohne den Preis ihres eigenen „as an additional Action"
  ushabti: async () => {
    // der echte Handler-Rumpf aus server.js
    const pfad = require('path').join(__dirname, '..', 'server.js'), req = require('module').createRequire(pfad), src = require('fs').readFileSync(pfad, 'utf8'), a = src.indexOf('async (', src.indexOf("socket.on('summon_ushabti', async (")), H = req('./server.js').skillTestHandlers;
    const ushabtiHolen = async (g, pi, heroIdx) => { const f = new Function('rooms', 'currentUser', 'require', 'sendGameState', 'sendSpectatorGameState', 'roomPlayerCount', 'getCardDB', 'return ' + src.slice(a, src.indexOf('\n  });', a)) + '\n  }')(new Map([[g.room.id, g.room]]), { userId: g.ps[pi].userId }, req, H.sendGameState, H.sendSpectatorGameState, () => 2, () => g.e._getCardDB()); await g.run(f({ roomId: g.room.id, heroIdx })); await g.settle(); };
    const r = [];
    for (const c of ['Slave Trader', 'Sky Archeologist', 'Super Fan', 'Brain Spider', 'Diamond Spider', 'Candlestick Squire']) { const g = await game({ hand: ['Ushabti of the Great Pharaoh', 'Future Tech Mech', 'Future Tech Gun', 'Wealth', 'Wealth', 'Beer'], gold: 60, heroes: [{ abil: [SM], sup: [c] }, { sur: 'Booby Trap', st: { burned: { appliedTurn: 1, appliedBy: 1 } } }, { sur: 'Booby Trap' }] }, {}, { phase: 2 });
      g.on(/Ushabti/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, 'Ushabti of the Great Pharaoh'); await g.end(); await g.end(); const v = g.ps[0].hand.length, n = g.prompts.length; await ushabtiHolen(g, 0, 0); r.push([c, g.sup(0)[0][0] || g.sup(0)[0].filter(Boolean)[0] || '', g.prompts.length - n, v - g.ps[0].hand.length]); }
    return r;
  },
  // Bringt ein Effekt Brain Spider oder Diamond Spider aus Deck oder Hand ins Spiel, verlangen sie keine Surprises
  spinne: async () => {
    const r = [];
    for (const [c, stapel] of [['Brain Spider', 'deck'], ['Brain Spider', 'hand'], ['Diamond Spider', 'deck']]) { const g = await game({ hand: [c], deck: [c], heroes: [{ abil: [SM] }, { sur: 'Booby Trap' }, { sur: 'Booby Trap' }] }, {}, { phase: 2 });
      await g.run(g.e.summonFromPile(0, stapel, c, 0, 0, { source: 'x' })); await g.settle(); r.push([c, stapel, g.sup(0)[0][0], g.prompts.length, g.ps[0].surpriseZones.map(z => z.length)]); }
    return r;
  },
  // Hive's Crown, Creepy Villager und Unsettling Opportunist Vullary legen ihre Creature in die Zone am übernommenen Hero, nicht in die gleiche Spalte der eigenen Seite
  dieselbeZone: async () => {
    const r = [];
    for (const [c, hand] of [['Sparkfly Worker', ["Hive's Crown", 'Sparkfly Queen']], ['Creepy Villager', ['Dark Deepsea God']], ['Unsettling Opportunist Vullary', ['Cute Princess Mary', 'Archer']]]) for (const eigen of ['', BIRD]) {
      const g = await game({ hand: [c, ...hand], heroes: [{}, { sup: [eigen], hp: c[0] === 'U' ? 0 : 400 }] }, { heroes: [{}, { abil: [['Summoning Magic']] }] }, { phase: 2 }); await klau(g, 0, 1, 1); await g.phase(3); await g.play(0, c, { hero: 1, slot: 0, charmedOwner: 1 }); await g.end(); await g.end();
      if (c[0] === 'S') await g.play(0, "Hive's Crown"); else await g.creature(0, 1, 0, { charmedOwner: 1 }); if (c[0] === 'U') await g.creature(0, 1, 0, { charmedOwner: 1 }); r.push([g.sup(0)[1][0], g.sup(1)[1]]); }
    return r;
  },
  // Siege sperrt nur die EIGENEN Stapel des Gesperrten: I Found You!, Skulltop Castle, Xiong, Herbithorn Demon und Spice Mortar holen weiter aus Ablage und Deck des Gegners, die eigene Ablage ist nicht wählbar
  belagert: async () => {
    const r = [], S = (x = {}) => ({ discard: ['Glass Sword'], ...x, heroes: [{ sup: ['Siege', ...(x.sup || [])] }] });
    { const g = await game({ hand: ['I Found You!'], heroes: [{ abil: [KF] }] }, S({ hand: ['Diver Helmet'], discard: [] }), { phase: 3 }); await g.play(0, 'I Found You!', { hero: 0 }); r.push(g.ps[0].hand.includes('Diver Helmet')); }
    { const g = await game({ hand: [], discard: ['Archer'], area: 'Skulltop Castle' }, S(), { phase: 2 }); r.push([await g.area(0, 0, 'Skulltop Castle'), g.ps[0].hand.includes('Glass Sword')]); }
    { const g = await game({ hand: ['Heavy Hit'], discard: ['Archer'], heroes: [{ name: 'Xiong, the Bamboo Guardian', atk: 200, abil: [KF] }] }, S({ sup: [BIRD] }), { phase: 3 }); g.on(/Heavy/, 'equip-1-0-1'); let k; g.on(/Xiong/, (ep) => { k = ep.cards.map(c => c.name).sort(); return { cardName: 'Glass Sword', source: 'discard' }; }, { kind: 'cardGallery' }); await g.play(0, 'Heavy Hit', { hero: 0 }); r.push([k || null, g.ps[0].hand.includes('Glass Sword')]); }
    { const g = await game({ hand: [], discard: ['Archer'], deck: ['Herbithorn Demon'], heroes: [{ sup: ['Hydrogen Demon'] }] }, S(), { phase: 2 }); let k; g.on(/Herbithorn/, (ep) => { k = ep.cards.map(c => c.name); return { cardName: k[0], source: 'discard' }; }, { kind: 'cardGallery' }); g.on(/Hydrogen/, 'yes'); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0), { sourceOwner: 1 })); await g.settle(); r.push([k || null, g.ps[0].hand.includes('Glass Sword')]); }
    { const g = await game({ hand: ['Spice Mortar'] }, S({ rawDeck: ['Poison Vial', BIRD, BIRD] }), { phase: 2 }); g.on(/Spice Mortar/, { cardName: 'Poison Vial', source: 'deck' }); r.push([await g.play(0, 'Spice Mortar'), g.ps[0].hand.includes('Poison Vial')]); }
    { const g = await game({ hand: ['Boomerang'], discard: ['Diver Helmet'] }, S(), { phase: 2 }); r.push([await g.play(0, 'Boomerang'), g.ps[0].hand.length]); }
    return r;
  },
  // Future Tech Copy Device bietet Database und Lamp unter Siege und Hand-Sperre nicht an (kein Gold für nichts); Alchemic Journal darf unter Siege weiter suchen (das Potion Deck ist nicht „their deck", Entscheidung 182)
  sperren: async () => {
    const r = [];
    for (const [siege, zu] of [[1, 0], [0, 1]]) for (const c of ['Future Tech Database', 'Future Tech Lamp']) { const g = await game({ hand: ['Future Tech Copy Device'], gold: 20, discard: [c, c], deck: ['Future Tech Gun', 'Future Tech Fists', BIRD] }, siege ? { heroes: [{ sup: ['Siege'] }] } : {}, { phase: 2 }); if (zu) { g.ps[0].handLocked = true; await g.settle(); } const v = g.ps[0].gold; r.push([await g.play(0, 'Future Tech Copy Device'), v - g.ps[0].gold]); }
    const g = await game({ hand: ['Alchemic Journal'], gold: 20, potions: ['Beer', 'Acid Vial', 'Poison Vial'] }, { heroes: [{ sup: ['Siege'] }] }, { phase: 2 }), v = g.ps[0].gold; g.on(/Alchemic Journal/, 'choose', { kind: 'optionPicker' }); await g.play(0, 'Alchemic Journal'); r.push([zahl(g, /Choose a Potion/), v - g.ps[0].gold, g.ps[0].hand.length]);
    return r;
  },
  // Future Tech Magic Modifier: der Spell liegt bis zum Zugende offen — der Gegner sieht ihn, und Crystal Well wird dadurch eine Stufe billiger
  aufgedeckt: async () => {
    const g = await game({ hand: ['Future Tech Magic Modifier', 'Icebolt', 'Crystal Well'], discard: ['Future Tech Magic Modifier'], gold: 20 }, {}, { phase: 2 }), cd = g.e._getCardDB()['Crystal Well'], stufe = () => g.e.aktuelleStufe(cd, 0, { handIdx: g.ps[0].hand.indexOf('Crystal Well') }), offen = () => (g.state[1].players[0].revealedHandCards || []).map(x => x.name);
    const r = [[stufe(), offen()]]; g.on(/Magic Modifier/, { handIndex: 1, cardName: 'Icebolt' }); await g.play(0, 'Future Tech Magic Modifier'); r.push([stufe(), offen()]); await g.end(); r.push([stufe(), offen()]); return r;
  },
  // Field Standard erneuert auch die „once per turn"-Effekte der Monkees (Invest Counter) und des Inconspicuous Lawn Gnome
  standarte: async () => {
    const r = [];
    for (const c of ['Cheeky Monkee', 'Nimble Monkee', 'Resilient Monkee', 'Criminal Monkee', 'Inconspicuous Lawn Gnome']) { const g = await game({ hand: ['Field Standard'], gold: 60, deck: ['Non-Fungible Monkee', 'Non-Fungible Monkee'], heroes: [{ name: 'Logan, the Investment Monkee', sup: [c] }] }, {}, { phase: 2 }); g.ps[0].heroes[0]._investCounters = 40; await g.settle();
      g.on(/Inconspicuous/, (ep) => ({ optionId: ep.options.find(o => !o.disabled && /1/.test(String(o.id))).id }), { always: true }); r.push([c, await g.creature(0, 0, 0), await g.creature(0, 0, 0), await g.play(0, 'Field Standard') !== false, await g.creature(0, 0, 0), await g.creature(0, 0, 0)]); }
    return r;
  },
  // Distracting Crystal: Future Tech Copy Device ist grau; The Cosmic Depths darf gelegt, ihr Effekt aber nicht benutzt werden
  kristall: async () => {
    const g = await game({ hand: ['Future Tech Copy Device', 'Distracting Crystal'], discard: ['Future Tech Gun'] }, {}, { phase: 2 });
    const h = await game({ hand: ['The Cosmic Depths', 'Distracting Crystal'], heroes: [{ abil: [MA, SM] }] }, {}, { phase: 3 });
    return [g.state[0].unactivatableArtifacts.includes('Future Tech Copy Device'), await g.play(0, 'Future Tech Copy Device'), await h.play(0, 'The Cosmic Depths'), h.gs.areaZones[0], await h.area(0, 0, 'The Cosmic Depths')];
  },
  // Deckbau mit Secret Spices und The Sacred Blade: Gewürz-Plätze zählen mit Nicolas richtig, der Tausch Potion gegen Potion geht, die Academy lässt das Deck zum Duell zu, 5 Kopien ohne vier Blades sind nicht legal
  deckbau: async () => {
    const fs = require('fs'), vm = require('vm'), path = require('path'), W = path.join(__dirname, '..'), P = require(path.join(W, 'public/potion-deck-clauses.js')), db = Object.fromEntries(require(path.join(W, 'data/cards.json')).map(c => [c.name, c]));
    const n = (x, k) => Array(k).fill(x), H = (...l) => l.map(hero => ({ hero })), T = ['Gon, the Frostbringer', 'Lord Mithuru, the Rotten Mastermind', 'Taio, the Sun Fencer'], SP = 'Secret Blue Spice', a = { heroes: H('Nicolas, the Hidden Alchemist'), mainDeck: [...n(SP, 4), ...n('Elixir of Quickness', 2), ...n('Poison Vial', 2)], potionDeck: n('Beer', 13), sideDeck: [] };
    const r = [P.spiceExempt(a, db), P.countedPotions(a, db)];
    const srv = fs.readFileSync(path.join(W, 'server.js'), 'utf8'), i = srv.indexOf('function canCardTypeEnterPool('), S = vm.createContext({ PotionDeckClauses: P, isNonStartingHero: () => false, deckPotionClauses: () => [], deckPotionPermissions: () => [] }); vm.runInContext(srv.slice(i, srv.indexOf('\n}\n', i) + 3), S);
    r.push(S.canCardTypeEnterPool(db, { heroes: H(...T), mainDeck: [SP, SP, 'Elixir of Quickness'], sideDeck: ['Poison Vial'] }, 'Poison Vial', 'main'), S.canCardTypeEnterPool(db, { heroes: H(...T), mainDeck: [SP], sideDeck: ['Poison Vial'] }, 'Poison Vial', 'main'));
    const app = fs.readFileSync(path.join(W, 'public/app-shared.jsx'), 'utf8'), win = { PotionDeckClauses: P, CARDS_BY_NAME: db }, c = vm.createContext({ window: win }); vm.runInContext("const CUBE_SIZE=512;function isCubeDeck(){return false}const requiredHeroCount=()=>3;const ZHIGAO='x';const hasZhigaoHero=()=>false;\n" + app.slice(app.indexOf('const PDC = window.PotionDeckClauses'), app.indexOf('function typeColor(ct)')) + ';window.isDeckLegal=isDeckLegal;', c);
    const fuell = Object.values(db).filter(x => x.cardType === 'Creature' && !x.maxCopies).map(x => x.name), voll = (m) => { for (let j = 0; m.length < 60; j++) m.push(...n(fuell[j], Math.min(4, 60 - m.length))); return { heroes: H(...T), mainDeck: m, potionDeck: [], sideDeck: [] }; };
    for (const k of [4, 3]) r.push(win.isDeckLegal(voll([...n('The Sacred Blade', k), ...n('Quick Attack', 5)])).legal);
    const cu = fs.readFileSync(path.join(W, 'public/academy/cards-ui.js'), 'utf8'), teil = (s, e) => cu.slice(cu.indexOf(s), cu.indexOf(e, cu.indexOf(s))), CDB = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(W, 'public/academy/cards.json'), 'utf8')).map(x => [x.n, x]));
    for (const k of [2, 1]) { const d = voll([...n(SP, k), 'Poison Vial']), main = {}; for (const x of d.mainDeck) main[x] = (main[x] || 0) + 1; const v = vm.createContext({ window: { PotionDeckClauses: P }, CDB, card: x => CDB[x], NICOLAS: 'Nicolas, the Hidden Alchemist', DATA: { rowan: { main: [], potions: [], heroes: [] } }, S: { deck: { heroes: T, main, potions: {} } }, ownedTotal: () => 99, used: () => 0, sum: o => Object.values(o).reduce((s, q) => s + q, 0) });
      vm.runInContext(teil('const typeOf', '\n') + '\n' + teil('const mainMax', '\n') + '\n' + teil('function maxCopies', '// ── Darstellung') + ';this.P=problems;', v); r.push(v.P().length); }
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
