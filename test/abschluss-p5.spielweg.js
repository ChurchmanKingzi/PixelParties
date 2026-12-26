'use strict';
// Hilfsprozess zu `abschluss-p5.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Infected Squirrel sperrt, sobald die eingetauschte Creature liegt: Deepsea Bats beschwört nichts mehr, bei einem früher beschworenen Squirrel schon
  squirrelBats: async () => {
    const r = [];
    for (const frisch of [true, false]) {
      const g = await game({ hand: ['Deepsea Bats', ...(frisch ? ['Infected Squirrel'] : [])], discard: ['Deepsea Pirate'], heroes: [{ abil: [SM], sup: frisch ? [] : ['Infected Squirrel'] }] }, {}, { phase: 3 });
      if (frisch) await g.play(0, 'Infected Squirrel', { hero: 0, slot: 0 });
      const vor = g.prompts.length; r.push(await g.play(0, 'Deepsea Bats', { hero: 0, slot: 0 }), g.sup(0)[0], g.prompts.length - vor, !!g.ps[0].summonLocked);
    }
    return r;
  },
  // „You cannot summon Creatures for the rest of the turn afterwards" sperrt schon den Einsatz-Effekt der gelegten Creature (Living Illusion, Create Illusion, Staff of Illusions, Lone Survivor)
  sperreSofort: async () => {
    const r = [];
    for (const [k, seite] of [['Living Illusion', 'deck'], ['Create Illusion', 'deck'], ['Staff of Illusions', 'deck'], ['Lone Survivor', 'discard']]) {
      const g = await game({ hand: [k, 'Bird'], [seite]: ['Cloudy Slime'], gold: 40, heroes: [{ abil: [MA, SM] }] }, {}, { phase: k === 'Staff of Illusions' || k === 'Lone Survivor' ? 2 : 3 });
      g.on(/./, 'Cloudy Slime', { kind: 'cardGallery' });
      r.push(await g.play(0, k, { hero: 0 }), g.sup(0).flat().filter(Boolean), g.ps[0].summonLocked);
    }
    return r;
  },
  // Hat of Madness und Summoning Circle: nur ein „place", das von dem Hero selbst ausgeht (Barker, Argos, Klaus, Damus, Biomancy, Spell „into the user's Support Zone"), zählt als seine Beschwörung
  vonHeld: async () => {
    const r = {}, EQ = ['Hat of Madness', 'Summoning Circle'], R3 = Array(3).fill('Archer');
    const lauf = async (k, held, a, tu, o = {}) => {
      const g = await game({ ...a, hand: [...(a.hand || []), ...R3], heroes: [{ sup: EQ, ...held }, ...(a.neben || [])] }, {}, { phase: 2, ...o });
      g.on(/Hat of Madness/, (ep) => { const i = g.ps[0].hand.indexOf('Archer'); return { cardName: 'Archer', handIndex: i }; }, { p: 0, always: true });
      await tu(g); const c = g.e.cardInstances.filter(i => i.zone === 'support' && i.owner === 0 && !EQ.includes(i.name) && i.name !== 'Pollution Token').map(i => [i.name, i.counters.maxHp || 'Grundwert', i.heroIdx]);
      r[k] = [c, g.ps[1].hand.filter(n => n === 'Archer').length];
    };
    await lauf('Handspiel', { abil: [SM] }, { hand: [BIRD] }, g => g.play(0, BIRD, { hero: 0, slot: 2 }), { phase: 3 });
    await lauf('Deepsea-Tausch', { sup: [...EQ, 'Deepsea Mummy'] }, { hand: ['Deepsea Pirate'] }, g => g.play(0, 'Deepsea Pirate', { hero: 0, slot: 2 }));
    await lauf('Cloudy Slime', {}, { hand: ['Cloudy Slime', BIRD], neben: [{ abil: [SM], sup: ['', BIRD, BIRD] }] }, g => { g.on(/which|Place|zone/i, { heroIdx: 0, slotIdx: 2, owner: 0 }, { kind: 'zonePick' }); return g.play(0, 'Cloudy Slime', { hero: 1, slot: 0 }); }, { phase: 3 });
    await lauf('Argos', { name: 'Argos, the Eye of the Cosmos' }, { deck: ['Gatherer from the Cosmic Depths'] }, async g => { g.ps[0].heroes[0]._changeCounters = 2; await g.settle(); await g.heroFx(0, 0); });
    await lauf('Klaus', { name: 'Klaus, the Cult Leader', abil: [DE] }, { hand: ['Venom Infusion', BIRD] }, g => g.play(0, 'Venom Infusion', { hero: 0 }), { phase: 3 });
    await lauf('Living Illusion', { abil: [MA, SM] }, { hand: ['Living Illusion'], deck: [BIRD], neben: [{}] }, g => g.play(0, 'Living Illusion', { hero: 0 }), { phase: 3 });
    await lauf('Damus', { name: 'Damus, the Prophet of Apocalypse' }, { hand: ['Ifrit'], neben: [{}] }, g => { g.on(/./, { heroIdx: 1, slotIdx: 0, owner: 0 }, { kind: 'zonePick' }); return g.heroFx(0, 0); });
    await lauf('Biomancy', { abil: [['Biomancy']] }, { potions: [], hand: ['Healing Potion'] }, g => { g.ps[0].heroes[0].hp = 200; g.on(/Healing Potion/, 'hero-0-0', { kind: 'target' }); return g.play(0, 'Healing Potion'); });
    return r;
  },
  // Cute Wings: nur Creatures, die dieser Hero mit angelegten Wings beschworen hat, zählen als „Cute" (Pink Sky verschont sie) — nicht vorher Beschworenes, Getauschtes oder Hineingelegtes; auch gestohlen bleiben sie es
  wings: async () => {
    const r = {}, neg = (i) => !!i.counters.negated;
    const g = await game({ hand: ['Cute Wings', BIRD, 'Deepsea Pirate', 'Pink Sky'], gold: 50, heroes: [{ abil: [SM], sup: ['Deepsea Mummy'] }, { sup: [] }] }, { heroes: [{}] }, { phase: 2 });
    await g.play(0, 'Cute Wings', { hero: 0, slot: 1 }); await g.phase(3); await g.play(0, BIRD, { hero: 0, slot: 2 }); await g.phase(4);
    r.vorher = require('../cards/effects/_cute-shared').isCuteCreatureInst(g.e, g.inst(0, 0, 0));
    await g.play(0, 'Deepsea Pirate', { hero: 0, slot: 0 });
    const vogel = g.inst(0, 0, 2); await g.run(g.e.actionTransferCreature(vogel, 1, 0, 0, {})); await g.settle();
    await g.play(0, 'Pink Sky'); r.pirat = neg(g.inst(0, 0, 0)); r.vogel = [vogel.name, g.sup(1)[0][0], neg(vogel)]; return r;
  },
  // Orthos und Maho: eine Creature, die ein fremder Effekt in ihre Zone legt (Loyal Rottweiler), haben sie nicht beschworen; ein „place" ihres eigenen Spells/ihrer eigenen Attack schon
  orthosMaho: async () => {
    const r = [], O = 'Orthos, the Loyal Guard Dog', M = 'Maho, the Cute Magical Girl';
    for (const wie of ['Rottweiler', 'Hand', 'Forceful Revival']) {
      const g = await game({ hand: ['Loyal Pinpom', ...(wie === 'Hand' ? ['Loyal Beagle'] : wie === 'Rottweiler' ? [] : [wie])], deck: ['Loyal Beagle'], discard: ['Loyal Beagle'], heroes: [{ name: O, abil: [SM, KF], sup: wie === 'Rottweiler' ? ['Loyal Rottweiler'] : [] }] }, {}, { phase: wie === 'Rottweiler' ? 2 : 3 });
      if (wie === 'Rottweiler') await g.creature(0, 0, 0); else await g.play(0, wie === 'Hand' ? 'Loyal Beagle' : wie, { hero: 0 });
      r.push([wie, g.sup(0)[0].filter(n => /Loyal/.test(n)).length]);
    }
    for (const wie of ['Living Illusion', 'Rottweiler']) {
      const g = await game({ hand: ['Living Illusion'], deck: ['Loyal Beagle', 'Frost Breaker'], heroes: [{ name: M, abil: [SM, MA], sup: wie === 'Rottweiler' ? ['Loyal Rottweiler'] : [] }] }, {}, { phase: wie === 'Rottweiler' ? 2 : 3 });
      if (wie === 'Rottweiler') await g.creature(0, 0, 0); else await g.play(0, wie, { hero: 0 }); r.push([M, wie, zahl(g, /Maho/) > 0]);
    }
    return r;
  },
  // Blackport Soldier #55 und Umleiter: Johanna, Bubbles und Prophecy of Tempeste nehmen den Schaden zusätzlich, die unbeeinflusste Creature trotzdem den vollen; Cool Rescuer Monia schützt sie nicht, Mean Cute Cat hat kein Umlenkungsziel (Entscheidung 260)
  umleiter: async () => {
    const r = {}, G = 'Dark Deepsea God';
    for (const wer of ['Johanna, Crusader of Light', 'Bubbles, the Bouncy Bunny', 'Mean Cute Cat', 'Prophecy of Tempeste', 'Cool Rescuer Monia']) for (const s of ['Blackport Soldier #55', BIRD]) {
      const held = /,|Monia/.test(wer);
      const g = await game({ hand: ['Archer', 'Archer'], heroes: [{ ...(held ? { name: wer } : {}), sup: held ? [] : [wer, wer === 'Mean Cute Cat' ? G : ''] }, { sup: [G, s] }] }, { hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      if (wer === 'Cool Rescuer Monia') g.gs.heroFlags = { '0-0': { ...g.gs.heroFlags?.['0-0'], moniaProtection: true } };
      g.on(/Icebolt/, 'equip-0-1-0', { kind: 'target', p: 1 }); const hp0 = g.hp(0, 0); await g.play(1, 'Icebolt', { hero: 0 });
      r[`${wer} / ${s}`] = [g.hp(0, 1, 0), hp0 - g.hp(0, 0), held ? null : g.hp(0, 0, 1), zahl(g, new RegExp(wer.split(',')[0])) > 0];
    }
    return r;
  },
  // Wolflesia wirkt auch unter einem besiegten Hero, je Zug neu; genauso Demon's Gate und Skeleton Priest
  wolflesiaTot: async () => {
    const r = [], W = 'Wolflesia, the Canine Flower';
    const g = await game({ hand: ['Heal', 'Heal', 'Venom Infusion', 'Reincarnation'], deck: ['Rafflesia, the Poison Princess'], heroes: [{ sup: [W] }, { hp: 100, maxHp: 400 }, {}] }, {}, { phase: 2 });
    await g.creature(0, 0, 0); g.ps[0].heroes[0].hp = 0; await g.settle(); const id = g.inst(0, 0, 0).id;
    g.on(/Heal/, ['hero-0-1'], { kind: 'target', always: true }); r.push(g.state[0].creatureSpellCasters.map(c => c.eligibleHandCards), await g.play(0, 'Heal', { hero: 0, viaCreatureInstId: id }), g.hp(0, 1), g.gs.currentPhase);
    await g.end(); await g.end(); r.push(g.state[0].creatureSpellCasters.map(c => c.eligibleHandCards), await g.play(0, 'Heal', { hero: 0, viaCreatureInstId: id }), g.hp(0, 1), g.gs.currentPhase);
    for (const [c, s, o] of [["Demon's Gate", 'Burning Finger', {}], ['Skeleton Priest', '', { discard: ['Burning Finger'] }]]) {
      const h = await game({ hand: s ? [s] : [], ...o, heroes: [{ hp: 0, maxHp: 400, sup: [c] }, {}] }, {}, { phase: 2 }); r.push([c, await h.creature(0, 0, 0), h.hp(1, 0), h.ps[0].hand.includes(s)]);
    }
    return r;
  },
  // Betäubt Salt Grappler im selben Schlag eine andere Salt-Creature, löst deren Effekt nicht mehr aus (Salt Shark, Salt Worm); trifft er etwas anderes, schon
  saltStun: async () => {
    const r = [];
    for (const c of ['Salt Shark', 'Salt Worm']) for (const ziel of ['equip-0-0-1', 'hero-1-2']) {
      const g = await game({ heroes: [{ sup: ['Salt Grappler', c] }] }, { hand: ['Butterfly Cloud', BIRD], heroes: [{ abil: [MA, SU, DM, DE] }] }, { active: 1, phase: 3 });
      g.on(/Salt Grappler/, ziel, { kind: 'target' }); g.on(/Salt Shark/, 'hero-1-1', { kind: 'target' });
      await g.play(1, 'Butterfly Cloud', { hero: 0 }); r.push([c, ziel, !!g.inst(0, 0, 1).counters.stunned, g.hp(1, 1), g.ps[1].hand.length]);
    }
    return r;
  },
  // Undurdle holt jede im selben Schlag gefallene Creature, auch rechts von sich oder unter einem anderen Hero — nur sich selbst nicht
  undurdle: async () => {
    const r = [], P = 'Deepsea Pirate';
    for (const heroes of [[{ sup: ['Undurdle', P] }], [{ sup: [P, 'Undurdle'] }], [{ sup: ['Undurdle'] }, { sup: [P] }], [{ sup: ['Undurdle', 'Undurdle'] }]]) {
      const g = await game({ heroes }, { hand: ['Butterfly Cloud'], heroes: [{ abil: [MA, SU, DM, DE] }] }, { active: 1, phase: 3 }); let k = null;
      g.on(/Undurdle/, (ep) => { k = ep.cards.map(c => c.name); return { cardName: k[0], source: 'discard' }; }, { kind: 'cardGallery', always: true });
      await g.play(1, 'Butterfly Cloud', { hero: 0 }); r.push([k, g.sup(0).flat().filter(Boolean), g.ps[0].discardPile.filter(n => n !== 'Quick Attack')]);
    }
    return r;
  },
  // Waflav: jede Form darf auch auf sich selbst gelegt werden (Stormkissed auf Stormkissed) und wird dafür angeboten
  waflavGleich: async () => {
    const S = 'Stormkissed Waflav', { getEvo, setEvo, refreshAscensionTargets } = require('../cards/effects/_waflav-shared');
    const g = await game({ hand: [S, S], heroes: [{ name: 'Waflav, the Metamorphing Monstrosity' }] }, {}, { phase: 2 }), h = () => g.ps[0].heroes[0];
    setEvo(h(), 1); refreshAscensionTargets(g.e, 0); const r = [[...h().ascensionTargets]];
    await g.play(0, S, { hero: 0 }); r.push(h().name, getEvo(h()), (h().ascensionTargets || []).includes(S)); await g.play(0, S, { hero: 0 }); r.push(h().name, getEvo(h()), g.ps[0].hand.filter(n => n === S).length);
    return r;
  },
  // Trial of Coolness auf der letzten Puppet: sie kehrt sofort zurück und Tri Fecta bleibt am Leben; ohne die Trial oder bei gelöschter Rückkehr fällt er
  puppetTrial: async () => {
    const r = [], TF = 'Tri Fecta, the Puppet Master', B = 'Creative Puppet Brammi';
    for (const karte of ['Trial of Coolness', '']) {
      const g = await game({ hand: karte ? [karte] : [], heroes: [{ name: TF, sup: [B] }, { abil: [SM] }] }, { hand: ['Sun Beam'], heroes: [{ abil: [DM, DE, SU] }] }, { phase: 3 });
      if (karte) { g.on(/Trial of Coolness/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, karte, { hero: 1 }); }
      await g.end(); await g.phase(3); g.on(/Sun Beam|Send/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Sun Beam', { hero: 0 });
      r.push([karte, g.hp(0, 0), g.sup(0)[0].filter(Boolean)]);
    }
    return r;
  },
  // Tri Fecta besiegt: seine Puppets bleiben liegen, sind aber für nichts mehr wählbar; wiederbelebt sind sie es wieder
  puppetsTot: async () => {
    const r = [], TF = 'Tri Fecta, the Puppet Master', P = ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'], ids = (g, re) => g.prompts.filter(p => p.kind === 'target' && re.test(p.title)).map(p => p.pt.validTargets.filter(t => t.id.startsWith('equip-0-0') && !t.ineligible).length);
    for (const hp of [0, 400]) {
      const g = await game({ heroes: [{ name: TF, hp, maxHp: 400, sup: P }] }, { hand: ['Icebolt', 'Sun Beam'], heroes: [{ abil: [DM, DE, SU] }, { abil: [DM, DE, SU] }] }, { active: 1, phase: 3 });
      await g.play(1, 'Icebolt', { hero: 0 }); r.push([hp, 'Icebolt', ids(g, /Icebolt/)]);
      const h = await game({ heroes: [{ name: TF, hp, maxHp: 400, sup: P }, { sup: ['Glass Sword'] }] }, { hand: ['Sun Beam'], heroes: [{ abil: [DM, DE, SU] }] }, { active: 1, phase: 3 });
      await h.play(1, 'Sun Beam', { hero: 0 }); r.push(['Sun Beam', ids(h, /Sun Beam/), h.sup(0)[0].filter(Boolean).length]);
    }
    return r;
  },
  // Marianne: steht für die Creature auch eine andere Action bereit (Hauptaktion, von sich aus freie Beschwörung, Cute Crown), wählt der Spieler; Abbruch lässt die Karte auf der Hand, ohne Alternative keine Frage
  marianneWahl: async () => {
    const r = [], M = 'Marianne, the Cocky Caretaker', G = 'Aggressive Town Guard', C = 'Cute Phoenix';
    for (const [phase, karte, w, sup] of [[3, BIRD, 'andere'], [3, BIRD, 'gewaehrung'], [3, BIRD, null], [2, BIRD, 'andere'], [2, G, 'andere'], [2, G, 'gewaehrung'], [2, C, 'andere', ['Cute Crown']]]) {
      const g = await game({ hand: [karte, BIRD], heroes: [{ name: M, abil: [SM], sup: sup || [] }] }, {}, { phase });
      g.on(/Marianne/, w ? { optionId: w } : { cancelled: true }, { p: 0, kind: 'optionPicker', always: true }); const s = sup ? 1 : 0;
      const a = await g.play(0, karte, { hero: 0, slot: s }), i = g.inst(0, 0, s), frage = zahl(g, /Marianne/);
      const p = g.gs.currentPhase, b = karte === C ? null : await g.play(0, BIRD, { hero: 0, slot: 2 }), j = g.inst(0, 0, 2);
      r.push([phase, karte, w, frage, a, i ? [!!i.counters.poisoned, !!i.counters.negated] : null, p, b, j ? !!j.counters.poisoned : null]);
    }
    return r;
  },
  // White Sacrificial Bull ist bei „choose a Hero" wählbar, wo der Effekt an ihm etwas bewirkt (Schaden, Heilung, Status, HP, Niederlage, Kontrolle); Elixir of Strength bietet ihn nicht an
  bull: async () => {
    const r = {}, B = 'White Sacrificial Bull', FE = 'equip-1-1-0', ME = 'equip-0-1-0';
    const lauf = async (k, art, o = {}) => {
      const ziel = o.eigen ? ME : FE, seite = o.eigen ? 0 : 1;
      const g = await game({ gold: 40, hand: art === 'e' ? [] : [k, ...(o.hand || [])], deck: ['Fireball', 'Venom Infusion', BIRD], discard: ['Future Tech Gun'], heroes: [{ abil: [SU, DE, KF], sup: art === 'e' ? [k] : [] }, { sup: o.eigen ? [B] : [], ...(o.tot ? { hp: 0 } : {}) }, {}] },
        { heroes: [{}, { sup: o.eigen ? [] : [B, BIRD] }, {}] }, { phase: art === 's' ? 3 : 2 });
      const inst = g.inst(seite, 1, 0); if (o.hp) inst.counters.currentHp = o.hp;
      let da = false; g.on(new RegExp(k.split(' ')[0]), (pt) => { da = da || pt.validTargets.some(t => t.id === ziel && !t.ineligible); return da ? [ziel] : [pt.validTargets.find(t => !t.ineligible).id]; }, { kind: 'target', always: true });
      const a = art === 'e' ? await g.creature(0, 0, 0) : art === 'h' ? await g.handFx(0, k) : await g.play(0, k, { hero: 0 });
      const c = inst.counters; r[k] = [da, a, g.sup(seite)[1][0] === B ? [c.currentHp ?? 100, c.maxHp ?? 100, ['stunned', 'burned', 'poisoned', 'frozen'].filter(s => c[s]).join(), g.e.kontrolleurVon(inst)] : 'weg', seite ? g.hp(1, 1, 1) : null];
    };
    await lauf('Cavalry', 'e'); await lauf('Lamenting Knight', 'e', { eigen: 1, hp: 10 }); await lauf('Off with His Head!', 's', { tot: 1 }); await lauf('Whirlwind Strike', 's');
    await lauf('Angry Cheese', 'a', { eigen: 1 }); await lauf('Sickly Cheese', 'a', { eigen: 1 }); await lauf('Magic Cobalt', 'a', { eigen: 1, hp: 10 }); await lauf('Magic Ruby', 'a'); await lauf('Golden Apple', 'a');
    await lauf('Future Tech Doping', 'a', { eigen: 1 }); await lauf('Petrifying Potion', 'a'); await lauf('Luna Kiai', 'h', { eigen: 1 }); await lauf('Mana Absorbing Crystal', 'h', { eigen: 1 });
    await lauf('Elixir of Strength', 'a', { eigen: 1 });
    { const g = await game({ hand: ['Torchure'], heroes: [{ abil: [MA] }, { sup: [B] }] }, {}, { phase: 3 }); g.on(/Torchure/, ['equip-0-1-0'], { kind: 'target' }); await g.play(0, 'Torchure', { hero: 0 }); const c = g.inst(0, 1, 0).counters, n = c.poisonStacks || 0; c.maxHp = c.currentHp = 300;
      await g.end(); await g.end(); await g.phase(3); r.Torchure = [n, g.ps[0]._bonusMainActions || 0]; }
    { const g = await game({ hand: ['Waitress'], heroes: [{ abil: [SM] }, { sup: [B] }] }, {}, { phase: 2 }); g.inst(0, 1, 0).counters.burned = 1; g.on(/Waitress/, ['equip-0-1-0'], { kind: 'target' }); g.on(/Waitress/, (pt) => ({ ...pt.zones[0] }), { kind: 'zonePick' });
      const ok = await g.play(0, 'Waitress', { hero: 0, slot: 0 }); r.Waitress = [ok, g.sup(0)[0][0], !!g.inst(0, 1, 0).counters.burned]; }
    { const g = await game({ hand: ['Serpentous Demon'], deck: ['Hydrogen Demon'], heroes: [{ abil: [SM, DE] }] }, { heroes: [{ sup: [B] }] }, { phase: 3 }); await g.play(0, 'Serpentous Demon', { hero: 0, slot: 0 });
      g.on(/Hydrogen/, ['equip-1-0-0'], { kind: 'target' }); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0), { sourceOwner: 1 })); await g.settle(); r['Hydrogen Demon'] = [g.sup(0)[0][0], !!g.inst(1, 0, 0).counters.frozen]; }
    { const g = await game({ area: 'The Sixth Circle of Hell', heroes: [{ sup: ['Hammer Skeleton'] }] }, { heroes: [{ sup: [B] }] }, { phase: 2 }); g.on(/Hammer/, (pt) => [pt.validTargets.find(t => /Sixth/.test(t.cardName)).id], { kind: 'target' }); g.on(/Sixth/, ['equip-1-0-0'], { kind: 'target' });
      await g.creature(0, 0, 0); r['The Sixth Circle of Hell'] = [zahl(g, /Sixth/), g.e.kontrolleurVon(g.inst(1, 0, 0))]; await g.end(); r['The Sixth Circle of Hell'].push(g.e.kontrolleurVon(g.inst(1, 0, 0))); }
    { const g = await game({ heroes: [{ sup: ['Heirloom Flower Rose'] }, { sup: [B] }] }, { hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 }); g.inst(0, 0, 0).counters.bloomCounter = 3; g.inst(0, 1, 0).counters.currentHp = 10; await g.settle();
      g.on(/Icebolt/, 'hero-0-0', { kind: 'target' }); g.on(/Heirloom/, ['equip-0-1-0'], { kind: 'target' }); await g.play(1, 'Icebolt', { hero: 0 }); r['Heirloom Flower Rose'] = [g.inst(0, 1, 0).counters.currentHp, g.sup(0)[0][0]]; }
    return r;
  },
  // Ushabti of the Great Pharaoh gibt die eingelagerte Creature nur in der Main Phase frei: in der Action Phase nicht angeboten und abgelehnt, in Main Phase 1 und 2 schon
  ushabtiPhase: async () => {
    // der echte Handler-Rumpf aus server.js
    const pfad = require('path').join(__dirname, '..', 'server.js'), req = require('module').createRequire(pfad), src = require('fs').readFileSync(pfad, 'utf8'), a = src.indexOf('async (', src.indexOf("socket.on('summon_ushabti', async (")), H = req('./server.js').skillTestHandlers;
    const holen = async (g) => { const f = new Function('rooms', 'currentUser', 'require', 'sendGameState', 'sendSpectatorGameState', 'roomPlayerCount', 'getCardDB', 'return ' + src.slice(a, src.indexOf('\n  });', a)) + '\n  }')(new Map([[g.room.id, g.room]]), { userId: g.ps[0].userId }, req, H.sendGameState, H.sendSpectatorGameState, () => 2, () => g.e._getCardDB()); await g.run(f({ roomId: g.room.id, heroIdx: 0 })); await g.settle(); };
    const r = {};
    for (const phase of [2, 3, 4]) { const g = await game({ hand: ['Ushabti of the Great Pharaoh'], gold: 60, heroes: [{ abil: [SM], sup: [BIRD] }] }, {}, { phase: 2 });
      g.on(/Ushabti/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, 'Ushabti of the Great Pharaoh'); await g.end(); await g.end();
      g.gs.currentPhase = phase; g.e.sync(); await g.settle(); const an = (g.state[0].ushabtiSummonable || []).length; await holen(g); r[phase] = [an, g.sup(0)[0].filter(Boolean).length]; }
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
