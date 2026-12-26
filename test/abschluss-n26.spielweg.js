'use strict';
// Hilfsprozess zu `abschluss-n26.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Tushu: ein Scroll Token des Gegners, mit seinem geliehenen Tushu gewirkt, geht in die Ablage seines Besitzers
  tushuFremderToken: async () => {
    const r = [];
    for (const a of [0, 1]) {
      const T = { hand: ['Fireball'], heroes: [{ name: 'Tushu, the Knowledge Keeper', abil: [['Destruction Magic', 'Destruction Magic']] }, {}, {}] }, C = { heroes: [{ abil: [['Charme', 'Charme', 'Charme']] }, {}, {}] };
      const g = await game(a ? C : T, a ? T : C, { active: a, phase: 2 });
      g.on(/Scroll Token/, 'yes', { kind: 'confirm' }); g.on(/Charme/, `hero-${a}-0`, { kind: 'target' }); g.on(/Tushu/, { optionId: 'scroll_cast' }, { kind: 'optionPicker' });
      await g.heroFx(a, 0); await g.phase(3); await g.play(a, 'Fireball', { hero: 0 }); await g.end(); await g.freeAbility(1 - a, 0, 0); await g.heroFx(1 - a, 0, { charmedOwner: a });
      r.push(g.ps[a].discardPile, g.ps[1 - a].discardPile);
    }
    return r;
  },
  // Drowned Remains antwortet auch, wenn eine Creature auf die Hand zurückgeht, um eine andere zu legen (Creepy Villager, Deepsea Castle)
  drownedRueckgabe: async () => {
    const r = [];
    for (const k of ['Villager', 'Castle']) {
      const g = await game({ hand: [k === 'Castle' ? 'Aggressive Town Guard' : 'Dark Deepsea God'], area: k === 'Castle' ? 'Deepsea Castle' : undefined, heroes: [{ abil: [['Summoning Magic']], sup: [k === 'Castle' ? 'Bird' : 'Creepy Villager', '', ''] }, {}, {}] }, { hand: ['Drowned Remains'], gold: 10, heroes: [{}, {}, {}] }, { phase: 2 });
      g.on(/Drowned Remains\?/, 'yes', { p: 1 });
      if (k === 'Castle') { g.on(/Castle/, 'Aggressive Town Guard', { kind: 'cardGallery' }); await g.area(0, 0, 'Deepsea Castle'); } else await g.creature(0, 0, 0);
      r.push(k, g.ps[0].deletedPile, g.ps[1].discardPile, g.sup(0)[0], g.hp(1, 0));
    }
    return r;
  },
  // Angler Angel verstärkt, was SEIN Spieler führt: 500 Piranhas und Powder Keg gehören auf dem Brett dem, in dessen Zone sie liegen
  anglerFuehrt: async () => {
    const r = [];
    for (const wo of [0, 1]) {
      const g = await game({ hand: ['500 Piranhas in a Monster Suit'], heroes: [{ sup: [wo ? '' : 'Angler Angel', '', ''] }, {}, {}] }, { heroes: [{ sup: ['Bird', '', ''] }, { sup: [wo ? 'Angler Angel' : '', '', ''] }, {}] }, { phase: 2 });
      g.on(/Piranhas/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, '500 Piranhas in a Monster Suit', { hero: 0, slot: 0 }); await g.end(); await g.end(); r.push(g.hp(1, 0));
      const h = await game({ heroes: [{ sup: ['Aggressive Town Guard', wo ? '' : 'Angler Angel', ''] }, {}, {}] }, { heroes: [{ sup: ['Powder Keg', 'Embodiment of Biseria', ''] }, { sup: [wo ? 'Angler Angel' : '', '', ''] }, {}] }, { phase: 2, mut: (x) => { const k = x.e.cardInstances.find(c => c.name === 'Powder Keg'); k.originalOwner = 0; } });
      h.on(/Town/, 'equip-1-0-0', { kind: 'target' }); await h.creature(0, 0, 0); r.push(h.hp(1, 0, 1));
    }
    return r;
  },
  // Unter „cannot … add cards to your hand" (Kazena) nimmt nichts mehr eine eigene Karte vom Brett auf die Hand: The Spawn Mother, Jenny, Surprising Opportunity, Shu'Chaku
  handSperreBrett: async () => {
    const r = [];
    const g = await game({ hand: ['Bird'], heroes: [{ name: 'Kazena, the Storming Rebel', sup: ['The Spawn Mother', '', ''] }, { name: 'Jenny, the Class Fairy', abil: [['Fighting']] }, { name: "Shu'Chaku, the Blood Moon Projection", sup: ['Communication Device', '', ''] }] }, {}, { phase: 2 });
    g.on(/Kazena/, 'yes'); const held = () => (g.state[0].activeHeroEffects || []).map(h => h.heroIdx); r.push(held()); await g.heroFx(0, 0); r.push(held(), await g.heroFx(0, 1), await g.heroFx(0, 2)); await g.phase(3); r.push(await g.creature(0, 0, 0), g.gs.currentPhase, g.sup(0), g.ps[0].hand.length);
    const h = await game({ hand: ['Surprising Opportunity'], heroes: [{ name: 'Kazena, the Storming Rebel', abil: [['Decay Magic']], sup: ['Aggressive Town Guard', '', ''] }, {}, {}] }, { heroes: [{ hp: 40, sup: ['Bird', '', ''] }, {}, {}] }, { phase: 2 });
    h.on(/Kazena|Surprising/, 'yes', { kind: 'confirm', always: true }); h.on(/Town/, 'hero-1-0', { kind: 'target' }); await h.heroFx(0, 0); await h.creature(0, 0, 0); r.push(h.ps[0].hand.includes('Bird'), h.ps[0].hand.includes('Surprising Opportunity'));
    return r;
  },
  // Coreling im Vorrat von True Fairy Crestina bekommt nach einem Kill Level 0 wie auf der Hand, am nächsten Zug wieder Level 3; ebenso Bear Rider je Frozen-Ziel
  corelingVorrat: async () => {
    const g = await game({ hand: ['Bird'], deck: ['Coreling', 'Coreling'], heroes: [{ name: 'True Fairy Crestina, the Primordial Goddess', sup: ['Aggressive Town Guard', '', ''] }, {}, {}] }, { heroes: [{ sup: ['Creepy Villager', '', ''] }, {}, {}] }, { phase: 2, mut: (x) => { x.ps[0].creationZone = ['Coreling']; x.e._trackCard('Coreling', 0, 'creationZone', -1, -1); } });
    const r = [], z = () => g.state[0].players[0].creationLevels; g.on(/Crestina/, 'no', { kind: 'confirm', always: true }); g.on(/Town/, 'equip-1-0-0', { kind: 'target' });
    r.push(z()); await g.creature(0, 0, 0); r.push(z(), Object.values(g.state[0].heroPlayableCards.own).map(l => l.includes('Coreling'))); await g.end(); await g.end(); r.push(z());
    const h = await game({ hand: ['Icebolt'], heroes: [{ name: 'True Fairy Crestina, the Primordial Goddess', abil: [['Destruction Magic', 'Destruction Magic']] }, {}, {}] }, { heroes: [{ st: { frozen: { appliedTurn: 4, appliedBy: 0, duration: 3 } } }, {}, {}] }, { phase: 3, mut: (x) => { x.ps[0].creationZone = ['Mischief Militia - Bear Rider']; x.e._trackCard('Mischief Militia - Bear Rider', 0, 'creationZone', -1, -1); } });
    const y = () => [h.state[0].players[0].creationLevels[0] ?? 2, (h.state[0].heroPlayableCards.own[1] || []).length]; r.push(y()); h.on(/Icebolt/, 'hero-1-1', { kind: 'target' }); await h.play(0, 'Icebolt', { hero: 0 }); r.push(y());
    return r;
  },
  // Communication Device: der Partner-Hero darf auch, was der andere nur dank Kai, Forbidden Grimoire oder eigener Fähigkeit (Beato) wirken kann; das Grimoire bleibt dabei liegen, Wisdom des anderen kostet nichts (Entscheidung 187)
  geraetAlles: async () => {
    const r = [], CD = 'Communication Device', GR = 'Forbidden Grimoire of a Forgotten Sorceress', D1 = ['Destruction Magic'], hs = [{ abil: [D1], sup: [CD, '', ''] }, { abil: [D1, ['Fighting', 'Fighting']], sup: [CD, 'Kai, the Rowdy', ''] }, { abil: [D1], sup: [CD, GR, ''] }, { name: 'Beato, the Butterfly Witch', sup: [CD, '', ''] }, { abil: [D1, ['Wisdom']], sup: [CD, '', ''] }];
    for (const h of hs) {
      const g = await game({ hand: ['Fireball', 'Heal', 'Bird'], heroes: [h, { name: 'Zamorin, the Spice Rajah', sup: [CD, '', ''] }, { hp: 300 }] }, {}, { phase: 3, mut: (x) => { const b = x.ps[0].heroes[0]; if (/Beato/.test(b.name)) b.bypassLevelReq = { maxLevel: 1, types: ['Spell', 'Creature'] }; } });   // wie Beatos Spielstart
      r.push((g.state[0].heroPlayableCards.own[1] || []).filter(n => n !== 'Bird')); g.on(/Fireball/, 'hero-1-0', { kind: 'target' });
      if (r.at(-1).includes('Fireball')) { await g.play(0, 'Fireball', { hero: 1 }); r.push(g.hp(1, 0), g.ps[0].discardPile, g.sup(0)[0]); }
    }
    return r;
  },
  // „the first Creature you summon this turn": 500 Piranhas, Powder Keg, Biomancy Token und Mummy Token zählen beim Spieler, der sie legt; Aggressive Town Guard ist danach nicht mehr gratis
  ersteBeschwoerung: async () => {
    const r = [], TG = 'Aggressive Town Guard';
    const mk = async (hand, heroes, h1, tun) => { const g = await game({ hand: [TG, ...hand], gold: 20, heroes }, { heroes: [h1, {}, {}] }, { phase: 2 }); const frei = () => (g.state[0].heroPlayableCards.own[0] || []).includes(TG); r.push(frei()); await tun(g); r.push(frei(), g.gs.players.map(p => p._creaturesSummonedThisTurn || 0)); };
    const SM = { abil: [['Summoning Magic']] };
    await mk(['500 Piranhas in a Monster Suit'], [SM, {}, {}], { sup: ['Bird', '', ''] }, (g) => g.play(0, '500 Piranhas in a Monster Suit', { hero: 0, slot: 0 }));
    await mk([], [SM, {}, {}], {}, (g) => g.run(g.e.summonCreatureWithHooks('Powder Keg', 1, 0, 0, { source: 'Powder Keg', isPlacement: true, crossSidePlacement: true, selfPlacement: true, controller: 1, hookExtras: { _equipAnleger: 0 } })).then(() => g.settle()));
    await mk(['Healing Potion'], [{ hp: 300, abil: [['Summoning Magic'], ['Biomancy']] }, {}, {}], {}, (g) => { g.on(/Healing/, 'hero-0-0', { kind: 'target' }); g.on(/Biomancy/, 'yes'); return g.play(0, 'Healing Potion', { hero: 0 }); });
    await mk([], [{ abil: [['Summoning Magic']], sup: ['Mummy Token', '', ''] }, {}, {}], {}, (g) => g.heroFx(0, 0));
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
