'use strict';
// Hilfsprozess zu `regeln-runde7.test.js` (kein eigener Test): Funde aus Testrunde 7 (2.1.2027) im Duell.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c]));
const Z = (o = {}) => ({ hp: 400, maxHp: 400, ...o }), CORE = 'Ancient Tech Infinite Energy Core';
const fragen = g => g.prompts.map(p => p.title || '');
/** Antworten der Reihe nach annehmen (einzeln oder in der Galerie), alles andere ablehnen; `g.rest` = nie angeboten, `g.angebote` = alles Gefragte. */
function folge(g, liste) {
  g.rest = liste.slice(); g.angebote = [];
  const dran = (p, t) => g.rest[0] && g.rest[0][0] === p && t.startsWith(g.rest[0][1]);
  g.rules.unshift({ kind: 'confirm', always: true, a: ep => { const t = ep.title || ''; g.angebote.push(t); if (!dran(ep.ownerIdx, t)) return { cancelled: true }; g.rest.shift(); return { confirmed: true }; } });
  g.rules.unshift({ kind: 'cardGallery', t: /Chain a Reaction/, always: true, a: ep => { for (const c of ep.cards) g.angebote.push(c.name); const c = ep.cards.find(k => dran(ep.ownerIdx, k.name)); if (!c) return { cancelled: true }; g.rest.shift(); return { cardName: c.name, source: c.source }; } });
}
/** Welche gegnerischen Heroes/Ziele bietet die Wahl an? */
const merkZiele = (g, p, wer) => { const r = {}; g.on(null, pt => { r.z = r.z ?? pt.validTargets.filter(t => !t.ineligible && t.owner === wer).map(t => t.id).join(); return null; }, { kind: 'target', p, always: true }); return r; };

