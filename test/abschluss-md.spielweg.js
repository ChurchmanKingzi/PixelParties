'use strict';
// Hilfsprozess zu `abschluss-md.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Maho schenkt White Dragoneer und Blue-Ice Dragon die Action: kein Opfer nötig, Blue-Ice Dragon gilt nicht als „by its own effect" beschworen; mit dem eigenen Opfer bleibt Mahos Gratis-Beschwörung übrig
  mahoSchenkt: async () => {
    const r = [], M = 'Maho, the Cute Magical Girl', W = 'White Dragoneer', B = 'Blue-Ice Dragon';
    for (const [karte, sup, a] of [[W, [], 'yes'], [W, ['Icy Dragonegg'], 'no'], [W, ['Icy Dragonegg'], 'yes'], [B, [BIRD, BIRD], 'no']]) { const g = await game({ hand: [karte, 'Salt Ray'], heroes: [{ name: M, abil: [SM], sup }] }, {}, { phase: 2 });
      g.on(/Choose how to|How do you want/, a, { kind: 'confirm' }); await g.play(0, karte, { hero: 0, slot: 2 }); const brett = g.sup(0)[0].slice(), aktiv = g.state[0].activatableCreatures.some(c => c.cardName === B && c.canActivate);
      r.push([brett, aktiv, await g.play(0, 'Salt Ray', { hero: 0, slot: 1 })]); }
    return r;
  },
  // Sabrina opfert wie jeder Opfer-Effekt: Chosen Sacrifice springt ein, Thicket schützt nicht vor dem Opfern, ein gerettetes Opfer bringt keine Surprise
  sabrinaOpfer: async () => {
    const r = [], S = 'Sabrina, the Psychic Witch', akt = (g) => g.state[0].activeHeroEffects.some(e => e.heroIdx === 0 && e.canActivate !== false);
    const a = await game({ hand: ['Chosen Sacrifice'], deck: ['Bluff'], heroes: [{ name: S, sup: [BIRD] }] }); a.on(/Sabrina/, (ep) => { r.push(ep.validTargets.map(t => t.cardName)); return null; }, { kind: 'target' }); await a.heroFx(0, 0);
    const b = await game({ hand: ['Thicket'], deck: ['Bluff'], heroes: [{ name: S, sup: [BIRD] }] }); b.on(/Thicket/, 'equip-0-0-0'); await b.play(0, 'Thicket'); r.push(akt(b)); await b.heroFx(0, 0); r.push([b.sup(0)[0][0], akt(b)]);
    const c = await game({ hand: ['Barrier of Undying'], deck: ['Bluff'], heroes: [{ name: S, abil: [['Magic Arts']], sup: [BIRD] }] }); await c.heroFx(0, 0); r.push([c.sup(0)[0][0], c.ps[0].discardPile.includes('Bluff'), akt(c)]);
    return r;
  },
  // Boris sperrt Charme erst ab Stufe 2; Stufe 1 benutzt nur eine Ability — eine Infiltration lässt sich so aber auch nicht leihen, und Charme darf angelegt werden
  borisCharme: async () => {
    const r = [], B = 'Boris, the Guardian of Blackport';
    for (const [n, gegner] of [[1, 'Leadership'], [2, 'Leadership'], [3, 'Leadership'], [1, 'Infiltration']]) { const g = await game({ hand: [BIRD, BIRD], heroes: [{ abil: [Array(n).fill('Charme')] }] }, { hand: [BIRD], heroes: [{ name: B, abil: [[gegner]] }] });
      const s = g.state[0]; r.push([s.borisBlocked.abilities, s.freeActivatableAbilities.some(a => a.abilityName === 'Charme' && a.canActivate), (await g.freeAbility(0, 0, 0)) !== false]); }
    const g = await game({ hand: ['Charme'] }, { heroes: [{ name: B }] }); r.push(g.state[0].borisBlocked.cards);
    return r;
  },
  // Toras trifft auch mit Shattering Strike nur ein Ziel
  torasStrike: async () => {
    const r = [];
    for (const name of ['Toras, Master of all Weapons', 'Gon, the Frostbringer']) { const g = await game({ hand: ['Shattering Strike'], heroes: [{ name, atk: 200, abil: [KF] }] }, { heroes: [{ sup: [BIRD, 'Cute Bird', 'Cute Dog'] }] }, { phase: 3 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); g.e.sync(); await g.play(0, 'Shattering Strike', { hero: 0 }); r.push(g.sup(1)[0].filter(Boolean).length); }
    return r;
  },
  // Bad Birthday Girl Cecilia: eine verdeckte Surprise bleibt im Knopf unbenannt; gegen Boris entfällt nur das Kaufen, Gold stehlen geht
  cecilia: async () => {
    const r = [], C = 'Bad Birthday Girl Cecilia';
    const g = await game({ hand: [], heroes: [{ name: C }] }, { heroes: [{ sur: 'Booby Trap' }] }); g.on(/Cecilia/, '5', { p: 1 }); g.on(/Cecilia/, (ep) => { r.push(ep.options.map(o => o.label)); return 'steal'; }, { p: 0, kind: 'optionPicker' }); await g.heroFx(0, 0);
    const b = await game({ hand: [], heroes: [{ name: C }] }, { gold: 20, heroes: [{ name: 'Boris, the Guardian of Blackport', sup: [BIRD] }] }); const v = b.ps[0].gold; b.on(/Cecilia/, '5', { p: 1 }); r.push(await b.heroFx(0, 0), b.sup(1)[0][0], b.ps[0].gold - v, b.gs.activePlayer);
    return r;
  },
  // Pinta („you can never draw cards from your Potion Deck"): Alchemy ist grau, Alchemic Journal kann nur noch suchen
  pintaZiehen: async () => {
    const PD = [BIRD, 'Cute Bird', 'Skeleton Archer', 'Cute Dog'], P = 'Pinta, the Singing Ship', spiel = async (a) => { const g = await game({ potions: PD, ...a }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); g.e.sync(); return g; };
    const g = await spiel({ hand: [], heroes: [{ name: P }, { abil: [['Alchemy']] }] }), v = g.ps[0].gold; const a = g.state[0].freeActivatableAbilities.some(x => x.abilityName === 'Alchemy' && x.canActivate); await g.freeAbility(0, 1, 0);
    const j = await spiel({ hand: ['Alchemic Journal'], gold: 30, heroes: [{ name: P }] }); await j.play(0, 'Alchemic Journal');
    const arm = await spiel({ hand: ['Alchemic Journal'], gold: 5, heroes: [{ name: P }] }); await arm.play(0, 'Alchemic Journal');
    return [a, g.ps[0].gold - v, j.find(/How would you like/).length, j.ps[0].hand.filter(n => PD.includes(n)).length, arm.ps[0].hand.includes('Alchemic Journal')];
  },
  // Cute Meanie Melissa und Dirty Smuggler antworten je Ziehvorgang nur einmal, auch wenn dazwischen ein anderer Vorgang läuft
  einmalJeZug: async () => {
    const r = [], M = 'Cute Meanie Melissa';
    const g = await game({ hand: ['Elixir of Quickness'], heroes: [{ name: M }] }, { heroes: [{ name: M }] }); g.on(/Melissa/, 'yes', { p: 0 }); g.on(/Melissa/, 'no', { p: 0, always: true }); await g.play(0, 'Elixir of Quickness'); r.push(g.ps[1].hand.length);
    const s = await game({ hand: ['Elixir of Quickness'], heroes: [{ name: M }] }, { heroes: [{ name: M, sup: ['Dirty Smuggler'] }] }); const L = s.e.cardInstances, i = L.findIndex(c => c.name === 'Dirty Smuggler'); L.unshift(L.splice(i, 1)[0]); s.on(/Melissa/, 'yes', { p: 0 }); s.on(/Melissa/, 'no', { p: 0, always: true }); await s.play(0, 'Elixir of Quickness'); r.push(s.find(/^Dirty Smuggler/).length);
    return r;
  },
  // Liegt dieselbe Karte in zwei Quellen, zeigt die Galerie beide Einträge, und genau die gewählte Quelle wird benutzt: Calamitusk, Staff of Illusions, Gate to the Armory, Taio, Dream World Portal, Divine Gift of the Deepsea, Crusader's Artifacts, Paraseed Zombie
  quellenWahl: async () => {
    const r = [], W = 'Chaorc Rider Warg', K = 'Kasperov, the King of Kings [W]', K2 = 'Kasperov, the King of Kings [B]', BR = 'Mischief Militia - Bear Rider';
    const lauf = async (karte, name, von, spiel, seite = {}, gegner = {}, o = {}) => { const g = await game(seite, gegner, o); let q = null; g.on(/./, (ep) => { if (!ep.cards.some(c => c.name === name)) return { cancelled: true }; q = q || ep.cards.filter(c => c.name === name).map(c => c.source); return { cardName: name, source: von }; }, { kind: 'cardGallery', p: 0, always: true });
      await spiel(g); const z = (l) => (l || []).filter(n => n === name).length; r.push([karte, q, 'Hand ' + z(g.ps[0].hand), 'Deck ' + z(g.ps[0].mainDeck), 'Ablage ' + z(g.ps[0].discardPile)]); };
    await lauf('Calamitusk', W, 'deck', g => g.heroFx(0, 0), { hand: [W], deck: [W], heroes: [{ name: 'Calamitusk, the Chaorc War Chief', abil: [['Cannibalism'], ['Summoning Magic']], sup: [BIRD] }] });
    for (const q of ['hand', 'deck']) await lauf('Staff', BIRD, q, g => g.play(0, 'Staff of Illusions'), { hand: ['Staff of Illusions', BIRD], deck: [BIRD] });
    await lauf('Gate', 'Beer', 'discard', g => g.play(0, 'Gate to the Armory', { hero: 0 }), { hand: ['Gate to the Armory'], deck: ['Beer'], discard: ['Beer'], heroes: [{ abil: [MA] }] }, {}, { phase: 3 });
    await lauf('Portal', K, 'deck', g => g.play(0, 'Dream World Portal', { hero: 0 }), { hand: ['Dream World Portal', K], deck: [K, K2], heroes: [{ abil: [MA], sup: ['Dragsparov, the King of Dragons'] }] });
    const FR = { heroes: [{ st: { frozen: { duration: 3 } } }, { st: { frozen: { duration: 3 } } }] };
    for (const q of ['hand', 'deck']) await lauf('Deepsea', 'Cute Dog', q, g => g.play(0, 'Divine Gift of the Deepsea', { hero: 0 }), { hand: ['Divine Gift of the Deepsea', 'Cute Dog'], deck: ['Cute Dog'], heroes: [{ abil: [SM], sup: ['Skeleton Archer'] }] });
    await lauf('Deepsea, nur die Handkopie ist Stufe 0', BR, 'hand', g => g.play(0, 'Divine Gift of the Deepsea', { hero: 0 }), { hand: ['Divine Gift of the Deepsea', BR], deck: [BR], heroes: [{ abil: [SM], sup: [BIRD] }] }, FR);
    for (const q of ['hand', 'deck']) await lauf("Crusader's", "Crusader's Cutlass", q, g => g.end(), { hand: ["Crusader's Cutlass"], deck: ["Crusader's Cutlass"], heroes: [{ name: 'Cecilia, the Harrowing Crusader', sup: ["Crusader's Hookshot"] }] });
    await lauf('Paraseed Zombie', 'Paraseed', 'deck', async g => { await g.end(); await g.phase(3); g.on(/Paraseed Zombie/, 'yes', { kind: 'confirm' }); g.on(/Icebolt/, 'hero-0-0', { p: 1 }); await g.play(1, 'Icebolt', { hero: 0 }); }, { hand: ['Paraseed Zombie', 'Paraseed'], deck: ['Paraseed'], heroes: [{ hp: 10, abil: [DE, SM] }] }, { hand: ['Icebolt'], heroes: [{ abil: [DM] }] });
    await lauf('Taio', 'Icebolt', 'deck', g => g.play(0, 'Quick Attack', { hero: 0 }), { hand: ['Quick Attack', 'Icebolt'], deck: ['Icebolt'], heroes: [{ name: "Taio, Absorber of the Mountain's Heart", abil: [KF, DM] }] }, {}, { phase: 3 });
    return r;
  },
  // Die Zahl in der Zielwahl nennt den wirklichen Schaden: Thorad, Zsos'Ssar, Glass Sword, The Master's Sword, Frog Race Boat, Cheering Rabbit, Elixir of Strength, Guardian Beast Niu, Unreasonable Anger
  schadensVorschau: async () => {
    const r = [], A = [KF, DM, DE];
    for (const [h, mut] of [[{ name: 'Thorad, Strength of Coolness' }], [{ name: "Zsos'Ssar, the Serpent Warlord" }], [{ sup: ['Glass Sword'] }], [{ sup: ["The Master's Sword"] }], [{ sup: ['Frog Race Boat', BIRD, BIRD] }], [{ sup: ['Cheering Rabbit'] }], [{}, { empowered_strike: { source: 'x' } }], [{}, { niu_enhanced: { totalDamage: 100, stacks: 1, source: 'x' } }], [{}, { unreasonable_anger: { fenster: [{ runde: 5, bonus: 100 }] } }]])
      for (const c of ['Attack', 'Icebolt']) { const g = await game({ hand: [c], heroes: [{ abil: A, ...h }] }, { heroes: [{ hp: 3000, maxHp: 3000 }, { st: { poisoned: { stacks: 1, appliedBy: 0 } } }] }, { phase: 3 }); g.ps[0].coolnessStack = [BIRD]; if (mut) g.ps[0].heroes[0].buffs = mut;
        let t = ''; g.on(new RegExp(c), (ep) => { t = ep.config.confirmLabel; return 'hero-1-0'; }, { kind: 'target' }); await g.play(0, c, { hero: 0 }); const d = 3000 - g.hp(1, 0); r.push([d, t.includes('(' + d + ')')]); }
    return r;
  },
  // Archibald, the Archmage: werden mehrere passende Spells zusammen abgeworfen, kommt danach eine Galerie mit allen
  archibaldSammel: async () => {
    const r = [], A = { name: 'Archibald, the Archmage', abil: [DE] };
    const g = await game({ hand: ['Fireball', 'Venom Infusion', 'Icebolt'], heroes: [A, { abil: [['Wisdom', 'Wisdom']] }] }, {}, { phase: 3 }); g.on(/Wisdom/, 'Venom Infusion'); g.on(/Wisdom/, 'Icebolt'); await g.play(0, 'Fireball', { hero: 1 });
    r.push(g.find(/^Archibald/).map(p => [p.kind, (p.ep.cards || []).map(c => c.name)]));
    const e = await game({ hand: ['Venom Infusion', 'Icebolt', 'Attack'], heroes: [A] }, {}, { phase: 3 }); await e.run(e.e.actionDiscardHandCard(0, 'Icebolt', 1, { source: 'x' })); await e.settle(); r.push(e.find(/^Archibald/).map(p => p.kind));
    return r;
  },
  // Zwei gleichnamige Handkarten mit verschiedener Stufe: Shapeshift, Deepsea Castle, SnowItAll und Raptoren nehmen genau die angeklickte Kopie, nur taugliche Kopien sind anklickbar
  kopieGewaehlt: async () => {
    const r = [], BR = 'Mischief Militia - Bear Rider', T = 'Gigantisaur Triceras', senk = (g, i, n) => { const p = g.ps[0]; (p._handLevelOffsets = p._handLevelOffsets || {})[i] = -n; }, stufen = (g, n) => g.ps[0].hand.map((c, i) => c === n ? g.e.kreaturStufeIn(0, n, 'hand', i) : -1).filter(x => x >= 0);
    const pick = (g, re, n) => g.on(re, (ep) => { r.push(ep.eligibleIndices); return { handIndex: ep.eligibleIndices.slice(-1)[0], cardName: n }; }, { kind: 'pickHandCard' });
    for (const k of ['Shapeshift', 'Deepsea Castle']) { const g = await game({ hand: ['Shapeshift', BR, BR], area: 'Deepsea Castle', heroes: [{ abil: [SM], sup: ['Skeleton Archer'] }] }, {}, { phase: 2 }); senk(g, 2, 1); g.sync?.(); pick(g, /Swap In/, BR); if (k === 'Shapeshift') await g.play(0, k, { hero: 0 }); else await g.area(0, 0, k); r.push([g.sup(0)[0][0], stufen(g, BR)]); }
    const s = await game({ hand: [BR, BR], heroes: [{ abil: [SM], sup: ['Mischief Militia - SnowItAll'] }] }); senk(s, 1, 1); s.on(/Snow/, { handIndex: 1, cardName: BR }, { kind: 'pickHandCard' }); await s.creature(0, 0, 0); r.push([s.sup(0)[0][1], s.ps[0]._handLevelOffsets?.[0] || 0]);
    const t = await game({ hand: ['Gigantisaur Raptoren', T, T], heroes: [{ abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3 }); senk(t, 2, 1); pick(t, /Raptoren/, T); await t.play(0, 'Gigantisaur Raptoren', { hero: 0 }); r.push([t.sup(0)[1][0], stufen(t, T)]);
    return r;
  },
  // Shapeshift, dessen Action Coffee bezahlt, darf auch eine in diesem Zug beschworene Creature tauschen
  shapeshiftBezahlt: async () => {
    const g = await game({ hand: ['Coffee', 'Shapeshift', BIRD], heroes: [{ name: 'Zamorin, the Spice Rajah', st: { frozen: { appliedTurn: 4, appliedBy: 1, duration: 3 } }, sup: ['Skeleton Archer'] }] }, {}, { phase: 2 }); g.inst(0, 0, 0).turnPlayed = g.gs.turn; let n = 0;
    g.on(/./, () => (++n > 1 ? { cancelled: true } : { cardName: 'Shapeshift', handIndex: g.ps[0].hand.indexOf('Shapeshift'), heroIdx: 0 }), { kind: 'heroAction', always: true }); await g.play(0, 'Coffee'); return [g.sup(0)[0][0], g.ps[0].discardPile.includes('Shapeshift')];
  },
  // Guardian's Appearance ist gesperrt, solange man keine Creatures beschwören darf (Create Illusion) — ihre eigenen Bedingungen ignoriert die Beast weiterhin
  guardianSperre: async () => {
    const r = [], G = "Guardian's Appearance";
    for (const sperre of [true, false]) { const g = await game({ hand: [G, 'Guardian Beast Ji'], discard: [BIRD], heroes: [{ abil: [MA, SM] }] }, {}, { phase: 3 }); g.ps[0].summonLocked = sperre; r.push([await g.play(0, G, { hero: 0 }), g.sup(0)[0][0]]); }
    return r;
  },
  // Armageddon: bei Gleichstand zählt jede Creature eines Alice-Stapels
  armageddonStapel: async () => {
    const g = await game({ hand: ['Armageddon'], heroes: [{ name: 'Alice, the Transfer Student', hp: 50, abil: [DM], sup: [[BIRD, BIRD, BIRD]] }, { hp: 50 }, { hp: 50 }] }, { heroes: [{ hp: 50, sup: [BIRD, BIRD] }, { hp: 10 }, { hp: 50 }] }, { phase: 3, def: 'no' }); await g.play(0, 'Armageddon', { hero: 0 }); return [g.over?.w];
  },
  // Metamorphosis of Serket bietet eine Creature im Deck mit ihrer dauerhaft gesenkten Stufe an
  serketDeck: async () => {
    const BR = 'Mischief Militia - Bear Rider', S = 'Metamorphosis of Serket', H = [{ hp: 150, abil: [SM] }, { hp: 100, sup: [BR] }, { hp: 100 }], g = await game({ hand: ['Missing People'], heroes: [{ abil: [DE, SU, MA] }] }, { hand: ['Rocky Slime', S], heroes: H }, { phase: 3 });
    await g.end(); await g.phase(3); g.on(/Rocky/, 'equip-1-1-0'); await g.play(1, 'Rocky Slime', { hero: 0, slot: 0 }); await g.end(); await g.phase(3); g.on(/Missing/, 'equip-1-1-0'); await g.play(0, 'Missing People', { hero: 0 }); await g.end(); await g.phase(3);
    return [g.e.kreaturStufeIn(1, BR, 'deck'), (g.state[1].blockedSpells || []).includes(S)];
  },
  // Karten, die nichts bewirken könnten, sind grau: ohne Creature, Burned-Ziel, "Spider", "Divinity", passenden Spell, Gegnerhand, fremde Ability oder "War Counselor" — mit Ziel sind sie spielbar
  nutzlos: async () => {
    const r = {}, X = { abil: [DE, MA, DM] }, KR = { heroes: [{ sup: [BIRD] }] }, HAND = { hand: [BIRD] };
    const spielbar = async (c, a, b, o = {}) => { const g = await game({ hand: [c], gold: 40, heroes: [X], ...a }, b, { phase: 3, ...o }); if (o.vor) await o.vor(g); return (await g.play(0, c, { hero: 0 })) !== false; };
    const zeile = async (c, leer, voll, o) => { r[c] = [await spielbar(c, leer[0], leer[1], o), await spielbar(c, voll[0], voll[1], o)]; };
    const L = [{}, {}], K = [{}, KR];
    for (const c of ['Hole in the Sky', 'Snowstorm Mischief', 'Toxic Fumes']) await zeile(c, L, K);
    await zeile('MOE Bomb', L, K, { phase: 2 });
    await zeile('Poison Pollen', L, [{}, { heroes: [{ st: { poisoned: { stacks: 1, appliedBy: 0 } } }] }]);
    await zeile('Heart of the Mountain', L, [{}, { heroes: [{ st: { burned: { appliedBy: 0 } } }] }], { phase: 2 });
    await zeile('War Chest', L, [{ heroes: [{ sup: ['Harpthenean War Counselor'] }] }, {}], { phase: 2 });
    await zeile('Spider Dance', L, [{ deck: ['Booby Trap'], heroes: [{ ...X, sup: ['Box Spider'] }] }, {}]);
    await zeile('Sacrifice to Divinity', [{ heroes: [{ ...X, sup: [BIRD] }] }, {}], [{ deck: ['Divinity'], heroes: [{ ...X, sup: [BIRD] }, { abil: [KF] }] }, {}]);
    await zeile('Call for Help', L, [{ deck: ['Icebolt'] }, {}], { vor: async (g) => { g.ps[0]._lastCreatureDefeatedTurn = g.gs.turn; g.e.sync(); } });
    for (const c of ['Accusation', 'Spreading Rumor']) await zeile(c, L, [{}, HAND]);
    await zeile('I Found You!', [{ heroes: [{ abil: [KF, KF, KF] }] }, {}], [{ heroes: [{ abil: [KF, KF, KF] }] }, HAND]);
    for (const c of ['Memory Wipe', 'Divine Gift of Forgetting']) await zeile(c, L, [{}, { heroes: [{ abil: [['Toughness']] }] }]);
    await zeile('Guard Duty', [{ heroes: [{ abil: [SU] }] }, {}], [{ discard: [BIRD], heroes: [{ abil: [SU] }] }, {}]);
    return r;
  },
  // Liegt beim Gegner nur ein Cardinal Beast („unaffected by all cards and effects"), sind Karten grau, die nur Creatures betreffen; der Schutz der ersten Runde sperrt sie nicht
  nurCardinal: async () => {
    const r = {}, C = ['Aligning Goals', 'Goldify', 'Instant Cryo Stasis', 'Kidnapping', 'Shattering Strike', 'Pusher', 'Ultimate Destroyer Punch', 'Cute Conversion', 'Hole in the Sky', 'Snowstorm Mischief'], A = ['MOE Bomb', 'Burned Contract', 'Capture Net', 'Poisoned Meat', 'Pink Sky', 'Dark Gear'];
    const X = [DE, ['Magic Arts', 'Magic Arts', 'Magic Arts', 'Fighting'], DM];
    for (const c of [...C, ...A]) { r[c] = []; for (const k of ['Cardinal Beast Baihu', 'Psychic Scout']) { const g = await game({ hand: [c], gold: 60, heroes: [{ abil: X }, { abil: [KF, ['Charme'], SU] }] }, { heroes: [{ sup: [k] }] }, { phase: A.includes(c) ? 2 : 3 }); const s = g.state[0]; r[c].push(!(s.blockedSpells || []).includes(c) && !(s.unactivatableArtifacts || []).includes(c)); } }
    return r;
  },
  // Die Spalte eines gelöschten Heroes ist ein Ablageplatz: Guard Change, Dark Gear und Slippery-Creatures legen Creatures dorthin
  geloeschterHero: async () => {
    const r = [], voll = [BIRD, BIRD, BIRD], spalten = (g, titel) => { const s = new Set(); g.prompts.filter(p => new RegExp(titel).test(p.title || '')).forEach(p => { (p.ep?.zones || []).forEach(z => s.add(z.heroIdx)); (p.ep?.creatures || []).forEach(c => (c.dests || c.destinations || []).forEach(d => s.add(d.heroIdx))); }); return [...s].sort(); };
    const lauf = async (titel, a, spiel, b = {}, o = {}) => { const g = await game(a, b, o); await g.run(g.e.deleteHero(0, 2, { source: 'x' })); await g.settle(); g.prompts.length = 0; const ok = await spiel(g); r.push([titel, ok !== false, spalten(g, titel), g.sup(0)[2].filter(Boolean).length]); };
    await lauf('Guard Change', { hand: ['Guard Change'], heroes: [{ abil: [SU], sup: [BIRD] }] }, g => { g.on(/Guard Change/, { done: true }, { always: true }); return g.play(0, 'Guard Change', { hero: 0 }); }, {}, { phase: 3 });
    const h = await game({ hand: ['Guard Change'], heroes: [{ abil: [SU], sup: [BIRD] }] }, {}, { phase: 3 }); await h.run(h.e.deleteHero(0, 1, { source: 'x' })); await h.run(h.e.deleteHero(0, 2, { source: 'x' })); await h.settle(); r.push(['nur ein Hero', (await h.play(0, 'Guard Change', { hero: 0 })) !== false]);
    await lauf('Dark Gear', { hand: ['Dark Gear'], gold: 60, heroes: [{ sup: [BIRD] }] }, g => g.play(0, 'Dark Gear'), { heroes: [{ sup: ['Skeleton Archer'] }] });
    await lauf('Slippery Movement', { heroes: [{ sup: [BIRD, BIRD, 'Slippery Polar'] }] }, async g => { await g.end(); await g.end(); });
    return r;
  },
  // Call for Help: bricht man die Zielwahl des geholten Spells ab, wählt man neu — oder nimmt die Karte zurück; Karte und Action bleiben erhalten
  callForHelpAbbruch: async () => {
    const r = [];
    for (const zweite of ['Icebolt', null]) { const g = await game({ hand: ['Call for Help'], deck: ['Icebolt'] }, {}, { phase: 3 }); g.ps[0]._lastCreatureDefeatedTurn = g.gs.turn; g.e.sync(); g.on(/^Icebolt/, null, { kind: 'target' }); if (!zweite) { g.on(/Call for Help/, 'Icebolt', { kind: 'cardGallery' }); g.on(/Call for Help/, 'cancel', { kind: 'cardGallery' }); }
      await g.play(0, 'Call for Help', { hero: 0 }); r.push([g.find(/Call for Help/).length, g.ps[0].hand.includes('Call for Help'), g.ps[0].discardPile.filter(n => n === 'Icebolt').length, g.gs.currentPhase]); }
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
