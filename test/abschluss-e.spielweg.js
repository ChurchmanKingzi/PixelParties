'use strict';
// Hilfsprozess zu `abschluss-e.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Eine negierte Aktion zählt als ausgeführt: The Master's Key bleibt danach unspielbar, Off with His Head! ist nicht mehr „the only Action", Tengu Windstorm nicht mehr die erste
  negierteAktion: async () => {
    const r = [];
    for (const [karte, neg, phase] of [['Fireball', 'Silence', 3], [BIRD, 'Off Duty', 3], ['Market Crash', 'Silence', 2], ['Rap Harpyformer', 'Off Duty', 2], [null, null, 2]]) {
      const g = await game({ hand: [...(karte ? [karte] : []), "The Master's Key", 'Tengu Windstorm', 'Gigantisaur Triceras'], discard: ['Rebelliokai Terror Tengu'], gold: 60, heroes: [{ abil: [SM, DE, DM] }, { abil: [SU] }] }, { hand: neg ? [neg] : [], heroes: [{ abil: [DE, MA], sup: [BIRD] }] }, { phase });
      g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true });
      if (karte) await g.play(0, karte, { hero: karte === 'Market Crash' ? 1 : 0 }); if (g.gs.currentPhase === 3) await g.phase(4);
      r.push([karte, neg && g.ps[1].hand.length, g.e.zugHatAktion(0), !(g.state[0].unactivatableArtifacts || []).includes("The Master's Key"), g.state[0].heroPlayableCards.own[0].includes('Tengu Windstorm')]); }
    return r;
  },
  // The Cosmic Depths: unter der Beschwörungssperre von Lone Survivor gesperrt; mit Grinning Cat auf der Hand lässt sich nur sie selbst zurückmischen und suchen; die Beschwörung zählt als Aktion (The Master's Key ist danach grau)
  tiefen: async () => {
    const r = [], CD = 'The Cosmic Depths';
    for (const [m, hand, neg] of [['frei', []], ['negiert', [], 'Off Duty'], ['Lone Survivor', ['Lone Survivor']], ['Cat', ['Grinning Cat']]]) {
      const g = await game({ hand: ['Fireball', "The Master's Key", 'Gigantisaur Triceras', ...hand], area: CD, gold: 60, deck: ['Skeleton Archer'], discard: m === 'Lone Survivor' ? [BIRD] : [], heroes: [{ abil: [SM, SU, DE] }] }, { hand: neg ? [neg] : [], heroes: [{ abil: [DE] }] }, { phase: 2 });
      if (m === 'Lone Survivor') await g.play(0, m, { hero: 0 });
      r.push([m, await g.area(0, 0, CD), g.sup(0)[0][0], g.ps[0].hand.includes('Fireball'), g.ps[0]._actionsPlayedThisTurn || 0, !(g.state[0].unactivatableArtifacts || []).includes("The Master's Key")]); }
    return r;
  },
  // Elven Rider kommt über keinen fremden Effekt: Necromancy, Old Couple, Soul Shard Ka und Khet und The Cosmic Depths bieten ihn nicht an
  reiter: async () => {
    const r = [], R = 'Elven Rider', NE = x3('Necromancy');
    for (const [m, a] of [['Necromancy', { discard: [R], abil: [SM, NE] }], ['Old Couple', { hand: ['Psychic Scout', 'Old Couple'], deck: [R], abil: [SM, SU], phase: 3 }], ['Ka', { discard: ['Soul Shard Ka'], deck: [R], abil: [SM, NE] }], ['Khet', { discard: ['Soul Shard Khet', R], abil: [SM, NE] }], ['The Cosmic Depths', { hand: ['Fireball'], deck: [R], area: 'The Cosmic Depths', abil: [SM] }]]) {
      const { abil, phase = 2, ...p } = a, g = await game({ ...p, heroes: [{ abil }] }, {}, { phase });
      if (m === 'Khet') g.on(/Necromancy/, 'Soul Shard Khet', { kind: 'cardGallery' });
      if (m === 'Old Couple') await g.play(0, 'Psychic Scout', { hero: 0 }); else if (p.area) await g.area(0, 0, p.area); else await g.freeAbility(0, 0, 1);
      r.push([m, g.sup(0)[0], g.sup(0).flat().includes(R)]); }
    return r;
  },
  // Cooldin: nach einer Trial-Karte kein weiterer Attack oder Spell, also auch keine Area; sonst zählt die Area als Aktion
  cooldin: async () => {
    const r = [];
    for (const t of [0, 1]) { const g = await game({ hand: ['Trial of Knowledge', "The Master's Key"], deck: ['Dark Ocean'], heroes: [{ name: 'Cooldin, King of Coolness', abil: [SM], sup: ['Tuscan Prisoner'] }, { abil: [MA] }] }, {}, { phase: 3 });
      if (t) await g.play(0, 'Trial of Knowledge', { hero: 1 }); else await g.phase(4);
      r.push([t, await g.heroFx(0, 0), g.gs.areaZones[0], g.gs.activePlayer, g.ps[0]._actionsPlayedThisTurn || 0]); }
    return r;
  },
  // Flame Avalanche, Future Tech Organnon, Armageddon und Last Resort: die Schadenssperre gilt schon während des eigenen Schlags — Crocodile Race Boat bringt keinen zweiten Schadens-Spell mehr durch
  sperrSchlag: async () => {
    const r = [];
    for (const k of ['Flame Avalanche', 'Future Tech Organnon', 'Armageddon', 'Last Resort', 'Boiling Oil']) {
      const g = await game({ hand: [k, 'Fireball'], discard: Array(5).fill('Future Tech Organnon'), heroes: [{ hp: 100, maxHp: 400, abil: [DM, x3('Inventing')], sup: ['Crocodile Race Boat', BIRD, BIRD] }] }, { heroes: [{ hp: 40, sup: ['Cute Bird', 'Cute Bird', 'Cute Bird'] }] }, { phase: 3 });
      sofort(g, 'Fireball'); g.on(/Fireball/, 'hero-1-1', { kind: 'target' }); g.on(/Last Resort/, 'hero-1-0', { kind: 'target' });
      await g.play(0, k, { hero: 0 }); r.push([k, zahl(g, /Race Boat/), g.log(/immediate_action/).length, [0, 1, 2].map(i => g.hp(1, i)), g.ps[0].damageLocked]); }
    return r;
  },
  // Grave Worm und Cute Dog kommen „as an additional Action": unter Aktionssperren (Kent, Duigno, Mission ohne Ladung) keine Frage; Grave Worms Beschwörung zählt als Aktion
  wurmUndHund: async () => {
    const r = [];
    for (const k of ['Grave Worm', 'Cute Dog']) for (const m of ['frei', 'aktion', 'duigno', 'mission']) {
      const wurm = k === 'Grave Worm', g = await game({ hand: wurm ? [] : ['Staff of Uncontrollable Destruction', k], discard: wurm ? [k] : [], gold: 40, heroes: [{ name: 'Teocuilatl, the Embodiment of Gods', abil: [SM], sup: [BIRD] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 2 });
      if (m === 'aktion') g.ps[0].actionLocked = true; if (m === 'duigno') g.ps[0]._additionalActionsLockedTurn = g.gs.turn; if (m === 'mission') { g.ps[0]._missionLockTurn = g.gs.turn; g.ps[0]._missionCharges = 0; }
      if (wurm) await g.heroFx(0, 0); else await g.play(0, 'Staff of Uncontrollable Destruction');
      r.push([k, m, zahl(g, new RegExp(k)) > 0, g.sup(0).flat().includes(k), g.ps[0]._actionsPlayedThisTurn || 0]); }
    return r;
  },
  // Cute Dog, Mean Cute Cat und Cute Familiar fragen unter einer Ablage-Sperre (Knight of Kings [B]) nicht mehr, ob sie aus der Ablage kommen sollen
  hundSperre: async () => {
    const r = [];
    for (const k of ['Cute Dog', 'Mean Cute Cat', 'Cute Familiar']) for (const kok of [0, 1]) {
      const g = await game({ hand: ['Skeleton Mage', k], heroes: [{ abil: [SM], sup: ['Skeleton Mage'] }] }, kok ? { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] } : {}, { phase: 2 });
      g.on(/Skeleton Mage/, (ep) => ({ cardName: k, handIndex: g.ps[0].hand.indexOf(k) }), { kind: 'forceDiscard' });
      await g.creature(0, 0, 0); r.push([k, kok, zahl(g, /Immediately summon/), g.sup(0).flat().includes(k)]); }
    return r;
  },
  // Erste-Runden-Immunität: der Geschützte sucht nicht für Pillar of Light (die dann die Action kostet), zieht nicht für The Sacred Jewel, und Mass Routing lässt seine Creatures stehen
  ersteRunde: async () => {
    const r = [];
    for (const k of ['Pillar of Light', 'The Sacred Jewel', 'Mass Routing']) {
      const g = await game({ hand: [k], heroes: [{ abil: [MA, DE, SM] }] }, { hand: [BIRD], deck: ['Fireball'], heroes: [{ sup: ['Traveler from the Future'] }] }, { first: true, phase: k === 'The Sacred Jewel' ? 2 : 3 });
      g.on(/Pillar/, { cardName: 'Fireball' }, { kind: 'cardNamePicker' }); const a = [g.ps[0].hand.length, g.ps[1].hand.length, g.ps[1].mainDeck.length], ok = await g.play(0, k, { hero: 0 });
      r.push([k, ok, g.ps[0].hand.length - a[0], g.ps[1].hand.length - a[1], g.ps[1].mainDeck.length - a[2], g.sup(1)[0][0], g.gs.currentPhase]); }
    return r;
  },
  // Wirkungslose Karten sind grau: Secret Spell Book unter Ziehsperre, Spider Dance ohne „Spider" und Thebinxan War Counselor unter Knight of Kings [B] bzw. Siege, Pyramid of Schemers und The Root of all Evil unter Ablage-Sperren
  sperrenGrau: async () => {
    const r = [], KOK = { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] };
    for (const zu of [0, 1]) { const g = await game({ hand: ['Secret Spell Book', 'The Sacred Jewel'], gold: 20 }, {}, { phase: 2 }); if (zu) await g.play(0, 'The Sacred Jewel'); r.push(['Buch', zu, await g.play(0, 'Secret Spell Book')]); }
    for (const [zu, hand] of [[0, []], [1, []], [1, ['Baby Spider']]]) { const g = await game({ hand: ['Spider Dance', ...hand], deck: ['Booby Trap'], heroes: [{ abil: [MA, SM], sup: ['Baby Spider'] }] }, zu ? KOK : {}, { phase: 3 }); r.push(['Tanz', zu, hand.length, await g.play(0, 'Spider Dance', { hero: 0 })]); }
    for (const zu of [0, KOK, { heroes: [{ sup: ['Siege'] }] }]) { const g = await game({ deck: ['Pocket Catapult'], heroes: [{ abil: [SM], sup: ['Thebinxan War Counselor'] }] }, zu || {}, { phase: 2 }); r.push(['Counselor', !!zu, await g.creature(0, 0, 0), g.prompts.filter(p => p.pi === 1).length > 0, g.hp(1, 0)]); }
    for (const [zu, stab] of [[0, 0], [KOK, 0], [0, 1]]) for (const k of ['Pyramid of Schemers', 'The Root of all Evil']) {
      const pyr = k[0] === 'P', g = await game({ hand: stab ? ['Staff of the Teleporter'] : [], discard: [BIRD], gold: 40, ...(pyr ? { area: k } : {}), heroes: [{ abil: [SM], sup: pyr ? [] : [k] }] }, zu || {}, { phase: 2 }); if (stab) await g.play(0, 'Staff of the Teleporter');
      const n = g.prompts.length; r.push([k, !!zu, stab, pyr ? await g.area(0, 0, k) : await g.creature(0, 0, 0), g.prompts.length - n]); }
    return r;
  },
  // Grinning Cat auf der Hand: auch Sofortaktionen (Coffee, Loving Puppet Pavi) bieten nur noch Grinning Cat an
  grinsen: async () => {
    const r = [];
    for (const m of ['Coffee', 'Loving Puppet Pavi']) for (const cat of [[], ['Grinning Cat']]) {
      const g = await game({ hand: [BIRD, 'Skeleton Archer', ...cat, ...(m[0] === 'C' ? [m] : [])], gold: 30, heroes: [{ abil: [SM], sup: m[0] === 'L' ? [m] : [], ...(m[0] === 'C' ? { st: { burned: { appliedTurn: 3, appliedBy: 1 } } } : {}) }] }, {}, { phase: 2 }); let z = null;
      g.on(/./, (ep) => { z = z || [...ep.eligibleCards].filter(n => n !== 'Quick Attack').sort(); return { cancelled: true }; }, { kind: 'heroAction', always: true });
      if (m[0] === 'C') { g.on(/Coffee/, ['hero-0-0'], { kind: 'target' }); await g.play(0, m); } else await g.creature(0, 0, 0); r.push([m, cat.length, z]); }
    return r;
  },
  // Calamitusk: gebunden (Skeleton Death Knight) kann er nicht „with this Hero" beschwören — der Effekt ist grau
  calamitusk: async () => {
    const r = [];
    for (const bound of [0, 1]) { const g = await game({ hand: ['Chaorc Corpse Cannibal'], heroes: [{ name: 'Calamitusk, the Chaorc War Chief', abil: [SM], sup: [BIRD], st: bound ? { bound: { duration: 1 } } : undefined }] }, {}, { phase: 2 });
      r.push([bound, await g.heroFx(0, 0), g.sup(0)[0]]); }
    return r;
  },
  // Marianne (True Form, Golden Apple) und Cute Crown: kommt der Hero erst mitten im Zug unter meine Kontrolle, gibt es die Zusatz-Beschwörung noch in diesem Zug, genau einmal
  marianne: async () => {
    const r = [], M = 'Marianne, the Cocky Caretaker';
    { const g = await game({ hand: ['True Form', M, BIRD, BIRD], heroes: [{ abil: [SM, MA] }] }, {}, { phase: 2 }); g.on(/True Form/, (ep) => ep.type === 'cardGallery' ? { cardName: M, source: 'hand' } : { cardName: M, handIndex: g.ps[0].hand.indexOf(M) }, { always: true });
      await g.play(0, 'True Form'); r.push([g.ps[0].heroes[0].name, await g.play(0, BIRD, { slot: 0 }), await g.play(0, BIRD, { slot: 1 }), g.sup(0)[0]]); }
    for (const [name, sup, k] of [[M, [], BIRD], [undefined, ['Cute Crown'], 'Cute Bird']]) { const g = await game({ hand: ['Golden Apple', k, k], gold: 40 }, { heroes: [{ name, sup, abil: [SM] }] }, { phase: 2 }); g.on(/Golden Apple/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Golden Apple'); r.push([sup[0] || name, await g.play(0, k, { ...fremd(1), slot: 1 }), await g.play(0, k, { ...fremd(1), slot: 2 }), g.sup(1)[0]]); }
    return r;
  },
  // Gewonnene Heldeneffekte (Dangerous Knowledge) wirken wie die eigenen: Zhigao, Tazune, Thorad, Chuck the Storyteller, Waflav, Tsu'Ki, Bakhm, Sparrow, Cool Birthday Girl Monia, Quetzahuitl und Champion the Eye of the Storm; Taio gibt ohne Artifact keine ATK
  gewonnen: async () => {
    const r = [], TK = require('../data/cards.json').find(c => /^Tsu'Ki/.test(c.name)).name;
    const mit = async (X, hand = [], p0 = {}) => { const { abil = [], sur, ...x } = p0;
      const g = await game({ hand: ['Dangerous Knowledge', ...hand], gold: 40, ...x, heroes: [{ hp: 400, maxHp: 400, atk: 60, abil: [DM, ['Decay Magic'], ...(abil.length ? abil : [['Magic Arts', 'Magic Arts']])], sur }] }, { hand: ['Fireball'], heroes: [{ name: X }, { abil: [DM] }] }, { phase: 2, def: 'yes' });
      g.on(/Dangerous Knowledge/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Dangerous Knowledge', { hero: 0 }); if (!g.ps[0].heroes[0].gainedEffectNames?.includes(X)) r.push(['nicht gewonnen', X]); g.on(/./, 'hero-1-1', { p: 0, kind: 'target', always: true }); g.on(/./, 'hero-0-0', { p: 1, kind: 'target', always: true }); return g; };
    const spiel = async (X, karte, p0) => { const g = await mit(X, [karte, karte], p0); await g.phase(3); const h = g.hp(1, 1), n = g.ps[0].hand.length, a = await g.play(0, karte, { hero: 0 }); return { g, dmg: h - g.hp(1, 1), hand: g.ps[0].hand.length - n, phase: g.gs.currentPhase, a }; };
    { const { g, phase } = await spiel('Zhigao, the Heavenly Emperor', 'Fireball'); r.push(['Zhigao', phase, await g.play(0, 'Fireball', { hero: 0 }), g.gs.currentPhase]); }
    { const { g } = await spiel('Tazune, the Angry Hot-Blood', 'Phoenix Tackle'); r.push(['Tazune', g.hp(0, 0)]); }
    { const g = await mit('Thorad, Strength of Coolness', ['Fireball']); for (const n of [BIRD, BIRD]) { g.ps[0].coolnessStack.push(n); g.e._trackCard(n, 0, 'coolnessStack'); } await g.phase(3); const h = g.hp(1, 1); await g.play(0, 'Fireball', { hero: 0 }); r.push(['Thorad', h - g.hp(1, 1)]); }
    { const { g, hand } = await spiel('Chuck, the Storyteller', 'Fireball'); await g.end(); await g.phase(3, 1); await g.play(1, 'Fireball', { hero: 1 }); r.push(['Chuck', hand, g.hp(0, 0)]); }
    { const g = await mit('Waflav, the Metamorphing Monstrosity', ['Fireball']); g.ps[1].heroes[1].hp = 50; await g.phase(3); await g.play(0, 'Fireball', { hero: 0 }); r.push(['Waflav', g.ps[0].heroes[0]._evolutionCounters || 0]); }
    { const g = await mit(TK, ['Lunatic Cycle - New Moon']), v = g.ps[0].gold; await g.play(0, 'Lunatic Cycle - New Moon', { hero: 0 }); r.push(["Tsu'Ki", v - g.ps[0].gold]); }
    { const g = await mit('Bakhm, the Desert Digger', [], { abil: [x3('Trapping')], sur: 'Booby Trap', deck: ['Jumper Spider'] }); r.push(['Bakhm', await g.freeAbility(0, 0, 2), g.sup(0)[0][0]]); }
    { const g = await mit('Sparrow, the Bumbling Buffoon', ['Magic Arts']); r.push(['Sparrow', await g.play(0, 'Magic Arts', { hero: 0 })]); }
    { const g = await mit('Cool Birthday Girl Monia', [], { deck: [BIRD, BIRD, 'Quick Attack'] }); g.put(0, 0, 0, BIRD); await g.end(); await g.phase(3, 1); g.rules.length = 0; g.on(/Fireball/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Fireball', { hero: 1 }); r.push(['Monia', zahl(g, /Birthday Girl/), g.sup(0)[0][0]]); }
    { const g = await mit('Taio, the Sun Fencer'); r.push(['Taio', g.ps[0].heroes[0].atk]); }
    { const g = await mit('Quetzahuitl, Receiver of Sacrifices'); g.ps[0].heroes[0].hp = 10; await g.end(); await g.phase(3, 1); await g.play(1, 'Fireball', { hero: 1 }); r.push(['Quetzahuitl', g.gs.result?.winnerIdx]); }
    { const g = await mit('Champion, the Eye of the Storm', [BIRD]); g.ps[1].heroes[0].hp = 0; await g.end(); await g.phase(3, 1); g.on(/Eye of the Storm/, 'no', { kind: 'handPick' }); await g.play(1, 'Fireball', { hero: 1 }); r.push(['Eye', g.find(/Eye of the Storm/).some(p => p.kind === 'handPick')]); }
    return r;
  },
  // Effekt-Menü gewonnener Heldeneffekte: rein passive Heroes leuchten nicht; ein Effekt, der eine Action kostet (Champion, the Stormbringer), geht auch als Zusatzaktion (Guardian Beast Hu)
  gewonnenMenue: async () => {
    const r = [];
    for (const X of ['Cool Rescuer Monia', 'Alleria, the Queen of Spiders', 'Willy, the Valiant Leprechaun', 'Champion, the Stormbringer']) {
      const g = await game({ hand: ['Dangerous Knowledge', BIRD, BIRD], discard: Array(6).fill('Heal'), heroes: [{ abil: [DE, SU], sup: ['Guardian Beast Hu'] }] }, { hand: [BIRD], heroes: [{ name: X }] }, { phase: 2 }); g.on(/Dangerous Knowledge/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Dangerous Knowledge', { hero: 0 }); const m = g.state[0].activeHeroEffects.length; if (X[0] !== 'C' || X[1] !== 'h') { r.push([X, m]); continue; }
      let z = null; g.on(/Hu \|/, Array(5).fill('Heal'), { kind: 'cardGalleryMulti' }); g.on(/Hu \|/, (ep) => { z = ep.activatableHeroEffects.map(e => e.effectName); return { heroEffectActivation: true, heroIdx: 0, effectName: X }; }, { kind: 'heroAction' });
      await g.creature(0, 0, 0); r.push([X, m, z, g.log(/immediate_action/).map(l => l.card), g.gs.currentPhase]); }
    return r;
  },
  // Mountain Boars und Resilient Monkee kommen unter der Ablage-Sperre (Staff of the Teleporter) nicht aus der Ablage: kein Angebot, keine Kosten
  ablageSperre: async () => {
    const r = [];
    for (const stab of [0, 1]) for (const k of ['Mountain Boars', 'Resilient Monkee']) {
      const boar = k[0] === 'M', g = await game({ hand: stab ? ['Staff of the Teleporter', 'Beer'] : ['Beer'], discard: [k], gold: 40, ...(boar ? { area: 'Dark Ocean' } : {}), heroes: [{ name: 'Teocuilatl, the Embodiment of Gods', abil: [SM], sup: [BIRD] }] }, {}, { phase: 2 }); if (stab) await g.play(0, 'Staff of the Teleporter');
      const inst = g.e.cardInstances.find(c => c.name === k && c.zone === 'discard'), n = g.prompts.length;
      if (boar) r.push([k, stab, !!require('../cards/effects/mountain-boars.js').canActivateDiscardEffect(g.gs, 0, g.e, inst), g.state[0].activatableDiscard?.length ?? null]);
      else { await g.heroFx(0, 0); r.push([k, stab, g.prompts.slice(n).filter(p => p.kind === 'confirm').length, g.sup(0).flat().includes(k)]); } }
    return r;
  },
  // Gangster Angel und First Contact melden ihre Beschwörungen „as an additional Action" als Aktion, Idej Sword - Muras gibt einem übernommenen Hero seine Zusatz-Attack
  mitgezaehlt: async () => {
    const r = [];
    { const g = await game({ hand: ['Gangster Angel', 'Angler Angel'], heroes: [{ abil: [SM], sup: ['Tuscan Prisoner'] }] }, {}, { phase: 3 }); await g.play(0, 'Gangster Angel', { hero: 0, slot: 1 }); r.push(['Gangster', g.ps[0]._actionsPlayedThisTurn, g.sup(0)[0][2]]); }
    { const g = await game({ hand: ['Golden Apple', 'Quick Attack', 'Heavy Hit'], gold: 40 }, { heroes: [{ name: 'Idej Lord Daiyo', abil: [KF], sup: ['Idej Sword - Muras'] }] }, { phase: 2 }); g.on(/Golden Apple/, 'hero-1-0', { kind: 'target' }); g.on(/Heavy/, 'hero-1-1', { kind: 'target' });
      await g.play(0, 'Golden Apple'); await g.phase(3); r.push(['Muras', await g.play(0, 'Heavy Hit', fremd(1)), g.gs.currentPhase]); }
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
