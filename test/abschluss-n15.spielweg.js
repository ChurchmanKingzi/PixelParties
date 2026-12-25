'use strict';
// Hilfsprozess zu `abschluss-n15.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Traveler from the Future: jede Kopie der Starthand wird zum Beschwören angeboten, auch wenn die vorige schon auf dem Brett liegt; Anti Intruder System ebenso
  starthandKopien: async () => {
    const r = [], T = 'Traveler from the Future', A = 'Anti Intruder System';
    for (const hand of [[T], [T, BIRD, T], [T, T, T, T], [A, BIRD, A]]) {
      const g = await game({ hand, deck: [BIRD, BIRD, BIRD], heroes: [{}, {}] }, {}, { phase: 2 });
      g.on(/Traveler/, (ep, g) => { const h = g.ps[0].supportZones.findIndex((z) => z.some((s) => !s.length)); return { cardName: T, heroIdx: h, zoneSlot: g.ps[0].supportZones[h].findIndex((s) => !s.length), handIndex: g.ps[0].hand.indexOf(T) }; }, { always: true });
      await g.run(g.e.processStartingHandDraw(0, [...hand], { window: 'start' })); await g.settle();
      r.push([zahl(g, /Traveler/), g.sup(0).flat().filter((n) => n === T).length, g.ps[0].hand.filter((n) => n === A).length]);
    }
    return r;
  },
  // Magic Mirror: spiegelt er Love Shot oder Finders Keepers, bleibt eine dabei gezogene echte Karte gleichen Namens auf der Hand
  spiegelZieht: async () => {
    const r = [];
    for (const oben of ['Love Shot', BIRD]) {
      const g = await game({ deck: ['Cure', BIRD], heroes: [{ abil: [MA], sur: 'Magic Mirror' }] }, { hand: ['Love Shot'], deck: [oben, BIRD], heroes: [{ abil: [MA] }] }, { active: 1, phase: 3 }), vor = gesamt(g, 'Love Shot');
      g.on(/Love Shot/, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(1, 'Love Shot', { hero: 0 });
      r.push([oben, vor, gesamt(g, 'Love Shot'), g.ps[0].hand.includes(oben)]);
    }
    return r;
  },
  // Quest of the Chosen One: auf einen Hero ohne Abilities gezogen, wirft sie in der Main Phase nicht die Abilities des Wirkers ab, und dort leuchten nur Heroes mit Abilities
  questZiel: async () => {
    const r = [], Q = 'Quest of the Chosen One';
    for (const [ph, ziel] of [[2, 1], [3, 1], [2, 0]]) {
      const g = await game({ hand: [Q], heroes: [{ abil: [MA] }, {}, {}] }, {}, { phase: ph, def: 'no' });
      const orte = [...new Set((g.state[0].attachmentHostTargets[Q] || []).map((h) => h.heroIdx))];
      await g.play(0, Q, { hero: 0, attachHeroIdx: ziel }); r.push([ph, ziel, orte, g.ps[0].abilityZones[0].flat().length, g.sup(0).map((h) => h[0]), g.ps[0].hand.includes(Q)]);
    }
    return r;
  },
  // Ghostly Warning und Atta: „in spite of any negative status effects" gilt auch für Blinded und Androphobia — der zurückkehrende Spell darf gegnerische Ziele wählen
  geistGeblendet: async () => {
    const r = [], B = 'Burning Finger', A = 'Atta, Speaker of Desires';
    for (const st of [null, 'blinded', 'androphobia']) {
      const g = await game({ hand: ['Ghostly Warning'], heroes: [{ abil: [MA] }] }, { hand: [B], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      await g.play(1, B, { hero: 0 }); await g.end(); if (st) g.ps[1].heroes[0].statuses[st] = { appliedTurn: 4, appliedBy: 0, permanent: true }; await g.end();
      const p = g.find(/Burning Finger \|/).at(-1); r.push([st, p.ids.filter((i) => i.startsWith('hero-0')).length, g.ps.map((s) => s.heroes.filter((h) => h.hp < h.maxHp).length)]);
    }
    const g = await game({ hand: ['Magnetic Glove'], deck: [B], heroes: [{ name: A, abil: [DM] }] }, {}, { phase: 2 });
    g.on(/Magnetic Glove/, B, { kind: 'cardGallery' }); await g.play(0, 'Magnetic Glove'); await g.end(); g.ps[0].heroes[0].statuses.blinded = { appliedTurn: 4, appliedBy: 1, permanent: true }; await g.end(); r.push([A, g.find(/Burning Finger \|/).at(-1)?.ids.filter((i) => i.startsWith('hero-1')).length]);
    return r;
  },
  // „You may then immediately …" bleibt ablehnbar, auch wenn der Spell erzwungen gewirkt wird (Time Distortion, Ghostly Warning): Finders Keepers, Spider Dance
  freiwilligBleibt: async () => {
    const r = [];
    for (const [karte, x] of [['Finders Keepers', {}], ['Spider Dance', { hand: ['Time Distortion', 'Diamond Spider'], heroes: [{ abil: [MA, SM], sup: ['Jumper Spider'] }], deck: ['Spider Dance', 'Booby Trap', BIRD] }]]) {
      const g = await game({ hand: ['Time Distortion'], deck: [karte, BIRD, 'Heal'], heroes: [{ abil: [MA, SM] }], ...x }, { deck: [BIRD, 'Heal', 'Fireball'] }, { phase: 3 });
      g.on(/Time Distortion/, karte, { kind: 'cardGallery' }); g.on(/./, 'no', { kind: 'heroAction', always: true }); await g.play(0, 'Time Distortion', { hero: 0 });
      r.push([karte, g.prompts.filter((p) => p.kind === 'heroAction').map((p) => [p.title, p.cancellable])]);
    }
    return r;
  },
  // Omikron: Dauerwirkungen seiner Illusion gelten, sobald die Negation endet (Royal Corgi: Handlimit 10, Doomed Town Guard: Schutzschirm)
  illusionDauer: async () => {
    const r = [], O = 'Omikron, the Faceless Illusionist';
    const g = await game({ hand: Array(6).fill(BIRD), heroes: [{ name: O }] }, {}, { phase: 2, def: 'no' }), limit = [];
    g.on(/Omikron/, 'Royal Corgi', { kind: 'cardGallery' }); await g.heroFx(0, 0);
    for (let k = 0; k < 2; k++) { for (let i = 0; i < 6; i++) g.give(0, BIRD); await g.end(); limit.push(g.ps[0].hand.length); await g.end(); }
    r.push(limit);
    const h = await game({ heroes: [{ name: O, sup: ['', BIRD] }] }, {}, { phase: 2, def: 'no' });
    h.on(/Omikron/, 'Doomed Town Guard', { kind: 'cardGallery' }); await h.heroFx(0, 0); const t = () => [!!h.inst(0, 0, 0)?.counters.negated, !!h.inst(0, 0, 0)?.counters.forcesTargeting]; r.push(t()); await h.end(); await h.end(); r.push(t());
    return r;
  },
  // Frolake: unter einer Hand- oder Ziehsperre (Navigation 1/2) sagt die Frage, dass gerade nicht gezogen wird
  frolakeSperre: async () => {
    const r = [];
    for (const nav of [true, false]) {
      const g = await game({ hand: [BIRD, BIRD, 'Heal', 'Heal'], deck: ['Fireball'], heroes: [{ abil: [['Navigation', 'Navigation']], sup: ['Frolake'] }] }, {}, { phase: 2, def: 'no' });
      g.on(/Navigation/, BIRD, { kind: 'forceDiscard', always: true }); g.on(/Navigation/, 'Fireball', { kind: 'cardGallery' }); if (nav) await g.freeAbility(0, 0, 0);
      await g.end(); r.push(g.find(/Frolake/)[0]?.msg);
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
