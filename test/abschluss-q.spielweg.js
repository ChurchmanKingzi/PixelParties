'use strict';
// Hilfsprozess zu `abschluss-q.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // The Salt Dunes: eine Creature, die am Zugende durch den Schaden der Area schon besiegt ist, löst ihren eigenen Zugende-Effekt nicht mehr aus und liegt nur einmal in der Ablage
  salzduenen: async () => {
    const zuerst = (karte, fn) => (g) => { const ci = g.e.cardInstances, vorn = ci.filter(i => i.name === karte); ci.splice(0, ci.length, ...vorn, ...ci.filter(i => !vorn.includes(i))); if (fn) ci.forEach(fn); };   // `karte` hört als erste zu
    const r = [];
    for (const [karte, seite] of [['Moonlight Butterfly', 1], ['Bomb Mite', 0], ['Frolake', 0]]) {
      const S = [{ area: 'The Salt Dunes' }, {}]; S[seite].heroes = [{ sup: [karte] }];
      const g = await game(S[0], S[1], { active: 0, phase: 4, mut: zuerst('The Salt Dunes', (i) => i.name === karte && (i.counters.currentHp = 10)) }); g.on(/Salt Dunes/, { selectedCards: [] }, { always: true });
      await g.end(); r.push([karte, gesamt(g, karte), g.ps[seite].discardPile, zahl(g, new RegExp(karte)), [0, 1].map(p => [0, 1, 2].map(h => g.hp(p, h)))]);
    }
    return r;
  },
  // The Salt Dunes besiegt den Träger: seine Crusader's-Artifacts und der Excavator Bucket verdoppeln sich am Zugende nicht mehr
  salzAusruestung: async () => {
    const zuerst = (karte, fn) => (g) => { const ci = g.e.cardInstances, vorn = ci.filter(i => i.name === karte); ci.splice(0, ci.length, ...vorn, ...ci.filter(i => !vorn.includes(i))); if (fn) ci.forEach(fn); };   // `karte` hört als erste zu
    const r = [];
    for (const karte of ["Crusader's Cutlass", "Crusader's Arm-Cannon", "Crusader's Flintlock", "Crusader's Hookshot", 'Excavator Bucket']) {
      const g = await game({ area: 'The Salt Dunes', heroes: [{ hp: 40, maxHp: 400, sup: [karte] }] }, {}, { active: 0, phase: 4, mut: zuerst('The Salt Dunes') }); g.on(/Salt Dunes/, { selectedCards: [] }, { always: true });
      await g.end(); r.push([karte, g.hp(0, 0), gesamt(g, karte)]);
    }
    return r;
  },
  // Taunting Elephant besiegt zu Zugbeginn eine Creature: Jumper Spider, Mimic, Night Mare und Disease Fairy Leprochaun handeln danach nicht mehr
  elefant: async () => {
    const zuerst = (karte, fn) => (g) => { const ci = g.e.cardInstances, vorn = ci.filter(i => i.name === karte); ci.splice(0, ci.length, ...vorn, ...ci.filter(i => !vorn.includes(i))); if (fn) ci.forEach(fn); };   // `karte` hört als erste zu
    const r = [];
    for (const [karte, seite] of [['Jumper Spider', 1], ['Mimic', 0], ['Night Mare', 0], ['Disease Fairy Leprochaun', 0]]) {
      const S = [{ heroes: [{ sup: ['Taunting Elephant'] }] }, { heroes: [{}] }]; S[seite].heroes[0].sup = [S[seite].heroes[0].sup?.[0] || '', karte];
      const g = await game(S[0], S[1], { active: 1, phase: 4, mut: zuerst('Taunting Elephant', (i) => i.name === karte && (i.counters.currentHp = 10)) }); g.on(/Elephant/, [`equip-${seite}-0-1`], { kind: 'target' });
      const gold = g.ps[1 - seite].gold; await g.end(); r.push([karte, gesamt(g, karte), g.sup(0), g.ps[1 - seite].gold - gold, zahl(g, new RegExp(karte)), [0, 1].map(p => [0, 1, 2].map(h => g.hp(p, h)))]);
    }
    return r;
  },
  // Bomblebee, Carpet und Dive Bomblebee: hat der Todes-Effekt des Exploding Skull sie schon besiegt, reagieren sie nicht mehr auf dessen Niederlage; der Skull selbst wirkt weiter im Fallen
  totenkopf: async () => {
    const r = [];
    for (const karte of ['Bomblebee', 'Carpet Bomblebee', 'Dive Bomblebee']) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [['Fighting']], sup: ['Exploding Skull'] }] }, { heroes: [{ sup: [karte] }] }, { phase: 3, mut: (g) => { for (const i of g.e.cardInstances) if (i.name === karte) i.counters.currentHp = 10; } });
      g.on(/Quick Attack/, ['equip-0-0-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([zahl(g, /Bomblebee/), g.sup(1)[0][0], [0, 1].map(p => [0, 1, 2].map(h => g.hp(p, h))), g.ps[0].abilityZones[0].flat()]);
    }
    return r;
  },
  // Blade of the Swamp Witch: lenkt der Gegner den Schaden einer Attack von einer Creature weg, bekommt die gewählte Creature trotzdem ihren Gift-Stapel und die Attack läuft zu Ende
  sumpfhexe: async () => {
    const r = [];
    for (const [B] of [[{ heroes: [{ name: 'Bubbles, the Bouncy Bunny' }, { sup: [BIRD] }] }], [{ heroes: [{ sup: ['Prophecy of Tempeste'] }, { sup: [BIRD] }] }]]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [['Fighting']], sup: ['Blade of the Swamp Witch'] }] }, B, { phase: 3 }), e0 = errs.length;
      g.on(/Quick Attack/, ['equip-1-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 });
      r.push([g.inst(1, 1, 0)?.counters.poisonStacks || 0, g.hp(1, 1, 0), g.ps[1].heroes[0].maxHp - g.hp(1, 0), errs.length - e0]);
    }
    return r;
  },
  // Schläge gegen beide Seiten (MOE Bomb, Cataclysm) treffen und besiegen die Seite des Zugspielers zuerst: Bomblebee, Cheering Rabbit und Bubbles wirken auf beiden Sitzen gleich
  reihenfolge: async () => {
    const r = [];
    for (const P of [0, 1]) {
      const O = 1 - P, lauf = async (a, b, karte, phase, o) => { const g = await game(...(P ? [b, a] : [a, b]), { active: P, phase }); await g.play(P, karte, o); return g; }, hp = (g) => [P, O].map(p => [0, 1, 2].map(h => g.hp(p, h)));
      const a = await lauf({ hand: ['MOE Bomb'], heroes: [{ sup: ['Bomblebee'] }] }, { heroes: [{ sup: [BIRD] }] }, 'MOE Bomb', 2);
      const b = await lauf({ hand: ['Cataclysm'], heroes: [{ hp: 60, maxHp: 400, abil: [DM], sup: ['Cheering Rabbit'] }] }, {}, 'Cataclysm', 3, { hero: 0 });
      const c = await lauf({ hand: ['MOE Bomb'], heroes: [{ name: 'Bubbles, the Bouncy Bunny' }, { sup: [BIRD] }] }, { heroes: [{}, { sup: [BIRD] }] }, 'MOE Bomb', 2);
      r.push([hp(a), hp(b), [P, O].map(p => c.sup(p)[1][0])]);
    }
    return [JSON.stringify(r[0]) === JSON.stringify(r[1]), r[0]];
  },
  // Bomblebee, Carpet, Dive und Time Bomblebee: fallen sie im selben Schlag wie das gegnerische Ziel, reagieren sie nicht; überleben sie ihn, schon
  bienen: async () => {
    const r = [];
    for (const karte of ['Bomblebee', 'Carpet Bomblebee', 'Dive Bomblebee', 'Time Bomblebee']) for (const lebt of [false, true]) {
      const g = await game({ hand: ['Cataclysm'], heroes: [{ abil: [DM], sup: [BIRD] }] }, { heroes: [{ sup: [karte] }] }, { phase: 3, mut: (g) => { for (const i of g.e.cardInstances) if (i.zone === 'support') i.counters.currentHp = i.name === karte && lebt ? 500 : 10; } });
      await g.play(0, 'Cataclysm', { hero: 0 }); r.push([karte, lebt, g.sup(1)[0][0], zahl(g, /Bomblebee/), [0, 1, 2].map(h => g.hp(0, h)), g.ps[0].abilityZones[0].flat().length, g.inst(1, 0, 0)?.counters.bombCounters || 0]);
    }
    return r;
  },
  // Sacred Hammer of the Volcano: fällt der Träger durch den Rückschlag mitten in seinem eigenen Flächenschlag, gilt sein Bonus für die Creatures desselben Schlags weiter
  hammer: async () => {
    const r = [];
    for (const hp of [400, 20]) {
      const g = await game({ hand: ['Whirlwind Strike'], heroes: [{ hp, maxHp: 400, atk: 30, abil: [KF], sup: ['Sacred Hammer of the Volcano'] }] }, { heroes: [{ sup: ['Heirloom Flower Rose', BIRD] }] }, { phase: 3, mut: (g) => { for (const i of g.e.cardInstances) if (i.name === BIRD) { i.counters.burned = true; i.counters.currentHp = i.counters.maxHp = 500; } } });
      g.on(/Whirlwind/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Whirlwind Strike', { hero: 0 }); r.push([hp, g.hp(0, 0), g.hp(1, 0), g.hp(1, 0, 1)]);
    }
    return r;
  },
  // Heat Wave und Poison Pollen: treffen sie beide Seiten, wird auf jedem Sitz zuerst der Zugspieler nach seinen Reaktionen gefragt
  hitzewelle: async () => {
    const r = [];
    for (const [karte, abil] of [['Heat Wave', DM], ['Poison Pollen', DE]]) for (const P of [0, 1]) {
      const st = { poisoned: { appliedTurn: 4, appliedBy: 1 - P, stacks: 1 } }, seite = (hand) => ({ hand, heroes: [{ abil: [abil] }, { sur: 'Cactus Creature', st, abil: [SM] }] });
      const S = [seite(P ? [] : [karte]), seite(P ? [karte] : [])], g = await game(S[0], S[1], { active: P, phase: 3 }); g.on(/Cactus/, { cancelled: true }, { always: true });
      await g.play(P, karte, { hero: 0 }); r.push([karte, g.find(/Cactus/).map(f => f.pi === P ? 'Zugspieler' : 'Gegner')]);
    }
    return r;
  },
  // Zugende läuft genau einmal: Doppelklick auf „End Turn" und ein Klick während Terrors erzwungenem Zugende lassen Handlimit und Zugende-Effekte nicht doppelt laufen
  einZugende: async () => {
    const r = [];
    for (const weg of ['einfach', 'doppelt', 'terror']) {
      const g = await game({ hand: Array(9).fill('Bird'), heroes: [{ sup: ['Steam Dwarf Dragon Pilot', 'Frolake'] }] }, {}, { phase: 4 }), zug = g.gs.turn, ende = () => g.e.advanceToPhase(0, 5, { manual: true });
      if (weg === 'terror') { g.gs._terrorForceEndTurn = 0; g.e.sync(); await g.run(ende()); } else await g.run(Promise.all(weg === 'doppelt' ? [ende(), ende()] : [ende()]));
      await g.settle(); r.push([weg, g.gs.turn - zug, g.gs.activePlayer, zahl(g, /Hand Limit/), zahl(g, /Frolake/), zahl(g, /Dragon Pilot/), g.warn.length]);
    }
    return r;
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
