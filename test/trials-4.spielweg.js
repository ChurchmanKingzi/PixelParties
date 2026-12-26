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
  // Rocky Slime: die gesenkte Kopie bleibt in jeder Zone gesenkt (Hand, Ablage, Deck, Gelöscht, Brett), die ungesenkte Kopie nie
  marke: async () => {
    const r = {}, X = 'Hammer Skeleton', neu = async () => { const g = await game({ hand: ['Rocky Slime', X, X], heroes: [{ abil: [SM] }, { abil: [DM] }] }, {}, { phase: 3 }); g.on(/Rocky Slime/, ['hand-0-1'], { kind: 'target' }); await g.play(0, 'Rocky Slime', { hero: 0 }); return g; };
    const cd = g => g.e._getCardDB()[X];
    const lage = g => { g.e.sync(); const ps = g.ps[0]; return { hand: ps.hand.map((n, i) => (n === X ? g.e.effectiveCardLevel(cd(g), 0, { handIdx: i }) : null)).filter(v => v != null),
      brett: g.e.cardInstances.filter(c => c.name === X && c.zone === 'support').map(c => g.e.kreaturLevelJetzt(c)),
      ...Object.fromEntries([['deck', 'mainDeck'], ['discard', 'discardPile'], ['deleted', 'deletedPile']].filter(([, f]) => ps[f].includes(X)).map(([z]) => [z, g.e.effectiveCardLevel(cd(g), 0, { pileSide: z })])) }; };
    const raus = async (g, i, ziel) => { const n = g.ps[0].hand.splice(i, 1)[0]; const c = g.e.cardInstances.find(q => q.zone === 'hand' && q.name === n && q.owner === 0); if (c) g.e._untrackCard(c.id); g.ps[0][ziel].push(n); g.e.sync(); };
    { const g = await neu(); r.start = lage(g);
      await raus(g, 1, 'discardPile'); r.gesenkteWeg = lage(g); await raus(g, g.ps[0].hand.indexOf(X), 'discardPile'); r.beideAblage = lage(g);
      await g.run(g.e.addCardFromDiscardToHand(0, X, 0, { source: 'Test' })); r.zurueck = lage(g);
      await raus(g, g.ps[0].hand.indexOf(X), 'deletedPile'); r.geloescht = lage(g); }
    for (const n of [0, 1]) { const g = await neu(); await raus(g, n, 'mainDeck'); g.e.shuffleDeck(0); r['deck' + n] = lage(g);
      await g.run(g.e.actionAddCardFromDeckToHand(0, X, { source: 'Test' })); r['gesucht' + n] = lage(g); }
    { const g = await neu(); await raus(g, 0, 'mainDeck'); await raus(g, 0, 'mainDeck'); g.ps[0].mainDeck.splice(0, 99, X, X); g.e.sync(); const werte = [];
      for (let i = 0; i < 12; i++) { await g.run(g.e.actionDrawCards(0, 1)); werte.push(lage(g).hand[0]); await raus(g, 0, 'mainDeck'); g.e.shuffleDeck(0); } r.ziehenGemischt = [...new Set(werte)].sort(); r.summe = ['hand', 'md', 'dp', 'xp'].flatMap(k => g.gs._stufenMarken.namen[X].p[0][k]).filter(v => v === -1).length; }
    { const g = await neu(), ps = g.ps[0], h = ps.hand.slice(), plan = h.map((_, i) => i).reverse(), off = { ...ps._handLevelOffsets };   // Hand umsortieren wie `reorder_hand`
      ps._handLevelOffsets = Object.fromEntries(plan.map((alt, neuer) => [neuer, off[alt]]).filter(([, v]) => v)); require('../cards/effects/_stufenmarken').umsortieren(g.e, 0, plan); ps.hand = plan.map(i => h[i]); r.umsortiert = lage(g); }
    // Beschwören (ohne Summoning Magic geht nur die gesenkte), Tod, Rückkehr auf die Hand, Diebstahl
    { const g = await neu(); await raus(g, 0, 'deletedPile'); r.nur = lage(g); await g.end(); await g.end(); await g.phase(3); r.gespielt = await g.play(0, X, { hero: 1 }); r.beschworen = lage(g);
      const inst = g.e.cardInstances.find(c => c.name === X && c.zone === 'support'); await g.run(g.e.actionDestroyCard({ name: 'Test', owner: 1 }, inst)); await g.settle(); r.gestorben = lage(g); }
    { const g = await neu(); await raus(g, 0, 'deletedPile'); await g.end(); await g.end(); await g.phase(3); await g.play(0, X, { hero: 1 }); const inst = g.e.cardInstances.find(c => c.name === X && c.zone === 'support');
      await g.run(require('../cards/effects/_deepsea-shared').returnSupportCreatureToHand(g.e, inst, 'Test', { sourceOwner: 0 })); r.aufDieHand = lage(g); }
    { const g = await neu(); await raus(g, 0, 'deletedPile');
      await g.run(g.e.actionStealFromHand(1, 0, { count: 9, source: 'Test' }).catch(e => { r.dieb = String(e).slice(0, 80); })); g.e.sync(); const ps = g.ps[1]; r.gestohlen = ps.hand.map((n, k) => (n === X ? g.e.effectiveCardLevel(cd(g), 1, { handIdx: k }) : null)).filter(v => v != null); }
    return r;
  },
  // Lizbeth: eigene und geliehene Ability teilen eine Aktivierung, die höchste Stufe hat Vorrang
  leihStufe: async () => {
    const r = [], L = 'Lizbeth, the Reaper of the Light', n = (a, k) => (k ? [Array(k).fill(a)] : []);
    const mk = (a, eig, gel, o = {}) => game({ hand: o.hand, deck: o.deck, potions: o.potions, heroes: [{ name: L, hp: o.hp, abil: [...n(a, eig), ...(o.eigen || [])] }, { sup: o.sup0 || [] }], gold: 20 }, { heroes: [{ abil: [...n(a, gel), ...(o.gegner || [])] }, { sup: o.sup1 || [] }] }, { phase: o.phase || 2 });
    for (const [e, f] of [[1, 3], [3, 1], [1, 0], [0, 2]]) {
      { const g = await mk('Cannibalism', e, f, { hp: 100, sup0: ['Barkeeper', 'Bird'] }); for (const s of [0, 1]) await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, controller: 0 }, g.inst(0, 1, s))); r.push(['Cannibalism', e, f, g.hp(0, 0) - 100]); }
      { const g = await mk('Creativity', e, f, { hand: ['Fighting', 'Toughness', 'Trade'], deck: Array(9).fill(BIRD) }); g.ps[0].hand = ['Fighting']; g.e._trackCard('Fighting', 0, 'hand', -1, -1); await g.play(0, 'Fighting', { hero: 0 }); r.push(['Creativity', e, f, g.ps[0].hand.length]); }
      { const g = await mk('Resistance', e, f); const z = []; for (const s of ['burned', 'poisoned', 'burned', 'poisoned']) { await g.run(g.e.addHeroStatus(0, 0, s, { appliedBy: 1 })); z.push(!!g.ps[0].heroes[0].statuses[s]); } r.push(['Resistance', e, f, z]); }
    }
    return r;
  },
  // Hunting, Learning und Biomancy: ebenso
  leihStufe2: async () => {
    const r = [], L = 'Lizbeth, the Reaper of the Light', n = (a, k) => (k ? [Array(k).fill(a)] : []);
    for (const [e, f] of [[1, 3], [3, 1], [1, 0]]) {
      { const g = await game({ hand: ['Burning Finger'], heroes: [{ name: L, abil: [...n('Hunting', e), DM] }] }, { heroes: [{ abil: n('Hunting', f) }, { sup: ['Barkeeper'] }] }, { phase: 3 }); g.on(/Burning/, ['equip-1-1-0'], { kind: 'target' }); g.on(/Hunting/, 'yes', { always: true }); await g.play(0, 'Burning Finger', { hero: 0 }); r.push(['Hunting', e, f, zahl(g, /Hunting/), g.ps[0].hand, g.sup(0)[0]]); }
      { const g = await game({ hand: ['Burning Finger', 'Fire Bolts'], heroes: [{ name: L, abil: [...n('Learning', e), DM] }] }, { heroes: [{ abil: n('Learning', f) }] }, { phase: 3 }); g.on(/Burning/, ['hero-1-0'], { kind: 'target' }); g.on(/Learning/, { cancelled: true }, { always: true }); await g.play(0, 'Burning Finger', { hero: 0 }); r.push(['Learning', e, f, zahl(g, /Learning/)]); }
      { const g = await game({ hand: ['Elixir of Quickness'], heroes: [{ name: L, abil: n('Biomancy', e) }] }, { heroes: [{ abil: n('Biomancy', f) }] }, { phase: 2 }); g.on(/Biomancy/, 'yes', { always: true }); await g.play(0, 'Elixir of Quickness'); r.push(['Biomancy', e, f, zahl(g, /Biomancy/), g.sup(0)[0], g.inst(0, 0, 0)?.counters?.maxHp]); }
    }
    return r;
  },
  // Lizbeth: Friendship — geliehene Stufe 1 sperrt weitere Support Magic Spells; mit eigener gibt es zusammen eine Zusatzaktion, die höhere Stufe zählt
  leihFreundschaft: async () => {
    const r = [], L = 'Lizbeth, the Reaper of the Light', n = (a, k) => (k ? [Array(k).fill(a)] : []);
    for (const [e, f] of [[0, 1], [1, 0], [0, 2], [1, 3], [3, 1], [2, 1], [1, 2]]) {
      const g = await game({ hand: ['Heal', 'Heal', 'Heal'], deck: Array(9).fill(BIRD), heroes: [{ name: L, hp: 100, abil: [...n('Friendship', e), SU] }] }, { heroes: [{ abil: n('Friendship', f) }] }, { phase: 5, active: 1 });
      await g.end(); await g.phase(2); g.ps[0].hand = ['Heal', 'Heal', 'Heal']; g.e.sync(); g.on(/Heal/, ['hero-0-0'], { kind: 'target', always: true });
      const z = []; for (const ph of [2, 2, 3]) { if (g.gs.currentPhase !== ph) await g.phase(ph); const v = g.ps[0].hand.length; const ok = await g.play(0, 'Heal', { hero: 0 }); z.push([ok, g.ps[0].hand.length - v, g.gs.currentPhase]); }
      r.push([e, f, z]); }
    return r;
  },
  // Bulwark Snake: reine Schadens-Negation (Bamboo Shield, Damage Immune, Storm Piano …) und Senkung (Tempeste, Dichotomy, Spectral Armor, Cloudy) halten die 80 Schaden nicht auf, „negate all effects … on that Hero“ (Castling, Escape Device) schon
  bollwerkNegation: async () => {
    const r = [], X = 'Bulwark Snake';
    for (const [was, geg, extra] of [['nichts', {}, {}], ['Strong Shield', { hand: ['Strong Shield'] }, {}], ['Bamboo Shield', { hand: ['Bamboo Shield'] }, {}], ['Castling', { hand: ['Pawn of Kings [B]'] }, { dazu: ['Castling'], frage: /Castling/ }], ['Future Tech Escape Device', { hand: ['Future Tech Escape Device'], discard: x3('Future Tech Escape Device') }, {}], ['Spectral Armor', { hand: ['Spectral Armor'] }, {}], ['Cloud in a Bottle', { hand: ['Cloud in a Bottle'] }, {}],
      ['Storm Piano', {}, { st: { damage_proof: { appliedTurn: 1 } } }], ['Tempeste', {}, { zwei: 'Tempeste, the Weather Fairy' }], ['Dichotomy', {}, { dazu: ['Dichotomy of Luna and Tempeste'], st: { burned: { appliedTurn: 1, appliedBy: 0, permanent: true } } }], ['Immun', {}, { buffs: { x: { damageMultiplier: 0 } } }], ['Cloudy', {}, { buffs: { cloudy: { damageMultiplier: 0.5 } } }]]) { const z = [];
      for (const sup of [[X], []]) { const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { gold: 60, ...geg, heroes: [{ name: extra.name, abil: [SU, extra.dazu ? SM : DM, MA], st: extra.st, sup: [...sup, ...(extra.dazu || [])] }, extra.zwei ? { name: extra.zwei } : {}] }, { phase: 3 }); if (extra.buffs) g.ps[1].heroes[0].buffs = extra.buffs;
        const v = g.hp(1, 0); g.on(/^Fireball/, ['hero-1-0'], { p: 0, kind: 'target', always: true }); if (geg.hand) g.on(extra.frage || new RegExp(geg.hand[0]), 'yes', { p: 1 }); await g.play(0, 'Fireball', { hero: 0 }); z.push(geg.hand ? zahl(g, extra.frage || new RegExp(geg.hand[0])) > 0 : null, v - g.hp(1, 0)); } r.push([was, ...z]); }
    return r;
  },
  // Off Duty gegen Boulder in a Bottle: der Boulder wird ins Potion Deck gemischt
  offDutyBoulder: async () => {
    const B = 'Boulder in a Bottle', g = await game({ hand: [B] }, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }, { phase: 2 }); const v = g.ps[0].potionDeck.length;
    g.on(/Boulder/, 'hero-1-0', { kind: 'target' }); g.on(/Off Duty/, 'yes', { p: 1 }); await g.play(0, B); return [zahl(g, /Off Duty/), g.sup(1)[0], g.ps[0].potionDeck.length - v, g.ps[0].potionDeck.includes(B), g.ps[0].mainDeck.includes(B), g.ps[0].deletedPile, gesamt(g, B)];
  },
  // Swagdri: jedes Debt-O-Tron vom Coolness Stack braucht weiter weniger als 0 Gold und kostet eine Handkarte (gelöscht)
  swagdriDebt: async () => {
    const r = [];
    for (const m of ['Backup Duplicator', 'Loan Shredder', 'Missing Parts', 'Money Printer', 'Scrap Plow']) { const D = 'Debt-O-Tron Model ' + m, z = [];
      for (const [gold, hand] of [[-5, [BIRD, 'Heal']], [-5, []], [3, [BIRD]]]) { const g = await game({ heroes: [{ sup: ['Swagdri, Forger of Coolness'] }] }, {}, { phase: 2 }); g.ps[0].coolnessStack = [D]; g.ps[0].gold = gold; g.ps[0].hand = hand.slice(); g.e.sync();
        z.push([gold, hand.length, await g.creature(0, 0, 0), g.ps[0].hand.length, g.ps[0].deletedPile, g.ps[0].supportZones.flat(2).includes(D), g.ps[0].gold]); } r.push([m, z]); }
    return r;
  },
  // Rocky Slime × Deepsea Encounter: die Ersatz-Creature bekommt die Senkung (auch auf Level 0), dauerhaft; Chaorc Interception und Invisibility Cloak werden auch bei allgemeiner Zielwahl angeboten
  marke2: async () => {
    const r = {}, R = 'Rocky Slime', DEE = 'Deepsea Encounter', cd = (g, n) => g.e._getCardDB()[n];
    for (const [ers, wahl] of [['Barkeeper', 'Ersatz Stufe'], ['Front Soldier', 'Ersatz']]) {
      const g = await game({ hand: [R], heroes: [{ abil: [SM] }] }, { hand: [DEE, ers], heroes: [{ abil: [SM, MA, DM], sup: ['Hammer Skeleton'] }] }, { phase: 3 });
      g.on(/Rocky Slime/, ['equip-1-0-0'], { p: 0, kind: 'target' }); g.on(/Deepsea Encounter/, 'yes', { p: 1, kind: 'confirm' }); await g.play(0, R, { hero: 0 });
      const inst = g.inst(1, 0, 0), z = [zahl(g, /Deepsea Encounter/) > 0, cd(g, ers).level, g.sup(1)[0], inst && g.e.kreaturLevelJetzt(inst), inst?.counters?.level]; const hand = g.ps[1].hand.map((n, i) => [n, g.e.effectiveCardLevel(cd(g, n), 1, { handIdx: i })]);
      if (inst) await g.run(g.e.actionDestroyCard({ name: 'Test', owner: 0 }, inst)); await g.settle(); r[wahl + ' ' + ers] = [...z, hand, g.ps[1].discardPile, g.ps[1].discardPile.includes(ers) && g.e.effectiveCardLevel(cd(g, ers), 1, { pileSide: 'discard' })]; }
    for (const [k, mein] of [['Chaorc Interception', R], ['Chaorc Interception', 'Sun Beam'], [CLOAK, R], [CLOAK, 'Sun Beam'], [CLOAK, 'Goldify']]) {
      const g = await game({ hand: [mein], heroes: [{ abil: [SM, DM, DE] }] }, { hand: [k], gold: 40, heroes: [{ abil: [SM, MA, DM], sup: ['Hammer Skeleton', 'Chaorc Rider Warg'] }] }, { phase: 3 });
      g.on(new RegExp(mein), ['equip-1-0-0'], { p: 0, kind: 'target' }); g.on(new RegExp(k), 'yes', { p: 1, kind: 'confirm' }); await g.play(0, mein, { hero: 0 }); const i = g.inst(1, 0, 0); r[k + ' / ' + mein] = [zahl(g, new RegExp(k)) > 0, g.sup(1)[0], i && g.e.kreaturLevelJetzt(i), g.ps[1].hand]; }
    return r;
  },
  // Reaction-Spells aus der Hand zählen als „Spells played this turn" (Teleportal, True Form, Eraser Beam, Teleport, Begin the Race!, Cheering Rabbit) — genau einmal
  reaktionZaehlt: async () => {
    const r = [], DI = 'Demonic Invasion';
    for (const mit of [false, true]) for (const k of ['Teleportal', 'Eraser Beam', 'Teleport']) {
      const g = await game({ hand: [BIRD, ...(mit ? [DI] : []), k], deck: Array(9).fill('Barkeeper'), heroes: [{ abil: [SM, DM, MA] }, { abil: [MA, DM, SM] }] }, {}, { phase: 3 });
      g.gs._beschworenDiesenZug = { turn: g.gs.turn, n: 2 }; if (mit) { g.on(/Demonic Invasion/, 'yes', { p: 0, kind: 'confirm' }); g.on(/Demonic Invasion/, ['hero-1-1'], { p: 0, kind: 'target' }); }
      await g.play(0, BIRD, { hero: 0 }); const n = [g.ps[0].spellsPlayedThisTurn || 0, g.hp(1, 1)]; if (g.gs.currentPhase > 3) { g.gs.currentPhase = 4; } const ph = g.gs.currentPhase; const ok = await g.play(0, k, { hero: 1 }); r.push([mit, k, ...n, ph, ok, g.gs.currentPhase]); }
    for (const [zug, sup] of [[0, []], [0, ['Cheering Rabbit']], [1, ['Cheering Rabbit']]]) {
      const g = await game({ hand: [DI, ...(zug ? [] : [BIRD])], heroes: [{ abil: [DM, SM, MA], sup }] }, { hand: zug ? [BIRD] : [], heroes: [{ abil: [SM] }] }, { phase: 3, active: zug }); g.gs._beschworenDiesenZug = { turn: g.gs.turn, n: 2 }; g.on(/Demonic Invasion/, 'yes', { p: 0, kind: 'confirm' }); g.on(/Demonic Invasion/, ['hero-1-1'], { p: 0, kind: 'target' });
      await g.play(zug, BIRD, { hero: 0, slot: 1 }); r.push(['Rabbit', zug, sup.length, 400 - g.hp(1, 1), g.ps[0].spellsPlayedThisTurn || 0]); }
    // Unguarded Gate mitten in der ersten Fireball: Fireball bleibt der erste Spell des Hero (150 + 50), auch Teleportal bleibt der erste des Zuges
    for (const rx of [false, true]) { const g = await game({ hand: ['Fireball', 'Unguarded Gate'], heroes: [{ sup: rx ? ['Cheering Rabbit'] : [], abil: [DM, MA, SM] }] }, { hand: [MP], heroes: [{ abil: [DE] }] }, { phase: 3 }); g.on(/Fireball/, ['hero-1-0'], { p: 0, kind: 'target' }); g.on(/Master's/, 'yes', { p: 1 }); await g.play(0, 'Fireball', { hero: 0 }); r.push(['Gate', rx, 400 - g.hp(1, 0), g.ps[0].spellsPlayedThisTurn]); }
    return r;
  },
  // Spirit of the Shattered Trident: verlassen mehrere Artifacts gleichzeitig das Brett, gibt es EINE Frage, die alle rettet
  tridentEinmal: async () => {
    const r = [], T = 'Spirit of the Shattered Trident', drei = ['Heart of Ice', 'Diver Helmet', 'Vampiric Sword'], ab = [KF, MA, DM];
    const lauf = async (k, o) => { const g = await game({ gold: 40, hand: [BIRD, ...(o.gegner ? [] : [k])], heroes: [{ name: o.name, hp: o.hp, abil: o.abil || ab, sup: drei, st: o.st }, { sup: [T], abil: [SU, DE] }] }, { gold: 40, hand: o.gegner ? [k] : [], heroes: [{ abil: o.gab || [DM, DE, MA] }] }, { phase: o.phase || 3, active: o.gegner ? 1 : 0 });
      const vor = g.ps[0].hand.filter(c => c !== k).length; g.on(/Shattered Trident/, 'yes', { p: 0, kind: 'confirm', always: true }); g.on(new RegExp('^' + k), (x) => { const z = (x.validTargets || []).filter(t => !t.ineligible && t.owner === 0), eq = z.filter(t => t.type === 'equip' && t.heroIdx === 0).map(t => t.id); return eq.length ? eq.slice(0, x.config?.maxTotal || 9) : z.some(t => t.id === 'hero-0-0') ? ['hero-0-0'] : undefined; }, { kind: 'target', always: true });
      await (o.gegner ? g.play(1, k, { hero: 0 }) : o.tu ? o.tu(g) : g.play(0, k, { hero: 0 })); await g.settle();
      const h = g.ps[0].hand; r.push([k, g.prompts.filter(p => p.kind === 'confirm' && p.title === T).length, drei.filter(c => h.includes(c)).length, g.sup(0)[0].flat().filter(Boolean).length, h.filter(c => !drei.includes(c)).length - vor]); };
    await lauf('Blind Destruction', { gegner: true }); await lauf('Fire Bomb', { gegner: true, phase: 2 }); await lauf('Sun Beam', { gegner: true }); await lauf('Disarm', { gegner: true, phase: 2 }); await lauf('Pressure Projectile', { gegner: true });
    await lauf('Weapon Storm', {}); await lauf('Breaking Strike', {}); await lauf('Teleportation Powder', { gegner: true, phase: 2 });
    await lauf('Fireball', { gegner: true, hp: 50 });
    for (const [k, hp] of [['Weapon Absorption', 400], ['Last Second Escape', 50]]) { const g = await game({ gold: 40, hand: [BIRD, k], heroes: [{ hp, maxHp: 400, abil: ab, sup: drei }, { sup: [T], abil: [SU, DE] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1 });
      g.on(/Shattered Trident/, 'yes', { p: 0, kind: 'confirm', always: true }); g.on(/Fireball/, ['hero-0-0'], { p: 1, kind: 'target' }); g.on(new RegExp(k), 'yes', { p: 0, kind: 'confirm' }); g.on(new RegExp(k), (x) => x.validTargets.filter(t => t.type === 'equip').map(t => t.id).slice(0, x.config?.maxTotal || 9), { p: 0, kind: 'target', always: true });
      await g.play(1, 'Fireball', { hero: 0 }); await g.settle(); r.push([k, g.prompts.filter(p => p.kind === 'confirm' && p.title === T).length, drei.filter(c => g.ps[0].hand.includes(c)).length, g.sup(0)[0].filter(Boolean).length, g.hp(0, 0)]); }
    for (const ja of ['yes', 'no']) { const g = await game({ hand: [BIRD], heroes: [{ sup: ['Heart of Ice'] }, { sup: [T] }] }, { hand: ['Tengu Windstorm'], discard: ['Rebelliokai Terror Tengu'], heroes: [{ abil: [MA, DE, DM] }] }, { phase: 3, active: 1 }); const d = g.ps[0].mainDeck.length;
      g.on(/Tengu/, ['equip-0-0-0'], { p: 1, kind: 'target' }); g.on(/Shattered Trident/, ja, { p: 0, kind: 'confirm', always: true }); await g.play(1, 'Tengu Windstorm', { hero: 0 }); r.push(['Tengu', ja, g.prompts.filter(p => p.kind === 'confirm' && p.title === T).length, g.ps[0].hand, g.ps[0].mainDeck.length - d, g.sup(0)[0][0]]); }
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
