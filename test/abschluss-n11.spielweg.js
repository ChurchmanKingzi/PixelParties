'use strict';
// Hilfsprozess zu `abschluss-n11.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Hatusbal: die Bonuskarte kommt erst nach dem ganzen Effekt (Kitsune wirft sie nicht mit ab, Tanuki Escape sucht vorher, Orphy fragt nach dem Nachziehen der Leadership); unter dem Stab fällt sie aus
  hatusbalDanach: async () => {
    const HA = 'Hatusbal, the Leader of Tusca', K = 'Rebelliokai Kind Kitsune', r = [], folge = (g) => g.log(/hatusbal_draw|kitsune|tanuki_escape|deck_search|staff_of/).map(l => l.type + (l.drawn ?? ''));
    let g = await game({ hand: ['Kitsune Transformation'], deck: ['Elven Archer', 'Elven Leader', 'Heal'], discard: [K, BIRD], heroes: [{ name: HA, abil: [MA, SM] }] }, {}, { phase: 3 });
    g.on(/Kitsune.*discard pile/, [K, BIRD], { kind: 'cardGalleryMulti' }); g.on(/Kitsune.*from your deck/, ['Elven Archer', 'Elven Leader'], { kind: 'cardGalleryMulti' }); await g.play(0, 'Kitsune Transformation', { hero: 0 }); r.push(folge(g), g.ps[0].hand.length, g.ps[0].discardPile.length);
    g = await game({ hand: ['Tanuki Escape', 'Heal', 'Fireball'], deck: ['Icebolt', BIRD], discard: ['Rebelliokai Timid Tanuki', 'Rebelliokai Timid Tanuki', 'Rebelliokai Terror Tengu'], heroes: [{ name: HA, abil: [SU] }] }, {}, { phase: 3 });
    g.on(/Tanuki/, ['Heal', 'Fireball'], { kind: 'handPick' }); await g.play(0, 'Tanuki Escape', { hero: 0 }); r.push(folge(g), g.gs.turn);
    g = await game({ hand: ['Heal', 'Fireball', 'Icebolt', BIRD], heroes: [{ name: HA, abil: [x3('Leadership')], sup: ['Bonded Companion Orphy'] }] }, {}, { phase: 2 });
    g.on(/Leadership/, ['Heal', 'Fireball']); g.on(/Orphy/, (ep, g) => { r.push(['Orphy sieht', g.ps[0].hand.length]); return null; }); await g.freeAbility(0, 0, 0); r.push(g.ps[0].hand.length);
    g = await game({ hand: ['Staff of the Teleporter', 'Heal', 'Fireball'], heroes: [HA] }, {}, { phase: 2 }); g.on(/Staff/, ['Heal', 'Fireball'], { kind: 'handPick' }); await g.play(0, 'Staff of the Teleporter'); r.push(folge(g), g.ps[0].hand.length);
    return r;
  },
  // Zielwahl von Creature-Effekten: die Schadenszahl stimmt (Boni des Heroes zählen nicht mit, Angler Angels +50 schon, nur beim ersten Treffer im Zug, nach dem Verdoppeln und nicht unter Spirit of the Ultimate Gun)
  schadensVorschau: async () => {
    const r = [];
    for (const [c, x] of [['Fun-Fun Circus Strongman', 'Frog Race Boat'], ['Fun-Fun Circus Strongman', 'Angler Angel'], ['Elven Archer', 'Angler Angel'], ['Elven Leader', 'Angler Angel'], ['Elven Archer', 'Spirit of the Ultimate Gun'], ['Cosmic Skeleton', 'Angler Angel'], ['Lunatic Golem', 'Angler Angel'], ['Disgruntled Forest Warden', 'Angler Angel']]) {
      const g = await game({ hand: ['Heal'], heroes: [{ abil: [SM, MA], sup: [c, x, c === 'Lunatic Golem' ? 'Lunatic Cycle - New Moon' : ''] }, { sup: [x === 'Spirit of the Ultimate Gun' ? 'Angler Angel' : ''] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 2 });
      if (/Strong/.test(c)) g.inst(0, 0, 0).counters.applause = 3;
      const hp = [g.hp(1, 0)]; g.on(new RegExp(c), (pt, g) => { hp.push(g.hp(1, 0)); return ['hero-1-0']; }, { kind: 'target', always: true }); await g.creature(0, 0, 0); hp.push(g.hp(1, 0)); hp.shift();
      r.push([c, x, g.find(new RegExp(c)).filter(p => p.kind === 'target').map((p, i) => [(/deal (\d+)/i.exec(p.msg) || [])[1], hp[i] - hp[i + 1]])]); }
    return r;
  },
  // Zurückmischen unter Tuscan Artist (Orphy, Elana, Staff of the Teleporter, Crescent Moon): werden genau 2 oder 3 Karten nicht nachgezogen, warnt es vorher; „Back" führt zurück, nichts ist verloren
  mischWarnung: async () => {
    const r = [], T = { heroes: [{ sup: ['Tuscan Artist'] }] }, M = [['Bonded Companion Orphy', ['Fireball', BIRD]], ['Staff of the Teleporter', ['Heal', 'Fireball']], ['Lunatic Cycle - Crescent Moon', ['Heal', 'Fireball']], ['Elana, the Rocky Rebel', null]];
    for (const [k, wahl] of M) for (const ja of ['no', 'yes']) {
      const g = await game({ hand: ['Staff of the Teleporter', 'Heal', 'Fireball', BIRD].filter(n => n !== 'Staff of the Teleporter' || n === k).slice(0, k.startsWith('Elana') ? 1 : 4), heroes: [{ name: k.startsWith('Elana') ? k : undefined, abil: [['Leadership'], SM], sup: [/Orphy/.test(k) ? k : /Crescent/.test(k) ? k : '', /Crescent/.test(k) ? 'Lunatic Cycle - New Moon' : ''] }] }, T, { phase: /Crescent/.test(k) ? 3 : 2 });
      g.on(/Tuscan Artist negates/, ja); if (wahl) g.on(new RegExp(k), wahl, { kind: 'handPick' }); g.on(new RegExp(k), null, { kind: 'handPick' }); g.on(/Leadership/, ['Heal'], { kind: 'handPick' });
      if (/Orphy/.test(k)) await g.freeAbility(0, 0, 0); else if (/Elana/.test(k)) await g.heroFx(0, 0); else if (/Staff/.test(k)) await g.play(0, k); else await g.play(0, BIRD, { hero: 0, slot: 2 });
      r.push([k, ja, zahl(g, /Tuscan Artist negates/), g.ps[0].hand.length]); }
    return r;
  },
  // Sparkfly Queen: Architect-Gabe nur, wenn sie wirklich Karten zieht; „Potion" nimmt nur Potions aus dem Hauptdeck (Nicolas), nie aus dem Potion Deck (Entscheidung 182)
  queenModi: async () => {
    const r = [], gabe = (g, n) => require('../cards/effects/_sparkfly-shared.js').grantInheritedAbility(g.inst(0, 0, 0), n);
    for (const [zahlG, artist] of [[1, ''], [4, ''], [4, 'Tuscan Artist'], [6, 'Tuscan Artist']]) {
      const g = await game({ hand: ['Heal'], heroes: [{ sup: ['Sparkfly Queen'] }] }, { hand: Array(zahlG).fill('Heal'), heroes: [{ sup: [artist] }] }, { phase: 2 }); gabe(g, 'Sparkfly Architect'); g.inst(0, 0, 0).counters._sparkflyQueenModeUsed = { main: g.gs.turn }; await g.settle();
      r.push([zahlG, !!artist, g.state[0].activatableCreatures[0].canActivate, await g.creature(0, 0, 0), g.ps[0].hand.length]); }
    const g = await game({ heroes: [{ sup: ['Sparkfly Queen', 'Sparkfly Worker'] }] }, { deck: ['Acid Vial', 'Heal'], potions: ['Bottled Flame'], heroes: ['Nicolas, the Hidden Alchemist'] }, { phase: 2 }); g.on(/Declare/, { optionId: 'potion' }); await g.creature(0, 0, 0);
    r.push([g.ps[0].hand.filter(n => n !== 'Quick Attack').sort(), g.ps[1].potionDeck, g.ps[1].mainDeck.includes('Acid Vial'), g.find(/Sparkfly Queen \| Choose/)[0].msg.includes('Potion deck')]);
    return r;
  },
  // Sparkfly Queen: eine genommene Surprise bleibt am Hero der Queen um 3 Stufen gesenkt, wenn er sie setzt — er kann sie aktivieren; ein anderer Hero nicht
  queenSurprise: async () => {
    const r = [];
    for (const [k, hero] of [['Booby Trap', 0], ['Firewall', 0], ['Booby Trap', 1]]) { const g = await game({ heroes: [{ sup: ['Sparkfly Queen'] }] }, { hand: ['Fireball'], deck: [k, k], heroes: [{ abil: [DM] }] }, { phase: 2 });
      g.on(/Choose 1/, [k]); await g.creature(0, 0, 0); const ok = await g.play(0, k, { hero, set: true }), stufe = g.state[0].players[0].surpriseEffectiveLevels[hero];
      await g.end(); await g.phase(3); g.on(/Fireball/, 'hero-0-' + hero, { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([k, hero, ok, stufe, zahl(g, new RegExp(k)), g.hp(1, 0)]); }
    return r;
  },
  // Shroomasaur mit dem Namen einer Elven-, Cardinal-Beast- oder Circus-Creature zählt als solche: der Rider kommt, das vierte Cardinal Beast gewinnt, der Director reagiert auch bei Tod durch Schaden
  shroomNamen: async () => {
    const r = [], S = 'Shroomasaur', tot = async (g) => { await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0), 500, 'other', { sourceOwner: 1 })); await g.settle(); };
    for (const name of ['Elven Archer', 'Fun-Fun Circus Clown', BIRD]) { const g = await game({ hand: ['Elven Rider', 'Heal', 'Heal'], deck: ['Elven Druid'], heroes: [{ abil: [SM], sup: [S, 'Fun-Fun Circus Director'] }] }, {}, { phase: 2 });
      g.on(/Shroomasaur/, name); await g.creature(0, 0, 0); await tot(g); r.push([name, zahl(g, /Elven Rider \| An/), zahl(g, /Fun-Fun Circus Director/), g.sup(0)[0][0], g.ps[0].hand.includes(S)]); }
    const CB = (n) => 'Cardinal Beast ' + n;
    for (const name of ['Baihu', 'Zhuque']) { const g = await game({ heroes: [{ sup: [CB('Xuanwu'), CB('Zhuque'), CB('Qinglong')] }, { sup: [S] }] }, {}, { phase: 2 }); g.on(/Shroomasaur/, CB(name)); await g.creature(0, 1, 0); r.push([name, g.over || null]); }
    return r;
  },
  // Fun-Fun Circus Director: fällt er im selben Schlag wie eine andere Circus-Creature, reagiert er nicht — gleich, in welcher Zone er liegt
  directorFaelltMit: async () => {
    const r = [], D = 'Fun-Fun Circus Director', ST = 'Fun-Fun Circus Strongman';
    for (const [sup, ziele] of [[[ST, D], ['equip-0-0-0', 'equip-0-0-1']], [[D, ST], ['equip-0-0-0', 'equip-0-0-1']], [[ST, D], ['equip-0-0-0']]]) { const g = await game({ hand: ['Heal', 'Heal'], heroes: [{ sup }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      g.inst(0, 0, sup.indexOf(ST)).counters.applause = 3; g.on(/Fireball/, ziele, { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([zahl(g, /Circus Director/), g.ps[0].hand, g.inst(0, 0, 1)?.counters.applause || 0]); }
    return r;
  },
  // Eine negierte oder gefrorene Sparkfly gibt der Queen keine Gabe; eine negierte Greatmaw Remora ist im Beschwörungszug kein Opfer und geht später in die Ablage statt gelöscht zu werden
  negierteOpfer: async () => {
    const r = [], NE = x3('Necromancy');
    for (const neg of [false, true]) { const g = await game({ hand: ["Hive's Crown", 'Sparkfly Queen'], heroes: [{ sup: ['Sparkfly Worker'] }] }, {}, { phase: 2 }); if (neg) await g.run(g.e.applyCreatureStatus(g.inst(0, 0, 0), 'frozen', { sourceOwner: 1, source: 'x', duration: 2 })); await g.play(0, "Hive's Crown"); r.push([neg, g.sup(0)[0][0], g.inst(0, 0, 0).counters._sparkflyGifts || {}]); }
    let g = await game({ hand: ["Hive's Crown", 'Sparkfly Queen'], discard: ['Sparkfly Architect'], heroes: [{ abil: [NE, SM] }] }, {}, { phase: 2 }); await g.freeAbility(0, 0, 0); await g.play(0, "Hive's Crown"); r.push(['Necromancy', g.sup(0)[0][0], g.inst(0, 0, 0).counters._sparkflyGifts || {}]);
    g = await game({ discard: ['Greatmaw Remora'], heroes: [{ abil: [NE, SM], sup: ['Greatmaw Shark', 'Greatmaw Shark'] }] }, {}, { phase: 2 }); await g.freeAbility(0, 0, 0); await g.creature(0, 0, 0); r.push(g.find(/Shark — Sac/)[0].names);
    for (const neg of [0, 1]) { g = await game({ heroes: [{ sup: ['Greatmaw Shark', 'Greatmaw Remora'] }] }, {}, { phase: 2 }); if (neg) g.inst(0, 0, 1).counters.negated = 1; g.on(/Shark — Sac/, 'equip-0-0-1'); await g.creature(0, 0, 0); r.push([neg, g.ps[0].discardPile, g.ps[0].deletedPile]); }
    for (const c of ['', 'The Creepy Clown of Heaven']) { g = await game({ hand: ['Greatmaw Remora', BIRD], heroes: [{ abil: [SM], sup: ['Greatmaw Shark', c] }] }, {}, { phase: 2 }); await g.play(0, 'Greatmaw Remora', { hero: 0, slot: 2 }); r.push([!!c, g.state[0].summonBlocked]); }
    return r;
  },
  // Tuscan Artist und Tuscan Aristocrat sperren nichts mehr aus, solange The Creepy Clown of Heaven ihren Effekt negiert (Adventurousness bringt Gold, Leadership warnt nicht und zieht)
  tuscanUnterClown: async () => {
    const r = [];
    for (const c of ['', 'The Creepy Clown of Heaven']) {
      let g = await game({ gold: 0, heroes: [{ abil: [['Adventurousness']] }, { sup: [c] }] }, { heroes: [{ sup: ['Tuscan Aristocrat'] }] }, { phase: 3 }); const a = await g.ability(0, 0, 0), gold = g.ps[0].gold;
      g = await game({ hand: ['Wheels', 'Heal', 'Heal'], heroes: [{ abil: [['Leadership', 'Leadership']] }, { sup: [c] }] }, { heroes: [{ sup: ['Tuscan Artist'] }] }, { phase: 2 }); g.on(/Leadership/, ['Heal', 'Heal'], { kind: 'handPick' }); await g.freeAbility(0, 0, 0);
      r.push([!!c, a, gold, zahl(g, /Tuscan Artist negates/), g.ps[0].hand.length]); }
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
