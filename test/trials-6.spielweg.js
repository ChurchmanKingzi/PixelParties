'use strict';
// Hilfsprozess zu `trials-6.test.js` (kein eigener Test): vier Entscheidungen zu „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const { temporaereKontrolle } = require('../cards/effects/_charm-shared.js');
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());

const SZENEN = {
  // Biomancy Token: Level = Biomancy-Stufe − 1; das Token von Biomancy 1 zählt für Splashy und Shiny Slime als Level-0-Creature
  tokenStufe: async () => {
    const r = [];
    for (const k of ['Splashy Slime', 'Shiny Slime']) for (const stufe of [0, 1, 2, 3]) { const g = await game({ hand: [k], heroes: [{ abil: [SM] }, {}] }, {}, { phase: 3 });
      if (stufe) await g.run(require('../cards/effects/_biomancy-shared').placeBiomancyToken(g.e, 0, 1, 'Elixir of Rage', stufe, { sourceName: 'Biomancy' }));
      const i = g.inst(0, 1, 0), gold = g.ps[0].gold, hand = g.ps[0].hand.length; await g.play(0, k, { hero: 0 }); r.push([i ? g.e.kreaturLevelJetzt(i) : '', g.ps[0].gold - gold, g.ps[0].hand.length - hand]); }
    return r;
  },
  // Create Secret Room: wer den Hero dauerhaft übernimmt, sieht die Karte und bekommt sie statt des Einsetzenden angeboten; zeitweise Kontrolle gibt nichts davon
  raum: async () => {
    const r = [], C = 'Create Secret Room';
    for (const [art, karte, wahl] of [['dauerhaft', BIRD, 'hand'], ['dauerhaft', 'Booby Trap', 'activate'], ['zeitweise', BIRD, 'hand'], ['zurueck', BIRD, 'hand']]) {
      const g = await game({ hand: [C, 'Quick Attack'], deck: [karte], heroes: [{ abil: [MA, DM, ['Trapping', 'Trapping', 'Trapping']] }, { abil: [KF] }] }, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { phase: 2 });
      g.on(/Create Secret Room/, { cardName: karte, source: 'deck' }, { kind: 'cardGallery' }); await g.play(0, C, { hero: 0 });
      if (art === 'zeitweise') await g.run(temporaereKontrolle(g.e, { controllerPi: 1, ownerPi: 0, heroIdx: 0, sourceName: 'x', marker: 'ohneSchutz' })); else await klau(g, 1, 0, 0);
      if (art === 'zurueck') { await g.run(g.e.actionReturnHeroControl(0, 0, {})); await g.end(); await g.phase(3); } else await g.phase(3);
      g.e.sync(); await g.settle(); const sicht = g.state[1].players[0].surpriseZones[0][0]; const wer = art === 'zurueck' ? 1 : 0;
      g.on(/Quick Attack/, ['hero-0-0'], { p: wer, kind: 'target' }); g.on(/^Create Secret Room/, { optionId: wahl }, { always: true }); await g.play(wer, 'Quick Attack', { hero: art === 'zurueck' ? 0 : 1 });
      const frage = g.find(/^Create Secret Room/).filter(x => x.kind !== 'cardGallery').map(x => x.pi), hand = g.ps.map(p => p.hand.includes(karte));
      if (hand[1]) await g.run(g.e.actionDiscardHandCard(1, karte, g.ps[1].hand.indexOf(karte), { source: 'x' }));
      r.push([art, karte, sicht, frage, hand, g.ps[0].surpriseZones[0].length, g.ps.map(p => p.discardPile.includes(karte)), g.hp(0, 0), g.hp(0, 1)]); }
    return r;
  },
  // Future Tech Escape Device: ein Hero, der vor der Karte schon geschützt ist, wird nicht mehr angeboten
  ausweg: async () => {
    const r = [], F = 'Future Tech Escape Device';
    for (const [helden, erst] of [[1, 'yes'], [1, 'no'], [2, 'yes']]) { const g = await game({ hand: ['Flame Avalanche'], heroes: [{ abil: [DM] }] }, { hand: ['Accidental Dodge', F], discard: x3(F), gold: 20, heroes: [{ abil: [x3('Luck'), KF] }, helden > 1 ? {} : null, null] }, { phase: 3 });
      g.on(/Accidental Dodge/, erst === 'yes' ? 'yes' : { confirmed: false, cancelled: true }, { p: 1, always: true }); g.on(/Escape Device/, 'yes', { p: 1, always: true });
      await g.play(0, 'Flame Avalanche', { hero: 0 }); r.push([helden, erst, zahl(g, /Accidental Dodge/), zahl(g, /Escape Device/), g.hp(1, 0), helden > 1 ? g.hp(1, 1) : '']); }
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
