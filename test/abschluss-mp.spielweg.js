'use strict';
// Hilfsprozess zu `abschluss-mp.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Defending the Gate, Banner Bearer und Royal Guard werden vor dem Flächenschlag gefragt: auch wenn er ihren eigenen Hero im selben Schlag besiegt, einfriert oder betäubt
  schutzVorher: async () => {
    const r = [];
    for (const [n, hp] of [['Iceage', 400], ["Medusa's Curse", 400], ['Poisoned Well', 400], ['Flame Avalanche', 100]]) {
      const g = await game({ hand: [n], heroes: [{ abil: [DM, DE] }] }, { heroes: [{ hp, maxHp: 400, abil: [MA], sur: 'Defending the Gate' }, { sup: [BIRD] }] }, { phase: 3 });
      await g.play(0, n, { hero: 0 }); const c = g.inst(1, 1, 0)?.counters; r.push([zahl(g, /Defending/), g.sup(1)[1][0], !!(c?.frozen || c?.stunned || c?.poisoned)]);
    }
    for (const [sur, kr] of [['Mut-Ant Royal Guard', 'Neurotoxic Mut-Ant'], ['Mischief Militia - Banner Bearer', 'Cute Dog']]) {
      const g = await game({ hand: ['Flame Avalanche'], heroes: [{ abil: [DM] }] }, { heroes: [{ hp: 100, maxHp: 400, abil: [SM], sur }, { sup: [kr] }] }, { phase: 3 });
      let k = 0; g.on(/Royal Guard|Banner Bearer/, (ep) => (new RegExp(kr).test(ep.message) ? (k++, 'yes') : 'no'), { kind: 'confirm', always: true });
      await g.play(0, 'Flame Avalanche', { hero: 0 }); r.push([k, g.hp(1, 0), g.hp(1, 1, 0)]);
    }
    return r;
  },
  // Friert Iceage den Hero mit Cactus Creature selbst ein, darf sie den Status der übrigen Ziele desselben Schlags trotzdem noch umlenken
  kaktusVorher: async () => {
    const g = await game({ hand: ['Iceage'], heroes: [{ abil: [DM, DE] }] }, { heroes: [{ abil: [SM], sur: 'Cactus Creature' }, null, null] }, { phase: 3 });
    g.put(1, 0, 2, BIRD); g.put(1, 0, 1, 'Cute Dog'); let k = 0; g.on(/Cactus Creature \|/, (ep) => (/^Gon/.test(ep.message) ? 'no' : (k++, 'no')), { kind: 'confirm', always: true });
    await g.play(0, 'Iceage', { hero: 0 }); return [k, !!g.ps[1].heroes[0].statuses.frozen];
  },
  // Tharxian Horse teilt Spell-Schaden aus: es verbraucht kein Elixir of Strength und löst keine Attack-Effekte (Null) aus
  tharxian: async () => {
    const r = [];
    for (const held of ['Gon, the Frostbringer', 'Null, the Mage Slayer']) { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { hand: ['Elixir of Strength'], heroes: [{ name: held, abil: [MA, DE], sur: 'Tharxian Horse' }] }, { phase: 2, active: 1 });
      g.on(/Elixir/, 'hero-1-0'); await g.play(1, 'Elixir of Strength'); await g.end(); await g.phase(3); g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 });
      r.push([g.hp(0, 0), !!g.ps[1].heroes[0].buffs?.empowered_strike, !!g.ps[0].heroes[0].statuses.negated]); }
    return r;
  },
  // Gigantisaur Stomp ist kein Destruction Spell: unter Ida bleibt sein Schaden senkbar
  stampfer: async () => {
    const g = await game({ hand: ['Gigantisaur Stomp'], heroes: [{ name: 'Ida, the Adept of Destruction', abil: [SM], sup: ['Gigantisaur Brachion'] }] }, { heroes: [{ abil: [SM], sup: ['Lunatic Golem'] }] }, { phase: 3 });
    const typen = [], o = g.e.actionDealDamage.bind(g.e); g.e.actionDealDamage = (q, z, n, t, ...x) => { typen.push(t); return o(q, z, n, t, ...x); };
    g.on(/Stomp/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Gigantisaur Stomp', { hero: 0 }); return [typen, g.hp(1, 0)];
  },
  // Spike Trap trifft die Creature, die den Spell wirkt (Demon's Gate, Skeleton Priest), nicht den Hero über ihr
  spikeTrap: async () => {
    const r = [];
    for (const k of ["Demon's Gate", 'Skeleton Priest']) { const g = await game({ hand: ['Burning Finger'], discard: ['Burning Finger'], heroes: [{ sup: [k] }] }, { heroes: [{ abil: [MA, DE], sur: 'Spike Trap' }] }, { phase: 2 });
      g.on(/Finger|Priest/, (pt) => (pt.validTargets.some(t => t.id === 'hero-1-0') ? 'hero-1-0' : [pt.validTargets[0].id]), { kind: 'target', always: true }); g.on(/to negate Spike/, 'no', { kind: 'confirm' }); await g.creature(0, 0, 0); r.push([g.hp(0, 0), g.hp(0, 0, 0), g.hp(1, 0)]); }
    return r;
  },
  // Reflection und Cactus Creature antworten auch auf den Status einer Surprise
  statusAusSurprise: async () => {
    const r = [];
    for (const s of ['Toxic Trap', 'Frost Rune', 'Firewall']) { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF, MA], sur: 'Reflection' }] }, { heroes: [{ abil: [MA, DE, DM], sur: s }] }, { phase: 3 });
      g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([Object.keys(g.ps[0].heroes[0].statuses), Object.keys(g.ps[1].heroes[0].statuses)]); }
    const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }, { abil: [SM], sur: 'Cactus Creature' }] }, { heroes: [{ abil: [DE], sur: 'Toxic Trap' }] }, { phase: 3 });
    g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([Object.keys(g.ps[0].heroes[0].statuses), g.sup(0)[1][0]]);
    return r;
  },
  // Bottled Flame: Divine Gift of Rain und Barrier of Faith dürfen vor dem Brennen antworten
  flaschenfeuer: async () => {
    const r = [];
    for (const k of [null, 'Divine Gift of Rain', 'Barrier of Faith']) { const g = await game({ hand: ['Bottled Flame'] }, { hand: k ? [k] : [], heroes: [{ abil: [MA, SU, KF] }, { sup: [BIRD] }] }, { phase: 2 });
      g.on(/Bottled/, { cancelled: true }, { p: 1, kind: 'forceDiscardCancellable', always: true }); await g.play(0, 'Bottled Flame'); r.push([g.ps[1].heroes.map(h => !!h.statuses.burned), !!g.inst(1, 1, 0).counters.burned]); }
    return r;
  },
  // Unter „cannot draw or add cards" heilt Elixir of Recovery weiter; unter Knight of Kings [B] holt Planet in a Bottle eine Area aus der Hand
  sperreNurTeil: async () => {
    const z = { appliedTurn: 4, appliedBy: 1 }, g = await game({ hand: ['Ice Sculpture Garden', 'Elixir of Recovery'], heroes: [{ abil: [MA] }, { st: { burned: z } }] }, { heroes: [{ st: { frozen: { ...z, appliedBy: 0, duration: 2 } } }] }, { phase: 3 });
    await g.play(0, 'Ice Sculpture Garden', { hero: 0 }); await g.phase(4); const gesperrt = !!g.ps[0].handLocked, a = await g.play(0, 'Elixir of Recovery');
    const r = [[gesperrt, a !== false, !!g.ps[0].heroes[1].statuses.burned, g.ps[0].hand.length]];
    for (const hand of [['Planet in a Bottle', 'Acid Rain'], ['Planet in a Bottle']]) { const h = await game({ hand, deck: ['Acid Rain'] }, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }, { phase: 2 });
      const zu = h.e.isPileLockedFor(0), b = await h.play(0, 'Planet in a Bottle'); r.push([zu, b !== false, h.gs.areaZones[0]]); }
    return r;
  },
  // Frost Rune friert bis zum Ende des nächsten Gegnerzugs ein, egal in wessen Zug sie auslöst
  frostRune: async () => {
    const r = [];
    { const g = await game({ hand: [BIRD, BIRD, 'Monster in a Bottle'], heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM, DE], sur: 'Frost Rune' }] }, { hand: ['Demonic Invasion'], heroes: [{ name: 'Lord Mithuru, the Rotten Mastermind', abil: [DM] }, { name: 'Zamorin, the Spice Rajah' }] }, { phase: 2 });
      await g.play(0, 'Monster in a Bottle'); await g.phase(3); g.on(/Demonic/, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(0, BIRD, { hero: 0, slot: 1 });
      const f = [!!g.ps[1].heroes[0].statuses.frozen]; for (let i = 0; i < 3; i++) { await g.end(); f.push(!!g.ps[1].heroes[0].statuses.frozen); } r.push(f); }
    { const g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Lord Mithuru, the Rotten Mastermind', abil: [KF] }] }, { heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [DE], sur: 'Frost Rune' }] }, { phase: 3 });
      g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); const f = [!!g.ps[0].heroes[0].statuses.frozen]; for (let i = 0; i < 3; i++) { await g.end(); f.push(!!g.ps[0].heroes[0].statuses.frozen); } r.push(f); }
    return r;
  },
  // Besiegen Man-Eater Birds oder Assault for Teocuilatl eine Creature, darf Divine Gift of Rain sie schützen
  regenVorBesiegen: async () => {
    const r = [];
    for (const s of ['Man-Eater Birds', 'Assault for Teocuilatl']) { const g = await game({ hand: ['Divine Gift of Rain', BIRD, BIRD], heroes: [{ abil: [SM, MA], sup: ['Burning Skeleton'] }] }, { heroes: [{ abil: [SM, KF], sup: s[0] === 'A' ? [BIRD, BIRD] : [], sur: s }] }, { phase: 2 });
      g.on(/Skeleton/, 'hero-1-0', { kind: 'target', p: 0 }); g.on(/Assault/, 'fall', { p: 0, kind: 'optionPicker' }); await g.creature(0, 0, 0); r.push([zahl(g, /Rain/), g.sup(0)[0][0], g.ps[0].hand.length]); }
    return r;
  },
  // Pure Advantage Camel löst auch aus, wenn der Gegner in MEINER Resource Phase zieht, nicht in seiner eigenen
  kamel: async () => {
    const r = [];
    for (const [mich, sur] of [[true, 'Cybug CENTIPEDE'], [false, null]]) { const L = { deck: [BIRD, BIRD, BIRD], heroes: [{ sup: mich ? ['Golden Ladybug'] : [], abil: [SM], sur: 'Pure Advantage Camel' }] }, G = { hand: ['Wheels'], deck: [BIRD, BIRD, BIRD], heroes: [{ sup: mich ? [] : ['Golden Ladybug'], abil: [SM], sur }] };
      const g = await game(mich ? L : G, mich ? G : L, { phase: 2 }), i = mich ? 0 : 1; g.on(/Ladybug/, 'draw', { always: true, kind: 'optionPicker' }); await g.end(); await g.end(); r.push([zahl(g, /Camel/) > 0, g.sup(i)[0].includes('Pure Advantage Camel')]); }
    return r;
  },
  // Arcane Eyes: das Umdrehen der Surprise-Creatures ist nicht aktivierbar, Sabrina opfert nichts dafür, Reactions aus der Hand bleiben erlaubt
  arkaneAugen: async () => {
    const r = [];
    for (const a of [[], ['Arcane Eyes']]) {
      const g = await game({ heroes: [{ abil: [SM], sup: ['Pure Advantage Camel'] }] }, { heroes: [{ sup: a }] }, { phase: 2 }); const x = !!g.state[0].activatableCreatures?.find(c => c.cardName === 'Pure Advantage Camel')?.canActivate;
      const h = await game({ deck: ['Toxic Trap'], heroes: [{ name: 'Sabrina, the Psychic Witch', abil: [DM, SM], sup: ['Neurotoxic Mut-Ant'] }] }, { heroes: [{ sup: a }] }, { phase: 2 }); const y = await h.heroFx(0, 0);
      const f = await game({ hand: ['Fireball'], heroes: [{ abil: [DM], sup: a }] }, { hand: ['Anti Magic Shield'], heroes: [{ abil: [MA, SU] }] }, { phase: 3 }); f.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await f.play(0, 'Fireball', { hero: 0 });
      r.push([x, y, h.sup(0)[0][0], f.hp(1, 0)]);
    }
    return r;
  },
  // Elixir of Cold friert auch Ziele ein, die ein Spell ohne Schaden trifft; wen der Spell nicht berührt oder nur heilt, bleibt frei
  kaltesElixier: async () => {
    const r = [], fr = (g, p) => g.ps[p].heroes.map(h => !!h.statuses.frozen);
    for (const [k, ziel, regen] of [["The Warlord's Bite", 'hero-1-0'], ["The Warlord's Bite", 'equip-1-1-0'], ['Poisoned Well'], ['Poisoned Well', null, 1], ['Heal', 'hero-0-1']]) {
      const g = await game({ hand: ['Elixir of Cold', k], heroes: [{ abil: [DE, SU] }, { hp: 100, maxHp: 400 }] }, { hand: regen ? ['Divine Gift of Rain'] : [], heroes: [{ abil: [MA, SU] }, { sup: [BIRD] }] }, { phase: 2 });
      g.on(/Elixir/, 'hero-0-0'); await g.play(0, 'Elixir of Cold'); await g.phase(3); if (ziel) g.on(/Bite|Heal/, ziel, { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([fr(g, 0), fr(g, 1), !!g.inst(1, 1, 0).counters.frozen]);
    }
    return r;
  },
  // Afflicted Pests und Cactus Creature unter Bakhm wählen sich beim Auflösen nicht selbst
  nichtSichSelbst: async () => {
    const r = [], o = { mut: (g) => { g.e.cardInstances.find(c => c.zone === 'support' && c.owner === 1).faceDown = true; } };
    { const g = await game({ hand: ['Shield of Life'] }, { heroes: [{ name: 'Bakhm, the Desert Digger', abil: [SM], sup: ['Afflicted Pests'] }] }, { phase: 2, ...o }); let z; g.on(/Pests/, (pt) => { z = pt.validTargets.map(t => t.id); return [z[0]]; }, { kind: 'target' }); await g.play(0, 'Shield of Life', { hero: 0, slot: 0 }); r.push(z); }
    { const g = await game({ hand: ['Poison Vial'] }, { heroes: [{ name: 'Bakhm, the Desert Digger', abil: [SM], sup: ['Cactus Creature'] }] }, { phase: 2, ...o }); let z; g.on(/Poison/, 'hero-1-1', { kind: 'target', p: 0 }); g.on(/Cactus/, (pt) => { z = pt.validTargets.map(t => t.id); return [z[0]]; }, { kind: 'target' }); await g.play(0, 'Poison Vial'); r.push(z); }
    return r;
  },
  // 500 Piranhas: die Wahl der Creature öffnet Divine Gift of Rain; geschützt bleibt sie liegen und die Piranhas sind verbraucht
  piranhas: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) { const g = await game({ hand: ['500 Piranhas in a Monster Suit'], heroes: [{ abil: [SM] }] }, { hand: ['Divine Gift of Rain'], heroes: [{ abil: [MA, SU] }, { sup: ['Archer'] }] }, { phase: 2 });
      g.on(/Rain/, ja, { kind: 'confirm' }); await g.play(0, '500 Piranhas in a Monster Suit', { hero: 0 }); r.push([zahl(g, /Rain/), g.sup(1)[1][0], g.ps[0].discardPile.length, g.ps[0].hand.includes('500 Piranhas in a Monster Suit')]); }
    return r;
  },
  // Fällt der einzige Wirker im selben Flächenschlag, darf er Chasing the Legend trotzdem noch für eine der getroffenen Creatures spielen
  legendeImSchlag: async () => {
    const r = [];
    for (const hp of [100, 400]) { const g = await game({ hand: ['Flame Avalanche'], heroes: [{ abil: [DM] }] }, { hand: ['Chasing the Legend'], heroes: [{ hp, maxHp: 400, abil: [SM] }, { sup: [BIRD] }] }, { phase: 3 });
      await g.play(0, 'Flame Avalanche', { hero: 0 }); r.push([zahl(g, /Chasing/), g.hp(1, 0), g.ps[1].hand]); }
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
