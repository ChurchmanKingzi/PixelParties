'use strict';
// Hilfsprozess zu `abschluss-mc.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Opfer-Beschwörung direkt auf den Platz des Opfers (Teocuilatl, White Dragoneer, King Trex): Rubin wird gefragt und Drowned Remains darf antworten, wie beim freien Platz
  tauschOpfer: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah';
    for (const [n, o] of [['Archer of Teocuilatl', BIRD], ['Guardian of Teocuilatl', BIRD], ['Warrior of Teocuilatl', BIRD], ['White Dragoneer', 'Flaming Dragonegg'], ['Gigantisaur King Trex', 'Gigantisaur Spinor'], ['Suspicious Monster', BIRD]]) for (const slot of n === 'Suspicious Monster' ? [0] : [0, 1]) {
      const g = await game({ hand: [n, 'Fireball'], heroes: [{ name: Z, abil: [SM, DM], sup: [o] }, { name: 'Rubin, the Dragoneer Champion', abil: [DM] }] }, {}, { phase: 2 }); await g.play(0, n, { hero: 0, slot });
      const h = await game({ hand: [n], heroes: [{ name: Z, abil: [SM, DM], sup: [o] }] }, { hand: ['Drowned Remains'], gold: 30 }, { phase: 2 }); await h.play(0, n, { hero: 0, slot });
      r.push([n, slot, zahl(g, /Rubin/), zahl(h, /Drowned/)]); }
    return r;
  },
  // Das ersetzte Opfer behält seinen eigenen Text: Greatmaw Remora wird gelöscht, Pollution Piranha kostet eine Handkarte
  tauschText: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah';
    for (const n of ['Archer of Teocuilatl', 'Suspicious Monster']) for (const o of ['Greatmaw Remora', 'Pollution Piranha']) { const g = await game({ hand: [n, BIRD, BIRD], heroes: [{ name: Z, abil: [SM], sup: [o] }] }, {}, { phase: 2 });
      await g.play(0, n, { hero: 0, slot: 0 }); r.push([n, o, g.sup(0)[0][0], g.ps[0].deletedPile, g.ps[0].discardPile, g.ps[0].hand]); }
    return r;
  },
  // Ein Opfer als Preis kann niemand retten: King Trex, Loyal Rottweiler und Sabrina fragen Monia nicht, Guardian of Teocuilatl nicht den eigenen Warrior
  opferPreis: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah', M = { hand: [BIRD, BIRD, BIRD], heroes: [{ name: 'Cool Rescuer Monia' }] }, uhr = (g) => { const c = g.e.cardInstances.find(i => i.name === 'Doom Clock'); c.counters.doom = 2; }, monia = (g) => { g.gs.heroFlags = { ...g.gs.heroFlags, '1-0': { moniaProtection: true } }; return g; };
    for (const slot of [0, 1]) { const g = await game({ hand: ['Gigantisaur King Trex'], heroes: [{ name: Z, abil: [SM], sup: ['Gigantisaur Spinor'] }] }, M, { phase: 2, mut: monia }); await g.play(0, 'Gigantisaur King Trex', { hero: 0, slot }); r.push([zahl(g, /Monia/), g.sup(0)[0]]); }
    let g = await game({ deck: ['Loyal Hountriever'], heroes: [{ name: Z, abil: [SM], sup: ['Loyal Rottweiler'] }] }, M, { phase: 2, mut: monia }); await g.creature(0, 0, 0); r.push([zahl(g, /Monia/), g.sup(0)[0]]);
    g = await game({ deck: ['Booby Trap'], heroes: [{ name: 'Sabrina, the Psychic Witch', sup: ['Gigantisaur Spinor'] }] }, M, { phase: 2, mut: monia }); await g.heroFx(0, 0); r.push([zahl(g, /Monia/), g.sup(0)[0]]);
    g = await game({ area: 'Doom Clock', heroes: [{ name: Z, abil: [SM], sup: ['Guardian of Teocuilatl', 'Warrior of Teocuilatl'] }] }, { hand: ['Cataclysm'], heroes: [{ abil: [DM, DE, MA] }] }, { active: 1, phase: 3, mut: uhr }); await g.play(1, 'Cataclysm', { hero: 0 }); r.push([zahl(g, /on Guardian|to Guardian/), g.sup(0)[0][0]]);
    return r;
  },
  // Steam Dwarf Engineer, The Egg of God und Mut-Ant Larva: die Creature aus dem Deck ist durch ein Opfer beschworen (Rubin wird gefragt)
  opferEffekt: async () => {
    const r = [], P = (sup, deck) => ({ hand: ['Fireball'], deck, heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM], sup: [sup] }, { name: 'Rubin, the Dragoneer Champion', abil: [DM] }] });
    let g = await game(P('Steam Dwarf Engineer', [BIRD]), {}, { phase: 2 }); g.inst(0, 0, 0).counters.currentHp = g.inst(0, 0, 0).counters.maxHp = 200; g.on(/Engineer/, BIRD); await g.creature(0, 0, 0); r.push([zahl(g, /Rubin/), g.sup(0)[0][0]]);
    for (const n of ['The Egg of God', 'Mut-Ant Larva']) { g = await game(P(n, n === 'The Egg of God' ? [BIRD] : ['Mut-Ant Soldier']), {}, { active: 1, phase: 3 }); await g.end(); r.push([zahl(g, /Rubin/), g.sup(0)[0][0]]); }
    return r;
  },
  // Gigantisaur Chimera per Effekt aus der Hand (Deepsea Castle, Shapeshift, Vullary): sie kann nicht ihre eigenen Kosten bezahlen; durch Shapeshift beschworen endet der Zug
  chimera: async () => {
    const r = [], C = 'Gigantisaur Chimera', H4 = [C, 'Gigantisaur Spinor', 'Gigantisaur Pteranos', 'Gigantisaur Brachion'], Z = 'Zamorin, the Spice Rajah';
    const zeig = (g) => [gesamt(g, C), g.find(/Chimera/)[0]?.ep?.eligibleIndices?.map(i => i).length, g.gs.activePlayer];
    let g = await game({ hand: H4, area: 'Deepsea Castle', heroes: [{ name: Z, abil: [SM], sup: ['Dragolfin'] }] }, {}, { phase: 2 }); await g.area(0, 0, 'Deepsea Castle'); r.push(['Castle', ...zeig(g)]);
    g = await game({ hand: ['Shapeshift', ...H4], heroes: [{ name: Z, abil: [SM, MA], sup: ['Dragolfin'] }] }, {}, { phase: 3 }); await g.play(0, 'Shapeshift', { hero: 0 }); r.push(['Shapeshift', ...zeig(g)]);
    g = await game({ hand: H4, heroes: [{ name: Z, sup: ['Unsettling Opportunist Vullary'] }] }, {}, { phase: 2 }); const v = g.inst(0, 0, 0); v.counters.attachedHero = 'Cute Princess Mary'; v.counters.attachedHeroOwner = 0; g.on(/Vullary/, C); await g.creature(0, 0, 0); r.push(['Vullary', ...zeig(g)]);
    return r;
  },
  // Eine besiegte Creature gibt nichts mehr: Elven Forager senkt den Elven Rider nicht mehr, Angler Angel erhöht den Todes-Schaden eines gleichzeitig besiegten Exploding Skull nicht
  sterbend: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah';
    let g = await game({ hand: ['Elven Rider'], heroes: [{ name: Z, sup: ['Elven Forager'] }, null, null] }, { hand: ['Fireball'], heroes: [{ abil: [DM, MA] }] }, { active: 1, phase: 3 }); g.on(/Fireball/, ['equip-0-0-0']); await g.play(1, 'Fireball', { hero: 0 }); r.push([zahl(g, /Elven Rider/), g.sup(0)[0][0]]);
    for (const s of [['Exploding Skull', 'Angler Angel'], ['Angler Angel', 'Exploding Skull']]) { g = await game({ heroes: [{ name: Z, sup: s }] }, { heroes: [{ name: Z }] }, { phase: 3 });
      await g.run(g.e.processCreatureDamageBatch([0, 1].map(i => ({ inst: g.inst(0, 0, i), amount: 900, type: 'other', source: { name: 'X', owner: 1, controller: 1 }, sourceOwner: 1, canBeNegated: true })))); r.push(400 - g.hp(1, 0)); }
    return r;
  },
  // Deepsea Horror Clown im Zug des Gegners beschworen: im laufenden Zug noch freie Zielwahl, erst in dessen nächstem Zug gebunden; Hardy Slime dort nur bis zum Ende dieses Zuges
  clown: async () => {
    const g = await game({ hand: ['Deepsea Horror Clown'], heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM], sup: ['Call of the Deepsea', BIRD, BIRD] }] }, { heroes: [{ abil: [SM], sup: ['Dragolfin', 'Future Tech Mech'] }] }, { active: 1, phase: 2 });
    g.inst(0, 0, 1).counters.currentHp = 20; g.on(/Dragolfin/, ['equip-0-0-1']); await g.creature(1, 0, 0); g.on(/Mech/, ['hero-0-0'], { always: true }); await g.creature(1, 0, 1); await g.end(); await g.end(); await g.creature(1, 0, 1);
    const h = await game({ hand: ['Hardy Slime'], heroes: [{ abil: [SM] }] }, {}, { active: 1, phase: 3 }); await h.run(h.e.summonCreatureWithHooks('Hardy Slime', 0, 0, 0, { source: 'x' }));
    return [g.find(/Mech/).map(p => p.ids.filter(i => /^(hero|equip)-0-/.test(i)).length > 1), h.inst(0, 0, 0).counters.forcesTargeting_untilTurn - h.gs.turn];
  },
  // Warrior of Teocuilatl, Elusive Hind und Cool Rescuer Monia fragen bei 0 Schaden nicht
  nullSchaden: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah', uhr = (g) => { const c = g.e.cardInstances.find(i => i.name === 'Doom Clock'); if (c) c.counters.doom = 2; g.gs.heroFlags = { ...g.gs.heroFlags, '0-0': { moniaProtection: true } }; };
    for (const [held, sup] of [[Z, 'Warrior of Teocuilatl'], [Z, 'Elusive Hind'], ['Cool Rescuer Monia', BIRD]]) for (const k of [0, 18]) { const g = await game({ hand: [BIRD, BIRD, BIRD], area: 'Doom Clock', heroes: [{ name: held, sup: [sup] }] }, { rawDeck: Array(k).fill(BIRD), heroes: [{ abil: [SM], sup: ['Dragolfin'] }] }, { active: 1, phase: 2, mut: uhr });
      g.on(/Dragolfin/, ['equip-0-0-0']); await g.creature(1, 0, 0); r.push([sup, k, g.prompts.filter(p => p.pi === 0).length > 0]); }
    return r;
  },
  // Schaden, der nicht verringert oder negiert werden kann (Test Dummy, Gigantisaur Brachion): Warrior of Teocuilatl negiert die ganze Karte auf der Creature und hält ihn auf, egal auf welchem Platz (Nr. 92)
  unnegierbar: async () => {
    const r = [], uhr = (g) => { g.e.cardInstances.find(i => i.name === 'Doom Clock').counters.doom = 2; };
    for (const z of ['Test Dummy', 'Gigantisaur Brachion']) for (const s of [0, 1]) { const sup = s ? ['Warrior of Teocuilatl', z] : [z, 'Warrior of Teocuilatl'], g = await game({ area: 'Doom Clock', heroes: [{ name: 'Zamorin, the Spice Rajah', sup }] }, { rawDeck: Array(18).fill(BIRD), heroes: [{ abil: [SM], sup: ['Dragolfin'] }] }, { active: 1, phase: 2, mut: uhr });
      g.on(/Dragolfin/, ['equip-0-0-' + s]); await g.creature(1, 0, 0); r.push([z, s, g.sup(0)[0][s] ? g.inst(0, 0, s).counters.currentHp ?? 400 : 0, zahl(g, /Warrior/)]); }
    return r;
  },
  // Deepsea Monstrosity als Siren: Schaden an einer Creature löst keinen Serverfehler mehr aus
  siren: async () => {
    const g = await game({ hand: ['Deepsea Monstrosity'], heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM], sup: ['Deepsea Bats', 'Deepsea Siren'] }] }, {}, { phase: 2 }); await g.play(0, 'Deepsea Monstrosity', { hero: 0, slot: 0 });
    const n = errs.length; await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1 }, g.inst(0, 0, 0), 10, 'other', { sourceOwner: 1 })); return [g.sup(0)[0][0], errs.length - n];
  },
  // Charm of Balance und The Stormblade: jeder gegnerische Effekt zählt einzeln, auch zwei gleichnamige Creatures oder Pocket Catapults in einer Phase; Heavy Hit (Schaden und Stun) bleibt einer
  charm: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah', A = 'Elven Archer', bal = (g) => g.inst(0, 0, 0)?.counters.balance || 0;
    for (const l of [[A, A], [A, 'Burning Skeleton'], ['Pocket Catapult', 'Pocket Catapult']]) { const g = await game({ heroes: [{ name: Z, sup: ['Charm of Balance'] }] }, { heroes: [{ sup: l }] }, { active: 1, phase: 2, def: 'no' }); g.on(/./, ['hero-0-0'], { p: 1, kind: 'target', always: true });
      for (const i of [0, 1]) await (l[0] === A ? g.creature(1, 0, i) : g.equip(1, 0, i)); r.push([...l, bal(g)]); }
    let g = await game({ heroes: [{ name: Z, sup: ['Charm of Balance'] }] }, { hand: ['Heavy Hit'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3, def: 'no' }); g.on(/./, ['hero-0-0'], { p: 1, kind: 'target', always: true }); await g.play(1, 'Heavy Hit', { hero: 0 }); r.push(['Heavy Hit', bal(g), !!g.ps[0].heroes[0].statuses.stunned]);
    g = await game({ heroes: [{ name: Z, sup: ['The Stormblade'] }] }, { hand: [BIRD, 'Heal', 'Fireball'], heroes: [{ sup: [A, A] }] }, { active: 1, phase: 2, def: 'no' }); g.on(/./, ['hero-0-0'], { p: 1, kind: 'target', always: true });
    for (const i of [0, 1]) { const n = g.e.actionLog.length; await g.creature(1, 0, i); r.push(['Stormblade', g.e.actionLog.slice(n).some(x => /storm|shuffle/i.test(JSON.stringify(x)))]); }
    return r;
  },
  // Possessed Blade of Sinister Vengeance kostet auch bei Cool Repair, Lolek und Darion den halben Preis mal die Abilities des Trägers
  klinge: async () => {
    const r = [], PB = 'Possessed Blade of Sinister Vengeance', A3 = [['Luck', 'Luck'], ['Charme'], ['Leadership']], gold = async (g, tun) => { const v = g.ps[0].gold; await tun(); r.push([g.sup(0)[0][0], v - g.ps[0].gold]); };
    for (const abil of [A3, []]) { const g = await game({ hand: ['Cool Repair'], gold: 40, discard: [PB], heroes: [{ name: 'Zamorin, the Spice Rajah', abil }, null, null] }, {}, { phase: 2 }); await gold(g, () => g.play(0, 'Cool Repair')); }
    let g = await game({ gold: 40, discard: [PB], heroes: [{ name: 'Lolek, the Shard Knight', abil: A3 }, null, null] }, {}, { phase: 2 }); g.on(/./, (ep) => ({ optionId: (ep.options.find(o => /equip/i.test(o.id + o.label)) || ep.options[0]).id }), { kind: 'optionPicker', always: true }); g.on(/./, PB, { kind: 'cardGallery', always: true }); await gold(g, () => g.heroFx(0, 0));
    g = await game({ hand: ['Attack', PB], gold: 40, heroes: [{ name: 'Darion, the Blood-Crazy Groundskeeper', abil: A3 }, null, null] }, { heroes: [{ hp: 30 }] }, { phase: 3 }); g.on(/^Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Darion/, PB, { kind: 'cardGallery' }); await gold(g, () => g.play(0, 'Attack', { hero: 0 }));
    return r;
  },
  // Wird ein Hero mit den passenden Karten erst (wieder) zu seiner Grundform (Abstieg, True Form), kann er sofort aufsteigen: Layn mit dem Hammer, ebenso Arthor, Kohta, Lolek und Riffel
  aufstieg: async () => {
    const r = [], L = 'Layn, Defender of Deri', LM = "Layn, Master of Deri's Relic", H = 'Earth-Shattering Hammer, Relic of Deri', name = (g) => g.ps[0].heroes[0].name;
    let g = await game({ hand: [LM, LM, H], gold: 80, heroes: [{ name: L }] }, { hand: ['Audience with a hostile King'], heroes: [{ abil: [DE] }] }, { phase: 2 }); await g.play(0, H, { hero: 0 }); await g.play(0, LM, { hero: 0 }); r.push(name(g)); await g.phase(3); await g.play(1, 'Audience with a hostile King', { hero: 0 }); r.push(name(g), g.sup(0)[0][0]); await g.end(); await g.play(0, LM, { hero: 0 }); r.push(name(g));
    for (const [b, eqs, a] of [[L, [H], LM], ['Arthor, the King of Blackport', ['Legendary Sword of a Barbarian King', 'Summoning Circle'], 'Arthor, Inheritor of the Barbarian Sword'], ['Lolek, the Shard Knight', ['Shattered Trident, Treasure of the Deepsea', 'Diver Helmet'], 'Lolek, Mender of the Shattered Trident'], ['Kohta, the Silent Observer', ['Super-Killing Knife, the Tool of Liquidation', 'Summoning Instructions'], 'Kohta, Master of Super-Killing']]) {
      g = await game({ hand: ['True Form', b, a], gold: 80, heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [MA], sup: eqs }] }, {}, { phase: 3 }); await g.play(0, 'True Form', { hero: 0 }); r.push([name(g), !!g.state[0].players[0].heroes[0].ascensionReady]); }
    return r;
  },
  // Phalanx Pike und Heart-Shaped Bow: Attacks ihres Trägers lösen auch Defending the Gate, Cybug SCARAB, Lunar Eclipse, Afflicted Vermin und die Status-Surprises nicht aus
  pike: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah';
    for (const e of ['Club of Gobbo', 'Phalanx Pike', 'Heart-Shaped Bow, the Final Proof of Cuteness']) { const z = [];
      for (const [karte, sur, sup, o = {}] of [['Attack', 'Defending the Gate', [BIRD], { ziel: 'equip-1-0-0' }], ['Attack', 'Cybug SCARAB', [], { hand: ['Golden Ankh'], tot: 1 }], ['Attack', 'Lunar Eclipse', ['Lunatic Cycle - New Moon']], ['Heavy Hit', 'Reflection', []], ['Heavy Hit', 'Cactus Creature', []], ["YOU'RE ALIVE?!", 'Afflicted Vermin', [BIRD]]]) {
        const host = { name: Z, abil: [DE, MA, sur.includes('SCARAB') ? SM : SU], sup, sur }, opfer = { name: Z, hp: 30, maxHp: 400 };
        if (sur === 'Afflicted Vermin' || sur === 'Cactus Creature') host.abil = [DE, SM, MA];
        const g = await game({ hand: [karte], discard: [BIRD], heroes: [{ name: Z, abil: [KF], sup: [e] }] }, { hand: o.hand || [], heroes: o.tot ? [opfer, host] : [host, { name: Z }] }, { phase: 3, turn: 9 }); await g.run(g.e.runHooks('onGameStart', {}));
        if (karte !== "YOU'RE ALIVE?!") g.on(new RegExp('^' + karte), [o.ziel || 'hero-1-0'], { p: 0, kind: 'target' }); await g.play(0, karte, { hero: 0 }); z.push(g.prompts.some(p => p.pi === 1 && (p.title || '') + (p.msg || '') !== '' && ((p.title || '') + (p.msg || '')).includes(sur.split(' ')[0]))); }
      r.push([e, ...z]); }
    return r;
  },
  // Club of Gobbo schlägt Chuck und Inya auch im Zug des Gegners durch; der 100-Deckel von Prophecy of Tempeste greift nicht gegen unreduzierbaren Schaden von Club of Gobbo und Ida, gegen gewöhnlichen schon
  club: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah', C = 'Club of Gobbo';
    for (const h of ['Chuck, the Crazy Veteran', 'Card Game Player Inya']) { const g = await game({ hand: ['Party Crasher'], heroes: [{ name: Z, atk: 60, abil: [KF], sup: [C] }] }, { hand: ['Heal'], heroes: [{ name: h, hp: 100, abil: [SU], sup: h.includes('Inya') ? ['Heal'] : [] }] }, { active: 1, phase: 3 });
      const b = g.inst(1, 0, 0); if (b) Object.assign(b.counters, { _fantasyBuddyToken: true, currentHp: 10, maxHp: 10 }); const v = g.hp(1, 0); g.on(/./, ['hero-1-0'], { p: 1, kind: 'target', always: true }); await g.play(1, 'Heal', { hero: 0 }); r.push([h, v - g.hp(1, 0)]); }
    for (const [held, sup, karte] of [[Z, [C], 'Attack'], [Z, [], 'Attack'], ['Ida, the Adept of Destruction', [], 'Fireball']]) { const g = await game({ hand: [karte], heroes: [{ name: held, atk: 270, abil: [DM], sup }] }, { heroes: [{ name: Z, sup: ['Prophecy of Tempeste'] }] }, { phase: 3, def: 'no' });
      g.on(/./, ['hero-1-0'], { p: 0, kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push([held, sup[0] || '', 400 - g.hp(1, 0)]); }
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
