'use strict';
// Hilfsprozess zu `abschluss-n05.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Beschwörungssperre (Shadowy Slime, Grinning Cat auf der Hand): Argos, Arrival, Life-Searcher und Infinitely Reproducing Slime sind dann nicht nutzbar, nichts wird bezahlt, keine Karte verschwindet
  sperreKeineKarteWeg: async () => {
    const r = [], CD = ['Analyzer', 'Gatherer', 'Life-Searcher', 'Invader'].map(n => n + ' from the Cosmic Depths'), AR = 'Argos, the Eye of the Cosmos';
    const da = (g) => CD.reduce((n, c) => n + gesamt(g, c), 0);
    const g = await game({ deck: CD, hand: ['Shadowy Slime'], discard: [BIRD], heroes: [{ name: AR, abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3 });
    g.ps[0].heroes[0]._changeCounters = 3; g.on(/Shadowy/, 'yes', { kind: 'confirm' }); await g.play(0, 'Shadowy Slime', { hero: 1 });
    r.push([g.sup(0)[1].slice(0, 2), (g.state[0].activeHeroEffects || []).length, await g.heroFx(0, 0), g.ps[0].heroes[0]._changeCounters, da(g)]);
    for (const katze of [0, 1]) {
      const H = katze ? ['Grinning Cat'] : [];
      const a = await game({ deck: CD, hand: ['Arrival from the Cosmic Depths', ...H], heroes: [{ abil: [SM] }] }, {}, { phase: 2 });
      r.push(['Arrival', await a.play(0, 'Arrival from the Cosmic Depths', { hero: 0 }), da(a), a.sup(1)[0][0] !== '']);
      const l = await game({ deck: CD, hand: H, heroes: [{ sup: [CD[2]] }] }, {}, { phase: 2 }); l.inst(0, 0, 0).counters.changeCounter = 3; await l.settle();
      l.on(/Place up to/, { optionId: '0' }); r.push(['Life-Searcher', l.state[0].activatableCreatures[0].canActivate, await l.creature(0, 0, 0), l.sup(0)[0][0], da(l)]);
      const s = await game({ deck: ['Infinitely Reproducing Slime'], hand: H, heroes: [{ sup: ['Infinitely Reproducing Slime'] }] }, {}, { active: 1, phase: 2 }); await s.end();
      r.push(['Slime', zahl(s, /Place another Slime/), gesamt(s, 'Infinitely Reproducing Slime')]);
    }
    return r;
  },
  // Paraseed Greenhouse: unter einer Beschwörungssperre lässt sich nichts pflanzen, der Abwurf wird nicht verlangt
  greenhouseSperre: async () => {
    const r = [];
    for (const katze of [0, 1]) { const g = await game({ area: 'Paraseed Greenhouse', hand: [BIRD, ...(katze ? ['Grinning Cat'] : [])], deck: ['Paraseed'], heroes: [{ abil: [SM] }] }, {}, { phase: 2 });
      r.push([await g.area(0, 0, 'Paraseed Greenhouse'), g.ps[0].discardPile, g.sup(0).flat().includes('Paraseed')]); }
    return r;
  },
  // Arrival: gesperrt ist, wer beschwört — eine Grinning Cat auf der Hand des GEGNERS hält die erste Creature nicht auf
  arrivalGegnerKatze: async () => {
    const r = [], CD = ['Analyzer', 'Gatherer'].map(n => n + ' from the Cosmic Depths');
    for (const katze of [0, 1]) { const g = await game({ deck: CD, hand: ['Arrival from the Cosmic Depths'], heroes: [{ abil: [SM] }] }, { hand: katze ? ['Grinning Cat'] : [] }, { phase: 2 });
      await g.play(0, 'Arrival from the Cosmic Depths', { hero: 0 }); r.push([g.sup(1)[0][0], g.sup(0)[0][0], gesamt(g, CD[0]), gesamt(g, CD[1])]); }
    return r;
  },
  // Life-Searcher: der aktive Effekt legt die Creature aufs Brett, nichts auf die Hand — Siege und eine Hand-Sperre halten ihn nicht auf
  lifeSearcherSiege: async () => {
    const r = [], LS = 'Life-Searcher from the Cosmic Depths', INV = 'Invader from the Cosmic Depths';
    for (const lage of ['frei', 'Siege', 'Handsperre']) { const g = await game({ deck: [INV], heroes: [{ sup: [LS] }] }, { heroes: [{ sup: lage === 'Siege' ? ['Siege'] : [] }] }, { phase: 2 });
      if (lage === 'Handsperre') g.ps[0].handLocked = true; g.inst(0, 0, 0).counters.changeCounter = 3; await g.settle(); g.on(/Place up to/, { optionId: '0' }); await g.creature(0, 0, 0); r.push([lage, g.sup(0)[0][0], gesamt(g, LS)]); }
    return r;
  },
  // Zwei Kopien mit verschiedenem Level (Rocky Slime): Life-Searcher holt die Lv-3-Kopie statt ihrer eigenen gesenkten, Argos findet die Lv-1-Kopie neben einer gesenkten
  kopieMitLevel: async () => {
    const r = [], LS = 'Life-Searcher from the Cosmic Depths', AN = 'Analyzer from the Cosmic Depths';
    const g = await game({ deck: [LS], heroes: [{ sup: [LS] }] }, {}, { phase: 2 }); await g.run(g.e.stufeDauerhaftSenken({ inst: g.inst(0, 0, 0) }, 1, { source: 'Rocky Slime', sourceOwner: 0 }));
    g.inst(0, 0, 0).counters.changeCounter = 3; await g.settle(); g.on(/Discard a card/, null); await g.creature(0, 0, 0); r.push([g.sup(0)[0][0], g.e.kreaturLevelJetzt(g.inst(0, 0, 0)), g.e.kreaturStufeIn(0, LS, 'deck')]);
    const h = await game({ hand: [AN, AN], heroes: [{ name: 'Argos, the Eye of the Cosmos', abil: [SM] }] }, {}, { phase: 2 }); await h.run(h.e.stufeDauerhaftSenken({ pi: 0, handIdx: 0 }, 1)); h.ps[0].heroes[0]._changeCounters = 1; await h.settle();
    r.push([(h.state[0].activeHeroEffects || []).length, await h.heroFx(0, 0), h.inst(0, 0, 0) ? h.e.kreaturLevelJetzt(h.inst(0, 0, 0)) : null]);
    return r;
  },
  // Dieselbe Lage mit der gesuchten Kopie ganz oben im Deck (vorher vertauschten sich dort die Stufen der beiden Kopien)
  kopieObenImDeck: async () => {
    const LS = 'Life-Searcher from the Cosmic Depths', g = await game({ deck: [LS], heroes: [{ sup: [LS] }] }, {}, { phase: 2 });
    await g.run(g.e.stufeDauerhaftSenken({ inst: g.inst(0, 0, 0) }, 1, { source: 'Rocky Slime', sourceOwner: 0 })); g.e.shuffleDeck = () => {};
    const d = g.ps[0].mainDeck; d.splice(d.indexOf(LS), 1); d.unshift(LS);
    g.inst(0, 0, 0).counters.changeCounter = 3; await g.settle(); g.on(/Discard a card/, null); await g.creature(0, 0, 0);
    return [g.sup(0)[0][0], g.e.kreaturLevelJetzt(g.inst(0, 0, 0)), g.e.kreaturStufeIn(0, LS, 'deck')];
  },
  // Spider Silk Bridge: offen liegend ist sie ausgelöst — weder Brain Spider (jedes Gegnerzugende) noch Baby Spider oder Telekinesis aktivieren sie noch einmal
  bridgeNurEinmal: async () => {
    const r = [], g = await game({ heroes: [{ sup: ['Brain Spider'], sur: 'Spider Silk Bridge' }, { abil: [SU] }] }, {}, { active: 1, phase: 2 });
    await g.end(); const a = g.ps[0].hand.length; await g.end(); await g.end(); r.push([zahl(g, /Silk Bridge/), a, g.ps[0].hand.length]);
    for (const wie of ['Baby Spider', 'Telekinesis']) { const h = await game({ hand: ['Telekinesis'], heroes: [{ abil: [SU, MA, SM], sup: ['Baby Spider'], sur: 'Spider Silk Bridge' }] }, {}, { phase: wie === 'Telekinesis' ? 3 : 2 });
      h.e.cardInstances.find(c => c.name === 'Spider Silk Bridge').faceDown = false; await h.settle(); const vor = h.ps[0].hand.length;
      r.push([wie, wie === 'Telekinesis' ? await h.play(0, wie, { hero: 0 }) : await h.creature(0, 0, 0), h.ps[0].hand.length - vor]); }
    return r;
  },
  // Glass Wall, über Brain Spider von einem anderen Hero benutzt: offen liegend schützt sie IHN, nicht den Hero, in dessen Surprise Zone sie liegt
  glassWallNutzer: async () => {
    const r = [];
    for (const brain of [0, 1]) for (const ziel of [0, 1]) { const g = await game({ heroes: [{ sup: brain ? ['Brain Spider'] : [], ...(brain ? { sur: 'Glass Wall' } : {}) }, { abil: [MA], ...(brain ? {} : { sur: 'Glass Wall' }) }] }, { hand: ['Quick Attack', 'Quick Attack'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3 });
      g.on(/Quick Attack \|/, ['hero-0-1'], { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); await g.end(); await g.end(); await g.phase(3);
      g.on(/Quick Attack \|/, ['hero-0-' + ziel], { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); r.push([brain, ziel, g.hp(0, ziel), g.ps[0].surpriseZones.flat().length]); }
    return r;
  },
  // Idej Projector: antwortet auch auf die Aktivierung einer Surprise-Creature (Cybug ANTS lenkt den Schaden auf den Lord), auf eine Spell-Surprise wie bisher genau einmal
  projectorCreatureSurprise: async () => {
    const r = [];
    for (const sur of ['Cybug ANTS', 'Booby Trap']) { const g = await game({ hand: ['Quick Attack', 'Idej Projector'], deck: ['Idej Projection'], heroes: [{ name: 'Idej Lord Todugawin', hp: 100, maxHp: 100, abil: [KF] }] }, { hand: ['Future Tech Gun'], heroes: [{ abil: [SM, DM], sur }] }, { phase: 3 });
      g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); g.on(/ANTS/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([sur, zahl(g, /Idej Projector/), g.hp(0, 0)]); }
    return r;
  },
  // Cosmic Manipulation: kein Angebot, wenn sie nichts bewirkt (Level 0; Level 1 unter einer Ziehsperre), sonst wie bisher
  manipulationNutzlos: async () => {
    const r = [], K = { 0: 'Fiery Slime', 1: 'Analyzer from the Cosmic Depths', 2: 'Gatherer from the Cosmic Depths' };
    for (const [lv, sperre] of [[0, 0], [1, 0], [1, 1], [2, 1]]) { const g = await game({ area: 'The Cosmic Depths', hand: ['Cosmic Manipulation', BIRD, BIRD], deck: [K[lv]], heroes: [{ abil: [SM] }] }, {}, { phase: 2 });
      if (sperre) g.ps[0].drawLocked = true; g.on(/Shuffle a card/, [BIRD]); g.on(/level different/, K[lv]); await g.area(0, 0, 'The Cosmic Depths'); r.push([lv, sperre, zahl(g, /Activate Cosmic Manipulation/)]); }
    return r;
  },
  // Sandy Blob: ein abgelehntes „you may" (Shiny Slime zieht nicht, Invader legt 0 Tokens) ist kein ausgelöster Einsatz-Effekt
  blobAbgelehnt: async () => {
    const r = [];
    for (const ja of [0, 1]) { const g = await game({ hand: ['Shiny Slime'], heroes: [{ abil: [SM], sup: ['Sandy Blob'] }] }, {}, { phase: 3 }); g.on(/Shiny Slime/, ja ? 'yes' : null); await g.play(0, 'Shiny Slime', { hero: 0, slot: 1 }); r.push(['Shiny', ja, zahl(g, /Sandy Blob/)]);
      const i = await game({ deck: ['Invader from the Cosmic Depths'], heroes: [{ name: 'Argos, the Eye of the Cosmos' }, { sup: ['Sandy Blob'] }] }, {}, { phase: 2 }); i.ps[0].heroes[0]._changeCounters = 4; await i.settle(); i.on(/Place up to/, { optionId: String(ja) }); await i.heroFx(0, 0); r.push(['Invader', ja, zahl(i, /Sandy Blob/)]); }
    return r;
  },
  // Slime Rancher: findet die zusätzliche Auslösung kein Ziel mehr, zählt Sandy Blob trotzdem die erste — egal, wer zuerst lag
  rancherVorBlob: async () => {
    const r = [];
    for (const sup of [['Slime Rancher', 'Sandy Blob'], ['Sandy Blob', 'Slime Rancher']]) { const g = await game({ hand: ['Rocky Slime'], heroes: [{ abil: [SM], sup }] }, {}, { phase: 3 }); await g.play(0, 'Rocky Slime', { hero: 0, slot: 2 }); r.push([sup[0], zahl(g, /Rocky Slime \|/), zahl(g, /Sandy Blob/), g.hp(1, 0)]); }
    return r;
  },
  // Analyzer: Invader Tokens gehen auch in die Zonen eines gelöschten Heroes („either player's free Support Zone")
  analyzerGeloescht: async () => {
    const V = [BIRD, BIRD, BIRD], g = await game({ heroes: [{ sup: ['Analyzer from the Cosmic Depths', BIRD, BIRD] }, { sup: V }, { sup: V }] }, { heroes: [{ sup: V }, { sup: V }, {}] }, { phase: 2 });
    g.inst(0, 0, 0).counters.changeCounter = 6; await g.run(g.e.deleteHero(1, 2, { source: 'x' })); await g.settle(); g.on(/Choose which/, { optionId: 'spawn' }); g.on(/Remove 2/, { optionId: '1' }); const an = await g.creature(0, 0, 0);
    return [an, g.ps[1].heroes[2]?.name ?? null, g.ps[1].supportZones[2].flat(), g.inst(0, 0, 0).counters.changeCounter ?? 0];
  },
  // The Cosmic Depths: eine gestohlene Handkarte wirkt weiter, wenn die Area nur ausliegt (Nimble Monkee fragt), und neben ihr geht die eigene Kopie ins eigene Deck, die gestohlene in das ihres Besitzers
  areaGestohleneKarte: async () => {
    const r = [], CH = ['Charme', 'Charme'], Q = Array(6).fill('Quick Attack');
    for (const area of [undefined, 'The Cosmic Depths']) { const g = await game({ ...(area ? { area } : {}), rawDeck: Q, heroes: [{ abil: [SM] }, { abil: [CH] }] }, { hand: ['Nimble Monkee'] }, { phase: 2 });
      g.on(/used Charme/, 'Nimble Monkee', { p: 1 }); await g.freeAbility(0, 1, 0); await g.settle(); await g.run(g.e.actionGainGold(0, 8, { source: 'x' })); await g.settle(); r.push([!!area, zahl(g, /Nimble Monkee \|/), g.sup(0)[0][0]]); }
    for (const platz of [0, 1]) { const g = await game({ area: 'The Cosmic Depths', rawDeck: [BIRD, ...Q, 'Gatherer from the Cosmic Depths'], heroes: [{ abil: [SM] }, { abil: [CH] }] }, { hand: [BIRD], rawDeck: Q }, { phase: 2 });
      g.on(/used Charme/, BIRD, { p: 1 }); await g.freeAbility(0, 1, 0); g.on(/Shuffle a card/, () => ({ selectedCards: [{ handIndex: platz, cardName: BIRD }] })); g.on(/level different/, 'Gatherer from the Cosmic Depths');
      await g.area(0, 0, 'The Cosmic Depths'); r.push([platz, ...g.ps.map(p => p.mainDeck.filter(n => n === BIRD).length)]); }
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
