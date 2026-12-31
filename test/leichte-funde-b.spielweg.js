'use strict';
// Hilfsprozess zu `leichte-funde.test.js` (kein eigener Test): leichte Fehler der Pool-Prüfung vom 31.12.2026, Teil B (Spells, Artifacts). Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic');
const SC = 'Scales of Justice', Z = 'Zamorin, the Spice Rajah';
const fragen = (g, re) => g.prompts.filter(p => re.test(p.title)).length;

const SZENEN = {
  // Divine Gift of The Light antwortet nicht auf das Call for Help, das sie gelegt hat — auf den nächsten Support Spell schon
  light: async () => {
    const L = 'Divine Gift of The Light', g = await game({ hand: ['Call for Help', 'Bird'], deck: [L], heroes: [{ hp: 200, abil: [SM, MA, DM] }, {}, {}] }, {}, { phase: 3 }); g.ps[0]._lastCreatureDefeatedTurn = 5;
    g.on(/Call for/, L, { kind: 'cardGallery' }); await g.play(0, 'Call for Help'); const erst = fragen(g, /The Light/); await g.end(); await g.end(); await g.phase(3); g.give(0, 'Supply Chain'); await g.play(0, 'Supply Chain', { hero: 0 });
    return [g.ps[0].permanents.length, erst, fragen(g, /The Light/) > 0];
  },
  // Butterfly Cloud über Love Shot: der Wirker selbst darf den Hero weiter wählen
  butterfly: async () => {
    const T = { abil: [DM, MA, SM] }, g = await game({ hand: ['Love Shot', 'Butterfly Cloud', 'Fireball'], heroes: [T, T, T] }, { heroes: [T, T, T] }, { phase: 3 });
    g.on(/Love Shot/, 'hero-1-0', { kind: 'target' }); g.on(/Love Shot/, ['Butterfly Cloud'], { kind: 'handPick' }); await g.play(0, 'Love Shot');
    const h = g.ps[1].heroes[0], ziele = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i })); g.e.zeitweiseKontrolleBeenden(h);
    return [!!h.statuses.untargetable, [...g.e._untargetableHeroIds(ziele, 0, 'Fireball')]];
  },
  // Magic Mirror räumt die Kopie weg, nicht die eigene Karte in der Ablage
  mirror: async () => {
    const g = await game({ hand: ['Forbidden Zone'], heroes: [{ abil: [MA, DM, DC] }, {}, {}] }, { discard: ['Fireball', 'Forbidden Zone'], heroes: [{ sur: 'Magic Mirror', abil: [MA, DM, DC] }, {}, {}] }, { phase: 3 });
    await g.play(0, 'Forbidden Zone', { hero: 0 }); return [g.ps[1].discardPile.includes('Magic Mirror'), g.ps[1].discardPile.includes('Forbidden Zone'), g.ps[1].deletedPile];
  },
  // Curse of Aging: der einzige noch ungetroffene Hero ist wählbar, auch wenn er unsichtbar ist
  aging: async () => {
    const A = 'Forbidden Curse of Aging', g = await game({ hand: [A], heroes: [{ name: Z, abil: [DC] }, { name: Z }, { name: Z }] }, { hand: ['Invisibility'], heroes: [{ name: Z, abil: [MA] }, { name: Z }, { name: Z }] }, { phase: 3, active: 1 });
    g.on(/Invisibility/, pt => [pt.validTargets.find(t => t.id === 'equip-1-0-0')?.id || 'hero-1-0'], { kind: 'target' }); await g.play(1, 'Invisibility', { hero: 0 });
    for (const [p, h] of [[1, 1], [1, 2], [0, 0], [0, 1], [0, 2]]) await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: p ? 0 : 1, heroIdx: 1 }, g.ps[p].heroes[h], 10, 'destruction_spell'));
    await g.end(); await g.phase(3); await g.phase(4); g.prompts.length = 0; let wahl = null; g.on(/Aging/, pt => { wahl = [...new Set(pt.validTargets.filter(t => !t.ineligible).map(t => `${t.owner}-${t.heroIdx}`))]; return ['equip-1-0-1']; }, { kind: 'target' }); await g.play(0, A, { hero: 0 }); return [wahl, g.sup(1)[0].includes(A)];
  },
  // The Master's Orders: fällt der Wirt, endet die Kontrolle mit der Karte
  orders: async () => {
    const g = await game({ hand: ["The Master's Orders", 'Fireball'], heroes: [{ abil: [DC, DM, MA] }, {}, {}] }, { heroes: [{ hp: 50 }, {}, {}] }, { phase: 3 });
    g.on(/Orders/, pt => [pt.validTargets.find(t => t.owner === 1 && t.heroIdx === 0).id], { kind: 'target' }); await g.play(0, "The Master's Orders", { hero: 0 }); const h = g.ps[1].heroes[0], r = [h.charmedBy];
    await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 0, heroIdx: 0 }, h, 100, 'destruction_spell')); await g.settle(); r.push(h.hp, h.charmedBy ?? null);
    await g.run(g.e.actionReviveHero(1, 0, 100, { source: 'x', sourceOwner: 1 })); await g.settle(); r.push(h.hp > 0, g.e.heroesControlledBy(0).length); return r;
  },
  // Ida kann Tier 2 - Flare (4 Ziele) nicht spielen; ein anderer Hero schon
  flare: async () => {
    const r = [];
    for (const n of ['Ida, the Adept of Destruction', Z]) { const g = await game({ hand: ['Tier 2 - Flare'], heroes: [{ name: n, abil: [DM, MA, DC] }, {}, {}] }, {}, { phase: 3 }); r.push((g.e.getHeroPlayableCards(0).own[0] || []).includes('Tier 2 - Flare')); }
    return r;
  },
  // „Draw until you have 7 cards": hat The Eighth Circle of Hell die Hand schon gefüllt, zieht der Spell nichts mehr
  bisSieben: async () => {
    const r = [];
    for (const c of ['Supply Chain', 'Voice in your Head']) {
      const A = 'The Eighth Circle of Hell', g = await game({ area: A, hand: [c], heroes: [{ name: /Voice/.test(c) ? 'Beato, the Eternal Butterfly' : undefined, abil: [SM, MA] }, {}, {}] }, { area: A }, { phase: 3 });
      await g.play(0, c, { hero: 0 }); r.push([g.ps[0].hand.length, g.gs.areaZones.flat().length]);
    }
    return r;
  },
  // Crown of The Emperor: White Sacrificial Bull und unbewegliche Attachments lassen sich negieren
  crown: async () => {
    const g = await game({ hand: ['Quick Attack', 'Beer', 'Heal'], heroes: [{ sup: ['Crown of The Emperor'] }, {}, {}] }, { heroes: [{ sup: ['White Sacrificial Bull', 'Bird'] }, { sup: ['Divine Gift of Coolness'] }, {}] }, { phase: 2 });
    g.give(0, 'Beer'); while (g.ps[0].hand.length > 4) g.ps[0].hand.pop(); await g.settle(); g.inst(1, 1, 0).counters.immovable = true; let ziele = null; g.on(/Crown/, (pt) => { ziele = pt.validTargets.map(t => t.cardName); return ['equip-1-0-0']; }, { kind: 'target' }); await g.equip(0, 0, 0);
    return ziele && [ziele.includes('White Sacrificial Bull'), ziele.includes('Divine Gift of Coolness'), !!g.inst(1, 0, 0)?.counters?.negated];
  },
  // „You can only control 1": die zweite Kopie darf an einen gegnerischen Hero, wenn der Gegner noch keine kontrolliert
  zweiteKopie: async () => {
    const r = [];
    for (const G of ['Garland of Strength', 'Cap of The Fool', 'Scepter of The Empress']) {
      let g = await game({ hand: [G], gold: 60, heroes: [{ sup: [G] }, {}, {}] }, {}, { phase: 2 }); const an = [await g.play(0, G, { hero: 0, slot: 0, heroOwner: 1 })];
      g = await game({ hand: [G], gold: 60, heroes: [{ sup: [G] }, {}, {}] }, {}, { phase: 2 }); an.push(await g.play(0, G, { hero: 1, slot: 0 }));
      const wer = { heroes: [{ sup: [G] }, {}, {}] }; g = await game({ hand: [G], gold: 60, ...wer }, wer, { phase: 2 }); an.push(await g.play(0, G, { hero: 1, slot: 0, heroOwner: 1 })); r.push(an);
    }
    return r;
  },
  // Scales of Justice: die gewählte Karte zählt nicht mehr als Ablagekarte; Shield of Wisdom lässt sich setzen
  scales: async () => {
    const r = [];
    for (const [ab, gold] of [[['Relic in the Sky'], 60], [Array(2).fill('Future Tech Laser Cannon'), 89], [Array(2).fill('Future Tech Laser Cannon'), 110], [['Shield of Wisdom'], 60]]) {
      const g = await game({ hand: ['Heal', 'Fighting'], discard: ab, gold, heroes: [{ sup: [SC], abil: [x3('Summoning Magic'), DM] }, {}, {}] }, { hand: ['Heal', 'Heal', 'Heal'] }, { phase: 2 });
      r.push([!!g.e.getActivatableEquips(0).find(e => e.cardName === SC)?.canActivate, await g.equip(0, 0, 0), g.ps[0].surpriseZones.flat()]);
    }
    return r;
  },
  // Reins of The Chariot zählt auch die Ability, die Xalibur schon mitgenommen hat — in jeder Reihenfolge
  reins: async () => {
    const r = [], R = 'Reins of The Chariot';
    for (const folge of [['equip-0-0-0', 'equip-0-0-1'], ['equip-0-0-1', 'equip-0-0-0']]) {
      const g = await game({ hand: [...Array(5).fill('Beer'), 'Luck'], heroes: [{ sup: ['Xalibur'] }, { sup: [R] }, {}] }, {}, { phase: 2 });
      await g.play(0, 'Luck', { hero: 0, slot: 1, zoneKind: 'support', zoneArt: 'support', supportSlot: 1, targetZoneArt: 'support' }); while (g.ps[0].hand.length < 7) g.give(0, 'Beer'); await g.settle();
      let n = 0; g.on(/Reins/, () => (folge[n] ? [folge[n++]] : null), { kind: 'target', always: true }); const h = g.ps[0].hand.length; await g.equip(0, 1, 0); r.push([g.ps[0].hand.length - h, g.sup(0)[0].filter(Boolean).length]);
    }
    return r;
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
