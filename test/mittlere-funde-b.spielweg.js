'use strict';
// Hilfsprozess zu `mittlere-funde.test.js` (kein eigener Test): mittlere Fehler der Pool-Prüfung vom 31.12.2026, Teil B (Spells, Artifacts, Crown, Scales, Single Hero). Eine Zeile `ERGEBNIS {…}`.
const { game, out, DB, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic');
const CR = 'Crown of The Emperor', SC = 'Scales of Justice', AL = 'Alice, the Transfer Student', D = 'Darion, the Blood-Crazy Groundskeeper';
const fragen = (g, pi, re) => g.prompts.filter(p => p.pi === pi && re.test(p.title)).length;

const SZENEN = {
  // Exorcism mit einem geliehenen Hero: SEINE Support Magic zählt
  exorcism: async () => {
    const g = await game({ hand: ['Exorcism'], heroes: [{ st: { poisoned: { stacks: 1, appliedBy: 1 } } }, {}, {}] }, { heroes: [{ abil: [SM] }, {}, {}] }, { phase: 3 });
    const h = g.ps[1].heroes[0]; h.statuses.charmed = { appliedBy: 0, abilitiesErlaubt: true }; h.charmedBy = 0; h.charmedFromOwner = 1; h.controlledBy = 0;
    return g.play(0, 'Exorcism', { hero: 0, charmedOwner: 1 });
  },
  // Detection: eine offene Surprise-Creature geht wie jede andere Karte (Löschregeln, Crushing Defeat)
  detection: async () => {
    const r = [];
    for (const [area, hand] of [['Bottomless Sand Hole', []], [undefined, ['Crushing Defeat']]]) {
      const g = await game({ area, hand: ['Detection'], heroes: [{ abil: [MA, DM, SM] }, {}, {}] }, { hand, heroes: [{ abil: [DM, SM, MA], sup: ['Water Golem'] }, {}, {}] }, { phase: 2 });
      await g.play(0, 'Detection'); r.push([g.ps[1].deletedPile.includes('Water Golem'), fragen(g, 1, /Crushing/) > 0, g.ps[0].hand.length]);
    }
    return r;
  },
  // Acid Rain straft nicht den Spell, der sie gelegt hat — die nächste Runde aber schon
  acidRain: async () => {
    const r = [], T = { abil: [DC, MA, DM] };
    for (const [c, area, phase] of [['Cleansing of the Land', 'Blood Rock', 2], ['Call for Help', undefined, 3]]) {
      const g = await game({ area, hand: [c, 'Bird', 'Bird', 'Bird'], deck: ['Acid Rain'], heroes: [{ abil: [MA, SM, DC] }, T, {}] }, {}, { phase }); g.ps[0]._lastCreatureDefeatedTurn = 5;
      g.on(new RegExp(c), 'Acid Rain', { kind: 'cardGallery' }); await g.play(0, c, { hero: 0 }); const erst = fragen(g, 0, /Acid Rain/); await g.end(); await g.end(); await g.phase(3); g.give(0, 'Fireball'); g.on(/Fireball/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Fireball', { hero: 1 }); r.push([g.gs.areaZones[0][0], erst, fragen(g, 0, /Acid Rain/) > 0]);
    }
    return r;
  },
  // Reaktionen „would take damage"/„would be defeated" auch dann, wenn der einzige Wirker im selben Schlag fällt
  sterbenderWirker: async () => {
    const r = [], T = 'Treasure Huntress Semi';
    for (const c of ['Divine Gift of the Guardian', 'Barrier of Undying']) {
      const g = await game({ hand: ['Boiling Oil'], heroes: [{ abil: [DM, MA, SM] }, {}, {}] }, { hand: [c], heroes: [{ name: T }, { name: T, hp: 60, abil: [SU, MA, DM] }, { name: T, sup: ['Elven Forager', 'Bird'] }] }, { phase: 3 });
      await g.play(0, 'Boiling Oil'); r.push(g.prompts.some(p => p.title === c));
    }
    return r;
  },
  // Point-Blank Annihilation: die Creatures fallen, der Nutzer danach trotzdem — auch durch die besiegte Angreiferin (Spielgestalter 31.12.2026)
  pointBlank: async () => {
    const r = [];
    for (const [c, karte] of [['Elven Archer', true], ['Elven Archer', false], ['Dragolfin', true]]) {
      const g = await game({ hand: karte ? ['Point-Blank Annihilation'] : [], heroes: [{ abil: [DM], hp: 40 }, {}, {}] }, { heroes: [{ sup: [c] }, { sup: ['Burning Skeleton'] }, {}] }, { phase: 2, active: 1 });
      g.on(/./, 'hero-0-0', { kind: 'target', p: 1, always: true }); await g.creature(1, 0, 0); r.push([c, karte, g.hp(0, 0), g.sup(1).flat().filter(Boolean).length]);
    }
    return r;
  },
  // Medusa's Curse schützt nur, solange der Stun da ist
  medusa: async () => {
    const r = [];
    for (const heil of [false, true]) {
      const g = await game({ hand: ["Medusa's Curse"], heroes: [{ abil: [DC, MA, DM] }, {}, {}] }, { heroes: [{ sup: ['Bird'] }, {}, {}] }, { phase: 3 }); await g.play(0, "Medusa's Curse", { hero: 0 });
      if (heil) { await g.run(g.e.cleanseHeroStatuses(g.ps[1].heroes[0], 1, 0, ['stunned'], 'x')); await g.run(g.e.actionRemoveCreatureStatus ? g.e.actionRemoveCreatureStatus(g.inst(1, 0, 0), 'stunned', {}) : 0); }
      const hp = g.hp(1, 0); await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 0, heroIdx: 0 }, g.ps[1].heroes[0], 100, 'destruction_spell')); r.push(hp - g.hp(1, 0));
    }
    return r;
  },
  // Goldify und Missing People sind ohne wählbares Ziel gesperrt (Thicket) und kosten nichts
  ohneZiel: async () => {
    const r = [];
    for (const k of ['Missing People', 'Goldify']) for (const mit of [true, false]) {
      const g = await game({ heroes: [{ abil: [DC, MA] }, {}, {}] }, { hand: ['Thicket'], gold: 40, heroes: [{ sup: ['Elven Archer'] }, {}, {}] }, { phase: 2, active: 1 });
      g.on(/Thicket/, 'equip-1-0-0', { kind: 'target' }); if (mit) await g.play(1, 'Thicket'); await g.end(); g.give(0, k); await g.phase(3); r.push([k, mit, await g.play(0, k, { hero: 0 }), g.sup(0).flat().filter(Boolean).length]);
    }
    return r;
  },
  // Tiered Spells: nie als geschenkte Zusatzaktion
  tierZusatz: async () => {
    const r = [];
    for (const [k, x] of [['Skeleton Wizard', { hand: ['Tier 1 - Spark'] }], ['Skeleton Priest', { discard: ['Tier 1 - Spark'] }], ["Demon's Gate", { hand: ['Tier 2 - Flare'] }]]) {
      const g = await game({ ...x, heroes: [{ abil: [SU, DM, MA], sup: [k] }, {}, {}] }, {}, { phase: 2 }); r.push(await g.creature(0, 0, 0));
    }
    const g = await game({ hand: ['Tier 2 - Flare'], heroes: [{ abil: [DM, MA] }, {}, {}] }, { hand: ['Ghostly Warning'], heroes: [{ abil: [DC, SM, MA] }, {}, {}] }, { phase: 3 });
    await g.play(0, 'Tier 2 - Flare'); const weg = g.ps[0].deletedPile.includes('Tier 2 - Flare'); await g.end(); await g.end(); if (g.gs.activePlayer === 0) await g.end(); const hp = [0, 1].flatMap(p => g.ps[p].heroes.map(h => h.maxHp - h.hp)); r.push([weg, hp.every(n => n === 0), g.ps[0].deletedPile.includes('Tier 2 - Flare')]);
    return r;
  },
  // Tier 3 - Inferno mit Ida: nur 1 Ziel
  idaInferno: async () => {
    const r = [];
    for (const alloc of [{ 'hero-1-0': 50, 'hero-1-1': 50, 'hero-1-2': 50 }, { 'hero-1-0': 150 }]) {
      const g = await game({ hand: ['Tier 3 - Inferno'], heroes: [{ name: 'Ida, the Adept of Destruction', abil: [DM, MA] }, {}, {}] }, {}, { phase: 3 }); g.on(/Inferno/, () => ({ alloc }), { kind: 'damageSplit' }); await g.play(0, 'Tier 3 - Inferno', { hero: 0 });
      r.push(g.ps[1].heroes.map(h => h.maxHp - h.hp));
    }
    return r;
  },
  // Tier 3 - Plague öffnet die „hit by a Spell"-Fenster
  plague: async () => {
    const r = [];
    for (const c of [null, 'Anti Magic Shield']) {
      const g = await game({ hand: ['Tier 3 - Plague'], heroes: [{ abil: [DC, MA] }, {}, {}] }, { hand: c ? [c] : [], heroes: [{ abil: [MA, SM], st: { poisoned: { stacks: 1, appliedBy: 0 } } }, {}, {}] }, { phase: 3 });
      const hp = g.hp(1, 0); await g.play(0, 'Tier 3 - Plague', { hero: 0 }); r.push([c ? fragen(g, 1, /Anti Magic/) > 0 : false, hp - g.hp(1, 0) > 0]);
    }
    return r;
  },
  // Crown: Ability-Stapel in einer Support Zone als EINE Ability; Xalibur negiert wirft nichts ab; Performance schadet beim Aufwachen nicht noch einmal
  krone: async () => {
    const r = [];
    const S = async (h1, ziel) => {
      const g = await game({ hand: ['Beer', 'Beer', 'Beer', 'Beer'], gold: 60, heroes: [{ sup: [CR] }, {}, {}] }, { heroes: [h1, {}, {}] }, { phase: 2 }); while (g.ps[0].hand.length > 4) g.ps[0].hand.pop();
      const h = g.ps[1].heroes[0], bild = () => [h.atk, h.hp, g.e.heroSchoolLevel('Fighting', 1, 0), g.sup(1)[0][1], (g.ps[1].abilityZones[0][0] || []).length], a = bild();
      g.on(/Crown of The Emperor/, ziel, { kind: 'target' }); const ok = await g.equip(0, 0, 0), b = bild(); await g.end(); r.push([ok, a, b, bild()]);
    };
    await S({ sup: ['Xalibur', x3('Fighting')] }, 'equip-1-0-1'); await S({ sup: ['Xalibur', x3('Fighting')] }, 'equip-1-0-0'); await S({ abil: [['Fighting', 'Performance']] }, 'ability-1-0-0');
    return r;
  },
  // Single Hero: die äußeren Spalten gibt es nicht
  singleHero: async () => {
    const r = [], SHM = { phase: 2, mut: (g) => { g.gs.singleHero = true; } };
    let g = await game({ heroes: [null, { sup: ['Slippery Skates', 'Bird'] }, null] }, { heroes: [null, {}, null] }, SHM); r.push(g.e.getActivatableEquips(0).some(e => e.canActivate));
    g = await game({ heroes: [null, { sup: ['Bird'] }, null] }, { heroes: [null, {}, null] }, SHM); r.push([...new Set(g.e.getFreeSupportZones(0, { nachKontrolle: true, auchGeloeschte: true }).map(z => z.heroIdx))]);
    g = await game({ heroes: [null, { sup: ['Bird'] }, null] }, {}, { phase: 2 }); r.push([...new Set(g.e.getFreeSupportZones(0, { nachKontrolle: true, auchGeloeschte: true }).map(z => z.heroIdx))]);
    return r;
  },
  // Scales of Justice: ein behaltener Edelstein bleibt, ein Abbruch kostet keine Phase, geteilte Zonen und Tauschplätze werden angeboten
  scales: async () => {
    const G = (discard, sup = [SC], h = {}, rest = [{}, {}]) => game({ hand: ['Heal', 'Fighting'], gold: 60, discard, heroes: [{ sup, abil: [SU, DM], ...h }, ...rest] }, { hand: ['Heal', 'Heal', 'Heal'] }, { phase: 2 }), r = {};
    let g = await G(['Magic Cobalt', 'Treasure Chest']); g.ps[0].heroes[0].hp -= 100; g.on(SC, 'Magic Cobalt', { kind: 'cardGallery' }); g.on(/Magic Cobalt/, 'hero-0-0', { kind: 'target' }); g.on(/Magic Cobalt/, { handIndex: 0, cardName: 'Heal' }, { kind: 'forceDiscardCancellable' });
    await g.equip(0, 0, 0); r.gem = [g.ps[0].hand.includes('Magic Cobalt'), g.ps[0].discardPile.includes('Heal'), g.e.getActivatableEquips(0).some(e => e.canActivate)];
    g = await G(['Burning Finger']); g.on(/Burning Finger/, 'no', { kind: 'target' }); await g.equip(0, 0, 0); r.abbruch = [g.gs.currentPhase, g.ps[0].discardPile.includes('Burning Finger'), g.e.getActivatableEquips(0).some(e => e.canActivate)];
    g.on(/Burning Finger/, 'hero-1-0', { kind: 'target' }); await g.equip(0, 0, 0); r.danach = [g.gs.currentPhase, g.hp(1, 0) < g.ps[1].heroes[0].maxHp];
    const { wege } = require('../cards/effects/_scales-spiel-shared.js'), voll = [{ sup: ['Archer', 'Archer', 'Archer'] }, { sup: ['Archer', 'Archer', 'Archer'] }];
    g = await G(['Bird', 'Deepsea Bats'], [SC, 'Bird', 'Archer'], { name: AL }, voll); r.geteilt = wege(g.e, 0, 'Bird').map(w => [w.heroIdx, w.zoneSlot]);
    return r;
  },
  // Mask/Cap mit Darions gemeinsamer Zone: gezählt werden Karten, nicht Plätze
  darion: async () => {
    const r = [];
    for (const M of ['Mask of The High Priestess', 'Cap of The Fool']) {
      const mask = /Mask/.test(M), g = await game({ hand: mask ? ['Beer'] : [], deck: mask ? ['Pocket Catapult'] : Array(9).fill('Beer'), heroes: [{ name: D, sup: [[M, 'Vampiric Sword', 'Warhorse', 'Wanted Poster', 'Storm Piano', 'Rain Viola']] }, {}, {}] }, {}, { phase: 2, start: mask }); g.gs.currentPhase = 2;
      g.on(new RegExp(M), 'equip-0-0-0', { kind: 'target', always: true }); g.on(/./, (ep) => ({ instId: ep.instances[0].id || ep.instances[0].instId }), { kind: 'instancePick', always: true }); g.on(new RegExp(M), '3', { kind: 'optionPicker' });
      const i = g.e.getActivatableEquips(0).find(e => e.cardName === M); await g.equip(0, 0, 0, { instId: i?.instId }); r.push(6 - g.e.cardInstances.filter(c => c.zone === 'support' && c.owner === 0).length);
    }
    return r;
  },
  // Artifact Creatures teilen sich bei Alice die Zone auch aus der Hand
  robird: async () => {
    const r = [];
    for (const n of [AL, undefined]) { const g = await game({ hand: ['Robird'], gold: 50, heroes: [{ name: n, sup: ['Robird', 'Bird'] }, {}, {}] }, {}, { phase: 2 }); r.push([await g.play(0, 'Robird', { hero: 0, slot: 0 }), g.sup(0)[0][0]]); }
    return r;
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
