'use strict';
// Hilfsprozess zu `abschluss-mi.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // (Hilfen)
  ...(() => {
    globalThis.DB = require('./partie.spielweg.js').DB;
    globalThis.BLIND = () => ({ blinded: { appliedTurn: 5, appliedBy: 1, duration: 3 } });
    globalThis.FROST = () => ({ frozen: { appliedTurn: 4, appliedBy: 1, duration: 9 } });
    globalThis.BURN = (by) => ({ burned: { appliedTurn: 4, appliedBy: by, permanent: true } });
    /** Zeigt der Client die Handkarte bei diesem eigenen Hero als spielbar? */
    globalThis.leuchtet = (g, karte, hero = 0) => !(g.state[0].blockedSpells || []).includes(karte) && (g.state[0].heroPlayableCards?.own?.[hero] || []).includes(karte);
    return {};
  })(),
  // Eine Zielwahl verlangt nie mehr Ziele, als wählbar sind: Dance of the Flame Pillars bleibt unter Butterfly Cloud, über Time Distortion (ohne Abbruch) und mit einem Blinded Nutzer bestätigbar und trifft alle wählbaren
  tanzBestaetigbar: async () => {
    const r = [], D = 'Dance of the Flame Pillars', S6 = ['Fireball', 'Icebolt', 'Explosion', 'Boiling Oil', 'Magic Hammer', 'Fire Bolts'];
    const lauf = async (g, pi, karte) => { let c; g.on(/different target/, (pt, g) => { const w = pt.validTargets.filter(t => !t.ineligible); c = [pt.config.minRequired, w.length, pt.config.cancellable]; return w.map(t => t.id); }, { kind: 'target' });
      await g.play(pi, karte, { hero: 0 }); r.push([c, g.ps.map(p => p.heroes.map(h => h.hp))]); };
    for (const td of [false, true]) { const g = await game({ hand: ['Butterfly Cloud'], heroes: [{ abil: [MA] }] }, { hand: [td ? 'Time Distortion' : D], deck: td ? ['Quick Attack', D, BIRD, BIRD] : [BIRD], discard: S6, heroes: [{ abil: [DM, MA] }] }, { phase: 3 });
      await g.play(0, 'Butterfly Cloud', { hero: 0 }); await g.end(); await g.phase(3); await lauf(g, 1, td ? 'Time Distortion' : D); }
    await lauf(await game({ hand: [D], discard: S6.slice(0, 4), heroes: [{ abil: [DM], st: BLIND() }] }, {}, { phase: 3 }), 0, D);
    return r;
  },
  // Guardian Beasts löschen nur so viele Karten, wie Ziele wählbar sind
  tierZiele: async () => {
    const r = [];
    for (const name of ['Guardian Beast Hou', 'Guardian Beast She']) { const g = await game({ hand: ['Butterfly Cloud'], heroes: [{ abil: [MA] }] }, { discard: Array(8).fill('Haste'), heroes: [{ sup: [name] }] }, { phase: 3 });
      await g.play(0, 'Butterfly Cloud', { hero: 0 }); await g.end(); let n, c;
      g.on(/discard piles to delete/, (ep) => { n = Math.max(...ep.validCounts); return { selectedCards: ep.cards.slice(0, n).map(x => x.name), selectedIndices: Array.from({ length: n }, (_, i) => i) }; });
      g.on(/target/, (pt) => { const w = pt.validTargets.filter(t => !t.ineligible); c = [pt.config.minRequired, w.length]; return w.slice(0, pt.config.minRequired).map(t => t.id); }, { kind: 'target' });
      await g.creature(1, 0, 0); r.push([name, n, c, g.ps.reduce((k, p) => k + p.deletedPile.length, 0)]); }
    return r;
  },
  // Spontaneous Reappearance holt Karten aus der Ablage: Jennys Deck-Sperre lässt sie wirken
  spontanNachJenny: async () => {
    const g = await game({ hand: ['Spontaneous Reappearance'], discard: ['Fireball', 'Haste'], heroes: [{ abil: [DE] }] }, {}, { phase: 2, mut: (g) => { g.ps[0].searchLocked = 'deck'; } }); g.ps[0].searchLocked = 'deck';
    g.on(/Reappearance/, ['Fireball', 'Haste'], { kind: 'cardGalleryMulti' }); await g.play(0, 'Spontaneous Reappearance', { hero: 0 });
    return [zahl(g, /Pick any number/), g.ps[0].hand.slice().sort(), g.ps[0].discardPile];
  },
  // Aus Crestinas Vorrat gespielt zählt die Karte selbst nicht zur Hand: Voice in your Head und Supply Chain ziehen bis 7, Mana Beacon bietet jede Handkarte an, Horn in a Bottle auch ein zweites Horn
  ausDemVorrat: async () => {
    const r = [], C = "True Fairy Crestina, the Primordial Goddess", n = (k) => Array(k).fill(BIRD);
    const mit = (karte, hand, x = {}) => game({ hand, potions: [], deck: Array(9).fill('Haste'), heroes: [{ name: C, abil: [SU], sup: x.sup }] }, {}, { phase: x.phase ?? 2, after: (g) => { g.ps[0].creationZone = [karte]; } }).then(async (g) => { await g.settle(); return g; });
    for (const karte of ['Voice in your Head', 'Supply Chain']) for (const k of [2, 7]) { const g = await mit(karte, k === 2 ? [karte, BIRD] : n(7), { phase: 3 }); const a = await g.play(0, karte, { hero: 0, handIndex: 0, fromCreation: true }); r.push([karte, k, a, g.ps[0].hand.length]); }
    for (const hand of [['Mana Beacon', BIRD], [BIRD]]) { const g = await mit('Mana Beacon', hand, { phase: 3, sup: ['Pollution Token', 'Pollution Token'] }); g.on(/Mark up/, (ep) => { r.push(['Beacon', ep.eligibleIndices.length]); return { cancelled: true }; }, { kind: 'handPick' }); r.push(await g.play(0, 'Mana Beacon', { hero: 0, handIndex: 0, fromCreation: true })); }
    const g = await mit('Horn in a Bottle', ['Horn in a Bottle', BIRD]); g.on(/Horn/, (ep) => { r.push(['Horn', ep.eligibleIndices.length]); return { cancelled: true }; }, { kind: 'handPick' }); await g.play(0, 'Horn in a Bottle', { handIndex: 0, fromCreation: true });
    return r;
  },
  // „until your hand contains 7 cards": eine Karte, die gerade selbst noch auflöst, ist keine Handkarte mehr (Barkeeper über die Zusatzaktion von Compulsory Body Swap: danach wirklich 7)
  barkeeperFuellt: async () => {
    const g = await game({ hand: ['Compulsory Body Swap', 'Barkeeper', BIRD], heroes: [{ abil: [MA, SU] }, { abil: [SM] }] }, {}, { phase: 3 }); g.on(/Compulsory|Choose any 2/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); sofort(g, 'Barkeeper');
    await g.play(0, 'Compulsory Body Swap', { hero: 0 }); return [g.sup(0)[0], g.ps[0].hand.length];
  },
  // Mana Beacon ist grau, wenn sie nichts tauschen kann und ihr Nutzer keinen Pollution-Spell wirken könnte
  beaconGrau: async () => {
    const r = [];
    for (const schule of [SU, DE]) { const g = await game({ hand: ['Mana Beacon', "Medusa's Curse"], heroes: [{ abil: [['Support Magic'], schule] }] }, {}, { phase: 3 }); r.push([leuchtet(g, 'Mana Beacon'), await g.play(0, 'Mana Beacon', { hero: 0 }), g.gs.currentPhase]); }
    return r;
  },
  // Triumphant Return wird nur angeboten und Overflowing Chalice ist nur spielbar, wenn die geschenkte Action möglich ist
  geschenkteAction: async () => {
    const r = [], T = ['Toughness'];
    for (const schule of [KF, T]) { const a = await game({ hand: ['Hymn of Rebirth', 'Triumphant Return'], heroes: [{ abil: [MA, ['Singing', 'Singing', 'Singing']] }, { hp: 0, maxHp: 400, abil: [schule] }] }, {}, { phase: 3 }); await a.play(0, 'Hymn of Rebirth', { hero: 0 });
      const b = await game({ hand: ['Overflowing Chalice'], heroes: [{ abil: [schule] }, { hp: 0 }, { hp: 0 }] }, {}, { phase: 2 }); r.push([zahl(a, /Triumphant Return/) > 0, await b.play(0, 'Overflowing Chalice')]); }
    return r;
  },
  // [B] und [W] gehören nicht zum Namen: True Form (auch beim Zurückverwandeln), Brainstorming, Layn und Terror behandeln beide Farben als denselben Namen
  farbeKeinName: async () => {
    const r = [], K = (f) => `Kasperov, the King of Kings [${f}]`, P = (f) => `Pawn of Kings [${f}]`, N = (f) => `Knight of Kings [${f}]`;
    const a = await game({ hand: ['True Form', K('B')], heroes: [{ abil: [MA] }, { name: K('W') }] }); r.push([leuchtet(a, 'True Form'), await a.play(0, 'True Form', { hero: 0 })]);
    const b = await game({ hand: ['Brainstorming'], deck: ['Haste', 'Haste'], discard: [P('B'), P('W'), P('B'), P('W')], heroes: [{ abil: [MA] }] }, {}, { phase: 3 }); r.push([await b.play(0, 'Brainstorming', { hero: 0 }), b.ps[0].discardPile]);
    const c = await game({ discard: [N('B'), N('W')], heroes: [{ name: "Layn, Master of Deri's Relic" }] }); await c.heroFx(0, 0); r.push(c.ps[0].supportZones.flat(2));
    const d = await game({}, {}); d.e._trackTerrorResolvedEffect(0, P('B')); d.e._trackTerrorResolvedEffect(0, P('W')); r.push(d.gs._terrorTracking[0].length);
    return r;
  },
  // Blinded Nutzer: ohne wählbares EIGENES Ziel sind diese Karten grau (Client und Server), mit eigenem Ziel spielbar
  blindGrau: async () => {
    const r = [], S = { 'Frost Breaker': [{ st: FROST() }], Disarm: [{ sup: ['Vampiric Sword'] }], Overheat: [{ sup: ['Vampiric Sword'] }], 'Divine Gift of Death': [{ hp: 0, maxHp: 400 }], 'Hymn of Rebirth': [{ hp: 0, maxHp: 400 }], 'Refreshing Night': [{ hp: 200, maxHp: 400 }], Goldify: [{ sup: [BIRD] }], Pusher: [{ sup: [BIRD] }], 'Midnight Assault': [{ hp: 90, maxHp: 400 }] };
    for (const [karte, [ziel]] of Object.entries(S)) { const zeile = [karte];
      for (const eigen of [false, true]) { const g = await game({ hand: [karte], heroes: [{ abil: [Array(3).fill(DB[karte].spellSchool1), Array(3).fill(DB[karte].spellSchool2 || 'Singing'), KF], st: BLIND() }, eigen ? ziel : {}] }, { heroes: [{}, ziel] }, { phase: 3 }); zeile.push(leuchtet(g, karte)); if (!eigen) zeile.push(await g.play(0, karte, { hero: 0 })); }
      r.push(zeile); }
    return r;
  },
  // Ist die Wirkung schon im Gange, ist eine Karte ohne wählbares Ziel gespielt und kommt nicht auf die Hand zurück (I Found You! nach dem Abwurf, Nutzer Blinded)
  bezahltIstGespielt: async () => {
    const g = await game({ hand: ['I Found You!'], deck: [BIRD], heroes: [{ abil: [KF], st: BLIND() }, { hp: 0 }, { hp: 0 }] }, { hand: ['Fireball'] }, { phase: 3 });
    const a = await g.play(0, 'I Found You!', { hero: 0 });
    return [a, g.ps[0].hand.includes('I Found You!'), g.ps[1].discardPile];
  },
  // Memory Blast: der Spieler wählt die Zone, in die seine zurückgeholte Creature kommt
  blastZone: async () => {
    const g = await game({ hand: ['Memory Blast'], heroes: [{ abil: [DM] }, { sup: [BIRD] }] }, { hand: ['Betrayal'], heroes: [{ abil: [MA] }] }, { active: 1, phase: 3 });
    g.on(/Betrayal/, 'equip-0-1-0', { kind: 'target' }); await g.play(1, 'Betrayal', { hero: 0 }); await g.end(); await g.phase(3);
    g.on(/Memory Blast/, 'equip-1-0-0', { kind: 'target' }); let z = null; g.on(/Memory Blast/, (ep) => { z = [ep.cancellable, new Set(ep.zones.map(q => q.heroIdx)).size]; return { owner: 0, heroIdx: 2, slotIdx: 1 }; }, { kind: 'zonePick' });
    await g.play(0, 'Memory Blast', { hero: 0 }); return [z, g.sup(0)];
  },
  // Petrifier und Petrifying Potion wirken auch auf schon Stunned Ziele: 3 Züge Stunned ohne Schaden; löst die Potion sich, gilt der alte Stun mit seiner Restdauer weiter
  versteinern: async () => {
    const r = [], stun = (d) => ({ stunned: { appliedTurn: 5, appliedBy: 0, duration: d } });
    for (const karte of ['Petrifier', 'Petrifying Potion']) { const g = await game({ hand: [karte], potions: [], heroes: [{ abil: [DE] }] }, { heroes: [{ st: stun(1) }] }, { phase: karte === 'Petrifier' ? 3 : 2 }); g.on(/Stun/, 'hero-1-0', { kind: 'target' }); await g.play(0, karte, { hero: 0 }); const z = [];
      for (let i = 0; i < 6; i++) { const h = g.ps[1].heroes[0], v = h.hp; await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, h, 10, 'destruction_spell')); z.push([!!h.statuses.stunned, v - h.hp]); await g.end(); } r.push(z); }
    const g = await game({ hand: ['Petrifying Potion'] }, { heroes: [{ st: stun(2) }] }, { phase: 2 }); g.on(/Stun/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Petrifying Potion'); await g.end(); await g.end(); const h = g.ps[1].heroes[0];
    await g.run(require('../cards/effects/petrifying-potion.js').onStatusClickOption(g.e, 0, 1, 0)); r.push([h.statuses.stunned?.duration, !!h.statuses.stunned?._petrified]); await g.end(); await g.end(); r.push(!!h.statuses.stunned);
    return r;
  },
  // Calm Diatribe ist auch in Main Phase 2 spielbar: die zweite Action gibt es im nächsten Zug
  calmMain2: async () => {
    const g = await game({ hand: ['Calm Diatribe', 'Phoenix Tackle', 'Phoenix Tackle'], heroes: [{ abil: [MA] }, { abil: [DM] }] }, {}, { phase: 4 }); const a = leuchtet(g, 'Calm Diatribe'); g.on(/except the user/, 'hero-0-1', { kind: 'target' });
    const b = await g.play(0, 'Calm Diatribe', { hero: 0 }); await g.end(); await g.end(); await g.phase(3); g.on(/Tackle/, 'hero-1-0', { kind: 'target', always: true }); await g.play(0, 'Phoenix Tackle', { hero: 1 });
    return [a, b, g.gs.currentPhase, await g.play(0, 'Phoenix Tackle', { hero: 1 })];
  },
  // Rain of Death und Divine Gift of Forgetting: Starting Abilities sind die des ursprünglichen Heroes, auch unter True Form und als Gestalt von ???, the Shapeshifter
  startAbilities: async () => {
    const r = [], H = 'Hulijing, the Foxdemon', Q = '???, the Shapeshifter', E = 'Elana, the Rocky Rebel', S = (n) => [[DB[n].startingAbility1], [DB[n].startingAbility2]].filter(z => z[0]);
    const s = (n) => S(n).length === 2 && S(n)[0][0] === S(n)[1][0] ? [[S(n)[0][0], S(n)[0][0]]] : S(n);
    for (const [name, karte] of [[H, 'Rain of Death'], [H, 'Divine Gift of Forgetting'], [Q, 'Rain of Death']]) { const g = await game({ hand: ['True Form', E], heroes: [{ name, abil: [...s(name), ['Fighting']] }, {}, {}] }, { hand: [karte], heroes: [{ abil: [DM, DE] }] }, { phase: 2 });
      if (name === H) await g.play(0, 'True Form', { hero: 0 }); else await g.heroFx(0, 0); const form = g.ps[0].heroes[0].name; await g.end(); await g.phase(3); await g.play(1, karte, { hero: 0 }); r.push([name, form, karte, g.ps[0].abilityZones[0].flat().sort()]); }
    return r;
  },
  // Refreshing Night, Meteor Crash und Cottage at the Forest's Edge lassen sich in der Zielwahl abbrechen; der Abbruch verbraucht nichts
  abbrechbar: async () => {
    const r = [], C = "Cottage at the Forest's Edge", ja = (g, re) => g.on(re, (pt) => { r.push(pt.config.cancellable); return null; }, { kind: 'target' });
    const a = await game({ hand: ['Refreshing Night'], heroes: [{ abil: [SU], hp: 200, maxHp: 400 }] }, {}, { phase: 2 }); ja(a, /Refreshing/); await a.play(0, 'Refreshing Night', { hero: 0 }); r.push(a.ps[0].hand.includes('Refreshing Night'), await a.play(0, 'Refreshing Night', { hero: 0 }));
    const b = await game({ hand: ['Meteor Crash'], heroes: [{ abil: [DM] }] }, {}, { phase: 3 }); ja(b, /Meteor/); await b.play(0, 'Meteor Crash', { hero: 0 });
    const c = await game({ area: C, heroes: [{}, { name: 'Dajan, Conqueror of the Treasure Cave', hp: 0, maxHp: 400 }] }, {}, { phase: 2 }); ja(c, /Cottage/); await c.area(0, 0, C); r.push(c.ps[0].heroes[1].hp); await c.area(0, 0, C); r.push(c.ps[0].heroes[1].hp);
    return r;
  },
  // Trial of Coolness: ist der Nutzer selbst das einzige eigene Ziel, ist die Karte grau
  trialNutzer: async () => {
    const r = [], tot = { hp: 0, maxHp: 400 };
    for (const sup of [[], [BIRD]]) { const g = await game({ hand: ['Trial of Coolness'], heroes: [{ abil: [SM], sup }, tot, tot] }, {}, { phase: 3 }); r.push([leuchtet(g, 'Trial of Coolness'), await g.play(0, 'Trial of Coolness', { hero: 0 })]); }
    return r;
  },
  // Ein Hero unter Metamorphosis of Serket kann nicht zurück: für Divine Gift of Equality, Divine Gift of Death und Resuscitation Potion ist er kein Ziel
  serketGesperrt: async () => {
    const r = [];
    for (const karte of ['Divine Gift of Equality', 'Divine Gift of Death', 'Resuscitation Potion']) { const g = await game({ hand: [karte], heroes: [{ hp: 0, maxHp: 400, sup: [BIRD] }, { abil: [['Magic Arts'], SU, MA] }] }, {}, { phase: karte === 'Resuscitation Potion' ? 2 : 3 }); const frei = karte === 'Resuscitation Potion' || leuchtet(g, karte, 1);
      g.inst(0, 0, 0).counters._serketSperre = { side: 0, heroIdx: 0 }; await g.settle(); r.push([karte, frei, karte === 'Resuscitation Potion' ? '-' : leuchtet(g, karte, 1), await g.play(0, karte, { hero: 1 }), g.hp(1, 0)]); }
    return r;
  },
  // Memory Wipe: ein Hero ohne Abilities ist kein wählbares Ziel
  wipeZiele: async () => {
    const g = await game({ hand: ['Memory Wipe'], heroes: [{ abil: [DE] }] }, { heroes: [{ abil: [['Toughness']] }, {}, {}] }, { phase: 3 }); let z; g.on(/Memory Wipe/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return 'hero-1-0'; }, { kind: 'target' });
    await g.play(0, 'Memory Wipe', { hero: 0 }); return [z, g.ps[1].abilityZones[0].flat()];
  },
  // Boris verbietet nur das Nehmen: Thieving Strike und I Found You! bleiben spielbar (Schaden, Abwurf; das Artifact bleibt in der Ablage), Liberation holt weiter eigene Creatures, Very Special Prisoner ist nicht gesperrt
  borisTeil: async () => {
    const r = [], B = 'Boris, the Guardian of Blackport';
    for (const [karte, hand] of [['Thieving Strike', [BIRD, BIRD]], ['I Found You!', ['Quick Attack']], ['I Found You!', ['Vampiric Sword']]]) { const g = await game({ hand: [karte], heroes: [{ atk: 60, abil: [KF] }] }, { hand, heroes: [{ name: B }] }, { phase: 3 }); g.on(/Boris/, 'no', { always: true, p: 1 }); g.on(/damage/, 'hero-1-1', { kind: 'target' });
      r.push([karte, await g.play(0, karte, { hero: 0 }), 400 - g.hp(1, 1), g.ps[0].hand, g.ps[1].hand.length, g.ps[1].discardPile]); }
    const g = await game({ hand: ['Liberation', 'Very Special Prisoner'], discard: [BIRD], heroes: [{ abil: [SU, SM, MA] }] }, { heroes: [{ name: B }] }, { phase: 3 }); r.push(g.state[0].borisBlocked.cards); g.on(/Creature/, BIRD, { kind: 'cardGallery' }); await g.play(0, 'Liberation', { hero: 0 }); r.push(g.ps[0].hand);
    return r;
  },
  // Blinded Creature bzw. Hero: aktive Effekte, die nur beim Gegner ein Ziel hätten, sind nicht aktivierbar
  blindEffekte: async () => {
    const r = [], an = (l, n) => (l || []).some(x => (x.cardName === n || x.heroName === n) && x.canActivate !== false);
    for (const n of ['Glasowt', 'Hammer Skeleton', 'Mischief Militia - Bear Rider', 'Mischief Militia - Thaw Blader', 'The Weather Orchestra', 'Heragas, the Monster Slayer', 'Bad Birthday Girl Cecilia', 'Zwei, the Lucky Thief']) { const held = DB[n].cardType === 'Hero', zeile = [n];
      for (const st of [BLIND(), {}]) { const g = await game({ gold: 20, heroes: [{ ...(held ? { name: n } : { sup: [n] }), abil: [['Fighting']], st }] }, { gold: 20, heroes: [{ sup: [BIRD, 'Vampiric Sword', 'Curse'], abil: [['Toughness']], st: { ...FROST(), ...BURN(0) } }] }, { phase: 2 }); zeile.push(held ? an(g.state[0].activeHeroEffects, n) : an(g.state[0].activatableCreatures, n)); }
      r.push(zeile); }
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
