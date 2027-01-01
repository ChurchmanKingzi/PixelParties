'use strict';
// Hilfsprozess zu `trials-3f.test.js` (kein eigener Test): mittlere Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Spirit of the Ultimate Gun verdoppelt auch Schaden, der „nicht gesenkt oder negiert" werden kann (Glasowt), und zwei Spirits verdoppeln ihn nur einmal
  gunWahrerSchaden: async () => {
    const r = [], CO = 'Ancient Tech Infinite Energy Core', GU = 'Spirit of the Ultimate Gun';
    for (const sup of [[CO], [CO, GU], [CO, GU, GU]]) { const g = await game({ heroes: [{ sup }, { sup: ['Glasowt'] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 2 });
      await g.run(g.e.addHeroStatus(1, 0, 'burned', { source: { name: 'x', owner: 0 } })); g.on(/./, 'hero-1-0', { kind: 'target' }); await g.creature(0, 1, 0); r.push(900 - g.hp(1, 0)); }
    return r;
  },
  // Spirit of the Ultimate Gun: gefragt ist der Core des beschwörenden Heroes, auch wenn er übernommen ist
  gunUebernommen: async () => {
    const r = [], CO = 'Ancient Tech Infinite Energy Core';
    for (const [eigen, fremder] of [['', CO], [CO, '']]) { const g = await game({ hand: ['Spirit of the Ultimate Gun'], heroes: [{ sup: [eigen], abil: [SM] }] }, { heroes: [{ sup: [fremder], abil: [SM] }] }, { phase: 3 });
      await klau(g, 0, 1, 0); await g.play(0, 'Spirit of the Ultimate Gun', { slot: 1, ...fremd(1) }); r.push(g.ps.map(p => p.supportZones[0][1])); }
    return r;
  },
  // Audience with a hostile King: Resistance, Barrier of Faith und Future Tech Escape Device schützen vor dem Abstieg
  audienceSchutz: async () => {
    const r = [], A = 'Audience with a hostile King', L = "Layn, Master of Deri's Relic", F = 'Future Tech Escape Device';
    for (const p1 of [{}, { abil: [['Resistance']] }, { hand: ['Barrier of Faith'], abil: [SU, ['Toughness', 'Toughness'], ['Wisdom']] }, { hand: [F], gold: 50, discard: [F, F] }]) {
      const { abil, ...rest } = p1, g = await game({ hand: [A], heroes: [{ abil: [DE, DM, SU] }] }, { ...rest, heroes: [{ name: L, abil }] }, { phase: 2 });
      await g.play(0, A); r.push([g.ps[1].heroes[0].name, g.ps[1].hand.length, g.ps[0].discardPile]); }
    return r;
  },
  // Spirit of the Shattered Trident: greift der Gegner mit „Mine! Mine! Mine!" zu, kommt das Artifact nach Bezahlung wirklich zurück; Ablehnen lässt es ihm
  dreizackMine: async () => {
    const r = [], SW = 'Legendary Sword of a Barbarian King';
    for (const ja of ['yes', 'no']) { const g = await game({ hand: [BIRD], heroes: [{ sup: ['Spirit of the Shattered Trident'] }, { sup: [SW] }] }, { hand: ['Mine! Mine! Mine!'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3 });
      g.on(/about to leave/, ja, { always: true }); await g.play(1, 'Mine! Mine! Mine!'); r.push([zahl(g, /about to leave/), g.ps.map(p => p.hand), g.ps[0].discardPile, g.ps[0].gold, g.sup(0)[1]]); }
    return r;
  },
  // Spirit of the Shattered Trident: Smug Coin, die sich nach der Rettung löschen würde, lässt sich zurückholen
  dreizackCoin: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) { const g = await game({ hand: [BIRD], heroes: [{ sup: ['Spirit of the Shattered Trident'] }, { sup: ['Smug Coin'], hp: 10 }] }, {}, { active: 1, phase: 2 });
      g.on(/about to leave/, ja); await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, g.ps[0].heroes[1], 100, 'destruction_spell'));
      r.push([g.hp(0, 1), g.ps[0].hand, g.ps[0].deletedPile, g.ps[0].gold, g.sup(0)[1]]); }
    return r;
  },
  // Spirit of the Shattered Trident: beschwört ein übernommener Hero, zählt dessen Ausrüstung als Preis der Zusatzaktion
  dreizackUebernommen: async () => {
    const r = [], TR = 'Shattered Trident, Treasure of the Deepsea', S = 'Spirit of the Shattered Trident';
    for (const eigen of ['', 'Smug Coin']) { const g = await game({ hand: [S], heroes: [{ sup: [eigen] }] }, { heroes: [{ sup: [TR], abil: [SM] }] }, { phase: 2 });
      await klau(g, 0, 1, 0); await g.play(0, S, { slot: 1, ...fremd(1) }); r.push([g.sup(1)[0], g.sup(0)[0], g.ps[1].deletedPile]); }
    return r;
  },
  // Spirit of the Shattered Trident: gehen mehrere Artifacts gleichzeitig (Blind Destruction, Disarm, Tod des Trägers), genügt ein Abwurf für alle
  dreizackMehrere: async () => {
    const r = [], SW = 'Legendary Sword of a Barbarian King', S = 'Spirit of the Shattered Trident', D = { heroes: [{ abil: [DE, DM, SU] }] };
    const zeige = g => r.push([zahl(g, /about to leave/), g.ps[0].hand.slice().sort(), g.ps[0].discardPile, g.ps[0].gold]);
    for (const ja of ['yes', 'no']) { const g = await game({ hand: [BIRD, BIRD], heroes: [{ sup: [S] }, { sup: [SW, 'Smug Coin'] }, { sup: [SW] }] }, { hand: ['Blind Destruction'], ...D }, { active: 1, phase: 3 }); g.on(/about to leave/, ja, { always: true }); await g.play(1, 'Blind Destruction'); zeige(g); }
    { const g = await game({ hand: [BIRD, BIRD], heroes: [{ sup: [S] }, { sup: [SW, 'Smug Coin'] }] }, { hand: ['Disarm'], ...D }, { active: 1, phase: 2 }); g.on(/Disarm.*Choose a Hero/, ['hero-0-1'], { kind: 'target' }); g.on(/Disarm/, ['equip-0-1-0', 'equip-0-1-1'], { kind: 'target' }); await g.play(1, 'Disarm'); zeige(g); }
    { const g = await game({ hand: [BIRD, BIRD], heroes: [{ sup: [S] }, { sup: [SW, SW], hp: 10 }] }, {}, { phase: 2 }); await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, g.ps[0].heroes[1], 100, 'destruction_spell')); zeige(g); }
    return r;
  },
  // Spirit of the Forbidden Grimoire: eine Creature, deren Effekt unterdrückt ist (Frozen, Stunned), ist nicht ausleihbar
  grimoireGefroren: async () => {
    const r = [];
    for (const st of [null, 'frozen', 'stunned']) { const g = await game({ heroes: [{ sup: ['Forbidden Grimoire of a Forgotten Sorceress', 'Spirit of the Forbidden Grimoire'] }, { sup: ['Haressassin'] }] }, {}, { phase: 2 });
      if (st) await g.run(g.e.applyCreatureStatus(g.inst(0, 1, 0), st, { source: { name: 'Iceage', owner: 1 }, sourceOwner: 1 })); r.push([!!(await g.creature(0, 0, 1)), g.prompts.length > 0]); }
    return r;
  },
  // Voice in your Head: auch ein übernommener Ascended Hero darf sie wirken
  voiceUebernommen: async () => {
    const g = await game({ hand: ['Voice in your Head'], heroes: [{}] }, { heroes: [{ name: "Layn, Master of Deri's Relic", abil: [MA] }] }, { phase: 2 });
    await klau(g, 0, 1, 0); return [await g.play(0, 'Voice in your Head', fremd(1)), g.ps[0].hand.length];
  },
  // Spirit of the Barbarian Sword: ist die einzige Area geschützt und wird keine abgelegt, kommt auch keine neue ins Spiel
  schwertOhneArea: async () => {
    const r = [], C = "Cottage at the Forest's Edge";
    for (const stapel of [[], [BIRD, BIRD]]) { const g = await game({ deck: [C], heroes: [{ sup: ['Legendary Sword of a Barbarian King', 'Spirit of the Barbarian Sword'] }] }, { area: WOW }, { phase: 2 });
      g.ps[1].coolnessStack = stapel; await g.creature(0, 0, 1); r.push([g.gs.areaZones, g.ps[0].mainDeck.includes(C)]); }
    return r;
  },
  // Waitress: die Zonen eines Heroes, der nicht handeln kann (Webbed), stehen als Beschwörungsort nicht zur Wahl
  waitressWebbed: async () => {
    const r = [];
    for (const st of [null, 'webbed']) { const g = await game({ hand: ['Waitress'], heroes: [{ abil: [SM] }, {}, { abil: [SM] }] }, {}, { phase: 2 });
      if (st) await g.run(g.e.addHeroStatus(0, 0, st, { appliedBy: 1, duration: 2 })); await g.run(g.e.addHeroStatus(0, 1, 'burned', { appliedBy: 1 })); g.on(/Waitress/, 'hero-0-1', { kind: 'target' }); g.on(/Waitress/, (ep) => ep.zones.find(z => z.heroIdx === 0 && z.slotIdx === 1) || ep.zones[0], { kind: 'zonePick' });
      await g.play(0, 'Waitress', { hero: 2 }); r.push(g.sup(0)); }
    return r;
  },
  // Biomancy Token: der Token kommt als Creature in die Support Zone, Bounce Trap wird angeboten
  tokenBounceTrap: async () => {
    const r = [];
    for (const c of ['Healing Potion', BIRD]) { const g = await game({ hand: [c], heroes: [{ hp: 100, abil: [['Biomancy', 'Biomancy', 'Biomancy'], SU] }] }, { heroes: [{ abil: [DE], sur: 'Bounce Trap' }] }, { phase: c === BIRD ? 3 : 2 });
      await g.play(0, c); r.push(zahl(g, /Bounce Trap/) > 0); }
    return r;
  },
  // Shared Blood Tanks: nimmt der Auslöser gar keinen Bleed-Schaden (Diamond, Chuck), bluten die anderen nicht mit
  blutKette: async () => {
    const r = [], C = 'Shared Blood Tanks';
    for (const name of [undefined, 'Diamond, the Keeper of Peace']) { const g = await game({ heroes: [{ name }, { sup: ['Aggressive Town Guard'] }, {}], area: C }, {}, { phase: 2 });
      await g.run(g.e.addHeroStatus(0, 2, 'bleeding', { appliedBy: 1 })); await g.run(g.e.applyCreatureStatus(g.inst(0, 1, 0), 'bleeding', { appliedBy: 1 })); g.on(/./, 'hero-1-1', { kind: 'target' }); await g.creature(0, 1, 0); r.push([g.hp(0, 2), g.hp(0, 1, 0)]); }
    for (const name of [undefined, 'Chuck, the Crazy Veteran']) { const g = await game({ hand: ['Burning Finger'], heroes: [{ name, abil: [DM] }, {}], area: C }, {}, { phase: 3 });
      for (const h of [0, 1]) await g.run(g.e.addHeroStatus(0, h, 'bleeding', { appliedBy: 1 })); g.on(/Burning/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Burning Finger'); r.push([g.hp(0, 0) - g.ps[0].heroes[0].maxHp, g.hp(0, 1)]); }
    return r;
  },
  // Piggyfied Hero: ist das Schwein negiert oder gefroren, ruht die ganze Verwandlung (Abilities zählen wieder)
  schweinRuht: async () => {
    const r = [];
    for (const wie of ['', 'negated', 'frozen']) { const g = await game({ hand: ['Piggyfication', 'Piggyfied Hero'], heroes: [{ abil: [DE, DM, SU] }] }, { heroes: [{ abil: [KF] }] }, { phase: 3 });
      g.on(/Piggyfication/, 'hero-1-0'); await g.play(0, 'Piggyfication'); const pig = g.e.cardInstances.find(c => c.name === 'Piggyfied Hero' && c.zone === 'support'); await g.end(); await g.phase(3); if (wie) pig.counters[wie] = 1;
      const vorher = [g.e.canHeroPerformAction(1, 0), g.e.heroAbilitiesNegated(1, 0)]; g.ps[1].hand = ['Quick Attack']; g.c0++; r.push([...vorher, await g.play(1, 'Quick Attack')]); }
    return r;
  },
  // Sleeping Beauty: kostet der Effekt des verbundenen Heroes die Action, kostet er sie auch über Sleeping Beauty
  dornroeschenAktion: async () => {
    const r = [], N = 'Sleeping Beauty';
    const mk = async phase => { const g = await game({ hand: [BIRD, BIRD, BIRD], heroes: [{ name: 'Champion, the Stormbringer' }, { sup: [N] }] }, {}, { phase }); const i = g.inst(0, 1, 0); i.counters._linkedHeroOwner = 0; i.counters._linkedHeroIdx = 0; return g; };
    for (const frei of [false, true]) { const g = await mk(3); r.push(await g.heroFx(0, 0), g.gs.currentPhase); if (frei) { g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = []; } r.push(await g.creature(0, 1, 0), g.gs.currentPhase); }
    return r;
  },
  // Lizbeth, the Reaper of the Light nutzt gegnerisches Wealth, Cannibalism, Hunting, Resistance und Smugness wie eigene; auch, wenn sie übernommen ist
  lizbethLeihe: async () => {
    const r = [], L = 'Lizbeth, the Reaper of the Light', D3 = x => [x, x, x];
    const mk = (ab, o = {}) => game({ hand: o.hand, heroes: [{ name: L, hp: o.hp }, { sup: ['Barkeeper'] }], gold: 20 }, { heroes: [{ abil: ab }, { sup: o.sup1 }] }, { phase: o.phase || 2 });
    { const g = await mk([D3('Wealth')]); await g.end(); await g.end(); r.push(['Wealth', g.ps[0].gold]); }
    { const g = await mk([D3('Cannibalism')], { hp: 200 }); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, controller: 0 }, g.inst(0, 1, 0))); r.push(['Cannibalism', g.hp(0, 0)]); }
    { const g = await mk([D3('Hunting'), ['Destruction Magic']], { phase: 3, hand: ['Burning Finger'], sup1: ['Barkeeper'] }); g.on(/Burning/, 'equip-1-1-0'); await g.play(0, 'Burning Finger'); r.push(['Hunting', g.ps[0].supportZones, g.sup(1)[1]]); }
    { const g = await mk([['Smugness', 'Smugness']], { hp: 300 }); g.on(/Smug/, 'hero-1-2'); await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 1, controller: 1 }, g.ps[0].heroes[0], 600, 'destruction_spell')); r.push(['Smugness', g.hp(0, 0), g.hp(1, 2)]); }
    for (const s of ['frozen', 'stunned', 'negated', 'bound', 'burned']) { const g = await mk([D3('Resistance')]); await g.run(g.e.addHeroStatus(0, 0, s, { appliedBy: 1, duration: 1 })); r.push([s, Object.keys(g.ps[0].heroes[0].statuses)]); }
    { const g = await game({ heroes: [{}], gold: 20 }, { heroes: [{ name: L }, { abil: [D3('Wealth')] }] }, { phase: 2 }); await klau(g, 0, 1, 0); await g.end(); await g.end(); r.push(['Wealth übernommen', g.ps[0].gold]); }
    return r;
  },
  // Lizbeth: geliehenes Fighting zählt sofort neu, wenn eine Fighting-Karte mitten im Zug verschwindet — beim Gegner wie bei ihr selbst
  lizbethFighting: async () => {
    const r = [], L = 'Lizbeth, the Reaper of the Light', weg = async (g, seite, hero) => { for (const t of g.e.cardInstances.filter(c => c.zone === 'ability' && c.name === 'Fighting' && c.owner === seite && c.heroIdx === hero).reverse()) { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 - seite, controller: 1 - seite }, t)); r.push(g.ps[0].heroes[0].atk); } };
    { const g = await game({ heroes: [{ name: L, abil: [['Fighting']] }] }, { heroes: [{ abil: [KF] }, { abil: [['Fighting', 'Fighting']] }] }, { phase: 2 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await g.end(); await g.end(); r.push(g.ps[0].heroes[0].atk); await weg(g, 1, 0); await weg(g, 1, 1); await g.end(); r.push(g.ps[0].heroes[0].atk); }
    { const g = await game({ heroes: [{ name: L, abil: [KF] }] }, { heroes: [{ abil: [KF] }] }, { phase: 2 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await g.end(); await g.end(); r.push('eigenes', g.ps[0].heroes[0].atk); await weg(g, 0, 0); }
    return r;
  },
  // Heat Wave trifft bei Ida nur ein gewähltes Ziel, auch wenn sie übernommen ist; bei anderen Heroes weiter alle
  idaHeatWave: async () => {
    const r = [], I = 'Ida, the Adept of Destruction', brennt = g => g.ps.map(p => p.heroes.map(h => (h?.statuses?.burned ? 'B' : '-') + (h?.hp ?? 0)));
    for (const [name, st] of [[I], [I, { burned: { appliedTurn: 1, appliedBy: 0, permanent: true } }], ['Gon, the Frostbringer']]) { const g = await game({ hand: ['Heat Wave'], heroes: [{ name, abil: [DM] }] }, { heroes: [{ st }] }, { phase: 3 });
      g.on(/Heat Wave/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Heat Wave'); r.push(brennt(g)); }
    { const g = await game({ hand: ['Heat Wave'], heroes: [{}] }, { heroes: [{ name: I, abil: [DM] }] }, { phase: 3 }); await klau(g, 0, 1, 0); g.on(/Heat Wave/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Heat Wave', fremd(1)); r.push(brennt(g)); }
    return r;
  },
  // Zombified Assault: wirkt ein übernommener Hero, kommt der Schaden von ihm und nicht vom eigenen Hero auf demselben Platz
  zombifiedUebernommen: async () => {
    const r = [], gift = { poisoned: { appliedTurn: 3, appliedBy: 0, stacks: 1, permanent: true } };
    for (const eigen of ["Zsos'Ssar, the Serpent Warlord", 'Gon, the Frostbringer']) { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], atk: 900, st: gift }, { abil: [DE], st: gift }, { st: gift }] }, { hand: ['Zombified Assault'], heroes: [{ sup: ['Archer of Teocuilatl'] }, { name: eigen }] }, { phase: 3 });
      await klau(g, 1, 0, 1); g.on(/Quick Attack/, 'equip-1-0-0'); await g.play(0, 'Quick Attack'); r.push(g.ps[0].heroes.map(h => h.hp)); }
    return r;
  },
  // Learning: der freie Spell nach einem mit Silence negierten Spell ist der eine erlaubte weitere Spell; wer ihn ablehnt, darf noch einen anderen spielen
  learningSilence: async () => {
    const r = [], N = 'Refreshing Night', G = 'Graveyard Gathering';
    for (const ja of [true, false]) { const g = await game({ hand: ['Fire Bolts', N, G], deck: ['???, the Throne Robber'], heroes: [{ abil: [DM, MA, x3('Learning')] }, { abil: [SU], hp: 200 }] }, { hand: ['Silence'], heroes: [{ abil: [DE] }] }, { phase: 3 });
      g.on(/Learning/, ja ? G : 'no', { p: 0 }); g.on(/negated by Silence/, (ep, x) => ({ cardName: N, handIndex: x.ps[0].hand.indexOf(N), heroIdx: 1 }), { p: 0 });
      await g.play(0, 'Fire Bolts'); r.push([zahl(g, /negated by Silence/), g.ps[0].discardPile, g.ps[0].hand.includes(N)]); }
    return r;
  },
  // Old Couple: die Beschwörungssperre bleibt, auch wenn Off Duty die zweite Creature negiert
  oldCoupleSperre: async () => {
    const r = [], T = 'Aggressive Town Guard';
    for (const hand of [['Off Duty'], []]) { const g = await game({ hand: [T, 'Old Couple', BIRD], deck: ['Archer'], heroes: [{ abil: [SM] }, { abil: [SU] }] }, { hand, heroes: [{ abil: [DE] }] }, { phase: 2 });
      g.on(/Town Guard was activated. Activate Off/, 'no', { p: 1 }); await g.play(0, T); await g.phase(3); r.push([await g.play(0, BIRD, { hero: 1 }), g.sup(0).map(z => z[0]), g.ps[0].mainDeck.includes('Archer')]); }
    return r;
  },
  // Old Couple: beschwört ein übernommener Hero, beschwört derselbe Hero auch den Partner
  oldCoupleUebernommen: async () => {
    const r = [];
    for (const eigen of [{}, null]) { const g = await game({ hand: [BIRD, 'Old Couple'], deck: ['Archer'], heroes: [eigen, { abil: [SU] }] }, { heroes: [{ abil: [SM] }] }, { phase: 3 });
      await klau(g, 0, 1, 0); await g.play(0, BIRD, fremd(1)); const a = g.e.cardInstances.find(c => c.name === 'Archer'); r.push([g.ps.map(p => p.supportZones[0]), a?.controller, zahl(g, /Activate Old Couple/)]); }
    return r;
  },
  // Controlled Attack auf einen eigenen Hero, den der Gegner kontrolliert: seine Abilities und sein aktiver Effekt sind wirklich benutzbar
  controlledZurueck: async () => {
    const r = [], C = 'Controlled Attack', frei = g => g.state[0].freeActivatableAbilities.filter(a => a.heroIdx === 1).map(a => a.abilityName);
    for (const temporaer of [false, true]) { const g = await game({ hand: [C, BIRD, BIRD], heroes: [{ abil: [DE] }, { name: 'Cute Nerd Magenta', abil: [['Leadership'], ['Adventurousness']] }] }, { hand: [BIRD] }, { phase: 2 });
      if (temporaer) { g.ps[0].heroes[1].charmedBy = 1; g.ps[0].heroes[1].charmedFromOwner = 0; } else await klau(g, 1, 0, 1);
      const liste = () => [frei(g), g.state[0].activeHeroEffects.map(e => e.heroIdx)]; await g.settle();
      const vorher = [await g.freeAbility(0, 1, 0), await g.heroFx(0, 1)]; g.on(/Controlled Attack/, 'hero-0-1', { kind: 'target' }); await g.play(0, C);
      const gold = g.ps.map(p => p.gold); r.push([vorher, liste(), await g.freeAbility(0, 1, 0), await g.heroFx(0, 1), g.ps.map(p => p.hand.length), g.ps.map(p => p.discardPile.length)]);
      await g.phase(3); r.push([await g.ability(0, 1, 1), g.ps.map((p, i) => p.gold - gold[i]), g.gs.currentPhase]); }
    return r;
  },
  // Corpse Explosion: der Schaden einer Corpse Explosion, der wieder etwas besiegt, löst die nächste aus — bei Creatures wie bei Heroes
  corpseKette: async () => {
    const r = [], C = 'Corpse Explosion', EA = 'Elven Archer', abil = [DE, DM, MA];
    { const g = await game({ hand: [C, C], heroes: [{ abil, sup: [EA] }, { abil }] }, { heroes: [{ sup: [EA] }] }, { phase: 3 }); await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, g.inst(1, 0, 0), 999, 'destruction_spell', { sourceOwner: 0 })); r.push([zahl(g, /Activate Corpse/), g.ps[0].discardPile, g.ps.map(p => p.heroes.map(h => h.hp))]); }
    { const g = await game({ hand: [C, C], heroes: [{ abil }, { hp: 40 }] }, { heroes: [{ hp: 10 }] }, { phase: 3 }); await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, g.ps[1].heroes[0], 100, 'destruction_spell')); r.push([zahl(g, /Activate Corpse/), g.ps[0].discardPile, g.ps.map(p => p.heroes.map(h => h.hp))]); }
    return r;
  },
  // Trample Sounds in the Forest: der Gegner darf darauf reagieren wie auf jede Reaction aus der Hand
  trampleReaktion: async () => {
    const r = [], I = 'Arthor, Inheritor of the Barbarian Sword', T = 'Trample Sounds in the Forest';
    for (const c of ['', 'Silence', "The Master's Plan", 'Cute Camera', 'Reverse Trap']) { const falle = c === 'Reverse Trap', g = await game({ hand: [I, T, BIRD], heroes: [{ name: 'Arthor, the King of Blackport', abil: [SM, DM], sup: ['Legendary Sword of a Barbarian King', 'Summoning Circle'] }, { abil: [MA] }] }, { hand: c && !falle ? [c] : [], heroes: [{ abil: [DE, SU], sur: falle ? c : undefined }] }, { phase: 3 });
      g.on(/Inheritor.* was activated/, 'no', { p: 1 }); g.on(/Perform one free/, { cancelled: true }, { p: 0 }); await g.play(0, I); r.push([c, zahl(g, /Perform one free/), g.ps[0].discardPile]); }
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
