'use strict';
// Hilfsprozess zu `abschluss-h.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Kehrt eine besiegte Creature zurück (Cute Phoenix, Loyal Bone Dog, Trial of Coolness), nimmt sie niemand zusätzlich mit: Hunting, Sas'Za und Homecoming fragen dann nicht, und umgekehrt gibt es für eine mitgenommene Phoenix keine Wiederbelebung — die Karte existiert immer genau einmal
  doppelgaenger: async () => {
    const r = [];
    for (const [u, k] of [['Hunting', 'Phoenix'], ['Hunting', 'Bone Dog'], ['Hunting3', 'Trial'], ['Sas', 'Phoenix'], ['Sas', 'Bone Dog'], ['Homecoming', 'Phoenix'], ['Homecoming', 'Trial'], ['Ghazma', 'Bone Dog']]) {
      const X = k === 'Phoenix' ? 'Cute Phoenix' : 'Loyal Terrier';
      const g = await game({ hand: [...(u === 'Homecoming' ? [u] : []), ...(k === 'Bone Dog' ? ['Loyal Bone Dog'] : []), BIRD, BIRD], heroes: [{ abil: [SM, MA], sup: [X] }, { name: u === 'Sas' ? "Sas'Za, the Snaka Adventurer" : u === 'Ghazma' ? 'Ghazma, the Worm Feeder' : 'Gon, the Frostbringer' }] },
        { hand: ['Fireball'], heroes: [{ abil: [DM, KF, u === 'Hunting' ? ['Hunting'] : u === 'Hunting3' ? x3('Hunting') : []] }] }, { phase: 3, active: 1, def: 'yes', mut: (g) => { if (k === 'Trial') g.e.addExtraLife(g.e.cardInstances.find(c => c.name === X).counters, { by: 'Trial of Coolness' }); } });
      g.on(/^Fireball/, 'equip-0-0-0'); await g.play(1, 'Fireball', { hero: 0 }); const i = g.inst(0, 0, 0);
      r.push([u, k, gesamt(g, X), i ? `P0 ${g.hp(0, 0, 0)}` : g.sup(1)[0].includes(X) ? 'P1' : g.ps.findIndex(p => p.hand.includes(X)), g.ps[0].deletedPile.includes(X), zahl(g, /Hunting|Homecoming|Sas'Za/)]); }
    return r;
  },
  // Elixir of Immortality: auf jedem Todesweg (Attack, Creature-Effekt, Gift, Heldeneffekt) wird der Hero erst vollständig besiegt (Ausrüstung und Curse in die Ablage, Doom Clock zählt), dann belebt
  elixir: async () => {
    const r = [];
    for (const wie of ['Attack', 'Creature', 'Gift', 'Heldeneffekt']) { const g = await game({ hand: ['Elixir of Immortality'], heroes: [{}, { sup: ["Explosivo's Sword", 'Curse', BIRD] }] }, { area: 'Ritual Chamber', heroes: [{ name: 'Alice, the Puppeteer Girl', abil: [KF], sup: ['Suspicious Monster', BIRD, BIRD] }] }, { phase: 2, def: 'no' });
      await g.play(0, 'Elixir of Immortality'); await g.end(); const h = g.ps[0].heroes[1]; h.hp = 20; if (wie === 'Gift') h.statuses.poisoned = { stacks: 2, appliedBy: 1, appliedTurn: 1 };
      g.on(/./, 'hero-0-1', { kind: 'target', always: true });
      if (wie === 'Attack') { g.give(1, 'Quick Attack'); await g.phase(3); await g.play(1, 'Quick Attack', { hero: 0 }); } else if (wie === 'Creature') await g.creature(1, 0, 0); else if (wie === 'Heldeneffekt') await g.heroFx(1, 0); else await g.end();
      r.push([wie, h.hp, h.maxHp, g.sup(0)[1], g.ps[0].discardPile, g.ps[0].permanents.length, g.e.cardInstances.find(c => c.name === 'Ritual Chamber')?.counters.sacrifice || 0]); }
    return r;
  },
  // Soul Transmigration Ritual: der markierte Hero wird auch bei einem Tod durch einen Creature-Effekt gelöscht, das Elixir of Immortality bleibt liegen
  seele: async () => {
    const g = await game({ hand: ['Elixir of Immortality'], heroes: [{}, { hp: 20, st: { soul_transmitted: { source: 'Soul Transmigration Ritual', appliedBy: 0 } } }] }, { heroes: [{ sup: ['Suspicious Monster'] }] }, { phase: 2, def: 'no' });
    await g.play(0, 'Elixir of Immortality'); await g.end(); g.on(/./, 'hero-0-1', { kind: 'target', always: true }); await g.creature(1, 0, 0);
    return [g.ps[0].heroes[1].name, g.ps[0].permanents.map(p => p.name), g.ps[0].deletedPile];
  },
  // Styx, the Opened Gate: beim Abstieg ändern sich die HP nicht („stats are equal to its base Hero's stats")
  styx: async () => {
    const g = await game({ hand: ['Styx, the Opened Gate'], heroes: [{ name: 'Styx, the Gate to the Spirit World', hp: 300, maxHp: 500 }] }, { hand: ['Audience with a hostile King'], heroes: [{ abil: [DE] }] }, { phase: 2, mut: (g) => { g.gs.heroRevivalCount = 3; } });
    const h = g.ps[0].heroes[0]; await g.play(0, 'Styx, the Opened Gate', { hero: 0 }); const a = [h.name, h.hp, h.maxHp]; if (g.gs.activePlayer === 0) await g.end(); await g.phase(3); await g.play(1, 'Audience with a hostile King', { hero: 0 }); return [a, [h.name, h.hp, h.maxHp]];
  },
  // Great Immortal Hydra: auch unverletzt zerstört steht sie danach voll geheilt mit +50 HP da
  hydra: async () => {
    const r = [];
    for (const k of ['Zerstört', 'Opfer']) { const g = await game({ hand: ['Great Immortal Hydra'], heroes: [{ abil: [SM, ['Occultism']] }] }, { hand: ['500 Piranhas in a Monster Suit'], heroes: [{ abil: [SM] }] }, { phase: 3 });
      await g.play(0, 'Great Immortal Hydra', { hero: 0, slot: 0 }); const i = g.inst(0, 0, 0); await g.run(g.e.actionDestroyCard({ name: 'x', owner: k === 'Opfer' ? 0 : 1, controller: k === 'Opfer' ? 0 : 1 }, i, k === 'Opfer' ? { isSacrifice: true } : {})); await g.settle(); r.push([i.counters.currentHp, i.counters.maxHp]); }
    return r;
  },
  // Formwechsel: was eine Form ihrem Träger gibt, geht mit ihr — True Form (Karian, Broghan) hinterlässt keine Immunitäten, die ursprüngliche Form richtet sich wieder ein
  trueForm: async () => {
    const r = [];
    for (const [unten, oben] of [['Gon, the Frostbringer', 'Grand Inquisitor Karian'], ['Gon, the Frostbringer', 'Broghan, the Frozen Guardian of the North'], ['Broghan, the Frozen Guardian of the North', 'Gon, the Frostbringer']]) {
      const g = await game({ hand: ['True Form', oben], heroes: [{ name: unten, abil: [MA] }] }, {}, { phase: 3 }); const h = g.ps[0].heroes[0], st = () => Object.keys(h.statuses).filter(s => /immune/.test(s)).length;
      const vor = st(); await g.play(0, 'True Form', { hero: 0 }); const drin = [h.name === oben, st()]; await g.end(); await g.end();
      g.on(/Hero Effect/, (ep) => ({ optionId: (ep.options.find(o => /back/i.test(o.label + o.id)) || {}).id })); await g.heroFx(0, 0); r.push([vor, drin, h.name === unten, st()]);
      if (/Karian/.test(oben)) { await g.run(g.e.addHeroStatus(0, 0, 'negated', { duration: 1, appliedBy: 1, source: 'x' })); r.push(!!h.statuses.negated); } }
    return r;
  },
  // Formstapel: der Aufstieg merkt sich, was darunter liegt — unter Diamond, the Bulwark of Peace liegt die per True Form aufgelegte Diamond (erst danach „Transform back"), Tempeluna auf Tempeste wird beim Abstieg wieder zu Tempeste
  formstapel: async () => {
    const r = [], DK = 'Diamond, the Keeper of Peace', DB = 'Diamond, the Bulwark of Peace', TE = 'Tempeluna, the Convergence Fairy';
    const g = await game({ hand: ['True Form', DK, DB], heroes: [{ abil: [MA], sup: ['Divine Awakening'] }] }, {}, { phase: 3 }); const h = g.ps[0].heroes[0], info = () => g.e.trueFormRevertInfo(0, 0, 0)?.baseName || null;
    g.on(/^True Form/, DK); await g.play(0, 'True Form', { hero: 0 }); r.push([h.name, info()]); await g.phase(4); await g.play(0, DB, { hero: 0 }); r.push([h.name, info()]);
    await g.run(g.e.performDescend(0, 0, {})); r.push([h.name, h.maxHp, info()]); await g.run(g.e.performTrueFormRevert(0, 0, 0)); r.push([h.name, h.maxHp, h.atk, g.ps[0].discardPile.includes(DK)]);
    for (const [a, b] of [['Tempeste, the Weather Fairy', 'Luna, the Flame Fairy'], ['Luna, the Flame Fairy', 'Tempeste, the Weather Fairy']]) { const t = await game({ hand: [TE], heroes: [{ name: a }, { name: b }] }, {}, { phase: 2 }); await t.play(0, TE, { hero: 0 }); const x = t.ps[0].heroes[0], n = x.name; await t.run(t.e.performDescend(0, 0, {})); r.push([n, x.name, x.maxHp, x.atk]); }
    return r;
  },
  // ???, the Throne Robber: „when you Ascend this Hero"/„this Ascended Hero" ist Effekttext, kein Aufstiegsbonus — Stormkissed Waflav bekommt 2 Evolution Counters (aber keine Suche), Rescued Damsel Cecilia sofort ihr Extra-Leben; beim Abstieg gehen Extra-Leben und Heinz' HP-Zuschlag wieder mit
  raeuber: async () => {
    const r = [], S = '???, the Shapeshifter', R = '???, the Throne Robber', fall = (g) => g.run(g.e.actionDefeatHero({ name: 'x', owner: 1, controller: 1 }, g.ps[0].heroes[0], {})).then(() => g.settle());
    for (const z of ['Stormkissed Waflav', 'Rescued Damsel Cecilia', 'Future Tech Mecha Pilot Heinz']) for (const tod of z === 'Rescued Damsel Cecilia' ? [1, 0] : [0]) {
      const g = await game({ hand: [R, z], heroes: [{ name: S, sup: ["Explosivo's Sword"] }] }, {}, { phase: 2, def: 'no' }); const h = g.ps[0].heroes[0];
      await g.run(g.e.performAscension(0, 0, R, 0, { cheat: true })); await g.settle(); const n = g.ps[0].hand.length; g.on(/Throne Robber/, z, { always: true }); await g.heroFx(0, 0);
      const a = [h.name === z, h.maxHp, require('../cards/effects/_waflav-shared.js').getEvo(h), g.ps[0].hand.length - n]; if (tod) await fall(g); a.push(h.hp);
      await g.end(); await g.end(); a.push(h.name === R, h.hp, h.maxHp); if (z !== 'Future Tech Mecha Pilot Heinz') { await fall(g); a.push(h.hp); } r.push(a); }
    return r;
  },
  // Das Extra-Leben gehört der Rescued Damsel: die abgestiegene Cecilia hat es nicht mehr, ein Leben von Trial of Coolness behält sie
  damsel: async () => {
    const r = [], fall = (g) => g.run(g.e.actionDefeatHero({ name: 'x', owner: 1, controller: 1 }, g.ps[0].heroes[0], {})).then(() => g.settle());
    for (const trial of [false, true]) { const g = await game({ hand: ['Rescued Damsel Cecilia'], heroes: [{ name: 'Cecilia, the Harrowing Crusader' }] }, {}, { phase: 2, def: 'no' }), h = g.ps[0].heroes[0]; if (trial) g.e.addExtraLife(h, { by: 'Trial of Coolness' });
      await g.run(g.e.performAscension(0, 0, 'Rescued Damsel Cecilia', 0, { cheat: true })); await g.settle(); const n = g.e.countExtraLives(h); await g.run(g.e.performDescend(0, 0, {})); await fall(g); r.push([n, h.name, h.hp]); }
    return r;
  },
  // Abstieg von Future Tech Mecha Pilot Heinz: die +100 HP je Artefakt gehen mit; Abstieg zu Taio, the Sun Fencer: seine +20 ATK je Artefakt gelten sofort wieder und werden richtig abgezogen
  zuschlaege: async () => {
    const r = [], TA = "Taio, Absorber of the Mountain's Heart", w = (h) => [h.name, h.hp, h.maxHp, h.atk];
    let g = await game({ hand: ['Future Tech Mecha Pilot Heinz'], heroes: [{ name: 'Visionary Genius Heinz', sup: ["Explosivo's Sword"] }] }, {}, { phase: 2, def: 'no' }), h = g.ps[0].heroes[0];
    await g.run(g.e.performAscension(0, 0, 'Future Tech Mecha Pilot Heinz', 0, { cheat: true })); r.push(w(h)); await g.run(g.e.performDescend(0, 0, {})); r.push(w(h));
    g = await game({ hand: [TA, "Explosivo's Sword", 'Smug Coin'], gold: 60, heroes: [{ name: 'Taio, the Sun Fencer' }] }, {}, { phase: 2, def: 'no' }); h = g.ps[0].heroes[0]; await g.play(0, 'Smug Coin', { hero: 0, slot: 0 }); await g.play(0, "Explosivo's Sword", { hero: 0, slot: 1 }); r.push(w(h));
    await g.run(g.e.performAscension(0, 0, TA, 0, { cheat: true })); r.push(w(h)); await g.run(g.e.performDescend(0, 0, {})); r.push(w(h)); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, g.inst(0, 0, 1))); r.push(w(h));
    return r;
  },
  // ???, the Shapeshifter als Darion: legt er die Gestalt ab, behalten die Ausrüstungen im selben Platz ihren ATK-Bonus
  darion: async () => {
    const D = 'Darion, the Blood-Crazy Groundskeeper', g = await game({ hand: [D, "Explosivo's Sword"], gold: 60, heroes: [{ name: '???, the Shapeshifter' }] }, {}, { phase: 2, def: 'no' }), h = g.ps[0].heroes[0]; await g.play(0, "Explosivo's Sword", { hero: 0, slot: 0 }); const r = [h.atk];
    g.on(/Shapeshifter/, D); await g.heroFx(0, 0); r.push(h.name, h.atk); await g.end(); await g.end(); r.push(h.name, h.atk, g.sup(0)[0]); return r;
  },
  // Trial of Coolness belebt auch Tokens (mit ihren Werten, die Karte darunter gibt es nur einmal), Artifact Creatures und eine Creature in Alices geteilter Zone, wenn beide Kopien im selben Schlag fallen
  trial: async () => {
    const r = [], leben = (g, i) => g.e.addExtraLife(i.counters, { by: 'Trial of Coolness' });
    for (const k of ['Biomancy', 'Fantasy Buddy', 'Boulder', 'Robird', 'Powder Keg', 'Alice']) {
      const g = await game({ hand: k === 'Biomancy' ? ['Acid Vial'] : k === 'Fantasy Buddy' ? ['Meteor Crash'] : [], heroes: [{ name: k === 'Fantasy Buddy' ? 'Card Game Player Inya' : k === 'Alice' ? 'Alice, the Transfer Student' : undefined, abil: [DM, SM, k === 'Biomancy' ? ['Biomancy', 'Biomancy'] : []], sup: k === 'Robird' || k === 'Powder Keg' ? [k] : k === 'Alice' ? ['Hammer Horse'] : [] }] },
        { hand: k === 'Boulder' ? ['Boulder in a Bottle', 'Fireball'] : [k === 'Alice' ? 'Flame Avalanche' : 'Fireball'], heroes: [{ abil: [DM] }] }, { phase: k === 'Fantasy Buddy' ? 3 : 2, active: k === 'Boulder' || k === 'Alice' ? 1 : 0, def: 'yes' });
      if (k === 'Biomancy') { g.on(/Acid/, 'hero-1-2'); await g.play(0, 'Acid Vial'); } if (k === 'Fantasy Buddy') { g.on(/Meteor/, 'hero-1-2'); await g.play(0, 'Meteor Crash', { hero: 0 }); } if (k === 'Boulder') { g.on(/Boulder/, 'equip-0-0-0'); await g.play(1, 'Boulder in a Bottle'); }
      if (k === 'Alice') { g.e.zoneEintragen(0, 0, 0, 'Hammer Horse', 0); g.e._trackCard('Hammer Horse', 0, 'support', 0, 0); }
      const i = g.e.cardInstances.find(c => c.zone === 'support' && c.owner === 0 && c.heroIdx === 0), n = i.name, z = i.zoneSlot; leben(g, i); if (g.gs.activePlayer === 0) await g.end(); await g.phase(3); if (g.hp(0, 0, z) > 100) i.counters.currentHp = 100;
      g.on(/^Fireball/, `equip-0-0-${z}`); await g.play(1, k === 'Alice' ? 'Flame Avalanche' : 'Fireball', { hero: 0 }); const j = g.e.cardInstances.find(c => c.zone === 'support' && c.owner === 0 && c.heroIdx === 0 && c.name === n);
      r.push([k, !!j && j.id !== i.id, j ? g.hp(0, 0, z) : null, j ? g.e.isTokenCard(j) : null, gesamt(g, n), g.ps[0].deletedPile.concat(g.ps[1].deletedPile)]); }
    return r;
  },
  // Ein gerettetes Opfer (Great Immortal Hydra, Barrier of Undying) wurde nicht geopfert: Rakah, Serket, Thuly, Temple of Sacrifice und die Chaorcs lösen nicht aus und der Opferzähler steigt nicht; ein echtes Opfer zählt wie immer
  gerettet: async () => {
    const r = [];
    for (const [x, hand] of [['Barkeeper', []], ['Great Immortal Hydra', []], ['Barkeeper', ['Barrier of Undying']]]) {
      const g = await game({ hand, area: 'Temple of Sacrifice', deck: [BIRD, BIRD, BIRD, BIRD], heroes: [{ name: 'Rakah, the Loan Shark', abil: [['Occultism'], MA], sup: [x, 'Bonded Companion Thuly', 'Ferocious Jaguar Warrior'] }, { name: 'Serket, Dread of the Desert', sup: ['Chaorc Ruin Mourner', 'Chaorc Corpse Cannibal'] }] }, {}, { phase: 2, def: 'yes' });
      g.on(/^Occultism/, 'equip-0-0-0'); g.on(/./, 'hero-1-1', { kind: 'target', always: true }); await g.freeAbility(0, 0, 0);
      r.push([x, hand.length, g.sup(0)[0][0], g.ps[0].heroes[0].atk, 400 - g.hp(1, 1), g.log(/serket_prey/).length, zahl(g, /Cannibal|Temple/), g.ps[0]._creaturesSacrificedThisTurn || 0]); }
    return r;
  },
  // Chosen Sacrifice und Sacred Cattle: ihr eigenes Opfer zählt erst, wenn sie wirklich weg sind — mit Barrier of Undying gerettet gibt es weder Karte/Gold noch Stun
  geretteteSelbst: async () => {
    const r = [];
    for (const x of ['Chosen Sacrifice', 'Sacred Cattle']) for (const b of [0, 1]) { const g = await game({ hand: b ? ['Barrier of Undying'] : [BIRD], heroes: [{ abil: [['Occultism'], MA], sup: [x] }] }, {}, { phase: 2, def: 'yes' });
      g.on(/^Occultism/, 'equip-0-0-0'); g.on(/Sacred/, (ep) => ep.validTargets.some(t => t.id === 'hero-1-1') ? ['hero-1-1'] : [ep.validTargets[0].id], { kind: 'target', always: true }); await g.freeAbility(0, 0, 0); r.push([x, b, g.sup(0)[0][0], zahl(g, new RegExp(x)), !!g.ps[1].heroes[1].statuses.stunned]); }
    return r;
  },
  // Ladder to the Sky: wird das Opfer gerettet, ist die Karte gespielt und bezahlt (ohne Wirkung) statt kostenlos zurück auf der Hand
  leiter: async () => {
    const r = [], L = 'Ladder to the Sky';
    for (const x of ['Great Immortal Hydra', 'Barkeeper']) { const g = await game({ gold: 40, hand: [L], deck: [BIRD, 'Archer', 'Greatmaw Shark'], heroes: [{ abil: [MA], sup: [x] }] }, {}, { phase: 2, def: 'yes' });
      const gold = g.ps[0].gold; await g.play(0, L); r.push([x, g.ps[0].hand.includes(L), g.ps[0].discardPile.includes(L), g.ps[0].gold - gold, g.ps[0]._ladderPending?.length || 0, !!g.gs._opferFizzle]); }
    return r;
  },
  // Zombified Assault wird auch für eine besiegte Artifact Creature angeboten (ohne Level kein Schaden), für eine gewöhnliche Creature wie bisher
  zombie: async () => {
    const r = [];
    for (const x of ['Robird', 'Loyal Terrier']) { const g = await game({ hand: ['Zombified Assault'], heroes: [{ abil: [DE], sup: [x] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1, def: 'yes' });
      g.on(/^Fireball/, 'equip-0-0-0'); await g.play(1, 'Fireball', { hero: 0 }); r.push([x, zahl(g, /Zombified/), g.sup(0)[0][0], g.hp(0, 0, 0), 400 - g.hp(1, 0)]); }
    return r;
  },
  // Chaorc Rider Warg: die Creature, für deren Tod er kommt, löst ihren eigenen „when you sacrifice a Creature"-Effekt nicht für sich selbst aus, eine andere tut es — und wessen Text „when you sacrifice THIS Creature" sagt (Chosen Sacrifice, Sacred Cattle), bekommt seine Wirkung, denn die Tote gilt als geopfert
  warg: async () => {
    const r = [];
    for (const [x, y] of [['Chaorc Corpse Cannibal', ''], ['Chaorc Ruin Mourner', ''], ['Ferocious Jaguar Warrior', ''], ['Barkeeper', 'Chaorc Corpse Cannibal'], ['Chosen Sacrifice', ''], ['Sacred Cattle', '']]) { const g = await game({ hand: ['Chaorc Rider Warg'], heroes: [{ abil: [SM], sup: [x, y] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1, def: 'yes' });
      g.on(/^Fireball/, 'equip-0-0-0'); await g.play(1, 'Fireball', { hero: 0 }); r.push([x, y, g.sup(0)[0].includes('Chaorc Rider Warg'), zahl(g, /Cannibal|Mourner|Jaguar|Chosen|Cattle/), g.ps[1].heroes.some(h => h.statuses.stunned)]); }
    return r;
  },
  // Trial of Dominance: legt Dive Bomblebee mittendrin eine Creature unter das Deck, ist sie kein Ziel mehr und wird nicht zusätzlich gelöscht
  massentod: async () => {
    const g = await game({ heroes: [{ sup: ['Loyal Terrier', 'Hammer Horse', 'Lunatic Golem'] }] }, { hand: ['Trial of Dominance'], heroes: [{ abil: [DM, DE, SM], sup: ['Dive Bomblebee'] }] }, { phase: 3, active: 1, def: 'yes' });
    g.on(/Dive/, (ep) => { const t = ep.validTargets.find(t => t.cardName === 'Hammer Horse'); return t ? [t.id] : null; }, { always: true }); await g.play(1, 'Trial of Dominance', { hero: 0 });
    return [g.sup(0)[0], g.ps[0].deletedPile, g.ps[0].mainDeck.slice(-1), gesamt(g, 'Hammer Horse')];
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
