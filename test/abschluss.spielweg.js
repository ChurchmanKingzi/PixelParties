'use strict';
// Hilfsprozess zu `abschluss.test.js` (kein eigener Test): Funde der Abschlussprüfung über den ganzen Kartenpool, als echte Partien (`partie.spielweg.js`).
const { game, out } = require('./partie.spielweg.js');
const erg = {}; const T = [];
const t = (n, f) => T.push([n, f]);

// Chosen Sacrifice normal ausgespielt: die alte Handinstanz blieb liegen und ließ sich endlos „aus der Hand" opfern (je 1 Karte oder 4 Gold).
t('chosenSacrifice', async () => {
  const g = await game({ hand: ['Chosen Sacrifice'], heroes: [{ sup: ['Infected Greatmaw', 'Bird'], abil: [['Summoning Magic']] }] }, {}, { phase: 3 });
  await g.play(0, 'Chosen Sacrifice', { hero: 0, slot: 2 });
  let ziele = null;
  g.on(/Greatmaw — Sac/, ep => { ziele = ep.validTargets.map(z => z.id); return 'equip-0-0-1'; });
  await g.creature(0, 0, 0);
  return { ziele, handInstanzen: g.e.cardInstances.filter(c => c.zone === 'hand' && c.name === 'Chosen Sacrifice').length };
});
// Zwei Kopien auf der Hand, eine ausgespielt: die andere bleibt opferbar, genau einmal.
t('chosenSacrificeZwei', async () => {
  const g = await game({ hand: ['Chosen Sacrifice', 'Chosen Sacrifice'], heroes: [{ sup: ['Infected Greatmaw', 'Bird'], abil: [['Summoning Magic']] }] }, {}, { phase: 3 });
  await g.play(0, 'Chosen Sacrifice', { hero: 0, slot: 2 });
  let ziele = null;
  g.on(/Greatmaw — Sac/, ep => { ziele = ep.validTargets.map(z => z.id); return ziele.find(z => /^hand/.test(z)); });
  await g.creature(0, 0, 0);
  return { ziele, hand: g.ps[0].hand.filter(n => n === 'Chosen Sacrifice').length, ablage: g.ps[0].discardPile };
});

(async () => {
  const nur = process.argv[2];
  for (const [n, f] of T) { if (nur && n !== nur) continue; try { erg[n] = await f(); } catch (e) { erg[n] = { fehler: String(e && e.stack) }; } }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
