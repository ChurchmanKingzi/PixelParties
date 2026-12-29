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

const A9 = ['Fighting', 'Destruction Magic', 'Magic Arts'].map(x => [x, x, x]), EDGE = 'Cloak of Edge', REINS = 'Reins of The Chariot', LU = ['Lunatic Cycle - Half Moon', 'Lunatic Cycle - Full Moon', 'Lunatic Cycle - New Moon'];
/** Eine Karte wählt aus Darions Zone (Seite `s`, Hero `h`): die gemeinte ist `ziel`. */
const wahl = async (a, b, phase, tun, ziel, s, h) => {
  const g = await game(a, b, { phase }); let bot = null; const platz = `equip-${s}-${h}-0`;
  g.on(/./, (pt) => (pt.validTargets.some(t => t.id === platz && !t.ineligible && t.cardName) ? [platz] : undefined) || [pt.validTargets.find(t => !t.ineligible).id], { kind: 'target', always: true });
  g.on(/./, (ep) => { bot = bot || ep.instances.map(i => i.name); return waehle(ziel)(ep); }, { kind: 'instancePick', always: true });
  await tun(g); await g.settle(); return [bot, g.sup(s)[h][0]];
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

  // ── Sweep über alle Artifacts und alle Karten, die welche wählen (29.12.2026) ── [gefragt, angebotene Karten des Stapels, was von Darions Zone übrig ist]
  armsTrade: () => wahl({ hand: ['Arms Trade'], heroes: [{ abil: A9 }, { name: D, sup: [[SK, VS, ST]] }, null] }, {}, 3, (g) => g.play(0, 'Arms Trade', { hero: 0 }), VS, 0, 1),
  fridge: () => wahl({ hand: ['Slippery Fridge'], heroes: [{ name: D, sup: [[SK, EDGE, ST]] }, {}, null] }, {}, 2, (g) => g.play(0, 'Slippery Fridge'), ST, 0, 0),
  javelin: () => wahl({ hand: ['Javelin Throw'], heroes: [{ name: D, sup: [[SK, VS, ST]] }, null, null] }, {}, 2, (g) => g.play(0, 'Javelin Throw'), VS, 0, 0),
  lunarEclipse: () => wahl({ hand: ['Fireball'], heroes: [{ abil: A9 }, null, null] }, { heroes: [{ name: D, sup: [LU], abil: A9, sur: 'Lunar Eclipse' }, null, null] }, 3, (g) => g.play(0, 'Fireball', { hero: 0 }), LU[1], 1, 0),
  pests: () => wahl({ hand: [CAP], heroes: [{ name: D, sup: [[SK, VS, ST]] }, {}, null] }, { heroes: [{ sur: 'Afflicted Pests', abil: [['Summoning Magic']] }, null, null] }, 2, (g) => g.play(0, CAP, { hero: 1, slot: 0 }), VS, 0, 0),
  // Reins of The Chariot: drei verschiedene Karten aus derselben Zone
  reins: async () => { const g = await game({ deck: Array(5).fill('Bird'), heroes: [{ name: D, sup: [[REINS, SK, ST, VS]] }, null, null] }, {}, { phase: 2 }); g.ps[0].hand = Array(7).fill('Heal');
    g.on(/Reins/, ['equip-0-0-0'], { kind: 'target', always: true }); g.on(/./, waehle(SK, ST, VS), { kind: 'instancePick', always: true });
    const e = g.e.getActivatableEquips(0).find(x => x.cardName === REINS); await g.equip(0, 0, 0, { instId: e.instId }); return [g.sup(0)[0], g.ps[0].hand.length]; },
  // Shishi: drei Karten aus EINER Zone anbieten; der Gegner wählt unter genau diesen dreien
  shishi: async () => { const g = await game({ hand: ['Heal'], heroes: [{ name: 'Tri Fecta, the Puppet Master', sup: ['Destructive Puppet Shishi'] }, null, null] }, { heroes: [{ name: D, sup: [[SK, EDGE, VS, ST, CAP]] }, null, null] }, { phase: 2 }); const bot = [];
    g.on(/Shishi/, ['equip-1-0-0'], { kind: 'target', always: true }); const w = waehle(SK, VS, ST, VS); g.on(/./, (ep) => { bot.push(ep.instances.map(i => i.name)); return w(ep); }, { kind: 'instancePick', always: true });
    await g.creature(0, 0, 0); return [bot.at(-1), g.sup(1)[0][0]]; },
  // Tempeste Moana: ein Artifact, das als Creature zählt, liegt mitten in Darions Zone — die Skates verschieben genau dieses
  skatesMoana: async () => { const g = await game({ hand: [ST], heroes: [{ name: 'Tempeste Moana, the Rain Singer' }, { name: D, sup: [[CAP, SK]] }, {}] }, {}, { phase: 2 }); await g.play(0, ST, { hero: 1, slot: 0 });
    let bot = null; g.on(/Skates/, (ep) => { bot = ep.creatures.map(c => c.name); const z = ep.destZones[0]; return { creatureSlot: 0, destHeroIdx: z.heroIdx, destSlot: z.slotIdx }; }, { kind: 'skatesMove' });
    const e = g.e.getActivatableEquips(0).find(x => x.cardName === SK); await g.equip(0, 1, 0, { instId: e.instId }); return [bot, g.sup(0)[0][0], g.sup(0)[1][0]]; },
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
