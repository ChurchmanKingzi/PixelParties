'use strict';
// Hilfsprozess zu `abschluss-n18.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Wird nur der Schaden verhindert (Storm Piano, Carris, Cheat Chair, Versteinerung, Little Lyta, Mary Crestmas), friert Icebolt den Hero trotzdem ein; Heavy Hit betäubt ihn
  nurSchadenHero: async () => {
    const r = [], K = { 'Storm Piano': { st: { damage_proof: { armedTurn: 4, appliedBy: 1 } } }, 'Cheat Chair': { st: { cheat_chair_guard: { appliedTurn: 5, appliedBy: 1 } } }, Carris: { name: 'Carris, the Time Keeper' },
      Stein: { st: { stunned: { appliedTurn: 4, appliedBy: 0, duration: 3, _petrified: true } } }, Lyta: { st: { charmed: { by: 1, nurSchadenSchutz: true, appliedTurn: 5 } } } };
    for (const k of Object.keys(K)) { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DE] }] }, { heroes: [K[k]] }, { phase: 3 }), hp = g.hp(1, 0); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Icebolt', { hero: 0 }); r.push([k, hp - g.hp(1, 0), !!g.ps[1].heroes[0].statuses.frozen]); }
    let g = await game({ hand: ['Heavy Hit'], heroes: [{ abil: [KF] }] }, { heroes: [K['Storm Piano']] }, { phase: 3 }); g.on(/Heavy/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0 }); r.push([g.hp(1, 0), !!g.ps[1].heroes[0].statuses.stunned]);
    g = await game({ hand: ['Icebolt', 'Heal'], heroes: [{ abil: [DE] }] }, { heroes: [{ name: 'Mary Crestmas' }] }, { phase: 3 }); g.ps[0]._handOriginals = { 1: { o: 1, n: 'Heal' } }; const i = g.e.cardInstances.find(c => c.zone === 'hand' && c.owner === 0 && c.name === 'Heal'); if (i) i.originalOwner = 1;
    g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push([zahl(g, /Mary/) > 0, g.hp(1, 0), !!g.ps[1].heroes[0].statuses.frozen]);
    return r;
  },
  // Dasselbe an Creatures: Diamond und Divine Gift of the Guardian negieren nur den Schaden, Icebolt friert die Creature ein
  nurSchadenCreature: async () => {
    const r = [];
    for (const [p, re] of [[{ heroes: [{ name: 'Diamond, the Keeper of Peace', sup: ['Royal Corgi'] }] }, /Diamond/], [{ hand: ['Divine Gift of the Guardian'], heroes: [{ abil: [SU, x3('Divinity')], sup: ['Royal Corgi'] }] }, /Guardian/]]) {
      const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DE] }] }, p, { phase: 3 }); g.on(/Icebolt/, 'equip-1-0-0', { kind: 'target' });
      await g.play(0, 'Icebolt', { hero: 0 }); r.push([zahl(g, re), g.hp(1, 0, 0), !!g.inst(1, 0, 0)?.counters.frozen]); }
    return r;
  },
  // Key holt ein vorher gestohlenes eigenes Artifact zurück: es bleibt die eigene Karte und geht später in die eigene Ablage (Equip und Artifact mit Zielwahl, beide Sitze)
  keyZurueck: async () => {
    const r = [], K = 'Key, the Cursed Thief', gift = () => ({ poisoned: { appliedTurn: 3, appliedBy: 1, stacks: 1 } });
    for (const s of [0, 1]) for (const [c, x] of [['Storm Piano', { hero: 0, slot: 0 }], ['Coffee', {}]]) {
      const A = { hand: [c], gold: 40, heroes: [{ name: K, st: gift() }] }, B = { gold: 40, heroes: [{ name: K, st: gift() }] }, g = await game(s ? B : A, s ? A : B, { active: s, phase: 2 });
      await g.play(s, c, x); const weg = g.ps[1 - s].hand.includes(c); await g.end(); await g.play(1 - s, c, x); const da = g.ps[s].hand.indexOf(c);
      await g.run(g.e.actionDiscardHandCard(s, c, da, { source: 'x' })); r.push([weg, da >= 0, g.ps[s].discardPile.includes(c), g.ps[1 - s].discardPile.includes(c)]); }
    return r;
  },
  // Saint Nicolas: auch eine per Effekt „as an additional Action" beschworene Creature kostet eine Potion (Necromancy, Elven Druid, Resilient Monkee, Pyramid of Schemers), ohne Potion geht sie nicht; Abbruch der Potionwahl kostet nichts
  nicolasZusatz: async () => {
    const r = [], P = 'Healing Potion', F = {
      Necromancy: [{ discard: [BIRD] }, { abil: [SM, ['Necromancy']] }, g => g.freeAbility(0, 0, 1)], Druid: [{ deck: ['Elven Forager'] }, { sup: ['Elven Druid'] }, g => g.creature(0, 0, 0)],
      Monkee: [{ discard: ['Resilient Monkee'] }, {}, async g => { await g.run(g.e.actionGainGold(0, 6, { name: 'x', owner: 0 })); return true; }], Pyramid: [{ discard: [BIRD], area: 'Pyramid of Schemers' }, {}, g => g.area(0, 0, 'Pyramid of Schemers')] };
    for (const k of Object.keys(F)) for (const n of [0, 1, 2]) { const [a, h, f] = F[k], g = await game({ hand: Array(n).fill(P), ...a, heroes: [{ name: NIC, abil: [SM], ...h }, null, null] }, {}, { phase: 2 }), vor = g.sup(0)[0].filter(Boolean).length;
      await f(g); r.push([k, n, g.sup(0)[0].filter(Boolean).length - vor, g.ps[1].hand.filter(c => c === P).length, g.ps[0].hand.filter(c => c === P).length]); }
    const g = await game({ hand: [P, P], discard: [BIRD], heroes: [{ name: NIC, abil: [SM, ['Necromancy']] }] }, {}, { phase: 2 }); g.on(/Saint Nicolas/, { cancelled: true }); await g.freeAbility(0, 0, 1); r.push([g.sup(0)[0][0], g.ps[0].discardPile, g.ps[0].hand.length]);
    await g.freeAbility(0, 0, 1); r.push([g.sup(0)[0][0], g.ps[1].hand]); return r;
  },
  // Kettenfrage: wer auf eine Reaktion antwortet, liest in der Frage auch deren Namen
  kettenFrage: async () => {
    const g = await game({ hand: ['Icebolt', 'Cute Camera'], heroes: [{ abil: [DE] }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [DE] }] }, { phase: 3 });
    await g.play(0, 'Icebolt', { hero: 0 }); return g.find(/was activated|in response to/).map(p => p.msg);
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
