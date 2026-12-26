'use strict';
// Hilfsprozess zu `abschluss-mh.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Legendary Explorer Dajan rechnet den Preis eines Equips an seinem Träger: Idej Sword am eigenen Lord 0 (auch ohne Gold wählbar), Possessed Blade × Abilities, Tsu'Ki −10, Fern halbiert
  dajanPreis: async () => {
    const r = [], DJ = 'Legendary Explorer Dajan';
    for (const [held, karte, gold, x = {}] of [['Idej Lord Daiyo', 'Idej Sword - Kogarasu', 0], ['Gon, the Frostbringer', 'Possessed Blade of Sinister Vengeance', 60, { abil: [KF, DM] }], ["Tsu'Ki, the Lunatic Princess", 'Lunatic Cycle - New Moon', 60], ['Fern, the Ship Slave', 'Vampiric Sword', 60]]) {
      const g = await game({ heroes: [DJ, { name: held, ...x }], deck: [karte], gold }, {}, { phase: 3 }); g.on(/Equip/, 'equip-0-1-0', { kind: 'target' }); if (!gold) g.ps[0].gold = 0; const v = g.ps[0].gold; g.e.sync();
      r.push([await g.heroFx(0, 0), g.sup(0)[1][0], v - g.ps[0].gold]); }
    return r;
  },
  // Fern halbiert auch, was Lolek und Darion zum halben Preis anlegen (50 → 13)
  fernUndHalberPreis: async () => {
    const r = [], FE = 'Fern, the Ship Slave';
    const g = await game({ heroes: [FE, 'Lolek, the Shard Knight'], discard: ['Vampiric Sword'], gold: 60 }, {}, { phase: 2 }); let v = g.ps[0].gold; await g.heroFx(0, 1); r.push(v - g.ps[0].gold);
    const k = await game({ heroes: [FE, { name: 'Darion, the Blood-Crazy Groundskeeper', abil: [KF] }], hand: ['Quick Attack', 'Vampiric Sword'], gold: 60 }, { heroes: [{ sup: ['Skeleton Healer'] }] }, { phase: 3 });
    k.on(/Quick/, 'equip-1-0-0', { kind: 'target' }).on(/Darion/, 'Vampiric Sword', { kind: 'cardGallery' }); v = k.ps[0].gold; await k.play(0, 'Quick Attack', { hero: 1 }); r.push(v - k.ps[0].gold);
    return r;
  },
  // Fiona bekommt ihre 20 Gold auch von Decisive Defeat, Forbidden Curse of Aging, Stowaway und Weakening Crystal, ebenso wenn sie schon negiert noch einmal negiert wird
  fiona: async () => {
    const r = [], F = 'Fiona, the Princess of Blackport', W = [{ abil: [DE, MA, SM] }];
    for (const c of ['Decisive Defeat', 'Forbidden Curse of Aging', 'Stowaway']) { const g = await game({ heroes: [F] }, { heroes: W, hand: [c] }, { phase: 3, active: 1 }); g.on(/./, 'hero-0-0', { kind: 'target', always: true });
      if (c === 'Stowaway') g.gs._chillyWizardHint = { 1: { ownerIdx: 0, heroIdx: 0, slotIdx: 0 } }; const v = g.ps[0].gold; await g.play(1, c, { hero: 0, slot: 1 }); r.push([Object.keys(g.ps[0].heroes[0].statuses), g.ps[0].gold - v]); }
    const g = await game({ heroes: [F], hand: ['Elixir of Quickness'], deck: ['Weakening Crystal', BIRD, BIRD] }, {}, { phase: 2 }); const v = g.ps[0].gold; await g.play(0, 'Elixir of Quickness'); r.push(g.ps[0].gold - v);
    const n = await game({ heroes: [{ name: F, sup: ['Decisive Defeat'], st: { negated: { permanent: true, _fromAttachment: 'Decisive Defeat' } } }] }, {}, { phase: 2, active: 1 }); const w = n.ps[0].gold;
    await n.run(n.e.addHeroStatus(0, 0, 'negated', { effectOnly: true, duration: 2, appliedBy: 1, source: 'Null, the Mage Slayer' })); await n.settle(); r.push(n.ps[0].gold - w);
    return r;
  },
  // „That Hero's effects are negated" (Locke) legt Friendship, Learning und Biomancy nicht still
  lockeUndAbilities: async () => {
    const r = [], LO = { heroes: ['Locke, the Unseen Saboteur'] };
    const start = async (b, deck) => { const g = await game(LO, { ...b, deck: deck || [] }, { phase: 2, active: 1 }); await g.end(); g.on(/Locke/, 'hero-1-0', { kind: 'target', p: 0 }); await g.end(); g.inv && (g.inv.length = 0); if (g.gs.activePlayer !== 1) await g.end(); return g; };
    let g = await start({ hand: ['Heal'], heroes: [{ hp: 200, maxHp: 400, abil: [['Friendship'], SU] }] }); r.push([!!g.ps[1].heroes[0].statuses.negated, await g.play(1, 'Heal', { hero: 0 }), g.gs.currentPhase]);
    g = await start({ hand: ['Healing Potion'], heroes: [{ hp: 300, abil: [['Biomancy']] }] }); await g.play(1, 'Healing Potion'); r.push([zahl(g, /Biomancy/), g.sup(1)[0][0]]);
    return r;
  },
  // Ist nur sein EFFEKT negiert, kann ein Hero handeln: Muscle Training, Victory Phoenix Cannon (Folgezauber), Love Shot auf ihn
  nurEffektNegiert: async () => {
    const r = [], st = { negated: { effectOnly: true, permanent: true, appliedTurn: 1 } };
    let g = await game({ hand: ['Muscle Training'], deck: ['Fighting', 'Fighting'], heroes: [{ st, abil: [['Fighting']] }, null, null] }, {}, { phase: 3 }); r.push(await g.play(0, 'Muscle Training', { hero: 0 }));
    g = await game({ hand: ['Victory Phoenix Cannon', 'Burning Finger', BIRD, BIRD, BIRD, BIRD], heroes: [{ st, abil: [DM, MA, SU] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3 }); g.on(/./, 'hero-1-0', { kind: 'target', always: true }); await g.play(0, 'Victory Phoenix Cannon', { hero: 0 }); r.push(g.hp(1, 0));
    g = await game({ hand: ['Love Shot', 'Quick Attack'], heroes: [{ abil: [['Charme']] }] }, { deck: [BIRD, BIRD], heroes: [{ st, abil: [KF] }, null, null] }, { phase: 3 }); await g.play(0, 'Love Shot', { hero: 0 }); r.push(g.find(/Love Shot/).some(p => p.ids?.includes('hero-1-0') && !p.blocked?.includes('hero-1-0')));
    return r;
  },
  // … ebenso die Wiederholung mit Idej Sword - Kunagi, Difficulty Lever und Chaos-Diamond; Lizbeth leiht sich weiter die Abilities eines Heroes, dessen Effekt negiert ist
  nurEffektNegiert2: async () => {
    const r = [], st = { negated: { effectOnly: true, permanent: true, appliedTurn: 1 } };
    let g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Idej Lord Shoguwana', st, atk: 400, abil: [KF], sup: ['Idej Sword - Kunagi'] }] }, { heroes: [{ sup: [BIRD, BIRD] }] }, { phase: 3 }); g.on(/./, (p) => [(p.validTargets.find(t => t.type !== 'hero' && t.owner === 1 && !t.ineligible) || p.validTargets[0]).id], { kind: 'target', always: true }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(g.sup(1)[0]);
    g = await game({ hand: ['Difficulty Lever', 'Burning Finger'], gold: 40, heroes: [{ st, abil: [KF] }, null, null] }, {}, { phase: 2 }); g.on(/./, (p) => [(p.validTargets.find(t => t.id === 'hero-1-0') || p.validTargets[0]).id], { kind: 'target', always: true }); await g.play(0, 'Difficulty Lever'); r.push(g.hp(1, 0));
    g = await game({ hand: ['Fireball'], heroes: [{ name: 'Lizbeth, the Reaper of the Light' }, null, null] }, { heroes: [{ st, abil: [DM] }, null, null] }, { phase: 3 }); g.on(/Fireball/, ['hero-1-0']); await g.play(0, 'Fireball', { hero: 0 }); r.push(g.hp(1, 0));
    return r;
  },
  // Saint Nicolas ersetzt nur das Löschen: Sparrow und Biomancy werden immer zuerst gefragt, egal wer links steht; lehnen sie ab, geht die Potion an den Gegner
  nicolasZuletzt: async () => {
    const r = [], P = { name: 'Sparrow, the Bumbling Buffoon', hp: 100, abil: [['Alchemy']] }, B = { hp: 100, abil: [['Biomancy']] };
    for (const [h, ja] of [[[NIC, P], 1], [[P, NIC], 1], [[NIC, B], 1], [[NIC, P], 0]]) { const g = await game({ heroes: h, hand: ['Healing Potion'] }, {}, { phase: 2 }); if (!ja) g.on(/Sparrow/, { cancelled: true }, { kind: 'confirm' });
      await g.play(0, 'Healing Potion'); r.push([zahl(g, /Sparrow|Biomancy/) > 0, g.ps[1].hand, g.ps[0].deletedPile, gesamt(g, 'Healing Potion')]); }
    return r;
  },
  // Quetzahuitl erbt keine Dauer-Eigenschaften des gelöschten Heroes: auf Naos Platz heilt sie nicht über das Maximum, auf Toras' Platz trifft Whirlwind Strike zwei Ziele
  quetzahuitlErbt: async () => {
    const r = [];
    for (const [n, c] of [['Nao, the Barrier Priestess', 'Heal'], ['Toras, Master of all Weapons', 'Whirlwind Strike']]) { const g = await game({ heroes: [{ name: n, hp: 50 }, null, null], hand: ['Quetzahuitl, Receiver of Sacrifices', c], deck: ['Divinity', 'Divinity', 'Divinity'] }, { heroes: [{ abil: [DM] }], hand: ['Boiling Oil'] }, { phase: 3, active: 1, mut: (g) => { g.gs.heroFlags = { '0-0': n[0] === 'N' ? { overhealPassive: true } : { singleTargetAttack: true } }; } });
      await g.play(1, 'Boiling Oil'); await g.end(); await g.phase(3); g.on(/^Heal/, 'hero-0-0', { kind: 'target' }); g.on(/Whirl/, (p) => p.validTargets.filter(t => t.owner === 1).slice(0, 2).map(t => t.id)); await g.play(0, c, { hero: 0 }); r.push([g.hp(0, 0), [0, 1, 2].filter(i => g.hp(1, i) < 400).length]); }
    return r;
  },
  // Tri Ad („These effects cannot be negated") lässt sich auch negiert, betäubt oder gefroren auf die Hand zurücknehmen
  triAdNegiert: async () => {
    const r = [], AD = 'Tri Ad, the Puppet Mistress', FE = 'Tri Fecta, the Puppet Master';
    for (const s of ['negated', 'stunned', 'frozen']) { const g = await game({ heroes: [{ name: AD, sup: ['Loving Puppet Pavi', 'Clever Puppet Saras', 'Lucky Puppet Laki'] }] }, {}, { phase: 2 }); const h = g.ps[0].heroes[0]; h._formStack = [FE]; h.statuses[s] = { duration: 3, appliedTurn: g.gs.turn }; g.e.sync();
      r.push([(g.state[0]?.activeHeroEffects || []).some(e => e.heroIdx === 0), await g.heroFx(0, 0), g.ps[0].hand.includes(AD), h.name === FE]); }
    return r;
  },
  // Vollwertige Zusatzzonen (Declare the Winner) zählen auch für Riffels Effekt, Criminal Monkees Non-Fungible Monkee und Inheritance Ceremony
  zusatzzonen: async () => {
    const r = [], voll = { sup: ['Glass Sword', 'Vampiric Sword', 'Warhorse'] }, zonen = (g) => g.e.addIslandZones(0, 0, 2, { voll: true });
    let g = await game({ heroes: [{ name: 'Future Tech Gunslinger Riffel', ...voll }], discard: ['Future Tech Gun'], deck: ['Future Tech Gun'] }, {}, { phase: 2, mut: zonen }); r.push([await g.heroFx(0, 0), g.sup(0)[0]]);
    g = await game({ heroes: [{ sup: ['Criminal Monkee', 'Vampiric Sword', 'Warhorse'] }], deck: ['Non-Fungible Monkee'] }, {}, { phase: 2, mut: (g) => { zonen(g); g.ps[0].heroes[0]._investCounters = 4; } }); r.push([await g.creature(0, 0, 0), g.sup(0)[0]]);
    g = await game({ heroes: [{ abil: [SU], sup: ['', '', ''] }, {}], hand: ['Inheritance Ceremony', 'Warhorse'] }, {}, { phase: 2, mut: zonen }); await g.play(0, 'Warhorse', { hero: 0, slot: 3 }); await g.phase(3); g.on(/Inherit/, (p) => [(p.validTargets.find(t => t.id === 'hero-0-1') || p.validTargets[0]).id], { kind: 'target', always: true }); await g.play(0, 'Inheritance Ceremony', { hero: 0 }); r.push(g.sup(0).slice(0, 2));
    return r;
  },
  // Golden Ladybug hält der aktivierten Surprise-Creature nur dann den Platz frei, wenn es der letzte ist — Zusatzzonen zählen mit
  ladybug: async () => {
    const r = [];
    for (const n of [0, 2]) { const g = await game({ hand: ['Golden Ladybug'], heroes: [{ abil: [SM], sur: 'Pure Advantage Camel', sup: ['Warhorse', 'Vampiric Sword'] }, null, null] }, { hand: ['Elixir of Quickness'] }, { phase: 2, active: 1, mut: (g) => { if (n) g.e.addIslandZones(0, 0, n, { voll: true }); } });
      await g.play(1, 'Elixir of Quickness'); r.push([g.sup(0)[0], g.ps[0].hand.includes('Golden Ladybug')]); }
    return r;
  },
  // Nao heilt auch von genau vollen HP aus darüber hinaus: Cannibalism und Mana-Consuming Blade
  naoVoll: async () => {
    const r = [], N = 'Nao, the Barrier Priestess';
    const mut = (g) => { g.gs.heroFlags = { '0-0': { overhealPassive: true } }; };
    let g = await game({ heroes: [{ name: N, hp: 400, abil: [x3('Cannibalism')] }, { hp: 50 }] }, {}, { phase: 2, mut }); await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.ps[0].heroes[1], 2000, 'other')); await g.settle(); r.push(g.hp(0, 0));
    g = await game({ heroes: [{ name: N, hp: 400, sup: ['Mana-Consuming Blade'] }] }, { heroes: [{ abil: [DM] }], hand: ['Fireball'] }, { phase: 3, active: 1, mut }); g.on(/Fireball/, ['hero-0-0']); await g.play(1, 'Fireball'); r.push(g.hp(0, 0));
    return r;
  },
  // Epic Entrance, Party Crasher und Expeditions verzögerter Schlag treffen genau 1 Ziel: Warhorse und The Master's Sword erhöhen sie
  warhorse: async () => {
    const r = [];
    for (const k of ['Warhorse', "The Master's Sword"]) {
      let g = await game({ hand: ['Cannon Tower'], heroes: [{ abil: [SM] }] }, { hand: ['Epic Entrance'], heroes: [{ atk: 50, abil: [KF], sup: [k] }] }, { phase: 3 }); g.on(/Epic/, 'yes', { kind: 'confirm' }); await g.play(0, 'Cannon Tower', { hero: 0, slot: 0 }); const e = 300 - g.hp(0, 0, 0);
      g = await game({ hand: ['Elixir of Cold'] }, { hand: ['Party Crasher'], heroes: [{ atk: 50, abil: [KF], sup: [k] }] }, { phase: 2 }); g.on(/Elixir/, ['hero-0-2'], { kind: 'target', p: 0 }); await g.play(0, 'Elixir of Cold', { hero: 0 }); const p = 400 - g.hp(0, 2);
      g = await game({ hand: ['Expedition'], heroes: [{ atk: 50, abil: [KF], sup: [k] }, { sup: ['Loyal Rottweiler'] }] }, {}, { phase: 3 }); g.on(/./, (x) => [(x.validTargets.find(t => t.id === 'hero-1-0') || x.validTargets[0]).id], { kind: 'target', always: true }); await g.play(0, 'Expedition', { hero: 0 }); await g.end(); await g.end(); await g.end();
      r.push([k, e, p, 400 - g.hp(1, 0)]); }
    return r;
  },
  // Thunder Trumpet und Rain Viola lösen nicht aus, wenn sie statt in die Ablage auf die Hand gehen (Shu'Chaku; Spirit of the Shattered Trident, auch wenn der Hero fällt)
  instrumenteAufDieHand: async () => {
    const r = [];
    for (const k of ['Thunder Trumpet', 'Rain Viola']) {
      let g = await game({ heroes: [{ name: "Shu'Chaku, the Blood Moon Projection", sup: [k] }], deck: ['Heal'] }, {}, { phase: 2 }); g.on(/Chaku/, 'equip-0-0-0', { kind: 'target' }); await g.heroFx(0, 0); r.push([g.ps[0].hand.includes(k), zahl(g, new RegExp(k + ' \\|')), g.hp(1, 0)]);
      g = await game({ hand: [BIRD, BIRD], deck: ['Heal'], heroes: [{ hp: 50, maxHp: 400, sup: [k] }, { sup: ['Spirit of the Shattered Trident'] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 }); g.on(/Fireball/, ['hero-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([g.ps[0].hand, g.hp(1, 0)]); }
    return r;
  },
  // The White Eye fragt auch, wenn ein Flächen-Spell genau 1 Ziel trifft; bei zwei Zielen nicht
  whiteEyeFlaeche: async () => {
    const r = [];
    for (const [c, opp] of [['Boiling Oil', [{}, null, null]], ['Iceage', [{}, null, null]], ['Butterfly Cloud', [{}, null, null]], ['Chain Lightning', [{}, null, null]], ['Boiling Oil', [{}, {}, null]], ['Boiling Oil', [{ sup: ['Cannon Tower'] }, null, null]]]) {
      const g = await game({ hand: [c], heroes: [{ abil: [DM, DE, MA], sup: ['The White Eye'] }] }, { hand: [BIRD, BIRD, BIRD], heroes: opp }, { phase: 3 }); await g.play(0, c, { hero: 0 }); r.push([c, zahl(g, /White Eye/), g.ps[1].hand.length]); }
    return r;
  },
  // Missing People, Sculpture Theft und Gold Trap melden den Abgang allen: Non-Fungible Monkee zahlt 4 Gold, Blood Moon under the Sea trifft, Elven Rider wird angeboten
  abgangFuerAlle: async () => {
    const r = [], NF = 'Non-Fungible Monkee';
    let g = await game({ hand: ['Missing People'], heroes: [{ abil: [DE], sup: [NF] }] }, { hand: ['Elven Rider'], heroes: [{ abil: [SM], sup: ['Resilient Monkee', 'Elven Forager'] }] }, { phase: 3 }); g.on(/Missing/, 'equip-1-0-0', { kind: 'target' }); let v = g.ps[0].gold; await g.play(0, 'Missing People', { hero: 0 }); r.push(g.ps[0].gold - v);
    g = await game({ hand: ['Missing People'], heroes: [{ abil: [DE] }] }, { hand: ['Elven Rider'], heroes: [{ abil: [SM], sup: ['Elven Forager'] }] }, { phase: 3 }); g.on(/Missing/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Missing People', { hero: 0 }); r.push(g.sup(1)[0][0]);
    g = await game({ hand: ['Sculpture Theft', 'Icy Grave'], heroes: [{ abil: [DM, DE, MA], sup: [NF, 'Blood Moon under the Sea', 'Resilient Monkee'] }] }, {}, { phase: 3 }); g.on(/Icy/, 'equip-0-0-2', { kind: 'target' }).on(/Blood Moon/, 'hero-1-0', { kind: 'target' }); v = g.ps[0].gold; await g.play(0, 'Icy Grave', { hero: 0 }); r.push([g.ps[0].hand.includes('Resilient Monkee'), g.ps[0].gold - v, g.hp(1, 0)]);
    return r;
  },
  // Future Tech Weathercock wird angeboten, sobald weitere Ziele feststehen: Ricochet, zweites Ziel von Andras und Bartas, Definitely not Andras; beim ersten Ziel von Andras und bei Einzelzielen nicht
  weathercock: async () => {
    const r = [], W = 'Future Tech Weathercock';
    for (const [held, c, erst] of [['Gon, the Frostbringer', 'Ricochet', 0], ['Gon, the Frostbringer', 'Ricochet', 1], ['Andras, the Human Weapon', 'Quick Attack', 1], ['Andras, the Human Weapon', 'Quick Attack', 0], ['Bomb Berserker Bartas', 'Burning Finger', 1], ['Definitely not Andras, the Human Weapon', 'Quick Attack', 0], ['Gon, the Frostbringer', 'Quick Attack', 0]]) {
      const g = await game({ hand: [c], heroes: [{ name: held, atk: 100, abil: [KF, DM, MA] }] }, { discard: [W], heroes: [{ sup: [W] }] }, { phase: 3 }); let n = 0;
      g.on(/./, (p) => { const z = p.validTargets.filter(t => !t.ineligible), w = `hero-1-${n++ === 0 ? erst : 0}`; return [(z.find(t => t.id === w) || z[0]).id]; }, { kind: 'target', always: true }); await g.play(0, c, { hero: 0 }); r.push([held.slice(0, 10), erst, zahl(g, /Weathercock/), g.hp(1, 0)]); }
    return r;
  },
  // Lunatic Cycle - New Moon: „that card's Cost becomes 4" wird von Rusting Crystal verdoppelt (8), nicht der gedruckte Preis
  newMoon: async () => {
    const r = [];
    for (const kr of [[], ['Rusting Crystal']]) { const g = await game({ hand: [BIRD, ...kr], deck: ['Lunatic Cycle - Crescent Moon'], gold: 40, heroes: [{ sup: ['Lunatic Cycle - New Moon'] }] }, {}, { phase: 2 }); g.on(/New Moon/, BIRD, { kind: 'pickHandCard' });
      await g.equip(0, 0, 0); const v = g.ps[0].gold; r.push([g.ps[0].hand, await g.play(0, 'Lunatic Cycle - Crescent Moon', { hero: 0, slot: 1 }), v - g.ps[0].gold]); }
    return r;
  },
  // Crocodile Race Boat zählt jedes Ziel, das sein Hero in diesem Zug besiegt hat, auch die vor dem Anlegen
  crocodile: async () => {
    const r = [];
    for (const vorher of [2, 3]) { const g = await game({ hand: ['Crocodile Race Boat'], gold: 40, heroes: [{}] }, { heroes: [{ sup: [BIRD, BIRD, BIRD] }, { sup: [BIRD, BIRD] }] }, { phase: 2 }); const q = { name: 'Fireball', owner: 0, controller: 0, heroIdx: 0, heroOwner: 0 };
      const kill = async (hi, s) => { await g.run(g.e.actionDealCreatureDamage(q, g.inst(1, hi, s), 500, 'destruction_spell', { sourceOwner: 0 })); await g.settle(); };
      for (let i = 0; i < vorher; i++) await kill(0, i); await g.play(0, 'Crocodile Race Boat', { hero: 0, slot: 0 }); await kill(1, 0); r.push([vorher, zahl(g, /Crocodile/) > 0, !!g.ps[0].actionLocked]); }
    return r;
  },
  // Phalanx Pike: Attacks des Trägers lösen gar keine Surprises aus, auch nicht die eigene Aquatic Spear; Heart-Shaped Bow hält nur die des Gegners auf
  phalanx: async () => {
    const r = [];
    for (const k of ['', 'Phalanx Pike', 'Heart-Shaped Bow, the Final Proof of Cuteness']) { const g = await game({ gold: 40, hand: ['Quick Attack', ...(k ? [k] : [])], heroes: [{ atk: 50, abil: [KF] }, { sur: 'Aquatic Spear', abil: [DM] }] }, {}, { phase: 2 }); if (k) await g.play(0, k, { hero: 0, slot: 0 }); await g.phase(3); g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([k, zahl(g, /Aquatic Spear/) > 0, g.hp(1, 0)]); }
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
