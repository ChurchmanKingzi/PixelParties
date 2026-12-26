'use strict';
// Hilfsprozess zu `abschluss-n31.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Im Deck gesucht: danach gemischt (Training, Muscle Training, Wise Village Elder, Timeless King Zi, Soul Shard Ren, Barker, Call for Help, Lolek, Birthday Monia; auch wenn Krates die Suche umbaut)
  sucheMischt: async () => {
    const r = [], D = ['Fighting', BIRD, 'Heal', 'Juice', 'Fireball', 'Icebolt', 'Cure', 'Magic Arts', 'Glass Sword'];
    const zaehl = (g) => { let n = 0; const S = g.e.shuffleDeck; g.e.shuffleDeck = function (p, t) { if (p === 0 && (t || 'main') === 'main') n++; return S.apply(this, arguments); }; return () => n; };
    const sp = async (name, p0, x, tun, regeln = [], p1 = {}) => { const g = await game({ deck: D, ...p0 }, p1, x); for (const q of regeln) g.on(...q); const n = zaehl(g); await tun(g); r.push([name, n()]); return g; };
    await sp('Training', { heroes: [{ abil: [['Training', 'Training', 'Training']] }, {}, {}] }, { phase: 2 }, g => g.freeAbility(0, 0, 0), [[/Training/, (ep) => ep.type === 'cardGallery' ? { cardName: 'Magic Arts', source: 'deck' } : ep.type === 'optionPicker' ? { optionId: ep.options.at(-1).id } : undefined, { always: true }]]);
    await sp('Muscle Training', { hand: ['Muscle Training'], heroes: [{ abil: [['Fighting']], sup: ['Glass Sword'] }, {}, {}] }, { phase: 2 }, g => g.play(0, 'Muscle Training', { hero: 0 }));
    await sp('Wise Village Elder', { heroes: [{ abil: [['Summoning Magic']], sup: ['Wise Village Elder'] }, {}, {}] }, { phase: 2 }, g => g.creature(0, 0, 0), [[/Elder/, (ep) => ({ cardName: 'Magic Arts', source: 'deck' }), { kind: 'cardGallery' }]]);
    await sp('Timeless King Zi', { heroes: [{ name: 'Timeless King Zi', abil: [DM] }, {}, {}] }, { phase: 3 }, g => g.heroFx(0, 0), [[/Zi/, ['Heal', 'Fireball', 'Icebolt'], { kind: 'cardGalleryMulti' }]]);
    await sp('Soul Shard Ren', { discard: ['Soul Shard Ren'], heroes: [{ abil: [['Necromancy', 'Necromancy', 'Necromancy'], ['Summoning Magic', 'Summoning Magic', 'Summoning Magic']] }, {}, {}] }, { phase: 2 }, g => g.freeAbility(0, 0, 0), [[/Ren/, { optionId: 'discard' }, { kind: 'optionPicker' }]]);
    await sp('Call for Help', { hand: ['Call for Help'], heroes: [{ abil: [['Support Magic'], DM] }, {}, {}] }, { phase: 3, mut: g => { g.ps[0]._lastCreatureDefeatedTurn = 5; } }, g => g.play(0, 'Call for Help', { hero: 0 }), [[/Call for Help/, (ep) => ({ cardName: 'Heal', source: 'deck' }), { kind: 'cardGallery' }]]);
    await sp('Lolek', { heroes: [{ name: 'Lolek, Mender of the Shattered Trident' }, {}, {}] }, { phase: 2 }, g => g.heroFx(0, 0), [[/Lolek/, (ep) => ({ cardName: 'Glass Sword', source: 'deck' }), { kind: 'cardGallery' }]]);
    await sp('Fiona gegen Krates', { heroes: [{ name: 'Fiona, the Empty Vessel of a Forgotten Sorceress' }, {}, {}] }, { phase: 2 }, g => g.heroFx(0, 0), [[/Fiona/, 'Heal', { kind: 'cardGallery' }]], { heroes: [{ name: 'Krates, the Smartass' }, {}, {}] });
    const g = await sp('Monia', { heroes: [{ name: 'Cool Birthday Girl Monia', sup: [BIRD] }, {}, {}] }, { active: 1, phase: 2 }, async (g) => { g.gs.players[1].hand.push('Acid Vial'); g.e._trackCard('Acid Vial', 1, 'hand', -1, -1); await g.play(1, 'Acid Vial'); }, [[/Acid/, 'equip-0-0-0', { kind: 'target' }]]);
    r.push(g.ps[0].discardPile.includes(BIRD));
    const h = await game({ deck: D, hand: ['Call for Help'], heroes: [{ abil: [['Support Magic'], DM] }, {}, {}] }, {}, { phase: 3, mut: g => { g.ps[0]._lastCreatureDefeatedTurn = 5; } }); let mal = 0; const vor = h.ps[0].mainDeck.join();
    h.on(/Call for Help/, () => mal++ ? null : { cardName: 'Fireball', source: 'deck' }, { kind: 'cardGallery', always: true }); h.on(/Fireball/, null, { kind: 'target', always: true }); await h.play(0, 'Call for Help', { hero: 0 });
    r.push(['Abbruch', mal, h.ps[0].mainDeck.join() === vor, h.ps[0].hand.includes('Call for Help')]); return r;
  },
  // „until the end of the turn" im GEGNERZUG endet mit diesem Zug: You! Help! über Triumphant Return, Greatmaw Shark
  fristImGegnerzug: async () => {
    const r = [], atk = (g) => g.ps[0].heroes[0].atk;
    const g = await game({ hand: ['Triumphant Return', 'You! Help!'], heroes: [{ hp: 0, abil: [['Fighting']] }, { abil: [MA] }, {}] }, {}, { active: 1, phase: 2 });
    g.on(/You! Help!/, 'hero-0-1', { kind: 'target' }); g.on(/./, (ep) => ep.eligibleCards?.includes('You! Help!') ? { cardName: 'You! Help!', heroIdx: 0, zoneSlot: 0, handIndex: g.ps[0].hand.indexOf('You! Help!') } : { cancelled: true }, { kind: 'heroAction' });
    r.push(atk(g)); await g.run(g.e.actionReviveHero(0, 0, 200, { source: 'x' })); await g.settle(); r.push(atk(g)); await g.end(); r.push(atk(g)); await g.end(); r.push(atk(g));
    const h = await game({ heroes: [{ sup: ['Greatmaw Shark', BIRD] }, {}, {}] }, {}, { active: 1, phase: 2 }); h.on(/Shark/, 'equip-0-0-1', { kind: 'target' }); h.on(/Shark/, 'hero-0-0', { kind: 'target' });
    r.push(atk(h)); await h.run(h.e.reactivateCreatureEffect(h.inst(0, 0, 0), 0)); await h.settle(); r.push(atk(h)); await h.end(); r.push(atk(h)); return r;
  },
  // Jack, the Crooked Killer ist nach einem Kill das einzige Ziel: Creature-Effekte des Gegners, die nur Gegner wählen, leuchten nicht mehr
  jackEinzigesZiel: async () => {
    const r = [];
    for (const n of ['Burning Skeleton', 'Cavalry', 'Fruit Bat, Nosferapple', 'Mr. Jiggles', 'Skeleton Death Knight', 'Cardinal Beast Baihu']) for (const jack of [false, true]) {
      const g = await game({ heroes: [{ sup: [n] }, {}, {}] }, { heroes: [{ name: 'Jack, the Crooked Killer' }, null, null] }, { phase: 2, mut: (g) => { if (jack) g.e.addHeroTargetBlocker(1, 0, 'Jack, the Crooked Killer', { untilTurn: 6, appliedBy: 1 }); } });
      await g.settle(); r.push((g.state[0].activatableCreatures || []).some(c => c.canActivate) ? 1 : 0);
    }
    return r;
  },
  // Die Wahl der Aktionsart (Empty Armor, Big Gwen Guard, Shattered-Trident-Spirit …) gehört nicht Gerrymander und verbraucht sein „may" nicht
  gerryAktionsart: async () => {
    const r = [], wer = (g, re) => g.find(re).map(p => p.pi), G = { heroes: [{ sup: ['Gerrymander'] }, {}, {}] };
    for (const phase of [2, 3]) for (const ja of ['yes', 'no']) {
      const g = await game({ hand: ['Empty Armor'], heroes: [{ abil: [['Summoning Magic']] }, {}, {}] }, G, { phase }); g.on(/Empty Armor/, ja, { kind: 'confirm' });
      await g.play(0, 'Empty Armor', { hero: 0, slot: 0 }); r.push([wer(g, /Empty Armor/), g.hp(0, 0), g.sup(0)[0][0], Object.keys(g.gs.gerryUsed || {}).length]);
    }
    return r;
  },
  // Zweite Aktion eines übernommenen Heroes (Karian): Creatures mit eigener Zusatzaktion verlangen ihren Preis dann nicht zwingend, die Wahl der Aktionsart gilt wie beim eigenen
  bonusPlatzUebernommen: async () => {
    const r = [], K = { name: 'Grand Inquisitor Karian', abil: [SM], st: { frozen: { appliedTurn: 4, appliedBy: 1, duration: 9 } } };
    for (const fremdHeld of [false, true]) for (const [n, extra] of [['Empty Armor', {}], ['Potion Juggler', { discard: ['Beer'] }], ['Knight of Kings [W]', {}], ['Mountain Boars', { area: 'Slippery Ice' }], ['Brain Spider', { sur: 'Booby Trap' }], ['Slave Trader', { mehr: 'Blue-Ice Dragon' }], ['Spirit of the Shattered Trident', { eq: 'Shattered Trident, Treasure of the Deepsea' }]]) {
      const ich = { hand: [BIRD, n, extra.mehr || 'Heal'], discard: extra.discard, area: extra.area }, H = { ...K, sup: ['', extra.eq || ''] };
      const g = await game({ ...ich, heroes: [{ abil: [SM], sur: extra.sur }, fremdHeld ? {} : H, {}] }, { heroes: [{}, fremdHeld ? H : {}, {}] }, { phase: 2 });
      if (fremdHeld) await klau(g, 0, 1, 1); await g.phase(3); await g.play(0, BIRD, { hero: 0, slot: 0 });
      g.on(/./, 'no', { kind: 'confirm', always: true }); g.on(/./, { optionId: 'normal' }, { kind: 'optionPicker', always: true });
      const ok = await g.play(0, n, { hero: 1, slot: 0, ...(fremdHeld ? { heroOwner: 1, charmedOwner: 1 } : {}) });
      r.push([n, ok, g.sup(fremdHeld ? 1 : 0)[1][0], g.gs.currentPhase, g.prompts.filter(p => p.title === n).map(p => p.kind).join(), g.ps[0].deletedPile.concat(g.ps[0].discardPile, g.gs.areaZones.flat(), g.ps[0].hand.filter(c => c === extra.mehr)).join(), g.sup(fremdHeld ? 1 : 0)[1][1]]);
    }
    return r;
  },
  // Unter Tempeste Moana zählt das Anlegen als Beschwörung des Anlegenden: danach ist die Harpyformer nicht mehr die erste Creature des Zuges; das dritte Anlegen zählt nicht
  moanaZaehlt: async () => {
    const r = [], M = 'Tempeste Moana, the Rain Singer', H = 'Ballad Harpyformer', S = ['Glass Sword', 'The Sun Sword', 'Truth-Seeing Eye'];
    const st = (g) => [g.ps.map(p => p._creaturesSummonedThisTurn || 0).join('/'), g.gs._beschworenDiesenZug?.turn === g.gs.turn ? g.gs._beschworenDiesenZug.n : 0];
    for (const held of [M, 'Gon, the Frostbringer']) {
      const g = await game({ hand: [...S, H], gold: 90, heroes: [{ name: held }, { abil: [SM] }, {}] }, {}, { phase: 2 });
      for (let i = 0; i < 3; i++) { await g.play(0, S[i], { hero: 2, slot: i }); r.push(st(g)); }
      r.push(await g.play(0, H, { hero: 1, slot: 0 }), g.sup(0)[1][0]);
    }
    const g = await game({ hand: ['Future Tech Control Device'], gold: 90, heroes: [{ name: M }, {}, {}] }, {}, { phase: 2 }); await g.play(0, 'Future Tech Control Device', { hero: 1, slot: 0, targetOwner: 1 }); r.push(g.sup(1)[1][0], st(g)); return r;
  },
  // Pollution: wächst die Hand erst beim Abarbeiten der Folgewirkungen (Skeleton Demon besiegt Succubus, Sas'Za nimmt sie zurück), wird trotzdem sofort bis zum Limit gelöscht
  pollutionNachkette: async () => {
    const n = 'Deepsea Succubus';
    const g = await game({ hand: [n, 'Juice', 'Heal'], deck: ['Capture', 'Icebolt', 'Cure'], heroes: [{ name: "Sas'Za, the Snaka Adventurer", abil: [SM], sup: ['Deepsea Monstrosity'] }, {}, { sup: ['', 'Pollution Token', 'Pollution Token'] }] }, { heroes: [{ sup: ['Skeleton Demon'] }, {}, {}] },
      { phase: 3, mut: (g) => { for (const i of g.e.cardInstances) if (i.name === 'Pollution Token') i.counters.handLimitReduction = 1; } });
    g.on(/Demon/, (pt) => { const z = pt.validTargets.find(t => (t.cardName || t.name) === n && !t.ineligible); return z ? [z.id] : undefined; }, { kind: 'target', always: true });
    await g.play(0, n, { hero: 0, slot: 0 }); return [g.e._sofortHandlimit(0), g.ps[0].hand.length, g.ps[0].hand.includes(n)];
  },
  // Der Puffer nach Freeze/Stun (`immune`) hält nur Freeze, Stun, Negate und Bind ab: Luna Kiai, The Sun Sword, Heat Wave und Perilous Journey verbrennen den Hero, er zählt nicht als schadensimmun (Chuck), Weird Doll darf seine Ability wählen
  pufferHaeltNurCC: async () => {
    const r = [], I = { immune: { appliedTurn: 5, duration: 1 } }, br = (h) => !!h.statuses?.burned;
    let g = await game({ hand: ['Luna Kiai'], heroes: [{}, null, null] }, {}, { phase: 2 }); g.ps[0].heroes[0].statuses.immune = I.immune; const ok = await g.handFx(0, 'Luna Kiai'); r.push(['Kiai', ok, br(g.ps[0].heroes[0])]);
    g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], sup: ['The Sun Sword'] }, {}, {}] }, { heroes: [{ st: I }, {}, {}] }, { phase: 2 }); g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Sun Sword', g.hp(1, 0), br(g.ps[1].heroes[0])]);
    g = await game({ hand: ['Heat Wave'], heroes: [{ abil: [DM] }, null, null] }, { heroes: [{ st: I }, null, null] }, { phase: 3 }); await g.play(0, 'Heat Wave', { hero: 0 }); r.push(['Heat Wave', br(g.ps[1].heroes[0]), g.ps[0].hand.includes('Heat Wave')]);
    g = await game({}, { heroes: [{ st: I }, {}, {}] }, { phase: 2 }); await g.run(g.e.actionAddStatus(g.ps[1].heroes[0], 'burned', { appliedBy: 0 })); r.push(['addStatus', br(g.ps[1].heroes[0])]);
    for (const st of [I, {}]) { g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }, {}, {}] }, { heroes: [{ name: 'Chuck, the Crazy Veteran' }, { st }, null] }, { phase: 2 }); g.on(/Quick/, 'hero-1-0', { kind: 'target' }); const v = g.hp(1, 0); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Chuck', v - g.hp(1, 0)]); }
    g = await game({ hand: ['Weird Doll'], heroes: [{}, {}, {}] }, { heroes: [{ st: I, abil: [['Fighting']] }, {}, {}] }, { phase: 2 }); await klau(g, 0, 1, 0); g.ps[1].heroes[0].statuses.immune ||= I.immune; r.push(['Weird Doll', await g.play(0, 'Weird Doll'), g.ps[1].abilityZones[0][0].length]);
    return r;
  },
  // Hand-Sperre („cannot … add cards to your hand"): Idej Sword - Onima und Noble Mummy Guards lassen die Abilities liegen, Winged Skeleton und Create Secret Room bieten die Rückkehr auf die Hand nicht an
  handSperreRueckgabe: async () => {
    const r = [];
    for (const zu of [false, true]) {
      let g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Idej Lord Todugawin', abil: [KF], sup: ['Idej Sword - Onima'] }, {}, {}] }, { heroes: [{ abil: [['Magic Arts'], ['Smugness']] }, {}, {}] }, { phase: 2 });
      g.ps[1].handLocked = zu; g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Onima', g.ps[1].hand.length, g.ps[1].abilityZones[0].flat().length, zahl(g, /Onima/)]);
      g = await game({ hand: ['Learning'], heroes: [{ abil: [['Magic Arts']] }, {}, {}] }, { heroes: [{ abil: [SM], sur: 'Noble Mummy Guards' }, {}, {}] }, { phase: 2 });
      g.ps[0].handLocked = zu; await g.play(0, 'Learning', { hero: 0, slot: 1 }); r.push(['Guards', g.ps[0].hand.includes('Magic Arts'), g.ps[0].abilityZones[0].flat(), g.sup(1)[0][0]]);
      g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }, {}, {}] }, { heroes: [{ sup: ['Winged Skeleton', 'Skeleton Mage'] }, {}, {}] }, { phase: 2 });
      g.ps[1].handLocked = zu; g.on(/Quick/, 'equip-1-0-1', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Winged', zahl(g, /Return it to your hand/), g.ps[1].hand.includes('Skeleton Mage')]);
    }
    return r;
  },
  // Der Flug einer über Skulltop Castle geholten Brettkarte zielt auf den Gelöscht-Stapel ihres Besitzers, nicht auf die Ablage: Detection, Weird Doll, Fire Bomb, Spider Silk Bridge
  skulltopFlug: async () => {
    const r = [], fl = (g, n) => g.events[0].filter(([e, d]) => e === 'play_pile_transfer' && d.cardName === n).map(([, d]) => `${d.fromOwner ?? d.owner}→${d.toOwner ?? d.owner} ${d.to}`).join();
    const stand = (g, n) => g.ps.map(p => [p.discardPile, p.deletedPile].map(x => x.filter(c => c === n).length).join('/')).join(' ');
    const mark = (g, n, seite, marke) => { const i = g.e.cardInstances.find(c => c.name === n && c.owner === seite && c.zone !== 'hand'); i.originalOwner = 1 - seite; if (marke) i.counters._skulltop = true; };
    for (const m of [false, true]) {
      let g = await game({ hand: ['Detection'], heroes: [{ abil: [MA, DM, SU] }, {}, {}] }, { heroes: [{ sur: 'Booby Trap' }, {}, {}] }, { phase: 3 }); mark(g, 'Booby Trap', 1, m); await g.play(0, 'Detection', { hero: 0 }); r.push(['Detection', fl(g, 'Booby Trap'), stand(g, 'Booby Trap')]);
      g = await game({ hand: ['Weird Doll'], heroes: [{ abil: [['Smugness']] }, {}, {}] }, {}, { phase: 2 }); mark(g, 'Smugness', 0, m); await g.play(0, 'Weird Doll'); r.push(['Weird Doll', fl(g, 'Smugness'), stand(g, 'Smugness')]);
      g = await game({ hand: ['Fire Bomb'], heroes: [{}, {}, {}] }, { heroes: [{ abil: [['Smugness']] }, {}, {}] }, { phase: 2 }); mark(g, 'Smugness', 1, m); await g.play(0, 'Fire Bomb'); r.push(['Fire Bomb', fl(g, 'Smugness'), stand(g, 'Smugness')]);
      g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }, {}, {}] }, { heroes: [{ sur: 'Spider Silk Bridge' }, {}, {}] }, { phase: 2 }); mark(g, 'Spider Silk Bridge', 1, m); g.e.cardInstances.find(c => c.name === 'Spider Silk Bridge').faceDown = false;
      g.on(/Quick/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Bridge', fl(g, 'Spider Silk Bridge'), stand(g, 'Spider Silk Bridge')]);
    }
    return r;
  },
  // Die Zielwahl nennt den wirklichen Schaden mit Angler Angel: 3-Headed Giant beim ersten Schlag 130, danach 80; mit zwei Anglern 180; mit Spirit of the Ultimate Gun nur verdoppelt (160, keine weiteren Zuschläge)
  anglerVorschau: async () => {
    const r = [], zahl = (p) => (/(\d+)(?: \([^)]*\))?[- ]damage/.exec(p?.msg || '') || [])[1];
    for (const mehr of [[], ['Angler Angel'], ['Spirit of the Ultimate Gun']]) {
      const g = await game({ heroes: [{ sup: ['3-Headed Giant', 'Angler Angel', ...mehr] }, {}, {}] }, { heroes: [{ hp: 900, maxHp: 900 }, {}, {}] }, { phase: 2 });
      g.on(/Giant/, 'hero-1-0', { kind: 'target', always: true });
      for (let i = 0; i < 2; i++) { const v = g.hp(1, 0); g.prompts.length = 0; await g.creature(0, 0, 0); r.push([zahl(g.find(/Giant/)[0]), v - g.hp(1, 0)]); }
    }
    return r;
  },
  // Dasselbe für Handkarten und Abilities des Gegners: mit einem nicht wählbaren Jack als einzigem Ziel sind Karten grau, die ein gegnerisches Ziel brauchen; liegt dort eine Creature oder reicht ein eigenes Ziel, bleiben sie spielbar
  jackHandkarten: async () => {
    const r = [], K = ['Quick Attack', 'Fireball', 'Heal', 'Golden Apple', 'Trunk Sand', 'Big Oopsie'];
    for (const [jack, sup] of [[false, ''], [true, ''], [true, BIRD]]) {
      const g = await game({ hand: K, gold: 60, heroes: [{ abil: [KF, DM, SU] }, { hp: 300 }, {}] }, { heroes: [{ name: 'Jack, the Crooked Killer', sup: [sup] }, null, null] }, { phase: 3, mut: (g) => { if (jack) g.e.addHeroTargetBlocker(1, 0, 'Jack, the Crooked Killer', { untilTurn: 6, appliedBy: 1, alle: true }); } });
      await g.settle(); const s = g.state[0]; r.push(K.map(k => (((s.heroPlayableCards?.own || {})[0] || []).includes(k) && !(s.blockedSpells || []).includes(k)) || (k === 'Golden Apple' && !(s.unactivatableArtifacts || []).includes(k)) ? 1 : 0).join(''));
    }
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
