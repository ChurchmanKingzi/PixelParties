'use strict';
// Hilfsprozess zu `abschluss-b.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Angler Angel: von zwei gleichnamigen Creatures desselben Heroes bekommt jede ihre +50 (Cannon Tower 150 → 200, zwei Loyal Terrier 50 → 100)
  anglerJeKopie: async () => {
    const g = await game({ heroes: [{ abil: [SM], sup: ['Cannon Tower', 'Cannon Tower', 'Angler Angel'] }] }, { heroes: [{}, { sup: ['Cannon Tower', 'Cannon Tower'] }] }, { phase: 2 }); let k = 0;
    g.on(/Cannon Tower/, () => ['equip-1-1-' + k++], { always: true, kind: 'target' }); await g.creature(0, 0, 0); await g.creature(0, 0, 1);
    const h = await game({ heroes: [{ abil: [SM], sup: ['Loyal Terrier', 'Loyal Terrier', 'Angler Angel'] }, { sup: ['Loyal Beagle'] }] }, { heroes: [{ sup: ['Cannon Tower', 'Cannon Tower'] }] }, { phase: 2 }); let j = 0;
    h.on(/Terrier/, () => ['equip-1-0-' + j++], { always: true, kind: 'target' }); await h.run(h.e.actionDestroyCard({ name: 'x', owner: 0 }, h.inst(0, 1, 0))); await h.settle();
    return [g.hp(1, 1, 0), g.hp(1, 1, 1), h.hp(1, 0, 0), h.hp(1, 0, 1)];
  },
  // Angler Angel erhöht den Spiegelschaden der Deepsea Siren nicht (30 bleiben 30)
  anglerSiren: async () => {
    const g = await game({ hand: ['Deepsea Siren'], heroes: [{ abil: [SM], sup: ['Deepsea Pirate', 'Angler Angel'] }] }, {}, { phase: 3 }); g.on(/Siren/, 'hero-1-0', { kind: 'target', always: true });
    await g.play(0, 'Deepsea Siren', { hero: 0, slot: 2 }); const s = g.inst(0, 0, 2); await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, heroIdx: 0 }, s, 30, 'destruction_spell', { sourceOwner: 1 }));
    return [s.name, 400 - g.hp(1, 0)];
  },
  // Fireshield: der Rückstoß trifft den Loyal Terrier, der geschossen hat, nicht den negierten gleichnamigen daneben
  terrierRueckstoss: async () => {
    const g = await game({ heroes: [{ abil: [SM], sup: ['Loyal Terrier', 'Loyal Terrier'] }, { sup: ['Loyal Beagle'] }] }, { hand: ['Fireshield'], heroes: [{ abil: [['Destruction Magic']] }] }, { phase: 2 }); g.inst(0, 0, 0).counters.negated = 1;
    g.on(/Terrier/, 'hero-1-0', { kind: 'target' }); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0 }, g.inst(0, 1, 0))); await g.settle(); return [zahl(g, /^Fireshield/), g.hp(0, 0, 0), g.hp(0, 0, 1)];
  },
  // Biomancy Token: seine Wirkung ist ein Creature-Effekt — Booby Trap trifft den Token und negiert, Frost Rune friert ihn ein
  biomancyFallen: async () => {
    const g = await game({ hand: ['Elixir of Strength'], heroes: [{ abil: [x3('Biomancy')] }] }, { heroes: [{ sur: 'Booby Trap', abil: [['Destruction Magic']] }, { sur: 'Frost Rune', abil: [DE] }] }, { phase: 2 });
    await g.play(0, 'Elixir of Strength'); await g.end(); await g.end(); const h = g.inst(0, 0, 0); h.counters.maxHp = h.counters.currentHp = 200;
    g.on(/Biomancy Token/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); const a = [g.hp(1, 0), g.hp(0, 0, 0)]; await g.end(); await g.end();
    g.on(/Biomancy Token/, 'hero-1-1', { kind: 'target' }); await g.creature(0, 0, 0); return [a, zahl(g, /Booby Trap/), zahl(g, /Frost Rune/), g.hp(1, 1), !!h.counters.frozen];
  },
  // Infected Greatmaw: die Surprise-Frage nennt die Karte des laufenden Effekts, nicht zweimal den Hero
  greatmawFrage: async () => {
    const g = await game({ heroes: [{ sup: ['Infected Greatmaw', 'Bird', 'Bird'] }] }, { heroes: [{ sur: 'Jumpscare', abil: [['Decay Magic']] }] }, { phase: 2 });
    g.on(/Choose one of your Heroes/, 'hero-0-0', { kind: 'target' }); g.on(/Sacrifice/, 'equip-0-0-1', { kind: 'target' }); g.on(/Greatmaw/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0);
    return g.find(/^Jumpscare/).map(p => p.msg);
  },
  // Taio: eine mit Treasure Theft geholte Ausrüstung zählt einmal (+20), und beim Ablegen geht der Bonus ganz zurück
  taioDieb: async () => {
    const g = await game({ gold: 50, hand: ['Treasure Theft'], heroes: [{ name: 'Taio, the Sun Fencer', abil: [['Thieving'], ['Fighting'], ['Magic Arts']] }] }, { heroes: [{ sup: ['Mana-Consuming Blade'] }] }, { phase: 2 }); const T = g.ps[0].heroes[0], a = T.atk;
    g.on(/./, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Treasure Theft', { hero: 0 }); if (!g.sup(0)[0][0]) { await g.phase(3); await g.play(0, 'Treasure Theft', { hero: 0 }); }
    const b = T.atk, sup = g.sup(0)[0]; await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); return [a, sup, b, T.atk];
  },
  // Punkt vor Strich: Petrification Break, Fern, Spectral Armor und Hel halbieren zuerst, danach folgen −100 (Tempeste) bzw. +50 (Warhorse) — bei 400 also 100 und 250
  halbieren: async () => {
    const r = [];
    for (const [neben, sup] of [['Tempeste, the Weather Fairy', []], [undefined, ['Warhorse']]]) for (const w of ['Crying Seagulls', 'Petrification Break', 'Fern, the Liberated Fairy', 'Spectral Armor', 'Hel, the Bound Specter']) {
      const hel = /^Hel/.test(w), g = await game({ hand: ['Attack'], heroes: [{ atk: 400, sup }] }, { hand: w === 'Spectral Armor' ? [w] : [], heroes: [{ name: hel ? w : undefined, hp: 1000, maxHp: 1000, abil: [MA], sup: [hel ? 'Club of Gobbo' : w === 'Spectral Armor' ? '' : w] }, { name: neben }] }, { phase: 3 });
      if (hel) g.inst(1, 0, 0).counters._helEffectEquip = true;
      if (/^Fern/.test(w)) { const c = g.inst(1, 0, 0); c.counters.treatAsEquip = 1; }
      g.on(/^Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push([w.split(',')[0], 1000 - g.hp(1, 0)]);
    }
    return r;
  },
  // Voodoo Curse unter Rioting Village: auch vom verfluchten Hero wird der einfache Attack-Wert getauscht, das Dorf verdoppelt ihn nur einmal
  voodooDorf: async () => {
    const r = [];
    for (const dorf of [0, 1]) { const g = await game({ area: dorf ? 'Rioting Village' : undefined, hand: ['Curse', 'Voodoo Curse'], heroes: [{ abil: [DE] }] }, { heroes: [{ atk: 40 }, { atk: 100 }] }, { phase: 3 }), [B, A] = g.ps[1].heroes, v = [A.atk, B.atk];
      g.on(/^Curse/, 'hero-1-0', { kind: 'target' }); g.on(/./, { owner: 1, heroIdx: 0, slotIdx: 0 }, { kind: 'zonePick' }); await g.play(0, 'Curse', { hero: 0, attachHeroIdx: 0, attachOwner: 1, slot: 0 }); await g.end(); await g.end(); await g.phase(3);
      v.push(B.atk); g.on(/Voodoo/, ['hero-1-0', 'hero-1-1'], { kind: 'target' }); await g.play(0, 'Voodoo Curse', { hero: 0 }); r.push([v, A.atk]); }
    return r;
  },
  // Divine Gift of Equality: der wiederbelebte Hero darf danach mehr max HP bekommen (Life Serum +150, Toughness +100)
  equalityMaxHp: async () => {
    const g = await game({ hand: ['Divine Gift of Equality', 'Life Serum', 'Toughness'], heroes: [{ abil: [SU] }, { hp: 0, maxHp: 400 }] }, {}, { phase: 3 }), H = g.ps[0].heroes[1], r = [];
    g.on(/Equality/, 'hero-0-1', { kind: 'target' }); g.on(/Equality/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Divine Gift of Equality', { hero: 0 }); r.push([H.hp, H.maxHp]); if (g.gs.currentPhase === 3) await g.phase(4);
    g.on(/Life Serum/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Life Serum'); r.push([H.hp, H.maxHp]); await g.play(0, 'Toughness', { hero: 1 }); r.push([H.hp, H.maxHp]); return r;
  },
  // „Cannot be reduced or negated": Erhöhungen gelten auch gegen Heroes — Surefire Shot (50 ATK) mit Warhorse, Possessed Blade, Sacred Hammer (Ziel Burned); Rockfall mit Zsos'Ssar; Glasowt mit Graveyard of Limited Power; Surefire Shot auf Shrink
  erhoehungen: async () => {
    const r = [], fall = async (n, a, b, x = {}) => { const g = await game(a, b, { phase: x.p || 3 }), H = g.ps[1].heroes[0], v = H.hp; if (x.vor) await x.vor(g); g.on(/./, 'hero-1-0', { kind: 'target', always: true, p: 0 }); await (x.los ? x.los(g) : g.play(0, a.hand[0], { hero: 0 })); r.push([n, g.ps[0].heroes[0].atk, v - H.hp]); };
    const Z = { hp: 2000, maxHp: 2000 }, brennt = { ...Z, st: { burned: { appliedTurn: 1, appliedBy: 0 } } }, SF = ['Surefire Shot'], F = [['Fighting']];
    await fall('Warhorse', { hand: SF, heroes: [{ abil: F, sup: ['Warhorse'] }] }, { heroes: [Z] }); await fall('Blade', { hand: SF, heroes: [{ abil: F, sup: ['Possessed Blade of Sinister Vengeance'] }] }, { heroes: [Z] });
    await fall('Hammer', { hand: SF, heroes: [{ abil: F, sup: ['Sacred Hammer of the Volcano'] }] }, { heroes: [brennt] });
    await fall("Zsos'Ssar", { hand: ['Rockfall'], heroes: [{ name: "Zsos'Ssar, the Serpent Warlord", abil: [DM] }] }, { heroes: [Z, { st: { poisoned: { stacks: 1, appliedTurn: 4, appliedBy: 0 } } }] });
    await fall('Graveyard', { area: 'Graveyard of Limited Power', heroes: [{ sup: ['Glasowt'] }] }, { discard: Array(6).fill(BIRD), heroes: [brennt] }, { p: 2, los: (g) => g.creature(0, 0, 0) });
    await fall('Shrink', { hand: SF, heroes: [{ abil: F }] }, { heroes: [{ ...Z, sup: ['Shrink'] }] }, { vor: (g) => g.run(g.e.addHeroStatus(1, 0, 'shrunk', { _fromAttachment: 'Shrink' })) });
    return r;
  },
  // The Fifth Circle of Hell verdoppelt auch Schaden, der nicht verringert oder negiert werden kann (Rockfall 200 → 400), und nur einmal
  fuenfterKreis: async () => {
    const g = await game({ hand: ['Rockfall'], heroes: [{ abil: [DM] }] }, { heroes: [{ hp: 2000, maxHp: 2000 }] }, { phase: 3 }); g.gs.areaZones[0] = ['The Fifth Circle of Hell']; const c = g.e._trackCard('The Fifth Circle of Hell', 0, 'area', -1, -1);
    await g.run(g.e.removeArea(c, 'x')); g.on(/Rockfall/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Rockfall', { hero: 0 }); const a = 2000 - g.hp(1, 0); await g.run(g.e.actionDealTrueDamage({ name: 'Rockfall', owner: 0, heroIdx: 0 }, g.ps[1].heroes[0], 200, { type: 'destruction_spell' })); return [a, 2000 - g.hp(1, 0)];
  },
  // „Cannot be reduced" gilt auch an Creatures: Rockfall macht 200 trotz The Great Wall of Deri, Psychic Scout, Dichotomy, Lunatic Golem (3 Cycles) und Harpyformer Choir; ebenso Ida (Meteor Crash 300) gegen Psychic Scout
  unverringerbar: async () => {
    const r = [], fall = async (n, held, karte, zone, x = {}) => { const g = await game({ hand: [karte], heroes: [{ name: held, abil: [DM] }] }, { heroes: [{ sup: [x.ziel || BIRD, ...(x.neben || [])] }, { sup: zone }] }, { phase: 3 }), c = g.inst(1, 0, 0); c.counters.maxHp = c.counters.currentHp = 1000; if (x.brennt) c.counters.burned = 1; if (x.vor) x.vor(g);
      g.on(new RegExp(karte), 'equip-1-0-0', { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push([n, 1000 - c.counters.currentHp]); };
    await fall('Wall', undefined, 'Rockfall', ['The Great Wall of Deri']); await fall('Scout', undefined, 'Rockfall', ['Psychic Scout']); await fall('Dichotomy', undefined, 'Rockfall', ['Dichotomy of Luna and Tempeste'], { brennt: 1 });
    await fall('Golem', undefined, 'Rockfall', ['Lunatic Cycle - Half Moon', 'Lunatic Cycle - Gibbous Moon'], { ziel: 'Lunatic Golem', neben: ['Lunatic Cycle - Crescent Moon'] });
    await fall('Choir', undefined, 'Rockfall', [], { vor: (g) => { g.ps[1]._kreaturenSchild = [{ by: 'Harpyformer Choir', reduce: 100, turn: g.gs.turn }]; } }); await fall('Ida', 'Ida, the Adept of Destruction', 'Meteor Crash', ['Psychic Scout']); return r;
  },
  // Dichotomy an Creatures: der halbierte Schaden sinkt nicht weiter, egal ob Psychic Scout davor oder danach liegt; The Great Wall of Deri senkt auch nach einer Halbierung nie unter 10 (30 → 15 → 10)
  dichotomyWall: async () => {
    const r = [], D = 'Dichotomy of Luna and Tempeste', S = 'Psychic Scout';
    for (const z of [[S, D], [D, S]]) { const g = await game({}, { heroes: [{ sup: [BIRD] }, { sup: z }] }, { phase: 3 }), c = g.inst(1, 0, 0); c.counters.maxHp = c.counters.currentHp = 1000; c.counters.burned = 1; await g.run(g.e.actionDealCreatureDamage({ name: 'Meteor Crash', owner: 0, heroIdx: 0 }, c, 300, 'destruction_spell', { sourceOwner: 0 })); r.push(1000 - c.counters.currentHp); }
    for (const n of [30, 40, 10, 8]) { const g = await game({}, { heroes: [{ sup: [BIRD] }, { sup: ['The Great Wall of Deri'] }] }, { phase: 3 }), c = g.inst(1, 0, 0); c.counters.maxHp = c.counters.currentHp = 1000; if (n >= 30) c.counters.buffs = { cloudy: { damageMultiplier: 0.5 } };
      await g.run(g.e.actionDealCreatureDamage({ name: 'Coreling', owner: 0, heroIdx: 0 }, c, n, 'creature', { sourceOwner: 0 })); r.push([n, 1000 - c.counters.currentHp]); }
    return r;
  },
  // Punch in the Box und Fireshield werden auch angeboten, wenn Rockfall, Acid Vial oder Glasowt einen Hero treffen; auf Surefire Shot darf weiter niemand reagieren
  nachTreffer: async () => {
    const r = [];
    for (const [q, crea] of [['Rockfall', 0], ['Acid Vial', 0], ['Glasowt', 1], ['Surefire Shot', 0]]) for (const K of ['Punch in the Box', 'Fireshield']) { const g = await game({ hand: crea ? [] : [q], heroes: [{ abil: q === 'Surefire Shot' ? [KF] : [DM], sup: crea ? [q] : [] }] }, { hand: [K], heroes: [{ hp: 1000, maxHp: 1000, st: crea ? { burned: { appliedTurn: 1, appliedBy: 0 } } : undefined, abil: [['Destruction Magic']] }] }, { phase: crea || q === 'Acid Vial' ? 2 : 3 });
      g.on(new RegExp(q), 'hero-1-0', { kind: 'target' }); g.on(/Punch/, 'hero-0-0', { kind: 'target' }); const v = g.hp(0, 0) + (g.hp(0, 0, 0) || 0); await (crea ? g.creature(0, 0, 0) : g.play(0, q, { hero: 0 })); r.push([q, K, zahl(g, new RegExp('^' + K)), v - g.hp(0, 0) - (g.hp(0, 0, 0) || 0)]); }
    return r;
  },
  // Banner Bearer (−150) und Aquatic Shield (−100) senken Schaden nicht, der „cannot be reduced" ist (Ida, Club of Gobbo, Elixir of Strength, Tempeste, Rockfall); angeboten werden sie trotzdem, das Einfrieren und die Beschwörung bleiben
  bannerFest: async () => {
    const r = [], BB = 'Mischief Militia - Banner Bearer';
    for (const S of [BB, 'Aquatic Shield']) for (const [n, held, karte, sup, ziel] of [['Meteor Crash'], ['Ida', 'Ida, the Adept of Destruction'], ['Club', undefined, 'Attack', ['Club of Gobbo']], ['Elixir', undefined, 'Attack', [], undefined], ['Tempeste', undefined, 'Meteor Crash', [], 'Tempeste, the Weather Fairy'], ['Rockfall', undefined, 'Rockfall']].map(z => [z[0], z[1], z[2] || 'Meteor Crash', z[3], z[4]])) {
      const g = await game({ hand: [karte], heroes: [{ name: held, atk: 300, abil: [karte === 'Attack' ? [] : DM], sup }] }, { heroes: [{ name: ziel, hp: 1000, maxHp: 1000, abil: [['Decay Magic', 'Decay Magic', 'Summoning Magic'], ['Magic Arts', 'Magic Arts'], ['Support Magic', 'Support Magic']].map((a, i) => S === BB && !i ? ['Decay Magic', 'Decay Magic'] : S === BB && i === 1 ? ['Summoning Magic', 'Summoning Magic'] : a), sur: S }] }, { phase: 3 });
      if (n === 'Elixir') g.ps[0].heroes[0].buffs = { empowered_strike: { source: 'Elixir of Strength' } }; const a = g.ps[0].heroes[0].atk;
      g.on(new RegExp('^' + karte), 'hero-1-0', { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push([S.slice(0, 8), n, karte === 'Attack' ? a : null, 1000 - g.hp(1, 0), g.find(new RegExp('^' + S)).map(p => /cannot be reduced/.test(p.msg)), !!g.ps[1].heroes[0].statuses?.frozen, g.sup(1)[0].includes(BB)]); }
    return r;
  },
  // Banner Bearer an Creatures: Senkung wie bisher, aber nicht gegen Rockfall und Club of Gobbo; ein ganz weggenommener Treffer friert trotzdem ein; Divine Gift of the Guardian wird auch gegen Rockfall angeboten und schützt danach
  bannerCreature: async () => {
    const r = [], BB = 'Mischief Militia - Banner Bearer', G = 'Divine Gift of the Guardian';
    for (const [karte, sup, atk] of [['Meteor Crash', [], 40], ['Rockfall', [], 40], ['Attack', ['Club of Gobbo'], 300], ['Attack', [], 100]]) { const g = await game({ hand: [karte], heroes: [{ atk, abil: [karte === 'Attack' ? [] : DM], sup }] }, { heroes: [{ sup: [BIRD] }, { abil: [['Decay Magic', 'Decay Magic'], ['Summoning Magic', 'Summoning Magic']], sur: BB }] }, { phase: 3 }), c = g.inst(1, 0, 0); c.counters.maxHp = c.counters.currentHp = 1000;
      g.on(new RegExp('^' + karte), 'equip-1-0-0', { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push([karte, 1000 - c.counters.currentHp, !!c.counters.frozen, g.sup(1)[1].includes(BB)]); }
    const g = await game({ hand: ['Rockfall'], heroes: [{ abil: [DM] }] }, { hand: [G], heroes: [{ abil: [SM], sup: [BIRD] }] }, { phase: 3 }), c = g.inst(1, 0, 0); c.counters.maxHp = c.counters.currentHp = 1000; g.on(/^Rockfall/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Rockfall', { hero: 0 }); const a = 1000 - c.counters.currentHp, n = zahl(g, /Guardian/);
    await g.run(g.e.actionDealCreatureDamage({ name: 'Coreling', owner: 0, heroIdx: 0 }, c, 50, 'creature', { sourceOwner: 0 })); r.push([n, a, 1000 - c.counters.currentHp]); return r;
  },
  // Ricochet trifft zuerst genau 1 Ziel: Warhorse, The Master's Sword, Possessed Blade, Zsos'Ssar, Thorad und Frog Race Boat erhöhen den ersten Treffer wie Glass Sword, die Folgetreffer halbieren ihn nur
  ricochetErster: async () => {
    const r = [];
    for (const [n, held, sup] of [['—', undefined, []], ['Glass Sword', undefined, ['Glass Sword']], ['Warhorse', undefined, ['Warhorse']], ["Master's Sword", undefined, ["The Master's Sword"]], ['Blade', undefined, ['Possessed Blade of Sinister Vengeance']], ["Zsos'Ssar", "Zsos'Ssar, the Serpent Warlord", []], ['Thorad', 'Thorad, Strength of Coolness', []], ['Frog', undefined, ['Frog Race Boat', BIRD]]]) {
      const g = await game({ hand: ['Ricochet'], heroes: [{ name: held, atk: 60, abil: [['Fighting', 'Fighting']], sup }] }, { heroes: [{ hp: 1000, maxHp: 1000 }, { hp: 1000, maxHp: 1000, st: held && /^Zsos/.test(held) ? { poisoned: { stacks: 1, appliedTurn: 4, appliedBy: 0 } } : undefined }, { hp: 1000, maxHp: 1000 }] }, { phase: 3, mut: (g) => { if (n === 'Thorad') g.ps[0].coolnessStack = [BIRD, BIRD]; } });
      const v = [0, 1, 2].map(i => g.hp(1, i)); await g.play(0, 'Ricochet', { hero: 0 }); r.push([n, g.ps[0].heroes[0].atk, [0, 1, 2].map(i => v[i] - g.hp(1, i))]); }
    return r;
  },
  // Zwei Negierungen auf einem Hero: es gilt die stärkere Form und die längere Frist — Sparky Slime und Null in beiden Reihenfolgen: Zug 6 samt Abilities (Adventurousness gesperrt), Zug 7–8 nur der Effekt, Zug 9 frei
  zweiNegierungen: async () => {
    const r = [];
    for (const f of [['Sparky Slime', 'Quick Attack'], ['Quick Attack', 'Sparky Slime']]) { const g = await game({ hand: ['Quick Attack', 'Sparky Slime'], heroes: [{ name: 'Null, the Mage Slayer', abil: [['Fighting']] }, { abil: [['Summoning Magic']] }] }, { heroes: [{ abil: [['Adventurousness']] }] }, { phase: 2 }), H = g.ps[1].heroes[0], z = () => !H.statuses.negated ? 0 : H.statuses.negated.effectOnly ? 1 : 2;
      g.on(/./, 'hero-1-0', { kind: 'target', always: true }); for (const k of f) { if (k === 'Sparky Slime') await g.phase(3); await g.play(0, k, k === 'Sparky Slime' ? { hero: 1, slot: 0 } : { hero: 0 }); }
      const L = [z()]; await g.end(); await g.phase(3); const gold = g.ps[1].gold; await g.ability(1, 0, 0); L.push(z(), g.ps[1].gold - gold); for (let i = 0; i < 3; i++) { await g.end(); L.push(z()); } r.push(L); }
    return r;
  },
  // Eine neue, kürzere Anwendung verkürzt Negated, Bound und Blinded nicht (3 Züge + 1 Zug = 3 Züge); eine Negierung mit fester Frist (Sparky Slime auf der eigenen Seite) wird durch eine zweite nicht dauerhaft
  laengereFrist: async () => {
    const r = [];
    for (const s of ['negated', 'bound', 'blinded']) for (const [a, b] of [[3, 1], [1, 3]]) { const g = await game({}, {}, { phase: 2 }), H = g.ps[1].heroes[0]; for (const d of [a, b]) await g.run(g.e.addHeroStatus(1, 0, s, { duration: d, appliedBy: 0, source: 'x' })); let n = 0; while (H.statuses[s] && n < 12) { await g.end(); n++; } r.push([s, a, b, n]); }
    const g = await game({}, {}, { phase: 2 }), H = g.ps[0].heroes[0]; await g.run(g.e.addHeroStatus(0, 0, 'negated', { permanent: true, expiresAtTurn: g.gs.turn + 2, expiresForPlayer: 0, fristBeginn: true, appliedBy: 0 })); await g.run(g.e.addHeroStatus(0, 0, 'negated', { duration: 1, appliedBy: 1, effectOnly: true }));
    let n = 0; while (H.statuses.negated && n < 12) { await g.end(); n++; } r.push(n); return r;
  },
  // Iceage als Stufe 4: reicht dafür erst Wisdom, kostet die höhere Stufe ihren Abwurf (Decay 3 + Wisdom 1: 1 Karte, Decay 2 + Wisdom 2: 2 statt 1), ohne Karten wird sie nicht angeboten; Pharaoh legt für Divinity einen Counter
  iceageStufe4: async () => {
    const r = [], D = (n) => Array(n).fill('Decay Magic'), P = 'Pharaoh, the Lone Living Being';
    for (const [n, name, abil, ja, hand] of [['3+W1', undefined, [D(3), ['Wisdom']], 'yes', [BIRD, BIRD]], ['3+W1 nein', undefined, [D(3), ['Wisdom']], 'no', [BIRD, BIRD]], ['2+W2', undefined, [D(2), ['Wisdom', 'Wisdom']], 'yes', [BIRD, BIRD]], ['2+W2 nein', undefined, [D(2), ['Wisdom', 'Wisdom']], 'no', [BIRD, BIRD]], ['3+W1 leer', undefined, [D(3), ['Wisdom']], 'yes', []], ['Pharaoh', P, [D(3), ['Divinity']], 'yes', []], ['Pharaoh nein', P, [D(3), ['Divinity']], 'no', []]]) {
      const g = await game({ hand: ['Iceage', ...hand], heroes: [{ name, abil }] }, {}, { phase: 3 }); g.ps[0].hand = g.ps[0].hand.filter(c => c !== 'Quick Attack'); g.on(/^Iceage/, ja, { kind: 'confirm' }); await g.play(0, 'Iceage', { hero: 0 }); r.push([n, zahl(g, /^Iceage/), g.ps[0].hand.filter(c => c === BIRD).length, g.ps[1].heroes[0].statuses?.frozen?.duration, g.ps[0].heroes[0]._divinityCounters || 0]); }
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
