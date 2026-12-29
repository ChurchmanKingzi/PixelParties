'use strict';
// Hilfsprozess zu `darion-zone.test.js` (kein eigener Test): Karten, die mit den Artifacts in Darions gemeinsamer Zone umgehen (Fehlermeldung 29.12.2026: Scepter of The Empress, Fern, the Liberated Fairy).
const { game, out, errs } = require('./partie.spielweg.js');
const D = 'Darion, the Blood-Crazy Groundskeeper', SC = 'Scepter of The Empress', CAP = 'Cap of The Fool', F = 'Fern, the Liberated Fairy', FS = 'Fern, the Ship Slave';
const VS = 'Vampiric Sword', SK = 'Slippery Skates', ST = 'Staff of The Magician';
const waehle = (...namen) => { const l = [...namen]; return (ep) => { const n = l.shift(); const i = n && ep.instances.find(x => x.name === n); return i ? { instId: i.instId } : {}; }; };

/** Scepter aktivieren, der Spieler klickt Darions Platz und meint die Cap: [ging, angebotene Karten, gezogen]. */
const scepter = async (sup, geg = {}) => {
  const g = await game({ deck: ['Bird', 'Bird', 'Bird', 'Bird'], ...geg, heroes: [{ name: D, sup: [sup] }, ...(geg.heroes || [])] }, {}, { phase: 2 });
  g.ps[0].hand = ['Heal', 'Beer', 'Bird']; let bot = null;
  g.on(/Scepter/, ['equip-0-0-0'], { kind: 'target' }); g.on(/./, (ep) => { bot = ep.instances.map(i => i.name); return waehle(CAP)(ep); }, { kind: 'instancePick' });
  const e = g.e.getActivatableEquips(0).find(x => x.cardName === SC);
  return [e.canActivate, await g.equip(0, 0, 0, { instId: e.instId }), bot, g.ps[0].hand.length - 3];
};
/** Aufstieg zu Fern: der Preis liegt (auch) in Darions Zone. */
const aufstieg = async (heroes, regeln) => {
  const g = await game({ heroes: [{ name: FS }, ...heroes] }, {}, { phase: 2 }); g.give(0, F); regeln(g);
  const geht = require('../cards/effects/fern-the-liberated-fairy.js').ascensionCondition(g.gs, 0, 0, g.e, 0);
  await g.run(g.e.performAscension(0, 0, F, g.ps[0].hand.indexOf(F))); await g.settle();
  return [geht, g.ps[0].heroes[0].name, [...g.ps[0].discardPile].sort(), g.sup(0).flat().filter(Boolean)];
};

const SZENEN = {
  scepterVorn: () => scepter([SC, CAP, ST, VS]),
  scepterMitte: () => scepter([VS, SC, CAP, ST]),
  // Darions Artifacts UND eines an einem anderen Hero: beide Plätze stehen zur Wahl
  scepterZwei: async () => { const g = await game({ deck: Array(4).fill('Bird'), heroes: [{ name: D, sup: [[SC, CAP, VS]] }, { sup: ['Pocket Catapult', ST] }] }, {}, { phase: 2 }); g.ps[0].hand = ['Heal', 'Beer', 'Bird'];
    const e = g.e.getActivatableEquips(0).find(x => x.cardName === SC); g.on(/Scepter/, null, { kind: 'target' }); await g.equip(0, 0, 0, { instId: e.instId }); return g.prompts.find(p => p.title === SC).ids; },
  // Fern legt sich zu den Artifacts dazu und löst sich wieder, die übrigen bleiben liegen und wirken
  fernAnlegen: async () => { const g = await game({ heroes: [{ name: F }, { name: D, sup: [[VS, SK]] }, null] }, {}, { phase: 2 }); const r = [await g.heroFx(0, 0), g.sup(0)[1]]; await g.end(); await g.end();
    return [...r, await g.heroFx(0, 1), g.ps[0].heroes[0].name, g.sup(0)[1], g.e.getActivatableEquips(0).map(x => x.cardName)]; },
  fernLeer: async () => { const g = await game({ hand: [SK], heroes: [{ name: F }, { name: D }, null] }, {}, { phase: 2 }); g.ps[0].gold = 20; await g.heroFx(0, 0); await g.play(0, SK, { hero: 1, slot: 0 }); return g.sup(0)[1]; },
  // Aufstieg: drei Artifacts an Darion; ein Platz mit mehr als drei; zwei an Darion und eines woanders; aus dem Stapel zu wenig genommen → der Rest wird nachgefragt; Abbruch kostet nichts
  aufDrei: () => aufstieg([{ name: D, sup: [[VS, SK, CAP]] }], (g) => { g.on(/^Fern/, ['equip-0-1-0'], { kind: 'target' }); g.on(/./, waehle(VS, SK, CAP), { kind: 'instancePick', always: true }); }),
  aufVier: () => aufstieg([{ name: D, sup: [[VS, SK, CAP, ST]] }], (g) => { g.on(/^Fern/, ['equip-0-1-0'], { kind: 'target' }); g.on(/./, waehle(ST, VS, CAP), { kind: 'instancePick', always: true }); }),
  aufGemischt: () => aufstieg([{ name: D, sup: [[VS, SK]] }, { sup: [CAP] }], (g) => { g.on(/^Fern/, ['equip-0-1-0', 'equip-0-2-0'], { kind: 'target' }); g.on(/./, waehle(VS, SK), { kind: 'instancePick', always: true }); }),
  aufRest: () => aufstieg([{ name: D, sup: [[VS, SK, ST]] }, { sup: [CAP] }], (g) => { g.on(/^Fern/, ['equip-0-1-0'], { kind: 'target' }); g.on(/^Fern/, ['equip-0-2-0', 'equip-0-1-0'], { kind: 'target' }); g.on(/./, waehle(VS, null, ST), { kind: 'instancePick', always: true }); }),
  aufAbbruch: () => aufstieg([{ name: D, sup: [[VS, SK, CAP]] }], (g) => g.on(/^Fern/, null, { kind: 'target' })),
  aufZwei: () => aufstieg([{ name: D, sup: [[VS, SK]] }], () => {}),
  // ohne Darion unverändert
  aufNormal: () => aufstieg([{ sup: [VS, SK, CAP] }], (g) => g.on(/^Fern/, ['equip-0-1-0', 'equip-0-1-1', 'equip-0-1-2'], { kind: 'target' })),
};

(async () => {
  const nur = process.argv.slice(2), R = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { R[k] = await f(); if (errs.length) R[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { R[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(R[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(R));
  process.exit(0);
})();
