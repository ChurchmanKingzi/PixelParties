'use strict';
// Hilfsprozess zu `around-world-1-1.test.js` (kein eigener Test): „Around the World 1", schwere Fehler und Entscheidungen des Spielgestalters vom 23.12.2026 in echten Partien.
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const { temporaereKontrolle } = require('../cards/effects/_charm-shared.js');
const x3 = (s) => [s, s, s], x2 = (s) => [s, s];
const Z = 'Zamorin, the Spice Rajah', HAT = 'Hat of Madness', SUN = 'Blessing of the Sun';
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+')).join('|');
const abil = (g, pi, hi) => g.ps[pi].abilityZones[hi].map(z => z.length).join('');
const zahl = (l, n) => l.filter(c => c === n).length;
const kill = async (g, inst, wer = 0) => { await g.run(g.e.actionDestroyCard({ name: 'x', owner: wer, controller: wer, heroIdx: 0 }, inst)); await g.settle(); };
const nimm = async (g, seite, hi) => { await g.run(g.e.actionTakeHeroPermanently(1 - seite, seite, hi, { sourceName: 'x', ohneSchutz: true })); await g.settle(); };
const fragen = (g, titel, kind) => g.prompts.filter(p => p.title === titel && (!kind || p.kind === kind)).length;
const ziele = (g, n = 0) => (g.prompts.filter(p => p.kind === 'target')[n]?.pt.validTargets || []).filter(t => !t.ineligible).map(t => t.id);

