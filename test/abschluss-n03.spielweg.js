'use strict';
// Hilfsprozess zu `abschluss-n03.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Cute Bunny: unter einer Sperre der Zusatzaktionen und an einem Hero, der keine Action mehr haben darf, wird sie nicht angeboten und geht nie verloren
  bunnySperre: async () => {
    const r = [];
    for (const f of [() => {}, (g) => { g.ps[0]._additionalActionsLockedTurn = g.gs.turn; }, (g) => { g.ps[0].heroes[0]._actionLockedTurn = g.gs.turn; }]) {
      const g = await game({ hand: ['Cute Bunny', 'Heal', 'Heal'], heroes: [{}, null, null] }, {}, { phase: 2 }); f(g);
      await g.run(g.e.withDiscardBatch(0, { source: 'x' }, async () => { for (const _ of [1, 2]) await g.e.actionDiscardHandCard(0, 'Heal', g.ps[0].hand.indexOf('Heal'), { source: 'x' }); })); await g.settle();
      r.push([zahl(g, /Cute Bunny/), gesamt(g, 'Cute Bunny'), g.sup(0)[0][0]]); }
    return r;
  },
  // Pink Sky und Anti Magic Zone: Defending the Gate schützt die eigenen Creatures, Cool Birthday Girl Monia wird je Creature gefragt (wie bei Null Zone)
  himmelTor: async () => {
    const r = [];
    for (const [k, phase] of [['Pink Sky', 2], ['Anti Magic Zone', 3]]) for (const b of [{ heroes: [{ abil: [MA, SU], sur: 'Defending the Gate', sup: [BIRD] }] }, { heroes: ['Cool Birthday Girl Monia', { sup: [BIRD] }], deck: [BIRD] }]) {
      const g = await game({ hand: [k], heroes: [{ abil: [MA, DE] }] }, b, { phase }); await g.play(0, k, { hero: 0 });
      const i = g.e.cardInstances.find(c => c.name === BIRD && c.zone === 'support'); r.push([k, zahl(g, /Defending the Gate/), zahl(g, /Birthday/), !!(i.counters.negated || i.counters.magic_silenced)]); }
    return r;
  },
  // Eine übernommene Maho beschwört nur eine Double Creature je Zug als Zusatzaktion; ihre Suche zeigt das Deck nicht in Ziehreihenfolge
  mahoUebernommen: async () => {
    const g = await game({ hand: ['Cyclson', 'Cyclson'], deck: ['Overheat', 'Icebolt', 'Iceage'] }, { heroes: [{ name: 'Maho, the Cute Magical Girl', abil: [SM, MA, DM] }] }, { phase: 2 }); await klau(g, 0, 1, 0);
    const a = await g.play(0, 'Cyclson', { ...fremd(1), slot: 0 }), b = await g.play(0, 'Cyclson', { ...fremd(1), slot: 1 });
    return [a, b, g.gs.currentPhase, g.find(/^Maho/)[0].ep.cards.map(c => c.name)];
  },
  // Cute Cat, die Wildur auf den Coolness Stack legt, ist nicht in die Ablage gekommen: kein Mahlen — die nächste Katze im selben Zug mahlt
  katzeWildur: async () => {
    const r = [], WI = 'Wildur, the Shining Coolness', K = 'Cute Cat';
    const neu = (x = {}, b, o) => mitStapel([BIRD], { hand: [K, K], deck: ['Heal', 'Beer', 'Icebolt', 'Fireball'], discard: [K], heroes: [{ sup: [WI, K, K] }], ...x }, b, { phase: 2, ...o });
    let g = await neu(); const weg = async () => { await g.run(g.e.actionDiscardHandCard(0, K, g.ps[0].hand.indexOf(K), { source: 'x' })); await g.settle(); r.push(['Abwurf', g.ps[0].coolnessStack.filter(n => n === K).length, g.ps[0].discardPile.length]); };
    await weg(); await weg();
    g = await neu({ rawDeck: ['Heal', K, K, BIRD, 'Heal', 'Beer', 'Icebolt'] }); await g.run(g.e.actionSelfMill(0, 1, { source: 'x' })); await g.settle(); r.push(['Mühle', g.ps[0].coolnessStack.filter(n => n === K).length, g.ps[0].discardPile.length]);
    g = await neu({}, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1 }); g.on(/Fireball/, ['equip-0-0-1', 'equip-0-0-2'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push(['Tod zu zweit', g.ps[0].coolnessStack.filter(n => n === K).length, g.ps[0].discardPile.length]);
    return r;
  },
  // Ein mitten im Zug übernommener Wildur legt die erste Karte dieses Zuges, die in die Ablage ginge, auf den eigenen Coolness Stack
  wildurUebernommen: async () => {
    const g = await mitStapel([BIRD], { hand: ['Cute Conversion', 'Heal'], heroes: [{ abil: [MA] }] }, { heroes: [{ sup: ['Wildur, the Shining Coolness'] }] }, { phase: 3 }); await g.play(0, 'Cute Conversion', { hero: 0 });
    await g.run(g.e.actionDiscardHandCard(0, 'Heal', g.ps[0].hand.indexOf('Heal'), { source: 'x' })); await g.settle(); return [g.ps[0].coolnessStack.slice(-1)[0], g.ps[0].discardPile];
  },
  // Bifab: legt Hipdall die gewählte Karte vom Deck auf den Stack, wird nach dem Preis neu gewählt
  bifabHipdall: async () => {
    const BI = 'Bifab, Bridge to Coolness', g = await mitStapel([BI], { deck: ['Fireball', 'Heal', 'Icebolt'], heroes: [{ sup: ['Hipdall, Protector of Coolness'] }] }, {}, { phase: 2 }); g.on(/Bifab/, 'Fireball', { kind: 'cardGallery' }); g.on(/Bifab/, 'Icebolt', { kind: 'cardGallery' });
    await vomStapel(g); const w = g.prompts.filter(p => p.kind === 'cardGallery' && /Bifab/.test(p.title)); return [g.ps[0].hand, g.ps[0].coolnessStack.slice(-1)[0], w.map(p => p.cancellable)];
  },
  // Cute Familiar, die beim Tod gelöscht wurde (Ghazma), bringt am Zugende keine andere Kopie aus der Ablage zurück
  familiarGeloescht: async () => {
    const r = [], F = 'Cute Familiar';
    for (const held of ['Zamorin, the Spice Rajah', 'Ghazma, the Worm Feeder']) { const g = await game({ discard: [F], heroes: [{ abil: [['Charme', 'Charme']], sup: [F] }] }, { hand: ['Fireball'], heroes: [{ name: held }, { abil: [DM] }] }, { active: 1, phase: 3 });
      g.on(/Fireball/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 1 }); await g.phase(4); await g.end(); r.push([g.sup(0)[0][0], g.ps[0].discardPile, g.ps[0].deletedPile]); }
    return r;
  },
  // Galerien aus dem Deck (Lolki, Prophecy of Coolness, Cooldin …) stehen nie in Ziehreihenfolge; angesehene oberste Karten (Enigma) schon
  galerieFolge: async () => {
    const r = [], deck = ['Heal', 'The Cosmic Depths', 'Heal', WOW, 'Heal', 'Castle of the Light Brigade', 'Archer', 'Bird'], namen = (g, re) => g.find(re)[0].ep.cards.map(c => c.name).filter(n => n !== 'Quick Attack');
    let g = await mitStapel([BIRD], { hand: ['Prophecy of Coolness'], deck, heroes: ['Lolki, Trickstar of Coolness', { abil: [MA] }] }, {}, { phase: 2 }); g.on(/Lolki|Prophecy/, 'no', { kind: 'cardGallery', always: true }); await g.heroFx(0, 0); await g.play(0, 'Prophecy of Coolness', { hero: 1 }); r.push(namen(g, /Lolki/), namen(g, /Prophecy/));
    g = await game({ deck, heroes: ['Cooldin, King of Coolness'] }, {}, { phase: 2 }); g.on(/Cooldin/, 'no'); await g.heroFx(0, 0); r.push(namen(g, /Cooldin/));
    g = await game({ heroes: ['Enigma, the Seller of Secrets'] }, { deck }, { phase: 2 }); await g.heroFx(0, 0); r.push(namen(g, /^Enigma.*Choose a card from the top/)); return r;
  },
  // Doctor Fester: ein Hero, der nicht bluten kann (Johanna schützt ihn), beschwört ihn nur mit seiner normalen Action
  festerSchutz: async () => {
    const r = [], F = 'Doctor Fester';
    for (const h1 of ['Zamorin, the Spice Rajah', 'Johanna, Crusader of Light']) { const g = await game({ hand: [F], heroes: [{ abil: [SM] }, h1] }, {}, { phase: 2 }); const a = (g.state[0].heroPlayableCards.own[0] || []).includes(F); await g.phase(3); await g.play(0, F, { hero: 0 });
      r.push([a, zahl(g, /Bleed/), g.sup(0)[0][0], g.gs.currentPhase, !!g.ps[0].heroes[0].statuses.bleeding]); }
    return r;
  },
  // Phatnir und Gigantisaur Spinor: die Zielwahl nennt den Schaden samt Zuschlag (Spirit of the Ultimate Gun)
  vorschauGun: async () => {
    const r = [];
    for (const c of ['Phatnir, Prototype of Coolness', 'Gigantisaur Spinor']) { const g = await game({ heroes: [{ sup: [c, 'Spirit of the Ultimate Gun'] }] }, { heroes: [{ hp: 3000, maxHp: 3000 }] }, { phase: 2 }); g.on(/./, ['hero-1-0'], { kind: 'target' }); await g.creature(0, 0, 0); r.push([g.prompts[0].msg.match(/deal .*? damage/i)[0], 3000 - g.hp(1, 0)]); }
    return r;
  },
  // Cute Phoenix zählt auch Artifact Creatures der Ablage (Powder Keg)
  phoenixKeg: async () => {
    const g = await game({ heroes: [{ sup: ['Cute Phoenix'] }], discard: ['Powder Keg', BIRD] }, {}, { phase: 2 }); g.on(/./, ['hero-1-0'], { kind: 'target' }); await g.creature(0, 0, 0); return 400 - g.hp(1, 0);
  },
  // Cute Hydra: die Rettungsfrage nennt den Coolness Stack lesbar
  hydraText: async () => {
    const g = await mitStapel(['Cute Hydra'], { hand: ['Heal', 'Heal', 'Heal'], heroes: ['Cute Princess Mary'] }, {}, { phase: 2 }); await g.run(g.e.actionDeleteCoolnessStack(0, { source: 'x' })); await g.settle(); return g.find(/Cute Hydra/)[0].msg.split('!')[0];
  },
  // Mystery Box, Rain Viola, Storm Piano, Thunder Trumpet: von Wildur auf den Coolness Stack gelegt, sind sie nicht in die Ablage gekommen und lösen nicht aus
  wildurAndere: async () => {
    const r = [];
    for (const w of ['Wildur, the Shining Coolness', '']) { const p = { discard: ['Mystery Box'], deck: ['Mystery Box', 'Fireball', BIRD, 'Beer'], heroes: [{ hp: 400, sup: [w] }] };
      let g = await mitStapel([BIRD], p, {}, { phase: 2 }); await g.run(g.e.actionSelfMill(0, 1, { source: 'x' })); await g.settle(); r.push(['Mystery Box', !!w, g.ps[0].hand.length]);
      for (const c of ['Rain Viola', 'Storm Piano', 'Thunder Trumpet']) { g = await mitStapel([BIRD], { ...p, heroes: [{ sup: [w, c] }] }, { hand: ['Overheat'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1 }); g.on(/Overheat/, ['equip-0-0-1'], { kind: 'target' }); g.on(/Trumpet/, ['hero-1-0'], { kind: 'target' }); await g.play(1, 'Overheat', { hero: 0 });
        r.push([c, !!w, g.ps[0].hand.length, g.hp(0, 0), g.hp(1, 0), g.ps[0].discardPile.includes(c)]); } }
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
