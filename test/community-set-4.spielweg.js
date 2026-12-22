'use strict';
// Hilfsprozess zu `community-set-4.test.js` (kein eigener Test): behobene mittlere Fehler des Community-Sets, gespielt als kleine Partien (`partie.spielweg.js`).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const PB = 'Pawn of Kings [B]', NB = 'Knight of Kings [B]', RB = 'Rook of Kings [B]', QB = 'Queen of Kings [B]', BB = 'Bishop of Kings [B]', BO = 'Board of Kings';
const AN = 'Analyzer from the Cosmic Depths', GA = 'Gatherer from the Cosmic Depths', LF = 'Life-Searcher from the Cosmic Depths', AR = 'Arrival from the Cosmic Depths', CD = 'The Cosmic Depths', IT = 'Invader Token';
const KENT = 'Kent, the Indebted Apprentice', MP = 'Debt-O-Tron Model Missing Parts', LS = 'Debt-O-Tron Model Loan Shredder';
const toeten = (g, von, p, h, s) => g.run(g.e.actionDestroyCard({ name: 'x', owner: von, heroIdx: 0 }, g.inst(p, h, s), { fireCreatureDeath: true }));

const SZENEN = {
  // Sorins Attacks berühren nur blutende Ziele — auch Betäubung und Kontrollwechsel nicht.
  sorin: async () => {
    const st = { bleeding: { appliedTurn: 4, appliedBy: 0, stacks: 1, permanent: true } };
    const hh = async (h) => { const g = await game({ hand: ['Heavy Hit'], gold: 99, heroes: [{ name: 'Sorin, the Warden of Blood Rock', abil: [FI] }] }, { heroes: [h] }, { phase: 3 }); g.on(/./, 'hero-1-0', { kind: 'target', always: true });
      await g.play(0, 'Heavy Hit', { hero: 0 }); return !!g.ps[1].heroes[0].statuses?.stunned; };
    return { blutet: await hh({ st }), blutetNicht: await hh({}) };
  },
  // Bishop of Kings [B] überschreibt keine fremde Negierung: sie bleibt, wenn der Knight geht.
  bishop: async () => {
    const g = await game({ area: BO, heroes: [{ sup: [BB] }, { sup: ['', NB] }] }, { heroes: [{ st: { negated: { appliedTurn: 5, appliedBy: 0, expiresAtTurn: 9, expiresForPlayer: 0, effectOnly: true } } }] }, { phase: 3 });
    await g.settle(); const vor = g.ps[1].heroes.map(h => !!h.statuses?.negated); await toeten(g, 1, 0, 1, 1); await g.settle(); return { vor, nach: g.ps[1].heroes.map(h => !!h.statuses?.negated) };
  },
  // Queen of Kings [B] schützt alle, egal in welcher Reihenfolge der Flächenzauber die Kreaturen durchgeht.
  queen: async () => {
    const lauf = async (k, s) => { const g = await game({ hand: [k], heroes: [{ abil: [MA, DM, x3('Support Magic')] }, { abil: [DE, FI, SM] }] }, { heroes: [{ sup: s }] }, { phase: 3 }); await g.play(0, k);
      return s.map((n, i) => n === 'Bird' && g.e.isCreatureEffectSuppressed(g.inst(1, 0, i))).some(Boolean); };
    return { nz: [await lauf('Null Zone', [QB, 'Bird']), await lauf('Null Zone', ['Bird', QB])] };
  },
  // Rook of Kings [B] gegen Flächenschläge von Kreaturen.
  rook: async () => {
    const opp = { area: BO, heroes: [{ sup: [RB, '', 'Bishop of Kings [W]'] }, { sup: ['', 'Bird'] }, { sup: ['Bird'] }] }; const st = (g) => [sup(g, 1, 0)[0], sup(g, 1, 1)[1], sup(g, 1, 2)[0], g.hp(1, 0)];
    const a = await game({ heroes: [{ sup: ['Giant Exploding Skull'] }] }, opp); await a.creature(0, 0, 0);
    const b = await game({ heroes: [{ abil: [DM], sup: ['Cosmic Exploding Skull'] }] }, opp); await toeten(b, 1, 0, 0, 0);
    const c = await game({ heroes: [{ sup: ['Bomb Mite'] }] }, opp); await c.end();
    return { giant: st(a), cosmic: st(b), mite: st(c) };
  },
  // Trial of Dominance: ein Massentod, ein Doom Counter.
  trial: async () => {
    const g = await game({ area: 'Doom Clock', hand: ['Trial of Dominance'], heroes: [{ abil: [SM, DM, DE] }] }, { heroes: [{ sup: x3('Bird') }, { sup: ['Bird'] }] }, { phase: 3 }); await g.play(0, 'Trial of Dominance');
    return { uhr: g.e.cardInstances.filter(i => i.name === 'Doom Clock' && i.zone === 'area').map(i => i.counters.doom || 0)[0], weg: sup(g, 1, 0).join('') === '' };
  },
  // Pawn of Kings [B] schützt auch die Doom Clock, die er in die Zone des Gegners gespielt hat.
  pawnUhr: async () => {
    const g = await game({ area: BO, hand: ['Doom Prophecy'], deck: ['Doom Clock'], heroes: [{ abil: [DE, DM], sup: [PB] }] }, { hand: ['Cleansing of the Land'], heroes: [{}, { abil: [MA] }] }, { phase: 3 });
    g.on(/Prophecy/, { optionId: 'opp' }, { kind: 'optionPicker' }); await g.play(0, 'Doom Prophecy'); if (g.gs.activePlayer !== 1) await g.end(); await g.phase(3); g.on(/Cleansing/, () => ({ confirmed: true }), { always: true });
    await g.play(1, 'Cleansing of the Land', { hero: 1 }); return g.gs.areaZones[1][0] || null;
  },
  // Analyzer: ein Effekt des Gegners = ein Change Counter, auch bei mehreren Karten und bei Karten ohne Ziehen/Suchen.
  analyzer: async () => {
    const lauf = async (n, o = {}) => { const g = await game({ hand: ['Bird', 'Bird'], heroes: [{ sup: [AN] }] }, { hand: [n, 'Bird'], deck: ['Fireball', 'Cute Dog', 'Cute Bird', 'Heal', 'Bird'], discard: o.disc, heroes: [{ abil: [MA, x3('Thieving')] }] }, { active: 1, phase: DB[n].cardType === 'Spell' ? 3 : 2 });
      for (const r of o.on || []) g.on(...r); await g.play(1, n, { hero: 0 }); return g.inst(0, 0, 0).counters.changeCounter || 0; };
    return { mana: await lauf('Elixir of Mana', { disc: ['Fireball', 'Heal', 'Icebolt'], on: [[/Mana/, () => ({ selectedCards: ['Fireball', 'Heal', 'Icebolt'] }), { always: true }]] }), lampe: await lauf('Magic Lamp'), klau: await lauf('Secret Entrance') };
  },
  // Kent: nur Überziehen beim Ausgeben sperrt den Zug; sein Kredit gilt auch für Effektkosten.
  kent: async () => {
    const g = await game({ hand: ['Bird'], gold: -20, heroes: [{ name: KENT }, { sup: [LS] }] }); await g.creature(0, 1, 0); await g.phase(3); const aktion = await g.play(0, 'Bird', { hero: 1, slot: 1 }) !== false;
    const a = await game({ gold: 1, potions: ['Healing Potion'], heroes: [{ name: KENT }, { abil: [['Alchemy']] }] }); const alch = await a.freeAbility(0, 1, 0) !== false; return { aktion, alch, gold: a.ps[0].gold };
  },
  // Dajan: ein negiertes Artifact hat das Gratis-Recht verbraucht.
  dajan: async () => {
    const g = await game({ hand: ['Golden Apple', 'Golden Apple'], gold: 0, heroes: [{ name: 'Dajan, Conqueror of the Treasure Cave' }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [DE] }] }); await g.heroFx(0, 0);
    const vor = !!g.e.freeArtifactArmed(0); g.on(/Golden Apple/, 'hero-1-1', { always: true, p: 0 }); await g.play(0, 'Golden Apple'); return { vor, nach: !!g.e.freeArtifactArmed(0), negiert: !g.ps[1].hand.includes("The Master's Plan") };
  },
  // Toughness an Xalibur: stirbt der Träger, ist auch der Bonus auf die Höchst-HP weg.
  toughness: async () => {
    const g = await game({ hand: ['Xalibur', 'Toughness'] }); const h = g.ps[0].heroes[0], max = h.maxHp; await g.play(0, 'Xalibur', { hero: 0, slot: 0 }); await g.play(0, 'Toughness', { hero: 0, supportSlot: 1 });
    const mit = h.maxHp - max; await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 1 }, h, 9999, 'other')); await g.settle(); return { mit, nach: h.maxHp - max };
  },
  // The Cosmic Depths / Arrival: Mischsperre (Hatusbal), Decksperre (Knight of Kings [B]) und Aktionssperre (Kent im Minus) machen sie nicht benutzbar.
  tiefen: async () => {
    const lauf = async (p0, p1) => { const g = await game({ hand: ['Heal'], area: CD, deck: [AN, GA], ...p0, heroes: [{ abil: [SM] }, ...(p0.heroes || [])] }, p1); await g.area(0, 0, CD); return sup(g, 0, 0)[0]; };
    const KB = { area: BO, heroes: [{ sup: [NB, RB] }] }; const h = await game({ hand: [AR], deck: [AN, GA, LF], heroes: [{ abil: [SM] }] }, KB, { phase: 3 });
    return { frei: await lauf({}, {}), hatusbal: await lauf({}, { heroes: [{ name: 'Hatusbal, the Leader of Tusca' }] }), knight: await lauf({ }, KB), kent: await lauf({ gold: -20, heroes: [{ name: KENT }] }, {}), arrival: await h.play(0, AR, { hero: 0 }) };
  },
  // Missing Parts: beliebig viele pro Zug, jede Kopie einmal.
  missing: async () => {
    const g = await game({ hand: [MP, 'Bird'], gold: -10 }); await g.play(0, MP, { hero: 0, slot: 0 }); g.ps[0].hand = []; g.give(0, MP); g.give(0, 'Bird'); await g.play(0, MP, { hero: 0, slot: 1 });
    const h = await game({ gold: -10, heroes: [{ sup: [MP, MP] }] }); h.on(/Missing/, 'hero-1-0', { always: true }); const r = []; for (const s of [0, 1, 0]) r.push(await h.creature(0, 0, s) !== false); return { liegt: sup(g, 0, 0), r };
  },
  // Invader Token: die Strafe trifft auch Kreaturen auf der anderen Brettseite.
  token: async () => {
    const g = await game({}, { heroes: [{ sup: ['Bird', IT] }] }, { after: (h) => { h.ps[0].hand = []; } }); g.e.actionStealCreature(0, g.inst(1, 0, 0), { sourceName: 'Test', permanent: true }); g.e.sync();
    g.on(/Choose a target/, 'equip-1-0-0').on(/Invader/, 'equip-1-0-0', { kind: 'target' }); await g.end(); return g.hp(1, 0, 0);
  },
};

(async () => {
  const E = {}; const nur = process.argv.slice(2);
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
