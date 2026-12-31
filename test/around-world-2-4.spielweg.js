'use strict';
// Hilfsprozess zu `around-world-2-4.test.js` (kein eigener Test): die leichten Fehler aus „Around the World 2" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const TF = { name: 'Tri Fecta, the Puppet Master', sup: ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'] }, TA = { name: 'Tri Ad, the Puppet Mistress', sup: ['Loving Puppet Pavi', 'Clever Puppet Saras', 'Lucky Puppet Laki'] };
const zahl = (g, re) => g.find(re).length;
const schaden = async (g, von, seite, hero, wieviel, x = {}) => { await g.run(g.e.actionDealDamage({ name: 'x', owner: von, heroIdx: 0 }, g.ps[seite].heroes[hero], wieviel, x.typ || 'other')); await g.settle(); };
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());

const SZENEN = {
  // Sculpture Guards: gegen Frost Breaker nicht aktivierbar (er taut zuerst auf); 179: bei Heat Wave nur für Ziele, die Schaden nehmen
  guards: async () => {
    const r = [];
    for (const [karte, st] of [['Frost Breaker', {}], ['Heat Wave', {}], ['Heat Wave', { burned: { appliedTurn: 2, permanent: true } }]]) {
      const g = await game({ hand: ['Sculpture Guards'], heroes: [{ st: { frozen: { appliedTurn: 1, duration: 9 }, ...st } }, { abil: [SU] }] }, { hand: [karte], heroes: [{ abil: [DE, DM, KF] }] }, { active: 1, phase: 3 });
      g.on(/Frost Breaker/, 'hero-0-0', { kind: 'target' }); await g.play(1, karte, { hero: 0 }); r.push([karte, zahl(g, /Sculpture Guards/), g.hp(0, 0)]);
    }
    return r;
  },
  // 145: Monkees „as an additional Action" werden nicht angeboten, wenn die Zahlung Kent überziehen (und damit alle Actions sperren) würde
  kent: async () => {
    const r = [];
    for (const gold of [1, 9]) { const g = await game({ hand: ['Criminal Monkee'], gold, heroes: [{ name: 'Kent, the Indebted Apprentice', abil: [SM, ['Alchemy', 'Alchemy']] }] }, {}, { phase: 2 }); g.ps[0].potionDeck = ['Potion of Confusion', 'Potion of Confusion'];
      await g.freeAbility(0, 0, 1); r.push([zahl(g, /Criminal/) > 0, g.ps[0].hand.includes('Criminal Monkee')]); }
    return r;
  },
  // 175: Race Boat Captain — Darion zahlt für ein Boot von der Hand die Hälfte von 4, für eins aus dem Deck die Hälfte des gedruckten Preises
  darion: async () => {
    const r = [];
    for (const wo of ['hand', 'deck']) { const g = await game({ gold: 30, [wo]: ['Crocodile Race Boat'], heroes: [{ name: 'Darion, the Blood-Crazy Groundskeeper', atk: 100, abil: [KF], sup: ['Race Boat Captain'] }] }, { heroes: [{}, {}, { hp: 50 }] }, { phase: 3 });
      g.on(/Quick Attack/, 'hero-1-2', { kind: 'target' }); g.on(/Darion/, 'Crocodile Race Boat', { kind: 'cardGallery' }); const v = g.ps[0].gold; await g.play(0, 'Quick Attack', { hero: 0 }); r.push(v - g.ps[0].gold); }
    return r;
  },
  // 186: Tempeluna — nach dem Anlegen einer Fee ist ihr Effekt diesen Zug grau
  tempeluna: async () => {
    const T = 'Tempeluna, the Convergence Fairy', g = await game({ hand: ['Jenny, the Class Fairy', 'Maya, the Nature Fairy'], heroes: [{ name: T }, {}, {}] }, {}, { phase: 2 });
    g.on(/Tempeluna/, 'Jenny, the Class Fairy', { kind: 'cardGallery' }); const a = await g.heroFx(0, 0); return [a, g.sup(0)[0][0], (g.state[0].activeHeroEffects || []).filter(x => x.heroIdx === 0).length];
  },
  // 142: Champion, the Eye of the Storm — mit Distracting Crystal auf der eigenen Hand fragt es nicht
  auge: async () => {
    const r = [];
    for (const kristall of [false, true]) { const g = await game({ hand: ['Bird', kristall ? 'Distracting Crystal' : 'Beer'], heroes: [{ name: 'Champion, the Eye of the Storm' }, {}] }, {}, { phase: 2 }); await schaden(g, 1, 0, 1, 100); r.push(zahl(g, /Champion/) > 0); }
    return r;
  },
  // 155/139/140/141/165/192: gesperrte Stapel (Knight of Kings [B]) — nichts anbieten, was nicht ausführbar ist
  kings: async () => {
    const KK = { heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'], abil: [DM] }], area: 'Board of Kings' }, r = [];
    { const g = await game({ hand: ['Perilous Journey'], deck: ['Champion, the Eye of the Storm', 'Bird'], heroes: [{ name: 'Champion, the Stormbringer', abil: [MA] }] }, KK, { phase: 3 }); r.push((g.state[0].blockedSpells || []).includes('Perilous Journey')); }
    { const g = await game({ discard: ['Bird'], heroes: [{ sup: ['Cardinal Beast Xuanwu'] }] }, KK, { phase: 2 }); r.push(g.state[0].activatableCreatures.map(x => x.canActivate)); }
    { const g = await game({ discard: ['Bird'], heroes: [{ abil: [['Summoning Magic']], sup: ['Undurdle'] }] }, KK, { phase: 2 }); await g.run(g.e.actionDestroyCard({ name: 'Fireball', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0), { sourceOwner: 1 })); await g.settle(); r.push([zahl(g, /Undurdle/), g.sup(0)[0][0]]); }
    { const g = await game({ discard: ['Mausoleum Worm'], heroes: [{ hp: 100 }, {}] }, { ...KK, hand: ['Icebolt'] }, { active: 1, phase: 3 }); g.on(/Icebolt/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Icebolt', { hero: 0 }); r.push([g.hp(0, 0), zahl(g, /Mausoleum/)]); }
    return r;
  },
  // 139: Xuanwu unter fremder Kontrolle benutzt die Ablage des Kontrolleurs
  xuanwu: async () => {
    const r = [];
    for (const [a, b] of [[['Bird'], []], [[], ['Bird']]]) { const g = await game({ discard: a }, { discard: b, heroes: [{ sup: ['Cardinal Beast Xuanwu'] }] }, { phase: 2 }); await klau(g, 0, 1, 0); r.push(g.state[0].activatableCreatures.map(x => x.canActivate)); }
    return r;
  },
  // 170: Perilous Journey macht auch einen schon liegenden Burn unheilbar
  burn: async () => {
    const EY = 'Champion, the Eye of the Storm', r = [];
    { const g = await game({ hand: ['Perilous Journey'], deck: [EY, 'Bird'], heroes: [{ name: 'Champion, the Stormbringer', abil: [MA], sup: ['Bird'] }, { sup: ['Bird'] }] }, {}, { phase: 3 }); const i = g.inst(0, 1, 0); await g.run(g.e.applyCreatureStatus(i, 'burned', { sourceOwner: 1, source: 'x' }));
      await g.run(require('../cards/effects/perilous-journey.js').onAscensionGrantUsed(g.e, 0)); await g.settle(); r.push(!!g.inst(0, 1, 0)?.counters.burnedUnhealable, !!g.inst(0, 0, 0)?.counters.burnedUnhealable); }
    return r;
  },
  // 137: Omikrons Illusion zählt mit dem Ende ihrer Negation als viertes Cardinal Beast
  omikron: async () => {
    const C = n => 'Cardinal Beast ' + n, g = await game({ heroes: [{ name: 'Omikron, the Faceless Illusionist', sup: [C('Baihu'), C('Qinglong'), ''] }, { sup: [C('Xuanwu')] }] }, {}, { phase: 2 }); g.on(/Omikron/, () => ({ cardName: C('Zhuque') })); await g.heroFx(0, 0);
    const a = !!g.gs.result; await g.end(); const b = !!g.gs.result; await g.end().catch(() => {}); return [a, b, g.gs.result?.winnerIdx ?? null];
  },
  // 138/152: Cardinal Beasts bleiben unbetroffen — Marken, Level, Demon Counter und max. HP
  cardinal: async () => {
    const B = 'Cardinal Beast Baihu', g = await game({ heroes: [{ sup: [B, 'Bird'] }] }, {}, { phase: 2 }), r = [];
    for (const s of [0, 1]) { const i = g.inst(0, 0, s); r.push([g.e.increaseMaxHp(i, 50, { source: 'Life Serum', sourceOwner: 0 }), g.e.kreaturUnbetroffen(i, 'Rocky Slime')]); await g.run(g.e.actionChangeLevel(i, 1, { source: 'Rocky Slime', sourceOwner: 0 })); r.push(i.counters.level || 0); }
    r.push(g.e.increaseMaxHp(g.inst(0, 0, 0), 20, { source: g.inst(0, 0, 0) })); return r;
  },
  // 158: Ghuanjun — die Zielwahl nennt den Schaden, den er wirklich verursacht
  ghuanjun: async () => {
    const g = await game({ hand: ['Heavy Hit'], heroes: [{ name: 'Ghuanjun, the Undead Martial Artist', abil: [KF] }] }, {}, { phase: 3 }); const v = g.hp(1, 0); g.on(/Heavy/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0 });
    return [/Deal (\d+)/.exec(g.find(/Heavy Hit/).find(p => p.kind === 'target').msg)?.[1], v - g.hp(1, 0)];
  },
  // 133: Bamboo Shield schützt keinen Hero, den der Gegner kontrolliert
  schild: async () => {
    const r = [];
    for (const weg of [false, true]) { const g = await game({ hand: ['Heavy Hit'], heroes: [{ abil: [KF] }] }, { hand: ['Bamboo Shield'], gold: 60 }, { phase: 3 }); if (weg) await klau(g, 0, 1, 1); g.on(/Heavy/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0 }); r.push(zahl(g, /Bamboo/)); }
    return r;
  },
  // 190: zwei Tushus — nur der vorgemerkte bekommt das Scroll Token
  tushu: async () => {
    const T = { name: 'Tushu, the Knowledge Keeper', abil: [DM, SU, MA] }, g = await game({ hand: ['Fireball'], heroes: [T, T] }, {}, { phase: 2 }); await g.heroFx(0, 1); await g.phase(3); g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); return [g.sup(0)[0][0], g.sup(0)[1][0]];
  },
  // 187/188: The Weather Orchestra — Artifacts mit Kosten 0 zählen mit; ein von Moana erwecktes Instrument ist wählbar
  orchester: async () => {
    const O = 'The Weather Orchestra', r = [];
    { const g = await game({ hand: [O, "Explosivo's Sword", 'Charm of Balance'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); await g.play(0, O, { hero: 0, slot: 0 }); r.push([0, 1].flatMap(s => g.sup(s).flat(2)).filter(Boolean).sort()); }
    { const g = await game({ hand: ['Rain Viola'], heroes: [{ sup: [O] }, { name: 'Tempeste Moana, the Rain Singer' }] }, {}, { phase: 2 }); await g.play(0, 'Rain Viola', { hero: 0, slot: 1 }); r.push(g.state[0].activatableCreatures.filter(x => x.cardName === O).map(x => x.canActivate), await g.creature(0, 0, 0), g.sup(0)[0][1]); }
    return r;
  },
  // 173/174: Prophecy of Tempeste — kein Angebot bei 0 Schaden; Zielzonen und Spielbarkeit nach Kontrolle
  prophecy: async () => {
    const P = 'Prophecy of Tempeste', r = [];
    for (const n of [80, 150]) { const g = await game({ heroes: [{ sup: [P] }, {}, { name: 'Tempeste, the Weather Fairy' }] }, {}, { phase: 2 }); await schaden(g, 1, 0, 1, n); r.push(zahl(g, /Prophecy/)); }
    { const g = await game({ hand: [P], heroes: [{ sup: [P] }, { abil: [DM, SU, MA] }] }, {}, { phase: 3 }); const a = Object.keys(g.state[0].attachmentHostTargets || {}); await klau(g, 1, 0, 0); r.push(a, Object.keys(g.state[0].attachmentHostTargets || {})); }
    return r;
  },
  // 148: Dance of the Flame Pillars in Runde 1 — nur das geschützte Ziel fällt weg
  ersteRunde: async () => {
    const D = 'Dance of the Flame Pillars', g = await game({ hand: [D], discard: ['Fireball', 'Icebolt'], heroes: [{ abil: [DM] }] }, {}, { first: true, phase: 3 }); g.on(/Flame/, ['hero-0-1', 'hero-1-0'], { kind: 'target' }); await g.play(0, D, { hero: 0 }); return [g.hp(0, 1), g.hp(1, 0)];
  },
  // 162: Looming Threat ist gesperrt, solange eine diesen Zug aufgedeckte Karte (Luna Kiai) in der Hand liegt
  looming: async () => {
    const g = await game({ hand: ['Looming Threat', 'Luna Kiai', 'Embodiment of Biseria'], heroes: [{ abil: [SM, DE, MA] }] }, {}, { phase: 2 }), sp = () => (g.state[0].blockedSpells || []).includes('Looming Threat');
    const a = sp(); const i = g.e.cardInstances.find(c => c.zone === 'hand' && c.owner === 0 && c.name === 'Luna Kiai'); i.counters._revealedThisTurn = true; await g.settle(); await g.phase(3); return [a, sp()];
  },
  // 159: Idej Sword - Muras — nach einer Attack auf anderem Weg steht keine Zusatzaktion mehr da
  muras: async () => {
    const g = await game({ hand: ['Attack', 'Attack', 'Idej Sword - Muras'], gold: 40, heroes: [{ name: 'Idej Lord Todugawin', abil: [KF] }] }, {}, { phase: 3 }); g.on(/^Attack/, 'hero-1-0', { kind: 'target', always: true }); const a = await g.play(0, 'Attack', { hero: 0 }); const b = await g.play(0, 'Idej Sword - Muras', { hero: 0, slot: 0 }); return [a, b, (g.state[0].additionalActions || []).length];
  },
  // 160: Idej Sword - Onima — nach Kontrolle: mein Hero beim Gegner löst aus, sein Hero bei mir nicht
  onima: async () => {
    const L = { name: 'Idej Lord Todugawin', abil: [KF], sup: ['Idej Sword - Onima'] }, r = [];
    { const g = await game({ hand: ['Attack'], heroes: [L, { abil: [['Luck'], ['Wealth'], ['Training']] }] }, {}, { phase: 2 }); await klau(g, 1, 0, 1); await g.phase(3); g.on(/^Attack/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push(g.find(/Onima/).map(p => p.pi), g.ps[0].abilityZones[1].flat()); }
    { const g = await game({ hand: ['Attack'], heroes: [L] }, { heroes: [{}, { abil: [['Luck'], ['Wealth'], ['Training']] }] }, { phase: 2 }); await klau(g, 0, 1, 1); await g.phase(3); g.on(/^Attack/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push(zahl(g, /Onima/)); }
    return r;
  },
  // 177: Off Duty mischt auch eine als Reaktion beschworene Creature (Courtly Kirin) ins Deck
  offduty: async () => {
    const K = 'Rebelliokai Courtly Kirin', g = await game({ hand: [K, 'Rebelliokai Timid Tanuki'], heroes: [{ abil: [SM] }] }, { hand: ['Off Duty', 'Bird'], deck: ['Alchemy'], heroes: [{ name: 'Cute Nerd Magenta', abil: [DE] }] }, { active: 1, phase: 2 });
    g.on(/Kirin/, { confirmed: true }, { p: 0 }); g.on(/Off Duty/, { confirmed: true }, { p: 1 }); await g.heroFx(1, 0); return [g.ps[0].mainDeck.includes(K), g.ps[0].discardPile.includes(K), g.sup(0).flat(2).includes(K)];
  },
  // 178: Reunion ist gesperrt ohne Creature im Stapel, ohne freie Zone oder unter einer Beschwörungssperre
  reunion: async () => {
    const r = [], v = ['Jungle Wall', 'Jungle Wall', 'Jungle Wall'];
    for (const [d, sup, sperre] of [[['Bird'], []], [['Fireball'], []], [['Bird'], v], [['Bird'], [], true]]) { const g = await game({ hand: ['Reunion'], discard: d, heroes: [{ abil: [SU], sup }, { sup }, { sup }] }, {}, { phase: 2 }); if (sperre) g.ps[0].summonLocked = true; await g.phase(3); r.push((g.state[0].blockedSpells || []).includes('Reunion')); }
    return r;
  },
  // 176: Backup Bakus fragt unter Siege nicht (die Karte käme nicht aus der Ablage)
  bakus: async () => {
    const r = [];
    for (const siege of [false, true]) { const g = await game({ hand: ['Rebelliokai Timid Tanuki'], discard: ['Rebelliokai Backup Bakus'], heroes: [{ name: 'Cute Nerd Magenta', abil: [DE] }] }, { heroes: [{ sup: siege ? ['Siege'] : [] }] }, { phase: 2 }); g.on(/Magenta/, () => ({ cardName: 'Rebelliokai Timid Tanuki', handIndex: g.ps[0].hand.indexOf('Rebelliokai Timid Tanuki') }), { kind: 'forceDiscard' }); await g.heroFx(0, 0); r.push(zahl(g, /Bakus/)); }
    return r;
  },
  // 194: Yukana wirkt die geprüfte Kopie (Stufe 2), nicht die auf 0 gesenkte
  yukana: async () => {
    const g = await game({ hand: ['Divine Gift of Magic', 'Icebolt', 'Icebolt', ...Array(6).fill('Bird')], heroes: [{ name: 'Yukana, the Scholar on the Run', abil: [x3('Wisdom')] }, { abil: [MA] }] }, {}, { phase: 2 }); g.on(/Divine Gift/, { handIndex: 1, cardName: 'Icebolt' }); await g.play(0, 'Divine Gift of Magic', { hero: 1 }); await g.heroFx(0, 0); return zahl(g, /Wisdom Cost/);
  },
  // 153: Dream World Switcheroo wird bei Anhang-Spells nicht angeboten
  switcheroo: async () => {
    const r = [];
    for (const k of ['Decisive Defeat', 'Icebolt']) { const g = await game({ hand: ['Dream World Switcheroo'], heroes: [{}, { abil: [MA], sup: ['Goff, the Burnbringer'] }] }, { hand: [k], heroes: [{ abil: [DE, DM, MA] }] }, { active: 1, phase: 3 }); const i = g.inst(0, 1, 0); Object.assign(i.counters, { attachedHero: require('../cards/effects/goff-the-burnbringer.js').attachableHeroes[0], attachedHeroOwner: 0, maxHp: 250, currentHp: 250 }); await g.settle(); g.on(/./, 'hero-0-0', { p: 1, kind: 'target' }); await g.play(1, k, { hero: 0 }); r.push(zahl(g, /Switcheroo/)); }
    return r;
  },
  // 184: Vullary bietet unter Grinning Cat keine andere Creature an
  vullary: async () => {
    const V = 'Unsettling Opportunist Vullary', r = [];
    for (const hand of [['Bird'], ['Grinning Cat', 'Bird']]) { const g = await game({ hand, heroes: [{ abil: [SM], sup: [V] }] }, {}, { phase: 2 }); Object.assign(g.inst(0, 0, 0).counters, { attachedHero: 'Cute Princess Mary', attachedHeroOwner: 0, maxHp: 220, currentHp: 220 }); await g.settle(); await g.creature(0, 0, 0); r.push((g.find(/Vullary/).find(p => p.kind === 'cardGallery')?.ep.cards || []).map(c => c.name || c)); }
    return r;
  },
  // 182: Smugbeths geliehene Abilities ruhen, wenn sein Hero Webbed ist
  smugbeth: async () => {
    const g = await game({ heroes: [{ sup: ['Smugbeth, the Rebel of no Rules'] }] }, { heroes: [{ abil: [['Trade']] }] }, { phase: 2 }), n = () => (g.state[0].freeActivatableAbilities || []).filter(a => a.borrowedFromOwner === 1).length;
    Object.assign(g.inst(0, 0, 0).counters, { attachedHero: 'Lizbeth, the Reaper of the Light', attachedHeroOwner: 0, maxHp: 300, currentHp: 300 }); await g.settle();
    const a = n(); await g.run(g.e.addHeroStatus(0, 0, 'webbed', { appliedBy: 1, source: 'x' })); await g.settle(); return [a, n()];
  },
  // 168: Colored Snow fragt bei leerem Potion Deck nicht
  schnee: async () => {
    const r = [];
    for (const voll of [true, false]) { const g = await game({ hand: ['Snow Cannon'], gold: 30, heroes: [{ sup: ['Mischief Militia - Colored Snow'] }] }, {}, { phase: 2 }); g.ps[0].potionDeck = voll ? ['Beer'] : []; g.on(/Snow Cannon/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Snow Cannon'); r.push(zahl(g, /Colored Snow/)); }
    return r;
  },
  // 167/166: Chilly Wizard — bei vollen eigenen Zonen direkt zum Gegner; Mischief Invasion bietet auch gegnerische Zonen an
  wizard: async () => {
    const W = 'Mischief Militia - Chilly Wizard', v = ['Bird', 'Bird', 'Bird'], r = [];
    { const g = await game({ hand: [W], heroes: [{ abil: [SM, DE], sup: v }, { sup: v }, { sup: v }] }, {}, { phase: 2 }); r.push((g.state[0].heroPlayableCards.own[0] || []).includes(W), (g.state[0].crossSidePlayableCards || []).includes(W), (g.state[0].selbstPlatzierendCards || []).includes(W));
      g.gs._chillyWizardHint = { 0: { ownerIdx: 1, heroIdx: 1, slotIdx: 2 } }; await g.play(0, W, { hero: 0, slot: 0 }); const i = g.inst(1, 1, 2); r.push([i?.name, i?.controller, i?.originalOwner], g.sup(0)[0]); }
    { const g = await game({ hand: ['Mischief Invasion', W], heroes: [{ abil: [SM, DE] }] }, { heroes: [{ st: { frozen: { appliedTurn: 4, duration: 3 } } }] }, { phase: 3 }); g.on(/Invasion/, ep => ({ selectedCards: ep.eligibleIndices.slice(0, 1).map(i => ({ handIndex: i, cardName: g.ps[0].hand[i] })) }), { kind: 'handPick' });
      g.on(/Invasion/, { owner: 1, heroIdx: 1, slotIdx: 1 }, { kind: 'zonePick' }); await g.play(0, 'Mischief Invasion', { hero: 0 }); r.push(g.inst(1, 1, 1)?.name, g.inst(1, 1, 1)?.controller, g.sup(0)[0]); }
    return r;
  },
  // 157: ein erneuerter Freeze zählt weiter als „already Frozen during your last turn"
  erneuert: async () => {
    const g = await game({}, { heroes: [{ st: { frozen: { appliedTurn: 5, appliedBy: 0, duration: 9 } } }] }, { phase: 2 }), h = g.ps[1].heroes[0]; await g.end(); await g.end(); const a = g.e.statusSeitLetztemEigenenZug(h, 'frozen', 0); await g.run(g.e.addHeroStatus(1, 0, 'frozen', { appliedBy: 0, source: 'Cold Coffin', duration: 9999, renew: true })); return [a, h.statuses.frozen.duration, g.e.statusSeitLetztemEigenenZug(h, 'frozen', 0)];
  },
  // 193: Weapon Unleashing — das Abzeichen „Second Action" endet mit dem Zug
  abzeichen: async () => {
    const g = await game({ hand: ['Weapon Unleashing'], discard: Array(6).fill('Quick Attack'), heroes: [{ abil: [KF, DM, MA] }] }, {}, { phase: 2 }); const a = await g.play(0, 'Weapon Unleashing', { hero: 0 }); const b = !!g.ps[0].heroes[0].buffs?.second_action_grant; await g.end(); return [a, b, !!g.ps[0].heroes[0].buffs?.second_action_grant];
  },
  // 146/147: Cute Spider — reine Kettenreaktionen bietet sie nicht an; bei mehreren möglichen Heroes wählt der Spieler
  spinne: async () => {
    const r = [];
    for (const k of ['Reverse Trap', 'Lunar Eclipse', 'Mountain Tear River']) { const g = await game({ hand: [k], heroes: [{ abil: [['Inventing'], ['Destruction Magic'], MA], sup: ['Cute Spider', 'Lunatic Cycle - New Moon'] }, { abil: [DM, DE] }] }, {}, { phase: 2 }); g.on(/Inventing/, () => ({ cardName: k, handIndex: g.ps[0].hand.indexOf(k) }), { p: 0 }); g.on(/Cute Spider/, 'hero-0-1', { kind: 'target' }); await g.freeAbility(0, 0, 0); r.push([k, zahl(g, /Cute Spider/), g.prompts.filter(p => p.kind === 'target').map(p => (p.ids || []).join().slice(0, 17))]); }
    return r;
  },
  // 131: Acid Rain — ein negierter Spell ist der erste des Zuges: er löst aus, der nächste nicht mehr
  acid: async () => {
    const r = [], n = g => zahl(g, /Acid Rain/);
    for (const k of ["The Master's Plan", 'Silence', null]) {
      const g = await game({ hand: ['Fireball', 'Market Crash', 'Bird', 'Bird', 'Bird', 'Bird'], heroes: [{ abil: [DM, DE, MA] }] }, { area: 'Acid Rain', hand: k ? [k] : [], heroes: [{ abil: [DE, MA, SU] }] }, { phase: 3 });
      g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); const a = [n(g), g.ps[0].deletedPile.length, g.hp(1, 0)]; await g.play(0, 'Market Crash', { hero: 0 }).catch(() => {}); r.push([k, ...a, n(g)]);
    }
    return r;
  },
  // 191: Tushu — ein negierter Normal Spell verbraucht die Vormerkung
  tushuNegiert: async () => {
    const r = [];
    for (const k of ["The Master's Plan", null]) {
      const g = await game({ hand: ['Fireball', 'Market Crash'], heroes: [{ name: 'Tushu, the Knowledge Keeper', abil: [DM, SU, MA] }] }, { hand: k ? [k] : [], heroes: [{ abil: [DE] }] }, { phase: 2 }); await g.heroFx(0, 0); await g.phase(3);
      g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push([k, g.sup(0)[0][0], !!g.ps[0]._tushuScroll]);
    }
    return r;
  },
  // 185: Taio, the Sun Fencer behält seine ATK je Artifact, auch wenn er negiert ist (wie Mecha Pilot Heinz seine HP)
  taio: async () => {
    const g = await game({ hand: ['The Sun Sword'], gold: 60, heroes: [{ name: 'Taio, the Sun Fencer' }] }, {}, { phase: 2 }); await g.play(0, 'The Sun Sword', { hero: 0, slot: 0 }); const a = g.ps[0].heroes[0].atk;
    await g.run(g.e.addHeroStatus(0, 0, 'negated', { appliedBy: 1, source: 'x' })); await g.settle(); return [a, g.ps[0].heroes[0].atk, !!g.ps[0].heroes[0].statuses.negated];
  },
  // Luck, Liquid Luck, Great Vanguard Demon: eine negierte Karte zählt als gespielt — jede Kartenart genau einmal, ob negiert oder nicht
  luckNegiert: async () => {
    const r = [], MP = "The Master's Plan";
    for (const [k, n] of [['Fireball', MP], ['Fireball', 'MOE Shield'], ['Quick Attack', MP], ['Bird', MP], ['Bird', 'Off Duty'], ['Beer', MP], ['Snow Cannon', MP], ['Jungle Wall', MP], ['Toughness', MP], ['Fireball', null], ['Bird', null], ['Beer', null]]) {
      const g = await game({ hand: [k], gold: 60, heroes: [{ abil: [DM, KF, SM] }, { st: k === 'Beer' ? { poisoned: { appliedTurn: 3, appliedBy: 1, stacks: 1 } } : null }] }, { hand: n ? [n] : [], gold: 60, heroes: [{ abil: [DE, MA, SU] }, { abil: [['Luck']] }] }, { phase: ['Fireball', 'Quick Attack', 'Bird'].includes(k) ? 3 : 2 });
      Object.assign(g.e.cardInstances.find(c => c.name === 'Luck').counters, { luckTarget: k, luckLevel: 1, luckOwner: 1 });
      g.on(/^(Snow Cannon|Fireball|Quick Attack)/, 'hero-1-0', { kind: 'target' }); await g.play(0, k, { hero: k === 'Toughness' ? 1 : 0, slot: 0 });
      r.push([k, n, g.log().filter(l => l.type === 'luck_trigger').length, g.log().some(l => l.type === 'card_negated' || l.type === 'moe_shield_negate')]);
    }
    return r;
  },
  // Luck, Great Vanguard Demon: negierte Reactions und Surprises zählen genau einmal als gespielt (Demon: nur eigene Reaction-Attacks, -Spells und -Creatures)
  luckReaction: async () => {
    const r = [];
    for (const [k, R, n] of [['Fireball', 'MOE Shield', 'Front Soldier'], ['Fireball', 'MOE Shield', "The Master's Plan"], ['Fireball', 'Silence', 'Front Soldier'], ['Bird', 'Off Duty', 'Silence'], ['Fireball', 'Explosive Drone', 'Reverse Trap'], ['Fireball', 'Frost Rune', 'Front Soldier'], ['Quick Attack', 'Cloud in a Bottle', "The Master's Plan"], ['Fireball', 'MOE Shield', null]]) {
      const g = await game({ hand: ['Great Vanguard Demon', ...(R === 'Frost Rune' ? [] : [R])], gold: 60, heroes: [{ hp: R === 'Explosive Drone' ? 100 : 400, abil: [DE, SM, SU], ...(R === 'Frost Rune' ? { sur: R } : {}) }, {}] },
        { hand: [k, ...(n && n !== 'Reverse Trap' ? [n] : [])], gold: 60, heroes: [{ abil: [DM, KF, SM] }, { abil: [DE, ['Luck'], ['Summoning Magic']], ...(n === 'Reverse Trap' ? { sur: n } : {}) }] }, { active: 1, phase: 3 });
      Object.assign(g.e.cardInstances.find(c => c.name === 'Luck').counters, { luckTarget: R, luckLevel: 1, luckOwner: 1 }); g.on(/^(Fireball|Quick Attack)/, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(1, k, { hero: 0, slot: 0 });
      r.push([R, n, g.log().filter(l => l.type === 'luck_trigger').length, Object.values(g.ps[0]._handLevelOffsetsTransient || {})[0] || 0, zahl(g, new RegExp(n || '^$')) > 0]);
    }
    return r;
  },
  // Liquid Luck: der vorhergesagte Spell zählt auch, wenn er negiert wird
  liquidLuck: async () => {
    const g = await game({ hand: ['Liquid Luck', "The Master's Plan"], deck: ['Tea', 'Heal'], heroes: [{ abil: [DE] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { phase: 2 }); g.on(/Liquid Luck/, { cardName: 'Fireball' }, { kind: 'cardNamePicker' }); g.on(/Liquid Luck/, 'Tea', { kind: 'cardGallery' });
    await g.play(0, 'Liquid Luck'); await g.end(); await g.phase(3); g.on(/Fireball/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); return [g.ps[0].hand.includes('Tea'), g.log().filter(l => l.type === 'liquid_luck_trigger').length];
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
