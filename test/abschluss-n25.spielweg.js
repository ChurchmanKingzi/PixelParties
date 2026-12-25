'use strict';
// Hilfsprozess zu `abschluss-n25.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Monster Nest: wandert die aufgelegte Creature weiter (Plant Golem, Hot Skull Potato) oder geht sie sofort (Cute Cat), liegt genau EIN Nest gleich wieder da
  nestWandert: async () => {
    const r = [];
    for (const k of ['Plant Golem', 'Hot Skull Potato', 'Cute Cat']) {
      const g = await game({ deck: [k, BIRD, BIRD, BIRD], heroes: [{ abil: [['Summoning Magic', 'Summoning Magic']], sup: ['Monster Nest', '', ''] }, {}, {}] }, {}, { phase: 2 });
      g.on(/Nest/, k, { kind: 'cardGallery' }); g.on(new RegExp(k), { owner: 1, heroIdx: 1, slotIdx: 2 }, { kind: 'zonePick' });
      await g.creature(0, 0, 0); const n = g.inst(0, 0, 0)?.name; await g.end();
      r.push([n, g.ps[0].supportZones.flat(2), g.ps[1].supportZones[1][2]]);
    }
    return r;
  },
  // Monster Nest: Capture Net auf die aufgelegte Creature — das Nest ist sofort wieder eine Creature und kann geopfert werden
  nestNetz: async () => {
    const g = await game({ hand: ['Capture Net', 'Suspicious Monster'], deck: ['Horned Demon'], gold: 30, heroes: [{ abil: [['Summoning Magic']], sup: ['Monster Nest', '', ''] }, {}, {}] }, {}, { phase: 2 });
    await g.creature(0, 0, 0); await g.play(0, 'Capture Net'); const n = g.inst(0, 0, 0)?.name;
    return [n, await g.play(0, 'Suspicious Monster', { hero: 0, slot: 0 }), g.ps[0].discardPile];
  },
  // Monster Nest auf Monster Nest: am Zugende geht alles Aufgelegte, das untere Nest bleibt allein liegen
  nestAufNest: async () => {
    const g = await game({ deck: ['Monster Nest', BIRD], heroes: [{ sup: ['Monster Nest', 'Spirit of the Relic Hammer', ''] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Nest/, 'Monster Nest', { kind: 'cardGallery' }); await g.creature(0, 0, 0); await g.creature(0, 0, 0); await g.end();
    return [g.ps[0].supportZones[0][0], g.ps[0].deletedPile.slice().sort()];
  },
  // Sparrow, the Buffoon of the Treasure Cave: beschworene Potions haben kein Level — kein Ziel für Dark Gear, Capture Net und Singing
  potionOhneLevel: async () => {
    const g = await game({ hand: ['Acid Vial'], heroes: [{ name: 'Sparrow, the Buffoon of the Treasure Cave' }, {}, {}] }, { hand: ['Dark Gear', 'Capture Net'], gold: 0, heroes: [{ abil: [['Singing']] }, {}, {}] }, { phase: 2 });
    g.on(/Acid/, ['hero-1-2'], { kind: 'target' }); await g.play(0, 'Acid Vial'); await g.end();
    return [g.sup(0)[0][0], (g.state[1].freeActivatableAbilities || []).map(a => a.canActivate), [...g.state[1].unactivatableArtifacts].sort(), await g.play(1, 'Dark Gear')];
  },
  // Embodiment of Aeterna: kostet der Effekt der platzierten Creature eine Action (The Spawn Mother), wird er nicht gratis angeboten
  aeternaAction: async () => {
    const r = [];
    for (const k of ['The Spawn Mother', 'Suspicious Monster']) {
      const g = await game({ discard: [k], heroes: [{ sup: ['Embodiment of Aeterna', '', ''] }, {}, {}] }, {}, { phase: 2 });
      await g.creature(0, 0, 0); r.push([g.find(/Use it now/).length, g.sup(0)[0][1], g.ps[0].hand.includes(k)]);
    }
    return r;
  },
  // Doomed Town Guard: andere Creatures sind auch für Effekte gesperrt, die die Wache selbst nicht wählen können (Singing, Aligning Goals, Enemy of my Enemy); Ausrüstung bleibt wählbar
  townGuard: async () => {
    const r = [], wache = (g) => { const i = g.inst(0, 0, 2); if (i) Object.assign(i.counters, { forcesTargeting: true, forcesTargeting_creaturesOnly: true }); };
    for (const w of ['', 'Doomed Town Guard']) {
      const g = await game({ heroes: [{ sup: ['Suspicious Monster', BIRD, w] }, {}, {}] }, { hand: ['Aligning Goals', 'Enemy of my Enemy'], heroes: [{ abil: [x3('Singing'), x3('Magic Arts')] }, {}, {}] }, { active: 1, phase: 2 });
      wache(g); await g.settle(); r.push((g.state[1].freeActivatableAbilities || []).map(a => a.canActivate)); await g.phase(3);
      r.push(['Aligning Goals', 'Enemy of my Enemy'].map(k => g.state[1].heroPlayableCards.own[0].includes(k) && !g.state[1].blockedSpells.includes(k)));
    }
    const g = await game({ heroes: [{ sup: ['Summoning Circle', BIRD, 'Doomed Town Guard'] }, {}, {}] }, { heroes: [{ name: 'Bad Birthday Girl Cecilia' }, {}, {}] }, { active: 1, phase: 2 });
    wache(g); await g.heroFx(1, 0); r.push(g.find(/Cecilia/)[0].ids);
    return r;
  },
  // Sentient Bomb Golems: Shroomasaur mit ihrem Namen zählt als dritte Kopie; mit Blackport Soldier #55 (sie lassen sich nicht alle besiegen) geht keiner verloren
  golems: async () => {
    const G = 'Sentient Bomb Golems', r = [];
    const g = await game({ heroes: [{ sup: ['Shroomasaur', G, G] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Shroomasaur/, G, { kind: 'cardNamePicker' }); await g.creature(0, 0, 0); await g.end(); r.push([g.hp(1, 0), g.sup(0)[0]]);
    const h = await game({ heroes: [{ sup: [G, G, G] }, { sup: ['Blackport Soldier #55', '', ''] }, {}] }, {}, { phase: 2 });
    await h.end(); r.push([h.hp(1, 0), h.sup(0)[0]]);
    return r;
  },
  // Chasing the Legend ist „your own card": Shroomasaur zieht; mit Blackport Soldier #55 bleibt die eigene Creature unbeeinflusst und die Karte wird nicht angeboten
  chasing: async () => {
    const r = [];
    for (const [k, w] of [['Shroomasaur', ''], [BIRD, 'Blackport Soldier #55']]) {
      const g = await game({ hand: ['Chasing the Legend'], deck: ['Heal'], heroes: [{ abil: [['Summoning Magic']], sup: [k, w, ''] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { active: 1, phase: 3 });
      g.on(/Fireball/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([g.find(/Chasing/).length, g.ps[0].hand.slice().sort()]);
    }
    return r;
  },
  // Divine Gift of the Guardian schützt keine Creature, die durch Blackport Soldier #55 von eigenen Karten unbeeinflusst ist; Einzahl/Mehrzahl in der Frage stimmt
  guardian: async () => {
    const r = [];
    for (const w of ['', 'Blackport Soldier #55']) {
      const g = await game({ hand: ['Divine Gift of the Guardian'], heroes: [{ abil: [['Summoning Magic']], sup: [BIRD, w, ''] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { active: 1, phase: 3 });
      g.on(/Fireball/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([g.find(/Guardian/).map(p => p.msg), g.sup(0)[0]]);
    }
    return r;
  },
  // Shroomasaur: zweiter Name im selben Zug (Field Standard) — beide gelten bis zum Zugende, danach keiner
  zweiNamen: async () => {
    const g = await game({ hand: ['Field Standard', 'Ethan, the Prodigy', 'Tobi, the Average Student'], gold: 30, heroes: [{ abil: [['Summoning Magic']], sup: ['Shroomasaur', '', ''] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Shroomasaur/, 'Ethan, the Prodigy', { kind: 'cardNamePicker' }); await g.creature(0, 0, 0); await g.play(0, 'Field Standard');
    g.on(/Shroomasaur/, 'Tobi, the Average Student', { kind: 'cardNamePicker' }); await g.creature(0, 0, 0); await g.phase(3);
    const a = g.state[0].heroPlayableCards.own[0]; await g.end(); await g.end(); await g.phase(3);
    return [a, g.state[0].heroPlayableCards.own[0].slice().sort()];
  },
  // Beato, the Eternal Butterfly: „Add up to 2" — beim Aufstieg darf man auch keine Karte nehmen
  beatoKeine: async () => {
    const g = await game({ hand: ['Beato, the Eternal Butterfly'], deck: [BIRD], heroes: [{ name: 'Beato, the Butterfly Witch' }, {}, {}] }, {}, { phase: 3 });
    const x = g.ps[0].heroes[0]; x.ascensionOrbs = []; x.ascensionReady = true; x.ascensionTarget = 'Beato, the Eternal Butterfly'; let min = null;
    g.on(/Ascension Bonus/, (ep) => { min = ep.minSelect; return { selectedCards: [] }; }); await g.play(0, 'Beato, the Eternal Butterfly', { hero: 0 });
    return [g.ps[0].heroes[0].name, min, g.ps[0].hand.includes(BIRD)];
  },
  // Shapeshift mit einer gestohlenen Handkarte: die Creature gehört weiter ihrem Besitzer und geht in dessen Ablage
  shapeshift: async () => {
    const g = await game({ hand: ['Doomed Town Guard'] }, { hand: ['Shapeshift'], heroes: [{ abil: [x3('Magic Arts'), x3('Summoning Magic'), x3('Decay Magic')], sup: ['Bunny Bombs', '', ''] }, {}, {}] }, { active: 1, phase: 3 });
    await g.run(g.e.actionTransferCardToOppHand(0, 0, { source: 'x', windowChecked: true })); await g.settle();
    g.on(/Shapeshift/, 'Doomed Town Guard', { kind: 'pickHandCard' }); await g.play(1, 'Shapeshift', { hero: 0 }); const da = g.sup(1)[0][0]; await g.end();
    return [da, g.ps.map(p => p.discardPile.includes('Doomed Town Guard'))];
  },
  // Priest of Tempeste negiert keinen Schaden an Creatures, die durch Blackport Soldier #55 von eigenen Karten unbeeinflusst sind
  priester: async () => {
    const r = [];
    for (const w of ['', 'Blackport Soldier #55']) {
      const g = await game({ discard: ['Horned Demon', 'Plant Golem'], heroes: [{ sup: [BIRD, w, 'Priest of Tempeste'] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { active: 1, phase: 3 });
      g.on(/Fireball/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([g.find(/Priest/).length > 0, g.sup(0)[0][0]]);
    }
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
