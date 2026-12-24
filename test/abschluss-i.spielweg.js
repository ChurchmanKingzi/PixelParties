'use strict';
// Hilfsprozess zu `abschluss-i.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Castling mit beschworener „of Kings"-Creature schützt den Hero auch vor Creature-Effekten, Artifacts und Heldeneffekten — die Zusatzbeschwörung beendet den Schutz nicht mehr
  rochadeKoenig: async () => {
    const r = [];
    for (const [k, art] of [['Haressassin', 'creature'], ['Skeleton Death Knight', 'creature'], ['Golden Apple', 'karte'], ['Magic Ruby', 'karte'], ['Alice, the Puppeteer Girl', 'hero'], ['Fireball', 'karte']]) {
      const g = await game({ hand: art === 'karte' ? [k] : [], gold: 30, heroes: [{ name: art === 'hero' ? k : undefined, abil: [DM, SM], sup: art === 'creature' ? [k] : art === 'hero' ? [BIRD, BIRD] : [] }] }, { hand: ['Pawn of Kings [W]'], heroes: [{ hp: 300, abil: [KF, SM], sup: ['Castling'] }] }, { phase: k === 'Fireball' ? 3 : 2 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); if (art === 'creature') await g.creature(0, 0, 0); else if (art === 'hero') await g.heroFx(0, 0); else await g.play(0, k, { hero: 0 });
      const h = g.ps[1].heroes[0]; r.push([k, h.hp, Object.keys(h.statuses || {}).filter(s => h.statuses[s]), g.sup(1)[0].map(z => z[0] || '-')]); }
    return r;
  },
  // Nach einer Castling in einem Creature-Effekt ist der Hero nur gegen DIESEN Effekt geschützt: die nächste Karte trifft ihn wieder
  rochadeEnde: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM, SM], sup: ['Haressassin'] }] }, { hand: ['Pawn of Kings [W]'], heroes: [{ hp: 300, abil: [KF, SM], sup: ['Castling'] }] }, { phase: 2 });
    g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.creature(0, 0, 0); const a = g.hp(1, 0); await g.phase(3); await g.play(0, 'Fireball', { hero: 0 }); return [a, g.hp(1, 0)];
  },
  // Jump in the River: der Hero ist von ALLEN Karten unbetroffen — entfernen, übernehmen, verfluchen, Abilities nehmen, max. HP, Heilung prallen ab, solange andere Ziele da sind (allein steht er ungeschützt da)
  fluss: async () => {
    const r = [];
    for (const [k, allein] of [['Teleportation Powder'], ['Golden Apple'], ["The Master's Orders"], ['Curse'], ['Decisive Defeat'], ['Memory Wipe'], ['Life Serum'], ['Heal'], ['Disruption Ray'], ['Curse', true]]) {
      const g = await game({ hand: [k], gold: 40, heroes: [{ abil: [DM, MA, DE] }, { abil: [SU] }] }, { hand: ['Jump in the River'], heroes: [{ hp: 300, maxHp: 400, abil: [KF] }, allein ? { name: null } : {}, allein ? { name: null } : {}] }, { active: 1, phase: 4 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.end(); if (!['Teleportation Powder', 'Golden Apple', 'Life Serum'].includes(k)) await g.phase(3); await g.play(0, k, { hero: k === 'Heal' ? 1 : 0 });
      const h = g.ps[1].heroes[0]; r.push([k, !!allein, h.name, h.hp, h.maxHp, h.charmedBy ?? null, Object.keys(h.buffs || {}).filter(b => b !== 'submerged'), g.ps[1].abilityZones[0][0], g.sup(1)[0].flat()]); }
    return r;
  },
  // Deepsea Succubus und Molinda: Resistance 3, Barrier of Faith, Castling und Jump in the River halten die Übernahme auf
  uebernahme: async () => {
    const r = [], MO = 'Molinda, the Cutest Being in the Sky', RE = ['Resistance', 'Resistance', 'Resistance'];
    for (const [wer, schutz] of [['Deepsea Succubus', 'Resistance'], ['Deepsea Succubus', 'Barrier of Faith'], ['Deepsea Succubus', 'Castling'], ['Deepsea Succubus', null], [MO, 'Resistance'], [MO, 'Barrier of Faith'], [MO, null]]) {
      const g = await game({ hand: wer === MO ? [] : [wer], heroes: [{ name: wer === MO ? MO : undefined, abil: [MA, SM, DE] }] }, { hand: schutz === 'Barrier of Faith' ? [schutz] : [], heroes: [{ abil: schutz === 'Resistance' ? [RE] : [KF, SU], sup: schutz === 'Castling' ? [schutz] : [] }] }, { phase: wer === MO ? 2 : 3 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); if (wer === MO) await g.heroFx(0, 0); else await g.play(0, wer, { hero: 0, slot: 0 }); r.push([wer, schutz, g.ps[1].heroes[0].charmedBy ?? null]); }
    return r;
  },
  // Doomed Pirate: Resistance 3, Barrier of Faith und Castling lassen die Attack des Heroes, wie sie ist
  pirat: async () => {
    const r = [], K = 'Doomed Pirate';
    for (const s of ['Resistance', 'Barrier of Faith', 'Castling', null]) { const g = await game({ hand: [K], heroes: [{ abil: [SM] }] }, { hand: s === 'Barrier of Faith' ? [s] : [], heroes: [{ atk: 90, abil: s === 'Resistance' ? [[s, s, s]] : [SU, DE], sup: s === 'Castling' ? [s] : [] }] }, { phase: 3 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.play(0, K, { hero: 0, slot: 0 }); r.push([s, g.ps[1].heroes[0].atk]); }
    return r;
  },
  // Infallible Oracle Pythia: Barrier of Faith oder Castling beim Wählen heben die Prophezeiung auf — kein Plan, beim dritten Pythia Counter stirbt niemand
  orakel: async () => {
    const r = [], K = 'Infallible Oracle Pythia';
    for (const s of ['Barrier of Faith', 'Castling', null]) { const g = await game({ hand: [K], heroes: [{ abil: [SM] }] }, { hand: s === 'Barrier of Faith' ? [s] : [], heroes: [{ abil: [KF, SU], sup: s === 'Castling' ? [s] : [] }] }, { phase: 3 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.play(0, K, { hero: 0, slot: 0 }); const plan = !!g.inst(0, 0, 0)?.counters.pythiaPlan; for (let i = 0; i < 7; i++) await g.end(); r.push([s, plan, g.hp(1, 0) > 0]); }
    return r;
  },
  // Sparkfly Queen unter Sparkfly Attendant: auch Missing People, Ushabti, Rocky Slime und Disruption Ray des Gegners lassen sie unberührt (ohne Attendant wirken sie)
  koenigin: async () => {
    const r = [];
    for (const da of [1, 0]) for (const [k, h] of [['Missing People', 0], ['Ushabti of the Great Pharaoh', 0], ['Rocky Slime', 1], ['Disruption Ray', 0]]) {
      const g = await game({ hand: [k], heroes: [{ abil: [DE, DM, MA] }, { abil: [SM] }] }, { heroes: [{ abil: [SM], sup: ['Sparkfly Queen'] }, { abil: [SM], sup: da ? ['Sparkfly Attendant'] : [] }] }, { phase: k.startsWith('Ushabti') ? 2 : 3 });
      g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); const v = g.inst(1, 0, 0), lv = g.e.kreaturLevelJetzt(v); await g.play(0, k, { hero: h, slot: 0 }); const n = g.inst(1, 0, 0);
      r.push([k, !!da, n === v && n?.zone === 'support' && g.e.kreaturLevelJetzt(n) === lv && !n.counters.buffs?.disrupted]); }
    return r;
  },
  // Unguarded Gate wird auch gegen Cybug LADYBUG, Enhanced Guard Dog, Guardian of Teocuilatl und True Fairy Crestina angeboten und hebt deren Negation auf; Stubborn Getaway gegen Enhanced Guard Dog
  tor: async () => {
    const r = [], TH = x3('Thieving'), CR = 'True Fairy Crestina, the Primordial Goddess';
    let g = await game({ hand: ['Unguarded Gate'], heroes: [{ abil: [TH, DM] }, { abil: [MA] }] }, { gold: 20, deck: ['Magic Amethyst'], heroes: [{ abil: [SM], sur: 'Cybug LADYBUG' }] }, { phase: 2 }); await g.freeAbility(0, 0, 0); r.push(['LADYBUG', zahl(g, /Unguarded/) > 0, g.ps[1].gold < 20]);
    for (const K of ['Unguarded Gate', 'Stubborn Getaway']) { g = await game({ hand: [K, 'Overheat', BIRD], heroes: [{ abil: [DE, DM, MA] }] }, { hand: ['Enhanced Guard Dog'], heroes: [{ abil: [SM] }, { sup: ['Club of Gobbo'] }] }, { phase: 3 }); g.on(/./, ['equip-1-1-0'], { kind: 'target', p: 0, always: true });
      await g.play(0, 'Overheat', { hero: 0 }); r.push(['Dog', K, zahl(g, new RegExp(K)) > 0, g.sup(1)[1][0], g.ps[1].discardPile]); }
    g = await game({ hand: ['Unguarded Gate', 'Heal', 'Heal', 'Heal', 'Pressure Projectile'], heroes: [{ abil: [DM, MA] }] }, { area: 'Slippery Ice', heroes: [{}, { sup: ['Guardian of Teocuilatl'] }] }, { phase: 3 }); g.on(/./, (ep) => (ep.validTargets.some(t => t.id === 'hero-1-0') ? ['hero-1-0'] : 'yes'), { kind: 'target', p: 0, always: true });
    await g.play(0, 'Pressure Projectile', { hero: 0 }); r.push(['Guardian', zahl(g, /Unguarded/) > 0, g.gs.areaZones[1]]);
    g = await game({ hand: ['Attack', 'Unguarded Gate'], heroes: [{ atk: 80, abil: [KF, MA] }] }, { heroes: [{ name: CR, hp: 300 }] }, { phase: 3, mut: (g) => { g.ps[1].creationZone = [BIRD]; g.e._trackCard(BIRD, 1, 'creationZone', -1, 0); } }); g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true });
    await g.play(0, 'Attack', { hero: 0 }); r.push(['Crestina', zahl(g, /Unguarded/) > 0, g.hp(1, 0)]);
    return r;
  },
  // Stubborn Getaway wird gegen die Umleitungen von Monia Bot und Lucky Puppet Laki angeboten (die Attack trifft ihr Ziel), aber nicht, wenn das Ausspielen von Bamboo Staff negiert wird
  ausweg: async () => {
    const r = [];
    for (const [held, sup] of [['Monia Bot, the Foretold Rescuer of Coolness', []], [undefined, ['Lucky Puppet Laki']]]) { const g = await game({ hand: ['Attack', 'Stubborn Getaway'], heroes: [{ atk: 80, abil: [KF, DM] }] }, { heroes: [{ name: held, sup }, { hp: 300 }] }, { phase: 3, mut: (g) => { if (sup.length) g.ps[1].heroes.forEach(h => { h._luckCounter = 1; }); } });
      g.on(/./, ['hero-1-1'], { kind: 'target', p: 0, always: true }); await g.play(0, 'Attack', { hero: 0 }); r.push([zahl(g, /Stubborn/) > 0, g.hp(1, 1)]); }
    const g = await game({ hand: ['Bamboo Staff', 'Stubborn Getaway'], gold: 30, heroes: [{ abil: [DM, KF] }] }, { hand: ['Rusty Touch'], heroes: [{ abil: [DE, MA] }] }, { phase: 2 }); await g.play(0, 'Bamboo Staff', { hero: 0, slot: 0 }); r.push([zahl(g, /Rusty/) > 0, zahl(g, /Stubborn/)]);
    return r;
  },
  // Booby Trap gilt nur als Negation, wenn ihre 100 Schaden den Angreifer besiegen: Unguarded Gate und Stubborn Getaway werden bei 300 HP nicht angeboten, bei 80 HP schon
  falle: async () => {
    const r = [];
    for (const K of ['Unguarded Gate', 'Stubborn Getaway']) for (const hp of [300, 80]) { const g = await game({ hand: ['Fireball', K], heroes: [{ hp, maxHp: 400, abil: [DM, MA] }] }, { heroes: [{ hp: 300, abil: [DM], sur: 'Booby Trap' }] }, { phase: 3 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.play(0, 'Fireball', { hero: 0 }); r.push([K, hp, zahl(g, new RegExp(K)), g.hp(0, 0), g.hp(1, 0)]); }
    return r;
  },
  // Nach einem Treffer darf man mehrere Hand-Reaktionen spielen: Spiky Armor und Punch in the Box, zwei Fireshield, auch bei einer Creature; eine abgelehnte Karte wird nicht noch einmal gefragt
  nachSchaden: async () => {
    const r = [];
    for (const [hand, ziel, nein] of [[['Spiky Armor', 'Punch in the Box'], 'hero-1-0'], [['Fireshield', 'Fireshield'], 'hero-1-0'], [['Spiky Armor', 'Punch in the Box'], 'equip-1-1-0'], [['Spiky Armor', 'Punch in the Box'], 'hero-1-0', /Spiky/]]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ hp: 400, atk: 20, abil: [KF] }] }, { hand, gold: 30, heroes: [{ hp: 300, abil: [DM, MA] }, { abil: [DE], sup: ['Land Sharks'] }] }, { phase: 3 });
      g.on(/./, [ziel], { kind: 'target', p: 0, always: true }); if (nein) g.on(nein, 'no', { kind: 'confirm', always: true }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([hand, ziel, g.prompts.filter(p => p.pi === 1 && p.kind === 'confirm').map(p => p.title), g.ps[1].hand, g.hp(0, 0)]); }
    return r;
  },
  // Vor einem tödlichen Treffer: negiert Unguarded Gate das erste Escape, wird das zweite angeboten und rettet den Hero
  vorSchaden: async () => {
    const r = [];
    for (const [hand, meine, k] of [[['Escape', 'Escape', BIRD, BIRD], ['Unguarded Gate'], 'Quick Attack']]) { const g = await game({ hand: [k, ...meine], heroes: [{ atk: 100, abil: [KF, MA] }] }, { hand, heroes: [{ hp: 60, maxHp: 400, abil: [KF, MA, DE] }] }, { phase: 3 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.play(0, k, { hero: 0 }); r.push([hand[0], zahl(g, new RegExp(hand[0])), g.hp(1, 0), g.ps[1].hand.length]); }
    return r;
  },
  // Wird eine Creature besiegt, lassen sich Core Explosion UND Pawn Chain spielen, nach der letzten auch Crushing Defeat UND Zombified Assault
  gefallen: async () => {
    const r = [];
    for (const hand of [['Core Explosion', 'Pawn Chain'], ['Crushing Defeat', 'Zombified Assault']]) { const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand, deck: ['Pawn of Kings [W]', 'Archer'], heroes: [{ abil: [DM, SM, DE], sup: ['Haressassin'] }, { abil: [MA, SU, DE] }] }, { phase: 3 });
      g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); await g.play(0, 'Fireball', { hero: 0 }); r.push([hand, [...new Set(g.prompts.filter(p => p.pi === 1 && p.kind === 'confirm').map(p => p.title))], g.sup(1)[0][0]]); }
    return r;
  },
  // Soul Absorption löscht den besiegten Hero, besiegt ist er trotzdem: Looting öffnet sich, und für REVENGE!!! zählt er als Ziel
  seele: async () => {
    const r = [];
    for (const [meine, seine, ziele] of [[['Looting'], [], ['hero-1-0']], [[], ['REVENGE!!!'], ['hero-1-0', 'hero-1-1']]]) { const g = await game({ hand: ['Fireball', 'Soul Absorption', ...meine], heroes: [{ abil: [DM, DE, SU] }] }, { hand: seine, heroes: [{ hp: 100, sup: ['Club of Gobbo'] }, { hp: 100 }, { abil: [KF, DE, DM] }] }, { phase: 3 });
      g.on(/Fireball/, ziele, { kind: 'target', p: 0 }); await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /Soul Abs/), zahl(g, /Looting \||REVENGE/) > 0, g.sup(0).flat(2), g.gs.activePlayer]); }
    return r;
  },
  // Curse & Co. auf einen Hero, der nicht gewählt werden darf (Stealth, Dive Down, Invisibility): auch seine freien Support Zones sind nicht wählbar, und ein Drop darauf legt die Karte nicht dort ab
  anhang: async () => {
    const r = [], h0 = (g, k) => { const p = g.prompts.filter(p => p.kind === 'target' && p.title === k).pop(); return p ? p.ids.filter(i => /^(hero-1-0|equip-1-0-.)$/.test(i)) : null; };
    for (const k of ['Curse', 'Overheal Shock', 'Polymorph']) { const g = await game({ hand: [k], heroes: [{ abil: [DE, MA, SU] }] }, { heroes: [{ abil: [['Stealth', 'Stealth', 'Stealth']] }] }, { phase: 3 }); await g.play(0, k, { hero: 0 }); r.push([k, h0(g, k), g.sup(1)[0].flat()]); }
    let g = await game({ hand: ['Curse'], heroes: [{ abil: [DE] }] }, { hand: ['Dive Down'], area: 'Slippery Ice', heroes: [{ abil: [MA] }] }, { active: 1, phase: 4 }); await g.end(); await g.phase(3); await g.play(0, 'Curse', { hero: 0 }); r.push(['Dive Down', h0(g, 'Curse')]);
    g = await game({ hand: ['Curse'], heroes: [{ abil: [DE] }] }, { heroes: [{ abil: [x3('Stealth')] }] }, { phase: 3, mut: (g) => { g.gs._attachmentHeroIdx = 0; g.gs._attachmentZoneSlot = 1; g.gs._attachmentOwner = 1; } }); await g.play(0, 'Curse', { hero: 0 }); r.push(['Drop', h0(g, 'Curse'), g.sup(1)[0].flat()]);
    return r;
  },
  // Johanna schützt ihre Mitstreiter vor Iceage, Medusa's Curse und Poison Pollen auf jedem Platz; der Schadensschutz von Medusa's Curse gilt nur für wirklich betäubte Heroes
  johanna: async () => {
    const r = [], J = 'Johanna, Crusader of Light';
    for (const k of ['Iceage', "Medusa's Curse", 'Poison Pollen']) for (const pos of [0, 1, 2]) { const g = await game({ hand: [k], heroes: [{ abil: [DM, MA, DE] }] }, { heroes: [0, 1, 2].map(i => ({ name: i === pos ? J : undefined, st: k === 'Poison Pollen' ? { poisoned: { stacks: 1, appliedBy: 0, appliedTurn: 4 } } : undefined })) }, { phase: 3 });
      await g.play(0, k, { hero: 0 }); r.push([k, pos, g.ps[1].heroes.map(h => Object.keys(h.statuses || {}).filter(s => h.statuses[s]).join() + (h.buffs?.medusa_petrified ? '*' : ''))]); }
    return r;
  },
  // Pink Sky, Point-Blank Annihilation und Crusader's Cutlass treffen alle Creatures zugleich: Queen of Kings [B] und Board of Kings schützen auch dann, wenn sie weiter links stehen
  zugleich: async () => {
    const r = [], Q = 'Queen of Kings [B]', W = 'Pawn of Kings [W]', H = 'Haressassin';
    for (const k of ['Pink Sky']) for (const pos of [0, 2]) { const g = await game({ hand: [k], heroes: [{ abil: [DE, DM, KF] }] }, { heroes: [0, 1, 2].map(i => ({ hp: 300, sup: i === 1 ? ['Land Sharks'] : i === pos ? [Q] : [] })) }, { phase: 2 });
      g.on(/./, 'no', { p: 1, kind: 'confirm', always: true }); await g.play(0, k, { hero: 0 }); const c = g.inst(1, 1, 0)?.counters || {}; r.push([k, pos, !!(c.negated || c.nulled)]); }
    for (const sup of [[W, H, ''], [H, W, '']]) { const g = await game({ area: 'Board of Kings', heroes: [{ abil: [KF], sup }] }, { hand: ['Point-Blank Annihilation'], heroes: [{ hp: 100, abil: [DM] }] }, { phase: 2 }); g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.creature(0, 0, sup.indexOf(H)); r.push(['Point-Blank', sup[0], g.sup(0)[0].flat()]);
      const e = await game({ heroes: [{ name: 'Cecilia, the Harrowing Crusader', sup: ["Crusader's Cutlass"] }] }, { area: 'Board of Kings', heroes: [{ hp: 10 }, { sup }] }, { phase: 2 }); e.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await e.equip(0, 0, 0); r.push(['Cutlass', sup[0], e.sup(1)[1].flat()]); }
    return r;
  },
  // Ghostly Warning: der verzögert zurückkehrende Spell wird wieder von dem Hero gewirkt — ein zweites Ghostly Warning darf ihn erneut aufhalten
  geisterZwei: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: ['Ghostly Warning', 'Ghostly Warning'], heroes: [{ hp: 300, abil: [MA, DE, SU] }] }, { phase: 3 });
    g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); g.on(/Fireball/, ['hero-1-0'], { kind: 'target', always: true });
    await g.play(0, 'Fireball', { hero: 0 }); await g.end(); const a = g.ps[1].hand.filter(c => /Ghostly/.test(c)).length; await g.end(); return [a, g.ps[1].hand.filter(c => /Ghostly/.test(c)).length, g.hp(1, 0)];
  },
  // Ambush the Scout wird angeboten, sobald man sich gegen Laser Volley oder Assault for Teocuilatl für das Abwerfen entscheidet
  hinterhalt: async () => {
    const r = [], A = 'Ambush the Scout';
    let g = await game({ hand: ['Laser Volley', BIRD, BIRD, BIRD], heroes: [{ abil: [DM] }] }, { hand: [A, 'Beer', 'Archer'], heroes: [{ hp: 400, abil: [DE] }] }, { phase: 3 }); g.on(/Laser Volley/, { handIndex: 1, cardName: 'Beer' }, { kind: 'forceDiscardCancellable' }); await g.play(0, 'Laser Volley', { hero: 0 }); r.push([zahl(g, /Ambush/) > 0, g.ps[1].hand, g.ps[0].hand.length]);
    g = await game({ hand: [A, 'Beer', 'Archer'], heroes: [{ abil: [DE], sup: ['Haressassin'] }] }, { hand: [BIRD, BIRD, BIRD], heroes: [{ abil: [KF], sur: 'Assault for Teocuilatl', sup: [BIRD, BIRD] }] }, { phase: 2 }); g.on(/./, ['hero-1-1'], { kind: 'target', p: 0, always: true }); await g.creature(0, 0, 0); r.push([zahl(g, /Ambush/) > 0, g.ps[0].hand, g.ps[1].hand.length, g.sup(0)[0][0]]);
    return r;
  },
  // Enhanced Guard Dog antwortet auch, wenn Vena oder The Weather Orchestra genau eine Karte in die Ablage schickt
  hund: async () => {
    const r = [], D = 'Enhanced Guard Dog', C = 'Club of Gobbo';
    let g = await game({ heroes: [{ abil: [SM], sup: ['The Weather Orchestra'] }] }, { hand: [D], heroes: [{ abil: [SM], sup: ['', C] }] }, { phase: 2 }); await g.creature(0, 0, 0); r.push([zahl(g, /Guard Dog/) > 0, g.sup(1)[0].map(z => z[0] || '-')]);
    g = await game({ heroes: [{ name: 'Vena, the Bounty Huntress' }] }, { hand: [D], gold: 20, heroes: [{ abil: [SM], sup: ['', C] }] }, { phase: 2, mut: (g) => { g.ps[0].gold = 20; g.ps[1].heroes[0]._bountyBy = 0; } }); g.on(/Vena/, (ep) => { const o = ep.options?.find(o => /confisc|discard|card/i.test(o.id + ' ' + (o.label || ''))); return o ? { optionId: o.id } : undefined; }, { p: 0, kind: 'optionPicker', always: true });
    await g.heroFx(0, 0); r.push([zahl(g, /Guard Dog/) > 0, g.sup(1)[0].map(z => z[0] || '-')]);
    return r;
  },
  // Dark Ocean: auf den Effekt einer gegnerischen Creature antworten auch Explosive Drone, Doomed Town Guard und Abandoned Baby Batling nicht (auf einen Spell schon)
  ozean: async () => {
    const r = [];
    for (const k of ['Haressassin', 'Fireball']) for (const hand of [['Explosive Drone'], ['Doomed Town Guard'], ['Abandoned Baby Batling']]) { const g = await game({ hand: k === 'Fireball' ? [k] : [], area: 'Dark Ocean', heroes: [{ abil: [DM], sup: k === 'Fireball' ? [] : [k] }] }, { hand, heroes: [{ hp: hand[0] === 'Abandoned Baby Batling' ? 400 : 50, abil: [SM] }, { abil: [SM] }] }, { phase: k === 'Fireball' ? 3 : 2 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); if (k === 'Fireball') await g.play(0, k, { hero: 0 }); else await g.creature(0, 0, 0); r.push([k, hand[0], zahl(g, new RegExp(hand[0])) > 0]); }
    return r;
  },
  // Divine Gift of Time ist ein gespielter Reaction-Spell: The Master's Plan, Front Soldier und Silence dürfen antworten — negiert kommt nichts zurück
  zeitgabe: async () => {
    const r = [];
    for (const k of ["The Master's Plan", 'Front Soldier', 'Silence', null]) { const g = await game({ hand: ['Fireball', ...(k ? [k] : [])], heroes: [{ abil: [DM, DE, SM] }, { abil: [MA, SU, KF] }] }, { hand: ['Challenge', 'Divine Gift of Time'], heroes: [{ abil: [KF] }, { abil: [DE, MA, SU] }, { abil: [KF] }] }, { phase: 3 });
      g.on(/Fireball/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); let zeit = false; g.on(/Divine Gift of Time \|/, () => { zeit = true; return 'yes'; }, { p: 1, kind: 'confirm', always: true }); if (k) g.on(new RegExp(k.slice(0, 7)), () => (zeit ? 'yes' : 'no'), { p: 0, kind: 'confirm', always: true });
      await g.play(0, 'Fireball', { hero: 0 }); r.push([k, k ? g.prompts.filter(p => p.pi === 0 && p.title === k).length : 0, g.ps[1].hand.includes('Challenge'), g.ps[1].discardPile.includes('Divine Gift of Time')]); }
    return r;
  },
  // „Negate it and add it to your hand" (Reverse Trap, Local Idol, Key): gegen Boris und unter einer Hand-Sperre bleibt die Karte in der Ablage ihres Besitzers (eine Potion wird gelöscht), Vampire on Fire löscht sie; Surprising Opportunity nimmt Boris nichts weg
  handraub: async () => {
    const r = [], B = 'Boris, the Guardian of Blackport', V = 'Vampire on Fire';
    for (const s of ['frei', 'boris', 'sperre', 'vampir']) for (const k of ['Reverse Trap', 'Local Idol', 'Key']) {
      const dieb = k === 'Reverse Trap' ? 0 : 1, opfer = { hand: [...(k === 'Reverse Trap' ? ['MOE Shield'] : k === 'Key' ? ['Bamboo Staff'] : ['Elixir of Quickness', 'Acid Vial']), ...(s === 'vampir' ? [V] : [])], gold: 40, heroes: [{ hp: 300, abil: [KF, DM] }, { abil: [MA, SU, DE] }, s === 'boris' ? { name: B } : {}] },
        d = { hand: k === 'Reverse Trap' ? ['Fireball'] : k === 'Local Idol' ? [k] : [], gold: 40, heroes: [k === 'Key' ? { name: 'Key, the Cursed Thief' } : { abil: [DM, MA] }, { abil: [DE], sur: k === 'Reverse Trap' ? k : undefined }] };
      const g = await game(dieb ? opfer : d, dieb ? d : opfer, { phase: dieb ? 2 : 3 }); if (s === 'sperre') g.ps[dieb].handLocked = true; g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true });
      if (k === 'Reverse Trap') await g.play(0, 'Fireball', { hero: 0 }); else if (k === 'Key') await g.play(0, 'Bamboo Staff', { hero: 0, slot: 0 }); else { await g.play(0, 'Elixir of Quickness'); await g.play(0, 'Acid Vial'); }
      const c = k === 'Reverse Trap' ? 'MOE Shield' : k === 'Key' ? 'Bamboo Staff' : 'Acid Vial', o = g.ps[1 - dieb]; r.push([s, k, g.ps[dieb].hand.includes(c) ? 'Hand des Diebes' : o.discardPile.includes(c) ? 'Ablage' : o.deletedPile.includes(c) ? 'gelöscht' : '?', s === 'vampir' ? o.hand.includes(V) : null]); }
    const g = await game({ hand: ['Fireball', 'Surprising Opportunity'], heroes: [{ abil: [DM, MA, DE] }] }, { heroes: [{ hp: 50, sup: ['Club of Gobbo'] }, { name: B }] }, { phase: 3 }); g.on(/Fireball/, ['hero-1-0'], { kind: 'target', p: 0 }); await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /Surprising/), g.ps[0].hand.includes('Club of Gobbo')]);
    return r;
  },
  // Vampire on Fire wird auch gegen Gold Trap, Hunting 1 und Homecoming angeboten und löscht die Creature, statt dass sie auf die Hand kommt
  vampir: async () => {
    const r = [], V = 'Vampire on Fire', H = 'Haressassin';
    let g = await game({ hand: [V], heroes: [{ abil: [x3('Thieving'), DE], sup: [H] }] }, { gold: 20, heroes: [{ abil: [DE], sur: 'Gold Trap' }] }, { phase: 2 }); g.on(/./, ['equip-0-0-0'], { kind: 'target', p: 1, always: true }); await g.freeAbility(0, 0, 0); r.push(['Gold Trap', zahl(g, /Vampire/) > 0, g.ps[1].hand.includes(H), g.ps[0].deletedPile.includes(H)]);
    g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM, ['Hunting']] }] }, { hand: [V], heroes: [{ abil: [DE], sup: [H] }] }, { phase: 3 }); g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); await g.play(0, 'Fireball', { hero: 0 }); r.push(['Hunting', zahl(g, /Vampire/) > 0, g.ps[0].hand.includes(H), g.ps[1].deletedPile.includes(H)]);
    g = await game({ hand: ['Fireball', V], heroes: [{ abil: [DM, DE] }] }, { hand: ['Homecoming'], heroes: [{ abil: [SU, MA], sup: [H] }] }, { phase: 3 }); g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); await g.play(0, 'Fireball', { hero: 0 }); r.push(['Homecoming', zahl(g, /Vampire/) > 0, g.ps[1].hand.includes(H), g.ps[1].deletedPile.includes(H)]);
    return r;
  },
  // Holt Homecoming eine durch Schaden besiegte Creature zurück, darf Wendy, the Shy Girl beschworen werden
  heimkehr: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: ['Homecoming', 'Wendy, the Shy Girl'], heroes: [{ abil: [SU, SM], sup: ['Haressassin'] }] }, { phase: 3 }); g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); await g.play(0, 'Fireball', { hero: 0 });
    return [zahl(g, /Wendy/) > 0, g.ps[1].hand, g.sup(1).flat(2).includes('Wendy, the Shy Girl')];
  },
  // Lunar Eclipse und Assault for Teocuilatl sind aktivierte Surprises: See through the Ruse und Boots of Hermes negieren sie, Diamond Spider, Alleria und Golden Ladybug hören sie; Front Soldier fragt nur einmal
  kettenfalle: async () => {
    const r = [], LE = 'Lunar Eclipse', AT = 'Assault for Teocuilatl', AL = 'Alleria, the Queen of Spiders';
    for (const f of [LE, AT]) for (const [meine, was] of [['See through the Ruse'], ['Boots of Hermes'], ['Front Soldier'], [null, 'Diamond Spider'], [null, AL], [null, 'Golden Ladybug']]) {
      const g = await game({ hand: [...(f === LE ? ['Wheels'] : []), ...(meine ? [meine] : [])], heroes: [{ sup: f === AT ? ['Haressassin'] : [] }, { abil: [MA, SM, DE] }] }, { hand: was === 'Golden Ladybug' ? [was] : [], heroes: [{ name: was === AL ? AL : undefined, hp: 300, abil: f === LE ? [SM, DE, MA] : [KF], sur: f }, { sup: f === LE ? ['Lunatic Cycle - Half Moon'] : [BIRD, BIRD] }, { abil: [SM], sup: was === 'Diamond Spider' ? [was] : [] }] }, { phase: 2 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); const v = g.ps[1].hand.length; if (f === LE) await g.play(0, 'Wheels'); else await g.creature(0, 0, 0);
      r.push([f, meine || was, meine ? g.prompts.filter(p => p.pi === 0 && p.kind === 'confirm' && p.title === meine).length : was === 'Golden Ladybug' ? zahl(g, /Golden Ladybug/) > 0 : g.ps[1].hand.length - v, g.hp(1, 0), g.ps[1].discardPile.includes(f)]); }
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
