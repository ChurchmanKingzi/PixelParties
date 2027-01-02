'use strict';
// Hilfsprozess zu `abschluss-n12.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Homecoming holt die Creature auch dann auf die Hand, wenn eine Karte sie auf eigenem Weg wegräumt (Hulijings Creature am Zugende, Detection, Monster Nest)
  heimkehrWege: async () => {
    const r = [], H = 'Homecoming';
    let g = await game({ hand: [H], deck: ['Golden Ladybug'], heroes: [{ name: 'Hulijing, the Foxdemon', abil: [MA] }] }, {}, { phase: 2 });
    await g.heroFx(0, 0); await g.end(); r.push([g.ps[0].hand.includes('Golden Ladybug'), g.ps[0].hand.includes(H), g.ps[0].deletedPile, gesamt(g, 'Golden Ladybug')]);
    g = await game({ hand: ['Detection'], heroes: [{ abil: [MA] }] }, { hand: [H], heroes: [{ sup: ['Pure Advantage Camel'] }] }, { phase: 2 });
    await g.play(0, 'Detection', { hero: 0 }); r.push([g.ps[1].hand, g.ps[1].discardPile, g.sup(1)[0]]);
    g = await game({ hand: [H], deck: [BIRD], heroes: [{ sup: ['Monster Nest'] }] }, {}, { phase: 2 }); g.on(/Monster Nest/, BIRD, { kind: 'cardGallery' });
    await g.creature(0, 0, 0); await g.end(); r.push([g.ps[0].hand.includes(BIRD), g.ps[0].deletedPile, gesamt(g, BIRD)]);
    return r;
  },
  // Homecoming fragt nicht, wenn eine Creature nur in die Surprise Zone umgesetzt wird (sie bleibt auf dem Brett)
  heimkehrUmsetzen: async () => {
    const g = await game({ hand: ['Homecoming'], heroes: [{ sup: ['Pure Advantage Camel'] }] }, {}, { phase: 2 });
    await g.creature(0, 0, 0); return [zahl(g, /Homecoming/), g.ps[0].hand.includes('Homecoming'), g.ps[0].surpriseZones[0]];
  },
  // Teleport: Sids Nutzungsrecht an seiner Beute, verbrauchte „once per turn"-Effekte und der zweite Zug des Heroes ziehen mit ihm um
  teleportMarken: async () => {
    const r = [], SID = 'Sid, the King of Thieves', tausch = (g, hero) => { g.on(/Teleport/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); return g.play(0, 'Teleport', { hero }); };
    let g = await game({ hand: ['Teleport'], heroes: [{ name: SID }, { abil: [MA] }] }, { deck: ['Fireball', 'Heavy Hit'] }, { phase: 3 });
    g.on(/Sid/, ['Fireball', 'Heavy Hit'], { kind: 'cardGalleryMulti' }); await g.run(g.e.runHooks('onBeforeHandDraw', { _skipReactionCheck: true }));
    await tausch(g, 1); await g.end(); await g.end(); await g.phase(3); const a = await g.play(0, 'Fireball', { hero: 0 }); r.push([a, g.ps[0].hand.includes('Fireball') && await g.play(0, 'Fireball', { hero: 1 })]);
    g = await game({ hand: ['Teleport'], heroes: [{ hp: 100, abil: [['Cannibalism']], sup: [BIRD, BIRD] }, { abil: [MA] }] }, {}, { phase: 3 });
    const tot = (s) => g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 0 }, g.inst(0, 0, s), 300, 'other', { sourceOwner: 0, canBeNegated: true }));
    await tot(0); await tausch(g, 1); await tot(1); r.push(g.hp(0, 1));
    const K = 'Gon, the Frostbringer'; g = await game({ hand: ['Teleport', 'Fireball'], heroes: [{ name: K, abil: [MA, DM] }, { abil: [DM] }] }, {}, { phase: 3 });
    g.ps[0].bonusActions = { heroIdx: 0, heroOwner: 0, remaining: 1, zweiteAktion: true };   // ein Hero mit zweiter Aktion
    await tausch(g, 0); r.push([g.ps[0].heroes[1].name === K, await g.play(0, 'Fireball', { hero: 1 })]);
    return r;
  },
  // Sid: vor der Starthand genommene Karten sind nicht gezogen — Glimpse of the Future fragt nur, wenn sie wirklich gezogen wurde
  sidStarthand: async () => {
    const r = [], Q = (n) => Array(n).fill('Quick Attack'), GL = 'Glimpse of the Future';
    for (const [held, meins, seins] of [['Sid, the King of Thieves', BIRD, GL], [NIC, GL, 'Quick Attack']]) {
      const g = await game({ rawDeck: [meins, BIRD, 'Teleport', 'Fireball', 'Fireball', BIRD, ...Q(10)], heroes: [{ name: held }] }, { rawDeck: [seins, ...Q(20)] }, { turn: 1, start: false });
      g.on(/Sid/, [GL], { kind: 'cardGalleryMulti' }); await g.run(g.e.runHooks('onBeforeHandDraw', { _skipReactionCheck: true }));
      for (const p of g.ps) { const k = p.mainDeck.splice(0, 5); p.hand.push(...k); k.forEach(c => g.e._trackCard(c, p === g.ps[0] ? 0 : 1, 'hand')); }
      await g.run(g.e.runStartingHandWindow()); r.push([g.ps[0].hand.includes(GL), zahl(g, /Glimpse/)]);
    }
    return r;
  },
  // Heldentod: neben einer von Moana erweckten Ausrüstung geht die gleichnamige normale in die Ablage, die erweckte bleibt
  heldentodGleicherName: async () => {
    const r = [], BB = "The Brewer's Blade";
    for (const erst of [0, 1]) { const g = await game({ hand: ['Fireball'], heroes: [{ name: 'Tempeste Moana, the Rain Singer', abil: [DM] }] }, { heroes: [{ hp: 100, sup: erst ? ['', BB] : [BB, ''] }] }, { phase: 2 });
      g.ps[1].hand.push(BB); g.e._trackCard(BB, 1, 'hand'); g.ps[1].gold = 30; await g.end(); await g.play(1, BB, { hero: 0, slot: erst ? 0 : 1 }); await g.end(); await g.phase(3); g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 });
      r.push([g.sup(1)[0], g.e.cardInstances.filter(c => c.name === BB && c.zone === 'support').map(c => c.zoneSlot), g.ps[1].discardPile]); }
    return r;
  },
  // Create Secret Room: „Activate now" nur für Surprises, die etwas bewirken können; wartet eine auf einen anderen Auslöser, wählt der Nutzer ihr Ziel frei
  geheimraum: async () => {
    const r = [], SR = require('../cards/effects/_secret-room-shared.js');
    for (const n of ['Booby Trap', 'Anti Grav Trap', 'Bounce Trap', 'Noble Mummy Guards', 'Reflection', 'Cybug BEE', 'Cybug LADYBUG', 'Reverse Trap', 'Defending the Gate']) {
      const cd = require('../data/cards.json').find(c => c.name === n), g = await game({ deck: [n], heroes: [{ abil: [x3(cd.spellSchool1 || 'Trapping'), ['Trapping'], x3(cd.spellSchool2 || 'Trapping')] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM], sup: [BIRD] }] }, { phase: 3, active: 1 });
      await g.run(SR.place(g.e, { pi: 0, seite: 0, heroIdx: 0, cardName: n })); let opt;
      g.on(/Secret Room/, (ep) => { opt = ep.options.map(o => o.id).join(); return { optionId: /activate/.test(opt) ? 'activate' : 'no' }; }, { kind: 'optionPicker', always: true }); g.on(/Fireball/, 'hero-0-0', { kind: 'target' });
      await g.play(1, 'Fireball', { hero: 0 }); r.push([n, opt, g.find(new RegExp(n)).filter(p => p.pi === 0 && p.kind === 'target').length, g.ps[0].surpriseZones[0].length]);
    }
    return r;
  },
  // Madame Guillotine: legt ihr eigener Creepy Clown eine Creature auf meine Seite, ist das kein Platzieren des Gegners
  guillotine: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: ['Mischief Militia - Chilly Wizard'], heroes: [{ name: 'Madame Guillotine, the Great Equalizer', sur: 'Creepy Clown in the Box', abil: [SM] }] }, { phase: 3 });
    g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); return [g.sup(0).flat(), zahl(g, /placed a Creature/), zahl(g, /performed an Action/)];
  },
  // "Deadly Poison" tickt auch bei vollen HP: mit Inverted Centaur wird die Heilung zu Schaden
  giftHeilung: async () => {
    const r = [];
    for (const [hp, sup] of [[400, ['Inverted Centaur']], [390, ['Inverted Centaur']], [400, []], [390, []]]) { const g = await game({ heroes: [{ hp, st: { poisoned: { stacks: 2, appliedTurn: 3, appliedBy: 1, deadly: { by: 0 } } } }] }, { heroes: [{ sup }] }, { active: 1, phase: 2 }); await g.end(); r.push(g.hp(0, 0)); }
    return r;
  },
  // Blood-Soaked Coin, Arcane Lamp: genau ein Ziel ist markierbar
  einZiel: async () => {
    const r = []; for (const c of ['Blood-Soaked Coin', 'Arcane Lamp']) { const g = await game({ hand: [c], gold: 60, heroes: [{ sup: [BIRD] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 2 }); await g.play(0, c); r.push([c, g.prompts.find(p => p.kind === 'target')?.pt.config.maxTotal ?? null]); }
    return r;
  },
  // Hulijings Creature verlässt das Brett für alle Karten sichtbar: Non-Fungible Monkee gibt für einen Monkee 4 Gold
  hulijingAbgang: async () => {
    const g = await game({ deck: ['Criminal Monkee'], heroes: [{ name: 'Hulijing, the Foxdemon', abil: [MA], sup: ['Non-Fungible Monkee'] }] }, {}, { phase: 2 });
    await g.heroFx(0, 0); const v = g.ps[0].gold; await g.end(); return g.ps[0].gold - v;
  },
  // Create Secret Room: „Leave it" gilt für den ganzen Spell — Fireball fragt beim Schaden nicht noch einmal, der nächste Spell schon
  geheimraumNein: async () => {
    const r = [], g = await game({ deck: ['Booby Trap'], heroes: [{ abil: [DM, ['Trapping']] }] }, { hand: ['Fireball', 'Burning Finger'], heroes: [{ abil: [DM] }, { name: 'Zhigao, the Heavenly Emperor', abil: [DM] }] }, { phase: 3, active: 1 });
    await g.run(require('../cards/effects/_secret-room-shared.js').place(g.e, { pi: 0, seite: 0, heroIdx: 0, cardName: 'Booby Trap' }));
    g.on(/Secret Room/, { optionId: 'no' }, { always: true }); g.on(/Fireball|Finger/, 'hero-0-0', { kind: 'target', always: true });
    for (const [c, hero] of [['Fireball', 0], ['Burning Finger', 1]]) r.push([await g.play(1, c, { hero }), zahl(g, /Secret Room/), g.ps[0].surpriseZones[0][0] ?? null]);
    return r;
  },
  // Sid und Mulligan: die geraubten Karten gehen ins Deck ihres Besitzers, eigene Tränke ins eigene Potion Deck
  sidMulligan: async () => {
    const { mulliganKarteZurueck } = require('../server.js').skillTestHandlers, G = ['Fireball', 'Heavy Hit'], z = (d) => d.filter(c => G.includes(c)).length;
    const g = await game({ rawDeck: [BIRD, BIRD, 'Teleport'], heroes: [{ name: 'Sid, the King of Thieves' }] }, { rawDeck: [...G, BIRD, BIRD] }, { turn: 1, start: false });
    g.on(/Sid/, G, { kind: 'cardGalleryMulti' }); await g.run(g.e.runHooks('onBeforeHandDraw', { _skipReactionCheck: true }));
    const ps = g.ps[0]; ps.hand.push(...ps.mainDeck.splice(0, 3), 'Acid Vial'); const fremde = new Set(); let tr = 0; const vor = z(ps.hand);
    while (ps.hand.length) if (mulliganKarteZurueck(g.room, 0, fremde)) tr++;
    return [vor, z(ps.mainDeck), z(g.ps[1].mainDeck), ps.mainDeck.length, ps.potionDeck, tr, [...fremde], g.e.cardInstances.filter(c => c.zone === 'hand').length, Object.keys(ps._handLevelOffsetsTransient || {}).length];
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
