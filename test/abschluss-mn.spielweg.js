'use strict';
// Hilfsprozess zu `abschluss-mn.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Loyal Bone Dog lässt sich aus der Hand beschwören wie jede Lv-1-Creature (Handkarte nicht grau); die Reaktion aus der Hand bleibt
  boneDog: async () => {
    const D = 'Loyal Bone Dog', g = await game({ hand: [D], heroes: [{ abil: [['Summoning Magic']] }] }, {}, { phase: 3 }), grau = g.state[0].players[0].neverPlayableCards.includes(D);
    return [grau, await g.play(0, D, { hero: 0 }), g.sup(0)[0][0], g.ps[0].hand.includes(D)];
  },
  // Zwei Loyal Bone Dogs: je gefallener Creature genau eine Frage; die zweite Kopie bleibt für das nächste Opfer
  boneDogZwei: async () => {
    const D = 'Loyal Bone Dog', r = [];
    for (const sup of [['Loyal Beagle'], ['Loyal Beagle', 'Loyal Rottweiler']]) { const g = await game({ hand: [D, D], heroes: [{ sup }] }, { hand: ['Whirlwind Strike'], heroes: [{ abil: [KF], atk: 200 }] }, { active: 1, phase: 3 });
      g.on(/Whirl/, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(1, 'Whirlwind Strike', { hero: 0 }); r.push(zahl(g, /Activate Loyal Bone Dog/), g.ps[0].hand.length, g.sup(0)[0]); }
    return r;
  },
  // Guardian Beast Niu verstärkt die ganze nächste Attack (alle Ziele, auch das zweite Ziel von Andras); Capture und eine negierte Attack verbrauchen den Bonus
  niu: async () => {
    const r = [], start = async (hand, b = {}, h0 = {}) => { const g = await game({ hand, gold: 40, discard: x3(BIRD), heroes: [{ abil: [KF], sup: ['Guardian Beast Niu'], ...h0 }] }, { heroes: [{ sup: ['Trident Spirit - Hammer Absorbed'] }, {}], ...b }, { phase: 2 });
      g.on(/delete/, { selectedIndices: [0, 1] }, { p: 0 }); await g.creature(0, 0, 0); g.on(/Whirl/, ['hero-1-0', 'hero-1-1'], { kind: 'target' }); await g.phase(3); return g; };
    const treffer = (g) => [400 - g.hp(1, 0), 400 - g.hp(1, 1), 250 - (g.hp(1, 0, 0) ?? 250)];
    let g = await start(['Whirlwind Strike']); await g.play(0, 'Whirlwind Strike', { hero: 0 }); r.push(treffer(g));
    g = await start(['Quick Attack'], {}, { name: 'Andras, the Human Weapon', atk: 40 }); g.on(/Quick/, 'hero-1-0', { kind: 'target' }); g.on(/./, 'hero-1-1', { kind: 'target', p: 0 }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(treffer(g));
    g = await start(['Capture', 'Quick Attack'], { heroes: [{ sup: [BIRD] }, {}] }); g.on(/Capture/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Capture', { hero: 0 }); r.push(!!g.ps[0].heroes[0].buffs?.niu_enhanced);
    g = await start(['Critical Strike'], { hand: ["The Master's Plan"], heroes: [{ abil: [DE] }, {}] }); await g.play(0, 'Critical Strike', { hero: 0 }); r.push(treffer(g), !!g.ps[0].heroes[0].buffs?.niu_enhanced);
    return r;
  },
  // Loyal Labradoodle verringert auch den Schaden am Mut-Ant King's Egg („cannot be negated (but it can still be reduced)")
  labradoodle: async () => {
    const g = await game({ heroes: [{ sup: ['Loyal Labradoodle', "Mut-Ant King's Egg"] }] }, { hand: ['Attack'], heroes: [{ abil: [KF], atk: 80 }] }, { active: 1, phase: 3 });
    g.on(/./, 'equip-0-0-1', { kind: 'target', p: 1 }); await g.play(1, 'Attack', { hero: 0 }); return 200 - g.hp(0, 0, 1);
  },
  // Wird eine Ausrüstung für 4 Gold in die letzte freie Zone gelegt, kann Criminal Monkee diese Zone nicht nehmen (Handspiel, Cool Repair, Dajan); bei der Löschung für Hammer Throw nimmt auch Cute Hydra sie nicht
  zoneVergeben: async () => {
    const r = [], C = 'Criminal Monkee', B3 = x3(BIRD), voll = [{ abil: [SM], sup: [BIRD, BIRD] }, { sup: B3 }, { sup: B3 }];
    let g = await game({ hand: ['Cloak of Edge', C], heroes: voll }, {}, { phase: 2 }); await g.play(0, 'Cloak of Edge', { hero: 0, slot: 2 }); r.push(g.sup(0)[0][2], g.ps[0].hand.includes(C));
    g = await game({ hand: ['Cool Repair', C], discard: ['Warhorse'], heroes: voll }, {}, { phase: 2 }); await g.play(0, 'Cool Repair'); r.push(g.sup(0)[0][2], g.ps[0].gold);
    g = await game({ hand: ['Cloak of Edge', 'Cute Hydra', 'Cute Hydra', 'Cute Hydra', 'Cute Hydra'], heroes: [{ abil: [SM, DE, SM], sup: [BIRD, BIRD] }, { sup: B3 }, { sup: B3 }] }, {}, { phase: 2 }); g.ps[0].itemLocked = true;
    g.on(/Item Lock/, 'Cute Hydra'); await g.play(0, 'Cloak of Edge', { hero: 0, slot: 2 }); r.push(g.sup(0)[0][2]);
    return r;
  },
  // Gift stapelt sich auch beim Weitergeben: Tea (Creature 1 + 3, Hero 1 + 3), Cactus Creature und Reflection dürfen ein schon stärker vergiftetes Ziel wählen, dessen Stapel wachsen
  giftWeiter: async () => {
    const r = [], gift = (n) => ({ poisoned: { appliedTurn: 3, appliedBy: 1, stacks: n } }), vor = (g, i, n) => { i.counters.poisoned = 1; i.counters.poisonStacks = n; };
    for (const z of ['equip-1-0-0', 'hero-1-1']) { const g = await game({ hand: ['Tea'], heroes: [{ st: gift(3) }] }, { heroes: [{ sup: [BIRD] }, { st: gift(4) }] }, { phase: 2, after: (g) => vor(g, g.inst(1, 0, 0), 1) }); g.on('Inflict', z); await g.play(0, 'Tea'); r.push(z[0] === 'e' ? g.inst(1, 0, 0).counters.poisonStacks : g.ps[1].heroes[1].statuses.poisoned.stacks); }
    let g = await game({ hand: ['Poison Vial'] }, { heroes: [{ sur: 'Cactus Creature', abil: [SM] }, { st: gift(5) }, null] }, { phase: 2 }); g.on(/Poison Vial/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Poison Vial'); r.push(g.ps[1].heroes.map(h => h?.statuses?.poisoned?.stacks || 0));
    g = await game({ hand: ['Poison Vial'], heroes: [{ st: gift(5) }, null, null] }, { heroes: [{ sur: 'Reflection', abil: [MA] }] }, { phase: 2 }); g.on(/Poison Vial/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Poison Vial'); r.push(g.ps[0].heroes[0].statuses.poisoned.stacks >= 5, g.ps[1].heroes[0].statuses?.poisoned?.stacks || 0);
    return r;
  },
  // Javelin Throw: ein Hero, der in diesem Zug keine Action ausführen darf (Treasure Hunter's Backpack, Bound, spielerweite Sperre), wirft nicht
  javelin: async () => {
    const r = [], J = 'Javelin Throw';
    for (const m of ['', 'rucksack', 'bound', 'spieler']) { const g = await game({ hand: [J], heroes: [{ sup: ['Bamboo Staff'], ...(m === 'bound' ? { st: { bound: { appliedTurn: 4, appliedBy: 1, duration: 3 } } } : {}) }] }, {}, { phase: 2 });
      if (m === 'rucksack') g.ps[0].heroes[0]._actionLockedTurn = g.gs.turn; if (m === 'spieler') g.ps[0]._playerActionLockedTurn = g.gs.turn; g.on(/Javelin/, 'hero-1-0', { kind: 'target' }); g.on(/Javelin/, 'hero-0-0', { kind: 'target' }); await g.play(0, J); r.push(g.ps[0].hand.includes(J)); }
    return r;
  },
  // Skull Necklace und Glass of Marbles lösen aus, wenn Pollution Tokens oder Pollution Piranha sie aus der Hand löschen; für Hammer Throw gelöscht macht Skull Necklace 200, das Handlimit am Zugende löst nicht aus
  handGeloescht: async () => {
    const r = [], S = 'Skull Necklace', M = 'Glass of Marbles', schaden = (g) => g.prompts.filter(p => p.title === S).map(p => +p.msg.match(/(\d+) damage/)[1]);
    for (const c of [S, M]) { let g = await game({ hand: ['Null Zone', c, BIRD, BIRD, BIRD, BIRD, BIRD], heroes: [{ abil: [MA] }] }, {}, { phase: 3 }), d; g.on(/^Pollution \|/, c, { kind: 'forceDiscard' }); d = g.ps[0].mainDeck.length; await g.play(0, 'Null Zone'); r.push(schaden(g), d - g.ps[0].mainDeck.length);
      g = await game({ hand: [c, 'The Yeeting'], heroes: [{ sup: ['Pollution Piranha'] }], gold: 40 }, {}, { phase: 2 }); g.on('Piranha', c); g.on(/^The Yeeting \|/, 'hero-0-1'); g.on(/Choose Target/, 'equip-0-0-0'); d = g.ps[0].mainDeck.length; await g.play(0, 'The Yeeting'); r.push(schaden(g), d - g.ps[0].mainDeck.length); }
    let g = await game({ hand: ['Treasure Chest', S] }, {}, { phase: 2 }); g.ps[0].itemLocked = true; g.on(/Item Lock/, S); await g.play(0, 'Treasure Chest'); r.push(schaden(g));
    g = await game({ hand: [S, ...Array(8).fill(BIRD)] }, {}, { phase: 2 }); g.on(/Hand Limit/, S, { kind: 'forceDiscard' }); await g.end(); r.push(g.ps[0].discardPile.includes(S), schaden(g)); return r;
  },
  // Uncool Malfunction verpufft gegen den Spieler mit Erste-Runden-Immunität: sein Trade bleibt im ersten Zug nutzbar
  uncool: async () => {
    const g = await game({ hand: ['Uncool Malfunction'] }, { heroes: [{ abil: [['Trade']] }] }, { phase: 2, first: true }); g.on('Uncool', 'Trade', { kind: 'cardNamePicker' }); await g.play(0, 'Uncool Malfunction'); await g.end(); return [g.ps[0].discardPile.includes('Uncool Malfunction'), await g.freeAbility(1, 0, 0)];
  },
  // Open Invitation legt Champion, the Eye of the Storm nur auf: 50 + 300 HP, nach der Rückgabe wieder 50
  einladungChampion: async () => {
    const g = await game({ hand: ['Open Invitation', 'Champion, the Eye of the Storm'], heroes: [{ name: 'Champion, the Stormbringer', hp: 50 }] }, {}, { phase: 2 }); await g.play(0, 'Open Invitation'); const a = [g.hp(0, 0), g.ps[0].heroes[0].maxHp]; await g.end(); await g.end(); return [a, [g.hp(0, 0), g.ps[0].heroes[0].maxHp]];
  },
  // Open Invitation geht auch auf einen dauerhaft übernommenen Hero; am Ende des nächsten Zuges kommt der Ascended Hero in MEIN Deck zurück
  einladungFremd: async () => {
    const A = 'Arthor, Inheritor of the Barbarian Sword', B = 'Arthor, the King of Blackport', g = await game({ hand: ['Open Invitation', A], heroes: [{}, {}, {}] }, { heroes: [{ name: B }] }, { phase: 2 }); await klau(g, 0, 1, 0);
    await g.play(0, 'Open Invitation'); const a = [g.ps[1].heroes[0].name, g.gs.activePlayer]; await g.end(); await g.end(); return [...a, g.ps[1].heroes[0].name, g.ps[0].mainDeck.includes(A), g.ps[1].mainDeck.includes(A)];
  },
  // Fern, the Liberated Fairy (per Open Invitation gelegt) hat sich als Artifact angelegt: sie wird trotzdem ins Deck zurückgemischt und Fern, the Ship Slave steht wieder da
  einladungFern: async () => {
    const F = 'Fern, the Liberated Fairy', g = await game({ hand: ['Open Invitation', F], heroes: [{ name: 'Fern, the Ship Slave' }] }, {}, { phase: 2 }); await g.play(0, 'Open Invitation'); await g.end(); await g.heroFx(0, 0); const a = g.sup(0).flat().includes(F); await g.end();
    return [a, g.sup(0).flat().includes(F), g.ps[0].heroes[0].name, g.ps[0].mainDeck.includes(F)];
  },
  // Unter „You cannot draw or add cards to your hand" bleiben Karten spielbar, die noch etwas anderes tun: Fake Legendary Sword, Uncool Malfunction, Mystery Box, Heart of Cards, Elixir of Recovery, Cleansing of the Land (Such-Sperre, solange Areas liegen)
  handSperre: async () => {
    const r = [], K = ['Fake Legendary Sword', 'Uncool Malfunction', 'Mystery Box', 'Heart of Cards', 'Elixir of Recovery'], g = await game({ hand: K, heroes: [{ sup: ['Bamboo Staff'], st: { burned: { appliedTurn: 4, appliedBy: 1 } } }] }, { heroes: [{ abil: [['Trade']] }] }, { phase: 2 }); g.ps[0].handLocked = true; await g.settle(); g.on('Uncool', 'Trade', { kind: 'cardNamePicker' });
    r.push(K.filter(k => g.state[0].players[0].handLockBlockedCards.includes(k))); for (const k of K) await g.play(0, k); r.push(g.ps[0].hand.filter(k => K.includes(k)));
    for (const area of ['The Bonegrinder', '']) { const c = await game({ hand: ['Cleansing of the Land'], deck: ['The Bonegrinder'], heroes: [{ abil: [MA] }] }, area ? { area } : {}, { phase: 3 }); c.ps[0].searchLocked = true; await c.play(0, 'Cleansing of the Land', { hero: 0 }); r.push(c.ps[0].hand.includes('Cleansing of the Land'), c.gs.areaZones[1].length, zahl(c, /Choose an Area/)); }
    return r;
  },
  // Planet in a Bottle bleibt unter Knight of Kings [B] mit einer Area auf der Hand spielbar
  planet: async () => {
    const g = await game({ hand: ['Planet in a Bottle', 'The Bonegrinder'], deck: ['Rioting Village'] }, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }, { phase: 2 }); let q; g.on(/Planet/, (ep) => { q = ep.cards.map(c => c.name + ':' + c.source); return 'The Bonegrinder'; }, { kind: 'cardGallery' });
    await g.play(0, 'Planet in a Bottle'); return [q, g.gs.areaZones[0]];
  },
  // Beer: „Cancel" beim zweiten Ziel führt zur Zielwahl zurück, wenn das erste Ziel nur einen Status hat; die Karte bleibt auf der Hand
  beer: async () => {
    const s = (o) => ({ appliedTurn: 4, appliedBy: 1, ...o }), g = await game({ hand: ['Beer'], heroes: [{ st: { frozen: s() } }, { st: { poisoned: s({ stacks: 3 }), burned: s() } }] }, {}, { phase: 2 }); let n = 0;
    g.on('Beer', ['hero-0-0', 'hero-0-1'], { kind: 'target' }); g.on('Beer', null, { kind: 'target', always: true }); g.on(/Beer —/, () => { n++; return n > 5 ? { selectedStatuses: [] } : { cancelled: true }; }, { always: true }); await g.play(0, 'Beer'); return [n, g.ps[0].hand.includes('Beer'), g.ps[0].gold];
  },
  // Ein gestohlener Trank, der ins Potion Deck des Gegners zurückgeht, wird aus dem Hauptdeck ersetzt: Staff of the Teleporter, Leadership und Elana ziehen die volle Zahl
  trankZurueck: async () => {
    const r = [];
    for (const c of ['Staff of the Teleporter', 'Leadership', 'Elana, the Rocky Rebel']) { const L = c === 'Leadership', E = c[0] === 'E', g = await game({ hand: ['Spice Mortar', ...(L || E ? [] : [c])], heroes: [{ abil: L ? [x3(c)] : [], ...(E ? { name: c } : {}) }] }, { rawDeck: ['Acid Vial', 'Heal', 'Heal'] }, { phase: 2 });
      await g.play(0, 'Spice Mortar'); const n = g.ps[0].hand.length - (L || E ? 0 : 1); if (!E) g.on(new RegExp(c), ['Acid Vial', 'Quick Attack']); if (L) await g.freeAbility(0, 0, 0); else if (E) await g.heroFx(0, 0); else await g.play(0, c); r.push(n, g.ps[0].hand.length); }
    return r;
  },
  // Guardian Beast Shu: liegen in Deck und Ablage mehr Kopien, als sie holt, wählt der Spieler den Stapel je Kopie
  shu: async () => {
    const r = [];
    for (const i of [0, 1]) { const g = await game({ deck: ['Coreling'], discard: ['Coreling', ...Array(4).fill(BIRD)], heroes: [{ sup: ['Guardian Beast Shu', 'Coreling'] }] }, {}, { phase: 2 }); g.on(/Shu/, 'equip-0-0-1', { kind: 'target' }); g.on(/multiple of 4/, (ep) => ({ selectedIndices: ep.cards.map((c, k) => c.name === BIRD ? k : -1).filter(k => k >= 0) }));
      g.on(/from your deck and\/or discard pile/, (ep) => ({ selectedIndices: [i], selectedCards: [ep.cards[i].name] }), { kind: 'cardGalleryMulti' }); await g.creature(0, 0, 0); r.push(g.ps[0].hand.includes('Coreling'), g.ps[0].mainDeck.includes('Coreling'), g.ps[0].discardPile.includes('Coreling')); }
    return r;
  },
  // Zwei Kopien derselben Reaction: die zweite wird nicht mehr angeboten, wenn sie gegen dasselbe Ereignis nichts mehr tun kann (Barrier of Faith, Golden Wings, Reverse Prism, REVENGE!!!, Nasty Prank, Zombified Assault, Vampire on Fire, Stealthy Pursuit)
  zweiteKopie: async () => {
    const r = [], frage = (g, k) => g.prompts.filter(p => p.kind === 'confirm' && p.pi === 0 && (p.title === k || (p.msg || '').includes('Activate ' + k))).length;
    const lauf = async (k, abil, karte, ziel, o = {}) => { const g = await game({ hand: [k, k, ...(o.eigen ? [karte] : [])], discard: [BIRD], gold: 40, heroes: [{ abil, sup: [BIRD] }, { sup: o.sup2 || [] }, {}] }, { hand: o.eigen ? [] : [karte], deck: [BIRD], heroes: [{ abil: [DM, KF], atk: 100 }] }, { active: o.eigen ? 0 : 1, phase: o.phase || 3 });
      if (ziel) g.on(new RegExp(karte), ziel, { kind: 'target' }); await g.play(o.eigen ? 0 : 1, karte, { hero: 0 }); r.push(k + ' ' + frage(g, k)); };
    await lauf('Barrier of Faith', [SU, KF], 'Fireball', 'hero-0-0'); await lauf('Golden Wings', [SM], 'Critical Strike', 'equip-0-0-0'); await lauf('Reverse Prism', [SU], 'Flame Avalanche', null); await lauf('REVENGE!!!', [KF], 'Flame Avalanche', null, { sup2: [BIRD] });
    await lauf('Nasty Prank', [MA], 'Fireball', 'hero-0-0'); await lauf('Zombified Assault', [DE], 'Critical Strike', 'equip-0-0-0'); await lauf('Vampire on Fire', [DE], 'Magnetic Glove', null, { phase: 2 }); await lauf('Stealthy Pursuit', [SU, DM], 'Fireball', 'hero-1-0', { eigen: true });
    return r;
  },
  // Aurora Borealis löscht zwei Spells auf einmal aus der Hand: Cute Bunny zieht dafür 1 Karte
  auroraBunny: async () => {
    const g = await game({ hand: ['Aurora Borealis'], deck: ['Heal', 'Fireball', 'Icebolt'], heroes: [{ abil: [MA, SU, DM], sup: ['Cute Bunny'], hp: 100 }] }, {}, { phase: 3 }); g.on(/Aurora/, ['Heal', 'Fireball', 'Icebolt'], { kind: 'cardGalleryMulti' }); g.on(/Aurora/, 'Fireball', { kind: 'cardGallery' }); const d = g.ps[0].mainDeck.length;
    await g.play(0, 'Aurora Borealis', { hero: 0 }); return [g.ps[0].deletedPile.length, d - 3 - g.ps[0].mainDeck.length];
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
