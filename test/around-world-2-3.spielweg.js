'use strict';
// Hilfsprozess zu `around-world-2-3.test.js` (kein eigener Test): die mittleren Fehler aus „Around the World 2" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const TF = { name: 'Tri Fecta, the Puppet Master', sup: ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'] }, TA = { name: 'Tri Ad, the Puppet Mistress', sup: ['Loving Puppet Pavi', 'Clever Puppet Saras', 'Lucky Puppet Laki'] };
const zahl = (g, re) => g.find(re).length;
const schaden = async (g, von, seite, hero, wieviel, x = {}) => { await g.run(g.e.actionDealDamage({ name: 'x', owner: von, heroIdx: 0 }, g.ps[seite].heroes[hero], wieviel, x.typ || 'other')); await g.settle(); };
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());

const SZENEN = {
  // Potion Launcher und Tuscan Mystic spielen auch andere Karten des Potion Decks, mit Kosten; Mystic löscht danach, was nicht auf dem Brett liegt
  launcher: async () => {
    const L = 'Future Tech Potion Launcher', r = [];
    for (const [karte, gold, sperre] of [['Bird', 20], ['Icebolt', 20], ['Treasure Chest', 20], ['Snake Race Boat', 0], ['Bird', 20, true]]) {
      const g = await game({ gold, discard: [L, L], heroes: [{ abil: [SM, DM], sup: [L] }] }, { heroes: [{ sup: sperre ? ['Tuscan Mystic'] : [] }] }, { phase: 2 }); g.ps[0].potionDeck = ['Magnetic Potion', karte, 'Magnetic Potion'];
      g.on(/Launcher/, karte, { kind: 'cardGallery' }); g.on(/Icebolt/, 'hero-1-1', { kind: 'target' }); await g.equip(0, 0, 0);
      r.push([karte, g.ps[0].potionDeck, g.sup(0).flat(2).filter(Boolean).filter(n => n !== L), g.ps[0].discardPile.filter(n => n !== L), g.ps[0].deletedPile, g.ps[0].gold, g.ps[0].hand.length]);
    }
    return r;
  },
  mystic: async () => {
    const r = [];
    for (const karte of ['Bird', 'Icebolt', 'Fireball']) {
      const g = await game({ gold: 20, heroes: [{ abil: [SM, DM], sup: ['Tuscan Mystic'] }] }, {}, { phase: 2 }); if (karte === 'Fireball') g.ps[0].abilityZones[0] = [[], [], []]; g.ps[0].potionDeck = ['Magnetic Potion', karte, 'Acid Vial'];
      g.on(/Tuscan Mystic/, { confirmed: true }, { kind: 'confirm' }); g.on(/Tuscan Mystic/, karte, { kind: 'cardGallery' }); g.on(/Icebolt/, 'hero-1-1', { kind: 'target' }); await g.run(g.e.actionDrawFromPotionDeck(0, 1)); await g.settle();
      r.push([karte, g.ps[0].potionDeck, g.sup(0)[0].flat().filter(Boolean), g.ps[0].discardPile, g.ps[0].deletedPile, g.ps[0].hand.length]);
    }
    return r;
  },
  // 75/89: Luck und Preserve Counter folgen der Kontrolle — übernommene Heroes und Creatures in ihrer Spalte gehören dazu, abgegebene nicht
  zaehler: async () => {
    const r = [];
    { const g = await game({ heroes: [TA, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }, {}] }, { phase: 2 }); await klau(g, 0, 1, 1); await klau(g, 1, 0, 1); await g.creature(0, 0, 2);
      r.push([!!g.ps[1].heroes[1]._luckCounter, !!g.ps[0].heroes[1]._luckCounter]);
      await g.end(); await g.phase(3); g.on(/Fireball/, ['hero-1-1'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push(zahl(g, /Laki/) > 0); }
    { const g = await game({ hand: ['Bird'], heroes: [TF, {}] }, { hand: ['Kidnapping'], heroes: [{ abil: [DE] }] }, { phase: 2 }); await klau(g, 0, 1, 1); await g.phase(3); await g.play(0, 'Bird', { hero: 1, slot: 0, heroOwner: 1, charmedOwner: 1 });
      await g.end(); await g.end(); await g.creature(0, 0, 2); await g.end(); await g.phase(3); g.on(/Kidnapping/, ['equip-1-1-0'], { kind: 'target' }); g.on(/Vinny/, { confirmed: true }, { p: 0 }); await g.play(1, 'Kidnapping', { hero: 0 });
      r.push([zahl(g, /Vinny/) > 0, g.inst(1, 1, 0)?.name || null, g.ps[1].hand.includes('Bird')]); }
    return r;
  },
  // 74: Pavi — die beschworene Creature bekommt 1 HP, nicht die Kopie, die sie nachlegt
  pavi: async () => {
    const g = await game({ hand: ['Cloudy Slime', 'Cloudy Slime'], heroes: [TA, {}] }, {}, { phase: 2 }); g.on(/Pavi/, { cardName: 'Cloudy Slime', handIndex: 0, heroIdx: 1, zoneSlot: 0 }, { kind: 'heroAction' }); g.on(/Cloudy/, { confirmed: true }, { kind: 'confirm' });
    g.on(/Cloudy/, 'Cloudy Slime', { kind: 'cardGallery' }); g.on(/Cloudy/, { heroIdx: 1, slotIdx: 1, owner: 0 }, { kind: 'zonePick' }); await g.creature(0, 0, 0); return [g.hp(0, 1, 0), g.hp(0, 1, 1)];
  },
  // 123/124/125: Puppet-Tokens sind Ziele von Arcane Lamp und Healing Potion, Burn/Poison an ihnen trifft den Pool; ohne Tokens fallen Tri Fecta/Tri Ad auch nach Wiederbelebung; True Form legt den Startsatz mit an (Spielgestalter 24.12.2026)
  puppets: async () => {
    const r = [];
    { const g = await game({ hp: 1, heroes: [TF] }, { hand: ['Arcane Lamp'] }, { active: 1, phase: 2 }); await g.play(1, 'Arcane Lamp'); r.push(g.prompts.find(p => p.kind === 'target')?.ids.filter(i => /^equip-0-0/.test(i)).length); }
    { const g = await game({ hand: ['Healing Potion'], heroes: [{ ...TF, hp: 100 }] }, {}, { phase: 2 }); g.on(/Healing/, ['equip-0-0-1'], { kind: 'target' }); await g.play(0, 'Healing Potion'); r.push(g.hp(0, 0)); }
    for (const s of ['burned', 'poisoned']) { const g = await game({ heroes: [TF] }, {}, { active: 1, phase: 2 }); await g.run(g.e.applyCreatureStatus(g.inst(0, 0, 1), s, { source: { name: 'x', owner: 1 }, appliedBy: 1 })); await g.end(); r.push([s, 400 - g.hp(0, 0)]); }
    for (const T of [TF, TA]) { const g = await game({ hand: ['Golden Ankh'], gold: 50, heroes: [{ ...T }, {}] }, {}, { phase: 2 }); for (const s of [0, 1, 2]) await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, s))); await g.settle();
      const tot = g.hp(0, 0); await g.play(0, 'Golden Ankh'); r.push([tot, g.ps[0].discardPile.includes('Golden Ankh'), g.hp(0, 0)]); }
    { const g = await game({ hand: ['True Form', TF.name], heroes: [{ abil: [MA] }, {}] }, {}, { phase: 3 }); await g.play(0, 'True Form', { hero: 0 }); r.push([g.ps[0].heroes[0].name, g.hp(0, 0)]); }
    return r;
  },
  // 40: Codumbus unter Siege — die Karte bleibt im Deck, die 2 Karten werden gezogen
  codumbus: async () => {
    const r = [];
    for (const siege of [true, false]) { const g = await game({ deck: ['Icebolt', ...Array(9).fill('Bird')], heroes: [{ name: 'Codumbus, the Clueless Voyager' }] }, { heroes: [{ sup: siege ? ['Siege'] : [] }] }, { phase: 2 });
      g.on(/Codumbus/, { optionId: 'action' }, { p: 1, kind: 'optionPicker' }); const h = g.ps[0].hand.length; await g.run(g.e.actionDrawCards(0, 1, { source: 'Test' })); await g.settle(); r.push([g.ps[0].hand.includes('Icebolt'), g.ps[0].mainDeck.includes('Icebolt'), g.ps[0].hand.length - h]); }
    return r;
  },
  // 55: Frog Race Boat verstärkt auch Schaden, der nicht gesenkt werden kann
  frog: async () => {
    const r = [];
    for (const boot of [false, true]) { const g = await game({ hand: ['Surefire Shot'], heroes: [{ sup: boot ? ['Frog Race Boat', 'Bird', 'Bird'] : [], abil: [KF, DM] }] }, { heroes: [{ hp: 1000, maxHp: 1000 }] }, { phase: 3 }); g.on(/Surefire/, ['hero-1-0'], { kind: 'target', always: true }); await g.play(0, 'Surefire Shot', { hero: 0 }); r.push(1000 - g.hp(1, 0)); }
    return r;
  },
  // 44: Declare the Winner — ein Opfer, das Guardian Angel zurückholt, ist geopfert: seine Karten werden gelöscht
  winner: async () => {
    const g = await game({ hand: ['Declare the Winner'], heroes: [{ sup: ['Crocodile Race Boat'] }, { sup: ['Frog Race Boat', 'Guardian Angel'] }, { sup: ['Snake Race Boat'] }] }, {}, { phase: 2 }); for (const i of g.e.cardInstances) if (/Race Boat/.test(i.name)) i.counters.distance = 99;
    await g.play(0, 'Declare the Winner', { hero: 0 }); return [g.ps[0].discardPile.includes('Declare the Winner'), g.ps[0].deletedPile.length, g.ps[0].heroes.filter(h => h.name && h.hp > 0).length];
  },
  // 90: unter Race Boat Captain kosten Boote 4 — auch für Effekte, die nach den Kosten fragen
  captain: async () => {
    const r = [];
    for (const cap of ['Race Boat Captain', 'Bird']) {
      let g = await game({ heroes: [{ name: "Shu'Chaku, the Blood Moon Projection", sup: ['Crocodile Race Boat', cap] }] }, {}, { phase: 2 }); g.on(/Shu/, (pt) => [pt.validTargets.find(t => t.cardName === 'Crocodile Race Boat').id]); await g.heroFx(0, 0); const rabatt = g.ps[0]._nextArtifactCostReduction;
      g = await game({ hand: ['Fireball'], heroes: [{ name: 'Taio, the Sun Fencer', sup: ['Crocodile Race Boat', cap], abil: [KF.slice(0, 2)] }] }, {}, { phase: 3 }); const taio = (g.state[0].heroPlayableCards?.own?.[0] || []).includes('Fireball');
      g = await game({ hand: ['Sky Archeologist', 'Crocodile Race Boat'], heroes: [{ sup: [cap] }, { abil: [['Summoning Magic']] }] }, {}, { phase: 2 }); r.push([rabatt, taio, (g.state[0].heroPlayableCards?.own?.[1] || []).includes('Sky Archeologist')]);
    }
    return r;
  },
  // 84/98: Nimble und Resilient Monkee — höchstens eine je Zug, auf jedem Weg
  monkeeLimit: async () => {
    const r = [];
    { const g = await game({ hand: ['Nimble Monkee', 'Nimble Monkee', 'Golden Bananas'], heroes: [{ abil: [SM] }] }, {}, { phase: 3, def: 'yes' }); await g.play(0, 'Nimble Monkee', { hero: 0, slot: 0 }); await g.play(0, 'Golden Bananas'); r.push(g.sup(0).flat().filter(n => n === 'Nimble Monkee').length); }
    { const g = await game({ hand: ['Resilient Monkee', 'Golden Bananas'], discard: ['Resilient Monkee'], heroes: [{ abil: [SM] }] }, {}, { phase: 2, def: 'yes' }); await g.play(0, 'Golden Bananas'); await g.phase(3); await g.play(0, 'Resilient Monkee', { hero: 0, slot: 1 }); r.push(g.sup(0).flat().filter(n => n === 'Resilient Monkee').length); }
    return r;
  },
  // 38: Invest Counter — die der Heroes, die man kontrolliert
  invest: async () => {
    const r = [];
    for (const m of ['Cheeky Monkee', 'Nimble Monkee', 'Resilient Monkee', 'Criminal Monkee']) for (const wer of [0, 1]) {
      const L = { name: 'Logan, the Investment Monkee' }; const g = await game({ deck: ['Non-Fungible Monkee', 'Bird'], heroes: [{ sup: [m] }, ...(wer ? [L] : [])] }, { heroes: wer ? [{}] : [L] }, { phase: 2 });
      const hero = wer ? g.ps[0].heroes[1] : g.ps[1].heroes[0]; hero._investCounters = 12; await klau(g, wer, wer ? 0 : 1, wer ? 1 : 0); g.e.sync(); await g.creature(0, 0, 0); r.push([m, wer ? 'abgegeben' : 'übernommen', 12 - (hero._investCounters || 0) > 0]);
    }
    return r;
  },
  // 82: Muscle Training mit übernommenem Hero — SEIN Artifact zählt
  muscle: async () => {
    const r = [];
    for (const [eig, fremd] of [[0, 1], [1, 0]]) { const g = await game({ hand: ['Muscle Training'], deck: ['Fighting', 'Fighting'], heroes: [{}, { sup: eig ? ['Diver Helmet'] : [] }] }, { heroes: [{}, { sup: fremd ? ['Diver Helmet'] : [] }] }, { phase: 2 });
      await klau(g, 0, 1, 1); g.e.sync(); await g.play(0, 'Muscle Training', { hero: 1, heroOwner: 1, charmedOwner: 1 }); r.push([g.ps[1].abilityZones[1].flat(), g.ps[0].hand.length]); }
    return r;
  },
  // 49: Elven Forager senkt nur Hand und Deck
  forager: async () => {
    const g = await game({ heroes: [{ sup: ['Elven Forager', 'Elven Archer'] }] }, {}, { phase: 2 }); const cd = g.e._getCardDB()['Elven Archer'];
    return [g.e.effectiveCardLevel(cd, 0, {}), g.e.effectiveCardLevel(cd, 0, { pileSide: 'deck' }), g.e.effectiveCardLevel(cd, 0, { pileSide: 'discard' }), g.e.effectiveCardLevel(cd, 0, { pileSide: 'deleted' }), g.e.effectiveCardLevel(cd, 0, { inst: g.inst(0, 0, 1) })];
  },
  // 19: eine liegende Acid Rain sieht auch die selbst gespielte zweite; die eigene Kopie löst durch ihren eigenen Guss nicht aus
  acid: async () => {
    const r = [];
    for (const liegt of [true, false]) { const g = await game({ hand: ['Acid Rain', 'Bird', 'Bird', 'Bird'], heroes: [{ abil: [DE] }] }, liegt ? { area: 'Acid Rain' } : {}, { phase: 3 }); await g.play(0, 'Acid Rain', { hero: 0 }); r.push([g.ps[0].hand.length, g.ps[0].deletedPile.length, zahl(g, /triggered Acid Rain/)]); }
    return r;
  },
  // 83: Navigation — [B] und [W] sind dieselbe Karte
  navigation: async () => {
    const g = await game({ hand: ['Pawn of Kings [B]', 'Pawn of Kings [W]', 'Tea'], deck: ['Heal', 'Cure', 'Beer'], heroes: [{ abil: [['Navigation', 'Navigation']] }] }, {}, { phase: 2 }); g.on(/Navigation/, 'Beer', { kind: 'cardGallery' }); await g.freeAbility(0, 0, 0); return [g.ps[0].hand.sort(), g.ps[0].discardPile.sort()];
  },
  // 45: Deepsea-Limit „1 je Zug" zählt auch eine negiert gelegte Kopie
  stein: async () => {
    const g = await game({ hand: ['Deepsea Stein', 'Deepsea Bats'], discard: ['Deepsea Stein'], heroes: [{ abil: [['Summoning Magic']], sup: ['Deepsea Zombie', 'Deepsea Zombie'] }] }, {}, { phase: 2, def: 'yes' });
    await g.play(0, 'Deepsea Bats', { hero: 0, slot: 1 }); const a = g.sup(0).flat().filter(n => n === 'Deepsea Stein').length; await g.play(0, 'Deepsea Stein', { hero: 0, slot: 0 }); return [a, g.sup(0).flat().filter(n => n === 'Deepsea Stein').length, g.ps[0].hand.includes('Deepsea Stein')];
  },
  // 34: No Retreat! negiert das Mischen für Champion, the Eye of the Storm
  auge: async () => {
    const r = [];
    for (const ja of [true, false]) { const g = await game({ hand: ['Bird', 'Bird', 'Bird'], heroes: [{ name: 'Champion, the Eye of the Storm' }] }, { hand: ['No Retreat!'], heroes: [{ abil: [DM, DE, MA] }] }, { phase: 2 }); const h = g.ps[0].hand.length, hp = g.hp(0, 1);
      g.on(/would take/, ['Bird', 'Bird'], { p: 0 }); g.on(/No Retreat/, ja ? { confirmed: true } : 'no', { p: 1 }); await schaden(g, 1, 0, 1, 170); r.push([zahl(g, /No Retreat/), h - g.ps[0].hand.length, hp - g.hp(0, 1)]); }
    return r;
  },
  // 113: Taio bietet keine Surprises aus dem Deck an; 54: Friedhelm mischt das Deck nach dem Suchen
  suchen: async () => {
    const FR = 'Friedhelm, the Misled Avenger', TAIO = "Taio, Absorber of the Mountain's Heart", r = [];
    { const g = await game({ hand: ['Quick Attack'], deck: ['Firewall', 'Bird', 'Mountain Tear River'], heroes: [{ name: TAIO, abil: [KF, DM] }] }, {}, { phase: 3 }); g.on(/^Quick Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 });
      r.push(g.prompts.some(p => /Taio/.test(p.title) && JSON.stringify(p).match(/Firewall|Mountain Tear River/))); }
    { const g = await game({ rawDeck: ['Bird', 'Beer', 'Rockfall', 'Tea', 'Cure'], heroes: [{ name: FR, abil: [KF, DM] }] }, {}, { phase: 3 }); let n = 0; const alt = g.e.shuffleDeck.bind(g.e); g.e.shuffleDeck = (...a) => { n++; return alt(...a); };
      g.on(/from your deck to use/, { cardName: 'Rockfall', source: 'deck' }); await g.heroFx(0, 0); r.push(n > 0); }
    return r;
  },
  // 106/107: Smug Coin rettet vor Gegnerschaden des KONTROLLEURS und vor Bleed, nicht vor eigenem Schaden
  coin: async () => {
    const r = [];
    for (const von of [1, 0]) { const g = await game({}, { heroes: [{ sup: ['Smug Coin'] }] }, { phase: 2 }); await klau(g, 0, 1, 0); g.ps[1].heroes[0].hp = 50; await schaden(g, von, 1, 0, 100, { typ: 'attack' }); r.push(g.hp(1, 0)); }
    const g = await game({ hand: ['Quick Attack'], heroes: [{ hp: 30, sup: ['Smug Coin'], abil: [KF], st: { bleeding: { appliedTurn: 4, appliedBy: 1 } } }] }, {}, { phase: 3 }); g.on(/^Quick Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(g.hp(0, 0));
    return r;
  },
  // 85/86: ein unheilbarer Burn bleibt es auch, wenn ein neuer Burn dazukommt
  unheilbar: async () => {
    const g = await game({}, {}, { phase: 2 }), H = g.ps[0].heroes[0]; await g.run(g.e.addHeroStatus(0, 0, 'burned', { appliedBy: 0, permanent: true, unhealable: true })); await g.run(g.e.addHeroStatus(0, 0, 'burned', { appliedBy: 1, source: { name: 'x', owner: 1 } })); return [H.statuses.burned?.appliedBy, !!H.statuses.burned?.unhealable];
  },
  // 112: Krates greift beim Suchen von Stormkissed Waflav ein
  krates: async () => {
    const g = await game({ hand: ['Stormkissed Waflav'], deck: ["Taio, Absorber of the Mountain's Heart", 'Deep-Drowned Waflav', 'Tempeluna, the Convergence Fairy'], heroes: [{ name: 'Waflav, the Metamorphing Monstrosity' }] }, { heroes: [{ name: 'Krates, the Smartass' }] }, { phase: 2 });
    const H = g.ps[0].heroes[0]; H.ascensionReady = true; H.evolutionCounters = 9; H._evolutionCounters = 9; await g.settle(); await g.play(0, 'Stormkissed Waflav', { hero: 0 }); return [g.ps[0].heroes[0].name, zahl(g, /Krates/) > 0];
  },
  // 120: der Stun von Thunderstruck Waflav hat eine Quelle (Elusive Hind darf abwehren)
  thunder: async () => {
    const g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Thunderstruck Waflav', abil: [KF] }] }, { hand: ['Bird', 'Bird'], heroes: [{ hp: 50 }, { sup: ['Elusive Hind'] }] }, { phase: 3 }); g.on(/^Quick Attack/, 'hero-1-0', { kind: 'target' }); g.on(/Thunderstruck/, 'equip-1-1-0', { kind: 'target' });
    await g.play(0, 'Quick Attack', { hero: 0 }); return [zahl(g, /Elusive Hind/) > 0, !!g.inst(1, 1, 0)?.counters.stunned, g.ps[1].hand.length];
  },
  // 32: das eigene Cardinal Beast in der Zone eines übernommenen Heroes lässt sich aktivieren
  baihu: async () => {
    const B = 'Cardinal Beast Baihu', g = await game({ hand: [B] }, { heroes: [{ abil: [SM, SM.slice(0, 2)] }] }, { phase: 2 }); await klau(g, 0, 1, 0); await g.phase(3); await g.play(0, B, { hero: 0, slot: 0, heroOwner: 1, charmedOwner: 1 });
    await g.end(); await g.end(); g.on(/Baihu/, 'hero-1-1', { kind: 'target' }); return [g.inst(1, 0, 0)?.name, await g.creature(0, 0, 0, { charmedOwner: 1 }), zahl(g, /Baihu/) > 0];
  },
  // 56: wer Ghuanjuns Treffer mit 1 HP übersteht, gilt danach nicht als sterbend
  ghuanjun: async () => {
    const g = await game({ hand: ['Heavy Hit'], heroes: [{ name: 'Ghuanjun, the Undead Martial Artist', abil: [KF] }] }, { deck: ['Loyal Terrier', 'Loyal Labradoodle'], heroes: [{ abil: [SM], sup: ['Loyal Shepherd', 'Loyal Terrier'] }] }, { phase: 3 }); const s = g.inst(1, 0, 0);
    g.on(/Heavy/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0 }); return [s.counters.currentHp, !!s.counters._dyingThisBatch, !!g.e.istTodgeweiht?.(s)];
  },
  // 24: Bamboo Staff schlägt nur bei Karten aus der EIGENEN Ablage; 23: Bamboo Shield fragt bei Burn je Hero
  bamboo: async () => {
    const r = [];
    for (const eigen of [true, false]) { const g = await game({ hand: ['Heavy Hit'], discard: eigen ? ['Beer'] : [], heroes: [{ name: 'Xiong, the Bamboo Guardian', abil: [KF], sup: ['Bamboo Staff'] }] }, { discard: eigen ? [] : ['Beer'], heroes: [{ hp: 20 }] }, { phase: 3 });
      g.on(/Heavy/, 'hero-1-0', { kind: 'target' }); g.on(/Staff/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0 }); r.push([g.ps[0].hand.includes('Beer'), g.hp(1, 1) < 400]); }
    const st = { burned: { appliedTurn: 3, appliedBy: 0 } }, g = await game({}, { hand: ['Bamboo Shield'], gold: 30, heroes: [{ st }, { st }, { st }] }, { phase: 4 }); g.on(/Shield/, 'no', { p: 1 }); g.on(/Shield/, 'yes', { p: 1 }); await g.end(); r.push([0, 1, 2].map(h => g.hp(1, h)));
    return r;
  },
  // 26/27: Bomblebee Cluster nicht bei gesperrten Zusatz-Actions und nicht beim bloßen Umsetzen
  cluster: async () => {
    const r = [];
    for (const sperre of [false, true]) { const g = await game({ hand: ['Bomblebee', 'Carpet Bomblebee', 'Dive Bomblebee', 'Bomblebee Cluster'], heroes: [{ abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3 }); if (sperre) g.e.zusatzaktionGesperrt = () => true; await g.play(0, 'Bomblebee', { hero: 0, slot: 0 }); r.push(zahl(g, /Bomblebee Cluster/) > 0); }
    { const g = await game({ hand: ['Carpet Bomblebee', 'Bomblebee Cluster'], heroes: [{ abil: [SM], sup: ['Bomblebee', 'Slippery Skates'] }, { abil: [SM] }] }, {}, { phase: 2 }); g.on(/Skates/, { creatureSlot: 0, destHeroIdx: 1, destSlot: 1, destSlotIdx: 1 }); await g.equip(0, 0, 1);
      r.push([g.sup(0)[1].flat().filter(Boolean), zahl(g, /Bomblebee Cluster/)]); }
    return r;
  },
  // 35/37/30/36: Chaorcs — „als geopfert behandelt" ruft Corpse Cannibal; ein sterbender Warg zählt einmal; Calamitusk ruht unter Beschwörungssperre; der zweite Fireballer reagiert
  chaorc: async () => {
    const r = [], tod = async (g, hi, sl) => { await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.inst(0, hi, sl), 999, 'other', { sourceOwner: 1 })); await g.settle(); };
    { const g = await game({ hand: ['Bird', 'Chaorc Corpse Cannibal'], heroes: [{ abil: [SM], sup: ['Chaorc Rider Warg'] }] }, {}, { active: 1, phase: 3 }); g.on(/must discard|Rider/, 'Bird', { kind: 'forceDiscard' }); await tod(g, 0, 0); r.push(g.sup(0)[0][0]); }
    { const g = await game({ hand: ['Chaorc Rider Warg', 'Bird'], heroes: [{ abil: [SM], sup: ['Chaorc Rider Warg', 'Chaorc Ruin Mourner'] }] }, {}, { active: 1, phase: 3 }); g.on(/must discard|Rider/, 'Bird', { kind: 'forceDiscard' }); await tod(g, 0, 0); r.push(g.ps[0]._creaturesSacrificedThisTurn); }
    { const g = await game({ hand: ['Create Illusion', 'Chaorc Rider Warg'], deck: ['Bird'], heroes: [{ name: 'Calamitusk, the Chaorc War Chief', abil: [MA, ['Summoning Magic']], sup: ['Bird'] }, { sup: ['Bird'] }] }, {}, { phase: 3 }); await g.play(0, 'Create Illusion', { hero: 0 }); r.push([!!g.ps[0].summonLocked, await g.heroFx(0, 0), g.sup(0)[1][0]]); }
    { const F = 'Chaorc Friendly Fireballer', g = await game({ hand: ['Fireball'], deck: ['Fireball'], discard: ['Fireball'], heroes: [{ abil: [SM], sup: [F, F, 'Bird'] }] }, {}, { phase: 2 }); g.on(/Sacrifice/, 'equip-0-0-2', { kind: 'target' }); await g.creature(0, 0, 0); r.push(g.ps[0].hand.filter(n => n === 'Fireball').length); }
    return r;
  },
  // 33: Cats of the Pharaoh beschwören nicht über einen Hero, der keine Actions ausführen darf
  katzen: async () => {
    const r = [];
    for (const sperre of [false, true]) { const g = await game({ discard: ['Cats of the Pharaoh'], heroes: [{ abil: [['Summoning Magic']] }] }, { heroes: [{ sup: ['Skeleton Death Knight'] }] }, { active: 1, phase: 2 }); if (sperre) { g.on(/Death Knight/, 'hero-0-0', { p: 1, kind: 'target' }); await g.creature(1, 0, 0); } await g.end(); r.push(g.sup(0).flat(2).includes('Cats of the Pharaoh')); }
    return r;
  },
  // 119/114: ein von Tempeste Moana erwecktes Equip wechselt mit Bonus und Auslöser den Besitzer
  moana: async () => {
    const M = 'Tempeste Moana, the Rain Singer', AB = [MA, DE, KF], r = [];
    for (const [karte, weg] of [['Phalanx Pike', null], ['Thunder Trumpet', 'discard'], ['Thunder Trumpet', 'hand']]) {
      const g = await game({ hand: ['Capture'], heroes: [{ name: M, abil: AB }] }, { gold: 60, hand: [karte] }, { active: 1, phase: 2 }); await g.play(1, karte, { hero: 0, slot: 0 }); await g.end(); await g.phase(3); g.on(/Capture/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Capture', { hero: 0 });
      const i = g.e.cardInstances.find(c => c.name === karte && c.zone === 'support'), wer = i && g.e.kontrolleurVon(i);
      if (!weg) { r.push([wer, g.ps[1].heroes[0].atk, g.ps[wer].heroes[i.heroIdx].atk - (await game({ heroes: [{ name: M }] }, {}, {})).ps[0].heroes[i.heroIdx].atk]); continue; }
      const n0 = g.prompts.length; await g.run(g.e.actionMoveCard(i, weg, -1, -1, { source: 'x' })); await g.settle(); r.push([wer, weg, g.prompts.slice(n0).filter(p => /Trumpet/.test(p.title)).map(p => p.pi ?? p.p)]);
    }
    return r;
  },
  // 117: ein vom Weather Orchestra angelegtes Instrument löst für den Spieler aus, dessen Hero ausgerüstet war
  orchester: async () => {
    const V = 'Rain Viola', g = await game({ hand: ['The Weather Orchestra'], deck: [V, 'Storm Piano', 'Thunder Trumpet'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); g.on(/combined Cost/, [V, 'Storm Piano', 'Thunder Trumpet']); for (const s of [0, 1, 2]) g.on(/Equip /, 'equip-1-0-' + s); await g.play(0, 'The Weather Orchestra', { hero: 0, slot: 0 });
    const i = g.inst(1, 0, 0), n0 = g.prompts.length; if (!i) return 'nicht angelegt'; await g.run(g.e.actionMoveCard(i, 'discard', -1, -1, { source: 'x' })); await g.settle(); return [i.name, g.prompts.slice(n0).filter(p => /Viola/.test(p.title)).map(p => p.pi ?? p.p)];
  },
  // 20: Charme Lv3 kennt seinen Wirker — Androphobia (eine Wahl zwischen eigenen Zielen …) bzw. Blinded greifen
  charme: async () => {
    const r = [];
    for (const blind of [false, true]) { const g = await game({ heroes: [{ abil: [x3('Charme')], st: blind ? { blinded: { appliedTurn: 4, appliedBy: 1, duration: 9 } } : {} }] }, {}, { phase: 4 }); await g.freeAbility(0, 0, 0); r.push([zahl(g, /Charme/), g.ps[1].heroes.filter(h => h.charmedBy === 0).length]); }
    return r;
  },
  // 53: First Contact prüft die Bedingungen der Creature selbst
  kontakt: async () => {
    const r = [];
    for (const n of ['Great Immortal Hydra', 'Cute Phoenix', 'Albrecht, the Nerd', 'Skeleton Mage']) { const g = await game({ hand: ['First Contact', n, n, n], heroes: [{ abil: [SM, MA] }, { abil: [SM] }] }, {}, { phase: 3 }); g.ps[0]._handLevelOffsetsTransient = { 1: -9, 2: -9, 3: -9 }; await g.play(0, n, { hero: 0 }); r.push([n, g.sup(0).flat(2).includes(n), zahl(g, /First Contact/) > 0]); }
    return r;
  },
  // 52/64(f): Reaction-Attacks und -Spells melden ihre Treffer (Blade of the Frostbringer, Nieht, Vinepire)
  epic: async () => {
    const r = [], G = { hand: ['Gigantisaur Triceras'], heroes: [{ abil: [SM] }] };
    { const g = await game(G, { hand: ['Epic Entrance'], heroes: [{ abil: [KF], sup: ['Blade of the Frostbringer'] }] }, { phase: 3 }); await g.play(0, 'Gigantisaur Triceras', { hero: 0 }); r.push(!!g.inst(0, 0, 0)?.counters.frozen); }
    { const g = await game(G, { hand: ['Epic Entrance'], heroes: [{ name: 'Nieht, the Blitz Blade', abil: [KF] }] }, { phase: 3 }); await g.play(0, 'Gigantisaur Triceras', { hero: 0 }); r.push(zahl(g, /Nieht/) > 0); }
    { const g = await game({ hand: ['Bird'], heroes: [{ abil: [SM] }] }, { hand: ['Demonic Invasion'], heroes: [{ hp: 100, maxHp: 400, sup: ['Vinepire'], abil: [DM] }] }, { phase: 3 }); g.gs._beschworenDiesenZug = { turn: 5, n: 3 }; g.on(/Demonic/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Bird', { hero: 0 }); r.push([400 - g.hp(0, 1), g.hp(1, 0) - 100]); }
    return r;
  },
  // 50: stirbt die platzierte Creature sofort, benutzt sie ihren Effekt nicht mehr
  aeterna: async () => {
    const g = await game({ hand: ['Bird'], heroes: [{ sup: ['Embodiment of Aeterna'] }], discard: ['Skeleton Mage'] }, { hand: ['Epic Entrance'], heroes: [{ abil: [KF] }] }, { phase: 4 }); await g.creature(0, 0, 0); return [g.ps[0].discardPile.includes('Skeleton Mage'), zahl(g, /use its once per turn/)];
  },
  // 51: „cannot be Frozen" gilt auch ohne `onPlay` (wiederbelebt / unter The Creepy Clown of Heaven beschworen), ruht aber mit Negation
  frostfest: async () => {
    const r = [];
    for (const n of ['Embodiment of Biseria', 'Mischief Militia - SnowItAll']) { const g = await game({ heroes: [{ sup: [n] }] }, {}, { phase: 2 }); const i = g.inst(0, 0, 0); if (!i) { r.push(n + '?'); continue; } delete i.counters.freeze_immune; const frost = () => g.e.canApplyCreatureStatus(i, 'frozen', { name: 'x', owner: 1 }); const a = frost(); i.counters.negated = 1; r.push([a, frost()]); }
    return r;
  },
  // 58/59/60: Hammer Horse — auch bei offener Anzahl, wenn es bei genau 1 Karte bleibt; nicht bei mehreren; No Retreat! negiert das Mischen
  horse: async () => {
    const r = [], n = (g, k) => [zahl(g, /^Hammer Horse/), g.ps[k].discardPile.filter(x => x === 'Fireball').length];
    for (const m of [1, 2]) { const g = await game({ hand: ['Fireball', 'Fireball', 'Fireball'], heroes: [{ abil: [['Inventing', 'Inventing']], sup: ['Hammer Horse'] }] }, {}, { phase: 4 }); for (let i = 0; i < m; i++) g.on(/Inventing/, { cardName: 'Fireball', handIndex: 0 }, { kind: 'forceDiscardCancellable' }); if (m < 2) g.on(/Inventing/, { cancelled: true }, { kind: 'forceDiscardCancellable' }); await g.freeAbility(0, 0, 0); r.push([...n(g, 0), g.ps[0].hand.length]); }
    for (const m of [1, 2]) { const g = await game({ hand: ['Laser Volley'], heroes: [{ abil: [DM] }] }, { hand: ['Fireball', 'Fireball', 'Fireball'], heroes: [{ sup: ['Hammer Horse'] }] }, { phase: 3 }); for (let i = 0; i < m; i++) g.on(/Laser Volley/, { cardName: 'Fireball', handIndex: 0 }, { kind: 'forceDiscardCancellable', p: 1 }); g.on(/Laser Volley/, { cancelled: true }, { kind: 'forceDiscardCancellable', p: 1 });
      await g.play(0, 'Laser Volley', { hero: 0 }); r.push([...n(g, 1), [0, 1, 2].filter(h => g.hp(1, h) === 400).length]); }
    for (const ja of [true, false]) { const g = await game({ hand: ['Fireball', 'Fireball'], heroes: [{ sup: ['Skeleton Mage', 'Hammer Horse'] }] }, { hand: ['No Retreat!'], heroes: [{ abil: [DE, MA] }] }, { phase: 4 }); g.on(/No Retreat/, ja ? { confirmed: true } : 'no', { p: 1 }); await g.creature(0, 0, 0); r.push([zahl(g, /No Retreat/), g.ps[0].discardPile.includes('Fireball')]); }
    return r;
  },
  // 63/64: Kunagi — je besiegter Creature 1 Karte, gleich womit; die Wiederholung wählt nur Gegnerziele
  kunagi: async () => {
    const r = [], K = 'Idej Sword - Kunagi', L = { name: 'Idej Lord Shoguwana', hp: 400, maxHp: 400, abil: [KF, DM], sup: [K] }, B = { heroes: [{ hp: 900, maxHp: 900, sup: ['Bird', 'Bird', 'Bird'] }, { hp: 900, maxHp: 900 }, { hp: 900, maxHp: 900 }] };
    for (const [karte, ziel] of [['Shattering Strike', null], ['Fireball', ['equip-1-0-0', 'equip-1-0-1']], ['Midnight Assault', 'equip-1-0-0']]) { const g = await game({ hand: [karte], heroes: [{ ...L, atk: 160 }] }, B, { phase: 3 }); if (ziel) g.on(new RegExp('^' + karte), ziel, { kind: 'target' }); const h = g.ps[0].hand.length - 1; await g.play(0, karte, { hero: 0 }); r.push([g.ps[0].hand.length - h, g.ps[1].discardPile.filter(n => n === 'Bird').length]); }
    const g = await game({ hand: ['Attack'], heroes: [{ ...L, atk: 160 }, {}] }, B, { phase: 3 }); g.on(/^Attack/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push(g.find(/^Attack/).map(p => (p.ids || []).some(i => /-0-/.test(i.replace(/^(hero|equip)/, '').slice(0, 3))))); r.push(!!g.gs._kunagiWdh);
    return r;
  },
  // 65/62: das Idej Sword kostet am passenden Lord 0, auch wenn der betäubt ist; Kogarasu zählt das Fighting des ausgerüsteten (übernommenen) Heroes
  schwert: async () => {
    const r = [], K = 'Idej Sword - Kogarasu', L = 'Idej Lord Daiyo';
    for (const st of [{}, { stunned: { appliedTurn: 4, appliedBy: 1, duration: 3 } }, { negated: { appliedTurn: 4, appliedBy: 1, duration: 3 } }]) { const g = await game({ hand: [K], gold: 30, heroes: [{ name: L, st }] }, {}, { phase: 2 }); const G = g.ps[0].gold; await g.play(0, K, { hero: 0, slot: 0 }); r.push([g.sup(0)[0][0], G - g.ps[0].gold]); }
    for (const [mein, sein, karte] of [[[], KF.slice(0, 2), 'Fireball'], [KF, [], 'Flame Avalanche']]) { const g = await game({ hand: [karte], heroes: [{ abil: [mein] }] }, { heroes: [{ name: L, sup: [K], abil: [sein] }] }, { phase: 2 }); await klau(g, 0, 1, 0); await g.phase(3); r.push((g.state[0].heroPlayableCards?.charmed?.[0] || []).includes(karte)); }
    return r;
  },
  // 67/68: Muras, Kogarasu und Mirjam zählen die laufende Attack bzw. den laufenden Spell mit — keine zweite als Reaktion mittendrin
  laeuft: async () => {
    const r = [], L = (sup) => ({ name: 'Idej Lord Nobunakin', abil: [KF], sup: [sup], atk: 100 });
    for (const [h, schwert] of [[{ name: 'Mirjam, the Fallen Cute Angel', abil: [KF], atk: 100 }], [L(''), 'Idej Sword - Muras'], [L('')]]) { const g = await game({ hand: ['Quick Attack', 'Decapitating Strike', ...(schwert ? [schwert] : [])], heroes: [h, { name: null }, { name: null }] }, { heroes: [{ hp: 140 }, { hp: 300 }] }, { phase: 2 }); if (schwert) await g.play(0, schwert, { hero: 0, slot: 0 }); await g.phase(3); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(zahl(g, /Decapitating/) > 0); }
    return r;
  },
  // 61: Idej Projector — Abbruch lässt Karte und Gold zurück
  projector: async () => {
    const g = await game({ hand: ['Idej Projector', 'Idej Projection'], discard: ['Idej Projection'], gold: 20, heroes: [{ name: 'Idej Lord Daiyo' }] }, {}, { phase: 2 }); const G = g.ps[0].gold; g.on(/Projector/, 'cancel'); const ok = await g.play(0, 'Idej Projector'); return [ok, g.ps[0].hand.includes('Idej Projector'), G - g.ps[0].gold];
  },
  // 66: Lolek — das Idej Sword kostet am passenden Lord 0, auch ohne genug Gold für andere Träger
  lolek: async () => {
    const r = [];
    for (const name of ['Idej Lord Shoguwana', 'Gon, the Frostbringer']) { const g = await game({ discard: ['Idej Sword - Kunagi'], gold: 0, heroes: [{ name }, { name: null }, { name: 'Lolek, the Shard Knight' }] }, {}, { phase: 2 }); const G = g.ps[0].gold; await g.heroFx(0, 2); r.push([g.sup(0).flat(2).includes('Idej Sword - Kunagi'), G - g.ps[0].gold]); }
    return r;
  },
  // 91: Camouflaged Kappa — die wirklich erhaltene Karte wird abgeworfen, eine gleichnamige Handkarte bleibt, wenn Vampire on Fire die geholte löscht
  kappa: async () => {
    const r = [], K = 'Rebelliokai Camouflaged Kappa';
    for (const hand of [['Fire Bomb'], []]) { const g = await game({ hand: hand.slice(), deck: ['Fire Bomb', 'Alchemy'], heroes: [{ abil: [SM], sup: [K] }] }, { hand: ['Vampire on Fire'], heroes: [{ abil: [['Decay Magic']] }] }, { phase: 2 }); g.on(/Kappa/, 'Fire Bomb', { kind: 'cardGallery' }); await g.creature(0, 0, 0); r.push([g.ps[0].hand.filter(n => n === 'Fire Bomb').length, zahl(g, /Vampire/) > 0]); }
    return r;
  },
  // 92/93: Courtly Kirin — kein Angebot, wenn kein Hero sie beschwören darf; ohne Sperre schon
  kirin: async () => {
    const r = [], K = 'Rebelliokai Courtly Kirin';
    for (const st of [{}, { webbed: { appliedTurn: 4, appliedBy: 1, duration: 3 } }, { berserked: { appliedTurn: 4, appliedBy: 1, duration: 3 } }]) { const g = await game({ hand: [K, 'Rebelliokai Timid Tanuki'], heroes: [{ abil: [SM], st }] }, { hand: ['Bird'], deck: ['Alchemy'], heroes: [{ name: 'Cute Nerd Magenta' }] }, { active: 1, phase: 2 }); await g.heroFx(1, 0); r.push([zahl(g, /Kirin/) > 0, g.sup(0).flat(2).includes(K)]); }
    return r;
  },
  // 97: Rebelliokai, die von woanders in die Ablage kommen, löschen sich auch bei Guardian Beast Yang und Soul Shard, Ren
  tanuki: async () => {
    const T = 'Rebelliokai Timid Tanuki', g = await game({ heroes: [{ abil: [SM], sup: ['Guardian Beast Yang'] }] }, { deleted: [T, 'Fireball'] }, { phase: 2 });
    for (const n of [T, 'Fireball']) if (!g.ps[1].deletedPile.includes(n)) g.ps[1].deletedPile.push(n);
    g.on(/./, (ep) => ({ selectedCards: ep.cards.map(c => ({ cardName: c.name, entryId: c.entryId })) }), { kind: 'cardGalleryMulti' }); await g.creature(0, 0, 0);
    return [g.ps[1].discardPile.includes('Fireball'), g.ps[1].discardPile.includes(T), g.ps[1].deletedPile.includes(T)];
  },
  // 115: Tengu Windstorm — ein gespieltes Artifact ist keine Aktion
  windstorm: async () => {
    const r = [];
    for (const vorher of ['Treasure Chest', null]) { const g = await game({ hand: ['Tengu Windstorm', 'Treasure Chest'], discard: ['Rebelliokai Terror Tengu', 'Bird'], heroes: [{}] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 2 }); if (vorher) await g.play(0, vorher); r.push(await g.play(0, 'Tengu Windstorm')); }
    return r;
  },
  // 71: Kitsune Transformation — unter Siege nicht spielbar, sonst schon
  kitsune: async () => {
    const r = [], K = 'Kitsune Transformation';
    for (const s of ['Siege', '']) { const g = await game({ hand: [K, 'Bird', 'Alchemy', 'Terror'], discard: ['Rebelliokai Kind Kitsune', 'Rebelliokai Backup Bakus'], deck: ['Rebelliokai Oblivious Oni', 'Rebelliokai Camouflaged Kappa'], heroes: [{ abil: [MA] }] }, { heroes: [{ sup: [s] }] }, { phase: 3 }); r.push([await g.play(0, K, { hero: 0 }), g.ps[0].hand.length]); }
    return r;
  },
  // 99: Reunion — eine Artifact Creature ist eine Creature
  reunion: async () => {
    const r = [];
    for (const s of ['Debt-O-Tron Model Scrap Plow', '']) { const g = await game({ hand: ['Reunion'], discard: ['Bird'], heroes: [{ abil: [x3('Support Magic')] }, { sup: [s] }] }, {}, { phase: 3 }); r.push(await g.play(0, 'Reunion', { hero: 0 })); }
    return r;
  },
  // 104/105: Skull Necklace und Cute Dog — wer abwirft, entscheidet (auch bei gestohlenen Karten); eigene Kosten im Gegnerzug bleiben eigene
  abwurf: async () => {
    const r = [], N = 'Skull Necklace';
    const raub = async (karte, p0 = {}) => { const g = await game({ hand: ['Wheels'], ...p0 }, { hand: [karte] }, { phase: 2 }); await g.run(g.e.actionStealFromHand(0, { count: 1, source: 'Test' })); g.on(/Wheels/, { optionId: 'draw3' }, { kind: 'optionPicker' }); g.on(/Wheels/, (ep) => ({ cardName: karte, handIndex: g.ps[0].hand.indexOf(karte) }), { kind: 'forceDiscard' }); g.on(/Necklace/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Wheels'); return g; };
    { const g = await raub(N); r.push([g.find(/^Skull Necklace/).map(p => p.p ?? p.pi), 400 - g.hp(1, 0)]); }
    { const g = await raub('Cute Dog', { heroes: [{ abil: [SM] }] }); r.push([g.sup(0).flat(2).includes('Cute Dog'), g.ps[1].discardPile.includes('Cute Dog')]); }
    { const g = await game({ hand: ['Control Monitors', N], heroes: [{ abil: [MA, DE, DM] }] }, { hand: ['Magnetic Glove'], deck: ['Control Monitors'], gold: 30 }, { active: 1, phase: 2 }); g.on(/Control Monitors/, [N], { p: 0, kind: 'handPick' }); g.on(/Necklace/, ['hero-1-0'], { kind: 'target' }); await g.play(1, 'Magnetic Glove'); r.push([zahl(g, /Control Monitors/) > 0, 400 - g.hp(1, 0)]); }
    return r;
  },
  // 28/25/39/127: Orphy unter Distracting Crystal, Bill ohne Stack-Equips, Clausss opfert sich selbst, Vullary nur mit handlungsfähigem Hero
  kleine: async () => {
    const r = [];
    for (const c of ['Distracting Crystal', 'Bird']) { const g = await game({ hand: ['Bird', c], heroes: [{ sup: ['Bonded Companion Orphy'] }] }, {}, { phase: 2 }); await g.run(g.e.actionDrawCards(0, 1, {})); await g.settle(); r.push(zahl(g, /Orphy/) > 0); }
    { const B = 'Bill, the Angry Auctioneer', g = await game({ deck: ['Modnir, Hammer of Coolness', "Explosivo's Sword"], heroes: [{ name: B }, {}] }, {}, { phase: 2 }); await g.run(g.e.runHooks('onBeforeHandDraw', {})); await g.settle(); r.push(g.find(/Bill/).flatMap(p => (p.ep?.cards || p.cards || []).map(c => c.name)).includes('Modnir, Hammer of Coolness')); }
    { const C = 'Clausss, the No-Nonsense Cultist', g = await game({ heroes: [{ sup: [C] }] }, {}, { phase: 2 }); const i = g.inst(0, 0, 0); i.counters.attachedHero = 'Klaus, the Cult Leader'; i.counters.attachedHeroOwner = 0; await g.settle(); await g.creature(0, 0, 0); r.push([g.ps[0].discardPile.includes(C), g.ps[0]._bonusMainActions || 0]); }
    for (const st of [{}, { frozen: { appliedTurn: 5, appliedBy: 1, expiresAtTurn: 9 } }]) { const C = 'Unsettling Opportunist Vullary', g = await game({ hand: ['Mausoleum Worm'], heroes: [{ sup: [C], st }] }, {}, { phase: 2 }); const i = g.inst(0, 0, 0); i.counters.attachedHero = 'Cute Princess Mary'; i.counters.attachedHeroOwner = 0; await g.settle(); await g.creature(0, 0, 0); r.push(g.sup(0).flat(2).includes('Mausoleum Worm')); }
    return r;
  },
  // 72: Koperniko — auch bei Suchen außerhalb des normalen Ausspielens (Reaction-Artifact, Brett-Effekt), nicht bei einer Creature
  koperniko: async () => {
    const r = [], K = { name: 'Koperniko, the Stargazer' }, D = ['Bird', 'Cute Bird', 'Fireball', 'Icebolt', 'Wheels', 'Lunatic Cycle - Full Moon', 'Lunatic Cycle - Half Moon'], n = (g) => g.log(/./).length && g.prompts.filter(p => /reads the stars/.test(JSON.stringify(p))).length;
    { const g = await game({ hand: ['Idol of Crestina'], deck: D, heroes: [K, { abil: [MA] }] }, {}, { active: 1 }); await g.end(); r.push(n(g)); }
    { const g = await game({ hand: ['Bird'], deck: D, heroes: [K, { abil: [MA], sup: ['Lunatic Cycle - New Moon'] }] }, {}, { phase: 2 }); await g.equip(0, 1, 0); r.push(n(g)); }
    { const g = await game({ deck: D, heroes: [K, { sup: ['Rain Viola'] }] }, {}, { phase: 2 }); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 1, 0))); await g.settle(); r.push(n(g)); }
    { const g = await game({ hand: ['Magnetic Glove'], gold: 30, deck: D, heroes: [K] }, {}, { phase: 2 }); await g.play(0, 'Magnetic Glove'); r.push(n(g)); }
    { const g = await game({ deck: D, heroes: [K] }, {}, { phase: 2 }); await g.run(g.e.actionAddCardFromDeckToHand(0, 'Bird', { source: 'Navigation' })); await g.settle(); r.push(n(g)); }
    return r;
  },
  // 73: Life Serum auf ein Puppet-Token hebt HP und Maximum des Heroes
  serum: async () => { const g = await game({ hand: ['Life Serum'], heroes: [{ ...TF, hp: 200, maxHp: 400 }] }, {}, { phase: 2 }); g.on(/Life Serum/, ['equip-0-0-1'], { kind: 'target' }); await g.play(0, 'Life Serum'); return [g.hp(0, 0), g.ps[0].heroes[0].maxHp]; },
  // 29: ein von Guardian Angel gerettetes Helden-Opfer ist trotzdem ein Opfer (Thuly, Temple of Sacrifice)
  opfer: async () => {
    const r = [];
    for (const s of ['Guardian Angel', '']) { const g = await game({ area: 'Temple of Sacrifice', heroes: [{ name: 'Teocuilatl, the Embodiment of Gods' }, { sup: ['Bonded Companion Thuly'] }, { sup: [s] }] }, {}, { phase: 2 }); g.on(/Teocuilatl/, ['hero-0-2'], { kind: 'target', always: true }); await g.heroFx(0, 0); r.push([zahl(g, /Thuly/) > 0, zahl(g, /Temple/), g.hp(0, 2) > 0]); }
    return r;
  },
  // 46/47/48: Dream Dust reagiert auch auf Ziele von The Yeeting und gibt die genommene Hauptaktion zurück; Dream World Switcheroo bleibt bei Flächenzaubern zu
  dream: async () => {
    const G = 'Goff, the Burnbringer', r = [], bau = async (reaktion, n, phase, sch) => {
      const g = await game({ hand: [reaktion, 'Bird'], heroes: [{ abil: [MA] }, { sup: [G] }] }, { hand: [n, 'Bird', 'Haste'], gold: 40, heroes: [{ abil: [sch], sup: ['Bird'] }, {}] }, { active: 1, phase });
      const i = g.inst(0, 1, 0); i.counters.attachedHero = 'Gon, the Frostbringer'; i.counters.attachedHeroOwner = 0; await g.settle(); return g;
    };
    { const g = await bau('Dream Dust', 'The Yeeting', 2, DE); g.on(/Choose Target/, 'equip-0-1-0', { kind: 'target' }); await g.play(1, 'The Yeeting', { hero: 0 }); r.push(zahl(g, /Dream Dust/) > 0, g.sup(0)[1][0].length); }
    { const g = await bau('Dream Dust', 'Aligning Goals', 3, DE); g.on(/Aligning/, 'equip-0-1-0', { kind: 'target', always: true }); await g.play(1, 'Aligning Goals', { hero: 0 }); r.push(g.prompts.filter(p => p.p === 1 && /Dream Dust/.test(p.title || '')).length > 0); }
    for (const n of ['Iceage', 'Icebolt']) { const g = await bau('Dream World Switcheroo', n, 3, DE); g.on(/Icebolt/, 'hero-0-0', { kind: 'target' }); await g.play(1, n, { hero: 0 }); r.push([n, zahl(g, /Switcheroo/) > 0]); }
    return r;
  },
  // 57: Knight of Kings [B] — kein Hero aus dem Deck unter einen Dream Lander, aus der Hand schon
  anlegen: async () => {
    const r = [];
    for (const [hand, deck, sperre] of [[[], true, true], [['Gon, the Frostbringer'], false, true], [[], true, false]]) {
      const g = await game({ hand, deck: deck ? ['Gon, the Frostbringer'] : [], heroes: [{ sup: ['Goff, the Burnbringer'] }] }, { area: 'Board of Kings', heroes: [{ sup: sperre ? ['Knight of Kings [B]', 'Rook of Kings [B]'] : [] }] }, { phase: 2 });
      await g.creature(0, 0, 0); r.push(g.inst(0, 0, 0).counters.attachedHero || null);
    }
    return r;
  },
  // 69/70: Infected Squirrel — auch bei negiertem Tausch gilt die Sperre; Dark Deepsea God nimmt es noch in seinem Zug als Tribut (Preis: dieselbe Sperre)
  squirrel: async () => {
    const r = [], Q = 'Infected Squirrel';
    { const g = await game({ hand: ['Deepsea Pirate', 'Deepsea Mummy'], heroes: [{ sup: ['', 'Deepsea Zombie'] }, {}] }, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }, { phase: 2 }); g.put(0, 0, 0, Q).turnPlayed = g.gs.turn; await g.settle();
      g.on(/Off Duty/, { confirmed: true }, { p: 1 }); await g.play(0, 'Deepsea Pirate', { hero: 0, slot: 0 }); r.push(g.ps[0].hand.includes(Q), !!g.ps[0].summonLocked, await g.play(0, 'Deepsea Mummy', { hero: 0, slot: 1 })); }
    for (const frisch of [true, false]) { const g = await game({ hand: ['Dark Deepsea God'], heroes: [{ abil: [SM], sup: ['', 'Dark Deepsea God'] }, {}] }, {}, { phase: 3 }); const i = g.put(0, 0, 0, Q); if (frisch) i.turnPlayed = g.gs.turn; await g.settle();
      r.push([await g.play(0, 'Dark Deepsea God', { hero: 0, slot: 1 }), !!g.ps[0].summonLocked]); }
    return r;
  },
  // 88: „leaves the board" gilt auch beim Tausch auf die Hand — Piranha löscht, Orkallion räumt die Areas, Shroomasaur zieht
  abgang: async () => {
    const r = [];
    for (const k of ['Pollution Piranha', 'Aquanian Orkallion', 'Shroomasaur']) {
      const g = await game({ hand: ['Shapeshift', 'Bird', 'Haste'], area: 'Deepsea Castle', heroes: [{ abil: [SM], sup: [k] }] }, {}, { phase: 2 }); g.on(/Shapeshift/, { heroIdx: 0, slotIdx: 0, owner: 0 }, { kind: 'zonePick' });
      const D = g.ps[0].mainDeck.length; await g.play(0, 'Shapeshift', { hero: 0 }); r.push([g.sup(0)[0][0], g.ps[0].hand.includes(k), g.ps[0].deletedPile.length, g.gs.areaZones[0].length, D - g.ps[0].mainDeck.length]);
    }
    return r;
  },
  // 108/109: Smugbeth — Curse of Aging zählt am Hero der Ability; die Anzeige prüft Smugbeths Hero, nicht den gleich nummerierten
  smugbeth: async () => {
    const r = [], C = 'Smugbeth, the Rebel of no Rules', bau = async (ab, p0, fluch) => {
      const g = await game({ hand: ['Bird', 'Haste'], discard: ['Bird'], heroes: p0 }, { hand: ['Bird'], heroes: [{ abil: [ab] }] }, { phase: 2 });
      for (const i of g.e.cardInstances) if (i.name === C) { i.counters.attachedHero = 'Lizbeth, the Reaper of the Light'; i.counters.attachedHeroOwner = 0; }
      if (fluch != null) g.put(fluch, 0, 2, 'Forbidden Curse of Aging'); await g.run(g.e.addHeroStatus(1, 1, 'burned', { appliedBy: 0, source: 'x' })); await g.settle(); return g;
    };
    const zeigt = (g) => (g.state[0].freeActivatableAbilities || []).filter(a => a.borrowedFromOwner === 1).map(a => a.canActivate);
    for (const fluch of [1, 0]) { const g = await bau(['Charme', 'Charme'], [{}, {}, { sup: [C] }], fluch); r.push([zeigt(g), await g.freeAbility(0, 0, 0, { borrowedFromOwner: 1 })]); }
    for (const p0 of [[{ sup: ['Bird', 'Bird', 'Bird'] }, {}, { sup: [C] }], [{}, {}, { sup: [C, 'Bird', 'Bird'] }]]) { const g = await bau(['Necromancy'], p0); r.push([zeigt(g), await g.freeAbility(0, 0, 0, { borrowedFromOwner: 1 })]); }
    return r;
  },
  // 110/111: Stellin — Webbed Heroes beschwören nicht; jede Beschwörung ist eine zusätzliche Aktion (Duigno sperrt sie)
  stellin: async () => {
    const r = [];
    for (const fall of ['frei', 'webbed', 'gesperrt']) {
      const g = await game({ hand: ['Bird'], heroes: [{ sup: ['Stellin, the Calm Dictator'], abil: [SM] }] }, {}, { phase: 2 }); const i = g.inst(0, 0, 0); Object.assign(i.counters, { attachedHero: 'Stellan, the Calm Cat', attachedHeroOwner: 0, maxHp: 250, currentHp: 250 });
      if (fall === 'webbed') for (const h of [0, 1, 2]) await g.run(g.e.addHeroStatus(0, h, 'webbed', { appliedBy: 1, source: 'x' })); if (fall === 'gesperrt') g.e.zusatzaktionGesperrt = () => true;
      let gemeldet = 0; const o = g.e.runHooks.bind(g.e); g.e.runHooks = (n, c, ...x) => { if (n === 'onAnyActionResolved' && c.isAdditional) gemeldet++; return o(n, c, ...x); };
      await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1, heroIdx: 0 }, i, 20, 'other', { sourceOwner: 1 })); await g.run(g.e._flushSurpriseDrawChecks()); await g.settle(); r.push([fall, g.sup(0).flat(2).filter(n => n === 'Bird').length, gemeldet]);
    }
    return r;
  },
  // 130: Wolflesia wirkt selbst — die Wisdom des Hero ihrer Zone kostet keine Karte
  wolflesia: async () => {
    const C = 'Wolflesia, the Canine Flower', g = await game({ hand: ['Icebolt', 'Bird', 'Haste'], deck: ['Rafflesia, the Poison Princess'], heroes: [{ abil: [['Wisdom', 'Wisdom'], ['Decay Magic']], sup: [C] }] }, {}, { phase: 2 });
    await g.creature(0, 0, 0); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' });
    return [await g.play(0, 'Icebolt', { hero: 0, viaCreatureInstId: g.inst(0, 0, 0).id }), g.hp(1, 0) < 400, g.ps[0].hand.includes('Bird') && g.ps[0].hand.includes('Haste')];
  },
  // 118: Freie Abilities und Aktions-Abilities eines vom Gegner übernommenen Heroes gehören dem Kontrolleur, nicht dem alten Besitzer
  uebernommen: async () => {
    const r = [];
    for (const [ab, phase] of [['Thieving', 2], ['Adventurousness', 3]]) for (const weg of [true, false]) {
      const g = await game({ heroes: [{ abil: [[ab, ab]] }] }, {}, { phase }); if (weg) await g.run(g.e.actionTakeHeroPermanently(1, 0, 0, { sourceName: 'x', ohneSchutz: true })); await g.settle();
      const f = phase === 2 ? 'freeActivatableAbilities' : 'activatableAbilities'; r.push([(g.state[0][f] || []).length, await g[phase === 2 ? 'freeAbility' : 'ability'](0, 0, 0)]);
    }
    return r;
  },
  // 80/81/101: Heli Troopers friert nur Heroes und Creatures ein; negierter Schaden taut nicht auf; Sculpture Theft legt ein Monster Nest sofort wieder frei
  militia: async () => {
    const r = [];
    { const g = await game({ heroes: [{ sup: ['Mischief Militia - Heli Troopers'] }] }, { heroes: [{ sup: ['Heart of Ice', 'Bird'] }] }, { phase: 2 }); await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0), 500, 'other', { sourceOwner: 1 })); await g.settle();
      const z = g.find(/Heli/)[0].ids; r.push([z.includes('equip-1-0-0'), z.includes('equip-1-0-1')]); }
    for (const guards of [true, false]) { const g = await game({ hand: guards ? ['Sculpture Guards'] : [], heroes: [{ st: { frozen: { appliedTurn: 4, appliedBy: 1, duration: 3 } } }, { abil: [SU] }] }, { heroes: [{ sup: ['Mischief Militia - Thaw Blader'] }] }, { active: 1, phase: 2 }); g.on(/Thaw/, 'hero-0-0', { kind: 'target' }); await g.creature(1, 0, 0); r.push([!!g.ps[0].heroes[0].statuses.frozen, g.hp(0, 0)]); }
    { const g = await game({ hand: ['Skeleton Archer', 'Sculpture Theft'], heroes: [{ abil: [SM], sup: ['Monster Nest'] }, { abil: [SU] }] }, {}, { phase: 2 }); await g.creature(0, 0, 0); await g.run(g.e.applyCreatureStatus(g.inst(0, 0, 0), 'frozen', { duration: 1, sourceOwner: 0, source: 'x' })); await g.settle(); r.push([g.ps[0].hand.includes('Skeleton Archer'), g.inst(0, 0, 0)?.name]); }
    return r;
  },
  // 21/22: Anti-Magnetic Armor — auch gegen Controlled Attack; am übernommenen Hero fragt sie den Kontrolleur
  armor: async () => {
    const A = 'Anti-Magnetic Armor', r = [];
    { const g = await game({ hand: ['Controlled Attack'], heroes: [{ abil: [DE] }] }, { heroes: [{ sup: [A] }] }, { phase: 2 }); g.on(/Controlled/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Controlled Attack', { hero: 0 }); r.push(zahl(g, /Magnetic/) > 0, g.ps[1].heroes[0].controlledBy ?? null); }
    { const g = await game({}, { hand: ['Venom Infusion'], heroes: [{ sup: [A] }, { abil: [DE] }] }, { active: 1, phase: 3 }); await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })); await g.settle(); g.on(/Venom/, 'hero-1-0', { kind: 'target' }); await g.play(1, 'Venom Infusion', { hero: 1 }); r.push(g.prompts.some(p => p.p === 0 && /Magnetic/.test(p.title || '')), !!g.ps[1].heroes[0].statuses.poisoned); }
    return r;
  },
  // 128/31/129: die zweite Aktion überlebt, wenn die gespielte Karte die Ablage verlässt; in Main Phase 2 ist Weapon Unleashing nicht spielbar
  zweite: async () => {
    const r = [], FB = ['Fireball', 'Fireball'], pick = (n) => (ep) => ({ selectedCards: [n], selectedIndices: [ep.cards.findIndex(c => c.name === n)] });
    { const g = await game({ hand: ['Weapon Unleashing', ...FB], heroes: [{ abil: [KF, DM], sup: ['Guardian Beast Gou'] }] }, {}, { phase: 2 }); await g.play(0, 'Weapon Unleashing', { hero: 0 }); g.on(/Gou/, pick('Weapon Unleashing'), { kind: 'cardGalleryMulti' }); await g.creature(0, 0, 0); r.push(g.ps[0].deletedPile.join()); await g.phase(3); r.push(await g.play(0, 'Fireball', { hero: 0 }), await g.play(0, 'Fireball', { hero: 0 })); }
    { const g = await game({ hand: ['Calm Diatribe', ...FB], heroes: [{ abil: [MA] }, { abil: [DM] }] }, { heroes: [{ sup: ['Guardian Beast Gou'] }] }, { phase: 2 }); g.on(/Calm Dia/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Calm Diatribe', { hero: 0 }); await g.end(); g.on(/Gou/, pick('Calm Diatribe'), { kind: 'cardGalleryMulti' }); await g.creature(1, 0, 0); r.push(g.ps[0].deletedPile.join()); await g.end(); await g.phase(3); r.push(await g.play(0, 'Fireball', { hero: 1 }), await g.play(0, 'Fireball', { hero: 1 })); }
    { const g = await game({ hand: ['Weapon Unleashing'], heroes: [{ abil: [KF] }] }, {}, { phase: 4 }); r.push(await g.play(0, 'Weapon Unleashing', { hero: 0 })); }
    return r;
  },
  // 41/42: Coffee — unheilbares Gift ist kein Ziel; ein übernommener Hero darf mit der Zusatzaktion auch beschwören und Abilities nutzen
  coffee: async () => {
    const r = [], po = (x) => ({ poisoned: { appliedTurn: 3, appliedBy: 1, stacks: 1, ...x } });
    for (const x of [{ unhealable: true }, {}]) { const g = await game({ hand: ['Coffee', 'Beer', 'Tea'], gold: 40, heroes: [{ st: po(x) }] }, {}, { phase: 2 }); r.push([(g.state[0].unactivatableArtifacts || []).includes('Coffee')]); for (const n of ['Beer', 'Tea']) { await g.play(0, n); r.at(-1).push(!!g.ps[0].heroes[0].statuses.poisoned, zahl(g, new RegExp(n)) > 0); } }
    for (const was of ['Kreatur', 'Ability']) {
      const g = await game({ hand: ['Coffee', 'Skeleton Archer'], gold: 40 }, { heroes: [{ abil: [SM, ['Adventurousness', 'Adventurousness']], st: po({}) }] }, { phase: 2 }); await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })); await g.settle(); const gold = g.ps[0].gold;
      g.on(/Coffee/, (ep) => (was === 'Kreatur' ? { cardName: 'Skeleton Archer', handIndex: g.ps[0].hand.indexOf('Skeleton Archer'), heroIdx: 0, heroOwner: 1, zoneSlot: 0 } : { abilityActivation: true, heroIdx: 0, zoneIdx: ep.activatableAbilities[0].zoneIdx, zoneKind: 'ability', heroOwner: 1 }), { kind: 'heroAction' });
      await g.play(0, 'Coffee'); r.push(was === 'Kreatur' ? [g.sup(1)[0][0], g.inst(1, 0, 0)?.controller] : g.ps[0].gold > gold - 10);
    }
    return r;
  },
  // 43: Cute Spider aktiviert auch abgeworfene Attack- und Artifact-Surprises
  spider: async () => {
    const r = [];
    for (const n of ['Bluff', 'Shield of Wisdom']) { const g = await game({ hand: [n], heroes: [{ abil: [['Inventing'], KF], sup: ['Cute Spider'] }] }, { heroes: [{ sup: ['Skeleton Archer'] }] }, { phase: 2 }); await g.freeAbility(0, 0, 0); r.push([zahl(g, /Cute Spider/) > 0, g.ps[0].deletedPile.join(), g.ps[0].hand.length]); }
    return r;
  },
  // 100: Rocket Sneeze wird bei jedem Poison-Schritt neu angeboten, auch je Hero
  sneeze: async () => {
    const st = { poisoned: { appliedTurn: 3, appliedBy: 0, stacks: 1 } }, g = await game({ hand: ['Rocket Sneeze'], gold: 20 }, { heroes: [{ st }, { st }] }, { phase: 4 }); g.on(/Rocket/, { cancelled: true }, { always: true }); const r = [];
    for (let i = 0; i < 3; i++) { const v = zahl(g, /Rocket/); await g.end(); r.push(zahl(g, /Rocket/) - v); }
    return r;
  },
  // 121/122: Tool Freezer — ein zweiter gegen den gegnerischen Tool Freezer; auch gegen Equipment, das ein Effekt spielt
  freezer: async () => {
    const T = 'Tool Freezer', LS = 'Legendary Sword of a Barbarian King', r = [];
    { const g = await game({ gold: 120, hand: [T, LS] }, { gold: 200, hand: [T, T] }, { phase: 2 }); g.on(/./, { confirmed: true }, { kind: 'confirm', always: true }); await g.play(0, LS, { hero: 0, slot: 0 }); r.push(g.log(/tool_freezer/).map(l => l.negated).join('/'), g.sup(0)[0][0].length); }
    for (const q of ['Deepsea Treasure', 'Experimentation']) for (const mit of [true, false]) { const g = await game({ gold: 40, hand: mit ? [T] : [] }, { hand: [q], heroes: [{ abil: [SU, MA] }] }, { active: 1, phase: 3 }); g.ps[1].mainDeck.unshift(LS, 'Bird', 'Bird'); await g.play(1, q, { hero: 0 }); r.push([g.sup(1).flat(2).includes(LS), g.ps[1].discardPile.filter(n => n === LS).length, g.ps[1].hand.includes(LS)]); }
    return r;
  },
  // 126: Triumphant Return — auch der übernommene Hero beschwört mit seiner Zusatzaktion
  rueckkehr: async () => {
    const g = await game({ hand: ['Golden Ankh', 'Triumphant Return', 'Skeleton Archer'], gold: 60, heroes: [{ abil: [MA] }] }, { heroes: [{ abil: [SM] }] }, { phase: 2 }); await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })); await g.run(g.e.actionDefeatHero({ name: 'x', owner: 1 }, g.ps[1].heroes[0])); await g.settle();
    g.on(/Ankh/, 'hero-1-0', { kind: 'target' }); g.on(/Triumphant/, () => ({ cardName: 'Skeleton Archer', handIndex: g.ps[0].hand.indexOf('Skeleton Archer'), heroIdx: 0, heroOwner: 1, zoneSlot: 0 }), { kind: 'heroAction' });
    await g.play(0, 'Golden Ankh'); return [g.sup(1)[0][0], g.inst(1, 0, 0)?.controller ?? null];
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
