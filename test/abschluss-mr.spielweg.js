'use strict';
// Hilfsprozess zu `abschluss-mr.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // The Spawn Mother, Plant Golem, The Creepy Clown of Heaven: ihr Effekt als erste Action lässt die zweite (Duigno, Giga Steroids) offen, zählt als Action (Flashbang) und ist auch negiert die erste Action
  effektAlsErsteAction: async () => {
    const r = [], SMo = 'The Spawn Mother', DU = 'Duigno, the Flaming Phoenix', CL = 'The Creepy Clown of Heaven';
    for (const n of [SMo, 'Plant Golem']) {
      const g = await game({ hand: ['Quick Attack', BIRD, 'Archer'], heroes: [{ sup: [n] }, { sup: [DU], abil: [SM] }] }, {}, { phase: 3 });
      await g.creature(0, 0, 0); r.push([g.gs.currentPhase, g.sup(0)[0][0], await g.play(0, BIRD, { hero: 1, slot: 1 }), g.gs.currentPhase, await g.play(0, 'Archer', { hero: 1, slot: 2 })]);
    }
    for (const [n, x, pi] of [[SMo, {}, 0], [CL, {}, 0], [CL, { charmedOwner: 1 }, 1]]) { const T = [{ hand: ['Giga Steroids'], gold: 40, heroes: [{}, { abil: [['Adventurousness']] }] }, { heroes: [{}] }]; T[pi].heroes[0].sup = [n];
      const g = await game(T[0], T[1], { phase: 2 }); await g.play(0, 'Giga Steroids'); await g.phase(3); await g.creature(0, 0, 0, x); r.push([g.sup(pi)[0][0], await g.ability(0, 1, 0), g.gs.currentPhase]); }
    { const g = await game({ hand: [BIRD], heroes: [{ abil: [SM], sup: [SMo] }, { sup: [DU] }] }, { hand: ['Spearman'], heroes: [{ abil: [SM] }] }, { phase: 3 }); await g.creature(0, 0, 0); r.push([zahl(g, /Spearman/) > 0, g.gs.currentPhase, await g.play(0, BIRD, { slot: 1 }), g.gs.currentPhase]); }
    { const g = await game({ heroes: [{ abil: [SM], sup: [SMo] }] }, { potions: ['Flashbang'] }, { active: 1, phase: 2 }); await g.run(require('../cards/effects/flashbang.js').resolve(g.e, 1)); await g.end(); await g.phase(3); await g.creature(0, 0, 0); r.push([g.gs.activePlayer]); }
    return r;
  },
  // Charme 1 kopiert in der Action Phase eine Ability mit Aktionskosten: das ist die erste Action, Duignos zweite bleibt offen und ist danach verbraucht
  charmeErsteAction: async () => {
    const g = await game({ hand: [BIRD, 'Archer'], heroes: [{ abil: [['Charme'], SM] }, { sup: ['Duigno, the Flaming Phoenix'], abil: [SM] }] }, { heroes: [{ abil: [['Adventurousness']] }] }, { phase: 3 });
    const a = await g.freeAbility(0, 0, 0), gold = g.ps[0].gold; return [a, gold, g.gs.currentPhase, await g.play(0, BIRD, { hero: 1, slot: 1 }), g.gs.currentPhase, await g.play(0, 'Archer', { hero: 1, slot: 2 })];
  },
  // Nach Adventurousness als erster Action endet die Action Phase mit dem zweiten Spell bzw. der zweiten Attack
  zweiterSpell: async () => {
    const r = [];
    for (const n of ['Fireball', 'Phoenix Tackle']) { const g = await game({ hand: [n], heroes: [{ abil: [['Adventurousness'], DM, KF] }, { sup: ['Duigno, the Flaming Phoenix'] }] }, {}, { phase: 3 }); await g.ability(0, 0, 0); r.push([g.gs.currentPhase, await g.play(0, n, { hero: 0 }), g.gs.currentPhase]); }
    return r;
  },
  // Buttap: Schaden nach der aktuellen Stufe genau der obersten Karte (Elven Forager senkt Elven Druid auf 1)
  buttapStufe: async () => {
    const r = [];
    for (const f of ['Elven Forager', BIRD]) { const g = await game({ rawDeck: ['Quick Attack', 'Elven Druid', BIRD], heroes: [{ sup: ['Buttap', f] }] }, {}, { phase: 2 }); g.on(/Buttap/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); r.push(400 - g.hp(1, 0)); }
    return r;
  },
  // Summoning Instructions deckt „level 3 or lower" nach der aktuellen Stufe: Phatnir mit 5 Karten im Coolness Stack ist Stufe 3
  anleitungStufe: async () => {
    const r = [], PH = 'Phatnir, Prototype of Coolness';
    for (const n of [5, 4]) { const g = await mitStapel(Array(n).fill('Cool Slime'), { hand: [PH], heroes: [{ abil: [['Summoning Magic']], sup: ['Summoning Instructions'] }] }, {}, { phase: 3 }); g.e.cardInstances.find(c => c.name === 'Summoning Instructions').counters.levelGapCoverage = 3; r.push([g.e.kreaturStufeIn(0, PH, 'hand'), await g.play(0, PH, { slot: 1 })]); }
    return r;
  },
  // Inconspicuous Lawn Gnome auf der Hand mit Stufe 3: Rocky Slime darf ihn senken, Stellan nimmt ihn nicht mehr als Level-0-Creature
  gnomAufDerHand: async () => {
    const r = [], GN = 'Inconspicuous Lawn Gnome';
    for (const stufe of [0, 3]) {
      let g = await game({ hand: ['Rocky Slime', GN], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); if (stufe) g.e.cardInstances.find(c => c.name === GN).counters.levelSet = stufe;
      g.on(/Rocky Slime/, (pt) => pt.validTargets.filter(t => t.type === 'hand').map(t => t.id)); await g.play(0, 'Rocky Slime'); const a = g.find(/Rocky Slime/).some(p => (p.ids || []).some(i => /^hand/.test(i))), nach = g.e.kreaturStufeIn(0, GN, 'hand');
      g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { hand: [GN], heroes: [{ name: 'Stellan, the Calm Cat' }] }, { phase: 3 }); if (stufe) g.e.cardInstances.find(c => c.name === GN).counters.levelSet = stufe;
      g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt'); r.push([a, nach, g.find(/Stellan/).length, g.sup(1)[0][0]]);
    }
    return r;
  },
  // „If you do": Moonlight Butterfly, Wendy, Divine Gift of the Deepsea wirken nicht weiter, wenn die Creature gelöscht statt zurückgegeben wird (Ankhota, Bottomless Sand Hole, Vampire on Fire)
  geloeschtStattZurueck: async () => {
    const r = [], MB = 'Moonlight Butterfly', WE = 'Wendy, the Shy Girl', DG = 'Divine Gift of the Deepsea';
    for (const x of [{ sup: ['Ankhota, the Burier'] }, { area: 'Bottomless Sand Hole' }, { vamp: true }, {}]) { const G = { hand: x.vamp ? ['Vampire on Fire'] : [], heroes: [{ abil: [DM, DE, MA] }] };
      let g = await game({ area: x.area, heroes: [{ sup: [MB] }, { sup: x.sup || [] }] }, G, { phase: 2 }); await g.end(); await g.end(); const a = [g.ps[0].hand.includes(MB), 400 - g.hp(1, 0)];
      g = await game({ area: x.area, heroes: [{ sup: [WE] }, { sup: x.sup || [] }] }, G, { phase: 2 }); await g.creature(0, 0, 0); a.push(g.ps[0].hand.includes(WE), g.e.log && g.log(/wendy_discount/).length);
      g = await game({ hand: [DG], area: x.area, deck: ['Archer'], heroes: [{ abil: [SU, SM, MA], sup: [BIRD] }, { sup: x.sup || [] }] }, G, { phase: 3 }); g.on(/Divine Gift/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, DG); r.push([...a, g.sup(0)[0][0]]); }
    return r;
  },
  // Vampire on Fire löscht die genommene/zurückgeholte Karte: Infiltration lässt den Gegner nicht ziehen, Jenny zieht nichts, Spirit of the Shattered Trident gibt kein Gold
  vampirWennDuDas: async () => {
    const r = [], T = 'Shattered Trident, Treasure of the Deepsea';
    for (const v of [true, false]) { const G = { hand: v ? ['Vampire on Fire'] : [], heroes: [{ abil: [DM, DE, MA] }] }, z = [];
      for (const st of [1, 2]) { const g = await game({ heroes: [{ abil: [Array(st).fill('Infiltration')] }] }, G, { phase: 2 }); const n = g.ps[1].hand.length; await g.freeAbility(0, 0, 0); z.push(g.ps[1].hand.length - n + (v ? 1 : 0)); }
      { const g = await game({ heroes: [{ name: 'Jenny, the Class Fairy', abil: [['Adventurousness']] }] }, G, { phase: 2 }); g.on(/Jenny/, (pt) => [pt.validTargets[0].id], { kind: 'target' }); await g.heroFx(0, 0); z.push(g.ps[0].hand.length); }
      for (const tod of [false, true]) { const g = await game({ hand: [BIRD], gold: 0, heroes: [{ sup: ['Spirit of the Shattered Trident', T] }] }, G, { phase: 2 }); const go = g.ps[0].gold; const i = g.e.cardInstances.find(c => c.name === T && c.zone === 'support');
        await g.run(tod ? g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.ps[0].heroes[0], 999, 'destruction_spell') : g.e.actionMoveCard(i, 'discard', -1, -1, { source: 'x', sourceOwner: 1 })); await g.settle(); z.push([g.ps[0].gold - go, g.ps[0].hand.includes(T), g.ps[0].deletedPile.includes(T)]); }
      r.push(z); }
    return r;
  },
  // Blackport Soldier #55: die eigenen Effekte einer Creature wirken auf sie selbst (Rückkehr auf die Hand, Status, Selbstopfer, eigener Brand); eine zweite Kopie und jede andere Karte prallen ab
  blackportEigene: async () => {
    const r = [], BP = 'Blackport Soldier #55';
    for (const b of [BIRD, BP]) { const z = [], WE = 'Wendy, the Shy Girl', MB = 'Moonlight Butterfly', selbst = (g) => g.on(/./, 'equip-0-0-1', { kind: 'target', p: 0 });
      let g = await game({ heroes: [{ sup: [b, WE] }] }, {}, { phase: 2, def: 'no' }); await g.creature(0, 0, 1); z.push(g.ps[0].hand.includes(WE), g.log(/wendy_discount/).length);
      g = await game({ heroes: [{ sup: [b, MB] }] }, {}, { phase: 2 }); await g.end(); await g.end(); z.push(g.ps[0].hand.includes(MB), 400 - g.hp(1, 0));
      g = await game({ heroes: [{ sup: [b, 'Neurotoxic Mut-Ant'] }] }, {}, { phase: 2 }); selbst(g); await g.creature(0, 0, 1); z.push([g.hp(0, 0, 1), !!g.inst(0, 0, 1).counters.stunned]);
      g = await game({ heroes: [{ sup: [b, 'Green Dragoneer'] }] }, {}, { phase: 2 }); selbst(g); g.on(/./, 'hero-1-0', { kind: 'target', p: 0 }); await g.creature(0, 0, 1); z.push([g.sup(0)[0][1], g.hp(1, 0)]);
      g = await game({ heroes: [{ sup: [b, 'Cannon Tower', 'Cannon Tower'] }] }, {}, { phase: 2 }); g.on(/Cannon/, 'equip-0-0-2'); await g.creature(0, 0, 1); z.push(g.hp(0, 0, 2));
      g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM], sup: [b, 'Cannon Tower'] }] }, {}, { phase: 3 }); selbst(g); await g.play(0, 'Icebolt'); z.push([g.hp(0, 0, 1), !!g.inst(0, 0, 1).counters.frozen]);
      g = await game({ heroes: [{ sup: [b, 'Cannon Tower'] }] }, {}, { phase: 2 }); const c = g.inst(0, 0, 1).counters; c.burned = 1; c.burnPermanent = true; c.burnAppliedBy = 0; c.burnedAppliedByCard = 'Cannon Tower'; await g.end(); await g.end(); z.push(g.hp(0, 0, 1));
      r.push(z); }
    return r;
  },
  // The Spawn Mother: nutzt der Gegner sie nur geliehen (Lovely Teddy, Singing), geht sie auf die Hand ihres Kontrolleurs; gestohlen auf die Hand des neuen Kontrolleurs
  spawnMotherGeliehen: async () => {
    const r = [], S = 'The Spawn Mother';
    { const g = await game({ heroes: [{ sup: ['Lovely Teddy'] }] }, { heroes: [{ sup: [S] }] }, { phase: 2 }); await g.creature(0, 0, 0); await g.phase(3); await g.creature(0, 0, 0, { charmedOwner: 1 }); r.push(g.ps.map(p => p.hand.includes(S))); }
    { const g = await game({}, { heroes: [{ sup: [S] }] }, { phase: 3 }); g.e.actionStealCreature(0, g.inst(1, 0, 0), { sourceName: 'x' }); await g.creature(0, 0, 0, { charmedOwner: 1 }); r.push(g.ps.map(p => p.hand.includes(S))); }
    return r;
  },
  // Eine auf Brett oder Hand geänderte Stufe (Inconspicuous Lawn Gnome) ändert nie das „original level": Embodiment of Biseria, Dark Deepsea God, Shiny Slime, Splashy Slime, Dark Gear, Diamond
  gnomOriginal: async () => {
    const r = [], GN = 'Inconspicuous Lawn Gnome', B = 'Embodiment of Biseria', setze = async (g, pi = 0) => { g.on(/Gnome/, 'lvl3'); await g.creature(pi, 0, 0); };
    let g = await game({ hand: [B], heroes: [{ sup: [GN, 'Cannon Tower'] }] }, {}, { phase: 2 }); const vorher = g.e.kreaturStufeIn(0, B, 'hand'); await setze(g); r.push([vorher, g.e.kreaturStufeIn(0, B, 'hand'), g.e.kreaturLevelJetzt(g.inst(0, 0, 0))]);
    g = await game({ hand: ['Dark Deepsea God'], heroes: [{ sup: [GN, 'Buttap'], abil: [SM] }] }, {}, { phase: 2 }); await setze(g); await g.phase(3); r.push(await g.play(0, 'Dark Deepsea God'));
    for (const n of ['Shiny Slime', 'Splashy Slime']) { g = await game({ hand: [n], heroes: [{ sup: [GN], abil: [SM] }] }, {}, { phase: 2 }); await setze(g); await g.phase(3); const [h, go] = [g.ps[0].hand.length, g.ps[0].gold]; await g.play(0, n, { slot: 1 }); r.push(g.ps[0].hand.length - h + 1, g.ps[0].gold - go); }
    g = await game({ hand: [GN, 'Shiny Slime'], heroes: [{ abil: [SM] }, { sup: ['Aggressive Town Guard'] }] }, {}, { phase: 2 }); g.on(/Gnome/, 'lvl3'); await g.handFx(0, GN); await g.phase(3); await g.play(0, GN); r.push([g.e.kreaturLevelJetzt(g.inst(0, 0, 0)), g.e.originalStufe(g.e.getEffectiveCardData(g.inst(0, 0, 0)))]);
    g = await game({ hand: ['Dark Gear'], gold: 10 }, { heroes: [{ sup: [GN] }] }, { phase: 2 }); g.inst(1, 0, 0).counters._cardDataOverride = { ...require('./partie.spielweg.js').DB[GN], level: 3, originalLevel: 0 }; const go = g.ps[0].gold; await g.play(0, 'Dark Gear'); await g.settle(); r.push([go - g.ps[0].gold, g.sup(0).flat().includes(GN)]);
    return r;
  },
  // Gerrymander legt seinem Besitzer auch das „you may" von Hammer Horse und Sky Archeologist des Gegners vor
  gerryMay: async () => {
    const r = [];
    for (const [n, tat] of [['Hammer Horse', (g) => g.run(g.e.actionDiscardHandCard(0, BIRD, 0, { source: 'x' }))], ['Sky Archeologist', (g) => g.creature(0, 0, 0)]]) {
      const g = await game({ hand: [BIRD], rawDeck: ['Quick Attack', ...Array(9).fill('Legendary Sword of a Barbarian King')], heroes: [{ sup: [n] }] }, { heroes: [{ sup: ['Gerrymander'] }] }, { phase: 2 }); await tat(g); r.push(g.prompts.filter(p => p.kind === 'confirm').map(p => [p.pi, /Gerrymander/.test(p.title)])); }
    return r;
  },
  // White Sacrificial Bull: Frozen, Stunned oder negiert zählt er nicht als Hero — ohne lebenden Hero verliert sein Spieler, auch wenn der Bull erst danach eingefroren wird
  bullNegiert: async () => {
    const r = [], sieger = (g) => g.over ? g.over.w : null;
    for (const s of [null, 'negated', 'frozen', 'stunned']) { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { heroes: [{ hp: 50, sup: ['White Sacrificial Bull'] }, { hp: 0 }, { hp: 0 }] }, { phase: 3 }); if (s) g.inst(1, 0, 0).counters[s] = 1; g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt'); r.push([s, sieger(g)]); }
    { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { heroes: [{ hp: 50, sup: ['White Sacrificial Bull'] }, { hp: 0 }, { hp: 0 }] }, { phase: 3 }); await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[0], 99, 'creature')); await g.settle(); const vor = sieger(g); g.inst(1, 0, 0).counters.maxHp = g.inst(1, 0, 0).counters.currentHp = 400; g.on(/Icebolt/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Icebolt'); r.push(['danach', vor, sieger(g)]); }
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
