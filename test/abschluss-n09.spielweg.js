'use strict';
// Hilfsprozess zu `abschluss-n09.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Cybugs: liegt der Treibstoff auf der Hand UND im Deck, wählt der Spieler, welche Kopie gelöscht wird; ohne zweite Quelle keine Frage
  cybugTreibstoff: async () => {
    const r = [], frage = /from your hand or deck/;
    for (const [hand, wahl] of [[['Wheels'], 'deck'], [['Wheels'], 'hand'], [[], null]]) {
      const g = await game({ hand, deck: [BIRD, BIRD, BIRD, 'Wheels'], heroes: [{ sur: 'Cybug CENTIPEDE', abil: [['Summoning Magic']] }] }, { hand: ['Wheels'] }, { active: 1, phase: 2 });
      if (wahl) g.on(frage, () => ({ cardName: 'Wheels', source: wahl }), { kind: 'cardGallery' });
      await g.play(1, 'Wheels'); r.push([zahl(g, frage), g.ps[0].hand.filter(n => n === 'Wheels').length, g.ps[0].mainDeck.filter(n => n === 'Wheels').length, g.ps[0].deletedPile]);
    }
    return r;
  },
  // Lunar Eclipse: auch zwischen gleichnamigen „Lunatic Cycle"-Karten an verschiedenen Heroes wählt der Spieler, welcher seine verliert; am selben Hero keine Frage
  eclipseGleicherMond: async () => {
    const r = [], FM = 'Lunatic Cycle - Full Moon', frage = /send to the discard pile/;
    for (const sup of [[[FM], [FM]], [[FM, FM], []]]) {
      const g = await game({ heroes: [{ sur: 'Lunar Eclipse', abil: [['Magic Arts']], sup: sup[0] }, { sup: sup[1] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      g.on(frage, { heroIdx: 1, slotIdx: 0, owner: 0 }); await g.play(1, 'Fireball', { hero: 0 }); r.push([zahl(g, frage), g.sup(0).slice(0, 2).map(h => h.join(''))]);
    }
    return r;
  },
  // Lunatic Golem ab 4 Cycles: nur der Schaden am Hero wird negiert, Freeze von Icebolt und der Stun von Neurotoxic Mut-Ant kommen an
  golemNurSchaden: async () => {
    const r = [], M = (n) => `Lunatic Cycle - ${n} Moon`, wirt = { heroes: [{ sup: ['Lunatic Golem', M('New'), M('Crescent')] }, { sup: [M('Half'), M('Full')] }] };
    let g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, wirt, { phase: 3 });
    g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push([g.hp(1, 0), !!g.ps[1].heroes[0].statuses.frozen]);
    g = await game({ heroes: [{ sup: ['Neurotoxic Mut-Ant'] }] }, wirt, { phase: 2 });
    g.on(/Neurotoxic/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); r.push([g.hp(1, 0), !!g.ps[1].heroes[0].statuses.stunned]);
    return r;
  },
  // War Counselors neben Minocrete: Auswahl, Zielwahl und Thebinxans Ansage nennen den verdoppelten, gedeckelten Schaden, der dann auch ankommt
  counselorAnzeige: async () => {
    const W = (n) => `${n} War Counselor`, r = [];
    const g = await game({ gold: 40, heroes: [{ atk: 90, sup: [W('Minocrete'), W('Harpthenean'), W('Thebinxan')] }, { sup: [W('Cykyran')] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 2 });
    g.on(/^Harp/, (ep) => { r.push(ep.options[1].label); return { optionId: 'damage' }; }, { kind: 'optionPicker' });
    g.on(/^Cyk/, (ep) => { r.push(ep.options[0].label); return { optionId: ep.options[0].id }; }, { kind: 'optionPicker' });
    g.on(/^(Harp|Cyk)/, (pt) => { r.push(pt.config.description, pt.config.confirmLabel); return ['hero-1-0']; }, { kind: 'target', always: true });
    g.on(/^Theb/, (ep) => { r.push(ep.description.replace(/^.*wrong/, '')); return { optionId: 'potion' }; }, { p: 1 });
    await g.creature(0, 0, 1); r.push(g.hp(1, 0)); await g.creature(0, 1, 0); r.push(g.hp(1, 0)); await g.creature(0, 0, 2); r.push(g.hp(1, 0));
    return r;
  },
  // Calamitusk: Ruin Mourners Rabatt gilt nur „in your hand": mit Summoning Magic 2 ist nur die Handkopie beschwörbar, die Kopie im Deck erst mit Stufe 3
  calaMournerDeck: async () => {
    const r = [], RM = 'Chaorc Ruin Mourner';
    for (const n of [2, 3]) {
      const g = await game({ hand: [RM], deck: [RM, 'Chaorc Cannon Fodder'], heroes: [{ name: 'Calamitusk, the Chaorc War Chief', abil: [Array(n).fill('Summoning Magic')], sup: [BIRD] }] }, {}, { phase: 2 });
      g.on(/Summon which/, (ep) => { r.push(ep.cards.map(c => `${c.name}@${c.source}`)); return { cardName: RM, source: 'hand' }; }); await g.heroFx(0, 0); r.push(g.sup(0)[0][0]);
    }
    return r;
  },
  // „Up to N times per turn": Mut-Ant Soldier, Great Immortal Hydra, Hammer Horse, Pyraga, Sparrow und Tryse zeigen ihre restlichen Auslösungen
  ladungen: async () => {
    const r = [];
    for (const n of ['Mut-Ant Soldier', 'Great Immortal Hydra', 'Hammer Horse', 'Pyraga']) { const g = await game({ heroes: [{ sup: [n] }] }, {}, { phase: 2 }); r.push(g.state[0].zoneCharges.map(c => [c.zone, c.remaining, c.max])); }
    let g = await game({ heroes: [{ sup: ['Mut-Ant Soldier'] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
    g.on(/^Fireball/, 'equip-0-0-0', { p: 1, kind: 'target' }); g.on(/Soldier/, 'hero-1-0', { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push(g.hp(1, 0));
    g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Tryse, the Shadow Slayer', atk: 200, abil: [['Fighting']] }, { name: 'Sparrow, the Bumbling Buffoon' }] }, { hand: Array(5).fill(BIRD), heroes: [{ sup: [BIRD] }] }, { phase: 3 });
    g.on(/Quick/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([g.state[0].zoneCharges.map(c => [c.zone, c.heroIdx, c.remaining, c.max]), g.ps[1].hand.length]);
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
