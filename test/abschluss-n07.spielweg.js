'use strict';
// Hilfsprozess zu `abschluss-n07.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Arrow Slit antwortet nur auf „Arrow" Artifacts: nicht auf Magic Topaz (der sonst doppelt wirkt und zweimal vorliegt)
  slitTopaz: async () => {
    const g = await game({ hand: ['Attack', 'Magic Topaz', 'Arrow Slit'], gold: 30, heroes: [{ atk: 60, abil: [KF] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3 }); await g.play(0, 'Attack', { hero: 0 });
    const alle = [g.ps[0].hand, g.ps[0].discardPile].flat(); return [alle.filter(n => n === 'Magic Topaz').length, g.ps[0].hand.includes('Arrow Slit'), 900 - g.hp(1, 0)];
  },
  // Breakthrough und Mine! Mine! Mine! nehmen nach der Wahl Pfeile ohne Schadensbezug (Rainbow's Arrow, Racket Arrow)
  pfeileOhneTarget: async () => {
    const r = [];
    for (const [a, sup, sur] of [['Breakthrough', [BIRD], 'Booby Trap'], ['Mine! Mine! Mine!', [BIRD, 'Diver Helmet']]]) for (const p of ["Rainbow's Arrow", 'Racket Arrow']) {
      const g = await game({ hand: [a, p], gold: 30, heroes: [{ abil: [KF] }] }, { heroes: [{ sup, sur }] }, { phase: 3 }); await g.play(0, a, { hero: 0 }); r.push([zahl(g, new RegExp(p + ' \\|')), g.ps[0].hand.length, g.sup(1)[0][0]]); }
    return r;
  },
  // You! Help! und Blood Rock richten beim Spielen keinen Schaden an: Angelfeather Arrow wird nicht angeboten (an Expedition schon, Entscheidung 216), Rainbow's Arrow erst nach der Wahl
  pfeileOhneSchaden: async () => {
    const r = [];
    for (const a of ['You! Help!', 'Expedition', 'Blood Rock']) for (const ab of [0, 1]) { const g = await game({ hand: [a, 'Angelfeather Arrow', "Rainbow's Arrow"], gold: 30, heroes: [{ abil: [KF], sup: [BIRD] }] }, {}, { phase: 3 });
      if (ab) g.on(new RegExp('^' + a.slice(0, 4)), null, { kind: 'target' }); await g.play(0, a, { hero: 0 }); r.push([a, g.ps[0].hand.includes('Angelfeather Arrow') && !g.prompts.some(p => p.ep?.cards?.some(c => c.name === 'Angelfeather Arrow')), zahl(g, /Rainbow/), g.ps[0].hand.includes(a), g.ps[0].hand.includes("Rainbow's Arrow")]); }
    return r;
  },
  // Muscle Training und Unlikely Encounter, denen Rainbow's Arrow die Karte aus dem Deck wegzieht, sind gespielt und kommen nicht zurück auf die Hand
  pfeilKeinAbbruch: async () => {
    const r = [];
    for (const [a, k, ab] of [['Muscle Training', 'Fighting', ['Fighting']], ['Unlikely Encounter', 'Bow Sniper Darge', KF]]) { const g = await game({ hand: [a, "Rainbow's Arrow"], deck: [k, BIRD], gold: 30, heroes: [{ abil: [ab] }] }, {}, { phase: 3 });
      await g.play(0, a, { hero: 0 }); r.push([g.ps[0].hand.includes(a), g.ps[0].discardPile.includes(a), g.ps[0].hand.includes(k)]); }
    return r;
  },
  // Attack als Zusatzaktion (Coffee) und über Love Shot: erst das Ziel, dann die Pfeile — ein Abbruch der Zielwahl kostet keinen Pfeil
  sofortPfeile: async () => {
    const r = [], A = 'Angelfeather Arrow';
    for (const ab of [0, 1]) for (const w of ['Coffee', 'Love Shot']) { const g = await game({ hand: [w, 'Attack', A], gold: 30, heroes: [{ atk: 60, abil: [KF, ['Charme', 'Charme', 'Charme'], SU], ...(w === 'Coffee' ? { st: { burned: { appliedTurn: 3, appliedBy: 1 } } } : {}) }] }, { heroes: [{ hp: 900, maxHp: 900, atk: 60, abil: [KF] }] }, { phase: w === 'Love Shot' ? 3 : 2 });
      let n = 0; g.on(/./, (ep, g) => n++ ? { cancelled: true } : { cardName: 'Attack', handIndex: g.ps[0].hand.indexOf('Attack'), heroIdx: 0 }, { kind: 'heroAction', always: true }); g.on(/Coffee/, ['hero-0-0'], { kind: 'target' }); g.on(/^Love/, 'hero-1-0', { kind: 'target' });
      g.on(/^Attack/, ab ? null : 'hero-1-1', { kind: 'target', always: true }); await g.play(0, w, { hero: 0 });
      const i = g.prompts.findIndex(p => /^Attack/.test(p.title) && p.kind === 'target'), j = g.prompts.findIndex(p => /Angelf/.test(p.title)); r.push([w, ab, j < 0 ? 'nie' : j > i, g.ps[0].hand.includes(A), g.ps[0].hand.includes('Attack'), 400 - g.hp(1, 1)]); }
    return r;
  },
  // The Eighth Circle of Hell, Intrude, Cybug CENTIPEDE: das Mitziehen ist selbst ein Zug durch einen Effekt — sein Gegner darf darauf mit einer Eighth bzw. CENTIPEDE antworten
  circleZug: async () => {
    const r = [], E = 'The Eighth Circle of Hell', C = 'Cybug CENTIPEDE'; let n = 0;
    let g = await game({ area: E }, { area: E }, { phase: 2 }); g.on(/Eighth/, () => n++ ? { cancelled: true } : { confirmed: true }, { p: 1, always: true }); const h = () => g.ps.map(p => p.hand.length), v = h();
    await g.run(g.e.actionDrawCards(0, 3, { source: 'x' })); await g.settle(); r.push(g.find(/Eighth/).map(p => p.pi), h().map((x, i) => x - v[i]), g.gs.areaZones.flat().length);
    g = await game({ hand: ['Wheels'], heroes: [{ sur: C, abil: [SM] }] }, { area: E }, { phase: 2 }); const w = h(); await g.run(g.e.actionDrawCards(0, 2, { source: 'x' })); await g.settle(); r.push(zahl(g, /CENTIPEDE/), h().map((x, i) => x - w[i]));
    g = await game({ area: E }, { heroes: [{ sup: ['Intrude'] }] }, { phase: 2 }); g.on(/^Intrude/, { option: 'third' }, { p: 1 }); g.on(/Eighth/, 'yes', { p: 0 }); g.on(/Eighth/, 'no', { p: 1 }); const u = h(); await g.run(g.e.actionDrawCards(0, 2, { source: 'x' })); await g.settle(); r.push(g.find(/Eighth|Intrude/).map(p => p.pi + p.title), h().map((x, i) => x - u[i]));
    g = await game({ hand: ['Wheels'], heroes: [{ sur: C, abil: [SM] }] }, { heroes: [{ sup: ['Tuscan Artist'] }] }, { phase: 2 }); const t = h(); await g.run(g.e.actionDrawCards(1, 2, { source: 'x' })); await g.settle(); r.push(zahl(g, /CENTIPEDE/), h().map((x, i) => x - t[i]), g.sup(0)[0][0]);
    return r;
  },
  // The Third Circle of Hell: die gewählte Area wird direkt gespielt und kommt nie auf die Hand (Skeleton Demon schweigt); bei mehreren möglichen Heroes wird der Wirker gewählt
  drittesKreisSpiel: async () => {
    const r = [], K = n => `The ${n} Circle of Hell`;
    for (const zwei of [0, 1]) { const g = await game({ hand: [], deck: [BIRD, K('Fourth'), BIRD, K('Second'), BIRD, BIRD, BIRD], heroes: [{ abil: [zwei ? DM : KF] }, { abil: [DM] }] }, { heroes: [{ sup: ['Skeleton Demon'] }] }, { phase: 3 });
      g.on(/^The Third/, K('Fourth'), { kind: 'cardGallery' }); g.on(/^The Fourth/, 'hero-0-1', { kind: 'target' }); g.on(/^The Second/, 'no'); g.e.legeInStapel(0, 'deleted', K('Third')); await g.settle();
      r.push([g.gs.areaZones[0], zahl(g, /Skeleton Demon/), zahl(g, /Which Hero/), g.ps[0].hand.length, g.ps[0].deletedPile.length, g.gs.currentPhase]); }
    return r;
  },
  // Golden Arrow wird nur angeboten, wenn die Attack genau 1 Ziel trifft (Whirlwind Strike, Ricochet, Ultimate Destroyer Punch: nicht)
  goldenEinZiel: async () => {
    const r = [];
    for (const [a, z] of [['Whirlwind Strike', ['hero-1-0', 'hero-1-1']], ['Whirlwind Strike', ['hero-1-0']], ['Whirlwind Strike', ['hero-1-1']], ['Ricochet', 'hero-1-1'], ['Ultimate Destroyer Punch', 'equip-1-0-0']]) {
      const g = await game({ hand: [a, 'Golden Arrow'], heroes: [{ atk: 60, abil: [KF] }] }, { heroes: [{ hp: 900, maxHp: 900, sup: [BIRD] }, { hp: 900, maxHp: 900 }] }, { phase: 3 }); const v = g.ps[0].gold; g.on(new RegExp('^' + a), z, { kind: 'target' });
      await g.play(0, a, { hero: 0 }); r.push([a, zahl(g, /Golden Arrow/), g.ps[0].gold - v]); }
    return r;
  },
  // Pfeile, Darges Bonus und Elixir of Strength gehören zum Schaden, den Johanna halbiert und den Brachion, Mean Cute Cat & Co. in ihrer Frage nennen; er kommt am Ersatzziel nicht noch einmal dazu
  pfeilUmleiter: async () => {
    const r = [], zahlen = (g, re) => (g.find(re)[0]?.msg || '').match(/\d+/g);
    for (const [held, p, el] of [['Zamorin, the Spice Rajah', 'Angelfeather Arrow'], ['Bow Sniper Darge', 'Angelfeather Arrow'], ['Zamorin, the Spice Rajah', 'Golden Arrow'], ['Zamorin, the Spice Rajah', 'Flame Arrow', 1]]) for (const u of ['Johanna', 'Brachion']) {
      const g = await game({ hand: [BIRD, BIRD], heroes: [u === 'Johanna' ? { name: 'Johanna, Crusader of Light', hp: 450 } : {}, { sup: u === 'Brachion' ? ['Gigantisaur Brachion'] : [] }] }, { hand: ['Attack', p, ...(el ? ['Elixir of Strength'] : [])], gold: 40, heroes: [{ name: held, atk: 60, abil: [KF] }] }, { phase: 2, active: 1 });
      if (el) { g.on(/^Elixir/, 'hero-1-0', { kind: 'target' }); await g.play(1, 'Elixir of Strength'); } await g.phase(3); g.on(/^Attack/, 'hero-0-1', { kind: 'target', p: 1 }); const v = [g.hp(0, 0), g.hp(0, 1), g.hp(0, 1, 0), g.ps[1].gold]; await g.play(1, 'Attack', { hero: 0 });
      r.push([p, el || held.slice(0, 3), v[0] - g.hp(0, 0), v[1] - g.hp(0, 1), v[2] && v[2] - (g.hp(0, 1, 0) ?? 0), g.ps[1].gold - v[3], !!g.ps[1].goldLocked, zahlen(g, new RegExp(u))]); }
    return r;
  },
  // Wird der Schaden auf eine Creature umgelenkt (Gigantisaur Brachion, Mean Cute Cat), gelten Burn und Poison der Pfeile und der Freeze von Elixir of Cold nur dem gewählten Hero
  pfeilStatusUmgeleitet: async () => {
    const r = [];
    for (const sup of [['Gigantisaur Brachion'], ['Mean Cute Cat', 'Gigantisaur Stegon']]) for (const p of ['Flame Arrow', 'Poisoned Arrow', 'Hydra Blood Arrow', 'Elixir of Cold']) { const g = await game({ hand: [BIRD, BIRD], heroes: [{ sup }] }, { hand: ['Attack', p], gold: 40, heroes: [{ atk: 60, abil: [KF] }] }, { phase: 2, active: 1 });
      if (p === 'Elixir of Cold') { g.on(/^Elixir/, 'hero-1-0', { kind: 'target' }); await g.play(1, p); } await g.phase(3); g.on(/^Attack/, 'hero-0-0', { kind: 'target', p: 1 }); g.on(/^Mean/, 'equip-0-0-1', { kind: 'target' }); g.on(/Stegon/, 'no'); await g.play(1, 'Attack', { hero: 0 });
      const st = o => ['burned', 'poisoned', 'frozen'].filter(k => o?.[k]).join('+'); r.push([p, st(g.ps[0].heroes[0].statuses), st(g.inst(0, 0, sup.length - 1)?.counters), 400 - g.hp(0, 0)]); }
    return r;
  },
  // Gigantisaur Raptoren holt King Trex auch bei vollem Brett: er nimmt den Platz des geopferten Gigantisaurs; eine zweite Kopie bleibt auf der Hand
  raptorenTrex: async () => {
    const r = [], G = n => 'Gigantisaur ' + n, B = [BIRD, BIRD, BIRD];
    for (const voll of [1, 0]) { const g = await game({ hand: [G('Raptoren'), G('King Trex'), G('King Trex')], heroes: [{ abil: [SM], sup: ['', BIRD, BIRD] }, { abil: [SM], sup: voll ? B : [G('Stegon')] }, { sup: B }] }, {}, { phase: 3 });
      g.on(/^Gigantisaur Raptoren/, (ep) => { r.push(ep.zones.length); return { owner: 0, heroIdx: 1, slotIdx: 0 }; }, { kind: 'zonePick' }); await g.play(0, G('Raptoren'), { hero: 0, slot: 0 }); r.push([g.sup(0)[0][0], g.sup(0)[1][0], g.ps[0].hand.filter(n => n === G('King Trex')).length, g.ps[0].discardPile]); }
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
