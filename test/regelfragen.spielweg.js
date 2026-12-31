'use strict';
// Hilfsprozess zu `regelfragen.test.js` (kein eigener Test): Entscheidungen des Spielgestalters vom 31.12.2026 zu den Regelfragen der Pool-Prüfung. Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic');
const fragen = (g, re, pi) => g.prompts.filter(p => re.test(p.title) && (pi == null || p.pi === pi)).length;
const GE = 'Gerrymander', SC = 'Scales of Justice';

const SZENEN = {
  // Bartas: das zweite Ziel vergibt den spielweiten Bonus nicht noch einmal
  tierBonus: async () => {
    const g = await game({ hand: ['Tier 1 - Spark'], heroes: [{ name: 'Bomb Berserker Bartas', abil: [DM, MA, DC] }, {}, {}] }, {}, { phase: 3 });
    let n = 0; g.on(/./, () => [`hero-1-${n++}`], { kind: 'target', always: true, p: 0 }); await g.play(0, 'Tier 1 - Spark', { hero: 0 });
    return [g.gs.tierBoni?.flare, [0, 1, 2].filter(i => g.hp(1, i) < 400).length];
  },
  // Inferno: verteilte Ziele sind gewählt — Spike Trap negiert
  inferno: async () => {
    const r = [];
    for (const sur of ['Spike Trap', undefined]) {
      const g = await game({ hand: ['Tier 3 - Inferno'], heroes: [{ abil: [DM, MA, DC] }, {}, {}] }, { heroes: [{ sur, abil: [DC] }, {}, {}] }, { phase: 3 });
      g.on(/Inferno/, { alloc: { 'hero-1-0': 100, 'hero-1-1': 50 } }, { kind: 'damageSplit' }); await g.play(0, 'Tier 3 - Inferno', { hero: 0 }); r.push([g.hp(0, 0), g.hp(1, 0), g.hp(1, 1), g.ps[0].discardPile.length]);
    }
    return r;
  },
  // Gerrymander entscheidet bei Doom Prophecy (Weg) …
  gerryDoom: async () => {
    const g = await game({ hand: ['Doom Prophecy'], deck: ['Doom Clock', 'Bird', 'Bird'], heroes: [{ abil: [DC, MA] }, {}, {}] }, { heroes: [{ sup: [GE] }, {}, {}] }, { phase: 3 });
    g.on(/Doom Prophecy/, { optionId: 'self' }, { kind: 'optionPicker', p: 1 }); await g.play(0, 'Doom Prophecy', { hero: 0 }); return [fragen(g, /Doom Prophecy/, 1), g.gs.areaZones[0][0] || null];
  },
  // … bei The Light: Ja = Pflicht, Nein = keine Heilung
  gerryLight: async () => {
    const r = [], L = 'Divine Gift of The Light';
    for (const ja of [true, false]) {
      const g = await game({ hand: [L, 'Supply Chain'], heroes: [{ hp: 200, abil: [SM, MA, DM] }, {}, {}] }, { heroes: [{ sup: [GE] }, {}, {}] }, { phase: 2 });
      await g.play(0, L, { hero: 0 }); await g.phase(3); g.on(/The Light/, { confirmed: ja, cancelled: !ja }, { kind: 'confirm', p: 1 }); let pflicht = null;
      g.on(/The Light/, (pt) => { pflicht = pt.config?.cancellable === false; return ['hero-0-0']; }, { kind: 'target', p: 0 }); await g.play(0, 'Supply Chain', { hero: 0 }); r.push([fragen(g, /The Light/, 1), pflicht, g.hp(0, 0)]);
    }
    return r;
  },
  // … und bei Deepsea Treasure
  gerryTreasure: async () => {
    const r = [], T = 'Deepsea Treasure';
    for (const ja of [true, false]) {
      const g = await game({ hand: [T], rawDeck: ['Beer', 'Beer', 'Beer', 'Beer', 'Beer', 'Bird'], heroes: [{ abil: [MA, SM, DM] }, {}, {}] }, { heroes: [{ sup: [GE] }, {}, {}] }, { phase: 3 });
      g.on(/Deepsea Treasure/, { confirmed: ja, cancelled: !ja }, { kind: 'confirm', p: 1 }); await g.play(0, T, { hero: 0 }); r.push([fragen(g, /Deepsea Treasure/, 1), fragen(g, /Deepsea Treasure/, 0) > 0]);
    }
    return r;
  },
  // Mine! Mine! Mine! über einen übernommenen Hero: die Zone wird gewählt
  mine: async () => {
    const g = await game({ hand: ['Mine! Mine! Mine!'], heroes: [{}, {}, {}] }, { heroes: [{ abil: [x3('Charme')] }, { sup: ['Warhorse'] }, {}] }, { phase: 3 });
    await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })); await g.settle(); g.on(/Mine/, 'equip-1-1-0', { kind: 'target' }); g.on(/Mine/, 'equip-1-0-2', { kind: 'target' }); g.on(/Mine/, { optionId: 'equip' }, { kind: 'optionPicker' });
    await g.play(0, 'Mine! Mine! Mine!', { hero: 0, charmedOwner: 1 }); return g.sup(1).slice(0, 2);
  },
  // Lawn Gnome: das neu gewählte Level ersetzt die Senkung durch Rocky Slime — auf dem Brett und in der Hand
  gnom: async () => {
    const G = 'Inconspicuous Lawn Gnome', r = [];
    let g = await game({ hand: ['Rocky Slime'], heroes: [{ abil: [SU], sup: [G] }, {}, {}] }, {}, { phase: 2 }); const l = () => g.e.kreaturLevelJetzt(g.inst(0, 0, 0));
    g.on(/Gnome/, 'lvl3', { always: true }); await g.creature(0, 0, 0); await g.phase(3); g.on(/Rocky/, 'equip-0-0-0', { kind: 'target' }); g.on(/Rocky/, G); await g.play(0, 'Rocky Slime', { hero: 0, slot: 1 }); r.push(l());
    await g.end(); await g.end(); await g.creature(0, 0, 0); r.push(l()); await g.end(); await g.end(); r.push(l());
    g = await game({ hand: ['Rocky Slime', G], heroes: [{ abil: [SU] }, {}, {}] }, {}, { phase: 2 }); const h = () => g.e.aktuelleStufe(require('./partie.spielweg.js').DB[G], 0, { handIdx: g.ps[0].hand.indexOf(G) });
    g.on(/Gnome/, 'lvl3', { always: true }); await g.handFx(0, G); await g.phase(3); g.on(/Rocky/, G); await g.play(0, 'Rocky Slime', { hero: 0, slot: 1 }); r.push(h()); await g.end(); await g.end(); await g.handFx(0, G); r.push(h()); return r;
  },
  // Circus Director: zuerst fragt der Kontrolleur der besiegten Creature; nimmt er sie, bekommt der andere keine Gelegenheit
  circus: async () => {
    const r = [], D = 'Fun-Fun Circus Director', S = 'Fun-Fun Circus Strongman';
    for (const nimmt of [true, false]) {
      const g = await game({ hand: ['Beer', 'Beer', 'Beer'], heroes: [{ sup: [D] }, {}, {}] }, { hand: ['Heal', 'Heal', 'Heal'], heroes: [{ sup: [D, S] }, {}, {}] }, { phase: 2 }); const reihe = [];
      g.on(/Director/, (ep) => { reihe.push(1); return nimmt ? { cardName: 'Heal', handIndex: 0 } : { cancelled: true }; }, { kind: 'forceDiscardCancellable', p: 1, always: true });
      g.on(/Director/, () => { reihe.push(0); return { cardName: 'Beer', handIndex: 0 }; }, { kind: 'forceDiscardCancellable', p: 0, always: true });
      await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: 0 }, g.inst(1, 0, 1))); await g.settle(); r.push([reihe.join(''), g.ps[1].hand.includes(S), g.ps[0].hand.includes(S)]);
    }
    return r;
  },
  // Spirit of the Forbidden Grimoire: The Spawn Mother kostet eine Action — Main Phase 1 nicht wählbar, in der Action Phase zahlt die Aktivierung
  grimoire: async () => {
    const r = [], S = 'Spirit of the Forbidden Grimoire', M = 'The Spawn Mother';
    for (const phase of [2, 3]) {
      const g = await game({ hand: ['Bird', 'Bird'], heroes: [{ abil: [SU], sup: [S, M] }, {}, {}] }, {}, { phase }); let da = null;
      const kann = !!g.e.getActivatableCreatures(0).find(c => c.cardName === S)?.canActivate;
      g.on(/Grimoire/, (pt) => { da = pt.validTargets.filter(t => !t.ineligible).map(t => t.cardName); return ['equip-0-0-1']; }, { kind: 'target' }); const ok = await g.creature(0, 0, 0); r.push([kann, da, ok, g.ps[0].heroesActedThisTurn?.length || 0]);
    }
    return r;
  },
  // Skeleton Necromancer: ohne Skeleton in der Ablage muss eines abgeworfen werden, und genau das kommt; mit Ziel in der Ablage steht das abgeworfene mit zur Wahl
  necromancer: async () => {
    const N = 'Skeleton Necromancer', A = 'Skeleton Archer', r = [];
    let g = await game({ hand: ['Beer', A], heroes: [{ abil: [SU], sup: [N] }, {}, {}] }, {}, { phase: 2 }); let wahl = null;
    g.on(/Necromancer/, (ep) => { wahl = ep.eligibleIndices; return { cardName: A, handIndex: 1 }; }, { kind: 'forceDiscard' }); r.push(await g.creature(0, 0, 0), wahl, g.sup(0)[0].filter(Boolean).sort(), g.ps[0].discardPile);
    g = await game({ hand: ['Beer'], heroes: [{ abil: [SU], sup: [N] }, {}, {}] }, {}, { phase: 2 }); r.push(!!g.e.getActivatableCreatures(0)[0]?.canActivate);
    g = await game({ hand: [A], discard: ['Skeleton Bard'], heroes: [{ abil: [SU], sup: [N] }, {}, {}] }, {}, { phase: 2 }); g.on(/Necromancer/, { cardName: A, handIndex: 0 }, { kind: 'forceDiscard' }); g.on(/Necromancer/, A, { kind: 'cardGallery' }); await g.creature(0, 0, 0); r.push(g.ps[0].discardPile);
    return r;
  },
  // Pyraga reagiert nicht auf den Effekt, der sie bringt — auf den nächsten schon
  pyraga: async () => {
    const g = await game({ deck: ['Pyraga', 'Bird', 'Bird'], heroes: [{ abil: [SU], sup: ['Monster Nest', 'Monster Nest'] }, {}, {}] }, {}, { phase: 2 }); const P = 'Pyraga';
    g.on(/Nest/, P); await g.creature(0, 0, 0); const r = [g.sup(0)[0].slice(0, 2), fragen(g, /^Pyraga/)]; g.rules.length = 0; g.on(/Nest/, 'Bird'); await g.creature(0, 0, 1); r.push(fragen(g, /^Pyraga/) > 0); return r;
  },
  // Taunting Elephant zählt Lunatic Golem ohne Lunatic-Cycle-Karte mit
  elephant: async () => {
    const E = require('../cards/effects/taunting-elephant.js'), g = await game({ heroes: [{ sup: ['Lunatic Golem', 'Taunting Elephant'] }, {}, {}] }, {}, { phase: 2 }), n = E.creaturesOhneAktivenEffekt(g.e).length;
    const cd = Object.values(require('./partie.spielweg.js').DB).find(c => /^Lunatic Cycle/.test(c.name)); const h = await game({ heroes: [{ sup: ['Lunatic Golem', 'Taunting Elephant', cd.name] }, {}, {}] }, {}, { phase: 2 });
    return [n, E.creaturesOhneAktivenEffekt(h.e).length];
  },
  // Zwei: ist der bestohlene Hero gerade durch Teleportation Powder weg, kehrt die Ability mit ihm zurück
  zweiPowder: async () => {
    const g = await game({ hand: ['Teleportation Powder'], heroes: [{ name: 'Zwei, the Lucky Thief', abil: [['Luck']] }, {}, {}] }, { heroes: [{ abil: [['Fighting']] }, {}, {}] }, { phase: 2 });
    g.on(/attached to a Hero your opponent/, 'ability-1-0-0', { kind: 'target' }); g.on(/one of your Abilities/, 'ability-0-0-0', { kind: 'target' }); await g.heroFx(0, 0); await g.end();
    g.on(/Powder/, 'hero-1-0', { kind: 'target' }); await g.run(require('../cards/effects/teleportation-powder.js').resolve(g.e, 0, ['hero-1-0'], g.e.getControlledHeroTargets(1))); const r = [g.ps[1].heroes[0]?.name ? 'da' : 'weg'];
    await g.end(); r.push(g.ps[1].abilityZones[0].flat(), g.ps[1].deletedPile, g.ps[0].abilityZones[0].flat()); return r;
  },
  // Shu'Chaku nimmt auch den per Initiation Ritual angelegten Hero; er zählt mit Cost 0
  shuChaku: async () => {
    const g = await game({ hand: ['Initiation Ritual'], gold: 30, heroes: [{ name: "Shu'Chaku, the Blood Moon Projection" }, { name: 'Zamorin, the Spice Rajah', hp: 0 }, {}] }, {}, { phase: 2 });
    g.on(/Ritual/, 'hero-0-1', { kind: 'target' }); g.on(/Ritual/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Initiation Ritual', { hero: 0 }); const lag = g.sup(0)[0].filter(Boolean); g.on(/Chaku/, 'equip-0-0-0', { kind: 'target' });
    await g.heroFx(0, 0); return [lag, g.sup(0)[0].filter(Boolean), g.ps[0].hand.includes('Zamorin, the Spice Rajah'), g.ps[0]._nextArtifactCostReduction || 0];
  },
  // Rings of The Lovers: der betäubte Partner gibt Petrification Break für einen anderen Hero frei
  rings: async () => {
    const P = 'Petrification Break', r = [];
    for (const [ring, voll] of [[true, true], [false, true], [true, false]]) {
      const g = await game({ hand: [P, ...Array(voll ? 4 : 1).fill('Beer')], heroes: [{ abil: [MA, SM, DM], sup: ring ? ['Rings of The Lovers'] : [] }, { abil: [MA, SM, DM], st: { stunned: { duration: 2, appliedBy: 1 } } }, {}] }, {}, { phase: 3 });
      const n = g.ps[0].hand.length; const ok = await g.play(0, P, { hero: 0, attachHeroIdx: 0 }); r.push([n, !!ok, g.sup(0)[0].includes(P)]);
    }
    return r;
  },
  // Scales of Justice: verdoppelt wird der aktuelle Preis (Laser Cannon 60 − 20 = 40 → 80)
  scales: async () => {
    const C = 'Future Tech Laser Cannon', r = [];
    for (const gold of [75, 90]) {
      const g = await game({ hand: ['Heal', 'Fighting'], discard: [C, C], gold, heroes: [{ sup: [SC] }, {}, {}] }, { hand: ['Heal', 'Heal', 'Heal'] }, { phase: 2 }), vor = g.ps[0].gold;
      await g.equip(0, 0, 0); r.push([vor - g.ps[0].gold, g.sup(0).flat().includes(C)]);
    }
    return r;
  },
  // Hulijing in Creature-Gestalt zählt als kontrollierte Creature — auch für die Archetyp-Zähler und „while you control no Creatures"; am Zugende nicht mehr
  hulijing: async () => {
    const H = 'Hulijing, the Foxdemon', r = [], { DB } = require('./partie.spielweg.js');
    for (const c of ['Loyal Terrier', 'Baby Spider', 'Bird']) {
      const g = await game({ hand: [c, 'Butterfly Cloud'], heroes: [{ name: H, abil: [MA] }, { name: 'Junshi, the Tactical Genius', abil: [MA, SM] }, {}] }, {}, { phase: 2 });
      const wert = () => [g.e.aktuelleStufe(DB['Butterfly Cloud'], 0, { handIdx: g.ps[0].hand.indexOf('Butterfly Cloud') }), require('../cards/effects/_loyal-shared.js').countLoyalCreatures(g.e, 0), require('../cards/effects/_spider-shared.js').countSpiderCreaturesControlled(g.e, 0),
        require('../cards/effects/_dragonegg-shared.js').controlsAnyCreature(g.e, 0), g.e.heldCreatures().length];
      const vor = wert(); g.on(/Hulijing/, c, { kind: 'cardGallery' }); await g.heroFx(0, 0); const da = wert(); await g.end(); r.push([c, vor, da, wert()]);
    }
    return r;
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
