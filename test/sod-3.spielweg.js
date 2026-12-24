'use strict';
// Hilfsprozess zu `sod-3.test.js` (kein eigener Test): mittlere Fehler aus PP SOD in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic'), DE = x3('Decay Magic');
const NULL = 'Null, the Mage Slayer', L = 'Layn, Defender of Deri', LM = "Layn, Master of Deri's Relic", HA = 'Earth-Shattering Hammer, Relic of Deri', BIRD = 'Bird', TOR = 'Defending the Gate';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const kp = (g, p, h, s) => { const i = g.inst(p, h, s); return i ? g.e.creatureCurrentHp(i) : null; };
const siege = { heroes: [{ sup: ['Siege'] }] };

const X = '???, the Shapeshifter', JEAN = 'Jean, the Pillaging Knight', FA = 'Furious Anger', HORSE = 'Tharxian Horse', SPY = "Spy in the Enemy's Camp";
const start = (g) => g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));
const zerstoere = async (g, von, inst) => { await g.run(g.e.actionDestroyCard({ name: 'Goldify', owner: von, controller: von }, inst)); await g.settle(); };
const nam = (g, p, h) => g.ps[p].heroes[h].name;

const SZENEN = {
  // 1) erst der Hammer, dann die Gestalt von Layn → Aufstieg ist bereit
  hammerDannLayn: async () => {
    const g = await game({ hand: [L, HA, LM], heroes: [{ name: X }] }, {}, { phase: 2 }); await start(g); await g.play(0, HA, { slot: 1 });
    const vor = !!g.ps[0].heroes[0].ascensionReady; await g.heroFx(0, 0); const n = [nam(g, 0, 0), !!g.ps[0].heroes[0].ascensionReady]; await g.play(0, LM); return [vor, n, nam(g, 0, 0)];
  },
  // 2) die angelegte Gestalt wandert zu einem anderen Hero → ??? wird sofort wieder ???, die Karte liegt bis zum Ende der Gegnerrunde dort
  gestaltWandert: async () => {
    const g = await game({ hand: [L, 'Slippery Fridge'], heroes: [{ name: X }] }, {}, { phase: 2 }); await g.heroFx(0, 0); const v = nam(g, 0, 0);
    await g.play(0, 'Slippery Fridge'); const n = [nam(g, 0, 0), g.inst(0, 1, 0)?.name || null]; await g.end(); const e = !!g.inst(0, 1, 0); await g.end(); return [v, n, e, !!g.inst(0, 1, 0)];
  },
  // 3) Javelin Throw wirft auch einen angelegten Hero
  javelin: async () => {
    const g = await game({ hand: [NULL, 'Javelin Throw'], heroes: [{ name: X, abil: [KF] }] }, {}, { phase: 2 }); await g.heroFx(0, 0); g.on(/hurls/, 'hero-1-0', { kind: 'target' });
    const a = await g.play(0, 'Javelin Throw'); return [a !== false, nam(g, 0, 0), g.ps[0].discardPile.includes(NULL), g.hp(1, 0) < 400];
  },
  // 4) Jean reagiert auf Soul Shard Ren und Cool Birthday Girl Monia (Karten aus dem Deck in die Ablage)
  jean: async () => {
    const a = await game({ discard: ['Soul Shard Ren'], deck: ['Quick Attack', BIRD, 'Duel', 'Bluff', 'Golden Apple'], heroes: [{ abil: [['Necromancy'], SM] }] }, { heroes: [{ name: JEAN }] }, { phase: 2 });
    a.on(/Ren/, { optionId: 'discard' }, { kind: 'optionPicker' }); const da = a.ps[0].mainDeck.length; await a.freeAbility(0, 0, 0);
    const b = await game({ hand: ['Quick Attack'], heroes: [{ name: JEAN, abil: [KF] }] }, { deck: [BIRD, 'Duel', 'Bluff', 'Golden Apple'], heroes: [{ name: 'Cool Birthday Girl Monia', sup: [BIRD] }] }, { phase: 3 });
    b.on(/Quick/, 'equip-1-0-0', { kind: 'target' }); await b.play(0, 'Quick Attack'); return [[zahl(a, /Jean/), da - a.ps[0].mainDeck.length], [zahl(b, /Jean/), b.ps[1].discardPile.length]];
  },
  // 5) Hammer Throw: die Artefakt-Sperre gilt nur im nächsten Zug des Getroffenen
  hammerThrow: async () => {
    const g = await game({ hand: ['Hammer Throw'], heroes: [{ abil: [KF] }] }, { hand: [BIRD] }, { phase: 3 }); g.on(/Hammer/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Hammer Throw');
    const r = [!!g.ps[1].itemLocked]; for (let k = 0; k < 4; k++) { await g.end(); r.push([g.gs.turn, !!g.ps[1].itemLocked]); } return r;
  },
  // 6+7) Tharxian Horse: Beschwörungssperre, Off Duty, Kosten beim Beschwörer
  horse: async () => {
    const mk = (a, b) => game({ hand: ['Fireball', ...(a.hand || [])], heroes: [{ abil: [DM], hp: 50 }, { abil: [DE] }] }, { discard: ['Bird'], heroes: [{ abil: [MA, SM], sup: [BIRD], sur: HORSE }], ...b }, { phase: 3 });
    const r = [];
    { const g = await mk({}, {}); g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball'); r.push(['normal', g.sup(1).flat().filter(Boolean).length]); }
    { const g = await mk({ hand: ['Off Duty'] }, {}); g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball'); r.push(['Off Duty', zahl(g, /Activate Off Duty/), g.sup(1).flat().filter(Boolean).length]); }
    { const g = await mk({}, { hand: ['Grinning Cat'] }); g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball'); r.push(['Grinning Cat', g.sup(1).flat().filter(Boolean).length]); }
    { const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM], hp: 50 }, { abil: [SM] }] }, { discard: ['Foresta, the Guard'], heroes: [{ abil: [MA], sup: [BIRD, BIRD], sur: HORSE }] }, { phase: 3 }); await klau(g, 1, 0, 1);
      g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); g.on(/Foresta/, (pt) => pt.validTargets.slice(0, 2).map(t => t.id), { kind: 'target' }); await g.play(0, 'Fireball'); r.push(['Kosten', g.hp(0, 1), g.hp(1, 1), g.ps[1].discardPile.filter(c => c === BIRD).length]); }
    return r;
  },
  // 8) Defending the Gate: spätere, eigenständige Effekte derselben Kette bekommen ein eigenes Fenster
  torSpaeter: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) {
      const g = await game({ hand: ['Great Offensive'], heroes: [{ abil: [DM, SU], sup: ['Cavalry', 'Cavalry'] }] }, { heroes: [{ abil: [MA], sup: [BIRD], sur: TOR }] }, { phase: 3 }); let n = 0;
      g.on(/Gate/, () => (++n === 1 && ja === 'yes') ? { confirmed: false } : { confirmed: ja === 'yes' }, { kind: 'confirm', always: true }); g.on(/Cavalry/, 'hero-1-0', { kind: 'target', always: true });
      await g.play(0, 'Great Offensive'); r.push([zahl(g, /Defending the Gate/), kp(g, 1, 0, 0)]);
    }
    return r;
  },
  // 9) Front Soldier annulliert keine Creature-Effekte in der Kette (Spearman)
  frontSoldier: async () => {
    const g = await game({ hand: ['Front Soldier'], heroes: [{ abil: [SM], sup: ['Cannon Tower'] }] }, { heroes: [{ sup: ['Spearman'] }] }, { phase: 2 }); g.on(/Cannon Tower/, 'hero-1-0', { kind: 'target' });
    await g.creature(0, 0, 0); return [zahl(g, /Activate Spearman/), zahl(g, /Activate Front Soldier/), g.hp(1, 0)];
  },
  // 10) Field Standard: Creatures unter besiegten Heroes und auf der Gegnerseite
  fieldStandard: async () => {
    const r = [];
    { const g = await game({ hand: ['Field Standard'], gold: 20, heroes: [{ sup: ['Cavalry'] }] }, {}, { phase: 2 }); await g.creature(0, 0, 0); g.ps[0].heroes[0].hp = 0; const a = await g.play(0, 'Field Standard'); r.push([a !== false, zahl(g, /Field Standard/)]); }
    { const g = await game({ hand: ['Field Standard', 'Cavalry'], gold: 20 }, { heroes: [{ abil: [SM] }] }, { phase: 3 }); await klau(g, 0, 1, 0); await g.play(0, 'Cavalry', { hero: 0, heroOwner: 1, charmedOwner: 1 }); await g.end(); await g.end(); await g.creature(0, 0, 0, { owner: 1, heroOwner: 1, charmedOwner: 1 }); g.prompts.length = 0; const a = await g.play(0, 'Field Standard'); r.push([a !== false, zahl(g, /Field Standard/)]); }
    return r;
  },
  // 11+12) Furious Anger: eigene Kopie der zerstörenden Karte, Surprise eines übernommenen Heroes, gestohlene Creature, Ausrüstung unter Tempeste Moana
  furiousAnger: async () => {
    const r = []; const ich = (x = {}) => ({ hand: [FA, 'Draw', ...(x.hand || [])], gold: 20, heroes: [{ abil: [MA, DE] }, ...(x.heroes || [])] });
    const frage = (g) => g.find(/Activate Furious Anger/).map(p => p.pi);
    { const g = await game({ hand: ['Goldify'], heroes: [{ abil: [DE] }] }, { ...ich({ hand: ['Goldify'] }), heroes: [{ abil: [MA, DE], sup: [BIRD] }] }, { phase: 3 }); g.on(/Goldify/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Goldify'); r.push(['Kopie', frage(g)]); }
    for (const sitz of [0, 1]) {
      const a = ich(), b = { hand: ['Trap Sabotage'], heroes: [{ abil: [MA, DE], sur: 'Booby Trap' }] }; const g = await game(sitz ? b : a, sitz ? a : b, { phase: 3, active: 1 - sitz });
      await klau(g, sitz, 1 - sitz, 0); await g.run(g.e.actionDestroyCard({ name: 'Trap Sabotage', owner: 1 - sitz, controller: 1 - sitz }, g.e.cardInstances.find(c => c.name === 'Booby Trap'))); await g.settle(); r.push(['Surprise', sitz, frage(g)]);
    }
    { const g = await game(ich(), { heroes: [{ sup: [BIRD] }] }, { phase: 2, active: 1 }); await g.run(g.e.actionStealCreature(0, g.inst(1, 0, 0), { permanent: true, sourceName: 'x' })); await g.settle();
      const i = g.e.cardInstances.find(c => c.name === BIRD && c.zone === 'support'); const k = i.controller; await zerstoere(g, 1, i); r.push(['gestohlen', k, frage(g)]); }
    { const g = await game({ gold: 20, heroes: [{ name: 'Tempeste Moana, the Rain Singer' }] }, ich({ hand: ['Warhorse'] }), { phase: 2, active: 1 }); await g.play(1, 'Warhorse'); const i = g.inst(1, 0, 0); const t = g.e.getEffectiveCardData(i).cardType; await zerstoere(g, 0, i); r.push(['Moana', t, frage(g)]); }
    return r;
  },
  // 13) Spike Trap: Boris verzichtet auf beide Abwürfe zusammen
  spikeBoris: async () => {
    const g = await game({ hand: ['Quick Attack', BIRD, 'Bluff'], heroes: [{ abil: [KF] }, { name: 'Boris, the Guardian of Blackport' }] }, { heroes: [{ abil: [MA, DE], sur: 'Spike Trap' }] }, { phase: 3 });
    g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack'); return [zahl(g, /Boris/), g.ps[0].hand.length, g.hp(1, 0) < 400];
  },
  // 14) Spy bei Artifact-Creatures
  spy: async () => {
    const g = await game({ hand: [SPY], heroes: [{ abil: [MA, SU, DE] }] }, { hand: ['Debt-O-Tron Model Loan Shredder', BIRD], gold: 0 }, { phase: 2, active: 1 });
    g.ps[1].gold = -1; await g.play(1, 'Debt-O-Tron Model Loan Shredder'); return [!!g.inst(1, 0, 0), zahl(g, /Activate Spy/)];
  },
  // 15) Mass Routing nimmt auch die von Tempeste Moana verwandelte Ausrüstung mit
  massRouting: async () => {
    const g = await game({ hand: ['Mass Routing'], heroes: [{ name: 'Tempeste Moana, the Rain Singer', abil: [DE, SU, MA] }] }, { hand: ['Warhorse'], gold: 20 }, { phase: 2, active: 1 });
    await g.play(1, 'Warhorse'); const v = !!g.inst(1, 0, 0); await g.end(); await g.phase(3); const a = await g.play(0, 'Mass Routing'); return [v, a !== false, !!g.inst(1, 0, 0)];
  },
  // 16+17) Siege: Masterpiece spielbar (die Karte kommt nicht auf die Hand); Deepsea Treasure und Birthday Present nicht
  siege: async () => {
    const r = [];
    for (const s of [{}, siege]) {
      { const g = await game({ hand: ['Masterpiece'], deck: ['Quick Attack', 'Spike Trap'], heroes: [{ abil: [MA] }] }, s, { phase: 4 }); const a = await g.play(0, 'Masterpiece'); r.push(['Masterpiece', a !== false, g.ps[0].surpriseZones.flat()]); }
      for (const k of ['Deepsea Treasure', 'Birthday Present']) { const g = await game({ hand: [k], gold: 30, deck: ['Quick Attack', BIRD, 'Cute Bird', 'Spearman'], heroes: [{ abil: [SU] }] }, s, { phase: k === 'Birthday Present' ? 2 : 3 }); const a = await g.play(0, k); r.push([k, a !== false, g.ps[0].hand.filter(c => /Bird$|Spear/.test(c)).length]); }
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
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
