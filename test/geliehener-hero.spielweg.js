'use strict';
// Hilfsprozess zu `geliehener-hero.test.js` (kein eigener Test): Beschwören mit einem übernommenen Hero der Gegnerspalte — Protokoll und Handstufen-Daten für den Client.
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const DM = 'Deepsea Monstrosity';
const szene = async () => {
  const g = await game({ hand: [DM, 'Quick Attack', 'Bird'], gold: 50 }, { heroes: [{ abil: [['Summoning Magic']] }] }, { phase: 3, after: (x) => { x.put(0, 0, 0, 'Deepsea Skeleton'); } });
  const h = g.ps[1].heroes[0]; h.statuses.charmed = { appliedBy: 0, abilitiesErlaubt: true }; h.charmedBy = 0; h.charmedFromOwner = 1; h.controlledBy = 0;
  return g;
};

const SZENEN = {
  protokoll: async () => { const g = await szene(); await g.play(0, 'Bird', { hero: 0, slot: 1, charmedOwner: 1 }); return [g.sup(1)[0], g.log(/creature_summoned/).map(l => [l.player, l.card, l.hero])]; },
  stufe: async () => {
    const g = await szene(); const ohne = await g.play(0, DM, { hero: 0, slot: 1, charmedOwner: 1 });
    const ps = g.ps[0]; ps._handLevelOffsetsTransient = { 0: -1 }; ps._handLevelOffsetHeroFilter = { 0: 0 }; ps._handLevelOffsetHeroSide = { 0: 1 }; await g.settle();
    const daten = [0, 1].map(i => g.state[i].players[0].handLevelOffsetHeroSide);   // nur der Handbesitzer erfährt die Brettseite
    return [ohne, daten, await g.play(0, DM, { hero: 0, slot: 1, charmedOwner: 1 }), g.sup(1)[0]];
  },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600), wert: E[k] }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
