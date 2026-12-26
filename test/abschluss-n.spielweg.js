'use strict';
// Hilfsprozess zu `abschluss-n.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Treacherous Crystal: ein wirksamer Boris des Halters sperrt den Klick des Gegners; den eigenen Kristall darf der Halter trotz gegnerischem Boris für 15 Gold ablegen
  kristallBoris: async () => {
    const r = [], K = 'Treacherous Crystal', { H } = require('./partie.spielweg.js');
    for (const name of ['Boris, the Guardian of Blackport', undefined]) { const g = await game({}, { hand: [K], heroes: [{ name, sup: ['Elven Archer', BIRD] }] }, { phase: 2 }), v = H.doTriggerTreacherousCrystal ? await g.run(H.doTriggerTreacherousCrystal(g.room, 0)) : 'fehlt'; r.push([v, g.inst(1, 0, 0).controller, g.state[0].borisBlocked.active, g.e.isTreacherousLent(0, 1)]); }
    const g = await game({ hand: [K] }, { heroes: [{ name: 'Boris, the Guardian of Blackport' }] }, { phase: 2 }); r.push([g.state[0].borisBlocked.cards, await g.play(0, K), g.ps[0].discardPile, g.ps[0].gold]);
    return r;
  },
  // Enemy of my Enemy: auch freie Zonen besiegter eigener Heroes und (Alice) die Zone einer gleichnamigen Creature zählen; gegen Spells immune oder durch Thicket gesperrte Creatures sind keine Ziele — bleibt nur eines, ist die Karte grau
  feindMeinesFeindes: async () => {
    const r = [], E = 'Enemy of my Enemy', V = { sup: x3(BIRD) }, P1 = { heroes: [{ sup: [BIRD, 'Elven Archer'] }] };
    for (const [a, b, mut] of [[[{ hp: 0 }, V, V], P1], [[{ hp: 0 }, {}, V], P1], [[{ name: 'Alice, the Transfer Student', sup: ['Elven Archer', BIRD, BIRD] }, V, V], P1], [[{}], { heroes: [{ sup: ['Black-Thorn Dragon', 'Elven Archer'] }] }], [[{}], P1, (g) => { g.e.kreaturAnBrett(1, 0, 0).counters.untargetable_all = 1; }]]) {
      const g = await game({ hand: [E], heroes: a }, b, { phase: 3, mut }), grau = g.state[0].blockedSpells.includes(E); let zonen; g.on(/Enemy/, (ep) => { zonen = ep.zones.map(z => `${z.heroIdx}/${z.slotIdx}`); return { ...ep.zones[0] }; }, { kind: 'zonePick' });
      r.push([grau, await g.play(0, E, { hero: 1 }), zonen, g.sup(0).map(h => h.join('|')), g.sup(1)[0].join('|')]); }
    return r;
  },
  // Andere dauerhafte Übernahmen: Memory Blast legt auch an einen besiegten Hero, Marianne nutzt geteilte Zonen (Alice), Capture lässt einen zweiten Gigantisaur am selben Hero nicht zu
  uebernahmeZonen: async () => {
    const r = [], V = { sup: x3('Pocket Catapult') };
    { const g = await game({ hand: ['Memory Blast'], heroes: [{ abil: [DM], ...V }, { hp: 0 }, V] }, { heroes: [{ sup: ['Elven Archer'] }] }, { phase: 3, mut: (g) => { g.e.kreaturAnBrett(1, 0, 0).originalOwner = 0; } }); g.on(/Memory Blast/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Memory Blast', { hero: 0 }); r.push(g.sup(0).map(h => h.join('|'))); }
    { const g = await game({ heroes: [{ name: 'Marianne, the Cocky Caretaker', sup: [BIRD, 'Archer', 'Archer'] }, { name: 'Alice, the Transfer Student' }] }, { heroes: [{ sup: [BIRD, BIRD, 'Elven Archer'] }] }, { phase: 2, mut: (g) => { for (const s of [0, 1, 2]) g.e.kreaturAnBrett(1, 0, s).counters.poisoned = 1; } }); g.on(/Marianne/, (pt) => pt.validTargets.map(t => t.id), { kind: 'target' }); r.push([(g.state[0].activeHeroEffects || []).length, await g.heroFx(0, 0), g.sup(0)[0], g.sup(1)[0]]); }
    { const G = 'Gigantisaur Spinor', g = await game({ hand: ['Capture'], heroes: [{ abil: [KF], sup: [G] }] }, { heroes: [{ sup: [G] }] }, { phase: 3 }); r.push([g.state[0].blockedSpells.includes('Capture'), g.state[0].heroPlayableCards.own[0].includes('Capture')]); }
    return r;
  },
  // Mary Crestmas: bei 0 Schaden keine Frage, bei echtem Schaden schon; unnegierbarer Schaden trägt den Hinweis
  maryNull: async () => {
    const r = [];
    for (const [heroes, atk] of [[[{ name: 'Tempeste, the Weather Fairy' }, { name: 'Mary Crestmas' }], 40], [[{}, { name: 'Mary Crestmas' }], 0], [[{}, { name: 'Mary Crestmas' }], 40]]) { const g = await game({ hand: ['Quick Attack'], heroes: [{ atk, abil: [KF] }] }, { heroes }, { phase: 3 }), i = g.give(0, 'Heal'); i.originalOwner = 1; g.on(/Quick Attack \|/, ['hero-1-1'], { kind: 'target' });
      await g.play(0, 'Quick Attack', { hero: 0 }); r.push([zahl(g, /Mary/), g.ps[0].hand.includes('Heal'), g.hp(1, 1) - g.ps[1].heroes[1].maxHp]); }
    return r;
  },
  // Mary Crestmas: mehrere auf einmal gegebene Karten (Cool Presents, The Root of all Presents, Santa Klaus) sind EIN Vorgang — eine Frage, ein Ziehen derselben Zahl; Intrude trifft das ganze Ziehen, unter Tuscan Artist (Ziehen negiert) kommt keine nutzlose Frage
  maryGaben: async () => {
    const r = [];
    for (const sup of [['Tuscan Artist'], ['Intrude'], []]) { const g = await game({ hand: ['Cool Presents', BIRD, 'Heal', 'Fireball'], gold: 60, heroes: [{ name: 'Mary Crestmas' }] }, { heroes: [{ sup }] }, { phase: 2 }); g.on(/Cool Presents/, [BIRD, 'Heal', 'Fireball'].map((_, i) => `hand-0-${i + 1}`)); g.on(/Cool Presents/, [BIRD, 'Heal', 'Fireball']);
      await g.play(0, 'Cool Presents'); r.push([zahl(g, /Mary/), g.find(/Mary/).map(p => p.msg.match(/Draw \d+/)?.[0]), g.ps[0].hand.length, g.ps[1].hand.length]); }
    { const g = await game({ hand: ['Quick Attack', BIRD, 'Heal', 'Fireball'], heroes: [{ name: 'Santa Klaus', abil: [KF] }, { name: 'Mary Crestmas' }] }, {}, { phase: 3 }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([zahl(g, /Mary/), g.ps[0].hand.length, g.ps[1].hand.length]); }
    return r;
  },
  // Chilly Wizard und Stowaway: der Hero der Zielzone ist nur eine Adresse, beschwören muss aber ein handlungsfähiger eigener Hero mit der Stufe; ist der einzige gefroren, betäubt oder gebunden, sind sie nicht spielbar. Opfer-Beschwörungen (Blue-Ice Dragon) verlangen ebenso einen handlungsfähigen Hero
  adresseHeld: async () => {
    const r = [], AB = [['Decay Magic'], ['Summoning Magic']], st = (s) => ({ [s]: { appliedTurn: 4, appliedBy: 1, duration: 3 } });
    for (const K of ['Mischief Militia - Chilly Wizard', 'Stowaway']) for (const s of ['frozen', 'stunned', 'bound', 'webbed']) { const g = await game({ hand: [K], heroes: [{}, { abil: AB, st: st(s) }] }, {}, { phase: 3 }); r.push([Object.values(g.state[0].heroPlayableCards.own).flat().length, await g.play(0, K, { hero: 1, slot: 0 })]); }
    for (const K of ['Mischief Militia - Chilly Wizard', 'Stowaway']) { const g = await game({ hand: [K], heroes: [{ st: st('frozen') }, { abil: AB }, { hp: 0 }] }, {}, { phase: 3 }); r.push([Object.values(g.state[0].heroPlayableCards.own).map(l => l.filter(n => n === K).length), await g.play(0, K, { hero: 0, slot: 0 }), g.sup(0)[0][0]]); }
    for (const s of ['frozen', null]) { const g = await game({ hand: ['Blue-Ice Dragon'], heroes: [{ abil: [DM, SM], sup: x3(BIRD), st: s ? st(s) : undefined }] }, {}, { phase: 3 }); r.push([g.state[0].heroPlayableCards.own[0].includes('Blue-Ice Dragon'), await g.play(0, 'Blue-Ice Dragon', { hero: 0, slot: 0 })]); }
    return r;
  },
  // Cybug SCARAB & Co. unter dem gegnerischen Knight of Kings [B]: eine Karte im Deck bezahlt nichts — keine Frage, die Surprise bleibt verdeckt liegen; von der Hand geht es. Cool Birthday Girl Monia bietet ihren Schutz dann ebenfalls nicht an
  cybugDeck: async () => {
    const r = [], P1 = { area: 'Board of Kings', hand: ['Fireball'], heroes: [{ abil: [DM], sup: ['Knight of Kings [B]', 'Rook of Kings [W]'] }] };
    for (const hand of [[], ['Golden Ankh']]) { const g = await game({ hand, deck: ['Golden Ankh'], heroes: [{ sur: 'Cybug SCARAB', abil: [SM] }, { hp: 20 }] }, P1, { phase: 3, active: 1 }); g.on(/Fireball \|/, ['hero-0-1'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 });
      r.push([zahl(g, /SCARAB/), g.hp(0, 1), g.ps[0].surpriseZones[0], g.ps[0].mainDeck.includes('Golden Ankh'), g.ps[0].deletedPile]); }
    { const g = await game({ deck: [BIRD], heroes: [{ name: 'Cool Birthday Girl Monia', sup: [BIRD] }] }, P1, { phase: 3, active: 1 }); g.on(/Fireball \|/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([zahl(g, /Monia/), g.sup(0)[0][0], g.ps[0].mainDeck.includes(BIRD)]); }
    return r;
  },
  // Eigene und gestohlene Kopie derselben Karte auf der Hand: jede bleibt Karte ihres Besitzers — die gespielte kommt in seine Ablage bzw. liegt als seine auf dem Brett, die übrige behält ihre Herkunft
  zweiKopien: async () => {
    const r = [], A = [KF, DE, SM], B = [MA, SU, SM];
    for (const [K, hero, phase] of [['Future Tech Prototypes', 0, 2], ['Future Tech Copy Device', 0, 2], ['Intrude', 0, 3], ['Castling', 1, 3], ['Meditation', 1, 3], ['Finders Keepers', 1, 3], ['Divine Gift of Nature', 1, 3], ["Smuggler's Pier", 0, 2], ['Boulder in a Bottle', 0, 2]]) for (const welche of ['eigen', 'fremd']) {
      const g = await game({ hand: [K, 'Heal'], gold: 60, discard: [BIRD, ...(K === 'Future Tech Copy Device' ? ['Future Tech Prototypes'] : [])], heroes: [{ abil: A }, { abil: B }] }, { heroes: [{ sup: ['Archer'] }] }, { phase }), i = g.give(0, K); i.originalOwner = 1;
      const ja = await g.play(0, K, { hero, slot: 1, handIndex: welche === 'eigen' ? 0 : g.ps[0].hand.length - 1 }), rest = g.ps[0].hand.indexOf(K), brett = g.e.cardInstances.filter(c => c.name === K && !['hand', 'discard', 'deleted'].includes(c.zone)).map(c => c.zone + c.originalOwner);
      r.push([K, welche, ja, 'Rest ' + (g.e._handOriginAt(g.ps[0], rest) ?? 0), ...brett, ...g.ps.map((p, x) => p.discardPile.includes(K) || p.deletedPile.includes(K) ? 'Stapel ' + x : null).filter(Boolean)]); }
    return r;
  },
  // Future Tech Prototypes: die eigene Kopie liegt nach dem Ausspielen in der eigenen Ablage und ist dort umbenennbar, auch neben einer gestohlenen auf der Hand
  prototypen: async () => {
    const N = 'Future Tech Prototypes', g = await game({ hand: [N] }, {}, { phase: 2 }), i = g.give(0, N); i.originalOwner = 1; await g.play(0, N, { handIndex: 0 });
    return [g.ps.map(p => p.discardPile), g.e.cardInstances.filter(c => c.name === N).map(c => `${c.zone} ${c.owner} von ${c.originalOwner}`).sort(), [0, 1].map(p => g.e.getActivatableDiscardCards(p).length)];
  },
  // Bishop of Kings [B]: ein übernommener gegnerischer Hero ist sofort nicht mehr negiert und nutzbar, nach der Rückgabe sofort wieder negiert; Censpartan War Counselor schirmt eine vom Gegner übernommene Creature nicht weiter ab
  bishopUebernahme: async () => {
    const r = [], g = await game({ hand: ['Golden Apple'], area: 'Board of Kings', heroes: [{ sup: ['Bishop of Kings [B]', 'Knight of Kings [W]'] }] }, { heroes: [{ name: 'Wall Breaker General Ralzish', sup: [BIRD, BIRD] }] }, { phase: 2 }), neg = () => g.ps[1].heroes.map(h => +!!h.statuses?.negated).join('');
    r.push(neg()); g.on(/Golden Apple/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Golden Apple'); r.push(neg(), g.state[0].activeHeroEffects.map(h => h.heroName)); await g.run(g.e.actionReturnHeroControl(1, 0, { sourceName: 'x' })); await g.settle(); r.push(neg());
    const c = await game({}, { heroes: [{ sup: ['Censpartan War Counselor', 'Gorinthian War Counselor'] }] }, { phase: 2 }), i = c.inst(1, 0, 1), schirm = () => i.counters.untargetable_by_opponent_pi ?? null; await c.run(c.e.runHooks('onPhaseStart', {})); r.push(schirm()); await c.run(c.e.actionStealCreatureGefragt(0, i, { sourceName: 'x' })); await c.settle(); r.push(i.controller, schirm());
    return r;
  },
  // Invisibility Cloak, Golden Wings: eine Creature zählt für den, der sie kontrolliert — wählt der Gegner seine EIGENE unter einem Hero auf meiner Brettseite, gibt es kein Angebot, für meine schon
  mantelKontrolle: async () => {
    const r = [];
    for (const K of ['Invisibility Cloak', 'Golden Wings']) for (const sein of [true, false]) { const g = await game({ hand: [K], gold: 20, heroes: [{ sup: [BIRD] }, { abil: [SU, DE, MA] }] }, { hand: ['Heal'], heroes: [{ abil: [SU] }] }, { phase: 3, active: 1, mut: (g) => { if (sein) { const i = g.e.kreaturAnBrett(0, 0, 0); i.controller = 1; i.counters.crossSideControlled = 1; } g.e.kreaturAnBrett(0, 0, 0).counters.currentHp = 20; } });
      g.on(/Heal \|/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Heal', { hero: 0 }); r.push([K, sein, zahl(g, new RegExp(K)), g.hp(0, 0, 0)]); }
    return r;
  },
  // Zombified Assault: die wiederbelebte Creature gilt nicht als neu beschworen — Wall Breaker General Ralzish darf sie wählen
  zombieAlter: async () => {
    const g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Wall Breaker General Ralzish', abil: [KF], sup: [BIRD, BIRD] }] }, { hand: ['Zombified Assault'], heroes: [{ sup: [BIRD], abil: [DE] }] }, { phase: 3, mut: (g) => { g.e.kreaturAnBrett(1, 0, 0).counters.currentHp = 10; } });
    g.on(/Quick Attack \|/, 'equip-1-0-0'); await g.play(0, 'Quick Attack', { hero: 0 }); let ids; g.on(/Ralzish/, (pt) => { ids = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return null; }); await g.heroFx(0, 0); return [zahl(g, /Zombified/), g.sup(1)[0][0], g.inst(1, 0, 0).turnPlayed, ids.includes('equip-1-0-0')];
  },
  // Puppets („can still be chosen like" eine Creature) stehen bei allen Wahlkarten zur Wahl; 500 Piranhas fänden in Tri Fectas gesperrten Zonen keinen Platz und bleiben unspielbar
  puppetsWaehlbar: async () => {
    const r = [], P1 = { heroes: [{ name: 'Tri Fecta, the Puppet Master', sup: ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'] }], hand: [] }, puppen = (g, K) => Math.max(0, ...g.prompts.filter(p => (p.title || '').startsWith(K)).map(p => (p.ids || (p.ep?.targets || p.ep?.validTargets || []).map(t => t.id) || []).filter(id => /^equip-1-0/.test(id)).length));
    for (const [K, phase] of [['Midnight Assault', 3], ['Ultimate Destroyer Punch', 3], ['Chain Lightning', 3], ['Bottled Lightning', 2], ['500 Piranhas in a Monster Suit', 2]]) { const g = await game({ hand: [K], heroes: [{ abil: [KF, DM, MA] }] }, P1, { phase }), vor = g.hp(1, 0), ja = await g.play(0, K, { hero: 0 }); r.push([K, ja, puppen(g, K), vor - g.hp(1, 0), g.warn.length]); }
    for (const [K, tu] of [['Bomblebee', async (g) => { g.on(/Quick Attack \|/, ['hero-1-1'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); }], ['Invader from the Cosmic Depths', (g) => g.creature(0, 0, 0)], ['Debt-O-Tron Model Missing Parts', (g) => g.creature(0, 0, 0)]]) {
      const g = await game({ hand: ['Quick Attack', 'Fireball'], gold: K[0] === 'D' ? -10 : 20, heroes: [{ abil: [KF], sup: [K] }] }, { heroes: [...P1.heroes, { hp: 10 }] }, { phase: K === 'Bomblebee' ? 3 : 2 }); await tu(g); r.push([K, puppen(g, K)]); }
    return r;
  },
  // Thicket & Co.: ist die einzige Creature nicht wählbar, sind Pusher, Midnight Assault, Ultimate Destroyer Punch, Shattering Strike und Ushabti grau (mit Truth-Seeing Eye am Nutzer nicht); „unaffected by all Spells" sperrt Betrayal und Infighting
  wahlGesperrt: async () => {
    const r = [];
    for (const K of ['Pusher', 'Midnight Assault', 'Ultimate Destroyer Punch', 'Shattering Strike', 'Ushabti of the Great Pharaoh']) for (const x of ['frei', 'thicket', 'auge']) { const g = await game({ hand: [K], heroes: [{ abil: [KF], sup: x === 'auge' ? ['Truth-Seeing Eye'] : [] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: K[0] === 'U' && K[1] === 's' ? 2 : 3, mut: (g) => { if (x !== 'frei') g.e.kreaturAnBrett(1, 0, 0).counters.untargetable_all = 1; } }); r.push([K, x, g.state[0].blockedSpells.includes(K) || g.state[0].unactivatableArtifacts.includes(K)]); }
    for (const K of ['Betrayal', 'Infighting']) { const g = await game({ hand: [K], heroes: [{ abil: [MA] }] }, { heroes: [{ sup: ['Black-Thorn Dragon', 'Black-Thorn Dragon'] }] }, { phase: 3 }); r.push([K, g.state[0].blockedSpells.includes(K)]); }
    return r;
  },
  // „would take damage": ein Treffer mit 0 Schaden öffnet weder Diamond, the Keeper of Peace noch Divine Gift of the Guardian, Bamboo Shield, Spectral Armor, Cloud in a Bottle oder Sculpture Guards — mit Schaden schon
  nullSchaden: async () => {
    const r = [];
    for (const [K, ziel] of [['Diamond, the Keeper of Peace', 'equip-1-1-0'], ['Divine Gift of the Guardian', 'equip-1-1-0'], ['Bamboo Shield', 'hero-1-1'], ['Spectral Armor', 'hero-1-1'], ['Cloud in a Bottle', 'hero-1-1'], ['Sculpture Guards', 'hero-1-1']]) { const z = [K];
      for (const atk of [0, 40]) { const held = K.startsWith('Diamond'), g = await game({ hand: ['Quick Attack'], heroes: [{ atk, abil: [KF] }] }, { hand: held ? [] : [K], gold: 30, heroes: [held ? { name: K } : { abil: [SM, MA, SU] }, { sup: [BIRD], abil: [DE], st: K === 'Sculpture Guards' ? { frozen: { appliedTurn: 4, appliedBy: 1, duration: 3 } } : undefined }] }, { phase: 3, def: 'no' }); g.on(/Quick Attack \|/, [ziel], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); z.push(g.prompts.filter(p => p.pi === 1 && (p.title || '').startsWith(K)).length); }
      r.push(z); }
    return r;
  },
  // Future Tech Mecha Pilot Heinz verdoppelt jede „once per turn"-Wirkung seiner Artifacts: Cute Crown gibt zwei Beschwörungen je Zug (auch, wenn der Hero erst nach der ersten Heinz wird), Cool Tech Jetpack und Anti-Magnetic Armor wirken zweimal; an anderen Heroes bleibt es bei einer
  heinzKrone: async () => {
    const r = [], HZ = 'Future Tech Mecha Pilot Heinz', C = 'Cute Bird';
    for (const name of [HZ, undefined]) { const g = await game({ hand: [C, C, C], heroes: [{ name, abil: [SM], sup: ['Cute Crown', '', '', '', ''] }] }, {}, { phase: 2, mut: (g) => { g.e.addIslandZones(0, 0, 2); } }), z = []; for (const slot of [1, 2, 3]) z.push(await g.play(0, C, { hero: 0, slot })); await g.end(); await g.end(); r.push([z, g.e.kreaturAnBrett(0, 0, 0).counters.aaGrants]); }
    for (const [K, name] of [['Cool Tech Jetpack', HZ], ['Cool Tech Jetpack', undefined], ['Anti-Magnetic Armor', HZ], ['Anti-Magnetic Armor', undefined]]) { const g = await game({ hand: x3('Heal'), heroes: [{ name, sup: [K] }] }, { hand: x3('Fireball'), heroes: [{ abil: [DM] }] }, { phase: 3, active: 1 }); g.on(/Fireball \|/, ['hero-0-0'], { kind: 'target', always: true }); for (let i = 0; i < 3; i++) { g.gs.currentPhase = 3; g.ps[1].heroes[0]._actionsThisTurn = 0; await g.run(g.e._castSpellImmediately(1, 0, 'Fireball', { fromZone: 'hand', pool: g.ps[1].hand, poolIndex: 0, by: 'x', heroOwner: 1 })); await g.settle(); }
      r.push([K, !!name, zahl(g, new RegExp(K.split(' ')[0] + '.*(Activate|Make your opponent|discard)', 'i'))]); }
    return r;
  },
  // Elixir of Immortality heilt die Hälfte des Maximums NACH dem Verlust der Ausrüstung: Mecha Pilot Heinz mit 900 (davon 300 aus drei Artifacts) kommt mit 300 von 600 zurück
  elixirHaelfte: async () => {
    const g = await game({ hand: ['Elixir of Immortality'], heroes: [{ name: 'Future Tech Mecha Pilot Heinz', sup: ['Shield of Death', 'Lifeforce Howitzer', 'Shield of Life'] }] }, {}, { phase: 2 }); await g.phase(3); await g.phase(4); const vor = g.hp(0, 0); await g.play(0, 'Elixir of Immortality');
    await g.run(g.e.actionDealDamage({ name: 'Quick Attack', owner: 1, controller: 1, heroIdx: 0 }, g.ps[0].heroes[0], 2000, 'attack')); await g.settle(); const h = g.ps[0].heroes[0]; return [vor, h.hp, h.maxHp, h._heinzHp || 0, g.ps[0].discardPile.length];
  },
  // Arrival from the Cosmic Depths: wird das Platzieren der ersten Creature negiert (Off Duty), entfällt die zweite Beschwörung
  arrivalNegiert: async () => {
    const r = [], A = 'Arrival from the Cosmic Depths';
    for (const hand of [['Off Duty'], []]) { const g = await game({ hand: [A], deck: ['Analyzer from the Cosmic Depths', 'Gatherer from the Cosmic Depths'], heroes: [{ abil: [SM] }] }, { hand, heroes: [{ abil: [DE] }] }, { phase: 3 }); g.on(/Off Duty.*different|perform a different/, { cancelled: true }, { always: true }); await g.play(0, A, { hero: 0 }); r.push([g.sup(0)[0].join('|'), g.sup(1)[0].join('|'), g.ps[0].discardPile]); }
    return r;
  },
  // Forceful Revival: der Eigenschaden am Nutzer ist kein „hits exactly 1 target with an Attack" — Glass Sword bleibt liegen, kein Treffer-Bonus (Glass Sword, The Master's Sword, Bow Sniper Darge …) erhöht ihn
  eigenschaden: async () => {
    const r = [];
    for (const x of [{}, { sup: ['Glass Sword'] }, { sup: ["The Master's Sword"], atk: 200 }, { name: 'Thorad, Strength of Coolness' }, { name: 'Don Quisto, the Gold Seeker' }]) { const g = await game({ hand: ['Forceful Revival'], discard: [BIRD], gold: 40, heroes: [{ abil: [KF], ...x, hp: 400, maxHp: 400 }] }, {}, { phase: 3 }); await g.play(0, 'Forceful Revival', { hero: 0 }); r.push([x.sup?.[0] || x.name || 'ohne', 400 - g.hp(0, 0), g.sup(0)[0].join('|'), g.prompts.filter(p => /Quisto|Sword/.test(p.title)).length]); }
    return r;
  },
  // Ambush the Scout darf auf Pillar of Light reagieren: die Karte bleibt im Deck, keine Zieh-Frage, die Aktion ist verbraucht, der Wirker wirft 2 Karten ab; findet der Gegner nichts, gibt es kein Angebot
  saeuleAmbush: async () => {
    const r = [], P = 'Pillar of Light', AM = 'Ambush the Scout';
    for (const [nenne, def] of [[BIRD, 'yes'], [BIRD, 'no'], ['Kiyone', 'yes']]) { const g = await game({ hand: [P, 'Heal', 'Heal', 'Heal'], heroes: [{ abil: [MA] }] }, { hand: [AM], deck: [BIRD], heroes: [{ abil: [DE] }] }, { phase: 3 }); g.on(/Pillar of Light/, nenne, { kind: 'cardNamePicker' }); if (def === 'no') g.on(/Ambush/, 'no', { always: true }); await g.play(0, P, { hero: 0 });
      r.push([zahl(g, /Ambush/), g.ps[1].hand, g.ps[1].mainDeck.includes(BIRD), zahl(g, /Draw a card/), g.ps[0].hand.length, g.gs.currentPhase]); }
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
