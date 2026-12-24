'use strict';
// Hilfsprozess zu `coh-3.test.js` (kein eigener Test): mittlere Fehler aus Clash of Heroes in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const BIRD = 'Bird', KARIAN = 'Grand Inquisitor Karian', TORAS = 'Toras, Master of all Weapons', BP = "Treasure Hunter's Backpack", TEMPESTE = 'Prophecy of Tempeste';
const zahl = (g, re) => g.find(re).length;
const MA3 = x3('Magic Arts'), DM3 = x3('Destruction Magic'), F3 = x3('Fighting'), DE3 = x3('Decay Magic'), SM3 = x3('Summoning Magic');
const VERBRANNT = { burned: { appliedTurn: 3, appliedBy: 1 } }, GEFROREN = { frozen: { appliedTurn: 5, duration: 2, appliedBy: 1 } }, BOUND = { bound: { duration: 1, source: 'Forbidden Zone' } };
const KNIGHT = { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] };
const st = (g, p, h) => Object.keys(g.ps[p].heroes[h].statuses || {}).filter(k => ['frozen', 'burned', 'poisoned', 'cursed', 'stunned', 'webbed', 'untargetable'].includes(k)).sort();
const nehmen = async (g, neu, seite, hi) => { await g.run(g.e.actionTakeHeroPermanently(neu, seite, hi, { sourceName: 'x', ohneSchutz: true })); await g.settle(); };
const auftauen = async (g) => { await g.run(g.e.cleanseHeroStatuses(g.ps[0].heroes[0], 0, 0, ['frozen'], { source: 'Cure' })); g.e.sync(); await g.settle(); };
const ueber = (hero, extra = {}) => ({ hero, heroOwner: 1, charmedOwner: 1, ...extra });

