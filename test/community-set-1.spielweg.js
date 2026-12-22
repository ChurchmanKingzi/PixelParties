'use strict';
// Hilfsprozess zu `community-set-1.test.js` (kein eigener Test): schwere Fehler aus dem Playtest des Community-Sets (22.12.2026), gespielt als kleine Partien (`partie.spielweg.js`).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const fragt = (g, re, pi) => g.prompts.some(p => re.test(p.title || '') && (pi == null || p.pi === pi));
const zustand = (g, pi) => ({ hand: g.ps[pi].hand.filter(c => c !== 'Quick Attack'), ablage: g.ps[pi].discardPile.slice(), geloescht: g.ps[pi].deletedPile.slice() });

const SZENEN = {
  // Skeleton Demon: ein Auslöser je Zieh-/Aufnahme-Vorgang mit der tatsächlichen Menge; die Quelle ist die auslösende Karte.
  demon: async () => {
    const lauf = async (karte, p = {}) => {
      const g = await game({ gold: 60, hand: [karte], heroes: [{ abil: [MA] }], ...p }, { heroes: [{ sup: ['Skeleton Demon'] }] }, { phase: 2 });
      g.on(/Skeleton Demon/, 'hero-0-1', { kind: 'target', always: true }); await g.play(0, karte);
      return [400 - g.hp(0, 1), g.prompts.filter(q => /Skeleton Demon/.test(q.title)).length];
    };
    return { wheels: await lauf('Wheels'), elixir: await lauf('Elixir of Mana', { discard: ['Fireball', 'Heal', 'Haste'] }), glove: await lauf('Magnetic Glove', { deck: ['Wheels'] }) };
  },
  // Raise the Minions! mit einem übernommenen Hero: die Skeletons landen in DESSEN Zonen — auch wenn der eigene gleich nummerierte Hero voll ist.
  raise: async () => {
    const g = await game({ hand: ['Raise the Minions!'], discard: ['Burning Skeleton', 'Skeleton Reaper'], heroes: [{ sup: ['Bird', 'Bird', 'Bird'] }] }, { heroes: [{ abil: [SM] }] }, { phase: 3 });
    g.ps[1].heroes[0].charmedBy = 0; await g.settle();
    g.on(/Raise/, ['Burning Skeleton', 'Skeleton Reaper'], { kind: 'cardGalleryMulti' });
    await g.play(0, 'Raise the Minions!', { hero: 0, charmedOwner: 1, heroOwner: 1 });
    return { eigene: sup(g, 0, 0), dort: sup(g, 1, 0).filter(Boolean).sort(), inv: g.inv };
  },
  // Communication Device teilt nur Spells.
  device: async () => {
    const g = await game({ hand: ['Fireball', 'Rocket Fist', 'Skeleton Archer'], heroes: [{ sup: ['Communication Device'] }, { abil: [DM, FI, SM], sup: ['Communication Device'] }] }, {}, { phase: 3 });
    return (g.state[0].heroPlayableCards?.own?.[0] || []).filter(c => c !== 'Quick Attack');
  },
  // Rocket Fist, über Love Shot gewirkt, kommt nach einem Kill auf die Hand zurück.
  rocketFist: async () => {
    const g = await game({ hand: ['Love Shot', 'Rocket Fist'], heroes: [{ abil: [x3('Charme')] }] }, { heroes: [{ abil: [FI] }, { hp: 40 }] }, { phase: 3 });
    g.on(/Rocket/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Love Shot', { hero: 0 });
    return zustand(g, 0);
  },
  // Sentient Bomb Golems unter Cute Conversion: der Hero gehört dem Gegner — keine Explosion.
  golems: async () => {
    const G = 'Sentient Bomb Golems';
    const g = await game({ hand: ['Cute Conversion'], heroes: [{ abil: [x3('Charme'), SM, MA] }] }, { heroes: [{ sup: [G, G, G] }] }, { phase: 3 });
    await g.play(0, 'Cute Conversion', { hero: 0 }); await g.end();
    return { hp: [0, 1, 2].map(i => g.hp(1, i)), golems: sup(g, 1, 0).filter(c => c === G).length };
  },
  // The Yeeting: stirbt der Hero am Rückstoß, landet sein Equipment nur einmal in der Ablage.
  yeeting: async () => {
    const g = await game({ hand: ['The Yeeting'], heroes: [{ hp: 100, sup: ['Cloak of Edge'] }] }, {}, { phase: 2 });
    g.on(/Choose Target/, 'equip-0-0-0', { kind: 'target' }).on(/Yeeting/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'The Yeeting');
    return { ablage: g.ps[0].discardPile.filter(c => c === 'Cloak of Edge').length, inv: g.inv };
  },
  // Perfect Disguise auf einer Creature gilt auch gegen Ziel-Artefakte — außer sie ist das einzige legale Ziel.
  disguise: async () => {
    const lauf = async (karte, andere) => {
      const g = await game({ hand: ['Perfect Disguise'], gold: 40, heroes: [{ sup: ['Bird', ...(andere ? ['Cute Bird'] : [])] }] }, { hand: [karte], gold: 60 }, { phase: 4 });
      g.on(/Disguise/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, 'Perfect Disguise'); await g.end(); const ab = g.prompts.length;
      await g.play(1, karte); return g.prompts.slice(ab).find(p => p.kind === 'target')?.ids.filter(i => /^equip-0/.test(i)) || null;
    };
    return { gear: await lauf('Dark Gear', true), netz: await lauf('Capture Net', true), einzig: await lauf('Dark Gear', false) };
  },
  // Chasing the Legend gegen unnegierbaren Schaden: die Creature ist auf der Hand, sie stirbt nicht zusätzlich.
  chasing: async () => {
    const g = await game({ hand: ['Rockfall'], heroes: [{ abil: [DM] }] }, { hand: ['Chasing the Legend'], heroes: [{ abil: [SM], sup: ['Bird'] }] }, { phase: 3 });
    g.on(/Rockfall/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Rockfall', { hero: 0 });
    return { ...zustand(g, 1), inv: g.inv };
  },
  // Homecoming auch, wenn die Creature ins Deck ginge.
  homecoming: async () => {
    const lauf = async (karte, heroes) => {
      const g = await game({ hand: [karte], heroes }, { hand: ['Homecoming'], heroes: [{ abil: [x3('Decay Magic'), SM, MA], sup: ['Elven Archer'] }] }, { phase: 3 });
      await g.play(0, karte, { hero: 0 }); return { ...zustand(g, 1), deck: g.ps[1].mainDeck.length, inv: g.inv };
    };
    return { people: await lauf('Missing People', [{ abil: [DE] }]), routing: await lauf('Mass Routing', [{ abil: [DE] }]) };
  },
  // Dark Deal: nur Effekte, die ein Ziel wählen.
  darkDeal: async () => {
    const lauf = async (c, p = {}) => { const g = await game({ hand: ['Bird'], heroes: [{ sup: [c] }] }, { hand: ['Dark Deal'], heroes: [{ abil: [['Decay Magic']] }], ...p }, { phase: 2 }); await g.creature(0, 0, 0); return fragt(g, /Dark Deal/, 1); };
    return { tower: await lauf('Cannon Tower'), raptoren: await lauf('Gigantisaur Raptoren'), sergeant: await lauf('Drill Sergeant'), hund: await lauf('Cute Dog'), angel: await lauf('Gangster Angel') };
  },
  // Gerrymander entscheidet auch bei Clown, Kit, Logan …
  gerrymander: async () => {
    const wer = async (p1, tun) => { const g = await game({ heroes: [{ sup: ['Gerrymander'] }] }, p1, { phase: 2, active: 1 }); await tun(g); return g.prompts.filter(p => p.kind === 'optionPicker').map(p => p.pi); };
    return { clown: await wer({ heroes: [{ sup: ['Fun-Fun Circus Clown', 'Fun-Fun Circus Clown'] }] }, g => g.creature(1, 0, 0)),
      kit: await wer({ hand: ['Fighting'], deck: ['Bird', 'Horned Demon'], heroes: [{ name: 'Kit, the Shark Researcher' }] }, g => g.play(1, 'Fighting', { hero: 0, slot: 0 })) };
  },
  // Land Sharks: negiert gestorben — die belegten Zonen werden frei; zwei Mehrzonen-Creatures an einem Hero räumen nur die eigenen.
  mehrzonen: async () => {
    const g = await game({ hand: ['Land Sharks'], heroes: [{ abil: [SM, DM, MA] }] }, {}, { phase: 3 });
    await g.play(0, 'Land Sharks', { hero: 0, slot: 0 }); const belegt = sup(g, 0, 0); const s = g.inst(0, 0, 0);
    g.e.actionNegateCreature(s, 'Test', { expiresAtTurn: g.gs.turn + 3, expiresForPlayer: 0 });
    await g.run(g.e.actionDestroyCard({ name: 'Bottled Flame', owner: 1, heroIdx: -1 }, s, {})); await g.settle();
    return { belegt, danach: sup(g, 0, 0) };
  },
  // Geschenkte Aktionen: ein eingefrorener/betäubter Hero spielt nichts.
  gelaehmt: async () => {
    const r = {};
    for (const s of ['frozen', 'stunned', 'webbed', 'bound', 'keiner']) { const g = await game({ hand: ['Bird', 'Quick Attack'], heroes: [{ abil: [SM, FI], st: s === 'keiner' ? {} : { [s]: { appliedTurn: 4, appliedBy: 1, duration: 9 } } }] }, {}, { start: false });
      r[s] = g.e.getHeroEligibleActionCards(0, 0).length > 0; }
    return r;
  },
  // Skeleton Priest/Wizard/Demon's Gate: der zweite Guss trifft wieder; Rückstoß auf die Creature statt auf den gleich nummerierten Hero.
  piranhas: async () => {
    const P = '500 Piranhas in a Monster Suit';
    const g = await game({ hand: [P, P], heroes: [{ abil: [SM] }] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 3 });
    await g.play(0, P, { hero: 0, slot: 0, handIndex: 1 });
    return { hand: g.ps[0].hand.filter(c => c === P).length, inv: g.inv };
  },
  // Suspicious Monster: Opfer-Tausch in der Action Phase lässt die Hauptaktion frei, die Todes-Effekte des Opfers laufen.
  monster: async () => {
    const g = await game({ hand: ['Suspicious Monster', 'Bird'], heroes: [{ abil: [SM], sup: ['Exploding Skull'] }] }, {}, { phase: 3 });
    const vor = [0, 1, 2].map(i => g.hp(1, i)).reduce((a, b) => a + b); await g.play(0, 'Suspicious Monster', { hero: 0, slot: 0 });
    return { schaden: vor > [0, 1, 2].map(i => g.hp(1, i)).reduce((a, b) => a + b), phase: g.gs.currentPhase, bird: !!(await g.play(0, 'Bird', { hero: 0, slot: 1 })) };
  },
  // Paraseed: das Gift am Wirt endet mit dem Abgang.
  paraseed: async () => {
    const g = await game({ hand: ['Attack'], heroes: [{ abil: [FI], sup: ['Bird', 'Bird', 'Bird'] }] }, { heroes: [{ sup: ['Paraseed'] }] }, { phase: 3 });
    const vor = !!g.ps[1].heroes[0].statuses?.poisoned; g.on(/Attack/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 });
    return { vor, nach: !!g.ps[1].heroes[0].statuses?.poisoned };
  },
  // Crimson Web über Brain Spider: hängt am Angreifer und ist dort lösbar.
  web: async () => {
    const g = await game({ heroes: [{ abil: [DE], sup: ['Brain Spider'] }, { sur: 'Crimson Web' }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1 });
    g.on(/Fireball/, ['hero-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 });
    return { dort: sup(g, 1, 0), instanz: g.e.cardInstances.filter(c => c.name === 'Crimson Web').map(c => [c.zone, c.heroIdx]), loesen: !!(await g.equip(1, 0, 0)), inv: g.inv };
  },
  // Zugende: „nahm Schaden und überlebte" (Salt Dunes am eigenen Zugende) löst Echo noch in DIESEM Zug aus.
  echo: async () => {
    const g = await game({ area: 'The Salt Dunes', heroes: [{ name: 'Echo, Child of the Salt Dunes', abil: [SM], sup: ['Bird'] }] }, {}, { phase: 3 });
    const zug = []; g.on(/Echo/, () => { zug.push(g.gs.turn); return { cancelled: true }; }, { always: true }); await g.end();
    return zug;
  },
  // Skeleton Priest unter fremder Kontrolle: der eigene Wirt des Priests ist ein gewöhnliches Ziel.
  priest: async () => {
    const g = await game({ discard: ['Burning Finger'] }, { heroes: [{ sup: ['Skeleton Priest'] }] }, {});
    await g.run(Promise.resolve(g.e.actionStealCreature(0, g.inst(1, 0, 0), { sourceName: 'x' }))); await g.settle();
    g.on(/Burning/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0, { charmedOwner: 1 });
    return { wirt: g.hp(1, 0), priest: g.hp(1, 0, 0) };
  },
  // Gigantisaur Stegon: der Rückschlag trifft die angreifende Creature, nicht ihren Hero.
  stegon: async () => {
    const g = await game({ hand: ['Bird'], heroes: [{ sup: ['Gigantisaur Stegon'] }] }, { heroes: [{ sup: ['Black-Thorn Dragon'] }] }, { active: 1, phase: 2 });
    const vor = g.hp(1, 0, 0); g.on(/Black-Thorn/, 'equip-0-0-0', { kind: 'target' }); await g.creature(1, 0, 0);
    return { dragon: vor - (g.hp(1, 0, 0) ?? 0), held: g.hp(1, 0) };
  },
  // Inverted Centaur: ein vom Gegner des Centaurs übernommener Hero wird nach seinem KONTROLLEUR beurteilt.
  centaur: async () => {
    const g = await game({ hand: ['Golden Apple', 'Healing Potion'], heroes: [{}] }, { heroes: [{ sup: ['Inverted Centaur'] }, { hp: 300 }] }, { phase: 2 });
    g.on(/Golden/, 'hero-1-1'); await g.play(0, 'Golden Apple');
    await g.run(g.e.actionHealHero({ name: 'Bird', owner: 1, heroIdx: 0 }, g.ps[1].heroes[1], 100)); return g.hp(1, 1);
  },
  // Übernommener Baaliel: nur der erste Horned Demon je Zug ist eine zusätzliche Aktion.
  baaliel: async () => {
    const g = await game({ hand: ['Golden Apple', 'Horned Demon', 'Horned Demon'] }, { heroes: [{}, { name: 'Baaliel, the Demon General', abil: [SM] }] }, { phase: 2 });
    g.on(/Golden Apple/, 'hero-1-1'); await g.play(0, 'Golden Apple');
    return [!!(await g.play(0, 'Horned Demon', { hero: 1, slot: 0, charmedOwner: 1 })), !!(await g.play(0, 'Horned Demon', { hero: 1, slot: 1, charmedOwner: 1 }))];
  },
  // Bishop of Kings [B] verlässt das Feld: die Negierung der Gegnerhelden endet.
  bishop: async () => {
    const g = await game({ area: 'Board of Kings', heroes: [{ sup: ['Bishop of Kings [B]', 'Knight of Kings [B]'] }] }, {}); await g.run(g.e.runHooks('onPhaseStart', { phase: 2 }));
    const neg = () => g.ps[1].heroes.filter(h => h.statuses?.negated).length, vor = neg();
    await g.run(g.e.actionDestroyCard({ name: 'Bottled Flame', owner: 0, heroIdx: -1 }, g.inst(0, 0, 0), {})); await g.settle(); return [vor, neg()];
  },
  // Board of Kings: gedeckte Creatures bleiben von Flächen-Status und Mass Routing unberührt.
  board: async () => {
    const lauf = async (karte) => { const g = await game({ hand: [karte], heroes: [{ abil: [DM, DE, MA] }] }, { area: 'Board of Kings', heroes: [{ sup: ['Pawn of Kings [W]', 'Queen of Kings [W]'] }] }, { phase: 3 });
      await g.play(0, karte, { hero: 0 }); const q = g.inst(1, 0, 1); return q ? Object.keys(q.counters).filter(k => /^(frozen|burned|poisoned|stunned)$/.test(k)) : 'weg'; };
    return { iceage: await lauf('Iceage'), hitze: await lauf('Heat Wave'), routing: await lauf('Mass Routing') };
  },
  // Chaos-Diamond wirkt Doom Prophecy: der Spell bleibt in der Ablage, die Uhr liegt als Area.
  doom: async () => {
    const g = await game({ heroes: [{ name: 'Chaos-Diamond, the Cracked Keeper' }], deck: ['Doom Clock'], potions: ['Doom Prophecy'] }, {}, { phase: 3 });
    g.ps[0].potionDeck = ['Doom Prophecy']; g.ps[0].heroes[0]._startingHeroOf = 0; await g.settle(); await g.heroFx(0, 0); await g.settle();
    return { area: g.gs.areaZones[0], ablage: g.ps[0].discardPile.filter(c => c === 'Doom Prophecy').length };
  },
  // Cute Hydra stirbt durch Schaden: die Rettungsfrage kommt.
  hydra: async () => {
    const g = await game({ hand: ['Heal', 'Heal', 'Fireball'], heroes: [{ abil: [SM, DE], sup: ['Cute Hydra'] }] }, { hand: ['Quick Attack'], heroes: [{ atk: 200, abil: [['Fighting']] }] }, { phase: 3, active: 1 });
    g.on(/Quick/, 'equip-0-0-0'); await g.play(1, 'Quick Attack', { hero: 0 }); return { feld: sup(g, 0, 0).filter(Boolean), geloescht: g.ps[0].deletedPile };
  },
  // Cosmic Malfunction antwortet auch auf Mass Routing.
  malfunction: async () => {
    const g = await game({ hand: ['Cosmic Malfunction'], heroes: [{ abil: [SM, MA, DE], sup: ['Analyzer from the Cosmic Depths'] }] }, { hand: ['Mass Routing'], heroes: [{ abil: [DE] }] }, { phase: 3, active: 1 });
    await g.play(1, 'Mass Routing', { hero: 0 }); return fragt(g, /Malfunction/, 0);
  },
  // Gigantisaur Raptoren: die nachbeschworene Handkarte wird nicht ein zweites Mal angeboten.
  raptoren: async () => {
    const R = 'Gigantisaur Raptoren', g = await game({ hand: [R, R], heroes: [{ abil: [SM] }, { abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3 });
    await g.play(0, R, { hero: 0, slot: 0 }); return { feld: g.sup(0).flat().filter(c => c === R).length, hand: g.ps[0].hand.filter(c => c === R).length, inv: g.inv };
  },
  // Loyal Bone Dog: Abwerfen genügt, kein beschwörender Hero nötig.
  bone: async () => {
    const g = await game({ hand: ['Loyal Bone Dog'], heroes: [{ sup: ['Loyal Terrier'] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1 });
    g.on(/Fireball/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); return fragt(g, /Bone Dog/, 0);
  },
  // Cosmic Manipulation: die Antwort des echten Clients (Mehrfachwahl aus der Hand) mischt zurück und legt Change Counter.
  manipulation: async () => {
    const GA = 'Gatherer from the Cosmic Depths', AN = 'Analyzer from the Cosmic Depths', r = {};
    for (const [lvl, name] of [[2, GA], [4, 'Invader from the Cosmic Depths']]) {
      const g = await game({ hand: ['Cosmic Manipulation', 'Fireball', 'Heal'], heroes: [{ name: 'Argos, the Eye of the Cosmos' }, { abil: [SM], sup: [AN] }], deck: [name, 'Cute Bird', 'Cute Dog', 'Cute Cat', 'Icebolt'] }, {}, { def: 'no' });
      const argos = g.ps[0].heroes[0]; argos._changeCounters = lvl; g.e.sync();
      g.on(/Remove how many/, { optionId: String(lvl) }).on(/Cosmic Manipulation/, 'yes', { kind: 'confirm' }).on(/Shuffle .* from your hand/, ['Fireball', 'Heal'].slice(0, lvl / 2), { kind: 'handPick' });
      await g.heroFx(0, 0);
      r[lvl] = { hand: g.ps[0].hand.filter(c => c === 'Fireball' || c === 'Heal'), marken: argos._changeCounters + (g.inst(0, 1, 0)?.counters.changeCounter || 0) };
    }
    return r;
  },
  // Aquatic Spear besiegt die Creature mitten im ersten Treffer (Pocket Catapult): sie stirbt nur einmal.
  spear: async () => {
    const g = await game({ hand: ['Fire Bolts'], heroes: [{ abil: [DM], sur: 'Aquatic Spear' }] }, { heroes: [{ sup: ['Metal Harpyformer'] }] }, { phase: 3 });
    g.inst(1, 0, 0).counters.currentHp = 100; g.on(/./, 'equip-1-0-0', { kind: 'target', always: true });
    await g.run(g.e.processCreatureDamageBatch([{ inst: g.inst(1, 0, 0), amount: 40, type: 'artifact', source: { name: 'Pocket Catapult', owner: 0, heroIdx: 0 }, sourceOwner: 0, canBeNegated: true }])); await g.settle();
    return { ablage: g.ps[1].discardPile, inv: g.inv };
  },
};

(async () => {
  const E = {}, nur = process.argv[2];
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur && nur !== k) continue;
    const n0 = errs.length;
    try { E[k] = await f(); if (errs.length > n0) E[k] = { fehler: errs.slice(n0).join('\n').slice(0, 900) }; } catch (e) { E[k] = { fehler: e.stack.split('\n').slice(0, 4).join(' | ') }; }
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
