'use strict';
// Hilfsprozess zu `abschluss-n06.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // White Dragoneer: zieht nur, wenn er für die Beschwörung einer „Drago" Creature geopfert wird (Blue-Ice Dragon, Black-Thorn Dragon), nicht für den Schaden von Green Dragoneer
  whiteOpfer: async () => {
    const r = [];
    for (const k of ['Green Dragoneer', 'Blue-Ice Dragon', 'Black-Thorn Dragon']) {
      const green = k === 'Green Dragoneer', g = await game({ hand: green ? [] : [k], heroes: [{ abil: [DM, SM], sup: [green ? k : BIRD, 'White Dragoneer', ''] }, {}, {}] }, {}, { phase: green ? 2 : 3 });
      g.on(/Green/, ['hero-1-0'], { kind: 'target' }); g.on(/Dragoneer|Drag/, green || k === 'Black-Thorn Dragon' ? ['equip-0-0-1'] : ['equip-0-0-0', 'equip-0-0-1'], { kind: 'target' });
      const n = g.ps[0].hand.length; if (green) await g.creature(0, 0, 0); else await g.play(0, k, { hero: 0, slot: 2 });
      r.push([g.hp(1, 0), g.ps[0].hand.length - n, g.ps[0].discardPile.includes('White Dragoneer')]);
    }
    return r;
  },
  // Priest of Luna, Priest of Tempeste: auch Artifact Creatures und Surprise-Creatures in der Ablage zahlen das Zurückmischen
  priesterPreis: async () => {
    const r = [];
    for (const k of ['Priest of Luna', 'Priest of Tempeste']) { const g = await game({ hand: [k], discard: [BIRD, 'Cute Bird', 'Dragolfin', 'Robird', 'Water Golem'], heroes: [{ abil: [SM] }] }, {}, { phase: 2 });
      r.push([await g.play(0, k, { hero: 0 }), g.ps[0].discardPile.length, g.gs.currentPhase]); }
    return r;
  },
  // Ambush the Scout negiert das Verschenken (Chatty Town Guard, Crystal Well), den Letter of Misinformations bzw. Marys Zwangsabwurf: „once per turn" ist trotzdem verbraucht
  ambushVerbraucht: async () => {
    const AS = 'Ambush the Scout', LM = 'Letter of Misinformations', CTG = 'Chatty Town Guard', ab = [{ abil: [SM, DE] }], r = [];
    let g = await game({ hand: [BIRD, BIRD, BIRD, BIRD], heroes: [{ sup: [CTG] }], area: 'Crystal Well' }, { hand: [AS], heroes: ab }, { phase: 2 });
    await g.creature(0, 0, 0); r.push([zahl(g, /Ambush/), g.ps[1].hand.length, g.state[0].activatableCreatures[0].canActivate, await g.creature(0, 0, 0)]);
    g = await game({ hand: [BIRD, BIRD, BIRD, BIRD], area: 'Crystal Well' }, { hand: [AS], heroes: ab }, { phase: 2 });
    await g.area(0, 0, 'Crystal Well'); r.push([g.ps[1].hand.length, g.state[0].activatableAreas[0].canActivate]);
    g = await game({ hand: [LM, LM, BIRD, BIRD], heroes: [{ sup: [CTG, CTG] }] }, { hand: [AS, 'Heal'], heroes: ab }, { phase: 2 });
    let n = 0; g.on(/Chatty/, LM, { always: true, kind: 'pickHandCard' }); g.on(/Ambush/, () => (n++ ? 'yes' : 'no'), { always: true }); g.on(/Forced Discard/, BIRD, { always: true });
    await g.creature(0, 0, 0); await g.creature(0, 0, 1); r.push([n, zahl(g, /Letter of/), g.ps[1].hand.filter(c => c === LM).length]);
    g = await game({ heroes: [{ name: 'Mary Crestmas' }] }, { hand: [AS, BIRD, BIRD, 'Quick Attack'], heroes: [{ abil: [KF, DE] }, { abil: [KF, DE] }] }, { phase: 3, active: 1 });
    for (const i of [1, 2]) g.e._setHandSlotOrigin(1, BIRD, 0, i);
    for (let k = 0; k < 2; k++) { await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 1, heroIdx: 0 }, g.ps[0].heroes[0], 50, 'destruction_spell')); await g.settle(); }
    r.push([zahl(g, /would take 50/), g.hp(0, 0)]);
    return r;
  },
  // Smug Mastermind Antonia, Chaorc Rider Warg, Life-Searcher from the Cosmic Depths: die gerade auflösende Karte ist keine Handkarte und bezahlt keinen Abwurf
  aufloesendeZahltNicht: async () => {
    const r = [], leer = (g, k) => { const ps = g.ps[0]; while (ps.hand.length) ps.hand.pop(); g.e.cardInstances = g.e.cardInstances.filter(c => !(c.zone === 'hand' && c.owner === 0)); if (k) { ps.hand.push(k); g.e._trackCard(k, 0, 'hand'); } return g.settle(); };
    for (const k of [0, 1]) {
      let g = await game({ deck: ['Cool Rescuer Monia'], heroes: [{ abil: [DM], sup: ['Smug Mastermind Antonia', BIRD] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 2 });
      await g.creature(0, 0, 0); await g.phase(3); if (!k) await leer(g, 'Icebolt'); else { g.ps[0].hand.unshift('Icebolt'); g.e._trackCard('Icebolt', 0, 'hand'); await g.settle(); }
      g.on(/Icebolt/, ['equip-0-0-1'], { kind: 'target' }); await g.play(0, 'Icebolt'); r.push([zahl(g, /Antonia \| Discard/), g.sup(1)[0][0]]);
    }
    let g = await game({ heroes: [{ abil: [DM], sup: ['Chaorc Rider Warg'] }] }, {}, { phase: 3 }); await leer(g, 'Icebolt'); g.on(/Icebolt/, ['equip-0-0-0'], { kind: 'target' }); await g.play(0, 'Icebolt'); r.push(zahl(g, /Rider Warg \|/));
    g = await game({ deck: ['Gatherer from the Cosmic Depths', 'Life-Searcher from the Cosmic Depths', 'Analyzer from the Cosmic Depths'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); await leer(g, 'Arrival from the Cosmic Depths');
    g.on(/Arrival/, 'Gatherer from the Cosmic Depths', { kind: 'cardGallery' }); await g.play(0, 'Arrival from the Cosmic Depths'); r.push([g.sup(0)[0][0], zahl(g, /Life-Searcher.*Discard a card/), g.ps[0].hand.length]);
    return r;
  },
  // Big Gwen Guard: mit der Landung ist Weakening Crystal sofort außer Kraft, der Hero-Effekt ist gleich benutzbar
  gwenSofort: async () => {
    const g = await game({ hand: ['Big Gwen Guard', 'Distracting Crystal', 'Weakening Crystal'], heroes: [{ name: 'Broghan, the Frozen Guardian of the North', abil: [SM] }, {}, {}] }, {}, { phase: 2 });
    const vor = g.state[0].activeHeroEffects.length; await g.play(0, 'Big Gwen Guard', { hero: 0 });
    return [vor, g.state[0].activeHeroEffects.length, g.state[0].players[0].heroes.map(h => !!h.statuses.negated)];
  },
  // Big Gwen Guard: mit einem übernommenen Hero beschworen, zählt dieser für die Wahl Action oder Abwurf, nicht der eigene Hero am selben Platz
  gwenFremd: async () => {
    const g = await game({ hand: ['Big Gwen Guard', 'Distracting Crystal'], heroes: [{ hp: 0, maxHp: 400 }, {}, {}] }, { heroes: [{ abil: [SM] }] }, { phase: 2 }); await klau(g, 0, 1, 0); await g.phase(3);
    g.on(/Choose how to summon/, 'no'); await g.play(0, 'Big Gwen Guard', { ...fremd(1), slot: 0 });
    return [zahl(g, /Choose how to summon/), g.sup(1)[0][0], g.ps[0].hand.includes('Distracting Crystal'), g.gs.currentPhase];
  },
  // Wolflesia: übernommen (Treacherous Crystal) wirkt sie für ihren Kontrolleur; die Hauptaktion bleibt, einmal je Zug, zurückgegeben wirkt sie wieder für den Besitzer
  wolflesiaFremd: async () => {
    const W = 'Wolflesia, the Canine Flower', r = [];
    {
      const g = await game({ hand: ['Heal', 'Heal', BIRD], heroes: [{ hp: 100, maxHp: 400 }, { abil: [SM] }, {}] }, { deck: ['Rafflesia, the Poison Princess'], hand: ['Heal'], heroes: [{ sup: [BIRD, W] }, {}, {}] }, { phase: 2, active: 1 });
      await g.creature(1, 0, 1); await g.end(); const w = g.inst(1, 0, 1);
      await g.run(g.e.actionStealCreature(0, w, { sourceName: 'Treacherous Crystal' })); await g.settle();
      await g.phase(3); g.on(/Heal/, ['hero-0-0'], { kind: 'target' }); const an = g.state[0].creatureSpellCasters.map(c => c.eligibleHandCards);
      const a = await g.play(0, 'Heal', { hero: 0, viaCreatureInstId: w.id }), b = await g.play(0, 'Heal', { hero: 0, viaCreatureInstId: w.id });
      r.push([an, a, b, g.hp(0, 0), g.gs.currentPhase, await g.play(0, BIRD, { hero: 1, slot: 0 })]);
      await g.end(); r.push(g.state[1].creatureSpellCasters.map(c => c.eligibleHandCards));
    }
    return r;
  },
  // Wolflesia: angeboten wird nur, was der Server annimmt — keine Reactions; auch unter einem besiegten Hero (Entscheidung 153)
  wolflesiaAngebot: async () => {
    const r = [];
    for (const hp of [400, 0]) { const g = await game({ hand: ['Ambush the Scout', 'Looting', 'Heal', 'Energy Drain'], deck: ['Rafflesia, the Poison Princess'], heroes: [{ sup: ['Wolflesia, the Canine Flower'] }, { abil: [SM] }, {}] }, {}, { phase: 2 });
      await g.creature(0, 0, 0); g.ps[0].heroes[0].hp = hp; g.inst(0, 0, 0).counters.currentHp = 10; await g.settle(); r.push([g.state[0].creatureSpellCasters.map(c => c.eligibleHandCards), await g.play(0, 'Heal', { hero: 0, viaCreatureInstId: g.inst(0, 0, 0).id })]); }
    return r;
  },
  // Kitsune Transformation: „[B]" und „[W]" sind derselbe Name — je Name nur eine Fassung, und keine Fassung einer zurückgemischten Karte
  kitsuneNamen: async () => {
    const KK = 'Rebelliokai Kind Kitsune', g = await game({ hand: ['Kitsune Transformation', BIRD, BIRD], discard: [KK, 'Rook of Kings [B]', 'Rook of Kings [W]'], deck: ['Rook of Kings [W]', 'Bishop of Kings [B]', 'Bishop of Kings [W]', 'Cute Bird'], heroes: [{ abil: [MA] }] }, {}, { phase: 2 });
    const r = []; g.on(/Kitsune/, (ep) => { r.push([ep.cards.map(c => c.name), ep.selectCount, !!ep.distinctNames]); return { selectedCards: r.length === 1 ? [KK, 'Rook of Kings [B]'] : ['Bishop of Kings [B]', 'Cute Bird'] }; }, { kind: 'cardGalleryMulti', always: true });
    await g.play(0, 'Kitsune Transformation'); return r;
  },
  // Kirin Firebreath: bliebe nach dem Preis keine „Rebelliokai" Creature in der Ablage, ist die Karte nicht spielbar
  kirinOhneSchlag: async () => {
    const KI = 'Rebelliokai Courtly Kirin', r = [];
    for (const d of [[KI], [KI, KI], [KI, 'Rebelliokai Timid Tanuki']]) { const g = await game({ hand: ['Kirin Firebreath'], discard: d, heroes: [{ abil: [DM] }] }, {}, { phase: 3 }); g.on(/Kirin/, ['hero-1-0'], { kind: 'target', always: true });
      const zu = g.state[0].blockedSpells.includes('Kirin Firebreath'); r.push([zu, await g.play(0, 'Kirin Firebreath'), g.hp(1, 0), g.ps[0].deletedPile.length]); }
    return r;
  },
  // Crystal Well: nach dem Umsortieren der Hand entscheidet weiter die Herkunft der einzelnen Kopie
  wellHerkunft: async () => {
    const g = await game({ hand: [BIRD, BIRD], area: 'Crystal Well' }, {}, { phase: 2 }), ps = g.ps[0];
    g.e._setHandSlotOrigin(0, BIRD, 1, 1); g.e.cardInstances.filter(c => c.zone === 'hand' && c.owner === 0 && c.name === BIRD)[1].originalOwner = 1;
    const m = ps._handOriginals; ps._handOriginals = { 0: m[1] };   // wie `reorder_hand`: die beiden Kopien tauschen die Plätze
    let el; g.on(/Well/, (ep) => { el = ep.eligibleIndices; return { handIndex: 1, cardName: BIRD }; }, { kind: 'pickHandCard' }); await g.area(0, 0, 'Crystal Well'); return [el, g.ps[1].hand, g.e._handOriginAt(ps, 0)];
  },
  // Stellin: „once per turn" gilt je Zug, auch wenn sie eingefroren in den Zug gestartet ist und mitten im Zug auftaut
  stellinTaut: async () => {
    const g = await game({ hand: [BIRD, BIRD, BIRD], deck: [BIRD, BIRD, BIRD], heroes: [{ sup: ['Stellin, the Calm Dictator', 'Dragolfin'] }, {}, {}] }, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { phase: 2, active: 1 }), i = g.inst(0, 0, 0);
    i.counters.attachedHero = 'Stellan, the Calm Cat'; g.e.increaseMaxHp(i, 800); await g.phase(3); g.on(/Stellin/, (ep) => ({ selectedCards: [BIRD], cards: [{ name: BIRD, source: 'hand' }] }), { kind: 'cardGalleryMulti', always: true });
    g.on(/Quick Attack/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Quick Attack'); const a = zahl(g, /Stellin.*Choose up/); await g.run(g.e.applyCreatureStatus(i, 'frozen', { sourceOwner: 1, source: 'Icebolt' })); await g.end();
    const b = !!i.counters.frozen; delete i.counters.frozen; delete i.counters.frozenDuration; g.on(/Dragolfin/, ['equip-0-0-0'], { kind: 'target' }); await g.creature(0, 0, 1); return [a, b, zahl(g, /Stellin.*Choose up/)];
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