const SZENEN = {
  // Nr. 12: Golden Arrow hebt über den Energy Core die ATK — der Treffer liest sie danach [Rest, Schaden]
  atkPfeil: async () => {
    const r = {};
    for (const pfeil of [0, 1]) {
      const g = await game({ hand: ['Sword in a Bottle', 'Golden Arrow'], gold: 60, heroes: [Z({ atk: 80, abil: [FI], sup: [CORE] }), {}, {}] }, { heroes: [Z({ hp: 900, maxHp: 900 }), {}, {}] }, { phase: 2 }); await g.settle();
      g.on(/Sword/, pt => ['hero-0-0', 'hero-1-0'].filter(x => pt.validTargets.some(t => t.id === x)), { kind: 'target', always: true }); folge(g, pfeil ? [[0, 'Golden Arrow']] : []); await g.play(0, 'Sword in a Bottle', {});
      const d = await game({ hand: ['Golden Arrow'], gold: 60, heroes: [Z({ atk: 80, abil: [FI], sup: [CORE, 'Sacrificial Dagger', 'Bird'] }), {}, {}] }, { heroes: [Z({ hp: 900, maxHp: 900 }), {}, {}] }, { phase: 2 }); await d.settle();
      d.on(null, ['hero-1-0'], { kind: 'target', always: true }); folge(d, pfeil ? [[0, 'Golden Arrow']] : []); await d.run(d.e.opfereKreatur(d.inst(0, 0, 2), { name: 'x', owner: 0, heroIdx: 0 }, {})); await d.settle();
      const a = await game({ hand: ['Alluring Light'], heroes: [Z({ hp: 900, maxHp: 900, abil: [DC, MA, SU] }), Z({ hp: 900, maxHp: 900 }), {}] }, { gold: 60, hand: ['Golden Arrow'], heroes: [Z({ atk: 80, abil: [FI], sup: [CORE] }), {}, {}] }, { phase: 3 }); await a.settle();
      let k = 0; a.on(/Alluring/, () => [k++ ? 'hero-0-1' : 'hero-1-0'], { kind: 'target', always: true }); folge(a, pfeil ? [[1, 'Golden Arrow']] : []); await a.play(0, 'Alluring Light', { hero: 0 });
      r[pfeil] = [[g.rest.length, 900 - g.hp(1, 0) - g.ps[0].heroes[0].atk], [d.rest.length, 900 - d.hp(1, 0) - d.ps[0].heroes[0].atk], [a.rest.length, 900 - a.hp(0, 1) - a.ps[1].heroes[0].atk], g.ps[0].heroes[0].atk];
    }
    return r;
  },
  // Nr. 13: Zugsperren gelten auch für Reactions aus der Hand [angeboten?]
  reactionSperren: async () => {
    const r = {};
    for (const [a, hp] of [['Knife Throw', 200], ['Heavy Hit', 120]]) {
      const g = await game({ hand: [a, 'Decapitating Strike'], heroes: [Z({ atk: 80, abil: [FI], sup: ['Lifeforce Howitzer'] }), {}, {}] }, { heroes: [{ hp, maxHp: 400 }, {}, {}] }, { phase: 3 });
      g.on(null, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.play(0, a, { hero: 0 }); r[a] = fragen(g).some(t => /Decapitating/.test(t));
    }
    for (const s of ['supportSpellLocked', '_destructionSpellLockTurn', null]) {
      const g = await game({ hand: ['Quick Attack', 'Looting', 'Corpse Explosion'], heroes: [Z({ atk: 200, abil: [DE, SU, FI] }), {}, {}] }, { discard: ['Warhorse'], heroes: [{ hp: 10 }, { sup: ['Bird'] }, {}] }, { phase: 3 });
      if (s) g.ps[0][s] = s === 'supportSpellLocked' ? true : g.gs.turn;
      g.on(null, ['hero-1-0'], { kind: 'target', p: 0 }); folge(g, []); await g.play(0, 'Quick Attack', { hero: 0 }); r[String(s)] = ['Looting', 'Corpse Explosion'].filter(n => [...g.angebote, ...fragen(g)].some(t => t.includes(n)));
    }
    return r;
  },
  // Nr. 14: „while you control other Heroes that can be chosen": der andere muss für DIESE Quelle wählbar sein [Quick Attack, Burning Finger → wählbare Heroes]
  schutzPaare: async () => {
    const r = {}, B = {
      Jetpack: [{ sup: ['Future Tech Jetpack'] }, () => {}], Stealth: [{ abil: [x3('Stealth')] }, () => {}], normal: [{}, () => {}],
      Jack: [{ name: 'Jack, the Crooked Killer' }, (g, h) => g.e.addHeroTargetBlocker(1, h, 'Jack, the Crooked Killer', { untilTurn: g.gs.turn + 1, appliedBy: 1, alle: true })],
      Dive: [{}, (g, h) => g.e.addHeroTargetBlocker(1, h, 'Dive Down', { untilTurn: g.gs.turn + 1, appliedBy: 1 })],
      Cloud: [{}, (g, h) => { g.ps[1].heroes[h].statuses.untargetable = { appliedTurn: 4, appliedBy: 1 }; }],
    };
    for (const [a, b] of [['Jetpack', 'Stealth'], ['Jetpack', 'Cloud'], ['Jetpack', 'Dive'], ['Jack', 'Stealth'], ['Jack', 'Cloud'], ['Jack', 'Dive'], ['Cloud', 'Stealth'], ['Cloud', 'Cloud'], ['normal', 'Stealth'], ['normal', 'Cloud']]) {
      const w = [];
      for (const n of ['Quick Attack', 'Burning Finger']) {
        const g = await game({ hand: [n], heroes: [Z({ abil: [DE, FI] }), {}, {}] }, { discard: ['Future Tech Jetpack', 'Future Tech Jetpack'], heroes: [Z(B[a][0]), Z(B[b][0]), { hp: 0 }] }, { phase: 3 }); B[a][1](g, 0); B[b][1](g, 1); await g.settle();
        const m = merkZiele(g, 0, 1); await g.play(0, n, { hero: 0 }); w.push((m.z ?? 'keine').replace(/hero-1-/g, '').replace(',', ''));
      }
      r[`${a}+${b}`] = w;
    }
    return r;
  },
  // Nr. 15, 50: Hunting, Sas'Za, Circus Director — „to your hand" nicht unter Bottomless Sand Hole/Ankhota und nicht unter der eigenen Hand-Sperre [Hand, gelöscht, angeboten]
  aufDieHand: async () => {
    const r = {}, A = { abil: [DE, ['Hunting']] };
    for (const weg of ['frei', 'Bottomless Sand Hole', 'Ankhota, the Burier', 'handLocked']) {
      const o = weg === 'Bottomless Sand Hole' ? { area: weg } : {}, s = { sup: ['', '', weg === 'Ankhota, the Burier' ? weg : ''] }, lock = g => { g.on(/Hunting|Sas'Za/, 'yes', { p: 0, always: true }); g.on(/Director/, () => ({ cardName: 'Beer', handIndex: g.ps[0].hand.indexOf('Beer') }), { kind: 'forceDiscardCancellable', p: 0, always: true }); if (weg === 'handLocked') g.ps[0].handLocked = true; };
      const t = (g, re, p) => [g.ps[0].hand.filter(c => c !== 'Beer').join(), g.ps[p].deletedPile.join(), fragen(g).some(x => re.test(x))];
      const h = await game({ hand: ['Burning Finger'], ...o, heroes: [Z(A), {}, s] }, { heroes: [{ sup: ['Haressassin'] }, {}, {}] }, { phase: 3 }); lock(h); h.on(null, ['equip-1-0-0'], { kind: 'target', p: 0 }); await h.play(0, 'Burning Finger', { hero: 0 });
      const z = await game({ hand: ['Bird'], ...o, heroes: [Z({ name: "Sas'Za, the Snaka Adventurer", sup: ['Haressassin'] }), {}, s] }, { hand: ['Burning Finger'], heroes: [Z({ abil: [DE] }), {}, {}] }, { phase: 3, active: 1 }); lock(z); z.on(null, ['equip-0-0-0'], { kind: 'target', p: 1 }); await z.play(1, 'Burning Finger', { hero: 0 });
      const d = await game({ hand: ['Bird', 'Beer', 'Beer'], ...o, heroes: [Z({ sup: ['Fun-Fun Circus Director', 'Fun-Fun Circus Clown'] }), {}, s] }, { hand: ['Burning Finger'], heroes: [Z({ abil: [DE] }), {}, {}] }, { phase: 3, active: 1 }); lock(d); d.on(null, ['equip-0-0-1'], { kind: 'target', p: 1 }); await d.play(1, 'Burning Finger', { hero: 0 });
      r[weg] = [t(h, /Hunting/, 1), t(z, /Sas'Za/, 0), t(d, /Director/, 0).slice(0, 2)];
    }
    return r;
  },
  // Nr. 16: Divine Gift of the Guardian unter Hand-Spielsperre bzw. Namenssperre [gefragt, HP der Creature im Salt-Dunes-Schaden, noch auf der Hand]
  guardian: async () => {
    const r = {}, G = 'Divine Gift of the Guardian';
    for (const s of ['frei', 'Hand', 'Name']) {
      const g = await game({ hand: ['Bird', G], area: 'The Salt Dunes', heroes: [Z({ abil: [x3('Inventing'), SM], sup: ['', 'Haressassin'] }), {}, {}] }, {}, { phase: 2 });
      if (s === 'Hand') g.ps[0]._handPlayLock = { turn: g.gs.turn, allow: 'of-kings' }; if (s === 'Name') g.ps[0]._creationLockedNames = new Set([G]);
      g.on(/Guardian/, 'yes', { p: 0 }); await g.phase(3); await g.phase(4); await g.end(); r[s] = [fragen(g).some(t => /Guardian/.test(t)), g.ps[0].hand.includes(G), !!g.ps[0]._oncePerGameUsed?.has('divineGift')];
    }
    return r;
  },
  // Nr. 17: „exactly 1 target YOU CONTROL is chosen" — Ziele des Wirkers und nur Mitgetroffene zählen nicht [Invisibility Cloak angeboten]
  umhang: async () => {
    const r = {};
    for (const [n, sup, z, abil] of [['Whirlwind Strike', ['Bird'], ['hero-1-0'], [FI, MA, DC]], ['Compulsory Body Swap', [], ['hero-0-0', 'hero-1-0'], [MA, DC, SU]], ['Compulsory Body Swap', [], ['hero-1-1', 'hero-1-0'], [MA, DC, SU]]]) {
      const g = await game({ hand: [n], heroes: [Z({ atk: 40, abil }), {}, {}] }, { hand: ['Invisibility Cloak'], gold: 50, heroes: [Z({ sup }), Z(), {}] }, { phase: 3 });
      g.on(null, z, { kind: 'target', p: 0 }); folge(g, []); const ok = await g.play(0, n, { hero: 0 }); r[`${n} ${z.join()}`] = [ok, [...g.angebote, ...fragen(g)].some(t => /Invisibility Cloak/.test(t))];
    }
    return r;
  },
  // Nr. 48: Level als 0 behandelt — Garland of Strength hebt erst, dann wird gesenkt
  stufeNull: async () => {
    const r = [], st = (g, n) => g.e.effectiveCardLevel(g.e._getCardDB()[n], 0, { heroIdx: 0, handIdx: 0 });
    for (const k of ['Beer', 'Mana Absorbing Crystal']) { const g = await game({ hand: ['Create Secret Room', k], heroes: [Z({ abil: [['Trapping']] }), {}, {}] }, {}, { phase: 3 }); await g.settle(); g.e._evalScope = null; r.push(st(g, 'Create Secret Room'), await g.play(0, 'Create Secret Room', { hero: 0 })); }
    for (const k of ['Warhorse', 'Garland of Strength']) { const g = await game({ hand: ['Gigantisaur King Trex', ...Array(7).fill('Bird')], heroes: [Z({ sup: [k, 'Gigantisaur King Trex'] }), {}, {}] }, {}, { phase: 3 }); g.ps[0].hand.length = 8; await g.settle(); g.e._evalScope = null; r.push(st(g, 'Gigantisaur King Trex')); }
    return r;
  },
  // Nr. 49: Off with His Head!, der Zug endet wegen Tuscan Prisoner nicht — eine weitere Aktion gibt es trotzdem nicht
  kopfAb: async () => {
    const r = {};
    for (const n of ['Off with His Head!', 'Heavy Hit']) {
      const g = await game({ hand: [n, 'Experimentation'], heroes: [Z({ abil: [FI, SU, MA], sup: ['Tuscan Prisoner', 'Warhorse'] }), Z({ abil: [FI, MA, SU] }), { hp: 0 }] }, { heroes: [{ sup: ['Warhorse'] }, {}, {}] }, { phase: 3 });
      await g.play(0, n, { hero: 0 }); r[n] = [g.gs.activePlayer, await g.play(0, 'Experimentation', { hero: 1 })];
    }
    return r;
  },
  // Nr. 51: die Hand-Sperre des Spenders hindert „your opponent draws" nicht
  geschenk: async () => {
    const g = await game({ gold: 60, hand: ['Cool Presents', 'Bird', 'Beer'], heroes: [{ sup: ['Chatty Town Guard'] }, {}, {}] }, {}, { phase: 2 }); g.ps[0].handLocked = true; await g.settle();
    const n = () => g.ps[1].hand.length, a = n(), p = await g.play(0, 'Cool Presents'), b = n(), c = await g.creature(0, 0, 0); return [p, b > a, c, n() > b];
  },
  // Nr. 52: Ladder to the Sky beschwört erst im nächsten Zug — eine Beschwörungssperre dieses Zuges stört nicht
  leiter: async () => {
    const g = await game({ gold: 60, hand: ['Ladder to the Sky'], deck: ['Cute Dog', 'Cute Dog', 'Cute Dog', 'Cute Dog'], heroes: [Z({ abil: [MA, SM, DC] }), { sup: ['Bird'] }, {}] }, {}, { phase: 4 }); g.ps[0].summonLocked = true; await g.settle();
    const grau = g.state[0].unactivatableArtifacts.includes('Ladder to the Sky'), ok = await g.play(0, 'Ladder to the Sky'); await g.end(); await g.end(); return [grau, ok, g.sup(0).flat().includes('Cute Dog')];
  },
  // Nr. 53: Board of Kings — ein Nachbar, den der Gegner nicht wählen kann, deckt nicht [wählbare Creatures]
  koenigsbrett: async () => {
    const r = {};
    for (const k of ['Thicket', 'Perfect Disguise', null]) {
      const g = await game({ gold: 40, hand: k ? [k] : [], area: 'Board of Kings', heroes: [{ sup: ['Bird', 'Haressassin', ''] }, {}, {}] }, { hand: ['Burning Finger'], heroes: [Z({ abil: [DE] }), {}, {}] }, { phase: 2 });
      if (k) { g.on(null, ['equip-0-0-0'], { kind: 'target', p: 0 }); await g.play(0, k); } await g.end(); await g.phase(3); const m = merkZiele(g, 1, 0); await g.play(1, 'Burning Finger', { hero: 0 }); r[String(k)] = m.z.split(',').filter(x => x.startsWith('equip')).join();
    }
    return r;
  },
  // Nr. 54: Jump in the River — ein Hero mit Anti Magic ist für den Spell kein anderes Ziel [HP des getauchten Heroes]
  fluss: async () => {
    const r = [];
    for (const [am, n] of [[1, 'Burning Finger'], [1, 'Quick Attack'], [0, 'Burning Finger']]) {
      const g = await game({ hand: ['Anti Magic', 'Jump in the River'], heroes: [Z({ abil: [FI] }), Z({ abil: [SU] }), { hp: 0 }] }, { hand: [n], heroes: [Z({ abil: [FI, DE] }), {}, {}] }, { phase: 3 });
      if (am) { g.on(null, ['hero-0-1'], { kind: 'target', p: 0 }); await g.play(0, 'Anti Magic', { hero: 1, slot: 0 }); } await g.end(); await g.phase(3);
      g.on(null, ['hero-0-0'], { kind: 'target', p: 1 }); await g.play(1, n, { hero: 0 }); r.push([!!g.ps[0].heroes[0].buffs?.submerged, g.hp(0, 0)]);
    }
    return r;
  },
  // ── Regelentscheidungen vom 2.1.2027 ──
  // Night links von Locke bzw. Little Lyta holt deren Zugbeginn-Effekt im ersten Zug nach, genau einmal [gefragt, mit neuem Namen]
  nachtZugbeginn: async () => {
    const N = 'Night, the Herald of Chess', r = {};
    for (const [K, heroes, name] of [['Locke, the Unseen Saboteur', 0, 1], ['Locke, the Unseen Saboteur', 0, 0], ['Locke, the Unseen Saboteur', 1, 1], ['Little Lyta, the Amazon Princess', 0, 1], ['Little Lyta, the Amazon Princess', 0, 0], ['Little Lyta, the Amazon Princess', 1, 0]]) {
      const g = await game({ deck: Array(6).fill('Bird'), heroes: heroes ? [K, N, {}] : [N, K, {}] }, {}, { phase: 2, start: false, turn: 1, active: 0 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); g.prompts.length = 0;
      g.on(/Night/, () => name ? { cardName: K } : { cancelled: true }, { kind: 'cardGallery', always: true }); g.on(/Locke|Lyta/, ['hero-1-0'], { kind: 'target', always: true }); await g.run(g.e.startTurn());
      r[`${K.split(',')[0]} ${heroes ? 'links' : 'rechts'} ${name}`] = g.prompts.filter(p => p.title?.startsWith(K)).length;
    }
    return r;
  },
  // You are the Chosen One!!! sperrt danach jede Karte, egal woher [Friedhelm, Necromancy, Potion Launcher gehen, Hunting-Effekt ohne Karte (Haressassin) bleibt, Token frei]
  auserwaehlt: async () => {
    const r = {}, AB = [MA, DE, DC];
    for (const gewirkt of [0, 1]) {
      const g = await game({ hand: ['You are the Chosen One!!!', 'Fireball'], gold: 60, deck: ['Icebolt'], discard: ['Bird', 'Future Tech Potion Launcher'], potions: ['Elixir of Strength'],
        heroes: [Z({ hp: 900, maxHp: 900, abil: AB }), Z({ abil: [x3('Necromancy'), SM], sup: ['Future Tech Potion Launcher', 'Haressassin'] }), Z({ name: 'Friedhelm, the Misled Avenger', abil: AB })] }, { heroes: [Z({ hp: 900, maxHp: 900 }), {}, {}] }, { phase: 2 });
      for (const i of g.e.cardInstances) i.turnPlayed = -5;
      g.on(null, ['hero-1-0'], { kind: 'target', p: 0, always: true }); const co = gewirkt ? await g.play(0, 'You are the Chosen One!!!', { hero: 0 }) : null;
      r[gewirkt] = [co, await g.freeAbility(0, 1, 0), await g.equip(0, 1, 0), await g.creature(0, 1, 1), g.e.namenGesperrt(0, 'Pollution Token')]; await g.phase(3); r[gewirkt].push(await g.heroFx(0, 2));
    }
    return r;
  },
  // Friedhelm, „as if you played it from your hand": sein Spell zählt für die Ancestral-Karten [Karten von der Hand gespielt]
  friedhelm: async () => {
    const g = await game({ deck: ['Burning Finger', 'Bird'], heroes: [Z({ name: 'Friedhelm, the Misled Avenger', abil: [DE] }), {}, {}] }, { heroes: [Z(), {}, {}] }, { phase: 3 }); const zahl = () => g.ps[0]._ausHandZug?.n || 0, vor = zahl();
    g.on(null, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.heroFx(0, 0); return [g.hp(1, 0) < 400, zahl() - vor];
  },
  // Loot the Princess unter Schadenssperre: 0 Schaden, die Beute gibt es trotzdem; ohne Beute grau [spielbar, HP des Ziels, Beute beim Nutzer]
  beuteGesperrt: async () => {
    const r = [];
    for (const beute of [1, 0]) {
      const g = await game({ hand: ['Loot the Princess'], heroes: [Z({ atk: 80, abil: [x3(DB['Loot the Princess'].spellSchool1), x3(DB['Loot the Princess'].spellSchool2 || 'Fighting')] }), {}, {}] }, { heroes: [Z({ sup: beute ? ['Warhorse'] : [] }), {}, {}] }, { phase: 3 }); g.ps[0].damageLocked = true; await g.settle();
      g.on(/Place/, ['equip-0-0-0'], { kind: 'target', p: 0 }); g.on(/— Loot/, ['equip-1-0-0'], { kind: 'target', p: 0 }); g.on(/Princess$|Deal/, ['hero-1-0'], { kind: 'target', p: 0 }); r.push([await g.play(0, 'Loot the Princess', { hero: 0 }), g.hp(1, 0), g.sup(0)[0].includes('Warhorse')]);
    }
    return r;
  },
  // Winged Haressassin: ein Ziel des Gegners daneben zählt nicht; umgeleitet wird nur der Treffer auf das eigene Ziel [angeboten, HP gegnerisch/eigen]
  haressassin: async () => {
    const r = {};
    for (const z of [['hero-1-0', 'hero-0-1'], ['hero-1-0'], ['hero-1-0', 'hero-1-1']]) {
      const g = await game({ hand: ['Magic Arrows'], heroes: [Z({ abil: [MA, DE, DC] }), Z(), {}] }, { hand: ['Beer'], heroes: [Z(), Z({ sup: ['Winged Haressassin'] }), {}] }, { phase: 3 });
      g.on(null, z, { kind: 'target', p: 0 }); g.on(/Haressassin/, 'yes', { p: 1 }); await g.play(0, 'Magic Arrows', { hero: 0 }); r[z.join()] = [fragen(g).some(t => /Haressassin/.test(t)), g.hp(1, 0), g.hp(0, 1)];
    }
    return r;
  },
  // Broghan: die Deckgröße zählt beim Treffer, Rainbow's Arrow zieht vorher zwei [Rest, Schaden]
  broghan: async () => {
    const r = [];
    for (const pfeil of [0, 1]) {
      const g = await game({ hand: ["Rainbow's Arrow"], gold: 60, rawDeck: Array(40).fill('Bird'), heroes: [Z({ name: 'Broghan, the Frozen Guardian of the North', abil: [FI, SU, DC] }), {}, {}] }, { heroes: [Z({ hp: 900, maxHp: 900 }), {}, {}] }, { phase: 2 });
      const n = g.ps[0].mainDeck.length; g.on(null, ['hero-1-0'], { kind: 'target', always: true }); folge(g, pfeil ? [[0, "Rainbow's Arrow"]] : []); await g.heroFx(0, 0); r.push([g.rest.length, 900 - g.hp(1, 0) - (500 - 10 * n)]);
    }
    return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
