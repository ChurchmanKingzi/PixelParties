'use strict';
// Hilfsprozess zu `abschluss-c.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Dark Deepsea God: die Tribut-Summe zählt die originalen Levels — ein erhöhter Bird (0+3) hilft nicht, ein gesenkter Cannon Tower (3−1) schadet nicht
  tributOriginal: async () => {
    const r = [];
    for (const [sup, delta] of [[['Bird', 'Skeleton Archer'], 3], [['Cannon Tower', 'Skeleton Archer'], -1]]) { const g = await game({ hand: ['Dark Deepsea God'], heroes: [{ sup }] }, {}, { phase: 3 });
      g.inst(0, 0, 0).counters.level = delta; await g.settle(); g.on(/Tribute/, ['equip-0-0-0', 'equip-0-0-1'], { kind: 'target' }); r.push([await g.play(0, 'Dark Deepsea God'), g.hp(1, 0)]); }
    return r;
  },
  // Soul Transmigration Ritual: eine von Rocky Slime auf 0 gesenkte Creature zählt als Level 0, eine von 2 auf 1 gesenkte nicht
  ritualStufe: async () => {
    const r = [];
    for (const n of ['Cavalry', 'Elven Leader']) { const g = await game({ hand: ['Soul Transmigration Ritual'], heroes: [{ abil: [MA], sup: [n, BIRD, BIRD] }, { hp: 0, maxHp: 400 }] }, {}, { phase: 3 });
      await g.run(g.e.stufeDauerhaftSenken({ inst: g.inst(0, 0, 0) }, 1, { source: 'Rocky Slime' })); await g.settle(); r.push([n, g.e.kreaturLevelJetzt(g.inst(0, 0, 0)), !g.state[0].blockedSpells.includes('Soul Transmigration Ritual'), await g.play(0, 'Soul Transmigration Ritual'), g.hp(0, 1) > 0]); }
    return r;
  },
  // Great Offensive und Rocky Slime lesen das aktuelle Level: 7 (bzw. 8) Karten im Coolness Stack machen Phatnir auf dem Brett zu Level 1 (0)
  phatnir: async () => {
    const r = [], PH = 'Phatnir, Prototype of Coolness';
    for (const n of [5, 7]) { const g = await mitStapel(Array(n).fill(BIRD), { hand: ['Great Offensive'], heroes: [{ abil: [DM, SU], sup: [PH] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3 }); g.on(/Phatnir/, ['hero-1-0'], { kind: 'target' });
      r.push([n, await g.play(0, 'Great Offensive'), 900 - g.hp(1, 0)]); }
    for (const n of [7, 8]) { let z; const g = await mitStapel(Array(n).fill(BIRD), { hand: ['Rocky Slime'], heroes: [{ abil: [SM], sup: [PH, 'Cavalry'] }] }, {}, { phase: 3 }); g.on(/Rocky Slime \|/, (ep) => { z = ep.validTargets.map(t => t.cardName); return [ep.validTargets[0].id]; }, { kind: 'target' }); await g.play(0, 'Rocky Slime', { slot: 2 }); r.push([n, z]); }
    return r;
  },
  // Knight of Kings [B] sperrt das Deck: Iterative Testing ist grau, Golem Smash bietet keine Karten zum Löschen an, Deepsea Skeleton und Deepsea Witch fragen nicht
  deckZu: async () => {
    const r = [], KOK = { area: 'Board of Kings', heroes: [{ hp: 900, maxHp: 900, sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] };
    for (const [n, x] of [['Iterative Testing', { abil: [MA] }], ['Golem Smash', { atk: 80, abil: [KF, SM] }], ['Deepsea Skeleton', { abil: [SM] }], ['Deepsea Witch', { abil: [SM] }]]) { const g = await game({ hand: [n, BIRD], deck: [BIRD, 'Deepsea Bats'], heroes: [x] }, KOK, { phase: 3 });
      g.on(/Golem Smash/, { optionId: '10' }, { kind: 'optionPicker' }); g.on(/Golem Smash/, ['hero-1-0'], { kind: 'target' }); const ok = await g.play(0, n); r.push([n, ok, g.find(new RegExp('^' + n)).map(p => p.kind + ': ' + p.msg), 900 - g.hp(1, 0)]); }
    return r;
  },
  // „First Magic Arts / Destruction Magic Spell you use this turn" (Kitsune Transformation, Fire Bolts): eine Reaction aus der eigenen Hand zählt als früherer Spell; eine des Gegners nicht
  ersterSpell: async () => {
    const r = [], KK = 'Rebelliokai Kind Kitsune';
    for (const [mein, sein] of [[1, 0], [0, 0], [0, 1]]) { const g = await game({ hand: ['Kitsune Transformation', ...(mein ? ['Barrier of Undying'] : [])], discard: [KK], deck: ['Cavalry'], heroes: [{ abil: [MA], sup: ['Cavalry'] }] }, { hand: sein ? ['Barrier of Undying'] : [], heroes: [{ abil: [MA], sup: ['Cavalry'] }] }, { phase: 2 });
      await g.run(g.e.actionDestroyCard({ name: 'x', owner: sein ? 0 : 1 }, g.inst(sein, 0, 0))); await g.settle(); r.push([!!g.inst(sein, 0, 0), await g.play(0, 'Kitsune Transformation')]); }
    for (const mein of [1, 0]) { const g = await game({ hand: ['Quick Attack', 'Fire Bolts', ...(mein ? ['Fireshield'] : [])], heroes: [{ abil: [KF, DM] }] }, { hand: ['Fireshield'], heroes: [{ abil: [DM] }] }, { phase: 3 }); g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' });
      await g.play(0, 'Quick Attack'); r.push([g.ps[0].discardPile.includes('Fireshield'), await g.play(0, 'Fire Bolts')]); }
    return r;
  },
  // Baut Krates die Suche um, hängen die Folgen an der Karte, die wirklich auf die Hand kam: Perilous Journey (Erlass), Lunatic Cycle - New Moon (Cost 4), Inventing (Namenssperre)
  krates: async () => {
    const r = [], LA = "Layn, Master of Deri's Relic", KM = 'Kohta, Master of Super-Killing', KR = { heroes: [{ name: 'Krates, the Smartass' }] };
    for (const alt of [0, 1]) { const g = await game({ hand: ['Perilous Journey', ...(alt ? [LA] : [])], deck: [LA, KM], heroes: [{ name: 'Layn, Defender of Deri', abil: [MA] }, { name: 'Kohta, the Silent Observer' }] }, KR, { phase: 3 });
      g.on(/Perilous/, LA, { p: 0, kind: 'cardGallery' }); g.on(/Krates/, LA, { p: 1, kind: 'cardGallery' }); await g.play(0, 'Perilous Journey'); await g.end(); await g.end(); await g.settle(); r.push([g.ps[0].hand.filter(n => n !== 'Quick Attack'), (await g.play(0, alt ? LA : KM, { hero: alt ? 0 : 1 }))?.success]); }
    const FM = 'Lunatic Cycle - Full Moon', CM = 'Lunatic Cycle - Crescent Moon', NM = 'Lunatic Cycle - New Moon';
    const g = await game({ hand: [BIRD], deck: [FM, CM], heroes: [{ sup: [NM] }] }, KR, { phase: 2 }); g.on(/New Moon/, FM, { p: 0, kind: 'cardGallery' }); g.on(/Krates/, FM, { p: 1, kind: 'cardGallery' }); g.on(/New Moon/, BIRD, { p: 0 });
    await g.equip(0, 0, 0); r.push([g.ps[0].hand, g.ps[0]._handCostReductions]);
    const h = await game({ hand: [BIRD], deck: ['Beer', 'Tea'], heroes: [{ abil: [x3('Inventing')] }] }, KR, { phase: 2 }); h.on(/Inventing/, 'Beer', { p: 0, kind: 'cardGallery' }); h.on(/Krates/, 'Beer', { p: 1, kind: 'cardGallery' }); await h.freeAbility(0, 0, 0); r.push([h.ps[0].hand, [...(h.ps[0]._creationLockedNames || [])].sort()]);
    return r;
  },
  // Die dauerhafte Stufensenkung (Rocky Slime) gilt in Hand, Deck und Coolness Stack auch für Staff of Illusions, Monster Nest, Create Illusion, Living Illusion, Garius, Soul Shard Ka, The Egg of God, Old Couple …
  stufenmarke: async () => {
    const r = [], RM = 'Chaorc Ruin Mourner', EL = 'Elven Leader', RT = 'The Root of all Evil';
    const s = await game({ hand: ['Staff of Illusions', RT], gold: 16, heroes: [{}] }, {}, { phase: 2 }); await s.run(s.e.stufeDauerhaftSenken({ pi: 0, handIdx: s.ps[0].hand.indexOf(RT) }, 1, { source: 'Rocky Slime' })); await s.settle(); r.push([s.ps[0].gold, await s.play(0, 'Staff of Illusions'), s.ps[0].gold, s.sup(0)[0][0]]);
    const deck = async (n, karte, a, o, tu) => { const g = await game({ deck: [BIRD], ...a }, {}, { phase: 2, ...o }); g.give(0, karte); await g.settle(); const i = g.ps[0].hand.lastIndexOf(karte); await g.run(g.e.stufeDauerhaftSenken({ pi: 0, handIdx: i }, 1, { source: 'Rocky Slime' })); g.ps[0].hand.splice(i, 1); g.ps[0].mainDeck.push(karte); await g.settle();
      let z = null; g.on(new RegExp('^' + n), (ep) => { z = ep.cards.map(c => c.name).sort(); return null; }, { p: 0, kind: 'cardGallery' }); await tu(g); r.push([n, z]); };
    await deck('Monster Nest', RM, { heroes: [{ sup: ['Monster Nest'] }] }, {}, g => g.creature(0, 0, 0));
    await deck('Create Illusion', RM, { hand: ['Create Illusion'], heroes: [{ abil: [MA] }] }, { phase: 3 }, g => g.play(0, 'Create Illusion'));
    await deck('Living Illusion', RM, { hand: ['Living Illusion'], heroes: [{ abil: [MA, DE, SM] }] }, { phase: 3 }, g => g.play(0, 'Living Illusion'));
    await deck('Barker', EL, { heroes: [{ name: 'Barker, the Monster Tamer' }] }, { active: 1, phase: 2 }, g => g.end());
    await deck('Garius', RM, { heroes: [{ name: 'Garius, the Great Reformer', sup: ['Cannon Tower'] }] }, {}, g => g.heroFx(0, 0));
    await deck('Soul Shard Ka', EL, { discard: ['Soul Shard Ka'], heroes: [{ abil: [['Necromancy'], ['Summoning Magic', 'Summoning Magic']] }] }, {}, g => g.freeAbility(0, 0, 0));
    const t = await game({ hand: ['Tamed Primordium', EL], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); await t.run(t.e.stufeDauerhaftSenken({ pi: 0, handIdx: 1 }, 1, { source: 'Rocky Slime' })); let z = null; t.on(/Tamed Primordium/, (ep) => { z = ep.cards.map(c => c.name); return null; }, { kind: 'cardGallery' }); await t.run(t.e.summonFromPile(0, 'hand', 'Tamed Primordium', 0, 0, { source: 'x' })); r.push(['Tamed Primordium', z]);
    const v = await mitStapel([], { hand: ['Glorious Rebirth'], heroes: [{ abil: [SM, MA, SU] }] }, {}, { phase: 3 }); v.give(0, RM); await v.settle(); const i = v.ps[0].hand.indexOf(RM); await v.run(v.e.stufeDauerhaftSenken({ pi: 0, handIdx: i }, 1, { source: 'Rocky Slime' })); v.ps[0].hand.splice(i, 1); v.ps[0].coolnessStack.push(RM); v.e._trackCard(RM, 0, 'coolnessStack'); await v.settle(); r.push(['Glorious Rebirth', await v.play(0, 'Glorious Rebirth'), v.sup(0)[0][0]]);
    return r;
  },
  // Fairy Queen Crestina wird in jeder Wiederholung der Resource Phase gefragt (Fun-Fun Circus Director), höchstens so oft, wie sie läuft
  crestinaJedesMal: async () => {
    const r = [];
    for (const n of [0, 15]) { const g = await game({ gold: 0, heroes: [{ name: 'Fairy Queen Crestina, the Creation Fairy', sup: ['Fun-Fun Circus Director'] }] }, {}, { active: 1, def: 'no', mut: (g) => { g.e.cardInstances.find(c => c.name === 'Fun-Fun Circus Director').counters.applause = n; } });
      const v = g.ps[0].hand.length; await g.end(); r.push([g.ps[0].gold, g.prompts.filter(p => p.pi === 0 && p.kind === 'confirm' && /Crestina/.test(p.title)).length, g.ps[0].hand.length - v]); }
    return r;
  },
  // Unter der Ablage-Sperre (The Eye of Ren, Stäbe) ist unspielbar bzw. nicht aktivierbar, was nur aus der eigenen Ablage wirkt oder mit ihr bezahlt — nichts fragt oder kostet umsonst
  ablageZu: async () => {
    const r = [], ab = [BIRD, BIRD, 'Excavator Bucket', 'Soul Shard Ka', BIRD, BIRD, BIRD, 'Deepsea Bats'], zu = async (g) => { g.ps[0]._discardLockedTurn = g.gs.turn; await g.settle(); g.prompts.length = 0; };
    const lauf = async (n, h, tu, o = {}, x = {}) => { const g = await game({ discard: ab, deck: ['Excavator Bucket'], heroes: [h], ...x }, {}, { phase: 2, ...o }); await zu(g); const v = JSON.stringify([g.ps[0].discardPile.length, g.ps[0].gold, g.sup(0)]); const ok = await tu(g); r.push([n, ok, g.prompts.length, JSON.stringify([g.ps[0].discardPile.length, g.ps[0].gold, g.sup(0)]) === v]); };
    for (const n of ['Guardian Beast Hou', 'Guardian Beast Tu', 'Hockey Genie', 'The Root of all Evil', 'Weapon Collecting Wight']) await lauf(n, { sup: [n] }, g => g.creature(0, 0, 0));
    for (const n of ['Mao, the Vengeful Guardian', 'Cecilia, the Harrowing Crusader', 'Thep, the Court Scribe']) await lauf(n, { name: n, sup: n[0] === 'M' ? ['Guardian Beast Hou'] : [] }, g => { for (const i of g.e.cardInstances) if (i.zone === 'support') i.turnPlayed = g.gs.turn; return g.heroFx(0, 0); });
    await lauf('Necromancy', { abil: [['Necromancy'], ['Summoning Magic']] }, g => g.freeAbility(0, 0, 0));
    for (const n of ["YOU'RE ALIVE?!", 'Forceful Revival']) await lauf(n, { abil: [KF] }, g => g.play(0, n), { phase: 3 }, { hand: [n] });
    return r;
  },
  // Dieselbe Sperre: Einsatz- und Auslöse-Effekte, die eine Karte aus der eigenen Ablage holen, fragen nicht erst
  ablageZuEinsatz: async () => {
    const r = [], ab = [BIRD, 'Excavator Bucket', 'Deepsea Primordium', 'Deepsea Mummy', 'Beer'];
    for (const n of ['Shadowy Slime', 'Deepsea Bats', 'Deepsea Stein', 'Motharch Squire']) for (const zu of [1, 0]) { const g = await game({ hand: [n], discard: ab, heroes: [{ abil: [SM, DE, SU] }] }, {}, { phase: 3 }); if (zu) g.ps[0]._discardLockedTurn = g.gs.turn; await g.settle(); await g.play(0, n, { slot: 0 }); r.push([n, zu, g.prompts.filter(p => p.pi === 0).length]); }
    for (const zu of [1, 0]) { const g = await game({ discard: ['Wheels'], heroes: [{ sup: ['Cybug CENTIPEDE'] }] }, {}, { phase: 2 }); if (zu) g.ps[0]._discardLockedTurn = g.gs.turn; await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); await g.settle(); r.push(['Cybug CENTIPEDE', zu, g.ps[0].hand.includes('Wheels'), g.events[0].filter(([e, d]) => e === 'play_pile_transfer' && d.cardName === 'Wheels').length]); }
    return r;
  },
  // Abilities in Support Zones (Xal, Xalibur) zählen als angelegte Spell School Abilities: Sarcophagus of Sealed Magic, Cosmic Skeleton, Cosmic Exploding Skull, Spell Shackle, Difficulty Lever, Yukana & Co. — auch beim Skalieren (Forceful Revival)
  xalSchulen: async () => {
    const r = [], X = 'Xal, the Animated Armor';
    const a = await game({ heroes: [{ name: X, abil: [['Decay Magic']], sup: ['Magic Arts', 'Destruction Magic'] }, { sup: ['Sarcophagus of Sealed Magic'] }] }, {}, { phase: 2 }); a.on(/Sarcophagus/, ['hero-1-0'], { kind: 'target' }); await a.creature(0, 1, 0); r.push(400 - a.hp(1, 0));
    const c = await game({ heroes: [{ name: X, abil: [['Fighting']], sup: ['Decay Magic', 'Cosmic Skeleton'] }] }, {}, { phase: 2 }); r.push(!!c.state[0].activatableCreatures.find(q => q.cardName === 'Cosmic Skeleton')?.canActivate);
    const k = await game({ heroes: [{ name: X, abil: [['Fighting']], sup: ['Decay Magic', 'Cosmic Exploding Skull'] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 2 }); await k.run(k.e.actionDestroyCard({ name: 'x', owner: 1 }, k.inst(0, 0, 1))); await k.settle(); r.push(k.sup(1)[0][0]);
    const s = await game({ heroes: [{ name: X, sup: ['Spell Shackle', 'Decay Magic', 'Magic Arts'] }] }, {}, { active: 1, phase: 2 }); await s.end(); r.push(s.ps[0].heroes[0].maxHp - s.hp(0, 0));
    const f = await game({ hand: ['Forceful Revival'], discard: ['Elven Leader'], heroes: [{ name: X, abil: [['Support Magic']], sup: [['Fighting', 'Fighting']] }] }, {}, { phase: 3 }); r.push([await f.play(0, 'Forceful Revival'), f.sup(0)[0]]);
    const h = await game({ hand: ['Holy Selection'], heroes: [{ abil: [SU] }] }, { heroes: [{ name: X, sup: ['Necromancy'] }] }, { phase: 3 }); const v = h.hp(1, 0); r.push([await h.play(0, 'Holy Selection'), v - h.hp(1, 0)]);
    return r;
  },
  // „You cannot summon any more Creatures" gilt auch, wenn Off Duty die Effekt-Beschwörung negiert: Shadowy Slime, Lone Survivor, Tamed Primordium (zwei Beschwörungen)
  negiertSperrt: async () => {
    const r = [], OD = { hand: ['Off Duty'], heroes: [{ abil: [DE] }] };
    const s = await game({ hand: ['Shadowy Slime'], discard: [BIRD], heroes: [{ abil: [SM] }] }, OD, { phase: 3 }); s.on(/Off Duty/, (ep) => ({ confirmed: /Bird/.test(JSON.stringify(ep)) }), { p: 1, kind: 'confirm', always: true }); await s.play(0, 'Shadowy Slime', { slot: 0 }); r.push([s.sup(0)[0], s.ps[1].hand.length, !!s.ps[0].summonLocked]);
    const l = await game({ hand: ['Lone Survivor', BIRD], discard: ['Cavalry'], heroes: [{ abil: [SM] }, { hp: 0, maxHp: 400 }, { hp: 0, maxHp: 400 }] }, OD, { phase: 2 }); r.push([await l.play(0, 'Lone Survivor'), l.sup(0)[0], l.ps[1].hand.length, !!l.ps[0].summonLocked]);
    const t = await game({ hand: ['Tamed Primordium', BIRD, 'Cavalry'], heroes: [{ abil: [SM] }] }, OD, { phase: 3 }); t.on(/Off Duty/, (ep) => ({ confirmed: /Bird/.test(JSON.stringify(ep)) }), { p: 1, kind: 'confirm', always: true }); await t.run(t.e.summonFromPile(0, 'hand', 'Tamed Primordium', 0, 0, { source: 'x' })); await t.settle(); r.push([t.sup(0)[0], t.ps[1].hand.length, !!t.ps[0].summonLocked]);
    return r;
  },
  // Experimentation deckt Smuggler's Pier auf: die Area liegt nur in der Area Zone, nicht zusätzlich in der Ablage
  pierEinmal: async () => {
    const P = "Smuggler's Pier", g = await game({ rawDeck: ['Quick Attack', P, BIRD, BIRD, BIRD], hand: ['Experimentation'], heroes: [{ abil: [MA] }] }, {}, { phase: 2 });
    await g.play(0, 'Experimentation'); return [g.gs.areaZones[0], g.ps[0].discardPile, g.inv];
  },
  // Während Experimentation ein Artifact spielt, ist sie selbst keine Handkarte: Wheels, Staff of the Teleporter und Cool Presents bieten sie nicht an
  experimentSelbst: async () => {
    const r = [], X = 'Experimentation';
    for (const [n, kind, a] of [['Wheels', 'forceDiscard', X], ['Staff of the Teleporter', 'handPick', [X, 'Beer']], ['Cool Presents', 'target', ['hand-0-0']]]) { const g = await game({ rawDeck: ['Quick Attack', n, 'Juice', BIRD, 'Slow', 'Cure', 'Fireball'], hand: [X, 'Beer', 'Tea'], heroes: [{ abil: [MA] }] }, {}, { phase: 2 });
      let z = null; g.on(new RegExp(n), (ep) => { z = ep.eligibleIndices ? ep.eligibleIndices.map(i => g.ps[0].hand[i]) : ep.validTargets ? ep.validTargets.map(t => t.cardName) : 'alle'; return z.includes(X) || z === 'alle' ? a : kind === 'target' ? [ep.validTargets[0].id] : z[0]; }, { p: 0, kind }); await g.play(0, X);
      r.push([n, Array.isArray(z) ? z.includes(X) : z, g.ps[0].discardPile.filter(c => c === X).length, g.ps[1].hand.includes(X), g.ps[0].mainDeck.includes(X)]); }
    return r;
  },
  // Dieselbe Sperre bei Auslösern: Resilient Monkee, Grave Worm, Mountain Boars (Area wäre umsonst gelöscht), The Hands of Big Gwen, Skullmael's Greatsword und Pyramid of Schemers bieten nichts an
  ablageZuAusloeser: async () => {
    const r = [], fragen = (g, n) => g.prompts.filter(p => p.pi === 0 && p.title === n).length;
    for (const zu of [1, 0]) {
      const neu = async (a, o, area) => { const g = await game(a, { heroes: [{ hp: 60, maxHp: 400 }] }, { phase: 2, ...o, mut: (g) => { if (area) { g.gs.areaZones[0].push(area); g.e._trackCard(area, 0, 'area', -1, -1).counters._areaPlacedTurn = 1; } } }); if (zu) g.ps[0]._discardLockedTurn = g.gs.turn; await g.settle(); return g; };
      const m = await neu({ discard: ['Resilient Monkee'], heroes: [{ abil: [SM] }] }); await m.run(m.e.actionGainGold(0, 6, { source: 'x' })); await m.settle();
      const w = await neu({ discard: ['Grave Worm'], heroes: [{ abil: [SM], sup: [BIRD] }] }); await w.run(w.e.actionDestroyCard({ name: 'x', owner: 1 }, w.inst(0, 0, 0))); await w.settle();
      const b = await neu({ discard: ['Mountain Boars'], heroes: [{ abil: [SM] }] }, {}, 'Stinky Stables');
      const p = await neu({ discard: [BIRD], heroes: [{ abil: [SM] }] }, {}, 'Pyramid of Schemers');
      const eq = []; for (const n of ['The Hands of Big Gwen', "Skullmael's Greatsword"]) { const g = await neu({ hand: ['Quick Attack'], discard: [BIRD, 'Beer'], heroes: [{ atk: 100, abil: [KF, SM], sup: [n] }] }, { phase: 3 }); g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack'); eq.push(fragen(g, n)); }
      r.push([zu, fragen(m, 'Resilient Monkee'), fragen(w, 'Grave Worm'), b.state[0].activatableDiscard.length, await p.area(0, 0, 'Pyramid of Schemers'), ...eq]);
    }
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
