'use strict';
// Hilfsprozess zu `abschluss-mj.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // „Negate all effects … on that Hero" negiert die ganze Karte auf diesem Ziel: auch True Damage (Rockfall, Surefire-artig) und Schaden von Ida bzw. an Tempeste, Bulwark Snake
  ganzNegiert: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah';
    for (const m of ['Rockfall', 'Ida', 'Tempeste', 'Bulwark']) for (const n of ['Accidental Dodge', 'Test Flight', 'Barrier of Faith', 'Divine Gift of Rain', 'Future Tech Escape Device', 'Castling', 'Escape', 'Last Second Escape', 'Homerun!', 'Energy Aura', 'Bamboo Shield']) {
      const k = m === 'Rockfall' ? m : 'Burning Finger', auf = ['Castling', 'Energy Aura'].includes(n), tot = ['Escape', 'Last Second Escape', 'Homerun!'].includes(n);
      const g = await game({ hand: [k], heroes: [{ name: m === 'Ida' ? 'Ida, the Adept of Destruction' : Z, abil: [DM] }] }, { gold: 60, discard: x3('Future Tech Escape Device'), hand: auf ? [BIRD] : [n, BIRD, BIRD],
        heroes: [{ name: m === 'Tempeste' ? 'Tempeste, the Weather Fairy' : 'Gon, the Frostbringer', hp: tot ? 60 : 500, maxHp: tot ? 60 : 500, abil: [x3('Luck'), ['Fighting', 'Fighting'], MA], sup: [m === 'Bulwark' ? 'Bulwark Snake' : '', auf ? n : ''] }, { abil: [SU, MA, SM] }] }, { phase: 3 });
      g.on(new RegExp(k), ['hero-1-0'], { p: 0, kind: 'target', always: true }); const vor = g.hp(1, 0); await g.play(0, k, { hero: 0 }); r.push([m, n, vor - g.hp(1, 0), g.find(/cannot be/).length]); }
    return r;
  },
  // Dasselbe für Creatures: Warrior of Teocuilatl, Elusive Hind, Cool Rescuer Monia, Sculpture Guards, Defending the Gate, Divine Gift of Rain und Birthday Monia halten Rockfall und Ida auf (Birthday Monia macht „unaffected": das ignoriert nur Ida); Test Dummy ebenso
  ganzNegiertKreatur: async () => {
    const r = [], uhr = (g) => { const c = g.e.cardInstances.find(i => i.name === 'Doom Clock'); if (c) c.counters.doom = 2; g.gs.heroFlags = { ...g.gs.heroFlags, '1-0': { moniaProtection: true } }; };
    for (const m of ['Rockfall', 'Ida']) for (const n of ['Warrior of Teocuilatl', 'Elusive Hind', 'Cool Rescuer Monia', 'Sculpture Guards', 'Defending the Gate', 'Divine Gift of Rain', 'Cool Birthday Girl Monia', '-']) for (const opfer of n === 'Elusive Hind' ? [n] : ['Cannon Tower', 'Test Dummy']) {
      const k = m === 'Rockfall' ? m : 'Burning Finger', held = /Monia/.test(n) ? n : 'Zamorin, the Spice Rajah', hand = ['Sculpture Guards', 'Divine Gift of Rain'].includes(n) ? [n] : [BIRD, BIRD, BIRD];
      const g = await game({ hand: [k], area: 'Doom Clock', heroes: [{ name: m === 'Ida' ? 'Ida, the Adept of Destruction' : 'Zamorin, the Spice Rajah', abil: [DM] }] }, { gold: 60, hand, deck: x3(opfer), heroes: [{ name: held, abil: [SU, SM, MA], sup: [opfer, n === 'Warrior of Teocuilatl' ? n : ''], sur: n === 'Defending the Gate' ? n : undefined }] }, { phase: 3, mut: uhr });
      const i = g.inst(1, 0, 0); if (n === 'Sculpture Guards') i.counters.frozen = 1; const vor = g.hp(1, 0, 0); g.on(new RegExp(k), ['equip-1-0-0'], { p: 0, kind: 'target', always: true });
      await g.play(0, k, { hero: 0 }); r.push([m, n, opfer, g.sup(1)[0][0] ? vor - g.hp(1, 0, 0) : 'weg']); }
    return r;
  },
  // Ultimate Destroyer Punch trifft zwei Ziele (die Creature und ihren Hero): keine „exactly 1 target"-Boni, der Schaden an einem einzelnen Ziel (Vinepire) zählt weiter
  zweiZiele: async () => {
    const r = [];
    for (const [n, art] of [['Don Quisto, the Gold Seeker', 'held'], ['Bow Sniper Darge', 'held'], ['Reiza, the Chief Tormentor', 'held'], ['Nieht, the Blitz Blade', 'held'], ['Shattered Trident, Treasure of the Deepsea', 'sup'], ['Glass Sword', 'sup'], ['Golden Arrow', 'hand'], ['Elixir of Strength', 'buff'], ['Vinepire', 'sup']]) {
      const g = await game({ hand: ['Ultimate Destroyer Punch', ...(art === 'hand' ? [n] : n[0] === 'B' ? ['Angelfeather Arrow'] : [])], gold: 60, heroes: [{ name: art === 'held' ? n : 'Zamorin, the Spice Rajah', hp: 300, maxHp: 500, abil: [KF, SM], sup: art === 'sup' ? [n] : [] }] }, { heroes: [{ hp: 900, maxHp: 900, sup: ['Cannon Tower'] }] }, { phase: 3 });
      if (art === 'buff') g.ps[0].heroes[0].buffs = { empowered_strike: {} };
      const d = g.ps[0].mainDeck.length; await g.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); r.push([n, 900 - g.hp(1, 0), d - g.ps[0].mainDeck.length, g.ps[0].gold, g.hp(0, 0), g.sup(0)[0]]); }
    return r;
  },
  // Ida wirkt Explosion Toss: nur die Creature wird besiegt, der Hero nimmt keinen Schaden
  idaWurf: async () => {
    const r = [];
    for (const n of ['Ida, the Adept of Destruction', 'Zamorin, the Spice Rajah']) { const g = await game({ gold: 40, heroes: [{ abil: [['Diplomacy', 'Diplomacy', 'Diplomacy']] }] }, { hand: ['Explosion Toss'], heroes: [{ name: n, abil: [DM], sup: ['Cannon Tower'] }] }, { phase: 2 });
      await g.run(g.e.actionTransferCreature ? g.e.actionTransferCreature(g.inst(1, 0, 0), 0, 0, 0, { source: { name: 'x', owner: 0 }, sourceOwner: 0 }) : null); await g.settle(); r.push([n, zahl(g, /Explosion/), g.sup(0)[0][0], 400 - g.hp(0, 0)]); }
    return r;
  },
  // Definitely not Andras: der Deckel von 100 gilt auch für Surefire Shot und Clash of Champions („cannot be reduced")
  deckelImmer: async () => {
    const r = [];
    for (const k of ['Attack', 'Surefire Shot', 'Clash of Champions']) { const g = await game({ hand: [k], heroes: [{ name: 'Definitely not Andras, the Human Weapon', atk: 150, hp: 900, maxHp: 900, abil: [KF], sup: ['Wanted Poster'] }, { hp: 0 }, { hp: 0 }] }, { heroes: [{ hp: 900, maxHp: 900, sup: ['Diver Helmet', 'Cannon Tower'] }] }, { phase: 3 });
      await g.play(0, k, { hero: 0 }); r.push([k, 900 - g.hp(1, 0), g.inst(1, 0, 1) ? 300 - g.hp(1, 0, 1) : 'weg']); }
    return r;
  },
  // Definitely not Andras trifft alle Ziele mit EINER Attack: abwerfen, klauen, Beute, Areas und Tail Slaps Frage geschehen einmal, Wirkungen am Ziel (Stun) je Ziel; Andras' zweiter Schlag hat sie wieder
  einmalJeAttack: async () => {
    const r = [], alle = ['Strong Ox Headbutt', 'Thieving Strike', 'Transdimensional Stab', 'Kappa Sword Slash', 'Loot the Princess', 'Tail Slap', 'Massacre', 'Heavy Hit'];
    for (const [n, karten] of [['Definitely not Andras, the Human Weapon', alle], ['Andras, the Human Weapon', ['Strong Ox Headbutt', 'Thieving Strike']]]) for (const k of karten) {
      const g = await game({ hand: [k], discard: ['Rebelliokai Camouflaged Kappa', 'Rebelliokai Courtly Kirin', 'Rebelliokai Terror Tengu'], heroes: [{ name: n, atk: 60, abil: [KF] }, { hp: 0 }, { hp: 0 }] }, { hand: Array(8).fill('Fireball'), heroes: [{ hp: 900, maxHp: 900, sup: ['Cannon Tower', 'Diver Helmet', 'Club of Gobbo'] }, { hp: 900, maxHp: 900 }] }, { phase: 3 });
      g.gs.areaZones[1].push('The Salt Dunes', 'Deepsea Castle'); for (const a of g.gs.areaZones[1]) g.e._trackCard(a, 1, 'area');
      g.on(/Kappa Sword Slash — Area/, (ep) => [ep.validTargets[0].id], { always: true }); g.on(/Kappa Sword Slash|Loot|Strike|Headbutt/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Tail Slap/, 'no', { p: 1, always: true });
      await g.play(0, k, { hero: 0 }); r.push([n.slice(0, 3), k, [0, 1].map(i => 900 - g.hp(1, i)), g.ps[1].hand.length, g.ps[0].hand.length, g.sup(0)[0].filter(Boolean).length, g.gs.areaZones[1].length, g.ps[1].heroes.filter(h => h.statuses?.stunned).length, zahl(g, /— Steal|— Loot|Area Removal|Slap/)]); }
    return r;
  },
  // Deepsea Siren: das verbundene Ziel (Hero oder Creature) nimmt nur den Schaden, den die Siren wirklich genommen hat (100 HP, Treffer 200 → 100)
  sirene: async () => {
    const r = [];
    for (const z of ['hero-1-0', 'equip-1-0-0']) for (const d of [40, 200]) { const g = await game({ hand: ['Deepsea Siren'], heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM], sup: ['Deepsea Bats'] }] }, { heroes: [{ sup: ['Cannon Tower'] }] }, { phase: 2 });
      g.on(/Siren/, [z], { kind: 'target', always: true }); await g.play(0, 'Deepsea Siren', { hero: 0, slot: 0 }); await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 0, controller: 0, heroIdx: -1 }, g.inst(0, 0, 0), d, 'other', { sourceOwner: 0 })); r.push([z, d, 400 - g.hp(1, 0), 300 - g.hp(1, 0, 0)]); }
    return r;
  },
  // Dark Ocean: Schaden liegender Spell-Areas (The Salt Dunes, The Seventh Circle of Hell, Ritual Chamber) trifft Creatures, Schaden einer Artifact-Area oder eines Creature-Effekts nicht; Area-Typ laut Karte
  dunklerOzean: async () => {
    const r = [];
    for (const a of ['The Salt Dunes', 'The Seventh Circle of Hell']) { const g = await game({ area: a, heroes: [{ sup: ['Cannon Tower'] }] }, { area: 'Dark Ocean', heroes: [{ sup: ['Cannon Tower'] }] }, { phase: 3 });
      g.on(/Seventh/, ['equip-0-0-0'], { kind: 'target', always: true }); await g.end(); r.push([a, 300 - g.hp(0, 0, 0), 300 - g.hp(1, 0, 0)]); }
    const g = await game({ area: 'Ritual Chamber', heroes: [{ sup: ['Cannon Tower'] }] }, { area: 'Dark Ocean' }, { phase: 2 }), e = g.e;
    for (const n of ['Ritual Chamber', "Smuggler's Pier", 'Blood Rock', 'Bear Rider']) { const vor = g.hp(0, 0, 0); await g.run(e.actionDealCreatureDamage({ name: n, owner: 1, controller: 1, heroIdx: -1 }, g.inst(0, 0, 0), 30, 'other', { sourceOwner: 1 })); r.push([n, vor - g.hp(0, 0, 0)]); }
    return r;
  },
  // Love Shot: „the user" ist der geliehene Hero — Creatures kommen in SEINE Support Zones und bleiben dauerhaft unter meiner Kontrolle (Surprise Party, Army of the Cute, Glorious Rebirth, Finders Keepers), Artifacts werden an ihn angelegt
  loveShot: async () => {
    const r = [];
    for (const k of ['Surprise Party', 'Army of the Cute', 'Glorious Rebirth', 'Finders Keepers', 'Gate to the Armory', 'Treasure Theft', 'Mine! Mine! Mine!', 'Arms Trade']) {
      const g = await game({ hand: ['Love Shot', k], gold: 40, deck: ['Archer'], discard: ['Glass Sword', 'Cute Dog'], heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [['Charme'], MA], sup: ['Glass Sword'] }] }, { deck: x3(BIRD), heroes: [{ name: 'Gon, the Frostbringer', abil: [SM, k === 'Gate to the Armory' || k === 'Finders Keepers' ? MA : k === 'Treasure Theft' ? DE : SU, ['Charme']] }, { sup: ['Club of Gobbo'] }] }, { phase: 3 });
      if (k === 'Glorious Rebirth') g.ps[0].coolnessStack.push('Archer');
      g.on(/Choose an opponent's Hero/, ['hero-1-0']); g.on(/Click a Spell/, (ep) => ({ selectedCards: [{ handIndex: ep.eligibleIndices.find(i => g.ps[0].hand[i] === k), cardName: k }] })); g.on(/./, (ep) => ({ cardName: ep.eligibleCards[0], heroIdx: 0, zoneSlot: 0, handIndex: g.ps[0].hand.indexOf(ep.eligibleCards[0]) }), { kind: 'heroAction' });
      await g.play(0, 'Love Shot'); if (g.gs.activePlayer === 0) await g.end(); const i = g.inst(1, 0, 0); r.push([k, g.sup(1)[0][0], i ? g.e.kontrolleurVon(i) : null, g.ps[1].heroes[0].charmedBy ?? null]);
      if (k === 'Surprise Party') { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, i, { fireCreatureDeath: true })); r.push(g.ps[0].discardPile.includes('Archer')); } }
    return r;
  },
  // Castling: nach der Negation MUSS eine „of Kings"-Creature beschworen werden, wenn möglich (nur welche und wohin ist frei)
  rochade: async () => {
    const r = [], P = 'Pawn of Kings [W]', B = 'Pawn of Kings [B]';
    for (const hand of [[P, BIRD], [P, B, BIRD], [BIRD]]) { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM, MA] }] }, { hand, heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM], sup: ['Castling'] }] }, { phase: 3 });
      g.on(/Icebolt/, ['hero-1-0'], { p: 0 }); g.on(/Summon|summon from/, { cancelled: true }, { p: 1, always: true }); g.on(/would be affected/, 'yes', { p: 1 }); await g.play(0, 'Icebolt', { hero: 0 }); r.push([hand.length, 400 - g.hp(1, 0), g.sup(1)[0].filter(Boolean).length, g.ps[1].hand.length, g.ps[1].discardPile]); }
    return r;
  },
  // Nomu: die Zusatzkarte ist Pflicht — ist das Deck nach der gezogenen Karte leer, verliert man; mit einer weiteren Karte im Deck nicht
  nomu: async () => {
    const r = [];
    for (const n of [1, 2]) { const g = await game({ rawDeck: Array(n).fill(BIRD), heroes: ['Nomu, Wanderer of Worlds'] }, {}, { phase: 2, mut: (g) => { g.gs.currentPhase = 2; } }); const v = g.ps[0].mainDeck.length; if (!g.over && v) await g.run(g.e.actionDrawCards(0, 1, { source: 'x' })); r.push([n, v, g.ps[0].mainDeck.length, g.over || null]); }
    return r;
  },
  // Tarleinn's Floating Island: „once per turn" gilt je Spieler — beide dürfen im selben Zug je einmal ziehen
  insel: async () => {
    const g = await game({ area: "Tarleinn's Floating Island", heroes: [{ hp: 100, maxHp: 400 }] }, { heroes: [{ hp: 100, maxHp: 400 }] }, { phase: 2 }), n = g.ps.map(p => p.mainDeck.length);
    for (const p of [0, 0, 1, 1]) await g.run(g.e.actionHealHero({ name: 'x', owner: p }, g.ps[p].heroes[0], 50)); await g.settle();
    return g.ps.map((p, i) => n[i] - p.mainDeck.length);
  },
  // Big Gwen Guard: ALLE Effekte der durch sich selbst aufgedeckten Handkarten ruhen, auch nützliche (Stufensenkung von Embodiment of Aeterna und Great Vanguard Demon, Löschen des Mana Absorbing Crystal, Applause des Elephant, Rabatt von Bamboo Shield); ohne sie wirken sie weiter
  gwenGuard: async () => {
    const r = [], EA = 'Embodiment of Aeterna', GV = 'Great Vanguard Demon', M = 'Mana Absorbing Crystal', EL = 'Fun-Fun Circus Elephant', S = require('../cards/effects/bamboo-shield.js');
    for (const s of ['Archer', 'Big Gwen Guard']) {
      const g = await game({ hand: [EA, GV, M, EL, 'Bamboo Shield', 'Flame Arrow'], discard: ['Cute Bird', 'Cute Bird'], gold: 50, heroes: [{ abil: [SM], sup: [s] }] }, {}, { phase: 2 }), st = (n) => g.e.effectiveCardLevel(g.e._getCardDB()[n], 0, { handIdx: g.ps[0].hand.indexOf(n) });
      g.ps[0]._permanentlyRevealedHandIndices = { ...(g.ps[0]._permanentlyRevealedHandIndices || {}), 4: true };
      const lauf = async () => { await g.run(g.e.summonFromPile(0, 'discard', 'Cute Bird', 0, g.sup(0)[0].findIndex((x, k) => !x), { source: 'x', sourceOwner: 0 })); await g.settle(); return [st(EA), g.e.getHandActivatableCards(0).length, S.dynamicCost(g.gs, 0, g.e)]; };
      const a = await lauf(); if (s !== 'Archer') { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0), { fireCreatureDeath: true })); g.e.sync(); } r.push([s, a, await lauf()]);
      if (s === 'Archer') { const w = g.inst(0, 0, 1); w.name === 'Cute Bird' && (g.ps[0].supportZones[0][1] = ['Big Gwen Guard'], w.name = 'Big Gwen Guard'); g.e.sync(); r.push(['danach', st(EA)]); w.counters.negated = 1; g.e.sync(); r.push(st(EA)); } }
    return r;
  },
  // Change Counters (Analyzer, Gatherer, Invader Token): Heroes, Creatures, Equipments, Attachments, Abilities in Support Zones, offene Surprises und Areas sind Ziele, verdeckte Surprises und Ability Zones nicht; der Counter ist sichtbar, zählt für „a card you control" und verfällt beim Verlassen
  changeCounter: async () => {
    const r = [], AN = 'Analyzer from the Cosmic Depths', GA = 'Gatherer from the Cosmic Depths';
    for (const z of ['equip-0-0-1', 'equip-0-0-2', 'equip-0-1-0', 'surprise-0-0', 'area-0-0', 'hero-0-1']) {
      const g = await game({ area: 'The Salt Dunes', heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM], sup: [AN, 'Club of Gobbo', 'Stoneskin'], sur: 'Booby Trap' }, { sup: ['Fighting', GA], sur: 'Flooding' }] }, { heroes: [{ abil: [SM] }] }, { phase: 2 }), S = g.e.cardInstances.find(i => i.zone === 'surprise' && i.name === 'Booby Trap');
      S.faceDown = false; g.ps[0].surpriseFaceDown && (g.ps[0].surpriseFaceDown[0] = false); g.inst(0, 0, 0).counters.changeCounter = 3; g.e.sync(); let ids; g.on(/Move how many/, { optionId: '2' }, { always: true }); g.on(/Analyzer/, (ep) => { ids = ep.validTargets.map(t => t.id); return [z]; }, { kind: 'target' });
      await g.creature(0, 0, 0); const C = require('../cards/effects/_cosmic-shared.js'), q = C.changeCounterCardsOnSide(g.e, 0).find(t => t.count === 2);
      const st = g.state[0], sicht = z[0] === 's' || z[0] === 'a' ? st.zonenZaehler : z[0] === 'e' ? st.creatureCounters[z.slice(6)]?.changeCounter : st.players[0].heroes[1]._changeCounters;
      r.push([z, q && C.targetToPromptEntry(q).id, sicht]);
      if (z === 'hero-0-1') r.push(ids.sort());
      if (z === 'area-0-0') { g.on(/Gatherer/, [z], { kind: 'target' }); g.on(/Gatherer/, ['equip-0-1-1'], { kind: 'target' }); g.inst(0, 1, 1).turnPlayed = 0; const i = g.e.cardInstances.find(c => c.zone === 'area'); await g.creature(0, 1, 1); r.push(['von der Area', g.inst(0, 1, 1).counters.changeCounter, i.counters.changeCounter || 0]);
        i.counters.changeCounter = 2; await g.run(g.e.removeArea(i, 'x', { sourceOwner: 1 })); g.e.sync(); r.push(['weg', C.changeCounterCardsOnSide(g.e, 0).some(t => t.kind === 'area'), g.state[0].zonenZaehler, i.counters?.changeCounter || 0]); } }
    return r;
  },
  // Invader from the Cosmic Depths darf auch eine Level-0-Attack oder einen Level-0-Spell abwerfen (0 Schaden)
  invaderNull: async () => {
    const r = [];
    for (const k of ['Attack', 'Treasure Theft', 'Quick Attack', 'Critical Strike']) { const g = await game({ hand: [k], heroes: [{ abil: [SM], sup: ['Invader from the Cosmic Depths'] }] }, {}, { phase: 2 }); g.on(/Invader/, ['hero-1-0'], { kind: 'target' }); await g.creature(0, 0, 0); r.push([k, g.ps[0].hand.length, g.ps[0].discardPile, 400 - g.hp(1, 0)]); }
    return r;
  },
  // Schaden durch den Effekt eines Artifacts (Laser Cannon, Pocket Catapult, Shield of Death …) ist nicht der Schaden des Trägers: kein Frog-Race-Boat-Bonus, Wanted Poster, Heragas, Hunting und Tryse lösen nicht aus
  artefaktSchaden: async () => {
    const r = [], W = { wert: (g, d) => [d - g.ps[0].mainDeck.length, g.sup(1)[0][0], g.sup(0)[0].join('+'), g.ps[1].hand.length] };
    for (const A of ['Future Tech Laser Cannon', 'Pocket Catapult']) for (const T of ['Frog Race Boat', 'Wanted Poster', 'Heragas, the Monster Slayer', 'Tryse, the Shadow Slayer', 'Hunting']) {
      const held = /,/.test(T), g = await game({ heroes: [{ name: held ? T : 'Zamorin, the Spice Rajah', abil: [T === 'Hunting' ? x3(T) : KF], sup: [A, !held && T !== 'Hunting' ? T : '', T === 'Frog Race Boat' ? BIRD : ''] }] }, { hand: [BIRD, BIRD], heroes: [{ sup: ['Archer'] }] }, { phase: 2 }); if (T !== 'Frog Race Boat') g.inst(1, 0, 0).counters.currentHp = 30;
      const d = g.ps[0].mainDeck.length; g.on(new RegExp(A), [T === 'Frog Race Boat' ? 'hero-1-1' : 'equip-1-0-0'], { kind: 'target' }); await g.equip(0, 0, 0); r.push([A, T, 400 - g.hp(1, 1), ...W.wert(g, d)]); }
    const h = await game({ heroes: [{ sup: ['Shield of Death', 'Frog Race Boat', BIRD] }] }, { heroes: [{}, { abil: [KF] }] }, { active: 1, phase: 3 }); await h.run(h.e.actionDealDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, h.ps[0].heroes[0], 10, 'destruction_spell')); await h.settle(); r.push(['Shield of Death', [0, 1, 2].map(i => 400 - h.hp(1, i)).reduce((a, b) => a + b, 0)]);
    return r;
  },
  // Non-Fungible Monkee: ein übernommener Monkee, der in eine meiner Support Zones kommt (Betrayal, Capture, Animal Training), gibt 4 Gold; ein Umzug zwischen eigenen Zonen nicht
  monkee: async () => {
    const r = [], M = 'Cheeky Monkee';
    for (const k of ['Betrayal', 'Capture', 'Animal Training', 'Guard Change']) { const g = await game({ hand: [k], gold: 20, heroes: [{ atk: 300, abil: [k === 'Betrayal' ? MA : k === 'Guard Change' ? SU : KF], sup: ['Non-Fungible Monkee', k === 'Guard Change' ? M : ''] }, {}] }, { heroes: [{ sup: [k === 'Guard Change' ? '' : M] }] }, { phase: 3 });
      const v = g.ps[0].gold; g.on(/Training/, ['equip-1-0-0'], { kind: 'target' }); g.on(/Guard Change/, ['equip-0-0-1'], { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, g.sup(0).flat().filter(Boolean), g.sup(1)[0][0], g.ps[0].gold - v, g.log(/non_fungible/).length]); }
    return r;
  },
  // Bestätigter Stand: Duel ohne Besiegte ist kein „draw"; zwei Disruption Rays verdoppeln nur einmal; Future Tech Magic Modifier zählt die Kopien bei der Aktivierung; eine per Betrayal übernommene Illusion kehrt ins Deck zurück
  istStand: async () => {
    const r = [];
    let g = await game({ hand: ['Duel'], heroes: [{ abil: [KF], hp: 900, maxHp: 900 }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3 }); await g.play(0, 'Duel', { hero: 0 }); r.push([g.over || null, g.gs.result || null, g.hp(0, 0) > 0, g.hp(1, 0) > 0]);
    g = await game({ hand: ['Disruption Ray', 'Disruption Ray'], heroes: [{ abil: [DE] }] }, {}, { phase: 3 }); g.on(/Disruption/, ['hero-1-0'], { kind: 'target', always: true }); await g.play(0, 'Disruption Ray', { hero: 0 }); g.ps[0].heroesActedThisTurn = []; await g.phase(3); await g.play(0, 'Disruption Ray', { hero: 0 }); await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: -1 }, g.ps[1].heroes[0], 50, 'other')); r.push(['Ray', 400 - g.hp(1, 0)]);
    g = await game({ hand: ['Future Tech Magic Modifier', 'Cataclysm'], gold: 30, discard: ['Future Tech Magic Modifier'], heroes: [{ abil: [DM] }] }, {}, { phase: 2 }); const st = () => g.e.aktuelleStufe(g.e._getCardDB().Cataclysm, 0, { handIdx: g.ps[0].hand.indexOf('Cataclysm') }), a = st(); await g.play(0, 'Future Tech Magic Modifier'); const b = st(); g.ps[0].discardPile.push('Future Tech Magic Modifier'); g.e.sync(); r.push(['Modifier', a - b, a - st()]);
    g = await game({ hand: ['Create Illusion'], deck: ['Archer'], heroes: [{ abil: [MA] }] }, { hand: ['Betrayal'], gold: 20, heroes: [{ abil: [MA] }] }, { phase: 3 }); g.on(/Create Illusion/, 'Archer'); await g.play(0, 'Create Illusion', { hero: 0 }); await g.end(); await g.phase(3); await g.play(1, 'Betrayal', { hero: 0 }); const bei = g.sup(1).flat().includes('Archer'); await g.end(); r.push(['Illusion', bei, g.sup(1).flat().includes('Archer'), g.ps[0].mainDeck.includes('Archer') || g.ps[0].hand.includes('Archer')]);
    return r;
  },
  // Acid Vial, Piercer of Heavens, Rockfall und Pressure Projectile gegen Accidental Dodge, Test Flight, Barrier of Faith, Divine Gift of Rain und Escape Device: bei Ja kommt am Hero (Rain: auch an der Creature) kein Schaden an, die Frage warnt nicht
  unnegierbareKarten: async () => {
    const r = [], PZ = { gold: 60, discard: x3('Future Tech Escape Device') };
    for (const k of ['Acid Vial', 'Piercer of Heavens', 'Rockfall', 'Pressure Projectile']) for (const [n, id] of [['Accidental Dodge', 'hero-1-0'], ['Test Flight', 'hero-1-0'], ['Barrier of Faith', 'hero-1-0'], ['Divine Gift of Rain', 'hero-1-0'], ['Divine Gift of Rain', 'equip-1-0-0'], ['Future Tech Escape Device', 'hero-1-0']]) {
      const g = await game({ hand: [k], heroes: [{ abil: [DM, MA] }] }, { ...PZ, hand: [n], heroes: [{ name: 'Gon, the Frostbringer', hp: 500, maxHp: 500, abil: [x3('Luck'), ['Fighting', 'Fighting'], MA], sup: ['Cannon Tower'] }, { abil: [SU, MA, SM] }] }, { phase: k === 'Acid Vial' ? 2 : 3 });
      const hp = () => (id[0] === 'h' ? g.hp(1, 0) : g.sup(1)[0][0] ? g.hp(1, 0, 0) : 0), vor = hp(); g.on(new RegExp(k), [id], { p: 0, kind: 'target', always: true });
      await g.play(0, k, { hero: 0 }); r.push([k, n, id[0], zahl(g, new RegExp(n)) > 0, vor - hp(), g.prompts.filter(q => q.pi === 1 && q.kind !== 'target' && /cannot be/.test(JSON.stringify(q))).length]); }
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
