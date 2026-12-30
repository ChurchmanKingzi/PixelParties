'use strict';
// Hilfsprozess zu `opfer-auftritt.test.js` (kein eigener Test): echte kleine Partien; mitgeschrieben wird, was beim Client ankommt: die Tafel (`play_sacrifice_summon`) und die Landung (`summon_effect`).
const { game, out, errs } = require('./partie.spielweg.js');
const SM = ['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], W = 'White Dragoneer', BIRD = 'Bird';
const mit = async (karte, sup, o = {}) => {
  const g = await game({ hand: [karte, ...(o.hand || [])], deck: o.deck || [], heroes: [{ name: 'Rubin, the Dragoneer Champion', abil: [SM], sup }, { abil: [SM], sup: o.sup2 }] }, { hand: [] }, { phase: o.phase ?? 3 });
  for (const r of o.on || []) g.on(...r);
  await g.play(0, karte, { hero: 0, slot: o.slot ?? 2 }); await g.settle();
  const spur = (i) => g.events[i].filter(([e]) => e === 'play_sacrifice_summon' || e === 'summon_effect').map(([e, d]) => e === 'summon_effect' ? (d.ohneSzene ? null : `landet ${d.cardName}`) : `tafel ${d.cardName} <- ${(d.opfer || []).join(' + ')}`).filter(Boolean);
  return { ich: spur(0), gegner: spur(1), feld: g.sup(0)[0], warn: g.warn };
};
const SZENEN = {
  blackThorn: () => mit('Black-Thorn Dragon', [W, null, null]),
  blueIce: () => mit('Blue-Ice Dragon', [BIRD, BIRD, null], { on: [[/Blue-Ice/, ['equip-0-0-0', 'equip-0-0-1'], { kind: 'target' }]] }),
  foresta: () => mit('Foresta, the Guard', [BIRD, BIRD, null], { on: [[/Foresta/, ['equip-0-0-0', 'equip-0-0-1'], { kind: 'target' }]] }),
  white: () => mit(W, ['Icy Dragonegg', null, null], { deck: ['Shimmering Dragonegg'], phase: 2 }),
  monster: () => mit('Suspicious Monster', [BIRD, null, null], { slot: 0, phase: 2 }),
  archer: () => mit('Archer of Teocuilatl', [BIRD, null, null], { slot: 0, phase: 2 }),
  rottweiler: async () => { const g = await game({ deck: ['Loyal Terrier', 'Loyal Bone Dog', 'Loyal Beagle'], heroes: [{ abil: [SM], sup: ['Loyal Rottweiler'] }] }, { hand: [] }, { phase: 2 }); await g.creature(0, 0, 0); return { ich: g.events[0].filter(([e]) => e === 'play_sacrifice_summon' || e === 'summon_effect').map(([e, d]) => e === 'summon_effect' ? 'landet' : `tafel <- ${d.opfer}`), feld: g.sup(0)[0], warn: g.warn }; },
  eiGottes: () => mit('The Egg of God', [BIRD, null, null], { phase: 2 }),
  ohneOpfer: () => mit(BIRD, [null, null, null]),
};
(async () => { const E = {}; for (const k in SZENEN) { try { errs.length = 0; E[k] = await SZENEN[k](); if (errs.length) E[k].errs = errs.slice(0, 2); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 400) }; } } out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0); })();
