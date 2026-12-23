'use strict';
// Hilfsprozess zu `around-world-2-2.test.js` (kein eigener Test): Regelentscheidungen zu „Around the World 2" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const zahl = (g, re) => g.find(re).length;
const schaden = async (g, von, seite, hero, wieviel, x = {}) => { await g.run(g.e.actionDealDamage({ name: 'x', owner: von, heroIdx: 0 }, g.ps[seite].heroes[hero], wieviel, x.typ || 'other')); await g.settle(); };
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());

const TUSHU = 'Tushu, the Knowledge Keeper';
const rolle = async (g, seite, hero, slot, name) => { const s = g.e.safePlaceInSupport(name, seite, hero, slot, { teilName: 'Scroll Token' }); require('../cards/effects/tushu-the-knowledge-keeper').puzzleSupportKarte(g.e, s.inst); await g.settle(); };

const SZENEN = {
  // 2: „as if you played it from your hand" — The Master's Plan antwortet
  masterPlan: async () => {
    const MP = "The Master's Plan", r = [];
    const f = await game({ hand: ['Icebolt'], deck: ['Fireball'], heroes: [{ name: 'Friedhelm, the Misled Avenger', abil: [DM] }, { abil: [DE] }] }, { hand: [MP], heroes: [{ abil: [DE] }] }, { phase: 3 });
    f.on(/Friedhelm/, 'Fireball', { kind: 'cardGallery' }); const hp = f.hp(1, 0) + f.hp(1, 1) + f.hp(1, 2); await f.heroFx(0, 0);
    r.push([f.ps[1].discardPile.includes(MP), hp === f.hp(1, 0) + f.hp(1, 1) + f.hp(1, 2), f.find(/Your card was negated/).length]);
    const t = await game({ hand: ['Icebolt'], heroes: [{ name: TUSHU, abil: [DM] }, { abil: [DE] }] }, { hand: [MP], heroes: [{ abil: [DE] }] }, { phase: 2 }); await rolle(t, 0, 0, 0, 'Fireball');
    t.on(/Tushu/, { optionId: 'scroll_cast' }, { kind: 'optionPicker' }); await t.heroFx(0, 0);
    r.push([t.ps[1].discardPile.includes(MP), t.find(/Your card was negated/).length, t.sup(0)[0][0], t.gs.currentPhase]);
    return r;
  },
  // 3: Baihu wählt auch Stunned Ziele, der längere Timer gilt
  baihu: async () => {
    const g = await game({ heroes: [{ sup: ['Cardinal Beast Baihu'] }] }, { heroes: [{ st: { stunned: { appliedTurn: 5, appliedBy: 0, duration: 1 } }, sup: ['Bird'] }] });
    g.on(/Baihu/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); const s = g.ps[1].heroes[0].statuses.stunned; await schaden(g, 0, 1, 0, 50);
    const k = await game({ heroes: [{ sup: ['Cardinal Beast Baihu'] }] }, { heroes: [{ sup: ['Bird'] }] }); await k.run(k.e.applyCreatureStatus(k.inst(1, 0, 0), 'stunned', { duration: 1, sourceOwner: 0, source: 'x' }));
    k.on(/Baihu/, 'equip-1-0-0', { kind: 'target' }); await k.creature(0, 0, 0); const c = k.inst(1, 0, 0).counters;
    return [s && [s.duration, !!s._petrified], g.hp(1, 0), [c.stunnedDuration, !!c._petrified]];
  },
  // 4: Ghuanjun nach einem Spell
  ghuanjun: async () => {
    const G = 'Ghuanjun, the Undead Martial Artist', r = [];
    for (const attacke of [true, false]) {
      const g = await game({ hand: ['Icebolt', ...(attacke ? ['Quick Attack', 'Heavy Hit'] : [])], rawDeck: Array(12).fill('Bird'), heroes: [{ name: G, abil: [DE, KF] }] }, {}, { phase: 3 });
      g.on(/^(?!Ghuan)/, 'hero-1-0', { kind: 'target', always: true }); await g.play(0, 'Icebolt'); const frage = zahl(g, /combo/i), ph = g.gs.currentPhase;
      const gespielt = attacke ? [await g.play(0, 'Heavy Hit')] : []; r.push([frage, ph, ...gespielt, g.gs.currentPhase]);
    }
    return r;
  },
  // 5: Tushu löscht auch gegnerische Scroll Tokens
  tushu: async () => {
    const g = await game({ heroes: [{ name: TUSHU, abil: [DM] }] }, {}, { phase: 2 }); await rolle(g, 1, 0, 0, 'Fireball'); const vor = g.sup(1)[0][0]; const hp = g.hp(1, 0) + g.hp(1, 1) + g.hp(1, 2);
    g.on(/Tushu/, { optionId: 'scroll_cast' }, { kind: 'optionPicker' }); await g.heroFx(0, 0); return [vor, g.sup(1)[0][0], g.ps[1].discardPile, g.ps[0].discardPile, g.hp(1, 0) + g.hp(1, 1) + g.hp(1, 2) < hp];
  },
  // 6: Champion, the Eye of the Storm vor Smug Coin
  auge: async () => {
    const r = [];
    for (const n of [2, 0]) {
      const g = await game({ hand: ['Bird', 'Beer'], heroes: [{ name: 'Champion, the Eye of the Storm' }, { hp: 60, sup: ['Smug Coin'] }] }, {});
      g.on(/Champion/, (ep) => ({ selectedCards: ep.eligibleIndices.slice(0, n).map(i => ({ handIndex: i, cardName: g.ps[0].hand[i] })) })); await schaden(g, 1, 0, 1, 100); r.push([g.hp(0, 1), g.sup(0)[1][0]]);
    }
    return r;
  },
  // 8: zwei Tempestes — der Spieler wählt, welche er löscht
  tempeluna: async () => {
    const T = 'Tempeste, the Weather Fairy', r = [];
    for (const idx of [1, 2]) {
      const g = await game({ hand: ['Tempeluna, the Convergence Fairy'], heroes: [{ name: 'Luna, the Flame Fairy' }, { name: T }, { name: T }] }, {});
      g.on(/Tempeluna/, 'hero-0-' + idx, { kind: 'target' }); await g.run(g.e.performAscension(0, 0, 'Tempeluna, the Convergence Fairy', 0)); await g.settle();
      r.push(g.ps[0].heroes.map(h => (h?.name || '').split(',')[0]));
    }
    return r;
  },
  // 9: gestohlene Laki löst Luck Counter auch ohne eigenen Tri Fecta/Tri Ad ein; mit Tri fragt nur der Held (einmal)
  laki: async () => {
    const r = [];
    for (const [gestohlen, name] of [[true, 'Gon, the Frostbringer'], [false, 'Gon, the Frostbringer'], [false, 'Tri Ad, the Puppet Mistress']]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { heroes: [{ name, ...(gestohlen ? {} : { sup: ['Lucky Puppet Laki'] }) }, {}, {}] }, { phase: 3 });
      if (gestohlen) { const l = await g.run(g.e.summonCreatureWithHooks('Lucky Puppet Laki', 0, 1, 0, { skipReactionCheck: true })); l.inst.controller = 1; }
      g.ps[1].heroes[0]._luckCounter = 1; const hp = [0, 1].map(i => g.hp(1, i)); let n = 0;
      g.on(/Lucky Puppet Laki/, () => { n++; return { confirmed: true }; }, { kind: 'confirm', always: true }); g.on(/Lucky Puppet Laki/, 'hero-1-1', { kind: 'target' });
      g.on(/Quick Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack'); r.push([n, hp[0] - g.hp(1, 0), hp[1] - g.hp(1, 1) > 0, !!g.ps[1].heroes[0]._luckCounter]);
    }
    return r;
  },
  // 11: Begin the Race! — jeder Held darf ausgelassen werden
  rennen: async () => {
    const r = [];
    for (const alle of [false, true]) {
      const g = await game({ hand: ['Begin the Race!'], rawDeck: ['Bird', 'Bird', 'Bird', 'Bird', 'Bird', 'Bird'], heroes: [{ abil: [SU, MA, SM], sup: ['Frog Race Boat'] }, { sup: ['Whale Race Boat'] }, { sup: ['Snake Race Boat'] }] }, {}, { phase: 3 });
      let n = 0; g.on(/Begin the Race/, (ep) => (n++ === 1 && !alle ? { cardName: 'Bird', source: 'deck' } : { cancelled: true }), { always: true, kind: 'cardGallery' }); await g.play(0, 'Begin the Race!');
      r.push([n, g.sup(0).map(h => h.flat().filter(x => x === 'Bird').length), g.ps[0].hand.includes('Begin the Race!')]);
    }
    return r;
  },
  // 12: auch aus dem Potion Deck gespielte Potions zählen (Colored Snow, Potion Launcher) — die nächste ist die zweite für Local Idol; der Effekt einer Sparrow-Potion-Creature zählt nicht
  zaehlung: async () => {
    const g = await game({ rawDeck: Array(9).fill('Bird'), potions: Array(8).fill('Potion of Greed'), discard: ['Future Tech Potion Launcher'], heroes: [{ sup: ['Mischief Militia - Colored Snow', 'Future Tech Potion Launcher'] }] }, {});
    const z = () => g.ps[0].potionsUsedThisTurn || 0; const r = [z()]; g.on(/Colored Snow/, { confirmed: true }, { kind: 'confirm' });
    await g.run(g.e.addHeroStatus(1, 0, 'frozen', { sourceOwner: 0, source: 'x', appliedBy: 0 })); await g.settle(); r.push(z()); await g.equip(0, 0, 1); r.push(z());
    const { loesePotionAus } = require('../cards/effects/_potion-shared'); g.ps[0].potionLocked = false; await g.run(loesePotionAus(g.e, 0, 'Potion of Greed', { zaehltNicht: true })); r.push(z()); return r;
  },
  // 13: Spice Mortar — die Potion ist Pflicht, und nur eine der obersten 10
  moerser: async () => {
    const r = [];
    for (const antwort of [{ cancelled: true }, { cardName: 'Beer' }, { cardName: 'Potion of Greed', source: 'deck' }]) {
      const g = await game({ hand: ['Spice Mortar'], rawDeck: ['Bird'] }, { rawDeck: ['Bird', 'Magnetic Potion', ...Array(9).fill('Bird'), 'Potion of Greed'] });
      g.on(/Spice Mortar/, antwort, { kind: 'deckPeekPick' }); await g.play(0, 'Spice Mortar'); r.push(g.ps[0].hand.filter(c => c !== 'Spice Mortar'));
    }
    return r;
  },
  // 38: Colored Snow — Creature beschwören, Spell wirken, Artifact spielen, jeweils mit Kosten; Unmögliches wird gelöscht
  schnee: async () => {
    const r = []; const t = async (karte, ich = {}, er = {}, was = () => 0, regeln = []) => {
      const g = await game({ rawDeck: Array(9).fill('Bird'), potions: [karte, 'Magnetic Potion'], gold: 20, ...ich, heroes: [{ abil: [SM, DM], sup: ['Mischief Militia - Colored Snow'], ...(ich.held || {}) }, ...(ich.rest || [])] }, er);
      g.ps[0].potionDeck = [karte, 'Magnetic Potion']; g.on(/Colored Snow/, { confirmed: true }, { kind: 'confirm' }); g.on(/Colored Snow/, 'hero-0-0', { kind: 'target' }); for (const x of regeln) g.on(...x);
      await g.run(g.e.addHeroStatus(1, 0, 'frozen', { sourceOwner: 0, source: 'x', appliedBy: 0 })); await g.settle();
      r.push([karte, g.ps[0].potionDeck.length, g.ps[0].discardPile.includes(karte), g.ps[0].deletedPile.includes(karte), g.ps[0].gold, was(g)]);
    };
    await t('Bird', {}, {}, g => g.sup(0)[0].flat().includes('Bird'));
    await t('Blue-Ice Dragon', { held: { abil: [DM, SM], sup: ['Mischief Militia - Colored Snow', 'Bird', 'Bird'] } }, {}, g => [g.sup(0)[0].flat(), g.ps[0].discardPile.filter(c => c === 'Bird').length]);
    await t('Blue-Ice Dragon', { held: { abil: [DM, SM], sup: ['Mischief Militia - Colored Snow'] } });
    await t('Icebolt', {}, {}, g => g.hp(1, 1) , [[/Icebolt/, 'hero-1-1', { kind: 'target' }]]);
    await t('Treasure Chest', {}, {}, g => g.ps[0].hand.length);
    await t('Snake Race Boat', {}, {}, g => g.sup(0).flat(2).includes('Snake Race Boat'));
    await t('Snake Race Boat', { gold: 0 });
    await t('Fireball', { held: { abil: [SM, SM, SM] }, rest: [{ abil: [SM] }, { abil: [SM] }] });
    return r;
  },
  // 16: Nimble Monkee reserviert ihre Zone; Criminal Monkee kann an die Bezahlung nur gekettet werden, wenn noch eine andere frei ist
  nimble: async () => {
    const r = [];
    for (const frei of [1, 2]) {
      const g = await game({ hand: ['Nimble Monkee', 'Criminal Monkee'], gold: 0, heroes: [{ abil: [SM], sup: ['Bird', ...(frei === 1 ? ['Bird'] : [])] }, { sup: x3('Bird') }, { sup: x3('Bird') }] }, {}, { phase: 2 });
      g.ps[0].gold = 4; g.on(/Monkee/, { confirmed: true }, { kind: 'confirm', always: true }); await g.run(g.e.actionGainGold(0, 4, { name: 'x', owner: 0 })); await g.settle();
      r.push([g.sup(0)[0].flat().filter(c => /Monkee/.test(c)), g.ps[0].gold, g.ps[0].hand]);
    }
    return r;
  },
  // 17: Dive Bomblebee darf die gegnerische Area wählen — sie geht unter das Deck
  bomblebee: async () => {
    const g = await game({ heroes: [{ sup: ['Dive Bomblebee'] }] }, { area: 'Gloomy Village', rawDeck: ['Quick Attack', 'Quick Attack', 'Quick Attack'], heroes: [{ sup: ['Bird'] }] });
    let ids = []; g.on(/Dive Bomblebee/, (ep) => { ids = (ep.validTargets || ep.targets || []).map(t => t.id); return ids.find(i => /area/.test(i)); }, { kind: 'target' });
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: 0 }, g.inst(1, 0, 0))); await g.settle();
    return [ids.filter(i => /area/.test(i)).length, g.gs.areaZones[1], g.ps[1].mainDeck.at(-1)];
  },
  // 18: zwei Rider Wargs — nur einer reagiert, danach gilt die Creature als geopfert (auch für Core Explosion)
  rider: async () => {
    const g = await game({ hand: ['Chaorc Rider Warg', 'Chaorc Rider Warg'], heroes: [{ abil: [SM], sup: ['Bird', 'Chaorc Ruin Mourner'] }] }, {}, { active: 1 });
    let n = 0; g.on(/Rider Warg/, () => { n++; return { confirmed: true }; }, { kind: 'confirm', always: true }); g.on(/Ruin Mourner/, 'hero-1-0', { kind: 'target', always: true }); const hp = g.hp(1, 0);
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0))); await g.settle();
    return [n, g.ps[0].hand, hp - g.hp(1, 0)];
  },
  // 19: Calamitusk — das eigene Opfer senkt Ruin Mourner schon für die Aktivierbarkeit
  calamitusk: async () => {
    const r = [];
    for (const sm of [2, 1]) {
      const g = await game({ hand: ['Chaorc Ruin Mourner'], rawDeck: Array(9).fill('Quick Attack'), heroes: [{ name: 'Calamitusk, the Chaorc War Chief', abil: [Array(sm).fill('Summoning Magic')], sup: ['Bird'] }] }, {}, { phase: 2 });
      g.on(/Calamitusk/, 'equip-0-0-0', { kind: 'target' }); await g.heroFx(0, 0); r.push([g.sup(0)[0].flat().filter(Boolean), g.ps[0]._creaturesSacrificedThisTurn || 0]);
    }
    return r;
  },
  // 20: Cannon Fodder, frisch: opferbar; negiert: nicht
  fodder: async () => {
    const r = [];
    for (const neg of [false, true]) {
      const g = await game({ heroes: [{ sup: ['Chaorc Cannon Fodder'] }] }, {}); const i = g.inst(0, 0, 0); i.turnPlayed = g.gs.turn; if (neg) i.counters.negated = 1;
      r.push(require('../cards/effects/_chaorcs-shared').chaorcFreshSacCandidates(g.e, 0, null).length);
    }
    return r;
  },
  // 21: unter Moana gilt der Kontrolleur der CREATURE (Trumpet am übernommenen Helden schießt für den, der sie führt); an einem geliehenen Helden angelegt gehört sie dem Übernehmer
  moana: async () => {
    const M = 'Tempeste Moana, the Rain Singer', TT = 'Thunder Trumpet', r = [];
    for (const moana of [true, false]) {
      const g = await game({ gold: 60, hand: [TT], heroes: [moana ? { name: M } : {}, {}, {}] }, {}, { phase: 2 }); await g.play(0, TT, { hero: 1, slot: 0 }); await klau(g, 1, 0, 1);
      const i = g.e.cardInstances.find(x => x.name === TT && x.zone === 'support'); const vor = g.prompts.length; const k = g.e.effektiveSeiten(i).controller; await g.run(g.e.actionMoveCard(i, 'discard', -1, -1, { source: 'x' })); await g.settle();
      r.push([k, g.prompts.slice(vor).filter(p => /Trumpet/.test(p.title)).map(p => p.pi)]);
    }
    const g = await game({ gold: 60, hand: ['Smug Coin'], heroes: [{ name: M }, {}, {}] }, {}, { phase: 2 }); await klau(g, 0, 1, 0); await g.play(0, 'Smug Coin', { hero: 0, slot: 0, charmedOwner: 1, owner: 1, heroOwner: 1 });
    const i = g.e.cardInstances.find(x => x.name === 'Smug Coin' && x.zone === 'support'); r.push(i ? [g.e.physicalSide(i), g.e.kontrolleurVon(i), !!i.counters._moanaCreature] : null); return r;
  },
  // 23: nur der Schaden wird umgeleitet → Freeze/Stun treffen das ursprüngliche Ziel (Hero und Creature); Martyry leitet alles um → der Neue nimmt beides
  umleiten: async () => {
    const DM = [['Destruction Magic', 'Destruction Magic', 'Destruction Magic'], ['Fighting', 'Fighting', 'Fighting']], r = [];
    const st = (g, h) => [500 - g.hp(1, h), Object.keys(g.ps[1].heroes[h].statuses || {}).filter(k => /frozen|stunned/.test(k))];
    const wer = (k) => ({ heroes: [{ sup: k === 'P' ? ['Prophecy of Tempeste'] : k === 'C' ? ['Mean Cute Cat'] : [], abil: [['Decay Magic', 'Decay Magic', 'Decay Magic'], ['Support Magic', 'Support Magic', 'Support Magic']] }, { sup: ['Cavalry'] }], hand: k === 'M' ? ['Martyry'] : [] });
    for (const [k, spell, ziel] of [['P', 'Icebolt', 'hero-1-1'], ['P', 'Heavy Hit', 'hero-1-1'], ['P', 'Icebolt', 'equip-1-1-0'], ['M', 'Icebolt', 'hero-1-1'], ['-', 'Icebolt', 'hero-1-1']]) {
      const g = await game({ hand: [spell], heroes: [{ abil: DM, atk: 100 }] }, wer(k), { phase: 3 });
      g.on(/Icebolt|Heavy Hit/, ziel, { kind: 'target' }); g.on(/Prophecy|Martyry/, { confirmed: true }, { kind: 'confirm', always: true }); await g.play(0, spell, { hero: 0 });
      const c = g.inst(1, 1, 0); r.push([st(g, 0), st(g, 1), c ? [c.counters.currentHp ?? 'voll', !!c.counters.frozen] : null]);
    }
    return r;
  },
  // 27/28: ein negierter Treffer (Idej Projection, Homerun!, Accidental Dodge) löst keine Treffer-Effekte des Angreifers aus; ohne Negation schon
  negiert: async () => {
    const F3 = ['Fighting', 'Fighting', 'Fighting'], r = [];
    for (const wehr of ['', 'Projection', 'Homerun!', 'Accidental Dodge']) {
      const z = [];
      for (const was of ['Blade of the Frostbringer', 'Idej Sword - Onima', 'Reiza, the Chief Tormentor']) {
        const held = /Reiza/.test(was) ? { name: was } : /Onima/.test(was) ? { name: 'Idej Lord Daiyo', sup: [was] } : { sup: [was] };
        const g = await game({ hand: ['Quick Attack'], heroes: [{ ...held, atk: 50, abil: [F3] }] },
          { gold: 20, hand: wehr && wehr !== 'Projection' ? [wehr] : [], heroes: [{ hp: wehr === 'Homerun!' ? 40 : 900, maxHp: wehr === 'Homerun!' ? 40 : 900, name: wehr === 'Projection' ? 'Idej Lord Daiyo' : undefined, sup: wehr === 'Projection' ? ['Idej Projection'] : [], abil: [['Luck'], ['Wealth'], F3] }] }, { phase: 3 });
        const hp = g.hp(1, 0); g.on(/Quick Attack/, 'hero-1-0', { kind: 'target' }); g.on(/Projection|Homerun|Dodge/, { confirmed: true }, { kind: 'confirm', always: true }); await g.play(0, 'Quick Attack', { hero: 0 });
        z.push([hp - g.hp(1, 0) > 0, Object.keys(g.ps[1].heroes[0].statuses || {}).filter(k => /frozen|stunned|poisoned/.test(k)).length + g.prompts.filter(p => /Onima/.test(p.title)).length]);
      }
      r.push([wehr, z]);
    }
    return r;
  },
  // 29: Kogarasu zählt auch den Spell, den der Hero vor dem Ausrüsten gewirkt hat; ohne Schwert bleibt der zweite erlaubt
  kogarasu: async () => {
    const r = [];
    for (const schwert of [true, false]) {
      const g = await game({ gold: 40, hand: ['Burning Finger', 'Burning Finger', 'Idej Sword - Kogarasu'], heroes: [{ name: 'Idej Lord Daiyo', abil: [['Destruction Magic', 'Destruction Magic', 'Destruction Magic'], ['Fighting']] }] }, {}, { phase: 3 });
      g.on(/Burning Finger/, 'hero-1-0', { kind: 'target', always: true }); await g.play(0, 'Burning Finger', { hero: 0 });
      if (schwert) await g.play(0, 'Idej Sword - Kogarasu', { hero: 0, slot: 0 });
      g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = []; g.gs._actionsPlayedThisPhase = 0; await g.settle(); await g.play(0, 'Burning Finger', { hero: 0 });
      r.push([g.sup(0)[0].flat().filter(Boolean), g.ps[0].hand.filter(c => c === 'Burning Finger').length]);
    }
    return r;
  },
  // 30: Koperniko — Suche durch ein Artifact: Zusatzkarte; durch eine Attack (Unlikely Encounter): nein
  koperniko: async () => {
    const r = [], K = 'Koperniko, the Stargazer', D = ['Bird', 'Cute Bird', 'Fireball', 'Wheels', 'Quick Attack', 'Heavy Hit'];
    for (const [karte, ph] of [['Magnetic Glove', 2], ['Unlikely Encounter', 3]]) {
      const g = await game({ gold: 30, hand: [karte], deck: D, heroes: [{ name: K, abil: [['Fighting', 'Fighting', 'Fighting']] }] }, {}, { phase: ph }); await g.play(0, karte, { hero: 0 });
      r.push([g.find(/Koperniko/).length > 0, g.ps[0].hand]);
    }
    return r;
  },
  // 31: The Sacred Jewel — „No": gespielt, ohne Wirkung in die Ablage; „Yes": beide ziehen
  jewel: async () => {
    const r = [];
    for (const ja of [false, true]) {
      const g = await game({ hand: ['The Sacred Jewel'] }, {}, { phase: 2 }); g.on(/Sacred Jewel/, ja ? { confirmed: true } : null, { kind: 'confirm' }); await g.play(0, 'The Sacred Jewel');
      r.push([g.ps[0].hand.length, g.ps[1].hand.length, g.ps[0].discardPile]);
    }
    return r;
  },
  // 32: Terror Tengu — alles auf einmal wählen, gleichzeitig beschwören (Oni zählt die Ablage VOR der Entnahme), dann Zugende; ein zweiter Tengu beendet den Zug nicht zu früh
  tengu: async () => {
    const T = 'Rebelliokai Terror Tengu', B = 'Rebelliokai Backup Bakus', K = 'Rebelliokai Camouflaged Kappa', Y = 'Rebelliokai Courtly Kirin', Z = 'Rebelliokai Kind Kitsune', O = 'Rebelliokai Oblivious Oni', N = 'Rebelliokai Timid Tanuki', r = [];
    for (const [ablage, wahl] of [[[B, K, Y, Z, O], [B, K, O]], [[O], null], [[T, B, K, N, Z], [T, B, K]]]) {
      const g = await game({ hand: [T], discard: ablage, heroes: [{ abil: [SM] }, { abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3 }); let n = 0, stand = null;
      const h = g.e.runHooks; g.e.runHooks = function (name, c) { if (name === 'onPlay' && /Rebelliokai/.test(c.playedCard?.name) && c.playedCard.name !== T && !stand) stand = g.sup(0).flat(2).filter(Boolean).length; return h.apply(this, arguments); };
      g.on(/^Rebelliokai Terror Tengu/, () => (n++ === 0 ? { selectedCards: wahl } : { cancelled: true }), { kind: 'cardGalleryMulti', always: true }); const zug = g.gs.turn; await g.play(0, T, { hero: 0, slot: 0 });
      r.push([g.sup(0).flat(2).filter(Boolean).map(c => c.replace('Rebelliokai ', '')), stand, g.gs.turn > zug, g.ps[0].discardPile.length, n]);
    }
    return r;
  },
  // 34: Pollution Piranha auf die Hand zurück: sie selbst ist nicht löschbar; ohne andere Karte entfällt das Löschen
  piranha: async () => {
    const r = [];
    for (const hand of [[], ['Bird'], ['Pollution Piranha', 'Bird']]) {
      const g = await game({ hand, heroes: [{ sup: ['Pollution Piranha'] }] }, {}); g.ps[0].hand = [...hand]; let wahl = null;
      g.on(/Piranha/, (ep) => { wahl = ep.eligibleIndices ? ep.eligibleIndices.map(i => g.ps[0].hand[i]) : [...g.ps[0].hand]; return { handIndex: g.ps[0].hand.indexOf('Bird'), cardName: 'Bird' }; }, { kind: 'forceDiscard' });
      await g.run(g.e.actionMoveCard(g.inst(0, 0, 0), 'hand', -1, -1, { source: 'x' })); await g.settle(); r.push([g.ps[0].hand, wahl, g.ps[0].deletedPile]);
    }
    return r;
  },
  // 35: Off Duty auch gegen Artifact Creatures — zurück ins Deck
  offDuty: async () => {
    const g = await game({ hand: ['Pollution Spewer'], gold: 40 }, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }, { phase: 2 }); g.on(/Off Duty/, { confirmed: true }, { p: 1, always: true }); await g.play(0, 'Pollution Spewer', { hero: 1, slot: 1 });
    return [zahl(g, /Off Duty/), g.sup(0)[1].flat().filter(Boolean), g.ps[0].mainDeck.includes('Pollution Spewer'), g.ps[1].discardPile, g.ps[0].gold];
  },
  // 39: Elixir of Rage auch für einen gegnerischen Hero (eigener Zug des Gegners); Tool Freezer: doppelter Cost der Karte, auch wenn sie gratis gespielt wurde
  rage: async () => {
    const r = [];
    for (const [seite, aktiv] of [[1, 1], [0, 1], [1, 0]]) {
      const g = await game({ hand: ['Elixir of Rage'] }, { heroes: [{ hp: 60 }] }, { active: aktiv }); g.on(/Elixir of Rage/, { confirmed: true }, { kind: 'confirm', p: 0 }); const atk = g.ps[seite].heroes[0].atk;
      await schaden(g, 1, seite, 0, 100); r.push([g.hp(seite, 0), g.ps[seite].heroes[0].atk - atk, g.ps[0].hand.length]);
    }
    return r;
  },
  freezer: async () => {
    const r = [];
    for (const frei of [true, false]) {
      const g = await game({ hand: ['Legendary Sword of a Barbarian King'], gold: 30 }, { hand: ['Tool Freezer'], gold: 50 }, { phase: 2 }); if (frei) g.e.gewaehreNullpreis?.(0, 'Legendary Sword of a Barbarian King') ?? (g.ps[0]._freeArtifactNames = { 'Legendary Sword of a Barbarian King': 1 });
      g.on(/Tool Freezer/, { confirmed: true }, { p: 1 }); await g.play(0, 'Legendary Sword of a Barbarian King', { hero: 0, slot: 0 }); r.push([g.ps[0].gold, g.ps[1].gold, g.sup(0)[0].flat().filter(Boolean).length]);
    }
    return r;
  },
  // 40: Undurdle ohne Summoning Magic: mindestens Level 1
  undurdle: async () => {
    const r = [];
    for (const abil of [[], [['Summoning Magic', 'Summoning Magic']]]) {
      const g = await game({ discard: ['Bird', 'Cavalry', 'Bulwark Snake'], heroes: [{ sup: ['Undurdle'], abil }] }, {}); let k = null;
      g.on(/Undurdle/, (ep) => { k = (ep.cards || []).map(c => c.name); return { cardName: 'Cavalry', source: 'discard' }; }, { kind: 'cardGallery' }); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0))); await g.settle();
      r.push([k, g.sup(0)[0].flat().filter(Boolean)]);
    }
    return r;
  },
  // 36: Chilly Wizard und sein Hero: solange der Wizard einen Status trägt, behält ihn der Hero — gegen Heilung und Ablauf; danach endet er mit ihm
  wizard: async () => {
    const W = 'Mischief Militia - Chilly Wizard', r = []; const st = (g, k) => g.ps[1].heroes[0].statuses?.[k];
    const stand = (g, k) => [!!st(g, k), !!g.inst(1, 0, 0)?.counters[k]];
    const neu = async (o = {}) => game({ deck: Array(20).fill('Bird') }, { deck: Array(20).fill('Bird'), heroes: [{ sup: [W], ...o }] }, {});
    // Der Hero hat Frozen schon selbst, der Wizard bekommt es danach: heilt man den Hero, bleibt es; heilt man den Wizard, endet der Halt
    { const g = await neu(); await g.run(g.e.addHeroStatus(1, 0, 'frozen', { appliedBy: 0 })); await g.run(g.e.applyCreatureStatus(g.inst(1, 0, 0), 'frozen', { sourceOwner: 0, source: { name: 'x', owner: 0 } })); await g.settle();
      const a = stand(g, 'frozen'); await g.run(g.e.removeHeroStatus(1, 0, 'frozen', { source: 'x' })); await g.run(g.e.cleanseHeroStatuses(g.ps[1].heroes[0], 1, 0, ['frozen'], 'x')); await g.settle(); const b = stand(g, 'frozen');
      await g.run(g.e.cleanseCreatureStatuses(g.inst(1, 0, 0), ['frozen'], 'x')); await g.settle(); r.push([a, b, stand(g, 'frozen')]); }
    // Ablauf am Zugende: Frozen (Wizard) endet für beide zusammen; ein dauerhaftes Webbed bleibt an beiden
    { const g = await neu(); for (const k of ['frozen', 'webbed']) await g.run(g.e.applyCreatureStatus(g.inst(1, 0, 0), k, { sourceOwner: 0, source: { name: 'x', owner: 0 } })); await g.settle(); const a = [stand(g, 'frozen'), stand(g, 'webbed')];
      await g.end(0); await g.settle(); const b = stand(g, 'frozen'); await g.end(1); await g.settle(); r.push([a, b, stand(g, 'frozen'), stand(g, 'webbed')]); }
    // Poison-Stapel: gleiche Höhe; eigene Stapel des Heroes bleiben nach dem Abgang des Wizards
    for (const eigen of [0, 1]) { const g = await neu(); if (eigen) await g.run(g.e.addHeroStatus(1, 0, 'poisoned', { appliedBy: 0, addStacks: eigen })); await g.run(g.e.actionApplyCreaturePoison({ name: 'x', owner: 0 }, g.inst(1, 0, 0), 3)); await g.settle();
      const a = st(g, 'poisoned')?.stacks; await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: 0 }, g.inst(1, 0, 0))); await g.settle(); r.push([a, st(g, 'poisoned')?.stacks ?? 0]); }
    // Vorübergehend übernommen: trifft weiter den Hero seiner Zone
    { const g = await neu(); const i = g.inst(1, 0, 0); i.controller = 0; i.counters.crossSideControlled = true; await g.run(g.e.applyCreatureStatus(i, 'burned', { sourceOwner: 0, source: { name: 'x', owner: 0 } })); await g.settle(); r.push([!!st(g, 'burned'), !!g.ps[0].heroes[0].statuses?.burned]); }
    return r;
  },
  // 26: leeres Hauptdeck → keine reinen Such-Karten; leeres Potion Deck → keine reinen Potion-Such-/-Ziehkarten; Spice Mortar sucht im Deck des Gegners
  leeresDeck: async () => {
    const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c]));
    const r = [];
    for (const [n, phase] of [['Amazing Finding', 3], ['Divine Gift of Creation', 3], ['Masterpiece', 3], ['Trial of Loyalty', 3], ['Doom Prophecy', 3], ['Chaos Magic', 3], ['Time Distortion', 3], ['Potion of Greed', 2], ['Alchemic Journal', 2], ['Spice Mortar', 2]]) {
      const c = DB[n], abil = [c.spellSchool1, c.spellSchool2].filter(Boolean).map(x => [x, x, x]);
      const g = await game({ hand: [n], gold: 40, heroes: [{ abil }] }, { deck: ['Magnetic Potion', ...Array(12).fill('Bird')] }, { phase }); g.ps[0].mainDeck = []; g.ps[0].potionDeck = [];
      await g.play(0, n, { hero: 0 }); r.push([n, g.ps[0].hand.includes(n)]);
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
