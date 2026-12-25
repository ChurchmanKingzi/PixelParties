'use strict';
// Hilfsprozess zu `abschluss-l.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Energy Aura fängt auch das ANLEGEN eines Spells ab, fremd wie eigen (samt Umhängen, Status heilen und Ability-Abwurf durch einen Spell): der Spell geht in die Ablage, die Aura auch, 2 Karten; Anti Magic löst sie nicht ab
  aura: async () => {
    const r = [], A = 'Energy Aura';
    for (const [k, seite] of [['Decisive Defeat', 1], ['Curse', 1], ['Anti Magic', 1], ['Memory Wipe', 1], ['Stoneskin', 0], ['Prayer', 0], ['Petrification Break', 0], ['Loot the Princess', 0], ['Divine Zeal', 0]]) {
      const attack = k === 'Loot the Princess';
      const g = await game({ hand: [k], heroes: [{ abil: attack ? [KF] : [SU, DE, MA], sup: seite ? [] : [A], st: k === 'Petrification Break' ? { stunned: { duration: 1 } } : k === 'Divine Zeal' ? { poisoned: { stacks: 1 } } : undefined }] }, { heroes: [{ sup: seite ? [A] : attack ? ['Stoneskin'] : [], abil: [SU] }] }, { phase: 3 });
      const n = g.ps[seite].hand.length; g.on(attack ? /^Loot the Princess \|/ : new RegExp(k), ['hero-' + (attack ? 1 : seite) + '-0'], { kind: 'target' }); const ok = await g.play(0, k, { hero: 0 });
      r.push([k, !!ok, g.sup(seite)[0].join(), g.ps[seite].discardPile.includes(A), g.ps[0].discardPile.includes(k), g.ps[seite].hand.length - n, Object.keys(g.ps[seite].heroes[0].statuses), g.ps[1].abilityZones[0].flat().length]); }
    return r;
  },
  // Thicket sperrt nur „choose": Deepsea Castle, Slippery Ice, Slippery Skates, die Deepsea-Tausche und Dark Deepsea God dürfen die Creature im Dickicht nehmen, Shapeshift nicht
  dickicht: async () => {
    const r = [], T = async (g) => { g.on(/Thicket/, ['equip-0-0-0'], { kind: 'target' }); return g.play(0, 'Thicket'); }, sup = (g) => g.sup(0).map(h => h.join());
    let g = await game({ area: 'Deepsea Castle', hand: ['Thicket', BIRD], heroes: [{ sup: ['Cute Dog'] }] }, {}, { phase: 2 }); await T(g); r.push(['Castle', await g.area(0, 0, 'Deepsea Castle'), sup(g)]);
    g = await game({ area: 'Slippery Ice', hand: ['Thicket'], heroes: [{ sup: ['Cute Dog'] }] }, {}, { phase: 2 }); await T(g); r.push(['Ice', await g.area(0, 0, 'Slippery Ice'), sup(g)]);
    g = await game({ hand: ['Thicket'], heroes: [{ sup: ['Cute Dog', 'Slippery Skates'] }] }, {}, { phase: 2 }); g.on(/Slippery Skates/, { creatureSlot: 0, destHeroIdx: 1, destSlot: 0 }); await T(g); r.push(['Skates', await g.equip(0, 0, 1), sup(g)]);
    g = await game({ hand: ['Thicket', 'Deepsea Pirate'], heroes: [{ sup: ['Deepsea Mummy', BIRD, BIRD], abil: [SM] }] }, {}, { phase: 2 }); await T(g); await g.phase(3); r.push(['Tausch', await g.play(0, 'Deepsea Pirate', { hero: 0, slot: 0 }), sup(g)]);
    g = await game({ hand: ['Thicket', 'Dark Deepsea God'], heroes: [{ sup: ['Deepsea Mummy', "Demon's Gate"], abil: [SM] }] }, {}, { phase: 2 }); await T(g); await g.phase(3); g.on(/Tribute/, ['equip-0-0-0', 'equip-0-0-1'], { kind: 'target' }); r.push(['God', await g.play(0, 'Dark Deepsea God', { hero: 0 }), sup(g)]);
    g = await game({ hand: ['Thicket', 'Shapeshift', BIRD], heroes: [{ sup: ['Cute Dog'], abil: [SM] }] }, {}, { phase: 2 }); await T(g); r.push(['Shapeshift', await g.play(0, 'Shapeshift', { hero: 0 }), sup(g)]);
    return r;
  },
  // Boulder in a Bottle betrifft den Hero nicht: Castling, Barrier of Faith und Divine Gift of Rain melden sich nicht (bei Acid Vial schon)
  felsen: async () => {
    const r = [];
    for (const k of ['Castling', 'Barrier of Faith', 'Divine Gift of Rain']) for (const t of ['Boulder in a Bottle', 'Acid Vial']) { const g = await game({ hand: [t] }, { hand: k === 'Castling' ? [] : [k], heroes: [{ abil: [SU, DE, MA], sup: k === 'Castling' ? [k] : [] }] }, { phase: 2, def: 'no' });
      g.on(/Boulder|Vial/, ['hero-1-0'], { kind: 'target' }); await g.play(0, t); r.push([k, t, zahl(g, new RegExp(k)), g.sup(1)[0].join()]); }
    return r;
  },
  // Stubborn Getaway und Unguarded Gate dürfen auf freiwillige Schadens-Umleitungen antworten (Johanna, Bubbles, Mean Cute Cat, Gigantisaur Brachion, Prophecy of Tempeste; Getaway auch auf Champion) — das eigentliche Ziel nimmt den Schaden
  umleitung: async () => {
    const r = [], G = 'Unguarded Gate', S = 'Stubborn Getaway', DG = "Demon's Gate", H = { abil: [MA, DM] };
    const F = [['Johanna', { heroes: [H, 'Johanna, Crusader of Light'] }, 'hero-1-0'], ['Bubbles', { heroes: [{ ...H, sup: [DG] }, 'Bubbles, the Bouncy Bunny'] }, 'equip-1-0-0'], ['Cat', { heroes: [H, { sup: ['Mean Cute Cat', DG] }] }, 'hero-1-0'],
      ['Brachion', { hand: [BIRD], heroes: [{ ...H, sup: ['Gigantisaur Brachion'] }] }, 'hero-1-0'], ['Prophecy', { heroes: [{ ...H, sup: [DG] }, { sup: ['Prophecy of Tempeste'] }] }, 'equip-1-0-0'], ['Champion', { hand: [BIRD], heroes: [H, 'Champion, the Eye of the Storm'] }, 'hero-1-0']];
    for (const [n, p1, ziel] of F) for (const k of [null, G, S]) { const g = await game({ hand: ['Quick Attack', ...(k ? [k] : [])], heroes: [{ atk: 80, abil: [KF, MA, DM] }] }, JSON.parse(JSON.stringify(p1)), { phase: 3 });
      g.on(/Quick Attack \|/, [ziel], { kind: 'target' }); g.on(/Eye of the Storm/, { selectedCards: [{ handIndex: 0, cardName: BIRD }] }, { kind: 'handPick' }); await g.play(0, 'Quick Attack', { hero: 0 });
      r.push([n, k, g.ps[0].hand.includes(k), g.hp(1, 0), g.hp(1, 1), g.hp(1, 0, 0), g.hp(1, 1, 1)]); }
    return r;
  },
  // Auch die EIGENE Umleitung oder Schadens-Negation darf man mit Stubborn Getaway bzw. Unguarded Gate zurücknehmen; ebenso Intrude und Wowhalla des Gegners
  eigene: async () => {
    const r = [], G = 'Unguarded Gate', S = 'Stubborn Getaway';
    for (const k of [S, G]) { const g = await game({ hand: ['Quick Attack', k], heroes: [{ atk: 80, abil: [KF, MA, DM] }, {}, 'Johanna, Crusader of Light'] }, {}, { phase: 3 }); g.on(/Quick Attack \|/, ['hero-0-1'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Johanna', k, zahl(g, new RegExp(k)), g.hp(0, 1)]); }
    for (const w of ['Johanna', 'Bamboo Shield']) { const g = await game({ hand: ['Quick Attack'], heroes: [{ atk: 80, abil: [KF] }] }, { hand: w === 'Johanna' ? [G] : [w, G], heroes: [{ abil: [MA] }, w === 'Johanna' ? 'Johanna, Crusader of Light' : {}] }, { phase: 3 }); g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([w, g.ps[1].hand, g.hp(1, 0)]); }
    let g = await game({ hand: ['Wheels', G], heroes: [{ abil: [MA] }] }, { heroes: [{ sup: ['Intrude'] }] }, { phase: 2 }); await g.play(0, 'Wheels'); r.push(['Intrude', zahl(g, /Unguarded/), g.ps[0].hand.length]);
    g = await game({ hand: ['Cleansing of the Land', S], deck: ['Deepsea Castle'], heroes: [{ abil: [MA, DM] }] }, { area: WOW }, { phase: 3, mut: (g) => { g.ps[1].coolnessStack.push(BIRD); g.e._trackCard(BIRD, 1, 'coolnessStack'); } }); await g.play(0, 'Cleansing of the Land', { hero: 0 }); r.push(['Wowhalla', zahl(g, /Stubborn/), g.gs.areaZones[1]]);
    return r;
  },
  // Flesh-Eating Swarm Trap ist keine Negation: weder Unguarded Gate noch Stubborn Getaway antworten darauf
  schwarmfalle: async () => {
    const r = [];
    for (const k of ['Unguarded Gate', 'Stubborn Getaway']) { const g = await game({ hand: ['Heal', k], heroes: [{ hp: 200, maxHp: 400, abil: [SU, MA, DM] }] }, { hand: ['Flesh-Eating Swarm Trap'], heroes: [{ abil: [DE, SM] }] }, { phase: 3 }); g.on(/Heal/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Heal', { hero: 0 }); r.push([k, zahl(g, new RegExp(k)), g.hp(0, 0)]); }
    return r;
  },
  // Party Crasher antwortet, wenn der Gegner einen eigenen Hero für den Attack-Wert wählt (Infected Greatmaw, Cykyran War Counselor) — auch, wenn er nur einen Hero hat
  feier: async () => {
    const r = [];
    for (const k of ['Infected Greatmaw', 'Cykyran War Counselor']) for (const n of [3, 1]) { const X = n > 1 ? {} : { name: null }, g = await game({ heroes: [{ sup: [k, BIRD], atk: 100, abil: [SM] }, X, X] }, { hand: ['Party Crasher'], heroes: [{ abil: [KF], atk: 70 }] }, { phase: 2 });
      g.on(/one of your Heroes/, ['hero-0-0'], { kind: 'target', p: 0 }); await g.creature(0, 0, 0); r.push([k, n, zahl(g, /Party Crasher/), g.hp(0, 0), g.hp(1, 0), g.sup(0)[0].join(), await g.creature(0, 0, 0)]); }
    return r;
  },
  // Negierte Potions werden immer gelöscht (Party Crasher, The Master's Plan, No Retreat!, Local Idol ohne Handzugang), eine genommene liegt auf der Hand des Diebes
  traenke: async () => {
    const r = [], A = [{ abil: [KF, MA, DE] }];
    for (const [t, k] of [['Life Serum', 'Party Crasher'], ['Life Serum', "The Master's Plan"], ['Horn in a Bottle', 'No Retreat!']]) { const g = await game({ hand: [t, BIRD] }, { hand: [k], heroes: A }, { phase: 2 }); g.on(/Serum/, ['hero-0-0'], { kind: 'target' }); await g.play(0, t); r.push([t, k, g.ps[1].hand.length, g.ps[0].deletedPile, g.ps[0].discardPile, g.inv.length]); }
    for (const s of [0, 1]) { const g = await game({ hand: ['Life Serum', 'Potion of Greed'], potions: ['Life Serum', 'Life Serum'] }, { hand: ['Local Idol'], heroes: A }, { phase: 2 }); if (s) g.ps[1].handLocked = true; g.on(/Serum/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Life Serum'); await g.play(0, 'Potion of Greed'); r.push(['Idol', s, g.ps[1].hand, g.ps[0].deletedPile, g.ps[0].discardPile]); }
    return r;
  },
  // Null Zone ist ein heilbarer Status: Beer, Juice, Elixir of Recovery und Outbreak nehmen ihn Heroes und Creatures; eine geheilte Creature bleibt auch nach dem Umsetzen geheilt
  nullzone: async () => {
    const r = [], zu = (g) => [g.ps[0].heroes.map(h => !!h.statuses.nulled), g.e.cardInstances.filter(c => c.zone === 'support' && c.name === 'Cute Dog').map(c => c.counters.nulled || 0)];
    for (const k of ['Beer', 'Juice', 'Elixir of Recovery']) { const g = await game({ hand: ['Null Zone', k], heroes: [{ abil: [SU, MA, SM], sup: ['Cute Dog'] }] }, {}, { phase: 3 }); await g.play(0, 'Null Zone', { hero: 0 }); const a = zu(g);
      g.on(new RegExp(k), (pt) => pt.validTargets.filter(t => t.owner === 0 && !t.ineligible).slice(-(pt.config?.maxTotal || 1)).map(t => t.id), { kind: 'target' }); g.on(/./, (ep) => ({ selectedStatuses: ep.statuses.map(s => s.key || s) }), { kind: 'statusSelect', always: true });
      const ok = await g.play(0, k); r.push([k, a, !!ok, zu(g)]); }
    { const g = await game({ hand: ['Outbreak'], heroes: [{ abil: [DM], st: { nulled: { expiresAtTurn: 9, expiresForPlayer: 1 } } }] }, {}, { phase: 3 }); await g.play(0, 'Outbreak', { hero: 0 }); r.push(['Outbreak', zu(g)[0], g.hp(1, 0)]); }
    { const g = await game({ area: 'Slippery Ice', hand: ['Null Zone', 'Beer'], heroes: [{ abil: [MA], sup: ['Cute Dog'] }] }, {}, { phase: 2 }); await g.play(0, 'Null Zone', { hero: 0 }); g.on(/Beer/, (pt) => pt.validTargets.filter(t => t.cardName === 'Cute Dog').map(t => t.id), { kind: 'target' }); g.on(/./, (ep) => ({ selectedStatuses: ep.statuses.map(s => s.key || s) }), { kind: 'statusSelect', always: true }); await g.play(0, 'Beer'); const ok = await g.area(0, 0, 'Slippery Ice'); r.push(['Ice', !!ok, g.sup(0)[0][0], zu(g)[1]]); }
    return r;
  },
  // Ricochet zählt nie als „exactly 1 target", solange es mehr als ein Ziel trifft: keine Boni (Warhorse, Glass Sword, Shattered Trident, Don Quisto, Thorad …), keine Verdopplung durch The Fifth Circle of Hell, nichts verbraucht; trifft es wirklich nur ein Ziel, gilt alles
  querschlaeger: async () => {
    const r = [], F = [['nichts', {}], ['Fifth', { x2: 1 }], ...['Warhorse', 'Glass Sword', 'Shattered Trident, Treasure of the Deepsea', 'Possessed Blade of Sinister Vengeance', "The Master's Sword", 'Frog Race Boat', 'Blade of the Frostbringer'].map(n => [n, { sup: [n, BIRD] }]),
      ...['Don Quisto, the Gold Seeker', 'Thorad, Strength of Coolness', "Zsos'Ssar, the Serpent Warlord", 'Nieht, the Blitz Blade', 'Reiza, the Chief Tormentor'].map(n => [n, { name: n }]), ['Elixir', { buff: 'empowered_strike' }], ['Anger', { buff: 'unreasonable_anger' }]];
    for (const [n, x] of F) for (const ziele of [2, 1]) { const X = { name: null }, L = { hp: 900, maxHp: 900 };
      const g = await game({ hand: ['Ricochet'], gold: 30, area: n.startsWith('Thorad') ? WOW : undefined, heroes: [{ name: x.name, atk: 80, abil: [KF], sup: x.sup, hp: 400, maxHp: 400 }, X, X] }, { heroes: [L, ziele > 1 ? { ...L, st: { poisoned: { stacks: 1 } } } : X, X] }, { phase: 3, after: (g) => {
        if (x.x2) g.gs._naechsterEinzelschadenX2 = { turn: g.gs.turn, owner: 0, source: 'x' }; if (x.buff) (g.ps[0].heroes[0].buffs ||= {})[x.buff] = {}; if (n.startsWith('Thorad')) g.ps[0].coolnessStack.push(BIRD); } });
      if (ziele === 1) { const orig = g.e.heroFlagsLive.bind(g.e); g.e.heroFlagsLive = (...a) => ({ ...(orig(...a) || {}), singleTargetAttack: true }); }   // wie Toras: die Kette hört nach dem ersten Ziel auf
      await g.play(0, 'Ricochet', { hero: 0 }); r.push([n, ziele, 900 - g.hp(1, 0), g.gs._naechsterEinzelschadenX2 ? 1 : 0, Object.keys(g.ps[0].heroes[0].buffs || {}).filter(b => b === x.buff).length, g.sup(0)[0][0], Object.keys(g.ps[1].heroes[0].statuses), g.ps[0].gold]); }
    return r;
  },
  // Wirkt eine Creature den Spell, ist SIE „the user": Blind Destruction (Skeleton Priest) und Heat Wave (Demon's Gate) nehmen ihren Wirts-Hero nicht aus, Last Resort und Energy Drain rechnen mit ihren HP, Search for the Leader (Skeleton Wizard) darf den Wirt wählen
  anwender: async () => {
    const r = [], SW = 'The Sun Sword', hp = (g) => g.ps.map(p => p.heroes.map(h => h.hp));
    let g = await game({ discard: ['Blind Destruction'], heroes: [{ sup: ['Skeleton Priest', SW], abil: [SM] }] }, {}, { phase: 2 }); r.push(['Priest', await g.creature(0, 0, 0), g.sup(0)[0].join(), hp(g)]);
    g = await game({ hand: ['Blind Destruction'], heroes: [{ sup: [SW], abil: [DM] }, { sup: [SW] }] }, {}, { phase: 3 }); r.push(['Hero', await g.play(0, 'Blind Destruction', { hero: 0 }), g.sup(0).map(h => h[0]), hp(g)]);
    for (const k of ['Heat Wave', 'Last Resort', 'Energy Drain']) { g = await game({ hand: [k], heroes: [{ hp: 300, maxHp: 400, sup: ["Demon's Gate"], abil: [SM] }] }, {}, { phase: 2, after: (g) => { g.inst(0, 0, 0).counters.currentHp = 100; } }); g.on(/Last Resort/, ['hero-1-0'], { kind: 'target' });
      const ok = await g.creature(0, 0, 0); r.push([k, ok, g.hp(0, 0, 0), !!g.inst(0, 0, 0)?.counters.burned, hp(g), g.ps[0].heroes.map(h => !!h.statuses.burned)]); }
    g = await game({ hand: ['Search for the Leader', 'Leadership'], heroes: [{ sup: ['Skeleton Wizard'], abil: [SM] }] }, {}, { phase: 2 }); g.on(/Leader/, ['hero-0-0'], { kind: 'target' }); r.push(['Wizard', await g.creature(0, 0, 0), g.ps[0].abilityZones[0].map(z => z[0] || '')]);
    return r;
  },
  // Homecoming holt Chaorc Rider Warg auf die Hand: er beschwört sich durch dieses Verlassen nicht gleich wieder — eine zweite Kopie auf der Hand schon
  heimkehr: async () => {
    const r = [], W = 'Chaorc Rider Warg';
    for (const zwei of [0, 1]) { const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: ['Homecoming', ...(zwei ? [W] : [])], heroes: [{ sup: [W], abil: [SM, MA] }] }, { phase: 3 });
      g.on(/Fireball/, ['equip-1-0-0'], { kind: 'target' }); g.on(/Discard 1 card/, 'no', { always: true }); await g.play(0, 'Fireball', { hero: 0 }); r.push([zwei, zahl(g, /was defeated! Summon/), g.sup(1)[0][0], g.ps[1].hand, g.inv.length]); }
    return r;
  },
  // Vampire on Fire löscht auch die Karte, die Teleportal liefert, die vom Coolness Stack auf die Hand käme (Cool Rescue, Hipdall) und The White Eye, das nach dem Ablegen (vom Deck, vom Coolness Stack) auf die Hand zurückkäme
  vampir: async () => {
    const r = [], V = 'Vampire on Fire', WE = 'The White Eye', P = () => ({ hand: [V], heroes: [{ abil: [DE] }] }), stand = (g) => [g.ps[1].hand.includes(V), g.ps[0].hand.filter(c => c !== 'Quick Attack'), g.ps[0].deletedPile, g.ps[0].discardPile.filter(c => c === WE || c === BIRD), g.ps[0].coolnessStack, g.inv.length];
    let g = await game({ hand: ['Teleportal'], deck: [BIRD], heroes: [{ abil: [MA] }] }, P(), { phase: 3 }); g.on(/Teleportal/, BIRD, { kind: 'cardGallery' }); await g.play(0, 'Teleportal', { hero: 0 }); await g.end(); await g.end(); r.push(['Teleportal', g.ps[0].permanents.length, ...stand(g)]);
    g = await mitStapel([BIRD], { hand: ['Cool Rescue'], heroes: [{ abil: [MA] }] }, P(), { phase: 3 }); await g.play(0, 'Cool Rescue', { hero: 0 }); r.push(['Cool Rescue', ...stand(g)]);
    g = await mitStapel([BIRD], { heroes: [{ sup: ['Hipdall, Protector of Coolness'] }] }, P(), { phase: 3 }); await g.run(g.e.actionPopCoolnessStackTo(0, 'discard', { source: 'x' })); await g.settle(); r.push(['Hipdall', ...stand(g)]);
    g = await game({ heroes: [{ abil: [MA] }] }, P(), { phase: 3 }); g.ps[0].mainDeck.splice(0, 99, WE, 'Cute Dog'); await g.run(g.e.actionMillCards(0, 2, { source: 'x' })); await g.settle(); r.push(['Deck', ...stand(g)]);
    g = await mitStapel([WE], {}, P(), { phase: 3 }); await g.run(g.e.actionPopCoolnessStackTo(0, 'discard', { source: 'x' })); await g.settle(); r.push(['Stack', ...stand(g)]);
    return r;
  },
  // Thicket: OPFERN ist kein „choose" — Brackle, Garius, Occultism, Sacrifice to Divinity und Infected Greatmaw dürfen die Creature im Dickicht opfern, Shapeshift („choose") bekommt sie nicht
  opferImDickicht: async () => {
    const r = [], T = async (g) => { g.on(/Thicket/, ['equip-0-0-0'], { kind: 'target' }); return g.play(0, 'Thicket'); }, sup = (g) => g.sup(0)[0].join();
    for (const [n, heroes, x, f] of [
      ['Brackle', [{ sup: ['Cute Bird'] }, { name: 'Brackle, the Catapulting Turtle' }], {}, (g) => g.heroFx(0, 1)],
      ['Garius', [{ sup: ['Cute Bird'] }, { name: 'Garius, the Great Reformer' }], { deck: ['Cute Dog'] }, (g) => g.heroFx(0, 1)],
      ['Occultism', [{ sup: ['Cute Bird'], abil: [['Occultism']] }], {}, (g) => g.freeAbility(0, 0, 0)],
      ['Greatmaw', [{ sup: ['Cute Bird', 'Infected Greatmaw'] }], {}, (g) => g.creature(0, 0, 1)],
      ['Divinity', [{ sup: ['Cute Bird'], abil: [SM, DE, SU] }], { hand: ['Thicket', 'Sacrifice to Divinity'], deck: ['Divinity'] }, async (g) => { await g.phase(3); return g.play(0, 'Sacrifice to Divinity', { hero: 0 }); }],
      ['Shapeshift', [{ sup: ['Cute Bird'], abil: [SM] }], { hand: ['Thicket', 'Shapeshift', 'Cute Dog'] }, (g) => g.play(0, 'Shapeshift', { hero: 0 })],
    ]) { const g = await game({ hand: ['Thicket'], ...x, heroes }, {}, { phase: 2 }); await T(g); r.push([n, !!(await f(g)), sup(g)]); }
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
