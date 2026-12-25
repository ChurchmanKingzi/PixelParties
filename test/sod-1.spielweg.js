'use strict';
// Hilfsprozess zu `sod-1.test.js` (kein eigener Test): schwere Fehler aus PP SOD in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());

const X = '???, the Shapeshifter', L = 'Layn, Defender of Deri', LM = "Layn, Master of Deri's Relic", HA = 'Earth-Shattering Hammer, Relic of Deri', JEAN = 'Jean, the Pillaging Knight';
const held = (g, p = 0, h = 0) => { const x = g.ps[p].heroes[h]; return [x.name, x.hp, x.maxHp]; };
const stuetz = (g, p = 0, h = 0) => g.ps[p].supportZones[h].flat();

const SZENEN = {
  // ??? steigt als Layn auf: die neue Form bleibt; die angelegte Gestalt geht am Ende der Gegnerrunde in die Ablage (oder fällt vorher vom Brett)
  aufstieg: async () => {
    const r = [];
    for (const weg of [false, true]) { const g = await game({ hand: [L, HA, LM], discard: ['Cute Bird'], heroes: [{ name: X }] }, {}, { phase: 2 });
      g.on(/equip and trans/, L); await g.heroFx(0, 0); await g.play(0, HA, { hero: 0, slot: 1 }); await g.play(0, LM, { hero: 0 }); r.push([held(g), stuetz(g)]);
      if (weg) await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0))); else { while (g.gs.activePlayer === 0) await g.end(); await g.end(); }
      r.push([g.gs.turn, held(g), stuetz(g), g.ps[0].discardPile.includes(L), g.ps[0].heroes[0]._formStack]);
      const d = await g.run(g.e.performDescend(0, 0, {})); r.push([d.success, held(g)[0]]); }
    return r;
  },
  // Gegenprobe: ohne Aufstieg verwandelt er sich zurück
  ohneAufstieg: async () => {
    const g = await game({ hand: [L], heroes: [{ name: X }] }, {}, { phase: 2 }); g.on(/equip and trans/, L); await g.heroFx(0, 0); const v = held(g)[0];
    while (g.gs.activePlayer === 0) await g.end(); await g.end(); return [v, held(g)[0], stuetz(g), g.ps[0].discardPile.includes(L)];
  },
  // Jean: der Gegner darf zwei Kopien derselben Karte wählen — auch wenn das Deck nur noch aus ihnen besteht
  jean: async () => {
    const r = [];
    for (const [deck, wahl] of [[['Bird', 'Bluff', 'Bluff', 'Bluff'], null], [['Bird', 'Bluff', 'Duel', 'Duel', 'Duel'], ['Duel', 'Duel']], [['Bird', 'Bluff'], null]]) {
      const g = await game({ heroes: [{ name: JEAN, abil: [['Pillage']] }] }, { rawDeck: deck }, { phase: 2 }); if (wahl) g.on(/Jean/, wahl); await g.freeAbility(0, 0, 0);
      const p = g.find(/Jean/)[0]; r.push([p.ep.cards.map(c => c.name), p.ep.minSelect, g.ps[1].discardPile, [...g.ps[1].mainDeck].sort()]); }   // sortiert: nach der Suche wird gemischt
    return r;
  },
  // Raise the Minions: zwei gleichnamige Skeletons sind wählbar
  minions: async () => {
    const g = await game({ hand: ['Raise the Minions!'], discard: ['Skeleton Archer', 'Skeleton Archer', 'Skeleton Archer', 'Skeleton Archer'], heroes: [{ abil: [SM, DE] }] }, {}, { phase: 3 });
    g.on(/Raise the Minions/, ['Skeleton Archer', 'Skeleton Archer'], { kind: 'cardGalleryMulti' }); await g.play(0, 'Raise the Minions!', { hero: 0 });
    return [g.find(/Raise the Minions/).filter(p => p.kind === 'cardGalleryMulti').map(p => p.ep.cards.length), stuetz(g), g.ps[0].discardPile.filter(c => c === 'Skeleton Archer').length];
  },
  // Sparkfly Queen: Pflichtwahl des Gegners aus einem Deck mit nur einem Creature-Namen
  queen: async () => {
    const g = await game({ heroes: [{ sup: ['Sparkfly Queen', 'Sparkfly Worker'] }] }, { rawDeck: [BIRD, BIRD, BIRD] }, { phase: 2 });
    g.on(/Sparkfly Queen/, { optionId: 'attack-spell-creature' }, { kind: 'optionPicker' }); await g.creature(0, 0, 0);
    const p = g.find(/Sparkfly Queen/).filter(x => x.kind === 'cardGalleryMulti'); return [p.map(x => [x.ep.cards.length, x.ep.minSelect]), g.ps[0].hand.filter(c => c === BIRD).length];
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
