'use strict';
// Hilfsprozess zu `trials-1.test.js` (kein eigener Test): die schweren Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Alleria: der Schaden einer umgeleiteten Attack oder eines umgeleiteten Spells wird nicht weiter gesenkt
  alleria: async () => {
    const r = [];
    for (const karte of ['Quick Attack', 'Burning Finger']) { const g = await game({ heroes: [{ name: 'Alleria, the Queen of Spiders' }, { sur: 'Bluff', sup: ['Crying Seagulls'] }, {}] }, { hand: [karte], heroes: [{ abil: [DM, KF] }] }, { active: 1, phase: 3 });
      g.on(/Quick|Burning/, 'hero-0-2', { kind: 'target', p: 1 }); g.on(/Bluff/, { confirmed: false }, { kind: 'confirm', always: true }); await g.play(1, karte, { hero: 0 }); r.push(g.ps[0].heroes.map(h => h.hp)); }
    return r;
  },
  // Barkeeper hängt nicht, wenn Vampire on Fire den Zugang der Beer-Kopien ersetzt
  barkeeper: async () => {
    const g = await game({ heroes: [{ abil: [SM] }], hand: ['Barkeeper'] }, { heroes: [{ abil: [DE] }], hand: ['Vampire on Fire', 'Vampire on Fire'] }, { phase: 3 });
    let n = 0; const alt = g.e.legeInStapel.bind(g.e); g.e.legeInStapel = (...a) => { if (a[2] === 'Beer' && ++n > 60) throw new Error('ENDLOS'); return alt(...a); };
    await g.play(0, 'Barkeeper', { hero: 0 }); return n < 10;
  },
  // Boris: Golden Apple, Cute Conversion, Von Pixmarck und Future Tech Control Device übernehmen nichts, solange er steht
  boris: async () => {
    const r = [];
    for (const n of ['Boris, the Guardian of Blackport', 'Zamorin, the Spice Rajah']) {
      const bei = async (a, b, o, akt) => { const g = await game(a, { heroes: [n, ...(b || [])] }, o); await akt(g); return g.ps[1].heroes.some(h => g.e.heroSideOf(1, h) === 0) || g.e.cardInstances.some(c => c.zone === 'support' && c.originalOwner === 1 && (c.controller ?? c.owner) === 0); };
      r.push([await bei({ hand: ['Golden Apple'] }, null, {}, g => g.play(0, 'Golden Apple')), await bei({ hand: ['Cute Conversion'], heroes: [{ abil: [MA] }] }, [{ sup: [BIRD] }], { phase: 3 }, g => g.play(0, 'Cute Conversion')),
        await bei({ heroes: ['Von Pixmarck, the Iron Chancellor'] }, [{ sup: [BIRD, BIRD] }], {}, g => g.end())]);
    }
    return r;
  },
  // Boulder in a Bottle: wird der Boulder übernommen, sind die Support Zones des alten Hero wieder frei
  boulder: async () => {
    const g = await game({ hand: ['Boulder in a Bottle', 'Betrayal'], gold: 30, heroes: [{ abil: [MA, DE, SM] }] }, { heroes: [{}, {}] }, {});
    g.on(/Boulder/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Boulder in a Bottle'); const vor = g.sup(1)[1].filter(Boolean).length; await g.phase(3); await g.play(0, 'Betrayal', { hero: 0 }); return [vor, g.sup(1)[1], gesamt(g, 'Boulder in a Bottle')];
  },
  // Boulder in a Bottle × Saint Nicolas: die Karte bleibt eine
  boulderNicolas: async () => {
    const r = [];
    for (const s of [0, 1]) { const p = [{ hand: ['Boulder in a Bottle'] }, {}]; p[s].heroes = [{}, { name: NIC }]; const g = await game(p[0], p[1], {}); g.on(/Boulder/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Boulder in a Bottle'); r.push(gesamt(g, 'Boulder in a Bottle')); }
    return r;
  },
  // Chaos Magic eines übernommenen Hero: Phoenix Tackle trifft ihn selbst, nicht den eigenen Hero am gleichen Platz
  chaos: async () => {
    const g = await game({ hand: ['Chaos Magic'], rawDeck: ['Quick Attack', 'Phoenix Tackle'] }, { heroes: [{ abil: [MA, DM, SU] }] }, { phase: 3 }); await klau(g, 0, 1, 0);
    await g.play(0, 'Chaos Magic', fremd(1)); return [g.hp(0, 0), g.hp(1, 0) < 400];
  },
  // Controlled Attack: der Heldeneffekt wird mit dem Gold dessen geprüft, der steuert
  controlled: async () => {
    const r = [];
    for (const [a, b] of [[30, 0], [0, 30]]) { const g = await game({ hand: ['Controlled Attack'], gold: a, heroes: [{ abil: [DE, DM, SU] }] }, { gold: b, heroes: [{ name: 'Logan, the Investment Monkee' }] }, {});
      g.ps[0].gold = a; g.ps[1].gold = b; g.on(/Controlled/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Controlled Attack', { hero: 0 }); r.push((g.state[0].activeHeroEffects || []).filter(x => x.charmedOwner === 1).length); }
    return r;
  },
  // Cool Tech Jetpack fragt auch bei Artifacts und Potions, die den Hero wählen
  jetpack: async () => {
    const r = [];
    for (const k of ['Golden Apple', 'Sword in a Bottle', 'Poison Vial']) { const g = await game({ hand: [BIRD], heroes: [{ sup: ['Cool Tech Jetpack'] }] }, { hand: [k] }, { active: 1 }); g.on(/./, (pt) => k === 'Sword in a Bottle' ? ['hero-1-0', 'hero-0-0'] : ['hero-0-0'], { p: 1, kind: 'target', always: true }); await g.play(1, k); r.push(zahl(g, /Activate Cool Tech Jetpack/)); }
    return r;
  },
  // „You cannot summon Creatures" gilt auch für das Beschwören vom Coolness Stack
  stapelSperre: async () => {
    const g = await mitStapel(['Beer', 'Hipdall, Protector of Coolness'], { hand: ['Create Illusion'], deck: [BIRD], heroes: [{ abil: [MA, SM] }] }, {}, { phase: 3 });
    await g.play(0, 'Create Illusion', { hero: 0 }); await vomStapel(g); return [!!g.ps[0].summonLocked, gesamt(g, 'Hipdall, Protector of Coolness'), g.ps[0].coolnessStack.length];
  },
  // Doomed Town Guard wird angeboten, wenn eine vom Gegner übernommene Creature das Ziel besiegt
  guard: async () => {
    const g = await game({ heroes: [{ sup: ['Barkeeper', 'Coreling'] }], hand: ['Doomed Town Guard'] }, { area: 'Tree of Golden Apples' }, {});
    g.on(/Tree/, 'equip-0-0-1', { kind: 'target', p: 1 }); await g.end(); g.on(/Coreling/, 'equip-0-0-0'); await g.creature(1, 0, 1, fremd(0)); return zahl(g, /Doomed/) > 0;
  },
  // Slippery Whoolmoth zählt auf dem Brett als Level 5 (Explosion Toss), auch wenn die Level-0-Bedingung für die Hand erfüllt ist
  whoolmoth: async () => {
    const r = [];
    for (const v of [[], [BIRD]]) { const g = await game({ hand: ['Dark Gear'], gold: 60, heroes: [{ sup: v }, { sup: v }, { sup: v }] }, { hand: ['Explosion Toss', BIRD], heroes: [{ abil: [['Destruction Magic']], sup: ['Slippery Whoolmoth'] }] }, {});
      g.on(/Dark Gear/, 'equip-1-0-0', { kind: 'target' }); g.on(/Placement/, { heroIdx: 0, slotIdx: 2 }, { kind: 'zonePick' }); await g.play(0, 'Dark Gear'); r.push(400 - g.hp(0, 0)); }
    return r;
  },
  // Giant Exploding Skull: trifft der Todeseffekt die gerade sterbende Creature, bleibt sie eine Karte
  skull: async () => {
    const g = await game({ heroes: [{ sup: [BIRD, 'Giant Exploding Skull'], abil: [KF] }] }, { heroes: [{ sup: ['Exploding Skull', BIRD] }] }, { phase: 3 });
    g.on(/Quick/, 'equip-1-0-0'); await g.play(0, 'Quick Attack', { hero: 0 }); return gesamt(g, 'Exploding Skull');
  },
  // Super-Killing Knife gegen Bomb Mite: ebenso
  mite: async () => {
    const g = await game({ hand: ['Quick Attack'], heroes: [{}, { name: 'Hulijing, the Foxdemon', abil: [KF], atk: 80, sup: ['Super-Killing Knife, the Tool of Liquidation'] }] }, { heroes: [{}, {}, { sup: ['', '', 'Bomb Mite'] }] }, { phase: 3 });
    g.on(/./, 'equip-1-2-2', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 1 }); return gesamt(g, 'Bomb Mite');
  },
  // Glass of Marbles löst auch aus, wenn Shard of Chaos es aus der Hand löscht
  marbles: async () => {
    const g = await game({ gold: 30, hand: ['Shard of Chaos', 'Glass of Marbles', 'Glass of Marbles'], discard: x3('Beer') }, {}, {}); await g.play(0, 'Shard of Chaos'); return g.log(/glass_of_marbles/).length > 0;
  },
  // Glorious Rebirth platziert keine Creature, deren Kosten nicht bezahlbar sind
  rebirth: async () => {
    const r = [];
    for (const c of ['Blue-Ice Dragon', BIRD]) { const g = await mitStapel(['Beer', c], { hand: ['Glorious Rebirth'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); await g.play(0, 'Glorious Rebirth', { hero: 0 }); r.push(g.sup(0).flat().includes(c)); }
    return r;
  },
  // Hive's Crown ist unter einer Beschwörungssperre nicht spielbar; die Queen verschwindet nicht
  crown: async () => {
    const g = await game({ hand: ['Create Illusion', "Hive's Crown", 'Sparkfly Queen'], deck: [BIRD], heroes: [{ abil: [SM, DM, MA], sup: ['Sparkfly Worker'] }] }, {}, {});
    await g.phase(3); await g.play(0, 'Create Illusion', { hero: 0 }); return [!!g.ps[0].summonLocked, await g.play(0, "Hive's Crown"), gesamt(g, 'Sparkfly Queen')];
  },
  // Hook-Up Haunting: nach Teleport stirbt der Partner, nicht der Hero an dessen altem Platz
  haunting: async () => {
    const g = await game({ hand: ['Hook-Up Haunting', 'Teleport'], heroes: [{ abil: [SM, MA] }] }, {}, { phase: 3 });
    g.on(/Hook-Up/, 'hero-0-1', { p: 0, kind: 'target' }); g.on(/Hook-Up/, 'hero-1-2', { p: 1, kind: 'target' }); await g.play(0, 'Hook-Up Haunting', { hero: 0, slot: 0 }); await g.end(); await g.end(); await g.phase(3);
    g.on(/Teleport/, ['hero-0-1', 'hero-0-2'], { kind: 'target' }); await g.play(0, 'Teleport', { hero: 0 });
    await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, g.ps[1].heroes[2], 999, 'destruction_spell')); await g.settle(); return g.ps[0].heroes.map(h => [h.name.split(',')[0], h.hp > 0]);
  },
  // Initiation Ritual: ein geerbter Heldeneffekt, der eine Action kostet, ist in der Action Phase anklickbar
  ritual: async () => {
    const g = await game({ hand: ['Initiation Ritual'], heroes: [{}, { name: 'Kohta, Master of Super-Killing', hp: 0 }] }, {}, {}); g.on(/Placement/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Initiation Ritual');
    const a = g.state[0].activeHeroEffects.length; await g.phase(3); return [a, g.state[0].activeHeroEffects.length];
  },
  // Kai, the Rowdy bei einem übernommenen Hero hilft diesem, nicht dem eigenen Hero am gleichen Platz
  kai: async () => {
    const g = await game({ heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [[]] }, null, null], hand: ['Kai, the Rowdy', 'Fireball'] }, { heroes: [{ abil: [SM, KF] }] }, {}); await klau(g, 0, 1, 0);
    return [await g.play(0, 'Kai, the Rowdy', fremd(1)), await g.phase(3) && false, await g.play(0, 'Fireball', { hero: 0 })];
  },
  // Leafagami Snake: was sie auf dem Hero hält, zählt nicht als bezahlt (Quest of the Chosen One, Weapon Absorption)
  snake: async () => {
    const r = [];
    { const g = await game({ hand: ['Quest of the Chosen One'], heroes: [{ abil: [['Magic Arts'], ['Luck']], sup: ['Leafagami Snake'] }] }, {}, {}); await g.play(0, 'Quest of the Chosen One', { hero: 0, slot: 1 }); r.push(g.ps[0].hand.length, !!g.gs.result); }
    { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { hand: ['Weapon Absorption'], heroes: [{ hp: 100, abil: [['Magic Arts', 'Magic Arts']], sup: ['Leafagami Snake'] }] }, { phase: 3 });
      g.on(/Weapon/, (pt) => { const a = pt.validTargets.find(t => /ability/.test(t.id)); return a ? [a.id] : null; }, { always: true, kind: 'target' }); g.on(/Quick/, 'hero-1-0'); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(g.hp(1, 0), g.ps[1].hand.length); }
    return r;
  },
  // Lizbeth: geliehene Zauberschulen zählen auch für die Stärke des Spells
  lizbeth: async () => {
    const g = await game({ hand: ['Burning Finger'], heroes: ['Lizbeth, the Reaper of the Light'] }, { heroes: [{ abil: [DM] }] }, { phase: 3 }); g.on(/Burning/, 'hero-1-1'); await g.play(0, 'Burning Finger', { hero: 0 }); return g.hp(1, 1);
  },
  // Monia Bot lenkt nur um, was einen Hero treffen kann
  moniaBot: async () => {
    const g = await game({ heroes: [{ name: 'Monia Bot, the Foretold Rescuer of Coolness' }, { sup: ['Smug Coin'] }] }, { hand: ['Overheat'], gold: 30, heroes: [{ abil: [['Destruction Magic'], ['Decay Magic']] }] }, { active: 1, phase: 3 });
    g.on(/Overheat/, 'equip-0-1-0', { p: 1, kind: 'target' }); await g.play(1, 'Overheat', { hero: 0 }); return [zahl(g, /Monia Bot/), g.sup(0)[1][0]];
  },
  // Wird die erste Action der Action Phase negiert, bleibt die zweite (Zhigao) erhalten
  negiert: async () => {
    const g = await game({ hand: [BIRD, 'Archer', BIRD], heroes: [{ name: 'Zhigao, the Heavenly Emperor', abil: [SM] }, { abil: [SM] }] }, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }, { phase: 3 });
    g.on(/perform a different/, { cancelled: true }); await g.play(0, BIRD, { hero: 0, slot: 0 }); return [zahl(g, /Off Duty/) > 0, await g.play(0, 'Archer', { hero: 0, slot: 1 }), await g.play(0, BIRD, { hero: 1, slot: 0 })];
  },
  // Reverse Trap verdoppelt eine gestohlene Surprise nicht
  reverse: async () => {
    const A = { abil: [MA, DE, SU], sur: 'Reverse Trap' }, g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM, MA, DE], sur: 'Reverse Trap' }] }, { hand: ['Ghostly Warning'], heroes: [A] }, { phase: 3 }); await g.play(0, 'Fireball', { hero: 0 }); return [g.gs.turn, gesamt(g, 'Reverse Trap')];
  },
  // Saint Nicolas zahlt auch bei sofortigen Zusatzaktionen; ohne Potion wird nichts angeboten
  nicolasCoffee: async () => {
    const r = [];
    for (const pot of [[], ['Healing Potion']]) { const g = await game({ hand: ['Coffee', BIRD, ...pot], heroes: [{ name: NIC, abil: [DM, SM], st: { burned: { appliedTurn: 4, appliedBy: 1 } } }] }, {}, {}); sofort(g, BIRD); await g.play(0, 'Coffee'); r.push([g.sup(0)[0].includes(BIRD), g.ps[1].hand.includes('Healing Potion')]); }
    return r;
  },
  // Saint Nicolas: eine zurückgekehrte Potion gehört weiter ihrem ersten Besitzer
  nicolasBesitz: async () => {
    const g = await game({ hand: ['Healing Potion'], heroes: [NIC, { hp: 100, sup: ['Chatty Town Guard'] }] }, { heroes: [{ hp: 50 }] }, {}); g.on(/Chatty/, 'Healing Potion'); await g.creature(0, 1, 0); await g.end(); await g.play(1, 'Healing Potion');
    const i = g.ps[0].hand.indexOf('Healing Potion'); if (i >= 0) await g.run(g.e.actionDiscardHandCard(0, 'Healing Potion', i, { source: 'x' })); return [i >= 0, g.ps[0].discardPile.includes('Healing Potion')];
  },
  // Ein übernommener Saint Nicolas zahlt mit der Potion dessen, der ihn steuert
  nicolasFremd: async () => {
    const r = [];
    for (const pot of ['Healing Potion', 'Coffee']) { const g = await game({ hand: ['Fireball', pot] }, { hand: ['Healing Potion'], heroes: [{ name: NIC, abil: [DM] }] }, {}); await klau(g, 0, 1, 0); await g.phase(3); r.push([await g.play(0, 'Fireball', fremd(1)), g.ps[0].hand.includes(pot)]); }
    return r;
  },
  // Santa Klaus: der als Zusatzaktion gewirkte Spell steckt nicht in seiner eigenen Zahlung
  santa: async () => {
    const g = await game({ hand: ['Coffee', 'Fireball', 'Beer', 'Slow'], heroes: [{ name: 'Santa Klaus', abil: [DM], st: { burned: { appliedTurn: 4, appliedBy: 1 } } }] }, {}, {}); sofort(g, 'Fireball'); await g.play(0, 'Coffee'); return [g.ps[0].discardPile.includes('Fireball'), g.ps[1].hand.includes('Fireball')];
  },
  // Sparky Slime im Zug des Gegners: die Negierung endet mit dessen Zug, nicht einen Zug später
  slime: async () => {
    const g = await game({ hand: ['Deepsea Encounter', 'Sparky Slime'], heroes: [{ abil: [SM, MA, DE], sup: [BIRD] }, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, {}); await g.end(); await g.phase(3);
    g.on(/Fireball/, ['equip-0-0-0']); g.on(/Sparky Slime/, ['hero-0-1'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); const n = () => !!g.ps[0].heroes[1].statuses?.negated, a = n(); await g.end(); await g.end(); return [a, n()];
  },
  // Spirit of the Ultimate Gun: 50 × 2, egal in welcher Reihenfolge Angler Angel und der Spirit liegen
  gun: async () => {
    const r = [], G = 'Spirit of the Ultimate Gun';
    for (const sup of [['Elven Archer', 'Angler Angel', G], ['Elven Archer', G, 'Angler Angel'], ['Elven Archer', 'Angler Angel']]) for (const z of ['hero-1-0', 'equip-1-0-0']) { const g = await game({ heroes: [{ sup }] }, { heroes: [{ sup: ['Cannon Tower'] }] }, {}); g.on(/./, z, { kind: 'target' }); await g.creature(0, 0, 0); r.push(z === 'hero-1-0' ? 400 - g.hp(1, 0) : 300 - g.hp(1, 0, 0)); }
    return r;
  },
  // Swagdri: ein gratis gespieltes Powder Keg liegt auf dem Brett und nicht zugleich im gelöschten Stapel
  swagdri: async () => {
    const g = await mitStapel(['Beer', 'Powder Keg'], { gold: 0, heroes: [{ sup: ['Swagdri, Forger of Coolness'] }] }, {}, {}); await g.creature(0, 0, 0); return [g.sup(1).flat().includes('Powder Keg'), gesamt(g, 'Powder Keg')];
  },
  // Trident Spirit - Hammer Absorbed: beim Descend kommt die überbaute Karte zurück
  trident: async () => {
    const L = "Layn, Master of Deri's Relic", g = await game({ hand: [L], heroes: [{ sup: ['Trident Spirit - Hammer Absorbed'] }, {}] }, {}, {}); g.on(/Ascends/, 'hero-0-1', { kind: 'target' }); await g.creature(0, 0, 0); return [g.ps[0].heroes[1].name, g.ps[0].heroes[1]._formStack || []];
  },
  // Uncool Malfunction: der Gesperrte kann die Ability auch nicht leihen; wer sie gespielt hat, darf es
  uncool: async () => {
    const r = [], U = 'Uncool Malfunction', P = x3('Poison Vial');
    for (const [name, abil] of [['Lizbeth, the Reaper of the Light', []], ['Zamorin, the Spice Rajah', [['Charme']]]]) { const g = await game({ hand: [U], heroes: [{ abil: [['Alchemy']] }] }, { gold: 40, potions: P, heroes: [{ name, abil }] }, {}); g.on(/Name an Ab/, { cardName: 'Alchemy' }, { p: 0, kind: 'cardNamePicker' }); await g.play(0, U); await g.end();
      const v = g.ps[1].gold; await g.freeAbility(1, 0, 0, abil.length ? {} : { borrowedFromOwner: 0 }); r.push(v - g.ps[1].gold); }
    { const g = await game({ hand: [U], gold: 40, potions: P, heroes: [{ name: 'Lizbeth, the Reaper of the Light' }] }, { heroes: [{ abil: [['Alchemy']] }] }, {}); g.on(/Name an Ab/, { cardName: 'Alchemy' }, { p: 0, kind: 'cardNamePicker' }); await g.play(0, U); r.push(!!(await g.freeAbility(0, 0, 0, { borrowedFromOwner: 1 }))); }
    return r;
  },
  // Vom Brett zurückgenommene Creatures reagieren wieder aus der Hand (Ellie nach einem Double Spell)
  ellie: async () => {
    const E = 'Ellie, the Class President', g = await game({ hand: ['Icebolt'], heroes: [{ abil: [SM, DE, DM], sup: [E] }] }, {}, {}); await g.run(require('../cards/effects/_deepsea-shared.js').returnSupportCreatureToHand(g.e, g.inst(0, 0, 0), 'x', { sourceOwner: 0 })); await g.settle();
    await g.phase(3); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); return zahl(g, /Summon Ellie/);
  },
  // You are the Chosen One!!!: danach ist jede Handkarte gesperrt und ausgegraut
  chosen: async () => {
    const C = 'You are the Chosen One!!!', H = ['Beer', 'Friendship', 'Fireball', 'Blade of the Frostbringer', 'Afflicted Pests'], g = await game({ hand: [C, 'Quick Attack', ...H], heroes: [{ name: 'Gon, the Frostbringer', abil: [KF, DM, MA] }, {}] }, {}, {});
    g.on(/./, (ep) => ({ cardName: 'Quick Attack', heroIdx: ep.heroIdx ?? 0, handIndex: g.ps[0].hand.indexOf('Quick Attack') }), { kind: 'heroAction' }); const a = await g.play(0, C, { hero: 0 }); const me = g.state[0].players[0];
    const r = []; for (const c of H) r.push(await g.play(0, c, { hero: 1, slot: 0, set: c === 'Afflicted Pests' })); return [a, me.handPlayLock, H.every(c => me.creationLockedNames.includes(c)), r];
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
