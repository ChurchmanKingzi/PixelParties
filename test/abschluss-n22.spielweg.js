'use strict';
// Hilfsprozess zu `abschluss-n22.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Schadensquelle ist der wirkende Hero, auch ein übernommener: Rools Schadens-Verdopplung trifft ihn, nicht den eigenen Hero am gleichen Platz (Memory Blast, Armageddon, Explosion Toss, Flesh-Eating Swarm Trap, Flächen auf Creatures); auch der Rückstoß von Fire Bolts nutzt nicht die Unreasonable Anger des eigenen Heroes
  fremderSchuetze: async () => {
    const r = [];
    for (const karte of ['Memory Blast', 'Armageddon']) {
      const g = await game({ hand: [karte], heroes: [{ hp: 900, maxHp: 900 }] }, { discard: Array(12).fill(BIRD), heroes: [{ abil: [DM, SM, SU], hp: 900, maxHp: 900 }, { name: 'Rool, the Troll Guard', hp: 900, maxHp: 900 }] }, { phase: 3 });
      await klau(g, 0, 1, 0); g.on(/Memory/, 'hero-1-1', { kind: 'target' }); await g.play(0, karte, fremd(1));
      r.push([karte, !!g.ps[0].heroes[0].buffs?.disrupted, !!g.ps[1].heroes[0].buffs?.disrupted]);
    }
    { const g = await game({ hand: ['Energy Drain'] }, { heroes: [{ abil: [DM], hp: 200 }, { name: 'Rool, the Troll Guard', sup: [BIRD] }] }, { phase: 3 }); await klau(g, 0, 1, 0); await g.play(0, 'Energy Drain', fremd(1)); r.push(['Energy Drain', !!g.ps[0].heroes[0].buffs?.disrupted, !!g.ps[1].heroes[0].buffs?.disrupted]); }
    { const g = await game({ hand: ['Fire Bolts'] }, { heroes: [{ abil: [DM] }] }, { phase: 3 }); await klau(g, 0, 1, 0); const h = g.ps[0].heroes[0]; h.buffs = { unreasonable_anger: { fenster: [{ runde: g.gs.turn, bonus: 100 }], expiresAtTurn: g.gs.turn + 1, expiresForPlayer: 1 } };
      g.on(/Enhanced/, null); g.on(/Recoil/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Fire Bolts', fremd(1)); r.push(['Fire Bolts', g.hp(0, 1), !!h.buffs.unreasonable_anger]); }
    for (const karte of ['Explosion Toss', 'Flesh-Eating Swarm Trap']) {
      const g = await game({ hand: [karte], heroes: [{}, { sup: [BIRD] }] }, { hand: ['Magic Cobalt'], gold: 30, heroes: [{ abil: [DE, DM, MA] }, { name: 'Rool, the Troll Guard', hp: 300, maxHp: 450 }] }, { phase: 2, active: 1 });
      await klau(g, 0, 1, 0); g.on(/Cobalt/, 'hero-1-1', { kind: 'target' }); g.on(/Pick which Hero/, { optionId: 'hero-1-0' });
      if (karte === 'Explosion Toss') { await g.run(g.e.actionTransferCreature(g.inst(0, 1, 0), 1, 1, 0, { source: 'x', permanent: true, controller: 1 })); await g.settle(); } else await g.play(1, 'Magic Cobalt');
      r.push([karte, !!g.ps[0].heroes[0].buffs?.disrupted, !!g.ps[1].heroes[0].buffs?.disrupted]);
    }
    return r;
  },
  // Komplett nutzlos = nicht spielbar: Energy Drain bei vollem oder unheilbarem Nutzer (Nao darf überheilen), Memory Blast bei leerer Gegnerablage, End of the Future ohne weitere Handkarte, Divine Gift of Fire, wenn schon alles brennt
  nutzlos: async () => {
    const r = [], B = { burned: { permanent: true, appliedTurn: 1, appliedBy: 0 } };
    for (const h of [{}, { hp: 399 }, { name: 'Nao, the Barrier Priestess' }, { name: 'Mirjam, the Fallen Cute Angel', hp: 100 }]) { const g = await game({ hand: ['Energy Drain'], heroes: [{ ...h, abil: [DM] }] }, {}, { phase: 3 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await g.settle(); r.push([g.state[0].heroPlayableCards.own[0].includes('Energy Drain'), await g.play(0, 'Energy Drain', { hero: 0 }), g.hp(1, 0)]); }
    for (const d of [[], [BIRD]]) { const g = await game({ hand: ['Memory Blast'], heroes: [{ abil: [DM] }] }, { discard: d }, { phase: 3 }); r.push([g.state[0].blockedSpells.includes('Memory Blast'), await g.play(0, 'Memory Blast', { hero: 0 }), g.hp(1, 0)]); }
    { const g = await game({ hand: ['Memory Blast'], heroes: [{ abil: [DM], sup: ['Cannon Tower'] }, {}] }, {}, { phase: 3 }); await klau(g, 1, 0, 1); g.on(/Memory/, 'hero-0-1', { kind: 'target' }); r.push([await g.play(0, 'Memory Blast', { hero: 0 }), g.e.kontrolleurVonHeld(0, 1)]); }
    for (const n of [0, 1]) { const g = await game({ hand: ['End of the Future'] }, {}, { phase: 3 }); if (!n) await g.run(g.e.actionDiscardHandCard(0, 'Quick Attack', 1, { source: 'x' })); g.ps[0]._selfRevealedHandIndices = { 0: true }; await g.settle(); r.push([g.state[0].blockedSpells.includes('End of the Future'), await g.play(0, 'End of the Future', { hero: 0 }), g.hp(1, 0)]); }
    for (const st of [B, undefined]) { const h = [{ abil: [DM], st: B }, { st: B }, { st: B }], g = await game({ hand: ['Divine Gift of Fire'], heroes: h }, { heroes: [{ st: B }, { st: B }, { st }] }, { phase: 2 }); r.push([g.state[0].blockedSpells.includes('Divine Gift of Fire'), await g.play(0, 'Divine Gift of Fire', { hero: 0 })]); }
    return r;
  },
  // Holy Selection wickelt den Zugspieler zuerst ab, unabhängig vom Sitz (Entscheidung 61)
  zugspielerZuerst: async () => {
    const r = [];
    for (const active of [0, 1]) { const s = (name) => ({ hand: ['Holy Selection'], heroes: [{ name, abil: [['Necromancy'], DM] }] }), g = await game(s('Gon, the Frostbringer'), s('Zamorin, the Spice Rajah'), { phase: 3, active }); await g.play(active, 'Holy Selection', { hero: 0 }); r.push(g.log(/"damage"/).map(l => l.target.split(',')[0])); }
    return r;
  },
  // Great Offensive fragt nur nach Creatures, die ihren Effekt gerade nutzen können (auch wenn ein Effekt davor sie erst freigibt); kann es keine, ist sie nicht spielbar
  offensive: async () => {
    const r = [], frost = (g, s) => { for (const k of s) g.inst(0, 0, k).counters.frozen = 1; };
    for (const [sup, eis, brennt] of [[['Glasowt', 'Mr. Jiggles'], [0, 1], true], [['Glasowt'], [], false], [['Glasowt', 'Mr. Jiggles', 'Sarcophagus of Sealed Magic'], [2], false], [['Glasowt', 'Mr. Jiggles', 'Sarcophagus of Sealed Magic'], [], true]]) {
      const g = await game({ hand: ['Great Offensive'], heroes: [{ abil: [DM], sup }] }, { heroes: [{ st: brennt ? { burned: { permanent: true, appliedTurn: 1, appliedBy: 0 } } : undefined }] }, { phase: 3 });
      frost(g, eis); await g.settle(); const z = g.state[0].blockedSpells.includes('Great Offensive'); g.prompts.length = 0;
      r.push([z, await g.play(0, 'Great Offensive', { hero: 0 }), g.find(/attack next/).map(p => p.ep.cards.map(c => c.name)), g.hp(1, 0), g.gs.activePlayer]);
    }
    return r;
  },
  // Wirkt eine Karte zwingend (Chaos-Diamond, Friedhelm, Kohtas Wiederholung), sind „you may"-Effekte ANDERER Karten weiter ablehnbar, eigene (Learning) wie die des Gegners (Smugness); Pflicht bleiben nur ihre eigenen Wahlen
  zwang: async () => {
    const r = [], CD = 'Chaos-Diamond, the Cracked Keeper', T = 'Diamond, the Bulwark of Peace', SMUG = { name: T, hp: 700, maxHp: 700, abil: [x3('Smugness')] };
    const nein = (g) => { g.on(/Smugness|Learning/, null, { always: true }); g.on(/./, 'hero-1-0', { p: 0, kind: 'target', always: true }); };
    const start = async (g) => { await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await g.settle(); };
    const smug = (g) => g.find(/Smugness/).map(p => [p.cancellable, !!p.forced]);
    { const g = await game({ potions: ['Fireball'], heroes: [{ name: CD, abil: [DM] }] }, { heroes: [SMUG] }, { phase: 3 }); await start(g); nein(g); await g.heroFx(0, 0); r.push([smug(g), g.hp(0, 0), g.find(/Fireball/).map(p => p.cancellable)]); }
    { const g = await game({ potions: ['Divine Gift of Fire'], hand: ['Icebolt'], heroes: [{ name: CD, abil: [DM, DE, x3('Learning')] }] }, {}, { phase: 3 }); await start(g); nein(g); g.on(/Divine/, { playerIdx: 1 }); await g.heroFx(0, 0); r.push([g.find(/Learning/).map(p => [p.cancellable, !!p.forced]), g.ps[0].hand.includes('Icebolt')]); }
    { const g = await game({ deck: ['Rockfall'], heroes: [{ name: 'Friedhelm, the Misled Avenger', abil: [DM] }] }, { heroes: [SMUG] }, { phase: 3 }); nein(g); g.on(/Friedhelm/, 'Rockfall', { kind: 'cardGallery' }); await g.heroFx(0, 0); r.push([smug(g), g.hp(0, 0), g.find(/Rockfall/).map(p => p.cancellable)]); }
    { const g = await game({ heroes: [{ name: 'Kohta, the Silent Observer', sup: ['Mr. Jiggles'] }] }, { heroes: [SMUG, { hp: 60 }] }, { phase: 2 }); g.on(/Smugness/, null, { always: true }); g.on(/Jiggles \|/, 'hero-1-1', { kind: 'target' }); g.on(/Jiggles \|/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); r.push([smug(g), g.hp(1, 0), g.find(/Jiggles \|/).map(p => p.cancellable)]); }
    return r;
  },
  // Learning: bricht man die Zielwahl des gewählten Spells ab, bleibt er auf der Hand, „once per turn" ist nicht verbraucht, und man darf neu wählen oder ablehnen
  learningAbbruch: async () => {
    const r = [], L = [DM, x3('Learning')];
    for (const zweite of ['Rockfall', null]) {
      const g = await game({ hand: ['Piercer of Heavens', 'Fireball', 'Rockfall', 'Icebolt'], heroes: [{ abil: L }] }, {}, { phase: 3 });
      g.on(/Learning/, 'Fireball'); g.on(/Learning/, zweite); g.on(/Fireball/, null, { kind: 'target' }); g.on(/./, 'hero-1-1', { kind: 'target', always: true });
      await g.play(0, 'Piercer of Heavens', { hero: 0 }); r.push([g.find(/Learning/).length, g.find(/Fireball/).map(p => p.cancellable), g.ps[0].hand, g.ps[0].discardPile, g.hp(1, 1), Object.keys(g.gs.hoptUsed || {}).filter(k => /^learning/.test(k) && g.gs.hoptUsed[k] === g.gs.turn).length]);
    }
    return r;
  },
  // Learning eines übernommenen Heroes fragt dessen eigene Beschränkungen, nicht die des eigenen Heroes am gleichen Platz (Saint Nicolas, Santa Klaus)
  learningFremd: async () => {
    const r = [];
    for (const name of ['Gon, the Frostbringer', NIC, 'Santa Klaus']) { const g = await game({ hand: ['Rockfall', 'Fireball'], heroes: [{ name }] }, { heroes: [{ abil: [DM, x3('Learning')] }] }, { phase: 3 }); await klau(g, 0, 1, 0); g.on(/Learning/, null, { always: true }); await g.play(0, 'Rockfall', fremd(1)); r.push(zahl(g, /Learning/)); }
    return r;
  },
  // Treffer ohne Zielwahl („the Hero in the same position", „the corresponding Hero"): „is hit by …"-Karten auf der Hand (Unreasonable Anger, Barrier of Faith) werden gefragt, die Barrier wehrt den Schaden ab
  ohneWahl: async () => {
    const r = [];
    for (const c of ['Moonlight Butterfly', 'Slippery Spikeblock', '500 Piranhas in a Monster Suit']) for (const karte of ['Unreasonable Anger', 'Barrier of Faith']) {
      const fisch = /^500/.test(c), g = await game({ hand: fisch ? [c] : [], heroes: [{ abil: [SM], sup: fisch ? [] : [c] }] }, { hand: [karte], heroes: [{ abil: [DM, SU, MA], sup: fisch ? [BIRD] : [] }, { abil: [DM, SU, MA] }] }, fisch ? { phase: 2 } : { phase: 4, active: 1 });
      if (fisch) { await g.play(0, c, { hero: 0, slot: 0 }); await g.end(); }
      await g.end();
      r.push([c, karte, zahl(g, new RegExp(karte)), g.hp(1, 0), g.hp(1, 1), Object.keys(g.ps[1].heroes[0].buffs || {}), Object.keys(g.ps[1].heroes[1].buffs || {})]);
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
