'use strict';
// Hilfsprozess zu `around-world-1-3.test.js` (kein eigener Test): Entscheidungen des Spielgestalters vom 23.12.2026 in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const { ushabtiBeschwoerbar } = require('../cards/effects/_summon-eligibility.js');
const x3 = (s) => [s, s, s];
const NR = 'No Retreat!';
const fragen = (g, titel, p) => g.prompts.filter(q => (q.title || '').startsWith(titel) && (p === undefined || q.pi === p)).length;
const waehle = (g, titel, namen, p) => g.on(titel, (pr) => ({ selectedCards: (pr.eligibleIndices || []).filter(i => namen.includes(g.ps[p].hand[i])).slice(0, namen.length).map(i => ({ handIndex: i, cardName: g.ps[p].hand[i] })) }), { kind: 'handPick' });
const WAECHTER = { hand: [NR], heroes: [{ abil: [x3('Decay Magic')] }] };
const KAMPF = [x3('Fighting'), x3('Destruction Magic')];

// Der Träger von `karte` führt eine Aktion aus und mischt zwei Tea zurück: [Fragen von No Retreat!, Mischungen (Kartenzahl), No Retreat! in der Ablage, Auslösungen], dazu die Auslösungen nach einer zweiten Aktion im selben Zug
const traeger = async (karte, antwort) => {
  const g = await game({ hand: ['Quick Attack', 'Fireball', 'Tea', 'Tea'], rawDeck: Array(20).fill('Bird'), heroes: [{ abil: KAMPF, sup: [karte] }] }, WAECHTER, { phase: 3 });
  waehle(g, new RegExp(karte), ['Tea', 'Tea'], 0); g.on(/No Retreat!/, antwort); g.on(/^(Quick|Fireball)/, 'hero-1-0');
  await g.play(0, 'Quick Attack'); await g.settle();
  const erste = [fragen(g, NR, 1), g.log(/stormblade_cycle|lunatic_crescent_cycle/).map(l => l.returned), g.ps[1].discardPile.includes(NR), fragen(g, karte, 0)];
  g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = [];   // eine zweite Aktion im selben Zug
  await g.play(0, 'Fireball'); await g.settle();
  return [...erste, fragen(g, karte, 0)];
};

