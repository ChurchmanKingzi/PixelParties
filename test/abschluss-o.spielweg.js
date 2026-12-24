'use strict';
// Hilfsprozess zu `abschluss-o.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Crum, the Class Pet: der getauschte Double Spell wird am Zugende gelöscht, auch wenn Albrecht beim Zugang schon Karten nachgezogen hat
  crum: async () => {
    const r = [];
    for (const alb of [[], ['Albrecht, the Nerd']]) { const g = await game({ hand: [BIRD], discard: ['Iceage'], deck: [BIRD, BIRD, BIRD, BIRD], heroes: [{ sup: ['Crum, the Class Pet', ...alb] }] }, {}, { phase: 2, def: 'yes' }); await g.creature(0, 0, 0); const a = g.ps[0].hand.length; await g.end(); r.push([a, g.ps[0].hand.includes('Iceage'), g.ps[0].deletedPile]); }
    return r;
  },
  // Sparkfly Queen: der Stufen-Rabatt landet auf der gestohlenen Karte, auch wenn Albrecht dabei schon nachzieht
  gestohlen: async () => {
    const g = await game({ hand: [BIRD], deck: [BIRD, BIRD, BIRD, BIRD, BIRD], heroes: [{ sup: ['Sparkfly Queen', 'Albrecht, the Nerd'] }] }, { deck: ['Iceage'], hand: [] }, { phase: 2, def: 'yes' });
    g.on(/Sparkfly Queen/, (ep) => ep.options ? { optionId: ep.options[0].id } : { cardName: ep.cards[0].name, selectedCards: [ep.cards[0].name], selectedIndices: [0] }, { always: true });
    await g.creature(0, 0, 0); const h = g.ps[0].hand; return [h, Object.keys(g.ps[0]._handLevelOffsetsTransient || {}).map(i => h[i])];
  },
  // Opfer sind nicht „besiegt": Wanted Poster (Rick), Jack, Waflav, Darion, Heragas und Grand Feast reagieren nicht auf Opfer eigener Effekte
  opfer: async () => {
    const r = [];
    { const g = await game({ heroes: [{ name: 'Rick, the Trigger Happy Undertaker', sup: ['Wanted Poster'] }, {}] }, {}, { phase: 2 }); g.on(/sacrifice/, 'hero-0-1', { kind: 'target' }); await g.heroFx(0, 0); r.push(['Rick', g.hp(0, 1), g.ps[0].hand.length]); }
    for (const [n, f] of [['Jack, the Crooked Killer', (g) => (g.ps[0].heroes[0]._targetBlockers || []).length], ['Waflav, the Metamorphing Monstrosity', (g) => g.ps[0].heroes[0]._evolutionCounters || g.inst(0, 0, -1)?.counters?.evolutionCounters || g.log(/evolution/i).length], ['Darion, the Blood-Crazy Groundskeeper', (g) => zahl(g, /Darion/)], ['Heragas, the Monster Slayer', (g) => g.log(/heragas_draw/).length]]) {
      const g = await game({ deck: ['Wanted Poster', BIRD, BIRD], gold: 50, heroes: [{ name: n, abil: [['Occultism']], sup: [BIRD] }] }, {}, { phase: 2 }); g.on(/damage/, 'hero-1-1', { kind: 'target' }); await g.freeAbility(0, 0, 0); await g.settle(); r.push([n.split(',')[0], g.sup(0)[0][0], f(g)]); }
    { const g = await game({ hand: ['Sacrifice to Divinity', 'Grand Feast'], deck: ['Divinity'], heroes: [{ hp: 100, maxHp: 400, abil: [DM, SU, MA], sup: [BIRD] }, { abil: [DE, SM] }] }, {}, { phase: 3 }); await g.play(0, 'Sacrifice to Divinity', { hero: 0 }) || await g.play(0, 'Sacrifice to Divinity', { hero: 1 }); r.push(['Feast', g.sup(0)[0][0], zahl(g, /Grand Feast/), g.hp(0, 0)]); }
    return r;
  },
  // Vena: das neue Kopfgeld geht an genau die Heroes, die der Gegner kontrolliert; Confiscate nimmt auch eine Creature, die gerade ihr gehorcht
  vena: async () => {
    const V = 'Vena, the Bounty Huntress', r = [];
    { const g = await game({ heroes: [V, {}] }, { heroes: [{ hp: 100, maxHp: 400 }] }, { phase: 2 }); await klau(g, 0, 1, 1); await klau(g, 1, 0, 1); g.ps[1].heroes[0]._bountyBy = 0; g.on(/collected/, 'hero-0-1', { kind: 'target' }); await g.heroFx(0, 0); r.push((g.find(/collected/)[0]?.ids || []).slice().sort(), g.ps[0].heroes[1]._bountyBy); await g.end(); await g.end(); g.on(/Vena/, { optionId: 'damage' }); await g.heroFx(0, 0); r.push(g.hp(0, 1)); }
    { const g = await game({ hand: ['Deepsea Succubus'], heroes: [{ name: V }, { abil: [SM] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 }); g.ps[1].heroes[0]._bountyBy = 0; g.on(/control/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Deepsea Succubus', { hero: 1, slot: 0 }); await g.phase(4); g.on(/Vena/, (ep) => { r.push(ep.options.map(o => o.id)); return { optionId: 'discard' }; }); await g.heroFx(0, 0); r.push(g.sup(1)[0][0]); }
    return r;
  },
  // Rha'Bi, Gold Trap und Teleportal: die Karte, die sie auf die Hand legen, zählt als „adds a card to their hand via an effect" (Gatherer des Gegners, Albrecht)
  zugang: async () => {
    const r = [], GA = 'Gatherer from the Cosmic Depths', RB = "Rha'Bi, the Living Skeleton", z = (g, s, h) => g.inst(s, h, 0).counters.changeCounter || 0;
    { const g = await game({ deck: ['Iceage'], heroes: [RB, { sup: ['Albrecht, the Nerd'] }] }, { heroes: [{}, { sup: [GA] }] }, { phase: 2 }); await g.heroFx(0, 0); await g.end(); await g.end(); r.push([g.ps[0].hand.includes('Iceage'), zahl(g, /Albrecht/), z(g, 1, 1)]); }
    { const g = await game({ hand: ['Teleportal'], deck: ['Fireball', BIRD], heroes: [{ abil: [MA, SU, DE] }] }, { heroes: [{}, { sup: [GA] }] }, { phase: 3 }); g.on(/Teleportal/, 'Fireball'); await g.play(0, 'Teleportal', { hero: 0 }); const a = z(g, 1, 1); await g.end(); await g.end(); r.push([g.ps[0].hand.includes('Fireball'), a, z(g, 1, 1)]); }
    { const g = await game({ heroes: [{ sup: [BIRD], abil: [['Wealth']] }, { sup: [GA] }] }, { heroes: [{ sur: 'Gold Trap', abil: [MA, DE, SU] }] }, { phase: 2, def: 'yes' }); g.on(/Gold Trap/, 'equip-0-0-0', { kind: 'target' }); await g.freeAbility(0, 0, 0); await g.settle(); r.push([g.ps[1].hand, z(g, 0, 1)]); }
    return r;
  },
  // Redirecting Aura lenkt auch Flächen ohne Schaden um (Iceage, Medusa's Curse, Poisoned Well, Howling in the Night, Null Zone, Anti Magic Zone, Poison Pollen) sowie Heat Wave (der Wirt brennt nicht mehr) und Laser Volley; das neue Ziel wird doppelt getroffen
  aura: async () => {
    const r = [];
    for (const c of ['Iceage', "Medusa's Curse", 'Poisoned Well', 'Howling in the Night', 'Null Zone', 'Anti Magic Zone', 'Poison Pollen', 'Heat Wave', 'Laser Volley']) {
      const st = c === 'Poison Pollen' ? { poisoned: { stacks: 1, appliedTurn: 4, appliedBy: 1 } } : null;
      const g = await game({ hand: [], heroes: [{ sup: ['Redirecting Aura'], st }, { hp: 500, maxHp: 500, st }] }, { hand: [c], heroes: [{ abil: [DM, DE, MA], sup: [BIRD, BIRD] }] }, { active: 1, phase: 3 });
      g.on(/hit instead/, 'hero-0-1', { kind: 'target' }); await g.play(1, c, { hero: 0 });
      r.push([c, zahl(g, /Aura \| |Redirecting Aura/), g.ps[0].heroes.map(h => [h.hp, ...Object.entries(h.statuses).filter(e => e[1]).map(e => e[0] + (e[1].stacks || ''))].join(' '))]); }
    return r;
  },
  // Redirecting Aura gegen Creature-Effekte ohne Zielwahl: Cold-Hearted Yuki-Onna, Leprochaun Token, Ghoul Guard, Thebinxan War Counselor
  auraCreature: async () => {
    const r = [], z = (g, s) => g.ps[s].heroes.map(h => [h.hp, ...Object.keys(h.statuses).filter(k => h.statuses[k])].join(' '));
    { const g = await game({ heroes: [{ sup: ['Redirecting Aura'] }] }, { hand: ['Cold-Hearted Yuki-Onna'], heroes: [{ abil: [SM], sup: ['Heart of Ice'] }] }, { active: 1, phase: 3 }); g.on(/hit instead/, 'hero-0-1', { kind: 'target' }); await g.play(1, 'Cold-Hearted Yuki-Onna', { hero: 0, slot: 1 }); r.push(zahl(g, /Redirecting/), z(g, 0)); }
    { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DE, DM, MA], sup: ['Redirecting Aura'] }] }, { heroes: [{ sup: ['Ghoul Guard'] }] }, { phase: 3 }); g.inst(1, 0, 0).counters.currentHp = 10; g.on(/Icebolt/, 'equip-1-0-0', { kind: 'target' }); g.on(/hit instead/, 'hero-0-2', { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push(zahl(g, /Redirecting/), z(g, 0)); }
    { const g = await game({ deck: ['Fireball', BIRD], heroes: [{ sup: ['Thebinxan War Counselor'] }] }, { heroes: [{ sup: ['Redirecting Aura'] }] }, { phase: 2 }); g.on(/Thebinxan/, (ep) => ({ optionId: ep.options.at(-1).id })); g.on(/hit instead/, 'hero-1-1', { kind: 'target' }); await g.creature(0, 0, 0); r.push(zahl(g, /Redirecting/), z(g, 1)); }
    return r;
  },
  // Grave Worm: liegt schon einer in der Ablage, kommt er auch, wenn ein zweiter Grave Worm im selben Schlag vor der anderen Creature fällt; ein erst mitgefallener Wurm allein kommt nicht
  wurm: async () => {
    const r = [];
    for (const [ab, wahl] of [[['Grave Worm'], ['equip-1-1-0', 'equip-1-1-1']], [['Grave Worm'], ['equip-1-1-1', 'equip-1-1-0']], [[], ['equip-1-1-1', 'equip-1-1-0']], [[], ['equip-1-1-0', 'equip-1-1-1']]]) {
      const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { discard: ab, heroes: [{}, { sup: [BIRD, 'Grave Worm'], abil: [SM] }] }, { phase: 3, def: 'yes' }); g.on(/Fireball/, wahl, { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /Grave Worm/), g.sup(1)[1].slice(0, 2)]); }
    return r;
  },
  // Wanted Poster: 2 Karten je besiegtem Ziel, auch wenn der Träger im selben Schlag fällt — in beiden Sitzen gleich, Heroes wie Creatures; nach dem Schlag zählt nichts mehr
  poster: async () => {
    const r = [];
    for (const [karte, sitz, hp] of [['Cataclysm', 0, 40], ['Cataclysm', 1, 40], ['Armageddon', 0, 40], ['Armageddon', 1, 40], ['Armageddon', 0, 400]]) {
      const ich = { hand: [karte], deck: Array(12).fill(BIRD), heroes: [{ hp, maxHp: 400, abil: [DM], sup: ['Wanted Poster'] }] }, er = { heroes: [{ hp: 50, maxHp: 400, sup: ['Cute Bird', 'Cute Bird'] }] };
      const g = await game(sitz ? er : ich, sitz ? ich : er, { active: sitz, phase: 3 }); await g.play(sitz, karte, { hero: 0 }); r.push([karte, sitz, hp, g.log(/wanted_poster_draw/).length, g.ps[sitz].hand.length]); }
    return r;
  },
  // „placed into one of your Heroes' Support Zones" (Nero Zira, Ingo, Maya, Pes'zet, Non-Fungible Monkee): es zählt der Kontrolleur des Heroes der Zone, nicht der der Creature
  zonenherr: async () => {
    const r = [];
    for (const n of ['Nero Zira, the Mastermind', 'Ingo, Investor of Evil', 'Maya, the Nature Fairy', "Pes'zet, the Plague Bringer", 'Monkee'])
      for (const wo of ['eigen', 'beim Gegner', 'vom Gegner bei mir']) {
        const M = n === 'Monkee', K = M ? 'Cheeky Monkee' : BIRD, g = await game({ gold: 10, heroes: [M ? { sup: ['', '', 'Non-Fungible Monkee'] } : { name: n }] }, {}, { phase: 2, def: 'yes' }), h = g.ps[0].heroes[0], v = [h.atk, g.ps[0].gold, g.prompts.length];
        const seite = wo === 'beim Gegner' ? 1 : 0, wer = wo === 'vom Gegner bei mir' ? 1 : 0; g.ps[wer].hand.push(K); g.e._trackCard(K, wer, 'hand');
        await g.run(g.e.actionPlaceCreature(K, wer, 1, 0, { source: 'hand', heldSeite: seite, sourceName: 'x', ...(seite !== wer ? { wirtFuehrt: false } : {}) })); await g.settle();
        r.push([n.split(',')[0], wo, g.sup(seite)[1][0], h.atk - v[0], g.ps[0].gold - v[1], g.prompts.length - v[2] > 0]); }
    return r;
  },
  // Tempeluna mit angelegter Jenny: vor Jennys Nutzung steht ihr Effekt genau einmal im Menü, danach leuchtet nichts mehr
  tempeluna: async () => {
    const g = await game({ hand: ['Jenny, the Class Fairy', 'Maya, the Nature Fairy'], deck: [BIRD, BIRD, BIRD], heroes: [{ name: 'Tempeluna, the Convergence Fairy', abil: [MA] }, { abil: [KF] }, {}] }, {}, { phase: 2 }), m = () => (g.state[0].activeHeroEffects || []).map(e => e.effectName || e.heroName);
    const a = m(); g.on(/attach/, 'Jenny, the Class Fairy'); await g.heroFx(0, 0); const b = m(); await g.heroFx(0, 0); const n = g.prompts.length; return [a, b, m(), await g.heroFx(0, 0), g.prompts.length - n, g.ps[0].hand.includes('Maya, the Nature Fairy')];
  },
  // Gigantisaur Stomp: ein negierter Stomp verbraucht „1 je Hero und Zug" (in der Kette wie nach der Zielwahl); ein anderer Hero darf noch
  stomp: async () => {
    const r = [], S = 'Gigantisaur Stomp', H = () => ({ abil: [SM], sup: ['Gigantisaur Stegon'] });
    for (const n of ['Anti Magic Shield', "The Master's Plan"]) { const g = await game({ hand: [S, S, S], heroes: [H(), H()] }, { hand: [n], heroes: [{ abil: [MA, DE, SU] }] }, { phase: 2, def: 'yes' }); g.on(/Stomp/, 'hero-1-0', { kind: 'target', always: true }); r.push([await g.play(0, S, { hero: 0 }), g.hp(1, 0), await g.play(0, S, { hero: 0 }), await g.play(0, S, { hero: 1 }), g.hp(1, 0)]); }
    return r;
  },
  // Hunting gegen Paraseed: das Stehlen hat Vorrang (Stufe 1 auf die Hand, Stufe 2 übernommen und negiert); nur ohne Hunting nistet sie sich selbst ein
  paraseed: async () => {
    const r = [];
    for (const [st, ja] of [[0, 'yes'], [1, 'yes'], [1, 'no'], [2, 'yes'], [3, 'yes']]) { const g = await game({ hand: ['Heavy Hit'], heroes: [{ abil: [KF, Array(st).fill('Hunting')].filter(x => x.length) }] }, { heroes: [{ sup: ['Paraseed'] }] }, { phase: 3, def: ja }); g.on(/Heavy/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0 });
      const i = g.inst(0, 0, 0); r.push([st, ja, g.ps[0].hand.includes('Paraseed'), g.sup(0)[0][0], !!i?.counters.negated, i && g.e.kontrolleurVon(i), !!g.ps[0].heroes[0].statuses.poisoned]); }
    return r;
  },
  // Gigantisaur Stegon: der Rückstoß ist höchstens der wirklich genommene Schaden, und auch ein Stegon, der an dem Treffer fällt, schlägt zurück (Einzeltreffer wie Fläche)
  stegon: async () => {
    const r = [], R = 'Gigantisaur Raptoren', G = 'Gigantisaur Stegon';
    for (const [karte, sup, hp] of [['Quick Attack', [[R], [G]], 10], ['Quick Attack', [[R], [G]], 300], ['Quick Attack', [[G]], 30], ['Icebolt', [[G]], 30], ['Fireball', [[G]], 30]]) {
      const g = await game({ hand: [karte], heroes: [{ atk: 100, abil: [KF, DE, DM] }] }, { hand: [BIRD], heroes: sup.map(x => ({ sup: x })) }, { phase: 3, def: 'yes' }); g.inst(1, 0, 0).counters.currentHp = hp; g.on(new RegExp(karte), 'equip-1-0-0', { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push([karte, hp, zahl(g, /Stegon/), 400 - g.hp(0, 0), g.sup(1)[0][0]]); }
    return r;
  },
  // The Weather Orchestra: jedes Artifact nur dorthin, wo es normal angelegt werden darf (Control Device an einen Gegner-Hero, „a Hero you control" nur an eigene); alle gewählten kommen unter
  orchester: async () => {
    const O = 'The Weather Orchestra', CD = 'Future Tech Control Device', r = [], plaetze = (g) => g.find(/Equip /).map(p => [p.title.split('Equip ')[1], [...new Set((p.ids || []).map(i => i.split('-')[1]))].join('')]);
    { const g = await game({ hand: [O, CD, 'Warhorse'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); g.on(/combined Cost/, [CD, 'Warhorse']); await g.play(0, O, { hero: 0, slot: 0 }); const i = g.e.cardInstances.find(c => c.name === CD && c.zone === 'support'); r.push(plaetze(g), g.ps[0].hand, [g.e.physicalSide(i), g.e.kartenBesitzerVon(i)]); }
    // Eine freie eigene Zone (nach dem Orchester), volles Gegnerfeld: nur Zusammenstellungen, die unterkommen; ohne eine einzige kein Angebot
    const V = { sup: [BIRD, BIRD, BIRD] };
    for (const gegner of [[{}, {}, {}], [V, V, V]]) { const g = await game({ hand: [O], deck: [CD, 'Warhorse', 'Rain Viola', 'Storm Piano', 'Thunder Trumpet', "Explosivo's Sword"], heroes: [{ abil: [SM], sup: ['', '', BIRD] }, V, V] }, { heroes: gegner }, { phase: 3 }); g.on(/combined Cost/, (ep) => { const k = [...(ep.kombis || [])].sort((a, b) => b.length - a.length || (a + '' < b + '' ? -1 : 1))[0]; return k ? { selectedIndices: k.map(n => ep.cards.findIndex(c => c.name === n)) } : { cancelled: true }; }); await g.play(0, O, { hero: 0, slot: 0 }); const p = g.find(/combined Cost/)[0]; r.push((p?.ep.kombis || []).map(k => k.slice().sort().join('+')).sort(), p ? p.ep.cards.map(c => c.name) : null, g.sup(0)[0], g.sup(1).flat().filter(n => n && n !== BIRD)); }
    return r;
  },
  // The Weather Orchestra: Einmal-Grenzen, die Zonensperre von Tri Fecta, Darions gemeinsamer Stapel und die Zusatzzonen von Declare the Winner zählen bei der Zuordnung mit
  orchesterPlaetze: async () => {
    const O = 'The Weather Orchestra', V = { sup: [BIRD, BIRD, BIRD] }, r = [];
    const own = ['Warhorse', 'Wanted Poster', 'Club of Gobbo', 'Bow of the Hunt Goddess', "Explosivo's Sword"], lauf = async (heroes, mut) => { const g = await game({ hand: [O], deck: own, heroes }, { heroes: [V, V, V] }, { phase: 3, mut }); g.on(/combined Cost/, (ep) => { const k = [...(ep.kombis || [])].sort((a, b) => b.length - a.length || (a + '' < b + '' ? -1 : 1))[0]; return k ? { selectedIndices: k.map(n => ep.cards.findIndex(c => c.name === n)) } : { cancelled: true }; }); await g.play(0, O, { hero: 0, slot: 0 }); const p = g.find(/combined Cost/)[0]; return [Math.max(0, ...(p?.ep.kombis || []).map(k => k.length)), g.sup(0).map(h => h.map(z => (z || '').split(' ')[0]))]; };
    const H = { abil: [SM], sup: ['', BIRD, BIRD] };
    r.push(await lauf([H, V, V]));
    r.push(await lauf([H, { name: 'Darion, the Blood-Crazy Groundskeeper', sup: ['', BIRD, BIRD] }, V]));
    r.push(await lauf([H, { name: 'Tri Fecta, the Puppet Master' }, V]));
    r.push(await lauf([H, V, V], (g) => g.e.addIslandZones(0, 1, 2, { voll: true })));
    return r;
  },
  // Ein als Artifact angelegter Hero (Shapeshifter, Initiation Ritual) ist „an Artifact equipped to a Hero": The Weather Orchestra, Fake Legendary Sword, Pressure Projectile, Clash of Champions, Weapon Absorption, Weapon Storm, Breaking Strike, Overcharge, Crusader's Flintlock
  gestalt: async () => {
    const r = [], AL = 'Alice, the Puppeteer Girl', FL = 'Fake Legendary Sword', los = async (mit, a, b, o = {}) => { const g = await game(a, b, { phase: 2, ...o }); if (mit) { const i = g.put(o.seite ?? 1, 0, 0, AL); i.counters.treatAsEquip = true; await g.settle(); } return g; };
    { const g = await los(1, { heroes: [{ sup: ['The Weather Orchestra'] }] }, {}); r.push(['Orchestra', await g.creature(0, 0, 0), g.sup(1)[0][0]]); }
    { const g = await los(1, { hand: [FL], gold: 40 }, {}); r.push(['Fake Sword', await g.play(0, FL), g.sup(1)[0][0]]); }
    { const g = await los(1, { hand: ['Pressure Projectile'], heroes: [{ abil: [DE, MA, DM] }] }, {}, { phase: 3 }); g.on(/Pressure/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Pressure Projectile', { hero: 0 }); const p = g.find(/Pressure/); r.push(['Pressure', p.length, p.flatMap(x => x.ids || []).filter(i => /equip-1-0/.test(i)).length]); }
    for (const n of ['Weapon Storm', 'Breaking Strike', 'Overcharge']) { const g = await los(1, { hand: [n], deck: ['Club of Gobbo', BIRD, BIRD], gold: 40, heroes: [{ abil: [MA, KF, DM] }] }, {}, { phase: 3, seite: 0 }); r.push([n, await g.play(0, n, { hero: 0 }), g.find(/./).flatMap(x => x.ids || []).filter(i => i === 'equip-0-0-0').length > 0]); }
    { const g = await los(1, { hand: ['Clash of Champions'], heroes: [{ abil: [KF], sup: ['Club of Gobbo'] }] }, {}, { phase: 3 }); r.push(['Clash', await g.play(0, 'Clash of Champions', { hero: 0 })]); }
    { const g = await los(1, { hand: ['Icebolt'], heroes: [{ abil: [DE, DM, MA] }] }, { hand: ['Weapon Absorption'], heroes: [{ abil: [MA] }] }, { phase: 3, def: 'yes' }); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push(['Weapon Absorption', g.find(/Absorption/).flatMap(x => x.ids || []).includes('equip-1-0-0')]); }
    { const g = await los(1, {}, {}, { seite: 0 }); r.push(['Flintlock', g.e.getArtifactTargets(0, { heroIdx: 0 }).length]); }
    return r;
  },
  // Deepsea Encounter, Golden Wings, Lolki und String of Fine rechnen mit der Creature am übernommenen Hero (Kontrolle statt Brettseite)
  uebernommen: async () => {
    const r = [];
    for (const [k, re, karte] of [['Deepsea Encounter', /Encounter/, 'Icebolt'], ['Golden Wings', /Golden Wings/, 'Icebolt'], ['Golden Wings', /Golden Wings/, 'Poisoned Well']]) { const g = await game({ hand: [BIRD, k, 'Cute Bird'], heroes: [{ abil: [DE, SM, SU] }, { abil: [MA, SM] }] }, { hand: [karte], heroes: [{ abil: [SM] }, { abil: [DE, DM, MA] }] }, { phase: 2, def: 'yes' }); await klau(g, 0, 1, 0); await g.phase(3); await g.play(0, BIRD, { ...fremd(1), targetOwner: 1, slot: 0 }); await g.end(); await g.phase(3);
      g.on(/Icebolt/, 'equip-1-0-0', { kind: 'target' }); await g.play(1, karte, { hero: 1 }); const i = g.inst(1, 0, 0); r.push([k, zahl(g, re), g.sup(1)[0][0], i && g.e.kontrolleurVon(i), i && g.hp(1, 0, 0), !!i?.counters.frozen, g.ps[0].hand, g.ps[0].discardPile]); }
    { const W = 'Lolki, Trickstar of Coolness', g = await game({ area: WOW, deck: [BIRD, BIRD], heroes: [{ name: W }] }, {}, { phase: 2 }); await klau(g, 0, 1, 0); g.on(/Stun/, 'hero-1-0', { kind: 'target' }); await g.heroFx(0, 0); r.push(['Lolki', g.find(/Lolki/).filter(p => p.kind === 'target').map(p => p.ids), !!g.ps[1].heroes[0].statuses.stunned]); }
    { const g = await mitStapel(['String of Fine'], {}, { heroes: [{}] }, { phase: 2 }); await klau(g, 0, 1, 0); const i = g.put(1, 0, 0, BIRD); g.e.markiereSeitenfremd(i, 0); await g.settle(); await vomStapel(g); r.push(['String', g.find(/String/).filter(p => p.kind === 'target').map(p => p.ids)]); }
    return r;
  },
  // Night unter fremdem Namen: nach Auf- und Abstieg gilt wieder Nights eigener Attack-Wert samt dauerhafter Zuwächse
  night: async () => {
    const r = [], N = 'Night, the Herald of Chess', W = 'Waflav, the Metamorphing Monstrosity', A = 'Alice, the Puppeteer Girl', F = 'Flamebathed Waflav';
    for (const plus of [0, 40]) { const g = await game({ hand: [F], heroes: [{ name: N, hp: 150, maxHp: 150 }, { name: W, hp: 400, maxHp: 400 }, { name: A, hp: 400, maxHp: 400 }] }, { hand: ['Audience with a hostile King'], heroes: [{ abil: [DE] }] }, { phase: 2 }); const h = g.ps[0].heroes[0];
      await g.run(require('../cards/effects/night-the-herald-of-chess.js')._test.benennenUm(g.e, 0, 0, W)); if (plus) g.e.actionPermAtk(h, 0, 0, plus, 'x'); const a = h.atk;
      await g.run(g.e.performAscension(0, 0, F, 0, { skipCondition: true, heroOwner: 0 })); await g.settle(); const b = h.name; await g.end(); await g.phase(3); await g.play(1, 'Audience with a hostile King', { hero: 0 }); r.push([a, b, h.name, h.atk, h.baseAtk]); }
    return r;
  },
  // Sicher wirkungslose Angebote bleiben aus: Colored Snow unter gegnerischem Tuscan Mystic; Temple of Sacrifice, Cute Meanie Melissa, Tarleinn's Floating Island und Shiny Slime, solange man nicht ziehen kann
  angebot: async () => {
    const r = [];
    for (const m of [[], ['Tuscan Mystic']]) { const g = await game({ hand: ['Snow Cannon'], potions: ['Healing Potion', 'Healing Potion'], heroes: [{ sup: ['Mischief Militia - Colored Snow'] }] }, { heroes: [{ sup: m }] }, { phase: 2, def: 'yes' }); await g.play(0, 'Snow Cannon'); r.push([zahl(g, /Colored Snow/), g.ps[0].potionDeck.length]); }
    for (const zu of [false, true]) { const sperre = (g) => { if (zu) g.ps[0].drawLocked = true; }, z = [];
      { const g = await game({ area: 'Temple of Sacrifice', deck: [BIRD, BIRD], heroes: [{ abil: [['Occultism']], sup: [BIRD] }] }, {}, { phase: 2 }); sperre(g); g.on(/damage/, 'hero-1-1', { kind: 'target' }); await g.freeAbility(0, 0, 0); z.push(zahl(g, /Temple/)); }
      { const g = await game({ deck: [BIRD, BIRD], heroes: [{ name: 'Cute Meanie Melissa' }] }, { deck: [BIRD, BIRD, BIRD] }, { phase: 2 }); sperre(g); await g.run(g.e.actionDrawCards(1, 1, { source: 'x' })); await g.settle(); z.push(zahl(g, /Melissa/)); }
      { const g = await game({ area: "Tarleinn's Floating Island", deck: [BIRD, BIRD], heroes: [{ hp: 100, maxHp: 400 }] }, {}, { phase: 2 }); sperre(g); await g.run(g.e.actionHealHero({ name: 'x', owner: 0 }, g.ps[0].heroes[0], 50)); await g.settle(); z.push(zahl(g, /Floating/)); }
      { const g = await game({ hand: ['Shiny Slime'], deck: [BIRD, BIRD], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); sperre(g); await g.play(0, 'Shiny Slime', { hero: 0, slot: 0 }); z.push(zahl(g, /Shiny/)); }
      r.push([zu, ...z]); }
    return r;
  },
  // Bounce Trap wird nicht gegen eine Creature angeboten, die beim Öffnen des Fensters schon wieder weg ist (Cute Cat); gegen Bird schon
  bounce: async () => {
    const r = [];
    for (const n of ['Cute Cat', BIRD]) { const g = await game({ hand: [n], heroes: [{ abil: [SM] }] }, { heroes: [{ sur: 'Bounce Trap' }] }, { phase: 3, def: 'yes' }); await g.play(0, n, { hero: 0, slot: 0 }); r.push([n, zahl(g, /Bounce Trap/), g.ps[1].surpriseZones[0].length, g.ps[0].hand.includes(n)]); }
    return r;
  },
  // Redirecting Aura lenkt Heat Wave um: der umgelenkte Treffer richtet sich nach dem NEUEN Ziel — brannte es schon vorher, nimmt es dafür 150 Schaden, sonst nicht (egal, ob der Wirt brannte)
  auraHeatWave: async () => {
    const r = [];
    for (const [wirt, neu] of [[0, 1], [1, 0], [1, 1], [0, 0]]) {
      const st = (b) => b ? { burned: { permanent: true, appliedBy: 0 } } : {};
      const g = await game({ hand: ['Heat Wave'], heroes: [{ abil: [DM] }] }, { heroes: [{ sup: ['Redirecting Aura'], st: st(wirt) }, { st: st(neu) }] }, { phase: 3 });
      g.on(/Redirecting Aura/, ['hero-1-1'], { p: 1, kind: 'target', always: true }); const vor = [g.hp(1, 0), g.hp(1, 1)]; await g.play(0, 'Heat Wave', { hero: 0 });
      r.push([wirt, neu, vor[0] - g.hp(1, 0), vor[1] - g.hp(1, 1), !!g.ps[1].heroes[0].statuses.burned, !!g.ps[1].heroes[1].statuses.burned]);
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
