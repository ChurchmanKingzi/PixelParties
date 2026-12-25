'use strict';
// Hilfsprozess zu `abschluss-n28.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Javelin Throw: besiegt Booby Trap den Werfer, liegt das geworfene Artifact nur einmal in der Ablage
  speerDoppelt: async () => {
    const g = await game({ hand: ['Javelin Throw'], heroes: [{ hp: 90, abil: [['Fighting']], sup: ['Warhorse', 'Blade of the Swamp Witch', ''] }, {}, {}] }, { heroes: [{ sur: 'Booby Trap', abil: [DM] }, {}, {}] }, { phase: 2 });
    g.on(/Choose an Artifact/, ['Warhorse'], { kind: 'target' }); g.on(/hurls/, ['hero-1-0'], { kind: 'target' });
    await g.play(0, 'Javelin Throw');
    return [g.hp(0, 0), g.ps[0].discardPile.slice().sort()];
  },
  // Friedhelm wirkt Weapon Storm aus dem Deck: nach der ersten Karte darf er aufhören; das „you may" von Thieving Strike darf er ablehnen
  friedhelmFertig: async () => {
    const r = [];
    for (const k of ['Weapon Storm', 'Thieving Strike']) {
      const g = await game({ deck: [k], heroes: [{ name: 'Friedhelm, the Misled Avenger', abil: [KF], sup: ['Warhorse', '', ''] }, {}, {}] }, { hand: [BIRD, BIRD] }, { phase: 3 });
      g.on(/Friedhelm/, k, { kind: 'cardGallery' }); g.on(/Click an Artifact/, ['Warhorse'], { kind: 'target' }); g.on(/Sent 1/, null, { kind: 'target' }); g.on(/Steal/, 'no', { kind: 'blindHandPick' });
      await g.heroFx(0, 0); r.push([g.hp(1, 0), g.ps[0].abilityZones[0][0].length, g.ps[1].hand.length]);
    }
    return r;
  },
  // Truth-Seeing Eye gilt auch für Attacks mit eigener Zielwahl (Ricochet, Ultimate Destroyer Punch, Midnight Assault)
  augeRicochet: async () => {
    const r = [];
    for (const auge of ['Truth-Seeing Eye', '']) {
      const g = await game({ hand: ['Ricochet'], heroes: [{ abil: [KF], sup: [auge, '', ''] }, {}, {}] }, { heroes: [{ st: { untargetable: { appliedTurn: 4, appliedBy: 1 } } }, {}, {}] }, { phase: 3 });
      await g.play(0, 'Ricochet', { hero: 0 }); r.push(g.find(/target #1/)[0].ids.includes('hero-1-0'));
      for (const k of ['Ultimate Destroyer Punch', 'Midnight Assault']) {
        const h = await game({ hand: [k], heroes: [{ abil: [KF], sup: [auge, '', ''] }, { sup: [BIRD, BIRD, ''] }, {}] }, { heroes: [{ sup: [BIRD, BIRD, ''] }, {}, {}] }, { phase: 3 });
        Object.assign(h.inst(1, 0, 0).counters, { untargetable_by_opponent: true, untargetable_by_opponent_pi: 0 }); await h.settle();
        await h.play(0, k, { hero: 0 }); r.push(h.find(new RegExp(k))[0].ids.includes('equip-1-0-0'));
      }
    }
    return r;
  },
  // Übernommener Hero: sein eigenes Truth-Seeing Eye zählt, nicht das des eigenen Heroes auf demselben Platz
  augeGeliehen: async () => {
    const r = [];
    for (const drueben of [true, false]) {
      const g = await game({ hand: ['Attack'], heroes: [{ abil: [KF], sup: [drueben ? '' : 'Truth-Seeing Eye', '', ''] }, {}, {}] }, { heroes: [{ abil: [KF], sup: [drueben ? 'Truth-Seeing Eye' : '', '', ''] }, { st: { untargetable: { appliedTurn: 4, appliedBy: 1 } } }, {}] }, { phase: 3 });
      await klau(g, 0, 1, 0); await g.play(0, 'Attack', fremd(1)); r.push(g.find(/Attack/).find(p => p.kind === 'target').ids.includes('hero-1-1'));
    }
    return r;
  },
  // Sword in a Bottle: Umleiter werden einmal gefragt, und das Truth-Seeing Eye des Angreifers verhindert die Umleitung
  flascheUmleitung: async () => {
    const r = [];
    for (const [auge, antwort] of [['', 'no'], ['Truth-Seeing Eye', 'yes']]) {
      const g = await game({ hand: ['Sword in a Bottle'], heroes: [{ abil: [KF], sup: [auge, '', ''] }, {}, {}] }, { hand: ['Anti-Magnet'] }, { phase: 2 });
      g.on(/Sword/, ['hero-0-0', 'hero-1-0'], { kind: 'target', p: 0 }); g.on(/Anti-Magnet/, antwort, { kind: 'confirm', always: true });
      await g.play(0, 'Sword in a Bottle'); r.push([g.prompts.filter(p => p.kind === 'confirm' && p.title === 'Anti-Magnet').length, g.hp(1, 0)]);
    }
    return r;
  },
  // Clone: die Kopie von Weapon Storm fragt neu, was abgelegt wird, und trifft dasselbe Ziel; ohne etwas zum Ablegen gibt es kein Angebot
  klonWaffensturm: async () => {
    const r = [];
    for (const abil of [[KF], []]) {
      const g = await game({ hand: ['Weapon Storm'], heroes: [{ name: 'Gobbo, Chief of Goblin', abil, sup: ['Warhorse', 'Clone', ''] }, {}, {}] }, {}, { phase: 3 });
      g.on(/Click an Artifact/, ['Warhorse'], { kind: 'target' }); g.on(/Sent 1/, null, { kind: 'target', always: true });
      await g.play(0, 'Weapon Storm', { hero: 0 }); r.push([g.hp(1, 0), zahl(g, /exact copy/)]);
    }
    return r;
  },
  // Clone: die Kopie von Ricochet trifft auch die Ziele, die der Gegner gewählt hatte; Duel wird nicht gegen einen anderen Hero kopiert
  klonZiele: async () => {
    const g = await game({ hand: ['Ricochet'], heroes: [{ abil: [KF], sup: ['Clone', '', ''] }, {}, {}] }, {}, { phase: 3 });
    g.on(/target #2/, ['hero-0-1'], { p: 1 }); g.on(/target #4/, ['hero-0-2'], { p: 1 }); g.on(/target #6/, ['hero-0-0'], { p: 1 });
    await g.play(0, 'Ricochet', { hero: 0 });
    const d = await game({ hand: ['Duel'], heroes: [{ atk: 200, abil: [KF], sup: ['Clone', '', ''] }, {}, {}] }, {}, { phase: 3 });
    await d.play(0, 'Duel', { hero: 0 });
    return [zahl(g, /target #2/), g.ps.map(p => p.heroes.map(h => h.hp)), zahl(d, /exact copy/), d.ps[1].heroes.map(h => h.hp)];
  },
  // Backstab führt ein Hero des Gegners aus: Nieht, Friedhelm und Taio bieten es nicht an, Invisibility Cloaks freie Ersatz-Action schon
  backstabAngebot: async () => {
    const r = [], angebot = (g, t) => g.prompts.filter(p => p.kind === 'cardGallery' && p.title === t).some(p => p.ep.cards.some(c => c.name === 'Backstab'));
    const n = await game({ hand: ['Attack', 'Backstab', 'Quick Attack'], heroes: [{ name: 'Nieht, the Blitz Blade', abil: [KF] }, {}, {}] }, {}, { phase: 3 }); await n.play(0, 'Attack', { hero: 0 }); r.push(angebot(n, 'Nieht, the Blitz Blade'));
    const f = await game({ deck: ['Backstab', 'Attack'], heroes: [{ name: 'Friedhelm, the Misled Avenger', abil: [KF] }, {}, {}] }, {}, { phase: 3 }); await f.heroFx(0, 0); r.push(angebot(f, 'Friedhelm, the Misled Avenger'));
    const t = await game({ hand: ['Fireball', 'Backstab', 'Attack'], heroes: [{ name: "Taio, Absorber of the Mountain's Heart", abil: [KF, DM] }, {}, {}] }, {}, { phase: 3 }); await t.play(0, 'Fireball', { hero: 0 }); r.push(angebot(t, "Taio, Absorber of the Mountain's Heart"));
    const c = await game({ hand: ['Attack', 'Backstab'], heroes: [{ abil: [KF] }, {}, {}] }, { hand: ['Invisibility Cloak'] }, { phase: 3 }); await c.play(0, 'Attack', { hero: 0 });
    r.push(!!c.prompts.find(p => p.kind === 'heroAction')?.ep.eligibleCards.includes('Backstab'));
    return r;
  },
  // Übernommener Friedhelm bzw. Sol Rym: eine Action des eigenen Heroes auf demselben Platz verbraucht seine nicht
  gleicherPlatz: async () => {
    const r = [];
    for (const name of ['Friedhelm, the Misled Avenger', 'Sol Rym, the Thunder Djinn']) {
      const g = await game({ hand: ['Quick Attack', 'Attack'], deck: ['Attack'], heroes: [{ abil: [KF] }, {}, {}] }, { heroes: [{ name, abil: [KF] }, {}, {}] }, { phase: 2 });
      g.ps[1].heroes[0]._maxActionsPerTurn = 1; await klau(g, 0, 1, 0);
      await g.play(0, 'Quick Attack', { hero: 0 }); const a = g.ps[1].heroes[0]._actionsThisTurn || 0; await g.phase(3); await g.play(0, 'Attack', fremd(1));
      r.push([a, g.ps[1].heroes[0]._actionsThisTurn || 0]);
    }
    return r;
  },
  // Heart-Shaped Bow hält nur gegnerische Surprises auf, Phalanx Pike alle: Attack auf ein eigenes Ziel und Backstab mit dem Träger
  bogenEigene: async () => {
    const r = [], start = async (...a) => { const g = await game(...a); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); return g; };
    for (const b of ['Heart-Shaped Bow, the Final Proof of Cuteness', 'Phalanx Pike']) {
      const falle = { sur: 'Booby Trap', abil: [DM] };
      const g = await start({ hand: ['Attack'], heroes: [{ abil: [KF], sup: [b, '', ''] }, falle, {}] }, {}, { phase: 3 }); g.on(/Attack/, ['hero-0-1'], { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 });
      const h = await start({ hand: ['Attack'], heroes: [{ abil: [KF], sup: [b, '', ''] }, {}, {}] }, { heroes: [{}, falle, {}] }, { phase: 3 }); h.on(/Attack/, ['hero-1-1'], { kind: 'target' }); await h.play(0, 'Attack', { hero: 0 });
      const s = await start({ hand: ['Backstab'], heroes: [{ abil: [KF] }, {}, {}] }, { heroes: [{ sup: [b, '', ''] }, falle, {}] }, { phase: 3 });
      s.on(/attacking Hero/, (ep) => ({ selectedTargets: ['hero-1-0', 'hero-1-1'].map(i => ep.targets.find(t => t.id === i)) }), { kind: 'chainTargetPick' }); await s.play(0, 'Backstab', { hero: -1 });
      r.push([g, h, s].map(x => zahl(x, /Booby Trap/)));
    }
    return r;
  },
  // Schadensvorschau: der Bonus erhöht nur die Schadenszahl, nicht gleiche Zahlen in Rechnung, Gift oder „je Creature"
  vorschau: async () => {
    const r = [];
    for (const [k, atk, n] of [['Weapon Storm', 40, 2], ['Blow of the Venom Snake', 30, 1], ['Tail Slap', 40, 1]]) {
      const g = await game({ hand: [k], heroes: [{ atk, abil: [Array(n).fill('Fighting')], sup: ['Warhorse', 'Truth-Seeing Eye', ''] }, {}, {}] }, {}, { phase: 3 });
      g.on(/Click an Artifact/, ['Truth-Seeing Eye'], { kind: 'target' }); g.on(/Sent 1/, null, { kind: 'target' });
      await g.play(0, k, { hero: 0 }); r.push(g.prompts.filter(p => p.kind === 'target').pop().msg);
    }
    return r;
  },
  // Weapon Storm und Quick Attack mit einem übernommenen Hero starten an ihm, nicht am eigenen Hero auf demselben Platz
  startGeliehen: async () => {
    const r = [];
    for (const k of ['Weapon Storm', 'Quick Attack']) {
      const g = await game({ hand: [k], heroes: [{}, {}, {}] }, { heroes: [{ abil: [KF], sup: ['Warhorse', '', ''] }, {}, {}] }, { phase: 3 }), alt = g.e._broadcastEvent;
      g.e._broadcastEvent = function (t, d, o) { if (/barrage|ram/.test(t)) r.push([t, d.sourceOwner]); return alt.call(this, t, d, o); };
      await klau(g, 0, 1, 0); g.on(/Click an Artifact/, ['Warhorse'], { kind: 'target' }); g.on(/Sent 1/, null, { kind: 'target' });
      await g.play(0, k, fremd(1));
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