const SZENEN = {
  klingeNegiert: () => traeger('The Stormblade', 'yes'),
  klingeOffen: () => traeger('The Stormblade', 'no'),
  mondNegiert: () => traeger('Lunatic Cycle - Crescent Moon', 'yes'),
  mondOffen: () => traeger('Lunatic Cycle - Crescent Moon', 'no'),
  // Der Treffer-Zyklus mischt die Hand des Getroffenen: kein Fall für No Retreat!
  klingeTreffer: async () => {
    const g = await game({ hand: ['Quick Attack', NR, 'Tea'], deck: Array(12).fill('Bird'), heroes: [{ abil: [x3('Fighting'), x3('Decay Magic')] }] }, { heroes: [{ sup: ['The Stormblade'] }] }, { phase: 3 });
    g.on(/^Quick/, 'hero-1-0'); g.on(/No Retreat!/, 'yes'); await g.play(0, 'Quick Attack'); await g.settle();
    return [fragen(g, NR), g.log(/stormblade_cycle/).map(l => l.returned)];
  },
  orphy: async () => {
    const O = 'Bonded Companion Orphy';
    const g = await game({ hand: ['Tea', 'Tea'], deck: Array(12).fill('Bird'), heroes: [{ abil: [['Creativity']], sup: [O] }] }, WAECHTER, { phase: 2 });
    waehle(g, /Orphy/, ['Tea', 'Tea'], 0); g.on(/No Retreat!/, 'yes');
    await g.run(g.e.actionDrawCards(0, 1, { source: 'x' })); await g.settle();
    return [fragen(g, NR, 1), [...g.ps[0].hand].sort()];
  },
  luna: async () => {
    const g = await game({ discard: ['Bird', 'Skeleton Archer'], heroes: [{ sup: ['Priest of Luna'] }] }, WAECHTER, { phase: 2 });
    g.on(/Priest of Luna/, 'yes', { kind: 'confirm' }); g.on(/Priest of Luna/, 'hero-1-1', { kind: 'target' }); g.on(/No Retreat!/, 'yes');
    await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.ps[0].heroes[1], 50, 'other')); await g.settle();
    return [fragen(g, NR, 1), !!g.ps[1].heroes[1].statuses?.burned, g.ps[0].discardPile.length];
  },
  // Weathercock: das Zurückmischen ist der Preis (bezahlt), der Schutz entfällt.
  weathercock: async () => {
    const W = 'Future Tech Weathercock';
    const g = await game({ discard: [W], heroes: [{ sup: [W] }] }, { ...WAECHTER, hand: [NR, 'Flame Avalanche'], heroes: [{ abil: [x3('Decay Magic'), x3('Destruction Magic')] }] }, { phase: 3, active: 1 });
    g.on(/Weathercock/, 'yes'); g.on(/No Retreat!/, 'yes'); await g.play(1, 'Flame Avalanche'); await g.settle();
    return [fragen(g, W, 0), fragen(g, NR, 1), g.ps[0].discardPile, g.ps[0].heroes[0].hp < 400];
  },
  // Ushabti: Hero mit negierten Abilities beschwört nicht (auch keine Stufe-0-Creature), einer mit nur negiertem Effekt schon.
  ushabti: async () => {
    const r = [];
    for (const st of [{}, { negated: { appliedTurn: 4, duration: 3, effectOnly: true } }, { negated: { appliedTurn: 4, duration: 3 } }]) {
      const g = await game({ heroes: [{ st, abil: [x3('Summoning Magic')] }] }, {}, { phase: 2 });
      const i = g.e._trackCard('Bird', 0, 'surprise', 0, 0); Object.assign(i, { ushabtiPlaced: true, ushabtiTurn: 3, ushabtiSide: 0 }); g.ps[0].surpriseZones[0] = ['Bird'];
      r.push(!!ushabtiBeschwoerbar(g.e, 0, 0, 0));
    }
    return r;
  },
  // Soul Shard Sah ahmt Sleeping Beauty nach: Hero-Wahl, Band, sichtbares Verpuffen — und beim Tod kein Schaden.
  sah: async () => {
    const g = await game({ discard: ['Soul Shard Sah', 'Sleeping Beauty'], heroes: [{ abil: [x3('Summoning Magic'), x3('Necromancy')] }] }, {}, { phase: 2 });
    g.on(/Necromancy/, 'Soul Shard Sah'); g.on(/Soul Shard Sah/, ['Sleeping Beauty']); g.on(/Sleeping Beauty/, 'hero-0-1', { kind: 'target' });
    await g.freeAbility(0, 0, 1); await g.settle();
    const i = g.e.cardInstances.find(x => x.name === 'Soul Shard Sah' && x.zone === 'support');
    const band = g.events[0].filter(e => e[0] === 'play_tether_animation').map(e => [e[1].targetOwner, e[1].targetHeroIdx]);
    const verpufft = g.events[0].filter(e => e[0] === 'card_reveal' && e[1].fizzled).map(e => e[1].cardName);
    const gebunden = '_linkedHeroIdx' in (i?.counters || {});
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: 0 }, i)); await g.settle();
    return [fragen(g, 'Sleeping Beauty'), band, verpufft, gebunden, g.ps[0].heroes[1].hp];
  },
  // Gestohlene Karten gehen immer in die Ablage ihres ursprünglichen Besitzers.
  gestohlen: async () => {
    const g = await game({ heroes: [{ sup: ['Bird'] }, {}] }, { heroes: [{}, {}] }, { phase: 2 });
    const i = g.inst(0, 0, 0); await g.run(g.e.actionStealCreature(1, i, { sourceName: 'x', permanent: true })); await g.settle();
    const drueben = g.e.kontrolleurVon(i); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: 0 }, i)); await g.settle();
    return [drueben, g.ps[0].discardPile, g.ps[1].discardPile];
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
