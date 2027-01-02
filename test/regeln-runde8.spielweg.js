'use strict';
// Hilfsprozess zu `regeln-runde8.test.js` (kein eigener Test): Funde aus Testrunde 8 (2.1.2027) im Duell.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const Z = (o = {}) => ({ hp: 400, maxHp: 400, ...o }), CO = 'You are the Chosen One!!!', BK = 'Board of Kings';
const fragen = g => g.prompts.map(p => p.title || ''), kann = pt => pt.validTargets.filter(t => !t.ineligible).map(t => t.id);
const gefragt = (g, t) => fragen(g).some(x => x.startsWith(t));
const karten = l => l.slice().sort().join();

const SZENEN = {
  // Nr. 1: Hammer Throw löscht eine Karte links von der Reaction [Hand, gelöscht]
  pfeilItemLock: async () => {
    const r = {};
    for (const weg of ['Juice', 'Beer']) {
      const g = await game({ gold: 60, hand: ['Juice', 'Quick Attack', 'Flame Arrow', 'Beer', 'Acid Vial'], heroes: [Z({ atk: 80, abil: [FI] }), {}, {}] }, { heroes: [Z({ hp: 900, maxHp: 900 }), {}, {}] }, { phase: 3 }); g.ps[0].itemLocked = true;
      g.on(/Juice/, 'no', { always: true }); g.on(/Item Lock/, () => ({ handIndex: g.ps[0].hand.indexOf(weg), cardName: weg }), { always: true }); g.on(/Flame Arrow/, 'yes', { always: true }); g.on(/Quick/, ['hero-1-0'], { kind: 'target' });
      await g.play(0, 'Quick Attack', { hero: 0 }); r[weg] = [karten(g.ps[0].hand), karten(g.ps[0].discardPile), karten(g.ps[0].deletedPile)];
    }
    return r;
  },
  // Nr. 6, 44: getaucht neben [Hero]: [wählbar, Schaden am Getauchten] für Quick Attack und Flame Avalanche
  tauchen: async () => {
    const r = {}, N = { normal: {}, Stealth: { abil: [x3('Stealth')] }, Jetpack: { sup: ['Future Tech Jetpack'] }, tot: { hp: 0 } };
    for (const karte of ['Dive Down', 'Jump in the River']) for (const n in N) {
      const w = [];
      for (const atk of ['Quick Attack', 'Flame Avalanche']) {
        const g = await game({ hand: [karte], area: BK, discard: Array(3).fill('Future Tech Jetpack'), heroes: [Z({ abil: [FI, MA, SM] }), Z(N[n]), { hp: 0 }] }, { hand: [atk], heroes: [Z({ atk: 50, abil: [DE, FI, MA] }), {}, {}] }, { phase: 3 });
        g.on(new RegExp(karte), 'yes', { always: true }); g.on(/Dive/, ['hero-0-0'], { kind: 'target', p: 0 }); await g.end(); await g.phase(3);
        g.on(null, pt => (kann(pt).includes('hero-0-0') ? ['hero-0-0'] : ['hero-0-1']), { kind: 'target', p: 1, always: true }); await g.play(1, atk, { hero: 0 }); w.push(400 - g.hp(0, 0));
      }
      r[`${karte} ${n}`] = w;
    }
    for (const c of ['Butterfly Cloud', 'Invisibility']) {
      const g = await game({ hand: [c, 'Dive Down'], area: BK, heroes: [Z({ abil: [FI, MA, SM] }), Z({ abil: [MA, DE, DC] }), { hp: 0 }] }, { hand: ['Flame Avalanche'], heroes: [Z({ atk: 50, abil: [DE, FI, MA] }), {}, {}] }, { phase: 3 });
      g.on(/Dive/, 'yes', { kind: 'confirm', always: true }); g.on(/Dive/, ['hero-0-0'], { kind: 'target' }); g.on(null, pt => [kann(pt).includes('equip-0-1-0') ? 'equip-0-1-0' : 'hero-0-1'], { kind: 'target', p: 0 });
      await g.play(0, c, { hero: 1, slot: 0 }); await g.end(); await g.phase(3); await g.play(1, 'Flame Avalanche', { hero: 0 }); r[`Dive Down ${c}`] = [0, 1].map(i => 400 - g.hp(0, i));
    }
    return r;
  },
  // Nr. 7: Butterfly Cloud neben Stealth 1, Angreifer Fighting 3: der Gewölkte ist nicht wählbar
  schwertWolke: async () => {
    const r = [];
    for (const z of [0, 1]) {
      const g = await game({ hand: ['Butterfly Cloud'], heroes: [Z({ abil: [MA] }), Z({ abil: [['Stealth']] }), { hp: 0 }] }, { hand: ['Sword in a Bottle'], gold: 60, heroes: [Z({ atk: 100, abil: [FI] }), {}, {}] }, { phase: 3 });
      g.on(/Butterfly/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Butterfly Cloud', { hero: 0 }); await g.end();
      g.on(null, ['hero-1-0', `hero-0-${z}`], { kind: 'target', p: 1, always: true }); await g.play(1, 'Sword in a Bottle', {}); r.push(400 - g.hp(0, z));   // das Paar mit dem Gewölkten wird abgewiesen
    }
    return r;
  },
  // Nr. 8: nach You are the Chosen One!!! geht nichts mehr, egal woher [ohne, danach]
  chosen: async () => {
    const r = {}, h = (o = {}) => Z({ hp: 500, maxHp: 900, atk: 80, abil: [MA, DE, SU], ...o }), stand = g => JSON.stringify(g.ps.map(p => p.heroes.map(x => x.hp)));
    const F = {
      'King Zi': [{ deck: ['Healing Melody', 'Heal', 'Icebolt'] }, { name: 'Timeless King Zi' }, g => g.heroFx(0, 1)], Dajan: [{ deck: ['Treasure Chest'], gold: 60 }, { name: 'Legendary Explorer Dajan' }, g => g.heroFx(0, 1)],
      'Chaos-Diamond': [{ potions: ['Burning Finger'] }, { name: 'Chaos-Diamond, the Cracked Keeper' }, g => g.heroFx(0, 1)],
      Bifab: [{}, {}, g => g.run(g.e.actionPlayTopOfCoolnessStack(0)), ['Juice', 'Bifab, Bridge to Coolness']], 'String of Fine': [{}, {}, g => g.run(g.e.actionPlayTopOfCoolnessStack(0)), ['Juice', 'String of Fine']],
    };
    for (const n in F) {
      const [p, h1, go, stack] = F[n]; r[n] = [];
      for (const mit of [0, 1]) {
        const g = await game({ gold: 60, ...p, hand: [CO, 'Quick Attack'], heroes: [h({ abil: [MA, FI, SU] }), h(h1), h()] }, { heroes: [h(), h(), h()] }, {
          phase: 2, mut: g => { g.ps[0].heroes.forEach(x => { x._startingHeroOf = 0; }); }, after: g => { if (stack) { g.ps[0].coolnessStack = [...stack]; stack.forEach(x => g.e._trackCard(x, 0, 'coolnessStack')); } },
        });
        g.on(null, ep => (ep.eligibleCards?.includes('Quick Attack') ? { cardName: 'Quick Attack', heroIdx: 0, handIndex: g.ps[0].hand.indexOf('Quick Attack') } : { cancelled: true }), { kind: 'heroAction' });
        g.on(/King Zi/, { selectedCards: ['Healing Melody', 'Heal', 'Icebolt'] }, { kind: 'cardGalleryMulti' });
        if (mit) await g.play(0, CO, { hero: 0 }); await g.phase(stack ? 4 : 3); const vor = stand(g); await go(g); await g.settle();
        r[n].push(stack ? g.ps[0].coolnessStack.length === 1 : n === 'Dajan' ? g.ps[0].discardPile.includes('Treasure Chest') : stand(g) !== vor);
      }
    }
    return r;
  },
  // Nr. 9: Dajan und die Namenssperre [spielt?]
  dajanName: async () => {
    const r = [];
    for (const s of [0, 1]) { const g = await game({ gold: 60, deck: ['Treasure Chest'], heroes: [Z({ name: 'Legendary Explorer Dajan' }), {}, {}] }, {}, { phase: 3 }); if (s) g.ps[0]._creationLockedNames = new Set(['Treasure Chest']); await g.heroFx(0, 0); r.push(g.ps[0].discardPile.includes('Treasure Chest')); }
    return r;
  },
  // Nr. 10: The Hands of Big Gwen gegen Siege
  gwen: async () => { const n = 'The Hands of Big Gwen', g = await game({ gold: 60, hand: [n], discard: ['Fireball'], heroes: [Z({ abil: [FI] }), {}, {}] }, { heroes: [Z({ sup: ['Siege'] }), {}, {}] }, { phase: 2 }); await g.play(0, n, { hero: 0, slot: 0 }); return g.sup(0)[0][0]; },
  // Nr. 11, 52: Knight of Kings [B]: Potion Deck und Side Deck bleiben offen; Pawn Chain nur mit Pawn auf der Hand
  knight: async () => {
    const K = () => [Z(), Z(), Z({ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] })], r = {};
    { const g = await game({ gold: 60, hand: ["Philosopher's Stone", 'Alchemic Journal'], potions: ['Beer', 'Magic Lamp', 'Magnetic Potion'], heroes: [Z(), Z(), Z()] }, { area: BK, heroes: K() }, { phase: 2 }); g.on(/Journal/, '0', { kind: 'optionPicker' }); await g.play(0, 'Alchemic Journal'); r.stone = gefragt(g, "Philosopher's Stone"); }
    { const g = await game({ hand: ['Divine Gift of Edge'], heroes: [Z({ abil: [MA] }), Z(), Z()] }, { area: BK, heroes: K() }, { phase: 2, active: 1 }); g.ps[0].sideDeck = ['Heal', 'Icebolt']; await g.phase(3); r.edge = gefragt(g, 'Divine Gift of Edge'); }
    for (const h of [[], ['Pawn of Kings [W]']]) {
      const g = await game({ hand: ['Pawn Chain', ...h], deck: ['Pawn of Kings [W]'], heroes: [Z({ sup: ['Bird'], abil: [SM] }), Z(), Z()] }, { area: BK, hand: ['Burning Finger'], heroes: [Z({ abil: [DE] }), K()[1], K()[2]] }, { phase: 3, active: 1 });
      g.on(null, ['equip-0-0-0'], { kind: 'target', p: 1 }); await g.play(1, 'Burning Finger', { hero: 0 }); r['pawn' + h.length] = gefragt(g, 'Pawn Chain');
    }
    return r;
  },
  // Nr. 45: „until the beginning of your next turn" hält noch gegen Burn dieses Zugbeginns, danach nicht mehr [nächster, übernächster eigener Zug]
  fristBrand: async () => {
    const r = {}, A = {
      Gou: [{ sup: ['Guardian Beast Gou'] }, { discard: ['Bird', 'Bird', 'Bird'] }, g => g.creature(0, 1, 0)], Monkee: [{ sup: ['Resilient Monkee'] }, {}, g => { g.ps[0].heroes[1]._investCounters = 10; return g.creature(0, 1, 0); }],
      Choir: [{ sup: ['Harpyformer Choir'] }, { hand: ['Summoning Magic'] }, g => g.creature(0, 1, 0)], Aquatic: [{ sur: 'Aquatic Shield' }, {}, g => g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1, heroIdx: 0 }, g.e.cardInstances.find(i => i.name === 'Aquatic Shield')))],
      Guardian: [{}, {}, async g => { g.ps[0]._guardianShield = { armedTurn: g.gs.turn }; }], nichts: [{}, {}, async () => {}],
    };
    for (const n in A) {
      const [h1, p, go] = A[n], g = await game({ gold: 60, ...p, heroes: [Z({ hp: 800, maxHp: 900, sup: ['Criminal Monkee'] }), Z({ hp: 800, maxHp: 900, ...h1 }), Z()] }, { heroes: [Z(), Z(), Z()] }, { phase: 2 });
      const c = g.inst(0, 0, 0).counters; c.burned = 1; c.currentHp = 900; c.maxHp = 900; for (const i of g.e.cardInstances) i.turnPlayed = -5;
      g.on(null, pt => [kann(pt).includes('equip-0-0-0') ? 'equip-0-0-0' : kann(pt)[0]], { kind: 'target', p: 0, always: true }); await go(g);
      const s = []; for (let k = 0; k < 4; k++) { const v = g.hp(0, 0, 0); await g.end(); if (k % 2) s.push(v - g.hp(0, 0, 0)); } r[n] = s;
    }
    return r;
  },
  // Nr. 46: Box Spider nach Chosen One und unter Namenssperre [Zone]
  box: async () => {
    const r = [];
    for (const s of [0, 1, 2]) {
      const g = await game({ hand: [CO], deck: Array(6).fill('Booby Trap'), heroes: [Z({ abil: [DE, MA, DC] }), Z({ sup: ['Box Spider'] }), {}] }, {}, { phase: 3 });
      if (s === 1) g.ps[0]._handPlayLock = { turn: g.gs.turn, allow: 'all' }; if (s === 2) g.ps[0]._creationLockedNames = new Set(['Booby Trap']); await g.end(); r.push((g.ps[0].surpriseZones[1] || []).length);
    }
    return r;
  },
  // Nr. 46: Create Secret Room bietet eine gesperrte Karte nicht an [angeboten]
  geheimraum: async () => {
    const g = await game({ hand: ['Create Secret Room'], rawDeck: ['Bird', 'Bird', 'Booby Trap', 'Heal', 'Heal', 'Heal'], heroes: [Z({ abil: [MA, DC, ['Trapping']] }), {}, {}] }, {}, { phase: 3 });
    g.ps[0]._creationLockedNames = new Set(['Booby Trap']); let an = null; g.on(/Create Secret/, ep => { an = ep.cards.map(c => c.name); return { cardName: 'Heal', source: 'deck' }; }, { kind: 'cardGallery' }); await g.play(0, 'Create Secret Room', { hero: 0 });
    return [an && karten(an), g.ps[0].surpriseZones[0].join()];
  },
  // Nr. 47: Invisibility neben Jack nach einem Hero-Kill (von nichts wählbar) fällt ab
  unsichtbar: async () => {
    const r = [];
    for (const jack of [1, 0]) {
      const g = await game({ hand: ['Invisibility', 'Quick Attack'], heroes: [Z({ ...(jack ? { name: 'Jack, the Crooked Killer' } : {}), atk: 300, abil: [FI] }), Z({ abil: [MA] }), { hp: 0 }] }, { heroes: [Z(), { hp: 10 }, Z()] }, { phase: 3 });
      g.on(null, pt => [['equip-0-1-0', 'hero-1-1', 'hero-0-1'].find(x => kann(pt).includes(x))], { kind: 'target', p: 0, always: true }); await g.play(0, 'Invisibility', { hero: 1, slot: 0 }); g.gs.currentPhase = 3; await g.play(0, 'Quick Attack', { hero: 0 }); await g.end(); r.push(g.sup(0)[1][0] || '');
    }
    return r;
  },
  // Nr. 48: das Artifact vom Coolness Stack (Swagdri) zählt als von der Hand gespielt
  swagdri: async () => { const g = await game({ gold: 60, heroes: [Z({ sup: ['Swagdri, Forger of Coolness'] }), {}, {}] }, {}, { phase: 2, mut: g => { g.ps[0].coolnessStack = ['Beer']; } }); await g.creature(0, 0, 0); return [g.ps[0].coolnessStack.length, g.ps[0]._ausHandZug?.n || 0]; },
  // Nr. 49, 50: Hammer Throw: jedes gespielte Artifact kostet eine Handkarte [gelöschte Karten]
  itemLock: async () => {
    const r = {}, los = async (n, me, opp, opt, go) => { const g = await game({ gold: 60, ...me }, opp, opt); g.ps[0].itemLocked = true; g.ps[0].hand.length = me.hand.length; await go(g); await g.settle(); r[n] = [g.ps[0].deletedPile.length, g.sup(0).flat().filter(Boolean).join()]; };
    const H = () => [Z({ abil: [SU, MA] }), Z(), Z()], BP = "Treasure Hunter's Backpack", MO = 'Modnir, Hammer of Coolness';
    await los('Deepsea', { hand: ['Deepsea Treasure', 'Beer'], rawDeck: ['Exorcism', 'Glass Sword', 'Wheels', 'Bird', 'Heal', 'Heal', 'Heal'], heroes: H() }, {}, { phase: 3 }, g => { g.on(/Deepsea/, 'Glass Sword', { kind: 'cardGallery' }); g.on(/Item Lock/, () => ({ handIndex: g.ps[0].hand.indexOf('Beer'), cardName: 'Beer' })); return g.play(0, 'Deepsea Treasure', { hero: 0 }); });
    for (const hand of [[BP, 'Juice', 'Beer'], [BP, 'Juice']]) await los('Backpack' + hand.length, { hand, rawDeck: ['Heal', 'Glass Sword', 'Heal'], heroes: H() }, {}, { phase: 2 }, g => { g.on(/Backpack/, 'Glass Sword', { kind: 'cardGallery' }); return g.play(0, BP); });
    for (const hand of [['Juice'], []]) await los('Modnir' + hand.length, { hand, heroes: H() }, {}, { phase: 2, after: g => { g.ps[0].coolnessStack = ['Juice', MO]; g.ps[0].coolnessStack.forEach(x => g.e._trackCard(x, 0, 'coolnessStack')); } }, g => g.run(g.e.actionPlayTopOfCoolnessStack(0)));
    await los('Boots', { hand: ['Burning Finger', 'Boots of Hermes', 'Juice'], heroes: [Z({ abil: [DE] }), {}, {}] }, { heroes: [Z({ sur: 'Booby Trap', abil: [FI, DE, MA] }), {}, {}] }, { phase: 3 }, g => { g.on(null, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Booby/, 'yes'); g.on(/Boots/, 'yes'); return g.play(0, 'Burning Finger', { hero: 0 }); });
    return r;
  },
  // Nr. 51: Anti Intruder System unter Hand-Spielsperre gezogen: zurück ins Deck
  intruder: async () => {
    const A = 'Anti Intruder System', g = await game({ gold: 60, hand: ['Boomerang', 'Bird'], rawDeck: ['Heal', A, 'Heal', 'Heal', 'Heal', 'Heal'], heroes: [Z(), {}, {}] }, { heroes: [Z({ sup: ['Bird'] }), {}, {}] }, { phase: 2 });
    g.ps[0]._handPlayLock = { turn: g.gs.turn, allow: 'of-kings' }; await g.run(g.e.actionDrawCards(0, 3)); await g.settle(); return [g.ps[0].hand.includes(A), g.ps[0].mainDeck.includes(A)];
  },
  // Nr. 53: Jennys Zieh-Sperre („from your deck") und das Deck des Gegners [Karten dazu]; Sacred Jewel sperrt weiter
  jenny: async () => {
    const r = {};
    for (const s of ['deck', true]) for (const n of ['Cell Escape', 'Finders Keepers']) {
      const g = await game({ hand: [n], heroes: [Z({ abil: [MA, x3('Charme'), DC] }), {}, {}] }, { deck: ['Bird', 'Heal', 'Fireball', 'Bird', 'Heal'], heroes: [Z(), {}, {}] }, { phase: 3 });
      g.ps[0].drawLocked = s; const vor = g.ps[1].mainDeck.length; await g.play(0, n, { hero: 0 }); r[`${n} ${s}`] = g.ps[1].mainDeck.length < vor;
    }
    return r;
  },
  // Nr. 54: Off with His Head! negiert: keine weitere Action mehr
  kopfNegiert: async () => {
    const O = 'Off with His Head!', g = await game({ hand: [O, 'Quick Attack'], heroes: [Z({ abil: [FI] }), { hp: 0 }, { hp: 0 }] }, { heroes: [Z({ sur: 'Flooding', abil: [FI, DE, MA] }), Z({ abil: [SU, MA] }), Z()] }, { phase: 3 });
    g.on(null, ['hero-1-0'], { kind: 'target', p: 0, always: true }); g.on(/Flooding/, 'yes'); await g.play(0, O, { hero: 0 }); await g.settle(); return [g.gs.activePlayer, g.hp(1, 0), g.e.areActionsBlocked(0)];
  },
  // Regelfrage 5: Flame Avalanche und Last Resort sperren Schaden auch negiert [negiert?, gesperrt]
  schadenNegiert: async () => {
    const r = {};
    for (const k of ['Flame Avalanche', 'Last Resort']) for (const neg of ['MOE Shield', "The Master's Plan"]) {
      const g = await game({ hand: [k], heroes: [Z({ abil: [DE, MA, DC] }), Z(), Z()] }, { hand: [neg], heroes: [Z({ abil: [SU, MA, DC] }), Z(), Z()] }, { phase: 3 });
      g.on(new RegExp(neg), 'yes', { kind: 'confirm' }); g.on(null, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.play(0, k, { hero: 0 }); await g.settle(); r[`${k} ${neg}`] = [g.hp(1, 0) === 400 && g.hp(0, 0) === 400, !!g.ps[0].damageLocked];
    }
    return r;
  },
  // Regelfrage 6: Teleportal unter Kazena, Jenny; nicht unter Cats of the Pharaoh, nicht unter Siege [offen gelegt, im nächsten eigenen Zug auf der Hand]
  teleportal: async () => {
    const r = {}, setz = { frei: () => {}, Kazena: g => { g.ps[0].handLocked = true; }, Jenny: g => { g.ps[0].searchLocked = 'deck'; g.ps[0].drawLocked = 'deck'; }, Cats: g => { g.ps[0].searchLocked = true; } };
    for (const s of ['frei', 'Kazena', 'Jenny', 'Cats', 'Siege']) {
      const g = await game({ hand: ['Teleportal'], deck: ['Fireball'], heroes: [Z({ abil: [MA] }), {}, {}] }, { heroes: [Z({ sup: [s === 'Siege' ? 'Siege' : ''] }), {}, {}] }, { phase: 3 }); setz[s]?.(g);
      g.on(/Teleportal/, 'Fireball', { kind: 'cardGallery' }); await g.play(0, 'Teleportal', { hero: 0 }); const offen = (g.ps[0].permanents || []).some(p => p.name === 'Fireball'); await g.end(); await g.end(); r[s] = [offen, offen && g.ps[0].hand.includes('Fireball')];
    }
    return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