const SZENEN = {
  // Karian: Status, der bei ihr „ruht", zählt für Karten, die ihn brauchen
  karianEis: async () => { const r = []; for (const name of ['Gon, the Frostbringer', KARIAN]) { const g = await game({ hand: ['Snow Cannon', 'Frost Breaker'], gold: 60, heroes: [{ abil: [DM3] }] }, { heroes: [{ name, hp: 400, maxHp: 400 }] }, { phase: 2 }); g.on(/Snow Cannon/, 'hero-1-0', { kind: 'target' }); g.on(/Frost Breaker/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Snow Cannon'); await g.phase(3); r.push([await g.play(0, 'Frost Breaker'), g.hp(1, 0) < 400]); } return r; },
  karianNetz: async () => { const g = await game({ heroes: [{ name: KARIAN }] }, {}, { phase: 2 }); await g.run(g.e.addHeroStatus(0, 0, 'webbed', { appliedBy: 1 })); await g.settle(); return st(g, 0, 0); },
  gulde: async () => { const r = []; for (const frost of [false, true]) { const g = await game({ gold: 0, heroes: [{ name: 'Güldefaber, the King of Dwarfs' }], hand: ['Attack', 'Attack'] }, {}, { phase: 3 }); await g.play(0, 'Attack'); if (frost) await g.run(g.e.addHeroStatus(0, 0, 'frozen', { duration: 3, appliedBy: 1 })); await g.end(); await g.end(); if (frost) await auftauen(g); await g.phase(3); const G = g.ps[0].gold; await g.play(0, 'Attack'); r.push(g.ps[0].gold - G); } return r; },
  champion: async () => { const g = await game({ hand: [BIRD, BIRD, BIRD], heroes: [{ name: 'Champion, the Stormbringer' }] }, { hand: [BIRD, BIRD] }, { phase: 3, turn: 1 }); g.gs.firstTurnProtectedPlayer = 1; const vor = g.ps[1].hand.length; await g.heroFx(0, 0); return g.ps[1].hand.length - vor; },
  molindaBoris: async () => { const r = []; for (const gegner of ['Gon, the Frostbringer', 'Boris, the Guardian of Blackport']) { const g = await game({ hand: ['Heavy Hit'], heroes: [{ name: 'Cute Angel Molinda', abil: [F3] }] }, { heroes: [{ name: gegner }, { sup: [BIRD] }] }, { phase: 3 }); g.on(/Heavy Hit/, 'equip-1-1-0', { kind: 'target' }); await g.play(0, 'Heavy Hit'); r.push(g.sup(0)[0].filter(Boolean)); } return r; },
  molindaOhneSchaden: async () => { const g = await game({ hand: ['Icy Grave'], heroes: [{ name: 'Cute Angel Molinda', abil: [DE3, DM3, MA3] }] }, { heroes: [{}, { sup: [BIRD] }] }, { phase: 3 }); g.on(/Icy Grave/, 'equip-1-1-0', { kind: 'target' }); await g.play(0, 'Icy Grave'); return [g.sup(0)[0].filter(Boolean), zahl(g, /Take permanent control/)]; },
  toras: async () => {
    const r = [];
    { const g = await game({ hand: ['Fireball'], heroes: [{ name: TORAS, abil: [DM3] }] }, {}, { phase: 3 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); g.on(/Fireball/, ['hero-1-0', 'hero-1-1'], { kind: 'target' }); const v = [g.hp(1, 0), g.hp(1, 1)]; await g.play(0, 'Fireball'); r.push(v[0] > g.hp(1, 0) && v[1] > g.hp(1, 1), g.find(/^Fireball/)[0].pt.config?.maxTotal ?? null); }
    { const g = await game({ gold: 90, hand: ['Phalanx Pike'], heroes: [{ name: TORAS }] }, {}, { phase: 2 }); const a = g.ps[0].heroes[0].atk; await g.play(0, 'Phalanx Pike'); const m = g.ps[0].heroes[0].atk; await g.run(g.e.addHeroStatus(0, 0, 'frozen', { duration: 2, appliedBy: 1 })); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); await g.settle(); r.push(m > a, g.ps[0].heroes[0].atk === a); }
    return r;
  },
  sid: async () => { const r = []; for (const uebernommen of [false, true]) { const g = await game({ heroes: [{ name: 'Sid, the King of Thieves' }] }, { rawDeck: ['Heat Wave', 'Heat Wave', 'Heat Wave'] }, { phase: 2 }); g.on(/Sid/, ['Heat Wave']); await g.run(g.e.runHooks('onBeforeHandDraw', {})); await nehmen(g, 0, 1, 0); await g.phase(3); const i = g.ps[0].hand.indexOf('Heat Wave'); r.push(i >= 0, await g.play(0, 'Heat Wave', uebernommen ? ueber(0, { handIndex: i }) : { hero: 0, handIndex: i })); } return r; },
  sabrina: async () => { const r = []; for (const o of [{}, KNIGHT]) { const g = await game({ rawDeck: ['Quick Attack', 'Booby Trap', 'Quick Attack', 'Quick Attack'], heroes: [{ name: 'Sabrina, the Psychic Witch', sup: ['3-Headed Giant'] }] }, o, { phase: 2 }); r.push(await g.heroFx(0, 0), g.ps[0].discardPile.includes('3-Headed Giant')); } return r; },
  // Friendship erst mitten im Zug nutzbar; Necromancy unter Bound; Training unter Knight of Kings [B]
  friendship: async () => { const g = await game({ hand: ['Heal'], gold: 40, heroes: [{ hp: 100, st: GEFROREN, abil: [['Friendship'], x3('Support Magic')] }] }, {}, { phase: 2 }); const vor = JSON.stringify(g.state[0].additionalActions || []).includes('friendship'); await auftauen(g); return [vor, JSON.stringify(g.state[0].additionalActions || []).includes('friendship')]; },
  necromancy: async () => { const r = []; for (const s of [null, BOUND]) { const g = await game({ discard: [BIRD], heroes: [{ abil: [x3('Necromancy')], st: s }] }, {}, { phase: 2 }); r.push(await g.freeAbility(0, 0, 0)); } return r; },
  training: async () => { const r = []; for (const o of [{}, KNIGHT]) { const g = await game({ hand: [BIRD, 'Heal'], deck: ['Trade', 'Creativity'], heroes: [{ abil: [['Training', 'Training']] }] }, o, { phase: 2 }); r.push(await g.freeAbility(0, 0, 0), g.ps[0].discardPile.length); } return r; },
  // Creatures auf der Gegenseite, die dem Beschwörer gehören
  golem: async () => { const r = []; for (const [k, wert] of [['Poison Vial', c => c.poisoned], ['Acid Vial', c => c.currentHp]]) { const g = await game({ hand: ['Plant Golem', k], gold: 60, heroes: [{ abil: [SM3] }] }, {}, { phase: 3 }); g.on(/Plant Golem/, 'hero-1-0'); await g.play(0, 'Plant Golem'); if (g.gs.currentPhase < 4) await g.phase(4); g.on(new RegExp(k), 'equip-1-0-0', { kind: 'target' }); const da = !!g.inst(1, 0, 0); await g.play(0, k); const i = g.inst(1, 0, 0); r.push([da, i ? (wert(i.counters) ?? null) : 'besiegt']); } return r; },
  // Nur der Schaden wird umgeleitet: die Zusätze treffen das gewählte Ziel
  umleitung: async () => {
    const r = {};
    for (const [k, eigen, vor] of [['schwert', { sup: ['Blade of the Swamp Witch'] }], ['kalt', {}, 'Elixir of Cold']]) {
      const g = await game({ hand: ['Heavy Hit', ...(vor ? [vor] : [])], gold: 40, heroes: [{ abil: [F3], ...eigen }] }, { heroes: [{}, { sup: [TEMPESTE] }] }, { phase: 2 });
      if (vor) { g.on(/Elixir of Cold/, 'hero-0-0', { kind: 'target' }); await g.play(0, vor); } await g.phase(3); g.on(/Heavy Hit/, 'hero-1-0', { kind: 'target' }); g.on(/Tempeste/, true); const v = [g.hp(1, 0), g.hp(1, 1)]; await g.play(0, 'Heavy Hit');
      r[k] = [v[0] > g.hp(1, 0), v[1] > g.hp(1, 1), st(g, 1, 0), st(g, 1, 1)];
    }
    return r;
  },
  kalt: async () => {
    const r = {};
    const start = async (hand, ich, er) => { const g = await game({ hand: ['Elixir of Cold', ...hand], gold: 40, heroes: [ich] }, er, { phase: 2 }); g.on(/Elixir of Cold/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Elixir of Cold'); await g.phase(3); return g; };
    { const g = await start(['Heavy Hit'], { abil: [F3], atk: 200 }, { heroes: [{ sup: ['Exploding Skull'] }] }); g.on(/Heavy Hit/, 'equip-1-0-0', { kind: 'target' }); const v = g.hp(0, 0); await g.play(0, 'Heavy Hit'); r.skull = g.hp(0, 0) < v; }
    { const g = await start(['Phoenix Tackle'], { abil: [F3, DM3] }, { heroes: [{ hp: 900 }] }); g.on(/Phoenix Tackle/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Phoenix Tackle'); r.tackle = [st(g, 0, 0), st(g, 1, 0).includes('frozen')]; }
    { const g = await start(['Heavy Hit'], { abil: [F3], atk: 200 }, { heroes: [{ hp: 50, sup: ['Guardian Angel'] }] }); g.on(/Heavy Hit/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Heavy Hit'); r.engel = [g.hp(1, 0) > 0, st(g, 1, 0)]; }
    return r;
  },
  thieving: async () => { const r = []; for (const sup of [[], ['Guardian Angel']]) { const g = await game({ hand: ['Thieving Strike'], heroes: [{ abil: [F3], atk: 200 }] }, { hand: [BIRD, BIRD, BIRD], heroes: [{ hp: 50, maxHp: 50, sup }] }, { phase: 3 }); g.on(/Thieving Strike/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Thieving Strike'); r.push(zahl(g, /Thieving Strike — Steal/) > 0); } return r; },
  regen: async () => { const g = await game({ hand: ['Acid Vial'], gold: 40 }, { hand: ['Divine Gift of Rain'], heroes: [{ abil: [DE3, MA3] }] }, { phase: 2 }); const v = g.hp(1, 0); g.on(/Acid Vial/, 'hero-1-0', { kind: 'target' }); g.on(/Divine Gift of Rain/, true); await g.play(0, 'Acid Vial'); return [g.ps[1].discardPile.includes('Divine Gift of Rain'), g.hp(1, 0) < v]; },
  // Equipment
  meister: async () => { const r = []; for (const sup of [[], ["The Master's Sword"]]) { const g = await game({ hand: ['Surefire Shot'], heroes: [{ abil: [F3], atk: 100, sup }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3 }); g.on(/Surefire Shot/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Surefire Shot'); r.push(900 - g.hp(1, 0)); } return [r[1] > r[0]]; },
  backpack: async () => { const r = []; for (const hand of [[], ['Tool Freezer']]) { const g = await game({ hand: [BP], gold: 40, rawDeck: ['Quick Attack', 'Phalanx Pike', 'Quick Attack'] }, { hand, gold: 40 }, { phase: 2 }); g.on(/Phalanx Pike was activated/, true); g.on(/Backpack was activated/, 'no'); await g.play(0, BP); r.push([g.sup(0).flat().filter(Boolean), g.ps[0].discardPile.slice().sort()]); } return r; },
  backpackKnight: async () => { const g = await game({ hand: [BP], gold: 40, rawDeck: ['Quick Attack', 'Phalanx Pike', 'Quick Attack'] }, KNIGHT, { phase: 2 }); return [await g.play(0, BP), g.ps[0].hand.includes(BP)]; },
  explosivo: async () => { const g = await game({ hand: ['Burning Finger', 'Decapitating Strike'], heroes: [{ abil: [F3], sup: ["Explosivo's Sword"] }, { abil: [DM3] }] }, { heroes: [{ hp: 240, maxHp: 400 }] }, { phase: 3 }); const v = g.hp(1, 1); g.on(/Burning Finger/, 'hero-1-0', { kind: 'target' }); g.on(/Decapitating Strike/, true); await g.play(0, 'Burning Finger', { hero: 1 }); return [g.hp(1, 0) <= 0, g.hp(1, 1) < v]; },
  playMoney: async () => { const g = await game({ hand: ['Angelfeather Arrow', 'Play Money', 'Heavy Hit'], gold: 20, heroes: [{ abil: [F3] }] }, { heroes: [{ hp: 900 }] }, { phase: 2 }); g.ps[0]._handCostReductions = [5]; const G = g.ps[0].gold; g.on(/Angelfeather Arrow/, true); g.on(/Heavy Hit/, 'hero-1-0', { kind: 'target' }); await g.phase(3); g.ps[0]._handCostReductions = [5]; await g.play(0, 'Heavy Hit'); return [g.ps[0].discardPile.includes('Angelfeather Arrow') || g.ps[0].deletedPile.includes('Angelfeather Arrow'), G - g.ps[0].gold]; },
  // Curse als bezahlte zweite Aktion; Surprise wird nur einmal angeboten
  curse: async () => { const g = await game({ hand: ['Burning Finger', 'Curse'], heroes: [{ abil: [DM3, DE3], sup: ['Duigno, the Flaming Phoenix'] }] }, {}, { phase: 3 }); g.on(/Burning Finger/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Burning Finger'); g.on(/Curse/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Curse'); return st(g, 1, 1); },
  surprise: async () => { const r = []; for (const k of ['Fireball', 'Explosion', 'Burning Finger']) { const g = await game({ hand: [k], heroes: [{ abil: [DM3] }] }, { heroes: [{ sur: 'Booby Trap', abil: [DM3, DE3, F3] }] }, { phase: 3 }); g.on(new RegExp('^' + k), 'hero-1-0', { kind: 'target' }); for (let i = 0; i < 3; i++) g.on(/^Booby Trap/, 'no'); await g.play(0, k); r.push(zahl(g, /Booby Trap/)); } return r; },
  zeal: async () => { const g = await game({ hand: ['Divine Zeal'], heroes: [{ abil: [x3('Support Magic')], st: { poisoned: { stacks: 1, appliedTurn: 4, appliedBy: 1, unhealable: true } } }] }, {}, { phase: 3 }); return await g.play(0, 'Divine Zeal'); },
  // übernommene Heroes
  butterfly: async () => { const g = await game({ hand: ['Butterfly Cloud'] }, { heroes: [{ abil: [DM3, DE3, MA3] }] }, { phase: 3 }); await nehmen(g, 0, 1, 0); await g.play(0, 'Butterfly Cloud', ueber(0)); const a = st(g, 1, 0).includes('untargetable'); await g.end(); const b = st(g, 1, 0).includes('untargetable'); await g.end(); return [a, b, st(g, 1, 0).includes('untargetable')]; },
  aura: async () => { const g = await game({ hand: ['Icebolt'] }, { heroes: [{ abil: [DM3] }, { sup: ['Redirecting Aura'] }] }, { phase: 3 }); await nehmen(g, 0, 1, 0); g.on(/Icebolt/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Icebolt', ueber(0)); return zahl(g, /Redirecting Aura/) > 0; },
  interference: async () => { const g = await game({ hand: ['Flame Avalanche'], heroes: [{ abil: [DM3] }] }, { heroes: [{ abil: [x3('Interference')] }] }, { phase: 3 }); await nehmen(g, 0, 1, 0); const v = g.hp(1, 1); await g.play(0, 'Flame Avalanche'); return g.hp(1, 1) < v; },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