const SZENEN = {
  // ── Schwere Fehler ──
  skulls: async () => {
    const S = 'Cosmic Exploding Skull'; const g = await game({ heroes: [{ abil: [['Summoning Magic'], ['Destruction Magic']], sup: [S, S] }] }, { heroes: [{ abil: [['Summoning Magic'], ['Destruction Magic']], sup: [S, 'Bird'] }] }, { phase: 3 }); await kill(g, g.inst(0, 0, 0), 1); return [zahl(g.ps[0].discardPile, S), zahl(g.ps[1].discardPile, S), sup(g, 1, 0), g.inv || []];
  },
  moatHero: async () => {
    const g = await game({ heroes: [{ sup: ['Cute Cat', 'Jungle Moat'] }] }, {}, { phase: 3 }); await kill(g, g.inst(0, 0, 0), 1); return [zahl(g.ps[0].discardPile, 'Cute Cat'), g.inv || []];
  },
  abilityOben: async () => {
    const g = await game({ hand: ['Trade', 'Performance', 'Trade'], deck: Array(9).fill('Bird') }, { hand: ['Sinister Idol'] }, { phase: 2 }); const runde = async () => { await g.end(); await g.end(); while (g.gs.currentPhase < 2) await g.phase(g.gs.currentPhase + 1); };
    for (const c of ['Trade', 'Performance', 'Trade']) { await g.play(0, c, { hero: 0, slot: 0 }); if (g.ps[0].abilityZones[0][0].length < 3) await runde(); }
    const gold = g.ps[0].gold; await g.freeAbility(0, 0, 0); return [g.ps[0].gold - gold, g.ps[0].abilityZones[0][0]];
  },
  corgi: async () => {
    const g = await game({ hand: Array(9).fill('Bird'), heroes: [{ sup: ['Royal Corgi'] }] }, {}, { phase: 3 }); g.inst(0, 0, 0).counters.handLimitReduction = -3; await g.run(g.e.actionDrawCards(0, 5)); await g.settle(); return [g.ps[0].hand.length, g.ps[0].deletedPile.length];
  },
  pollutionLimit: async () => {
    const g = await game({ hand: ['Birthday Present', 'Bird', 'Bird'], deck: x3('Bird'), heroes: [{ sup: x3('Pollution Token') }, { sup: ['Pollution Token'] }] }, {}, { phase: 2 }); for (const i of g.e.cardInstances) if (i.name === 'Pollution Token') i.counters.handLimitReduction = 1; await g.play(0, 'Birthday Present'); await g.settle(); return [g.ps[0].hand.length, g.ps[0].deletedPile.length > 0];
  },
  giftOfTime: async () => {
    const T = 'Divine Gift of Time'; const g = await game({ hand: [T, 'Bird', 'Beer', 'Icebolt'], heroes: [{ abil: [x3('Magic Arts')] }] }, {}, { phase: 2 });
    g.on(/./, 'Bird', { kind: 'forceDiscard' }); await g.run(g.e.actionMillCards(0, 3, { source: 'x' })); await g.settle(); return [fragen(g, T, 'confirm'), g.ps[0].hand.length, g.ps[0].discardPile];
  },
  beacon: async () => {
    const M = 'Mana Beacon'; const g = await game({ hand: [M, 'Fireball', 'Cold Coffin', 'Bird'], heroes: [{ abil: [x3('Magic Arts'), x3('Decay Magic'), x3('Destruction Magic')] }] }, {}, { phase: 3 }); g.on(/^Mana/, { selectedCards: [] }, { kind: 'handPick' }); g.on(/Mana Beacon/, 'cancel', { kind: 'heroAction' });
    const r = await g.play(0, M); const p = g.prompts.find(q => q.kind === 'heroAction'); return [r, JSON.stringify(p?.ep || p || {}).includes('Fireball') && (p?.ep?.eligibleCards || p?.ep?.cards || []).some(c => (c.name || c.cardName || c) === 'Fireball')];
  },

  // ── Entscheidungen ──
  // Call of the Deepsea: die gerade gespielte Creature steht nicht zur Wahl.
  callDeepsea: async () => {
    const A = 'Archer of Teocuilatl'; const g = await game({ hand: [A, 'Cute Phoenix'], heroes: [{ abil: [x3('Summoning Magic')], sup: ['Call of the Deepsea', 'Bird'] }, { abil: [x3('Summoning Magic')] }] }, {}, { phase: 3 }); g.on(/Sacrifice/, 'equip-0-0-1', { kind: 'target' }); g.on(/Call of the Deepsea/, A);
    await g.play(0, A, { hero: 1, slot: 0 }); return [g.e.cardInstances.filter(c => c.name === A && c.zone === 'support').length, g.inv || []];
  },
  // Warrior of Teocuilatl schützt nicht vor Opferkosten.
  warriorOpfer: async () => {
    const A = 'Archer of Teocuilatl', W = 'Warrior of Teocuilatl'; const g = await game({ hand: [A], area: 'Doom Clock', heroes: [{ abil: [x3('Summoning Magic')], sup: ['Bird'] }, { abil: [x3('Summoning Magic')] }, { sup: [W] }] }, {}, { phase: 3 });
    g.e.cardInstances.find(c => c.zone === 'area').counters.doom = 3; g.on(/Sacrifice/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, A, { hero: 1, slot: 0 }); return [fragen(g, W), sup(g, 0, 0), sup(g, 0, 1), g.inv || []];
  },
  // Quetzahuitl gegen eine anstehende Wiederbelebung: Frage mit Hinweis; das Elixir löst dann gar nicht aus und bleibt liegen. Ihr eigener Fall ist trotzdem sofort die Niederlage.
  quetza: async () => {
    const Q = 'Quetzahuitl, Receiver of Sacrifices', f = async (ja) => {
      const g = await game({ hand: [Q, 'Elixir of Immortality'], heroes: [{ hp: 50 }, { hp: 0 }, { hp: 0 }] }, {}, { phase: 2 }); await g.play(0, 'Elixir of Immortality'); await g.end();
      if (!ja) g.on(/Quetzahuitl/, false); await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.ps[0].heroes[0], 900, 'other')); await g.settle();
      const p = g.prompts.find(x => /Quetzahuitl/.test(x.title || '')); return [/revived by Elixir of Immortality/.test(JSON.stringify(p?.ep || p || {})), g.ps[0].heroes.map(h => h.name && h.hp > 0 ? h.name : '-'), g.gs.result?.winnerIdx ?? null, g.ps[0].permanents.length];
    };
    return [await f(true), await f(false)];
  },
  // Punch in the Box: Hälfte des wirklich zugefügten Schadens, auch bei einem tödlichen Treffer.
  punch: async () => {
    const f = async (hp) => { const g = await game({ hand: ['Fireball'], heroes: [{ abil: [x2('Destruction Magic')] }] }, { hand: ['Punch in the Box'], heroes: [{ hp }] }, { phase: 3 }); g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Fireball'); return [g.hp(1, 0), g.hp(0, 0)]; };
    return [await f(400), await f(50)];
  },
  // White Sacrificial Bull: der Spieler verliert erst, wenn auch er weg ist.
  bull: async () => {
    const g = await game({}, { heroes: [{ hp: 10, sup: ['White Sacrificial Bull'] }, null, null] }, { phase: 3 }); const over = []; g.e.onGameOver = (r, w) => { over.push(w); };
    await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[0], 99, 'destruction_spell')); await g.settle(); const a = [...over]; await kill(g, g.inst(1, 0, 0)); return [a, over];
  },
  // Aligning Goals leiht nur den Effekt.
  aligning: async () => {
    const A = 'Aligning Goals'; const g = await game({ hand: [A], heroes: [{ abil: [x3('Magic Arts'), x3('Decay Magic'), x3('Support Magic')] }] }, { heroes: [{ sup: ['Waitress'] }] }, { phase: 3 }); g.on(A, 'equip-1-0-0', { kind: 'target' }); await g.play(0, A); const i = g.inst(1, 0, 0);
    return [i.controller ?? i.owner, i.stolenBy ?? null, (g.e.getActivatableCreatures(0) || []).some(c => c.instId === i.id || c.cardName === 'Waitress' || c.name === 'Waitress'), g.inv || []];
  },
  // Learning nach negiertem Spell.
  learning: async () => {
    const g = await game({ hand: ['Icebolt', 'Fireball'], heroes: [{ abil: [x3('Learning'), x2('Destruction Magic')] }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [x3('Magic Arts'), x3('Decay Magic')] }] }, { phase: 3 });
    g.on(/Icebolt/, 'hero-1-0'); g.on(/Master/, 'cancel', { kind: 'heroAction' }); await g.play(0, 'Icebolt'); return [g.prompts.some(p => /Learning/.test(p.title || '')), g.ps[1].discardPile];
  },
  // Blessing of the Sun rettet die Abilities.
  blessing: async () => {
    const f = async (hand) => { const g = await game({ hand: ['Sparky Slime'], heroes: [{ abil: [x3('Decay Magic')] }] }, { hand, heroes: [{ abil: [x2('Fighting'), x3('Leadership')] }] }, { phase: 3 }); g.on(/Sparky/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Sparky Slime', { hero: 0, slot: 0 }); return [!!g.ps[1].heroes[0].statuses.negated, g.e.heroAbilityLevelsBlanked(1, 0)]; };
    return [await f([SUN]), await f([])];
  },
  blessingSoul: async () => {
    const f = async (hand) => { const g = await game({ hand: ['Attack', 'Soul Absorption'], heroes: [{ atk: 400, abil: [x3('Decay Magic')] }] }, { hand, heroes: [{ abil: [x2('Fighting'), x3('Leadership')] }] }, { phase: 3 }); g.on(/Attack/, 'hero-1-0', { kind: 'target', p: 0 }); await g.play(0, 'Attack', { hero: 0 }); return abil(g, 1, 0); };
    return [await f([SUN]), await f([])];
  },
  // Cold Coffin: gefroren ist wählbar, die längere Dauer gilt.
  coffin: async () => {
    const f = async (d) => { const g = await game({ hand: ['Cold Coffin'], heroes: [{ abil: [x3('Decay Magic')] }] }, { heroes: [{ st: { frozen: { appliedTurn: 5, appliedBy: 0, duration: d } } }] }, { phase: 3 }); g.on(/^Cold/, 'hero-1-0', { kind: 'target' }); return [await g.play(0, 'Cold Coffin'), g.ps[1].heroes[0].statuses.frozen.duration]; };
    const g = await game({ hand: ['Cold Coffin'], heroes: [{ abil: [x3('Decay Magic')] }] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 3 }); const b = g.inst(1, 0, 0); await g.run(g.e.applyCreatureStatus(b, 'frozen', { sourceOwner: 0, source: 'x' })); const vor = b.counters.frozenDuration ?? null;
    g.on(/^Cold/, 'equip-1-0-0', { kind: 'target' }); return [await f(1), vor, await g.play(0, 'Cold Coffin'), b.counters.frozenDuration > 1000];
  },
  // Reincarnation belebt auch gegnerische Heroes.
  reincarnation: async () => {
    const g = await game({ hand: ['Reincarnation'], heroes: [{ abil: [x3('Support Magic')] }, { hp: 0 }] }, { heroes: [{ hp: 0 }] }, { phase: 3 }); g.on(/^Reinc/, 'hero-1-0', { kind: 'target' }); return [await g.play(0, 'Reincarnation'), ziele(g), g.hp(1, 0)];
  },
  // Loot the Princess: Erbeutetes reagiert nicht auf denselben Schlag.
  lootHat: async () => {
    const L = 'Loot the Princess'; const g = await game({ hand: [L, 'Beer'], heroes: [{ abil: [['Fighting']] }] }, { heroes: [{ sup: [HAT] }] }, { phase: 3 }); g.on(new RegExp(L + ' \\|'), 'hero-1-0'); g.on(new RegExp(L + ' —'), 'equip-1-0-0'); await g.play(0, L); return [sup(g, 0, 0), fragen(g, HAT)];
  },
  // … und mit Mind Control: der zeitweise beherrschte Nutzer bleibt dauerhaft, der eigene ändert sich nicht.
  lootMind: async () => {
    const L = 'Loot the Princess', M = 'Mind Control', A = { name: Z, abil: [x3('Magic Arts')] }, U = { name: Z, abil: [['Fighting']] }, W = { name: Z }, tot = { name: Z, hp: 0 }, wer = (g, s) => [sup(g, s, 0), g.e.kontrolleurVonHeld(s, 0), g.ps[s].heroes[0].permaControlBy ?? null, g.e.kontrolleurVonHeld(s, 1)];
    const g = await game({ hand: [L], heroes: [U, W, null] }, { hand: [M], heroes: [A, tot, tot] }, { phase: 3, active: 1 }); g.on(/Mind Control/, 'hero-0-1'); await g.play(1, M, { hero: 0 }); g.def = 'no'; await g.end(); await g.phase(3); g.def = 'yes';
    g.on(/Loot the Princess \|/, 'hero-1-0'); g.on(/Loot the Princess —/, 'equip-0-1-0'); await g.play(0, L, { hero: 0 });
    const t = await game({ hand: [L], heroes: [W, tot, tot] }, { heroes: [U, W, null] }, { phase: 3 }); t.ps[1].supportZones[1][0] = [M]; t.e._trackCard(M, 1, 'support', 1, 0).originalOwner = 0;
    await t.run(temporaereKontrolle(t.e, { controllerPi: 0, ownerPi: 1, heroIdx: 0, sourceName: 'x', marker: 'ohneSchutz' })); t.on(/Loot the Princess \|/, 'hero-1-1'); t.on(/Loot the Princess —/, 'equip-1-1-0'); await t.play(0, L, { hero: 0, heroOwner: 1, charmedOwner: 1 });
    const vor = wer(t, 1); await t.end(); await t.end(); return [wer(g, 0), vor, wer(t, 1)];
  },
  // Off with His Head! negiert: kein Zugende, die Ersatz-Aktion wird angeboten.
  offNegiert: async () => {
    const O = 'Off with His Head!'; const g = await game({ hand: [O, 'Bird'], heroes: [{ abil: [x3('Fighting'), x3('Summoning Magic')] }, {}, null] }, { hand: ["The Master's Plan"], heroes: [{ abil: [x3('Decay Magic')] }] }, { phase: 3 }); g.on(/Master/, 'cancel', { kind: 'heroAction' });
    await g.play(0, O); return [g.gs.activePlayer, g.hp(1, 0), g.prompts.some(p => p.kind === 'heroAction')];
  },
  // Party Crasher: auch gegen die Wahl eines besiegten eigenen Heroes, nicht gegen Kosten.
  crasher: async () => {
    const P = 'Party Crasher'; const f = async (karte, phase) => { const g = await game({ hand: [karte], heroes: [{ abil: [x3('Support Magic'), x3('Decay Magic')] }, { hp: 0 }] }, { hand: [P], heroes: [{ abil: [x3('Fighting')] }] }, { phase }); g.on(/Reinc/, 'hero-0-1', { kind: 'target' }); await g.play(0, karte); return [fragen(g, P, 'confirm'), g.hp(0, 1)]; };
    return [await f('Golden Ankh', 2), await f('Reincarnation', 3), await f('Angry Cheese', 2)];
  },
  // Test Flight und Anti Magic Shield vergleichen Stufen: ohne Magic Arts (Divinity) zählt 0.
  stufenvergleich: async () => {
    const f = async (karte, abil) => { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [x3('Destruction Magic')] }] }, { hand: [karte], heroes: [{ abil }] }, { phase: 3 }); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt'); return g.hp(1, 0); };
    return [await f('Test Flight', [['Divinity']]), await f('Test Flight', [x3('Magic Arts')]), await f('Anti Magic Shield', [['Divinity']]), await f('Anti Magic Shield', [x3('Magic Arts')])];
  },
  // Hat of Madness bei Reactions, die sich selbst aus der Hand spielen, und bei Reaction-Creatures.
  hut: async () => {
    const o = {};
    const held = { abil: [x3('Magic Arts'), x3('Summoning Magic'), x3('Decay Magic')], sup: [HAT] };
    const f = async (name, karte, p0, p1, opt, tun) => { const g = await game({ hand: [karte, 'Beer', 'Beer'], heroes: [held, held, held], ...p0 }, p1, opt); await tun(g); await g.settle(); o[name] = [fragen(g, karte, 'confirm') > 0, fragen(g, HAT, 'pickHandCard')]; };
    const schlag = (ziel) => async (g) => { g.on(/Quick Attack/, ziel, { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); };
    const gegner = { hand: ['Quick Attack'], heroes: [{ atk: 400, abil: [['Fighting']] }] }, mitBird = { heroes: [{ ...held, sup: [HAT, 'Bird'] }, held, held] };
    await f('audience', 'Unwanted Audience', {}, { heroes: [{ sup: ['Cannon Tower'] }] }, { phase: 3 }, (g) => g.end());
    await f('time', 'Divine Gift of Time', {}, {}, { phase: 2 }, (g) => g.run(g.e.actionMillCards(0, 1, { source: 'x' })));
    await f('guardian', 'Divine Gift of the Guardian', mitBird, gegner, { phase: 3, active: 1 }, schlag('equip-0-0-1'));
    await f('dive', 'Dive Down', { area: 'Deepsea Castle' }, {}, { phase: 3 }, (g) => g.end());
    await f('town', 'Doomed Town Guard', mitBird, gegner, { phase: 3, active: 1 }, schlag('equip-0-0-1'));
    await f('batling', 'Abandoned Baby Batling', {}, gegner, { phase: 3, active: 1 }, schlag('hero-0-1'));
    // Surprises: Spell, Attack und Creature gelten als die des Heroes; eine negierte nicht.
    for (const s of ['Toxic Trap', 'Bluff', 'Jumper Spider']) { const g = await game({ hand: ['Attack'], heroes: [{ abil: [x3('Fighting')] }] }, { hand: ['Beer', 'Beer'], heroes: [{ ...held, sur: s }] }, { phase: 3 }); g.on(/^Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); o[s] = [true, fragen(g, HAT, 'pickHandCard')]; }
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[1]]));
  },
};

(async () => {
  const E = {}; const nur = process.argv.slice(2);
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
