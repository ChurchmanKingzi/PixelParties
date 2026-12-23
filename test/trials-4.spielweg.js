'use strict';
// Hilfsprozess zu `trials-4.test.js` (kein eigener Test): die Entscheidungen des Spielgestalters zu „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird', MP = "The Master's Plan", CLOAK = 'Invisibility Cloak';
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
  // Attacks, Spells und Actions, die negiert werden, gelten als benutzt: Effekte auf „performs an Action" bzw. „uses an Attack or Spell" lösen aus
  negiertAktion: async () => {
    const r = {};
    const lauf = async (name, held, karten, x = {}) => { for (const neg of [false, true]) {
      const g = await game({ hand: karten, deck: x3(BIRD).concat(BIRD, BIRD, x.deck || []), potions: ['Poison Vial', 'Poison Vial'], gold: 0, heroes: [{ name: held, abil: x.abil || [DM, KF, SM], sup: x.sup, hp: 400, maxHp: 400 }, {}] }, { hand: neg ? [MP, BIRD, BIRD] : [BIRD, BIRD], heroes: [{ abil: x.gAbil || [MA, DE, SU], ...(x.gHeld ? { name: x.gHeld } : {}) }, { abil: x.gAbil ? [MA, DE, SU] : [] }] }, { phase: 3 });
      g.on(/different Action/, { cancelled: true }, { always: true }); g.on(/Master's Plan/, 'yes', { p: 1, always: true }); x.on?.(g);
      const ok = await g.play(0, karten[0], { hero: 0 }); await g.settle();
      (r[name] = r[name] || []).push([zahl(g, /Master's Plan/) > 0, ok, ...x.was(g)]); } };
    const H = 'Zamorin, the Spice Rajah';
    await lauf('Güldefaber', 'Güldefaber, the King of Dwarfs', ['Quick Attack'], { was: g => [g.ps[0].gold] });
    await lauf('Chuck', 'Chuck, the Storyteller', ['Quick Attack'], { was: g => [g.ps[0].hand.length] });
    await lauf('Stormblade', H, ['Quick Attack', 'Archer'], { sup: ['The Stormblade'], on: g => g.on(/Stormblade/, { selectedCards: [{ cardName: 'Archer', handIndex: 0 }] }), was: g => [g.find(/Stormblade/).length] });
    await lauf('Race Boat', H, ['Quick Attack'], { sup: ['Whale Race Boat'], was: g => [g.hp(1, 1), g.hp(0, 1)] });
    await lauf('Crescent Moon', H, ['Quick Attack', 'Archer'], { sup: ['Lunatic Cycle - Crescent Moon'], was: g => [g.find(/Crescent Moon/).length] });
    await lauf('Hat', H, ['Quick Attack', 'Archer'], { sup: ['Hat of Madness'], was: g => [g.ps[0].hand.length, g.ps[1].hand.includes('Archer')] });
    await lauf('Brewer', H, ['Quick Attack'], { sup: ["The Brewer's Blade"], was: g => [g.ps[0].hand] });
    await lauf('Guillotine', H, ['Quick Attack'], { gHeld: 'Madame Guillotine, the Great Equalizer', gAbil: [MA, DE, SU], was: g => [g.ps[0].abilityZones[0].flat().length] });
    await lauf('Cannon', H, ['Fireball'], { sup: ['Firework Cannon'], on: g => g.on(/Firework Cannon/, ['hero-1-1'], { kind: 'target' }), was: g => [zahl(g, /Firework Cannon/), !!g.ps[1].heroes[1].statuses?.stunned] });
    return r;
  },
  // … dasselbe für Effekte auf „uses/performs an Attack or Spell": der eigene Hero benutzt die Karte, der Gegner negiert sie
  negiertKarte: async () => {
    const r = {}, S2 = ['Support Magic', 'Support Magic'];
    const lauf = async (name, held, karten, x = {}) => { for (const neg of [false, true]) {
      const g = await game({ hand: karten, deck: Array(8).fill(BIRD), gold: 0, heroes: [{ name: held, abil: x.abil || [DM, DE, SU], sup: x.sup, hp: 400, maxHp: 400 }, { hp: 300, maxHp: 400 }] }, { hand: neg ? [MP, BIRD, BIRD, ...(x.gHand || [])] : [BIRD, BIRD, ...(x.gHand || [])], heroes: [{ abil: [MA, DE, SU] }, {}] }, { phase: 3, mut: x.mut });
      g.on(/different Action/, { cancelled: true }, { always: true }); g.on(/Master's Plan/, 'yes', { p: 1, always: true }); x.on?.(g); g.on(/Icebolt|Fireball/, ['hero-1-1'], { kind: 'target' });
      const ok = await g.play(0, karten[0], { hero: 0 }); await g.settle();
      (r[name] = r[name] || []).push([zahl(g, /Master's Plan/) > 0, ok, ...x.was(g)]); } };
    const Z = 'Zamorin, the Spice Rajah';
    const gift = g => g.ps[0].heroes.slice(0, 2).map(h => h.statuses?.poisoned?.stacks || 0);
    await lauf('Zsos', "Zsos'Ssar, the Serpent Warlord", ['Icebolt'], { on: g => g.on(/Zsos/, ['hero-0-1'], { kind: 'target' }), was: gift });
    await lauf('Klaus', 'Klaus, the Cult Leader', ['Icebolt', 'Archer', 'Cute Dog'], { on: g => g.on(/Klaus/, { cardName: 'Cute Dog', source: 'hand' }), was: g => [g.sup(0)] });
    await lauf('Rafflesia', 'Rafflesia, the Poison Princess', ['Icebolt', 'Haste'], { was: g => [g.gs.currentPhase, g.ps[0].hand.includes('Haste')] });
    await lauf('Taio', "Taio, Absorber of the Mountain's Heart", ['Fireball', 'Quick Attack'], { abil: [DM, KF, SM], on: g => g.on(/Taio/, { cardName: 'Quick Attack', source: 'hand' }), was: g => [g.ps[0].hand.includes('Quick Attack'), zahl(g, /Taio/)] });
    await lauf('Ellie', Z, ['Icebolt', 'Ellie, the Class President'], { abil: [DE, DM, SM], on: g => g.on(/Ellie/, 'yes', { always: true }), was: g => [g.sup(0).concat(g.sup(1)).flat().includes('Ellie, the Class President')] });
    await lauf('Love Shot', Z, ['Quick Attack', 'Love Shot'], { sup: ['Heart-Shaped Bow, the Final Proof of Cuteness'], abil: [KF, SU, DE], was: g => [zahl(g, /Love Shot/), g.ps[0].hand.includes('Love Shot')] });
    await lauf('Saya', 'Saya, the Plant Princess', ['Haste'], { on: g => g.on(/second time/, 'yes', { always: true }), was: g => [g.ps[0].hand.length, zahl(g, /second time/)] });
    await lauf('Light', Z, ['Haste'], { mut: g => { g.ps[0].permanents.push({ name: 'Divine Gift of The Light', id: 'p1' }); const i = g.e._trackCard('Divine Gift of The Light', 0, 'permanent', -1, -1); i.counters.permId = 'p1'; }, on: g => g.on(/Divine Gift/, ['hero-0-1'], { kind: 'target' }), was: g => [g.hp(0, 1)] });
    await lauf('Prank', Z, ['Fireball', 'Fireball'], { gHand: ['Nasty Prank'], on: g => g.on(/Nasty Prank/, 'yes', { p: 1 }), was: g => [zahl(g, /Nasty Prank/) > 0, g.ps[1].hand.includes('Nasty Prank')] });
    return r;
  },
  // … und für Creatures, Divinity, Grimoire, Gobbo, Tarleinn, Ethan und Clone
  negiertRest: async () => {
    const r = {}, DIV = ['Divinity', 'Divinity', 'Divinity'];
    const lauf = async (name, held, karten, x = {}) => { for (const neg of [false, true]) { const m = x.mittel || MP;
      const g = await game({ hand: karten, deck: x.deck || Array(8).fill(BIRD), gold: 0, heroes: [{ name: held, abil: x.abil || [DM, DE, SU], sup: x.sup, hp: 400, maxHp: 400, ...x.held }, { hp: 300, maxHp: 400 }] }, { hand: neg ? [m, BIRD, BIRD] : [BIRD, BIRD], heroes: [{ abil: [MA, DE, SU] }, {}] }, { phase: x.phase || 3 });
      g.on(/different Action|Invisibility Cloak.*(use|perform)/, { cancelled: true }, { always: true }); g.on(/Master's Plan|Off Duty|Invisibility Cloak/, 'yes', { p: 1, always: true }); x.on?.(g); g.on(/Icebolt|Fireball/, ['hero-1-1'], { kind: 'target' });
      const ok = await g.play(0, karten[0], { hero: 0 }); await g.settle();
      (r[name] = r[name] || []).push([neg && !g.ps[1].hand.includes(m), ok, ...x.was(g)]); } };
    const Z = 'Zamorin, the Spice Rajah';
    await lauf('Tarleinn', 'Tarleinn the Traveler', ['Icebolt'], { on: g => g.on(/Tarleinn/, ['hero-0-1'], { kind: 'target' }), was: g => [g.hp(0, 1)] });
    await lauf('Ethan', Z, ['Mission of the Light Brigade', 'Ethan, the Prodigy'], { abil: [SU, SU.slice(0, 1), SM], on: g => g.on(/Ethan/, 'yes', { always: true }), was: g => [g.sup(0).concat(g.sup(1)).flat().includes('Ethan, the Prodigy'), zahl(g, /Ethan/)] });
    await lauf('Gobbo', 'Gobbo, Chief of Goblin', ['Golem Smash'], { abil: [['Fighting'], [], []], was: g => [g.hp(0, 0), g.ps[0].heroes[0].maxHp] });
    await lauf('Pharaoh', 'Pharaoh, the Lone Living Being', ['Fireball'], { abil: [DIV, [], []], was: g => [g.ps[0].heroes[0]._divinityCounters || 0] });
    await lauf('Pharaoh ohne Not', 'Pharaoh, the Lone Living Being', ['Fireball'], { abil: [DIV, DM, []], was: g => [g.ps[0].heroes[0]._divinityCounters || 0] });
    await lauf('Pharaoh Creature', 'Pharaoh, the Lone Living Being', ['Loyal Rottweiler'], { mittel: 'Off Duty', abil: [DIV, [], []], was: g => [g.ps[0].heroes[0]._divinityCounters || 0] });
    await lauf('Maho', 'Maho, the Cute Magical Girl', [BIRD], { mittel: 'Off Duty', abil: [SM, [], []], deck: [BIRD, 'Icebolt', BIRD], on: g => g.on(/Maho/, { cardName: 'Icebolt', source: 'deck' }), was: g => [g.ps[0].hand] });
    await lauf('Grimoire', Z, ['Fireball'], { sup: ['Forbidden Grimoire of a Forgotten Sorceress'], abil: [['Destruction Magic'], [], []], was: g => [g.sup(0)] });
    await lauf('Clone', Z, ['Icebolt'], { mittel: CLOAK, sup: ['Clone'], on: g => g.on(/exact copy/, 'yes'), was: g => [zahl(g, /exact copy/), g.hp(1, 1)] });
    await lauf('Clone, Kette', Z, ['Icebolt'], { sup: ['Clone'], on: g => g.on(/exact copy/, 'yes'), was: g => [zahl(g, /exact copy/), g.hp(1, 1)] });
    return r;
  },
  // Andere Arten der Aktion: Creature, Ability, aktiver Heldeneffekt, Reaktion und Surprise — negiert zählen sie trotzdem
  negiertArten: async () => {
    const r = {}, G = 'Madame Guillotine, the Great Equalizer', B = 'Whale Race Boat', Z = 'Zamorin, the Spice Rajah', dran = [MA, DE, SU];
    const ergebnis = (k, v) => (r[k] = r[k] || []).push(v), nutzt = (g, k) => !g.ps[1].hand.includes(k) && !g.ps[1].surpriseZones.flat().includes(k);
    for (const neg of [false, true]) {
      // Creature (Hat of Madness, Chuck, Guillotine)
      let g = await game({ hand: ['Cute Dog', 'Archer'], deck: Array(6).fill(BIRD), heroes: [{ name: 'Chuck, the Storyteller', abil: [SM], sup: ['Hat of Madness'] }] }, { hand: neg ? ['Off Duty'] : [], heroes: [{ name: G, abil: [DE] }] }, { phase: 3 });
      g.on(/Off Duty/, 'yes', { p: 1 }); g.on(/different/, { cancelled: true }, { always: true }); await g.play(0, 'Cute Dog', { slot: 1 });
      ergebnis('Creature', [neg && nutzt(g, 'Off Duty'), g.ps[1].hand.length, g.ps[0].hand.length, g.ps[0].abilityZones[0].flat().length, g.gs.currentPhase]);
      // aktiver Heldeneffekt, der die Action kostet: Action verbraucht (Phase geht weiter), Whale Race Boat und Guillotine lösen aus
      g = await game({ heroes: [{ name: 'Güldefaber, the King of Dwarfs', abil: [SM], sup: [B] }], gold: 0 }, { hand: neg ? ['Divine Punishment'] : [], heroes: [{ name: G, abil: dran }, { abil: dran }] }, { phase: 3 });
      g.on(/Divine Punishment/, 'yes', { p: 1 }); const v = g.ps[0].gold; await g.heroFx(0, 0);
      ergebnis('Heldeneffekt', [neg && nutzt(g, 'Divine Punishment'), g.ps[0].gold - v, g.hp(1, 1), g.ps[0].abilityZones[0].flat().length, g.gs.currentPhase]);
      // Ability mit Action (Adventurousness) und freie Ability (Inventing): Ragnarock
      for (const [ab, frei] of [['Adventurousness', false], ['Inventing', true]]) {
        g = await game({ hand: [BIRD, BIRD], deck: Array(6).fill(BIRD), heroes: [{ name: Z, abil: [[ab], SM], sup: [B] }], gold: 9 }, { area: WOW, hand: neg ? ['Ragnarock'] : [], deck: Array(4).fill(BIRD), heroes: [{ name: G, abil: dran }, { abil: dran }] }, { phase: frei ? 2 : 3, mut: (h) => { h.ps[1].coolnessStack.push(BIRD); h.e._trackCard(BIRD, 1, 'coolnessStack'); } });
        g.on(/Ragnarock/, 'yes', { p: 1 }); const ok = frei ? await g.freeAbility(0, 0, 0) : await g.ability(0, 0, 0);
        ergebnis(ab, [neg && nutzt(g, 'Ragnarock'), ok, g.hp(1, 1), g.ps[0].abilityZones[0].flat().length, g.gs.currentPhase]);
      }
    }
    return r;
  },
  // … Reaktionen und Surprises des Heroes genauso (Hat of Madness, Whale Race Boat nur bei Reaktionen: eine Surprise ist keine Action)
  negiertReaktion: async () => {
    const r = [], dran = [MA, DE, SU];
    for (const art of ['Reaktion', 'Surprise']) for (const neg of [false, true]) for (const kap of ['Hat of Madness', 'Whale Race Boat']) {
      const reaktion = art === 'Reaktion', konter = reaktion ? 'Cute Camera' : 'Boots of Hermes';
      const g = await game({ hand: reaktion ? [MP, 'Archer'] : ['Archer'], heroes: [{ abil: dran, sup: [kap], ...(reaktion ? {} : { sur: 'Frost Rune' }) }] }, { hand: neg ? ['Fireball', konter] : ['Fireball'], gold: 30, heroes: [{ abil: [DM, MA, SU] }, {}] }, { phase: 3, active: 1 });
      g.on(/Hat of Madness/, { cardName: 'Archer', handIndex: 0 }, { p: 0 }); g.on(/Fireball/, ['hero-0-0'], { kind: 'target' }); g.on(/different/, { cancelled: true }, { always: true });
      g.on(/Master's Plan|Frost Rune/, 'yes', { p: 0 }); g.on(new RegExp(konter), 'yes', { p: 1, always: true });
      await g.play(1, 'Fireball', { hero: 0 });
      r.push([art, kap, neg && !g.ps[1].hand.includes(konter), g.ps[1].hand.includes('Archer'), g.hp(1, 1), g.hp(0, 0), g.ps[0].hand.length]);
    }
    return r;
  },
  // … und als Zusatzaktion: genau EINMAL (Chuck zieht 2), ob sofort ausgeführt (Coffee), wiederbelebt (Necromancy) oder im Zweitweg
  negiertZusatz: async () => {
    const r = [], dran = [MA, DE, SU], C = 'Chuck, the Storyteller';
    for (const neg of [false, true]) {
      for (const k of ['Quick Attack', 'Haste', 'Cute Dog']) {
        const kr = k === 'Cute Dog', m = kr ? 'Off Duty' : MP;
        const g = await game({ hand: ['Coffee', k], deck: Array(20).fill(BIRD), gold: 30, heroes: [{ name: C, abil: [KF, SU, SM], st: { poisoned: { stacks: 1, appliedTurn: 0, appliedBy: 1 } } }] }, { hand: neg ? [m] : [], heroes: [{ abil: dran }] }, { phase: 2 });
        g.on(/./, (ep) => ep.eligibleCards?.includes(k) ? { cardName: k, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[0].hand.indexOf(k) } : { cancelled: true }, { kind: 'heroAction' });
        g.on(/Coffee/, 'no', { p: 1 }); g.on(new RegExp(`Activate ${m}|${m}`), (ep, x) => /Coffee was/.test(JSON.stringify(ep)) ? { cancelled: true } : { confirmed: true }, { p: 1, always: true });
        const v = g.ps[0].hand.length; await g.play(0, 'Coffee');
        r.push([k, neg && !g.ps[1].hand.includes(m), g.ps[0].hand.length - v, g.gs.currentPhase]);
      }
      const g = await game({ deck: Array(20).fill(BIRD), discard: ['Cute Dog'], heroes: [{ name: C, abil: [['Necromancy', 'Necromancy', 'Necromancy'], SM] }] }, { hand: neg ? ['Off Duty'] : [], heroes: [{ abil: dran }] }, { phase: 2 });
      g.on(/Necromancy/, { cardName: 'Cute Dog', source: 'discard' }, { p: 0 }); g.on(/Off Duty/, 'yes', { p: 1 }); const v = g.ps[0].hand.length; await g.freeAbility(0, 0, 0);
      r.push(['Necromancy', neg && !g.ps[1].hand.includes('Off Duty'), g.ps[0].hand.length - v, g.sup(0)[0]]);
    }
    return r;
  },
  // JEDER Burn hält „for the rest of the game"; ein vorhandener wird höchstens unheilbar. Geheilt werden kann er weiterhin
  burn: async () => {
    const r = [];
    const g = await game({ heroes: [{}, {}] }, {}, { phase: 3 }), h = g.ps[0].heroes, b = (i) => { const s = h[i].statuses.burned; return s && [!!s.permanent, 'duration' in s, 'expiresAtTurn' in s, !!s.unhealable]; };
    await g.run(g.e.addHeroStatus(0, 0, 'burned', { appliedBy: 1, duration: 1 })); r.push(b(0));
    h[1].statuses.burned = { duration: 1, expiresAtTurn: g.gs.turn + 1, appliedBy: 1 }; await g.run(g.e.addHeroStatus(0, 1, 'burned', { appliedBy: 1, permanent: true, unhealable: true })); r.push(b(1));
    await g.end(); await g.end(); await g.end(); r.push(b(0), b(1));
    const g2 = await game({ hand: ['Tea'], gold: 20, heroes: [{}] }, {}, { phase: 2 }); await g2.run(g2.e.addHeroStatus(0, 0, 'burned', { appliedBy: 1 })); g2.on(/Tea/, ['hero-0-0'], { kind: 'target' }); await g2.play(0, 'Tea'); r.push(!!g2.ps[0].heroes[0].statuses.burned);
    return r;
  },
  // Luna Pele, the Flame Dancer: ein Burn bleibt, auch über die Züge
  lunaPele: async () => {
    const L = 'Luna Pele, the Flame Dancer', g = await game({ heroes: [{ name: L, abil: [DM] }] }, {}, { phase: 3 }), r = [];
    const f = () => [0, 1].map(i => { const s = g.ps[1].heroes[i].statuses.burned; return s ? [!!s.permanent, !!s.unhealable] : null; }); g.ps[1].heroes[1].statuses.burned = { permanent: true, unhealable: true, appliedBy: 0 };
    for (const i of [0, 1]) await g.run(g.e.addHeroStatus(1, i, 'poisoned', { addStacks: 1, appliedBy: 0 })); r.push(f());
    for (let i = 0; i < 4; i++) await g.end(); r.push(f());
    return r;
  },
  // Tuscan Artist: „negate that effect" — der ganze Effekt des Gegners entfällt (Skeleton Mage: auch der Abwurf), die Nutzung ist verbraucht
  tuscan: async () => {
    const r = [];
    for (const [k, x] of [['Wheels', {}], ['Skeleton Mage', {}], ['Supply Chain', {}]]) for (const da of [false, true]) {
      const g = await game({ hand: k === 'Skeleton Mage' ? [BIRD, BIRD] : [k, BIRD, BIRD], deck: Array(9).fill('Archer'), heroes: [{ abil: [SU, MA, DE], sup: ['Skeleton Mage'] }] }, { heroes: [{ sup: da ? ['Tuscan Artist'] : [] }] }, { phase: k === 'Wheels' || k === 'Skeleton Mage' ? 2 : 3 });
      g.on(/Wheels/, 'draw3', { always: true }); g.on(/Tuscan/, 'yes', { p: 1, always: true });
      const ok = k === 'Skeleton Mage' ? await g.creature(0, 0, 0) : await g.play(0, k, { hero: 0 });
      r.push([k, da, ok, zahl(g, /Tuscan/), g.ps[0].hand.length, g.ps[0].discardPile.length, g.log(/tuscan_artist/).length]);
    }
    return r;
  },
  // … auch mitten im Effekt: Surprises und Reaktionen ziehen nicht, was danach käme, entfällt; Pharaoh („cannot be negated") zieht trotzdem — auch gegen Intrude
  tuscanMitten: async () => {
    const r = [], T = 'Tuscan Artist', drei = [DE, SU, SM], alle = (g) => [0, 1].map(s => gesamt(g, 'Jumper Spider') + gesamt(g, 'Spider Silk Bridge') + gesamt(g, 'Front Soldier'))[0];
    for (const da of [false, true]) {
      const sp = [{ sup: da ? [T] : [], abil: [DM, SM, KF] }];
      let g = await game({ hand: ['Quick Attack'], heroes: sp }, { heroes: [{ sur: 'Jumper Spider', abil: drei }], deck: Array(8).fill(BIRD) }, { phase: 3 });
      g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Jumper Spider/, 'yes', { p: 1 }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Jumper Spider', da, zahl(g, /Jumper/), g.ps[1].hand.length, g.sup(1)[0].filter(Boolean), g.ps[1].surpriseZones[0], g.ps[1].discardPile, alle(g), g.gs.currentPhase]);
      g = await game({ heroes: sp }, { heroes: [{ sur: 'Spider Silk Bridge', abil: drei }], deck: Array(8).fill(BIRD) }, { phase: 4 });
      g.on(/Spider Silk/, 'yes', { p: 1 }); await g.end(); r.push(['Silk Bridge', da, zahl(g, /Silk/), g.ps[1].hand.length, g.ps[1].surpriseZones[0], g.ps[1].discardPile, alle(g), g.gs.turn]);
      for (const x of [[T], ['Intrude']]) { g = await game({ heroes: [{ name: 'Pharaoh, the Lone Living Being' }, {}], deck: Array(8).fill(BIRD) }, { heroes: [{ sup: da ? x : [] }], deck: Array(8).fill(BIRD) }, { phase: 4, mut: (h) => { h.ps[0].heroes[0]._divinityCounters = 1; } });
        g.on(/Pharaoh/, ['hero-0-1'], { kind: 'target' }); g.on(/Intrude/, 'yes', { p: 1 }); const v = g.ps[1].hand.length; await g.end(); r.push(['Pharaoh', x[0], da, g.ps[0].hand.length, g.ps[1].hand.length - v, zahl(g, /Intrude/)]); }
    }
    return r;
  },
  // Nasty Prank: auch eine negierte Reaktion oder Surprise des Gegners wurde ausgeführt
  prankReaktion: async () => {
    const r = [], dran = [MA, DE, SU];
    for (const art of ['Reaktion', 'Surprise']) for (const neg of [false, true]) {
      const reaktion = art === 'Reaktion', konter = reaktion ? 'Cute Camera' : 'Boots of Hermes';
      const g = await game({ hand: reaktion ? [MP] : [], heroes: [{ abil: dran, ...(reaktion ? {} : { sur: 'Frost Rune' }) }] }, { hand: ['Fireball', 'Nasty Prank', ...(neg ? [konter] : [])], gold: 30, heroes: [{ abil: [DM, MA, SU] }, { abil: [MA] }] }, { phase: 3, active: 1 });
      g.on(/Fireball/, ['hero-0-0'], { kind: 'target' }); g.on(/different/, { cancelled: true }, { always: true }); g.on(/Master's Plan|Frost Rune/, 'yes', { p: 0 });
      if (neg) g.on(new RegExp(konter), 'yes', { p: 1 }); g.on(/Nasty Prank/, 'yes', { p: 1 }); await g.play(1, 'Fireball', { hero: 0 });
      r.push([art, neg && !g.ps[1].hand.includes(konter), zahl(g, /Nasty Prank/), g.ps[1].hand.includes('Nasty Prank'), g.hp(0, 0)]);
    }
    return r;
  },
  // Reverse Trap: ein normaler Spell oder eine normale Attack auf ihren Hero löst sie nicht aus, eine Reaktion schon
  umkehrfalle: async () => {
    const r = [], dran = [MA, DE, SU];
    for (const k of ['Fireball', 'Quick Attack', 'Reaktion']) { const re = k === 'Reaktion';
      const g = await game({ hand: [re ? 'Fireball' : k], heroes: [{ abil: re ? [DM, MA, DE] : [DM, KF, SM], ...(re ? { sur: 'Reverse Trap' } : {}) }] }, { hand: re ? [MP] : [], heroes: [{ abil: dran, ...(re ? {} : { sur: 'Reverse Trap' }) }] }, { phase: 3 });
      g.on(/^(Fireball|Quick Attack)/, ['hero-1-0'], { kind: 'target' }); g.on(/different/, { cancelled: true }, { always: true }); g.on(/Reverse Trap/, 'yes'); g.on(/Master's Plan/, 'yes', { p: 1 }); await g.play(0, re ? 'Fireball' : k, { hero: 0 });
      r.push([k, zahl(g, /Reverse Trap/), g.hp(1, 0) < 400, g.ps[0].hand.includes(MP)]); }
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
