'use strict';
// Hilfsprozess zu `trials-5c.test.js` (kein eigener Test): leichte Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Cool Tech Jetpack: wird der Träger mit leerer Hand gewählt, war das schon das „erste Mal" des Zuges — die zweite Wahl fragt nicht mehr
  duesen: async () => {
    const r = [];
    for (const leer of [false, true]) { const g = await game({ hand: leer ? [] : [BIRD], heroes: [{ sup: ['Cool Tech Jetpack'] }] }, { hand: ['Quick Attack', 'Quick Attack'], heroes: [{ abil: [KF] }] }, { active: 1 });
      g.on(/Quick/, 'hero-0-0', { p: 1, always: true }); if (leer) g.ps[0].hand.length = 0;
      await g.play(1, 'Quick Attack', { hero: 0 }); const a = zahl(g, /Jetpack/); if (leer) g.give(0, BIRD); await g.phase(3); await g.play(1, 'Quick Attack', { hero: 0 }); r.push([a, zahl(g, /Jetpack/), g.hp(0, 0)]); }
    return r;
  },
  // Hipdall holt auch eine gestohlene Karte (sie liegt im Stapel ihres Besitzers) auf die Hand; sie bleibt dessen Karte
  hipdallGestohlen: async () => {
    const S = 'String of Fine', g = await mitStapel([BIRD, S], { heroes: [{ abil: [MA], sup: ['Hipdall, Protector of Coolness'] }] });
    g.e.getCoolnessStackTopInst(0).originalOwner = 1; await vomStapel(g);
    const r = [zahl(g, /Hipdall/), g.ps[0].hand.includes(S), g.ps[1].deletedPile.length, g.ps[0].coolnessStack.length];
    await g.run(g.e.actionDiscardHandCard(0, S, g.ps[0].hand.indexOf(S), { source: 'x' })); return [...r, g.ps[0].discardPile.includes(S), g.ps[1].discardPile.includes(S)];
  },
  // Spielt Swagdri ein Artifact vom Coolness Stack und wird es gelöscht, kann Hipdall es auf die Hand holen — auch ein negiertes
  hipdallSwagdri: async () => {
    const r = [], T = 'Treasure Chest';
    for (const hand of [[], ['Tool Freezer']]) { const g = await mitStapel([BIRD, T], { heroes: [{ sup: ['Swagdri, Forger of Coolness', 'Hipdall, Protector of Coolness'] }] }, { hand, heroes: [{ abil: [MA, DM, DE] }] });
      await g.creature(0, 0, 0); r.push([zahl(g, /Tool Freezer/) > 0, zahl(g, /Hipdall/), g.ps[0].hand.includes(T), g.ps[0].deletedPile.includes(T), g.ps[0].coolnessStack.length]); }
    return r;
  },
  // Field Standard erfrischt auch Wowkyrie, Swagdri, Thrysh und Phatnir (Level 1 oder weniger)
  feldstandard: async () => {
    const r = [];
    for (const [c, oben, n] of [['Wowkyrie, Bringer of Coolness', BIRD, 1], ['Swagdri, Forger of Coolness', 'Treasure Chest', 2], ['Thrysh, Robber of Coolness', 'Modnir, Hammer of Coolness', 3], ['Phatnir, Prototype of Coolness', BIRD, 8]]) {
      const g = await mitStapel(Array(n).fill(oben), { hand: ['Field Standard'], heroes: [{ sup: [c] }], deck: ['Modnir, Hammer of Coolness', BIRD, BIRD, BIRD] }, {}); g.on(/Phatnir/, 'hero-1-0', { always: true }); g.on(/Field Standard/, 'equip-0-0-0');
      r.push([c.split(',')[0], !!(await g.creature(0, 0, 0)), !!(await g.creature(0, 0, 0)), !!(await g.play(0, 'Field Standard')), !!(await g.creature(0, 0, 0)), !!(await g.creature(0, 0, 0))]); }
    return r;
  },
  // Thrysh mischt das Deck, wenn die Ausrüstung daraus kommt (nicht bei einer aus dem Coolness Stack)
  thryshMischt: async () => {
    const r = [], M = 'Modnir, Hammer of Coolness';
    for (const stack of [[BIRD], [M]]) { const g = await mitStapel(stack, { heroes: [{ sup: ['Thrysh, Robber of Coolness'] }], deck: stack[0] === M ? [BIRD, BIRD] : [M, BIRD, BIRD] }, {}); let n = 0; const alt = g.e.shuffleDeck; g.e.shuffleDeck = function (...a) { n++; return alt.apply(this, a); };
      r.push([!!(await g.creature(0, 0, 0)), n, g.sup(0)[0][1]]); }
    return r;
  },
  // Die oberste Karte des Coolness Stacks leuchtet nur, wenn sie spielbar ist: Platz, Hero, der sie beschwören oder tragen kann, und für String of Fine ein erlaubtes Ziel
  stapelLeuchtet: async () => {
    const r = [], F = { frozen: { appliedTurn: 4, duration: 2, appliedBy: 1 } }, voll = { sup: x3(BIRD) }, H = 'Hipdall, Protector of Coolness', W = 'Wildur, the Shining Coolness', M = 'Modnir, Hammer of Coolness', S = 'String of Fine';
    for (const [k, h, mut] of [[H, [{}, {}, {}]], [H, [{ st: F }, { st: F }, { st: F }]], [H, [voll, voll, voll]], [W, [{ abil: [SM] }]], [W, [{}, {}, {}]], [M, [{}]], [M, [voll, voll, voll]], [S, [{ abil: [MA] }]], [S, [{ abil: [MA] }], (g) => g.ps[0].heroes.forEach(x => { x._stringOfFineUsed = true; })]]) {
      const g = await mitStapel([k], { heroes: h }, {}); if (mut) { mut(g); g.e.sync(); await g.settle(); } const x = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle();
      const g2 = await mitStapel([k], { heroes: h }, {}); if (mut) mut(g2); g2.e.sync(); await g2.settle(); r.push([k.split(',')[0], g2.state[0].players[0].coolnessStackTopPlayable, x.reason || !!x.played]); }
    return r;
  },
  // Burned Contract ist ohne Creature auf dem Brett nicht spielbar
  vertrag: async () => {
    const r = [];
    for (const sup of [[], [BIRD]]) { const g = await game({ hand: ['Burned Contract'], gold: 20 }, { heroes: [{ sup }] }); r.push([await g.play(0, 'Burned Contract'), zahl(g, /Burned Contract/), g.ps[1].discardPile.length]); }
    return r;
  },
  // Coolness Overcharge: Karten, die das Brett nicht verlassen können (Divine Gifts), sind kein Ziel
  ueberladen: async () => {
    const g = await mitStapel(Array(10).fill(BIRD), { hand: ['Coolness Overcharge'], heroes: [{ abil: [DM, MA, SU] }] }, { heroes: [{ sup: ['Divine Gift of Rain', BIRD] }] }, { phase: 3 }); g.inst(1, 0, 0).counters.immovable = true;
    await g.play(0, 'Coolness Overcharge', { hero: 0 }); return g.find(/Coolness Overcharge/).map(x => x.ids);
  },
  // Pusher: [B] und [W] gehören nicht zum Namen — beide Fassungen verlassen Hand und Deck
  schubser: async () => {
    const g = await game({ hand: ['Pusher'], heroes: [{ abil: [KF], atk: 200 }] }, { hand: ['Pawn of Kings [W]', BIRD], deck: ['Pawn of Kings [W]', 'Pawn of Kings [B]', BIRD], heroes: [{ sup: ['Pawn of Kings [B]'] }] }, { phase: 3 });
    g.on(/Pusher/, 'equip-1-0-0'); return [await g.play(0, 'Pusher', { hero: 0 }), g.ps[1].hand, g.ps[1].mainDeck.filter(n => /Pawn/.test(n)), g.ps[1].discardPile.slice().sort()];
  },
  // Enhanced Guard Dog: trifft ein Effekt beide Seiten, zählt nur die eigene („exactly 1 card from your side") — er negiert dann die ganze Karte
  wachhund: async () => {
    const r = [], SW = 'Legendary Sword of a Barbarian King', W = { hand: ['Enhanced Guard Dog'] }, sw = [SW];
    for (const [k, mein, sein] of [['Blind Destruction', [SW, SW], [sw]], ['Blind Destruction', [SW], [[SW, SW]]], ['Sun Beam', [SW, SW], [sw]], ['Giant Exploding Skull', [BIRD], [[BIRD]]]]) {
      const skull = /Skull/.test(k), g = await game({ hand: skull ? [] : [k], heroes: [{ abil: [DM, DE, MA], sup: skull ? [k] : [] }, { sup: mein }] }, { ...W, heroes: [{ abil: [SM], sup: ['', ...sein[0]].slice(sein[0].length > 1 ? 1 : 0) }] }, { phase: skull ? 2 : 3 });
      g.on(/Sun Beam/, (ep) => ep.validTargets.filter(t => t.cardName === SW).slice(0, 3).map(t => t.id), { kind: 'target' });
      if (skull) await g.creature(0, 0, 0); else await g.play(0, k, { hero: 0 });
      r.push([k, zahl(g, /Guard Dog/), g.sup(0)[1].filter(Boolean).length, g.sup(1)[0].map(x => x || ''), [g.hp(0, 1), g.hp(1, 0)]]); }
    return r;
  },
  // Empty Armor: die 100 Schaden sind Kosten — sie bleiben auch, wenn Off Duty die Zusatzbeschwörung negiert, und es gibt keine Ersatzaktion (die Aktion des Heros ist ja noch da)
  ruestung: async () => {
    const r = [], C = 'Empty Armor';
    for (const [phase, off, wahl] of [[2, 1, 'yes'], [3, 1, 'yes'], [3, 1, 'no'], [3, 0, 'yes'], [3, 0, 'no']]) { const g = await game({ hand: [C, BIRD], heroes: [{ abil: [SM] }, { abil: [SM] }] }, { hand: off ? ['Off Duty'] : [], heroes: [{ abil: [DE] }] }, { phase });
      g.on(/Empty Armor/, wahl === 'yes' ? 'yes' : { confirmed: false, cancelled: true }); g.on(/perform a different/, { cancelled: true }, { always: true }); await g.play(0, C, { hero: 0 });
      r.push([phase, off, wahl, g.hp(0, 0), g.sup(0)[0][0] || '', g.ps[0].mainDeck.includes(C), zahl(g, /perform a different/), g.gs.currentPhase]); }
    return r;
  },
  // Chaos Magic: wird der gefundene Spell nach der Zielwahl negiert (MOE Shield), gilt er nicht als aufgelöst — ein späteres Chaos Magic findet ihn wieder
  chaosNegiert: async () => {
    const r = [];
    for (const hand of [[], ['MOE Shield']]) { const g = await game({ hand: ['Chaos Magic'], deck: x3('Fireball'), heroes: [{ abil: [DM, MA, DE] }] }, { hand, heroes: [{ abil: [SU] }] }, { phase: 3 }); g.e.shuffleDeck = () => {}; g.on(/Fireball/, ['hero-1-0'], { kind: 'target' });
      await g.play(0, 'Chaos Magic', { hero: 0 }); r.push([zahl(g, /MOE Shield/), g.hp(1, 0), g.ps[0]._spellsResolvedThisGame, g.ps[0].deletedPile]); }
    return r;
  },
  // Plant Golem: auch der übernommene Hero darf nicht handeln — seine Handkarten leuchten nicht (negierter Golem: doch)
  golem: async () => {
    const r = [];
    for (const neg of [false, true]) { const g = await game({ hand: ['Heavy Hit'] }, { heroes: [{ sup: ['Plant Golem'], abil: [KF] }] }, { phase: 3 }); await klau(g, 0, 1, 0); const i = g.inst(1, 0, 0); i.controller = i.owner = 1; if (neg) i.counters.negated = 1; g.e.sync(); await g.settle();
      r.push([g.state[0].heroPlayableCards.charmed, await g.play(0, 'Heavy Hit', { hero: 0, heroOwner: 1, charmedOwner: 1 })]); }
    return r;
  },
  // Intrude: mit leerem eigenem Deck derselben Art fehlt der Knopf „Draw … as well"
  leeresDeck: async () => {
    const r = [];
    for (const potions of [[], ['Beer Potion', 'Elixir of Rage']]) { const g = await game({ potions: x3('Elixir of Rage') }, { potions, heroes: [{ sup: ['Intrude'] }] }); let k; const alt = g.e.promptGeneric; g.e.promptGeneric = function (p, d) { if (d.title === 'Intrude') k = !!d.thirdOption; return alt.call(this, p, d); };
      g.on(/Intrude/, { cancelled: true }, { always: true }); await g.run(g.e.actionDrawFromPotionDeck(0, 1)); r.push(k); }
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
