'use strict';
// Hilfsprozess zu `abschluss-x.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Eine negierte Attack nimmt der Folgekarte nichts: Taios Spell, Love Shot über den Bow und die mit dem Legendary Sword beschworene Creature wirken voll
  nachNegation: async () => {
    const r = [], TAIO = "Taio, Absorber of the Mountain's Heart", BOW = 'Heart-Shaped Bow, the Final Proof of Cuteness', SWORD = 'Legendary Sword of a Barbarian King', d = { hp: 900, maxHp: 900 };
    for (const [n, inner, h, tab] of [['Taio', 'Burning Finger', { name: TAIO, abil: [KF, DM] }], ['Bow', 'Love Shot', { abil: [KF, MA], sup: [BOW] }], ['Sword', 'The Spawn Mother', { abil: [KF, SM], sup: [SWORD] }]]) {
      const g = await game({ hand: ['Attack', inner, 'Quick Attack'], heroes: [{ ...d, ...h }] }, { hand: ['Invisibility Cloak'], heroes: [d, d, { ...d, abil: [KF] }] }, { phase: 3 });
      let c = 0, k = 0; g.on(/./, () => (c++ ? 'no' : 'yes'), { p: 1, kind: 'confirm', always: true });
      g.on(/^Taio/, (ep) => { const x = ep.cards.find(q => q.name === inner); return { cardName: x.name, source: x.source }; }, { kind: 'cardGallery' }); g.on(/^Love Shot \|/, 'hero-1-2', { kind: 'target' });
      g.on(/^Love Shot \|/, (ep) => { const i = g.ps[0].hand.indexOf('Quick Attack'); return { selectedCards: [{ handIndex: i, cardName: 'Quick Attack' }] }; }, { kind: 'handPick' });
      g.on(/./, (ep) => (k++ || !ep.eligibleCards.includes(inner) ? { cancelled: true } : { cardName: inner, handIndex: g.ps[0].hand.indexOf(inner), heroIdx: 0, zoneSlot: 1 }), { kind: 'heroAction', always: true });
      g.on(/^Attack/, 'hero-1-0', { kind: 'target' }); g.on(/./, 'hero-1-1', { p: 0, kind: 'target', always: true }); await g.play(0, 'Attack', { hero: 0 }); r.push([n, c > 0, 900 - g.hp(1, 0), 900 - g.hp(1, 1)]);
    }
    return r;
  },
  // Ein innerer Spell, der „as an additional Action" zählt, macht die äußere Karte nicht gratis: Coffee gibt genau eine Action, Friendship ist verbraucht und zieht
  innenGratis: async () => {
    const r = [], burn = { burned: { appliedTurn: 3, appliedBy: 1 } };
    for (const n of ['Goldify', 'Reality Crack', 'Icebolt']) {
      const g = await game({ hand: ['Coffee', 'Time Distortion', 'Quick Attack'], rawDeck: ['Quick Attack', n, ...Array(4).fill('Quick Attack')], heroes: [{ abil: [MA, KF], st: burn }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 4 });
      let k = 0; g.on(/Coffee/, 'hero-0-0', { kind: 'target' }); g.on(/Coffee/, { selectedStatuses: ['burned'] }, { kind: 'statusSelect' }); g.on(/Time/, (ep) => ({ cardName: n, source: ep.cards.find(c => c.name === n)?.source }), { kind: 'cardGallery' }); g.on(/Goldify/, 'equip-1-0-0', { kind: 'target' });
      g.on(/./, () => { const w = k++ ? 'Quick Attack' : 'Time Distortion'; return { cardName: w, handIndex: g.ps[0].hand.indexOf(w), heroIdx: 0 }; }, { kind: 'heroAction', always: true }); await g.play(0, 'Coffee'); r.push([n, k]);
    }
    for (const n of ['Goldify', 'Icebolt']) {
      const g = await game({ hand: ['Call for Help'], rawDeck: [BIRD, n, ...Array(8).fill(BIRD)], heroes: [{ abil: [SU, x3('Friendship')] }, { sup: [BIRD] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 4 });
      await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 1, 0), {})); g.on(/Call for/, (ep) => ({ cardName: n, source: ep.cards.find(c => c.name === n)?.source }), { kind: 'cardGallery' }); g.on(/Goldify/, 'equip-1-0-0', { kind: 'target' });
      await g.play(0, 'Call for Help', { hero: 0 }); r.push([n, (g.state[0].additionalActions || []).length, g.ps[0].hand.length]);
    }
    return r;
  },
  // Calm Diatribe gibt die zweite Action auch über Zi, Chaos Magic, Learning, Love Shot und Archibald
  traeger: async () => {
    const r = [], n = 'Calm Diatribe', B = [BIRD, BIRD, BIRD];
    for (const w of ['normal', 'Zi', 'Chaos Magic', 'Learning', 'Love Shot', 'Archibald']) {
      const zi = w === 'Zi', ar = w === 'Archibald', g = await game({ hand: zi ? B : w === 'normal' ? [n] : ar ? [n, ...B, BIRD] : w === 'Learning' ? ['Icebolt', n] : w === 'Chaos Magic' ? [w] : [w, n], rawDeck: [BIRD, ...(zi || w === 'Chaos Magic' ? [n] : []), ...(zi ? ['Heal', 'Icebolt'] : [BIRD]), BIRD],
        heroes: [{ name: zi ? 'Timeless King Zi' : ar ? 'Archibald, the Archmage' : undefined, abil: [MA, DE, w === 'Learning' ? x3('Learning') : ar ? x3('Wisdom') : KF] }, { abil: [KF] }] }, { heroes: [{ hp: 900, maxHp: 900 }, { abil: [MA] }] }, { phase: 3 });
      g.on(/Calm/, 'hero-0-1', { kind: 'target', always: true }); g.on(/Love Shot/, 'hero-1-1', { kind: 'target' }); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); g.on(/./, (ep) => ({ cardName: n, source: ep.cards.find(c => c.name === n)?.source }), { kind: 'cardGallery', always: true });
      g.on(/Timeless/, { selectedCards: [n, 'Heal', 'Icebolt'] }, { kind: 'cardGalleryMulti' }); g.on(/Love/, () => ({ selectedCards: [{ handIndex: g.ps[0].hand.indexOf(n), cardName: n }] }), { kind: 'handPick' });
      if (ar) { await g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'x', source: 'x', eligibleIndices: [0] })); await g.settle(); } else if (zi) await g.heroFx(0, 0); else await g.play(0, w === 'normal' ? n : w === 'Learning' ? 'Icebolt' : w, { hero: 0 });
      const gewirkt = !!g.ps[0].heroes[1].buffs?.calm; await g.end(); await g.end(); g.give(0, 'Attack'); g.give(0, 'Attack'); await g.phase(3); g.on(/^Attack/, 'hero-1-0', { kind: 'target', always: true }); r.push([w, gewirkt, await g.play(0, 'Attack', { hero: 1 }), await g.play(0, 'Attack', { hero: 1 })]);
    }
    return r;
  },
  // „Immediately end your turn afterwards" beendet den Zug auch, wenn Zi oder Archibald den Spell wirkt; im Zug des Gegners (Furious Anger) endet dessen Zug nicht
  zugende: async () => {
    const r = [];
    for (const [w, n] of [['Zi', 'Great Offensive'], ['Zi', 'Spontaneous Reappearance'], ['Archibald', 'Great Offensive'], ['Furious Anger', 'Lesson in the Arts']]) {
      const zi = w === 'Zi', fa = w === 'Furious Anger', g = await game({ hand: zi ? [] : fa ? [w, n] : [n, BIRD, BIRD, BIRD], rawDeck: [BIRD, ...(zi ? [n] : []), 'Heal', 'Icebolt', BIRD, 'Magic Arts', BIRD], discard: [BIRD, 'Cute Bird'],
        heroes: [{ name: zi ? 'Timeless King Zi' : fa ? undefined : 'Archibald, the Archmage', abil: [SU, DM, fa ? MA : x3('Wisdom')] }, { sup: ['Skeleton Archer'] }, { sup: [BIRD] }] }, { hand: ['Attack', 'Heal'], heroes: [{ abil: [KF] }] }, { phase: 3, active: fa ? 1 : 0 });
      g.on(/Timeless/, { selectedCards: [n, 'Heal', 'Icebolt'] }, { kind: 'cardGalleryMulti' }); g.on(/Timeless/, { cardName: n }, { kind: 'cardGallery' }); g.on(/./, (ep) => ({ cardName: n, handIndex: g.ps[0].hand.indexOf(n), heroIdx: ep.heroIdx ?? 0 }), { kind: 'heroAction' }); g.on(/./, 'yes', { p: 0, kind: 'confirm', always: true });
      if (zi) await g.heroFx(0, 0); else if (fa) { g.on(/^Attack/, 'equip-0-2-0', { p: 1, kind: 'target' }); await g.play(1, 'Attack', { hero: 0 }); } else { await g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'x', source: 'x', eligibleIndices: [0] })); await g.settle(); }
      r.push([w, n, g.ps[0].discardPile.includes(n), g.gs.activePlayer, !!g.gs._spellEndsTurn]);
    }
    return r;
  },
  // „regardless of its level" kostet einen Hero mit Wisdom keine Abwürfe: Time Distortion, Call for Help, Difficulty Lever, Heart-Shaped Bow, Love Shot mit Charme, Shared Blood Tanks
  stufeEgal: async () => {
    const r = [], W = x3('Wisdom'), BOW = 'Heart-Shaped Bow, the Final Proof of Cuteness';
    for (const [o, n, abil, x = {}] of [['Time Distortion', 'Icebolt', MA], ['Call for Help', 'Icebolt', ['Support Magic']], ['Difficulty Lever', 'Icebolt', []], ['Attack', 'Love Shot', KF, { sup: [BOW] }], ['Love Shot', null, ['Charme']], ['Shared Blood Tanks', null, [], { st: { bleeding: { appliedTurn: 4, appliedBy: 1 } } }], ['Icebolt', null, []]]) {
      const g = await game({ hand: [o, ...(/Lever|Attack/.test(o) ? [n] : []), BIRD, BIRD, BIRD], rawDeck: [BIRD, n || BIRD, ...Array(6).fill(BIRD)], heroes: [{ abil: [W, abil], ...x }, { sup: [BIRD] }] }, { rawDeck: Array(9).fill(BIRD) }, { phase: o === 'Difficulty Lever' ? 2 : 3 });
      if (o === 'Call for Help') await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 1, 0), {}));
      g.on(/Difficulty/, 'hero-0-0', { kind: 'target' }); g.on(/./, (ep) => ({ cardName: n, source: ep.cards.find(c => c.name === n)?.source }), { kind: 'cardGallery' }); g.on(/^Love Shot \|/, { cancelled: true }, { kind: 'handPick' }); g.on(/./, () => ({ cardName: n, handIndex: g.ps[0].hand.indexOf(n), heroIdx: 0 }), { kind: 'heroAction' });
      g.on(/./, 'hero-1-0', { kind: 'target', always: true }); await g.play(0, o, { hero: 0 }); r.push([o, n && g.ps[0].discardPile.includes(n), zahl(g, /Wisdom Cost/)]);
    }
    return r;
  },
  // Coffee: Ifrit lässt sich als Zusatzaktion aus der Hand beschwören, und Suspicious Monster/Deepsea-Creatures dürfen bei vollen Zonen auf den Platz einer anderen Creature; ein fremder Platz bleibt gesperrt
  zusatzPlatz: async () => {
    const r = [], burn = { burned: { appliedTurn: 3, appliedBy: 1 } };
    for (const [n, sup, slot] of [['Ifrit', [], 0], ['Suspicious Monster', [BIRD, BIRD, BIRD], 1], ['Deepsea Skeleton', [BIRD, 'Deepsea Bats', BIRD], 1], ['Deepsea Skeleton', [BIRD, 'Deepsea Bats', BIRD], 0], [BIRD, [BIRD, BIRD, BIRD], 0]]) {
      const g = await game({ hand: ['Coffee', n], heroes: [{ abil: [SM], sup, st: burn }] }, {}, { phase: 4 }); let k = 0, angebot = false;
      g.on(/Coffee/, 'hero-0-0', { kind: 'target' }); g.on(/Coffee/, { selectedStatuses: ['burned'] }, { kind: 'statusSelect' });
      g.on(/./, (ep) => { angebot = ep.eligibleCards.includes(n); return k++ ? { cancelled: true } : { cardName: n, handIndex: g.ps[0].hand.indexOf(n), heroIdx: 0, zoneSlot: slot }; }, { kind: 'heroAction', always: true });
      await g.play(0, 'Coffee'); r.push([n, k > 0, g.sup(0)[0], g.ps[0].hand.includes(n)]);
    }
    return r;
  },
  // Der Folgezauber der Victory Phoenix Cannon darf nach Bartas' zweitem Treffer wieder jedes Ziel wählen
  bartas: async () => {
    const V = 'Victory Phoenix Cannon', d = { hp: 900, maxHp: 900 }, g = await game({ hand: [V, 'Burning Finger'], heroes: [{ name: 'Bomb Berserker Bartas', ...d, abil: [DM, ['Destruction Magic']] }] }, { heroes: [d, d, {}] }, { phase: 3 });
    let c = 0, k = 0, z = []; g.on(/Cannon/, () => ['hero-1-0', 'hero-1-1'][k++], { kind: 'target', always: true }); g.on(/Cannon/, () => (c++ ? 'yes' : 'no'), { kind: 'confirm', always: true }); g.on(/Bartas/, 'yes', { kind: 'confirm' }); g.on(/Cannon/, { cardName: 'Burning Finger' }, { kind: 'cardGallery' });
    g.on(/Burning/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return 'hero-1-0'; }, { kind: 'target' }); await g.play(0, V, { hero: 0 }); return [z.includes('hero-1-0'), z.includes('hero-1-2'), g.hp(1, 0), g.hp(1, 1), g.hp(0, 0)];
  },
  // Wisdom: Victory Phoenix Cannon und Compulsory Body Swap zahlen zuerst ihre eigenen Abwürfe; reicht die Hand gerade dafür, ist die Folgekarte weg
  wisdomZuerst: async () => {
    const r = [], W = x3('Wisdom'), F = 'Burning Finger';
    for (const [o, voegel] of [['Victory Phoenix Cannon', 2], ['Victory Phoenix Cannon', 3], ['Compulsory Body Swap', 2]]) {
      const g = await game({ hand: [o, F, ...Array(voegel).fill('Cute Bird')], start: false, rawDeck: Array(9).fill('Heal'), heroes: [{ hp: 900, maxHp: 900, abil: [W] }] }, { heroes: [{ abil: [DM], sup: [BIRD] }] }, { phase: 3 });
      const p = g.ps[0]; while (p.hand.includes('Heal')) g.e.takeFromPileSync(p, 'hand', p.hand.indexOf('Heal'));
      g.on(/./, 'yes', { p: 0, kind: 'confirm', always: true }); g.on(/Body Swap/, ['hero-0-0', 'hero-1-0'], { kind: 'target' }); g.on(/Cannon/, { cardName: F }, { kind: 'cardGallery' });
      g.on(/Wisdom/, (ep) => { const i = p.hand.indexOf('Cute Bird'); return i >= 0 ? { cardName: 'Cute Bird', handIndex: i } : undefined; }, { always: true });
      g.on(/./, (ep) => (ep.eligibleCards.includes(F) ? { cardName: F, handIndex: p.hand.indexOf(F), heroIdx: ep.heroIdx } : { cancelled: true }), { kind: 'heroAction' }); g.on(/./, 'hero-1-0', { kind: 'target', always: true });
      await g.play(0, o, { hero: 0 }); r.push([o, voegel + 1, zahl(g, /Wisdom Cost/), zahl(g, new RegExp('^' + F))]);
    }
    return r;
  },
  // Von Time Distortion und Chaos-Diamond gewirkte Spells sind ausgeführte Actions: Bleeding tickt je Action
  zusatzAktion: async () => {
    const r = [], bl = { bleeding: { appliedTurn: 4, appliedBy: 1 } };
    for (const o of ['Time Distortion', 'Chaos-Diamond, the Cracked Keeper']) { const cd = o[0] === 'C', g = await game({ hand: cd ? [] : [o], rawDeck: [BIRD, 'Icebolt', BIRD, BIRD, BIRD], heroes: [{ name: cd ? o : undefined, abil: [MA], st: bl }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3, mut: (q) => { if (cd) { q.ps[0].potionDeck = ['Icebolt', 'Heal']; q.ps[0].heroes[0]._startingHeroOf = 0; } } });
      g.on(/./, (ep) => ({ cardName: 'Icebolt', source: ep.cards.find(c => c.name === 'Icebolt')?.source }), { kind: 'cardGallery' }); g.on(/./, 'hero-1-0', { kind: 'target', always: true });
      const ok = cd ? await g.heroFx(0, 0) : await g.play(0, o, { hero: 0 }); r.push([o, ok, g.ps[0].discardPile.includes('Icebolt'), g.log(/bleed/i).length]); }
    return r;
  },
  // Skeleton Priest: ein nach der Zielwahl negierter Spell lässt nichts zurück — ein danach ausgelöstes Jumpscare stunnt sein Ziel
  jumpscare: async () => {
    const r = [];
    for (const neg of [true, false]) { const g = await game({ discard: ['Burning Finger'], heroes: [{ sup: ['Skeleton Priest', 'Skeleton Archer'] }] }, { hand: neg ? ['Invisibility Cloak'] : [], heroes: [{ sur: 'Jumpscare', abil: [DE] }, {}] }, { phase: 4 });
      g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); g.on(/Skeleton Priest/, { cardName: 'Burning Finger', source: 'discard' }, { kind: 'cardGallery' }); g.on(/Burning/, 'hero-1-1', { kind: 'target' }); g.on(/Archer/, 'hero-1-0', { kind: 'target' });
      await g.creature(0, 0, 0); const h = g.hp(1, 1); await g.creature(0, 0, 1); r.push([neg, h, !!g.gs._spellNegatedByEffect, !!g.ps[0].heroes[0].statuses.stunned]); }
    return r;
  },
  // „1 per game" ist auch bei Attacks verbraucht, die ein anderer Effekt wirkt: kein zweites Divine Gift nach Divine Gift of Coolness, kein zweites Off with His Head!
  einmalAttack: async () => {
    const r = [], COOL = 'Divine Gift of Coolness', OFF = 'Off with His Head!', d = { hp: 900, maxHp: 900 };
    for (const [w, n] of [['Friedhelm, the Misled Avenger', COOL], ['You are the Chosen One!!!', COOL], ['Love Shot', COOL], ['Friedhelm, the Misled Avenger', OFF]]) {
      const fr = w[0] === 'F', off = n === OFF, g = await game({ hand: [...(fr ? [] : [w, n]), 'Divine Gift of Balance', ...(off ? [OFF] : [])], rawDeck: [BIRD, ...(fr ? [n] : []), ...Array(8).fill(BIRD)], heroes: [{ ...d, name: fr ? w : undefined, abil: [KF, MA, SU] }, off ? { hp: 0 } : { ...d, abil: [KF, MA, SU] }, off ? { hp: 0 } : {}] }, { heroes: [{ ...d, abil: [KF] }, d, d] }, { phase: 3 });
      g.on(/./, (ep) => ({ cardName: n, source: ep.cards.find(c => c.name === n)?.source }), { kind: 'cardGallery' }); g.on(/./, () => ({ cardName: n, handIndex: g.ps[0].hand.indexOf(n), heroIdx: 0 }), { kind: 'heroAction' }); g.on(/Love/, () => ({ selectedCards: [{ handIndex: g.ps[0].hand.indexOf(n), cardName: n }] }), { kind: 'handPick' });
      g.on(/Love Shot|Off with/, 'hero-1-0', { kind: 'target', always: true }); g.on(/Gift/, 'hero-0-0', { kind: 'target' }); fr ? await g.heroFx(0, 0) : await g.play(0, w, { hero: 0 });
      const liegt = off ? g.hp(1, 0) <= 0 : g.ps.some(p => p.supportZones.flat(2).includes(n)); while (g.gs.activePlayer === 0) await g.end(); await g.end(); await g.phase(3);
      r.push([w, n, liegt, [...(g.ps[0]._oncePerGameUsed || [])], await g.play(0, off ? OFF : 'Divine Gift of Balance', { hero: off ? 0 : 1 })]);
    }
    return r;
  },
  // Stellt ein anderer Effekt die Action (Guardian Beast Hu, Main Phase 2), gelten die Bedingungen der eigenen „additional Action"-Klausel nicht: Goldify, Divine Gift of Death, The Bonegrinder, Temple of Sacrifice, The Salt Dunes, Gather Intel, Spreading Rumor
  fremdeAction: async () => {
    const r = [], HU = 'Guardian Beast Hu';
    const lauf = async (n, was, x = {}) => { const g = await game({ hand: [n], discard: [...(x.dis || []), ...Array(6).fill('Heal')], heroes: [{ abil: [DE, MA, x.a || SU] }, { sup: [HU, BIRD] }, x.h || {}] }, { hand: ['Heal', 'Attack'], heroes: [{ sup: [BIRD, 'Blue-Ice Dragon'] }] }, { phase: 4 }); let z = [];
      g.on(/Hu/, (ep) => ({ selectedCards: ep.cards.filter(c => c.name === 'Heal').slice(0, 5) }), { kind: 'cardGalleryMulti' }); g.on(/./, () => ({ cardName: n, handIndex: g.ps[0].hand.indexOf(n), heroIdx: 0 }), { kind: 'heroAction' });
      g.on(/Goldify/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible).map(t => t.cardName); return 'equip-1-0-1'; }, { kind: 'target' }); g.on(/Gift/, 'hero-0-2', { kind: 'target' }); g.on(/Rumor/, { cardName: 'Heal' }, { always: true }); g.on(/./, 'yes', { p: 0, kind: 'confirm', always: true });
      await g.creature(0, 1, 0); r.push([n, ...was(g, z)]); };
    await lauf('Goldify', (g, z) => [z, g.sup(1)[0]]); await lauf('Divine Gift of Death', (g) => [g.hp(0, 2)], { h: { hp: 0, maxHp: 400 } }); await lauf('The Bonegrinder', (g) => [g.gs.areaZones[0], g.ps[0].discardPile.includes('Skeleton Archer')], { dis: ['Skeleton Archer'] });
    await lauf('Temple of Sacrifice', (g) => [g.gs.areaZones[0], g.sup(0)[1]], { a: SM }); await lauf('The Salt Dunes', (g) => [g.gs.areaZones[0], g.hp(0, 0)]); await lauf('Gather Intel', (g) => [g.ps[0].discardPile.includes('Gather Intel'), !!g.ps[0].actionLocked]);
    await lauf('Spreading Rumor', (g) => [g.ps[1].discardPile, !!g.ps[0].oppHandLocked]);
    const g = await game({ hand: ['Goldify'], heroes: [{ abil: [DE] }] }, { heroes: [{ sup: [BIRD, 'Blue-Ice Dragon'] }] }, { phase: 4 }); let z = []; g.on(/Goldify/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible).map(t => t.cardName); return 'equip-1-0-0'; }, { kind: 'target' }); await g.play(0, 'Goldify', { hero: 0 }); r.push(['selbst bezahlt', z]);
    { const K = 'Board of Kings', PAWN = 'Pawn of Kings [W]', g = await game({ hand: ['You are the Chosen One!!!', K], heroes: [{ abil: [MA, SU, SM] }, { sup: [PAWN, PAWN] }] }, {}, { phase: 4 }); g.on(/Chosen/, { cardName: K, source: 'hand' }, { kind: 'cardGallery' }); g.on(/./, () => ({ cardName: K, handIndex: g.ps[0].hand.indexOf(K), heroIdx: 0 }), { kind: 'heroAction' });
      await g.play(0, 'You are the Chosen One!!!', { hero: 0 }); r.push([K, g.gs.areaZones[0], g.sup(0)[1]]); }
    return r;
  },
  // Gratis gespielte Artifacts verbrauchen ihr „1 per game" (Experimentation, Sky Archeologist), auch wenn sie negiert werden (Dajan)
  einmalArtifact: async () => {
    const r = [];
    for (const [w, n, neg] of [['Experimentation', 'Smug Coin'], ['Experimentation', 'Perfect Disguise'], ['Sky Archeologist', 'Future Tech Doomsday Bomb'], ['Legendary Explorer Dajan', 'Smug Coin', 'Tool Freezer'], ['Experimentation', 'Smug Coin', 'Tool Freezer']]) {
      const D = w[0] === 'L', g = await game({ hand: [...(w[0] === 'E' ? [w] : []), n], rawDeck: [BIRD, n, ...Array(9).fill(BIRD)], gold: 60, heroes: [{ name: D ? w : undefined, abil: [MA] }, { sup: [w[0] === 'S' ? w : ''] }] }, { hand: neg ? [neg] : [], gold: 60, heroes: [{ abil: [MA, DE, KF] }] }, { phase: w[0] === 'S' ? 4 : 3 });
      g.on(/./, 'yes', { kind: 'confirm', always: true }); g.on(/./, { cardName: n, source: 'deck' }, { kind: 'cardGallery' }); g.on(/./, (ep) => ({ heroIdx: ep.zones[0].heroIdx, slotIdx: ep.zones[0].slotIdx }), { kind: 'zonePick' }); g.on(/./, 'hero-0-0', { kind: 'target', always: true });
      if (D) await g.heroFx(0, 0); else if (w[0] === 'S') await g.creature(0, 1, 0); else await g.play(0, w, { hero: 0 }); const an = g.sup(0).flat().includes(n); while (g.gs.activePlayer === 0) await g.end(); await g.end(); r.push([w, n, neg || null, an, await g.play(0, n, { hero: 1, slot: 1 })]);
    }
    return r;
  },
  // Auch eine Creature zahlt ihren „as an additional Action"-Preis nicht, wenn Coffee die Action stellt: Sky Archeologist, Super Fan, Knight of Kings [W], Greatmaw Remora; aus eigener Kraft in der Main Phase schon
  kreaturPreis: async () => {
    const r = [], burn = { burned: { appliedTurn: 3, appliedBy: 1 } };
    for (const n of ['Sky Archeologist', 'Super Fan', 'Knight of Kings [W]', 'Greatmaw Remora']) for (const w of ['Coffee', 'selbst']) {
      const g = await game({ hand: ['Coffee', n, 'Sticky Wand', 'Fighting', 'Trapping', 'Juice'], heroes: [{ abil: [SM], st: burn }, { sup: ['Infected Greatmaw'] }] }, {}, { phase: 4 }); let k = 0; const h = g.ps[0].hand.length;
      g.on(/Coffee/, 'hero-0-0', { kind: 'target' }); g.on(/Coffee/, { selectedStatuses: ['burned'] }, { kind: 'statusSelect' }); g.on(/./, () => (k++ ? { cancelled: true } : { cardName: n, handIndex: g.ps[0].hand.indexOf(n), heroIdx: 0, zoneSlot: 0 }), { kind: 'heroAction', always: true });
      w === 'Coffee' ? await g.play(0, 'Coffee') : await g.play(0, n, { hero: 0, slot: 0 });
      r.push([n, w, g.sup(0)[0][0] === n, h - g.ps[0].hand.length - (w === 'Coffee' ? 2 : 1), !!g.ps[0]._handPlayLock, zahl(g, new RegExp(n.slice(0, 8))), !!g.e.getSummonBlockedFor(0, BIRD)]);
    }
    return r;
  },
  // Wird ein Spell mit „1 per turn" negiert, den Zi, Chaos Magic, Archibald oder Skeleton Priest wirkt, ist sein Limit verbraucht wie beim normalen Spielen
  negiertLimit: async () => {
    const r = [], n = 'Big Oopsie';
    for (const w of ['normal', 'Timeless King Zi', 'Chaos Magic', 'Archibald, the Archmage', 'Skeleton Priest']) {
      const zi = w[0] === 'T', cm = w[0] === 'C', ar = w[0] === 'A', sp = w[0] === 'S', g = await game({ hand: cm ? [w, BIRD] : zi || sp ? [] : [n, BIRD, BIRD, BIRD], discard: sp ? [n] : [], rawDeck: cm ? [BIRD, n, BIRD, BIRD] : [BIRD, n, 'Heal', 'Icebolt', BIRD], heroes: [{ name: zi || ar ? w : undefined, abil: [DM, ar ? x3('Wisdom') : MA], sup: [sp ? w : ''] }] }, { hand: ['Silence'], heroes: [{ abil: [DE, MA, SU] }] }, { phase: sp ? 4 : 3 });
      g.on(/Timeless/, { selectedCards: [n, 'Heal', 'Icebolt'] }, { kind: 'cardGalleryMulti' }); g.on(/./, (ep) => ({ cardName: n, source: ep.cards.find(c => c.name === n)?.source }), { kind: 'cardGallery' }); g.on(/./, (ep) => (new RegExp(n).test(ep.title + ep.message) || g.ps[ep.ownerIdx] === g.ps[0] ? 'yes' : 'no'), { kind: 'confirm', always: true });
      if (sp) await g.creature(0, 0, 0); else if (zi) await g.heroFx(0, 0); else if (ar) { await g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'x', source: 'x', eligibleIndices: [0] })); await g.settle(); } else await g.play(0, cm ? w : n, { hero: 0 });
      r.push([w, g.ps[1].hand.includes('Silence'), g.hp(1, 0), Object.keys(g.gs.hoptUsed || {}).some(k => /oopsie/i.test(k))]);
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
