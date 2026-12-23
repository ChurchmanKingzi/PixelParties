'use strict';
// Hilfsprozess zu `community-set-5.test.js` (kein eigener Test): behobene mittlere Fehler des Community-Sets, gespielt als kleine Partien (`partie.spielweg.js`).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const G = (n) => `Gigantisaur ${n}`;
const HEINZ = 'Future Tech Mecha Pilot Heinz', CAT = 'Pocket Catapult', TREX = G('King Trex');
const toeten = (g, von, p, h, s) => g.run(g.e.actionDestroyCard({ name: 'x', owner: von, heroIdx: 0 }, g.inst(p, h, s), { fireCreatureDeath: true }));
const FREMD = { heroOwner: 1, charmedOwner: 1 };
// Golden Apple: P0 kontrolliert den Helden 1 des Gegners.
const apfel = async (p0, p1 = {}) => { const g = await game({ ...p0, hand: ['Golden Apple', ...(p0.hand || [])] }, p1, { phase: 2 }); g.on(/Golden Apple/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Golden Apple'); await g.phase(3); return g; };

const SZENEN = {
  // Elven Druid, Elven Rider, Cute Hydra: ihre Beschwörung ist eine Zusatzaktion eines handlungsfähigen Helden (Berserk, Mission ohne Ladung sperren).
  elven: async () => {
    const EA = 'Elven Archer', sperre = (art) => (x) => { if (art === 'mission') { x.ps[0]._missionLockTurn = x.gs.turn; x.ps[0]._missionCharges = 0; } if (art === 'berserk') x.ps[0].heroes[0].statuses.berserked = { appliedTurn: 1 }; };
    const druid = async (art) => { const g = await game({ deck: [EA], heroes: [{ abil: [SM], sup: ['Elven Druid'] }] }, {}, { phase: 2, after: sperre(art) }); await g.creature(0, 0, 0); return sup(g, 0, 0)[1]; };
    const rider = async (art) => { const g = await game({ hand: ['Elven Rider'], heroes: [{ abil: [SM], sup: [EA] }] }, {}, { phase: 2, after: sperre(art) }); await toeten(g, 1, 0, 0, 0); await g.settle(); return sup(g, 0, 0)[0]; };
    return { druid: [await druid(), await druid('mission'), await druid('berserk')], rider: [await rider(), await rider('mission'), await rider('berserk')] };
  },
  // Hatusbal: [Karten im eigenen Deck/auf dem Brett geblieben, Bonuskarten] je nachdem, wer ihn kontrolliert.
  hatusbal: async () => {
    const HA = 'Hatusbal, the Leader of Tusca', ZA = 'Zamorin, the Spice Rajah', DM = x3('Decay Magic'), EA = 'Elven Archer';
    const je = async (f) => { const o = {}; for (const w of ['eigen', 'gegner']) o[w] = await f(w === 'eigen' ? HA : ZA, w === 'gegner' ? HA : ZA); return o; };
    const bonus = (g) => g.log(/hatusbal/).length;
    return {
      massRouting: await je(async (a, b) => { const g = await game({ hand: ['Mass Routing'], heroes: [{ abil: [MA, DM], sup: [EA, EA] }, a] }, { heroes: [{}, b] }, { phase: 3 }); const r = await g.play(0, 'Mass Routing', { hero: 0 }); return [r, sup(g, 0, 0).filter(Boolean).length, bonus(g)]; }),
      expedition: await je(async (a, b) => { const g = await game({ hand: ['Expedition'], heroes: [{ abil: [FI], sup: [EA, EA] }, a] }, { heroes: [{}, b] }, { phase: 3 }); g.on(/Expedition/, ['equip-0-0-0', 'equip-0-0-1']); const r = await g.play(0, 'Expedition', { hero: 0 }); return [r, sup(g, 0, 0).filter(Boolean).length, bonus(g)]; }),
      brainstorming: await je(async (a, b) => { const g = await game({ hand: ['Brainstorming'], discard: ['Bird', 'Bird', 'Bird', 'Bird'], heroes: [{ abil: [MA] }, a] }, { heroes: [{}, b] }, { phase: 3 }); return [await g.play(0, 'Brainstorming', { hero: 0 }), bonus(g)]; }),
      ghazma: await je(async (a, b) => { const g = await game({ deleted: [EA, EA, 'Bird'], heroes: ['Ghazma, the Worm Feeder', a] }, { heroes: [{}, b] }, { phase: 2 }); await g.end(); return [g.ps[0].deletedPile.length, bonus(g)]; }),
      escape: await je(async (a, b) => { const g = await game({ hand: ['Last Second Escape'], heroes: [{ abil: [MA, DM], sup: [EA, EA] }, a] }, { hand: ['Quick Attack'], heroes: [{ atk: 900, abil: [['Fighting']] }, b] }, { phase: 3, active: 1 }); g.on(/Quick/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); return [g.hp(0, 0), sup(g, 0, 0).filter(Boolean).length, bonus(g)]; }),
      // Der Gegner mischt: gesperrt, wenn der WIRKER Hatusbal kontrolliert.
      forgetting: await je(async (a, b) => { const g = await game({ hand: ['Divine Gift of Forgetting'], heroes: [{ abil: [MA, DM] }, a] }, { heroes: [{ abil: [['Fighting', 'Fighting']] }, b] }, { phase: 3 }); return [await g.play(0, 'Divine Gift of Forgetting', { hero: 0 }), bonus(g)]; }),
      marketeer: await je(async (a, b) => { const g = await game({ discard: ['Bird', 'Heal'], heroes: [{ sup: ['Black Marketeer'] }, a] }, { heroes: [{}, b] }, { phase: 2 }); await g.creature(0, 0, 0); return g.ps[0].discardPile.length; }),
      // Übernommen: der neue Kontrolleur darf mischen, der Besitzer nicht mehr.
      apfel: await (async () => { const g = await apfel({}, { heroes: [{}, HA] }); return [g.e.shuffleBackIntoOwnDeckBlocked(0), g.e.shuffleBackIntoOwnDeckBlocked(1)]; })(),
    };
  },
  // Loyals: Erstattung des Einmal-Limits, Zusatzaktion, Sperren, Negation vor dem On-Summon-Effekt.
  loyals: async () => {
    const OR = { name: 'Orthos, the Loyal Guard Dog', abil: [SM] }, LB = 'Loyal Beagle', LT = 'Loyal Terrier';
    const a = await game({ hand: [LB, LT, LT], heroes: [OR] }, {}, { phase: 3 }); a.on(/Orthos/, 'no', { kind: 'confirm' }); await a.play(0, LB, { hero: 0, slot: 0 }); const nein = Object.keys(a.gs.hoptUsed || {}).some(k => /orthos/.test(k));
    const b = await game({ hand: [LB, LT], heroes: [OR] }, {}, { phase: 3, after: (x) => { x.ps[0]._missionLockTurn = x.gs.turn; x.ps[0]._missionCharges = 1; } }); await b.play(0, LB, { hero: 0, slot: 0 });
    const shep = async (deck) => { const g = await game({ deck, heroes: [{ abil: [SM], sup: [LB, 'Loyal Shepherd'] }], hand: [LT] }, {}, { phase: 2, active: 1 }); await toeten(g, 1, 0, 0, 0); await g.settle(); return [sup(g, 0, 0)[0], sup(g, 0, 0)[2], !!g.inst(0, 0, 0)?.counters?.negated]; };
    const rott = async (lock) => { const g = await game({ deck: [LB], heroes: [{ abil: [SM], sup: ['Loyal Rottweiler'] }] }, {}, { phase: 2, after: (x) => { if (lock) x.ps[0].summonLocked = true; } }); await g.creature(0, 0, 0); return sup(g, 0, 0)[0]; };
    return { nein, mission: sup(b, 0, 0).filter(Boolean).length, shepherd: await shep(['Loyal Pinpom']), rottweiler: [await rott(), await rott(true)] };
  },
  // Greatmaw Shark opfert auch sich selbst; negiert ist das gemeinsame Limit verbraucht. Remora aus der Ablage: keine Sperre. Pyre Grill Master ebenso.
  greatmaw: async () => {
    const GS = 'Greatmaw Shark', GR = 'Greatmaw Remora'; const allein = async (n) => { const g = await game({ heroes: [{ abil: [SM], sup: [n] }] }, {}, { phase: 2 }); await g.creature(0, 0, 0); await g.settle(); return [sup(g, 0, 0)[0], g.ps[0].heroes[0].atk]; };
    const n = await game({ heroes: [{ abil: [SM], sup: [GS, GS, 'Bird'] }] }, { heroes: [{ abil: [FI], sur: 'Assault for Teocuilatl', sup: ['Bird', 'Bird', 'Bird'] }] }, { phase: 2 }); n.on(/Assault/, 'yes', { p: 1, kind: 'confirm' }); await n.creature(0, 0, 0);
    const r = await game({ hand: ['Reincarnation'], discard: [GR], heroes: [{ abil: [SM], sup: [GS] }, { abil: [x3('Decay Magic'), x3('Support Magic'), MA] }] }, {}, { phase: 3 }); await r.play(0, 'Reincarnation', { hero: 1 });
    return { shark: await allein(GS), grill: (await allein('Chaorc Pyre Grill Master'))[0], zweiter: await n.creature(0, 0, 1), remora: [sup(r, 0, 1)[0], r.find(/Remora can be summoned/).length, !!r.ps[0].summonLockExceptGreatmaw] };
  },
  // Skeleton Demon zählt jede Karte einmal, egal auf welchem Weg sie auf die Hand kommt.
  demon: async () => {
    const lauf = async (karte, x = {}, y = {}, o = {}, tun = null) => { const g = await game({ hand: [karte], gold: 40, ...x }, { heroes: [{ sup: ['Skeleton Demon'] }], ...y }, { phase: 2, ...o }); g.on(/Skeleton Demon/, 'hero-0-1', { always: true, p: 1 }); if (tun) await tun(g); else await g.play(0, karte, o.wahl || {}); await g.settle(); return 400 - g.hp(0, 1); };
    return {
      birthday: await lauf('Birthday Present', { deck: ['Bird', 'Fireball', 'Heal'] }),
      entrance: await lauf('Secret Entrance', { heroes: [{ abil: [['Magic Arts', 'Magic Arts']] }] }, { hand: ['Bird', 'Bird', 'Bird'] }, { phase: 3, wahl: { hero: 0 } }),
      charme: await lauf('Bird', { heroes: [{ abil: [['Charme', 'Charme']] }] }, { hand: ['Heal', 'Heal'] }, {}, (g) => g.freeAbility(0, 0, 0)),
      wheels: await lauf('Wheels'),
      glove: await lauf('Magnetic Glove'),
    };
  },
  // Doctor Fester öffnet das Fenster nach der Zielwahl (Winged Skeleton). Vacarn löscht nur Besiegtes (Barrel Home). Kitsune zahlt sich unter dem Wizard nicht selbst.
  skelette: async () => {
    const f = await game({ heroes: [{ sup: ['Doctor Fester'] }] }, { heroes: [{ sup: ['Winged Skeleton', 'Skeleton Reaper'] }] }, { phase: 2 }); f.on(/Winged/, 'yes', { p: 1 }); f.on(/Fester/, ['equip-1-0-1']); await f.creature(0, 0, 0);
    const v = await game({ hand: ['Barrel Home'], heroes: [{ abil: [x3('Decay Magic'), MA, x3('Destruction Magic')] }] }, { heroes: [{ name: 'Vacarn, the Dark Goblin Necromancer', abil: [SM], sup: ['Burning Skeleton', 'Bird', 'Skeleton Reaper'] }] }, { phase: 3 }); v.on(/Barrel/, 'equip-1-0-0', { p: 1 }); await v.play(0, 'Barrel Home', { hero: 0 });
    const w = await game({ hand: ['Kitsune Transformation', 'Quick Attack', 'Heal', 'Cure'], discard: ['Rebelliokai Kind Kitsune', 'Bird'], deck: ['Burning Skeleton', 'Skeleton Reaper'], heroes: [{ abil: [SM], sup: ['Skeleton Wizard'] }] }, {}, { phase: 2 }); let selbst = null; w.on(/Wizard/, ['Kitsune Transformation'], { kind: 'handPick' }); w.on(/Kitsune/, ['Rebelliokai Kind Kitsune', 'Bird'], { kind: 'cardGalleryMulti' }); w.on(/Kitsune/, ['Burning Skeleton', 'Skeleton Reaper'], { kind: 'cardGalleryMulti' });
    w.on(/Discard/, (ep) => { const frei = ep.eligibleIndices || w.ps[0].hand.map((_, i) => i); selbst = selbst || frei.some(i => w.ps[0].hand[i] === 'Kitsune Transformation'); return { handIndex: frei[0], cardName: w.ps[0].hand[frei[0]] }; }, { kind: 'forceDiscard', always: true });
    await w.creature(0, 0, 0);
    return { fester: f.ps[1].hand.includes('Skeleton Reaper'), vacarn: [v.ps[1].discardPile, v.ps[1].deletedPile], selbst, abgelegt: w.ps[0].discardPile.filter(n => n === 'Kitsune Transformation').length };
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
