'use strict';
// Hilfsprozess zu `trials-3b.test.js` (kein eigener Test): mittlere Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Saint Nicolas: ein gestohlener Elixir of Quickness geht nur auf die Gegnerhand, keine zweite Kopie bleibt in der Gelöscht-Zone (auch bei Biomancy)
  nicolasGestohlen: async () => {
    const r = [], Q = 'Elixir of Quickness';
    for (const [held, bio] of [[NIC, 0], ['Santa Klaus', 1], ['Santa Klaus', 0]]) for (const gestohlen of [1, 0]) {
      const g = await game({ hand: gestohlen ? [] : [Q], heroes: [held, { abil: [['Infiltration'], bio ? ['Biomancy'] : []] }] }, { rawDeck: [Q, 'Beer', 'Beer'] }, {});
      if (gestohlen) await g.freeAbility(0, 1, 0); const n = gesamt(g, Q); await g.play(0, Q);
      r.push([n, gesamt(g, Q), g.ps[1].hand.includes(Q), g.ps.map(p => p.deletedPile.includes(Q)), g.sup(0)[1][0]]); }
    return r;
  },
  // Letter of Misinformations: eine zurückgeholte eigene Karte gehört wieder mir, und Lilly zieht je genommener Karte
  brief: async () => {
    const r = [], L = 'Letter of Misinformations';
    const g = await game({ hand: ['Beer', L] }, { hand: ['Slow'] }, {}); g.on(/Letter/, () => ({ handIndex: 1, cardName: 'Beer' }), { kind: 'pickFromOppHand' });
    for (const n of ['Beer', L]) await g.run(g.e.actionTransferCardToOppHand(0, g.ps[0].hand.indexOf(n), { source: 'x', windowChecked: true }));
    r.push([[...g.ps[0].hand].sort(), [...g.ps[1].hand].sort()]); await g.run(g.e.actionDiscardHandCard(0, 'Beer', 0, { source: 'x' })); r.push(g.ps.map(p => p.discardPile));
    const h = await game({ hand: [L], heroes: ['Lilly, the Charming Infiltrator'] }, { hand: ['Slow', 'Beer', 'Coffee'] }, {}); let k = 0; h.on(/Letter/, () => ({ handIndex: k, cardName: ['Slow', 'Beer'][k++] }), { kind: 'pickFromOppHand', always: true });
    await h.run(h.e.actionTransferCardToOppHand(0, 0, { source: 'x', windowChecked: true })); r.push([[...h.ps[0].hand].sort(), [...h.ps[1].hand].sort()]);
    return r;
  },
  // Charme 2, At the Source of the Light und Gather Intel: der Gegner GIBT die Karte — seine Mary Crestmas und sein Letter of Misinformations lösen aus
  gabeErzwungen: async () => {
    const r = [], L = 'Letter of Misinformations';
    for (const karte of ['Beer', L]) for (const weg of ['Charme', 'At the Source of the Light', 'Gather Intel']) {
      const g = await game({ hand: weg === 'Charme' ? ['Coffee', 'Slow'] : [weg, 'Coffee', 'Slow'], heroes: [{ abil: [weg === 'Charme' ? ['Charme', 'Charme'] : MA, DE] }] }, { hand: [karte], heroes: [karte === 'Beer' ? 'Mary Crestmas' : {}] }, { phase: weg === 'Charme' ? 2 : 3 });
      g.on(/./, karte, { kind: 'cardNamePicker' }); g.on(/Letter/, (ep) => ({ handIndex: ep.eligibleIndices[0], cardName: 'x' }), { kind: 'pickFromOppHand', always: true });
      if (weg === 'Charme') await g.freeAbility(0, 0, 0); else await g.play(0, weg); r.push([weg.slice(0, 6), zahl(g, /Mary/), zahl(g, /Letter/), g.ps.map(p => [...p.hand].sort())]); }
    return r;
  },
  // Mary Crestmas: erkennt ihre Karten auch, wenn der Gegner eine gleichnamige gespielt hat; der gerade gewirkte Spell ist nicht abwerfbar; einmal in JEDEM Zug
  mary: async () => {
    const r = [], M = [{ name: 'Mary Crestmas' }], F = [{ abil: [DM] }], gib = (g, n) => { g.def = 'no'; return g.run(g.e.actionTransferCardToOppHand(0, g.ps[0].hand.indexOf(n), { source: 'x', windowChecked: true })).then(() => { g.def = 'yes'; }); };
    for (const vorher of [1, 0]) { const g = await game({ hand: ['Beer'], heroes: M }, { hand: ['Beer', 'Fireball'], heroes: F }, { active: 1 }); if (vorher) await g.play(1, 'Beer'); await g.end(); await gib(g, 'Beer'); await g.end(); await g.phase(3);
      g.on(/Fireball \|/, ['hero-0-0'], { kind: 'target' }); await g.play(1, 'Fireball'); r.push([zahl(g, /Mary/), g.hp(0, 0), g.ps[0].discardPile]); }
    const g = await game({ hand: ['Fireball'], heroes: M }, { heroes: F }, {}); await gib(g, 'Fireball'); await g.end(); await g.phase(3); g.on(/Fireball \|/, ['hero-0-0'], { kind: 'target' }); await g.play(1, 'Fireball'); r.push([zahl(g, /Mary Crestmas \| Force|Mary Crestmas \| .*would take/), g.hp(0, 0)]);
    const h = await game({ hand: ['Beer', 'Coffee', 'Slow'], heroes: M }, {}, {}); for (const n of ['Beer', 'Coffee', 'Slow']) await gib(h, n); const hieb = async () => { await h.run(h.e.actionDealDamage({ name: 'x', owner: 1, controller: 1, heroIdx: 0 }, h.ps[0].heroes[0], 50, 'other', {})); return h.hp(0, 0); };
    r.push([await hieb(), await hieb()]); await h.end(); r.push([await hieb(), await hieb()]);
    return r;
  },
  // Skulltop Castle: unter dem Boris des Gegners gibt es nichts zu nehmen
  schaedelburg: async () => {
    const r = [];
    for (const boris of [1, 0]) { const g = await game({ area: 'Skulltop Castle' }, { discard: ['Beer'], heroes: [boris ? 'Boris, the Guardian of Blackport' : 'Santa Klaus'] }, {}); r.push([await g.area(0, 0, 'Skulltop Castle'), g.ps[0].hand, g.ps[1].discardPile]); }
    return r;
  },
  // Arthor: die Karte, die der Gegner gerade spielt, ist keine Handkarte mehr — mit nur einer übrigen Karte verliert er nichts
  arthor: async () => {
    const r = [];
    for (const rest of [[], ['Beer']]) { const g = await game({ hand: ['Fireball', ...rest], heroes: [{ abil: [DM, SU, MA] }] }, { hand: ["The Master's Plan"], heroes: [{ name: 'Arthor, the King of Blackport', abil: [MA, DE, SU] }] }, { phase: 3 });
      g.on(/different Action/, { cancelled: true }, { kind: 'heroAction', always: true }); await g.play(0, 'Fireball'); r.push([zahl(g, /Master's Plan/) > 0, g.ps[0].hand]); }
    return r;
  },
  // Divine Gift of Creation: eine gesperrte Ability lässt sich auch über Wise Village Elder und Peter Röll nicht anlegen
  creationSperre: async () => {
    const r = [], C = 'Divine Gift of Creation';
    for (const weg of ['Elder', 'Peter']) for (const sperre of [1, 0]) {
      const g = await game({ hand: sperre ? [C] : ['Fighting'], deck: sperre ? ['Fighting', 'Beer'] : ['Beer'], heroes: [{ abil: [SU] }, weg === 'Elder' ? { sup: ['Wise Village Elder'] } : { name: 'Peter Röll, the Protagonist', sup: ['Bird'] }] }, {}, {});
      g.on(/Creation/, ['Fighting', 'Beer'], { kind: 'cardGalleryMulti' }); g.on(/Peter/, 'Fighting'); if (sperre) await g.play(0, C); r.push(g.ps[0].hand.includes('Fighting'));
      if (weg === 'Elder') await g.creature(0, 1, 0); else await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 1, 0))); await g.settle(); r.push(g.ps[0].abilityZones[1].flat()); }
    return r;
  },
  // Divine Gift of Creation: hält der Gegner den Stapel gesperrt (Knight, Rook und Board of Kings), ist die Karte nicht spielbar
  creationStapelsperre: async () => {
    const r = [];
    for (const area of ['Board of Kings', null]) { const g = await game({ hand: ['Divine Gift of Creation'], deck: ['Beer', 'Slow'], heroes: [{ abil: [SU] }] }, { area, heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }, {});
      r.push([await g.play(0, 'Divine Gift of Creation'), g.ps[0].hand.length]); }
    return r;
  },
  // Divine Gift of the Deepsea: auch eine gestohlene Creature ist wählbar und kommt auf die Hand ihres Kontrolleurs
  deepseaGestohlen: async () => {
    const C = 'Divine Gift of the Deepsea', g = await game({ hand: [C, 'Wise Village Elder'], heroes: [{ abil: [SM] }] }, { heroes: [{ sup: ['Loyal Terrier'] }] }, {}); await g.run(g.e.actionStealCreature(0, g.inst(1, 0, 0), { source: 'x' })); await g.settle();
    const ok = await g.play(0, C); return [ok, g.ps.map(p => [...p.hand]), g.ps.map((_, i) => g.sup(i).flat().filter(Boolean))];
  },
  // Divine Gift of Coolness: nach Teleport ist der Hero immun (und gereinigt), an dem die Karte jetzt liegt, der andere nicht mehr
  coolnessTeleport: async () => {
    const C = 'Divine Gift of Coolness', g = await game({ hand: [C, 'Teleport'], heroes: [{}, { abil: [KF, MA] }, {}] }, {}, {}); g.on(/Coolness/, () => ['hero-0-0']); await g.play(0, C, { hero: 1 }); await g.run(g.e.addHeroStatus(0, 2, 'poisoned', { stacks: 1, appliedBy: 1 }));
    const wer = () => g.ps[0].heroes.map(h => [h.name.slice(0, 4), !!h.buffs?.negative_status_immune, Object.keys(h.statuses || {})]), r = [wer(), g.sup(0)]; await g.phase(3); g.on(/Teleport/, ['hero-0-0', 'hero-0-2'], { always: true }); r.push(await g.play(0, 'Teleport', { hero: 1 }), wer(), g.sup(0));
    for (const i of [0, 2]) await g.run(g.e.addHeroStatus(0, i, 'stunned', { appliedBy: 1 })); r.push(wer()); return r;
  },
  // You are the Chosen One!!!, Divine Gift of The Light und Divine Gift of Death rechnen mit dem übernommenen Hero, der sie wirkt
  geliehenerWirker: async () => {
    const r = [], N9 = [MA, DM, KF], CO = 'You are the Chosen One!!!', L = 'Divine Gift of The Light', D = 'Divine Gift of Death';
    for (const heroes of [[{}, {}, {}], [{ abil: [['Fighting']] }, {}, {}]]) { const g = await game({ hand: [CO, 'Quick Attack'], heroes }, { heroes: [{ abil: N9 }] }, {}); await klau(g, 0, 1, 0); g.on(/Chosen/, () => ({ cardName: 'Quick Attack', heroIdx: 0, heroOwner: 1, handIndex: g.ps[0].hand.indexOf('Quick Attack') }), { kind: 'heroAction', always: true });
      g.on(/Quick Attack/, ['hero-1-1'], { kind: 'target' }); r.push([await g.play(0, CO, fremd(1)), g.ps[0].hand, g.hp(1, 1)]); }
    for (const hp of [0, 400]) { const g = await game({ hand: [L, 'Brilliant Idea'], heroes: [{ hp }, { abil: [SU, MA] }, {}] }, { heroes: [{ abil: [SU, MA], hp: 50 }] }, {}); await g.play(0, L, { hero: 1 }); await klau(g, 0, 1, 0); await g.phase(3);
      g.on(/Light/, () => ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Brilliant Idea', fremd(1)); r.push([zahl(g, /Divine Gift of The Light/), g.hp(1, 0)]); }
    for (const abil of [SU, ['Support Magic']]) { const g = await game({ hand: [D], heroes: [{}, { hp: 0 }, { hp: 0 }] }, { heroes: [{ abil: [abil] }] }, {}); await klau(g, 0, 1, 0); g.on(/Death/, ['hero-0-1', 'hero-0-2'], { kind: 'target' }); r.push([await g.play(0, D, fremd(1)), g.hp(0, 1), g.hp(0, 2)]); }
    return r;
  },
  // Icy Slime: im Gegnerzug beschworen endet der Frost auf beiden Seiten genau mit meinem nächsten Zug, ebenso im eigenen Zug
  eisschleim: async () => {
    const r = [];
    for (const [ziel, wann] of [['hero-1-0', 'Gegnerzug'], ['hero-0-1', 'Gegnerzug'], ['equip-1-1-0', 'Gegnerzug'], ['equip-0-1-0', 'Gegnerzug'], ['hero-1-0', 'mein Zug'], ['hero-0-1', 'mein Zug']]) {
      const mein = wann === 'mein Zug', g = await game({ hand: mein ? ['Icy Slime', 'Heal', 'Heal'] : [] /* zwei Karten: Santa Klaus' Preis */, heroes: [{ name: 'Santa Klaus', abil: [SM] }, { sup: ['Bird'] }] }, { heroes: ['Santa Klaus', { sup: ['Bird'] }] }, { phase: mein ? 3 : 2 }); g.on(/Icy Slime/, [ziel], { kind: 'target' });
      if (mein) await g.play(0, 'Icy Slime'); else { await g.end(); await g.run(g.e.actionPlaceCreature('Icy Slime', 0, 0, 0, { source: 'x' })); await g.settle(); }
      const [, p, h, s] = ziel.split('-').map(Number), an = () => !!(s === undefined ? g.ps[p].heroes[h].statuses?.frozen : g.inst(p, h, s)?.counters.frozen), folge = []; for (let i = 0; i < 5; i++) { folge.push([g.gs.activePlayer === 0 ? 'ich' : 'er', an()]); await g.end(); } r.push([ziel, wann, folge.map(f => f.join(':')).join(' ')]); }
    return r;
  },
  // Rocky Slime: „choose any Creature“ ist eine Zielwahl — Deepsea Encounter tauscht die Creature und der Ersatz wird gesenkt; Shield of Wisdom lenkt um wie bisher
  felsschleim: async () => {
    const r = [], SR = 'Skeleton Archer', stufen = (g) => g.e.cardInstances.filter(c => c.zone === 'support').map(c => [c.name, c.owner, c.counters.level || 0]);
    for (const x of ['Deepsea Encounter', 'Shield of Wisdom', null]) {
      const g = await game({ hand: ['Rocky Slime'], heroes: [{ abil: [SM] }, { sup: [SR] }] }, { hand: x === 'Deepsea Encounter' ? [x, 'Wise Village Elder', SR] : [], heroes: [{ abil: [SM, DE, MA], sup: [SR], ...(x === 'Shield of Wisdom' ? { sur: x } : {}) }] }, { phase: 3 });
      g.on(/Rocky Slime/, ['equip-1-0-0'], { kind: 'target' }); g.on(/Shield/, ['equip-0-1-0'], { kind: 'target' }); await g.play(0, 'Rocky Slime'); r.push([x, zahl(g, /Encounter|Shield/) > 0, stufen(g), g.ps[1].hand]); }
    return r;
  },
  // Divine Gift of Rain: wird auch angeboten, wenn Artifacts oder Abilities des Gegners meine Creature wählen, und negiert deren Wirkung
  regen: async () => {
    const r = [], R = 'Divine Gift of Rain';
    for (const x of ['Dark Gear', 'Burned Contract', 'Diplomacy', 'Petrifying Potion']) for (const ja of ['yes', 'no']) {
      const g = await game({ hand: [R], heroes: [{ abil: [MA], sup: ['Bird'] }] }, { hand: x === 'Diplomacy' ? [] : [x], gold: 60, heroes: [{ abil: [['Diplomacy', 'Diplomacy', 'Diplomacy']] }] }, { active: 1 }); g.on(/Rain/, ja, { p: 0, always: true });
      g.on(/./, x === 'Petrifying Potion' ? ['hero-0-0'] : ['equip-0-0-0'], { p: 1, kind: 'target', always: true }); const spiel = () => x === 'Diplomacy' ? g.freeAbility(1, 0, 0) : g.play(1, x); await spiel(); const f = zahl(g, /Rain/); if (x === 'Diplomacy' && ja === 'yes') await spiel();
      r.push([x, ja, f, g.sup(0)[0][0], g.sup(1)[0][0], !!g.ps[0].heroes[0].statuses?.stunned, g.ps[0].hand.includes(R)]); }
    return r;
  },
  // Cycling Demons: „only summon 1 per turn“ zählt den Eintritt — auch unter The Creepy Clown of Heaven, mit Jungle Moat und über Necromancy
  daemonen: async () => {
    const r = [], H = 'Hydrogen Demon';
    for (const [weg, sup] of [['Clown', ['', 'The Creepy Clown of Heaven']], ['Moat', ['', 'Jungle Moat']], ['Necromancy', []], ['nichts', []]]) { const nec = weg === 'Necromancy';
      const g = await game({ hand: nec ? [H] : [H, H], discard: nec ? [H] : [], heroes: [{ abil: [SM, nec ? ['Necromancy'] : []], sup }, { abil: [SM], sup: weg === 'Clown' ? [] : sup }] }, {}, { phase: nec ? 2 : 3 }); const eins = nec ? await g.freeAbility(0, 0, 1) : await g.play(0, H);
      g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = []; const zwei = g.ps[0].hand.includes(H) && await g.play(0, H, { hero: 1 }); await g.end(); await g.end(); await g.phase(3); r.push([weg, eins, zwei, g.ps[0].hand.includes(H) && await g.play(0, H, { hero: 1 })]); }
    return r;
  },
  // Shiny Slime: „you may draw“ ist eine Frage
  glanzschleim: async () => {
    const r = [];
    for (const def of ['no', 'yes']) { const g = await game({ hand: ['Shiny Slime'], heroes: [{ abil: [SM] }, { sup: ['Fiery Slime'] }] }, {}, { phase: 3 }); g.on(/Shiny/, def, { always: true }); await g.play(0, 'Shiny Slime'); r.push([def, zahl(g, /Shiny/), g.ps[0].hand.length]); }
    return r;
  },
  // Rubin, the Dragoneer Champion: auch Suspicious Monster (Tausch) und Hive's Crown beschwören durch ein Opfer; Suspicious Monster in eine freie Zone nicht
  rubinOpfer: async () => {
    const r = [], R = { name: 'Rubin, the Dragoneer Champion', abil: [DM] }, S = 'Suspicious Monster';
    for (const slot of [0, 1]) { const g = await game({ hand: [S, 'Fireball'], heroes: [R, { abil: [SM, DE], sup: ['Bird'] }] }, {}, { phase: 3 }); await g.play(0, S, { hero: 1, slot }); r.push([S, slot, zahl(g, /Rubin/) > 0, g.sup(0)[1]]); }
    const g = await game({ hand: ["Hive's Crown", 'Fireball'], gold: 60, heroes: [R, { abil: [SM], sup: ['Sparkfly Architect'] }], deck: ['Sparkfly Queen'] }, {}, {}); await g.play(0, "Hive's Crown"); r.push([zahl(g, /Rubin/) > 0, g.sup(0)[1]]);
    return r;
  },
  // Sparkfly Queen: solange ich keine Karten auf die Hand nehmen darf, ist sie nicht aktivierbar und holt nichts
  koeniginHandsperre: async () => {
    const r = [];
    for (const zu of [true, false]) { const g = await game({ heroes: [{ sup: ['Sparkfly Queen'] }] }, { rawDeck: ['Bird', 'Bird', 'Beer'] }, {}); if (zu) g.ps[0].handLocked = true; await g.settle();
      g.on(/Declare/, { optionId: 'attack-spell-creature' }); r.push([zu, await g.creature(0, 0, 0), g.ps[0].hand.length]); }
    return r;
  },
  // Green Dragoneer: jede besiegte „Drago“-Creature löst neu aus, auch die zweite gleichnamige in derselben Zone; je Fall nur eine Frage
  gruenerDragoneer: async () => {
    const GD = 'Green Dragoneer', r = [], g = await game({ hand: [GD, GD, GD], heroes: [{ abil: [DM], sup: ['Icy Dragonegg'] }] }, {}, {}); const fall = async () => { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); await g.settle(); r.push([zahl(g, /Green Dragoneer/), g.sup(0)[0], g.ps[0].hand.filter(n => n === GD).length]); };
    for (let i = 0; i < 3; i++) await fall();
    const h = await game({ hand: [GD, GD], heroes: [{ abil: [DM], sup: ['Icy Dragonegg'] }] }, {}, {}); h.on(/Green/, 'no', { always: true }); await h.run(h.e.actionDestroyCard({ name: 'x', owner: 1 }, h.inst(0, 0, 0))); r.push([zahl(h, /Green Dragoneer/), h.sup(0)[0]]); return r;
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
