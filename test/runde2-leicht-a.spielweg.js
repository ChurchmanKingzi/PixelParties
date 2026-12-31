'use strict';
// Hilfsprozess zu `runde2-leicht.test.js` (kein eigener Test): Gestalten, Hulijing und Aktionen aus der zweiten Fehlersuche vom 31.12.2026, gespielt als kleine Partien. Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs, DB, H } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic'), FI = x3('Fighting');
const ZAM = 'Zamorin, the Spice Rajah', INGO = 'Ingo, Investor of Evil', HULI = 'Hulijing, the Foxdemon';

/** `name` in die Support Zone 2 des Heroes 0 von P0 legen, wie es ein Gegner tut (Mummy Token, Piggyfied Hero). */
const legen = async (g, name) => {
  g.ps[0].supportZones[0][2] = [name];
  const i = g.e._trackCard(name, 0, 'support', 0, 2);
  await g.run(g.e.runHooks('onPlay', { _onlyCard: i, playedCard: i, cardName: name, zone: 'support', heroIdx: 0, zoneSlot: 2 }));
  await g.run(g.e.runHooks('onCardEnterZone', { enteringCard: i, toZone: 'support', toHeroIdx: 0 })); await g.settle();
  return i;
};
const hulijing = async (creature, p0 = {}, p1 = {}, o = {}) => {
  const g = await game({ ...p0, hand: [creature, ...(p0.hand || [])], heroes: [{ name: HULI, abil: [MA] }, ...(p0.rest || [{}, {}])] }, p1, { phase: 2, ...o });
  g.on(/Hulijing/, () => ({ cardName: creature, source: 'hand' }), { kind: 'cardGallery' }); await g.heroFx(0, 0);
  return g;
};

const SZENEN = {
  // Initiation Ritual: Fire Bomb zerstört den angelegten Boris, danach geht Golden Apple sofort
  ritual: async () => {
    const B = 'Boris, the Guardian of Blackport', r = [];
    for (const bombe of [true, false]) {
      const g = await game({ gold: 80, hand: ['Initiation Ritual', 'Bird'], heroes: [{ name: ZAM }, {}, { name: B }] }, { hand: ['Fire Bomb', 'Golden Apple'], gold: 50 }, { phase: 2, mut: g => { g.ps[0].heroes[2].hp = 0; g.ps[0].heroes[2].diedOnTurn = 2; } });
      g.on(/Placement/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, 'Initiation Ritual'); await g.end();
      if (bombe) { g.on(/Fire Bomb/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Fire Bomb'); }
      g.on(/Golden Apple/, 'hero-0-0', { kind: 'target' }); r.push([await g.play(1, 'Golden Apple'), g.e.heroSideOf(0, g.ps[0].heroes[0])]);
    }
    return r;
  },
  // Mummy Token ersetzt den Effekt: Saint Nicolas verlangt keine Potion mehr, Lizbeth leiht nicht, Karian nimmt Giftschaden; ist der Token weg, gilt Karians Effekt wieder
  ersetzt: async () => {
    const r = {};
    r.nicolas = [];
    for (const w of ['', 'Mummy Token']) for (const trank of [false, true]) {
      const g = await game({ hand: ['Bird', ...(trank ? ['Acid Vial'] : [])], heroes: [{ name: 'Saint Nicolas', abil: [SU], sup: ['', '', w] }, {}, {}] }, {}, { phase: 3 });
      const leuchtet = g.e.getHeroPlayableCards(0).own?.[0]; r.nicolas.push([JSON.stringify(leuchtet).includes('Bird'), await g.play(0, 'Bird', { hero: 0, slot: 0 }), g.ps[1].hand.includes('Acid Vial')]);
    }
    r.lizbeth = [];
    for (const w of ['', 'Mummy Token']) { const g = await game({ hand: ['Fireball'], heroes: [{ name: 'Lizbeth, the Reaper of the Light', sup: ['', '', w] }, {}, {}] }, { heroes: [{ abil: [DM] }, {}, {}] }, { phase: 3 }); r.lizbeth.push(await g.play(0, 'Fireball', { hero: 0 })); }
    r.karian = [];
    for (const w of ['', 'Mummy Token', 'weg']) {
      const g = await game({ hand: ['Beer'], heroes: [{ name: 'Grand Inquisitor Karian', hp: 300, maxHp: 500 }, {}, {}] }, { hand: ['Poison Vial'] }, { phase: 2, active: 1 }), h = g.ps[0].heroes[0];
      await g.run(g.e.runHooks('onGameStart', { _onlyCard: g.e.heldInstanz(0, 0) }));
      if (w) { const i = await legen(g, 'Mummy Token'); if (w === 'weg') { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: 0 }, i)); await g.settle(); } }
      const immun = !!h.statuses.bound_immune || Object.keys(h.statuses).some(k => /immune/.test(k)); g.on(/Poison Vial/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Poison Vial'); await g.end(); r.karian.push([immun, h.hp]);
    }
    return r;
  },
  // Der unsichtbare Träger eines aufgenommenen Heldeneffekts ist kein Ziel: Cecilia, Sun Beam, Ralzish, The Yeeting
  traeger: async () => {
    const PS = 'Pseudonia, the Skill Devourer', CE = 'Bad Birthday Girl Cecilia', r = [];
    const g = await game({ hand: ['Beer'], heroes: [{ name: PS, sup: ['Glass Sword'] }, { name: INGO, hp: 100 }, { name: ZAM }] }, { hand: ['Burning Finger'], gold: 50, heroes: [{ name: CE, abil: [DM] }, {}, {}] }, { phase: 3, active: 1 });
    g.on(/Devour|devour/, 'yes', { p: 0, always: true }); g.on(/Burning Finger/, 'hero-0-1', { kind: 'target' }); await g.play(1, 'Burning Finger', { hero: 0 }); r.push(g.ps[0].heroes[0].gainedEffectNames);
    for (const f of ['_targeting-shared', '_sparkfly-shared']) r.push(require('../cards/effects/' + f + '.js').collectNonHeroBoardTargets(g.gs, g.e).some(t => t.cardName === INGO));
    return r;
  },
  // Tempelunas Preis löscht die KARTE ???, nicht seine Gestalt
  preis: async () => {
    const TE = 'Tempeste, the Weather Fairy', TL = 'Tempeluna, the Convergence Fairy', SH = '???, the Shapeshifter';
    const g = await game({ hand: [TL, TE], heroes: [{ name: 'Luna, the Flame Fairy' }, { name: SH }, {}] }, {}, { phase: 2 }); g.on(/Shapeshifter/, TE); await g.heroFx(0, 1); await g.play(0, TL, { hero: 0 });
    return [g.ps[0].deletedPile, g.ps[0].discardPile.includes(TE)];
  },
  // ??? als Ingo, True Form auf Arnold und wieder ab: er ist wieder Ingo (+4 Gold je Creature), nach dem Gegnerzug wieder ???
  trueForm: async () => {
    const SH = '???, the Shapeshifter', AR = 'Arnold, the Maximum Lotl', name = () => g.ps[0].heroes[0].name, r = [];
    const g = await game({ hand: [INGO, AR, 'True Form', 'Bird'], heroes: [{ name: SH, abil: [MA, SU] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Shapeshifter/, INGO); await g.heroFx(0, 0); r.push(name()); g.on(/True Form/, AR); await g.play(0, 'True Form', { hero: 0 }); r.push(name());
    g.on(/Hero Effect/, ep => ({ optionId: (ep.options.find(o => /back|remove|True/i.test(o.label + o.id)) || ep.options[0]).id })); await g.heroFx(0, 0); r.push(name());
    await g.phase(3); const gold = g.ps[0].gold; await g.play(0, 'Bird', { hero: 1, slot: 0 }); r.push(g.ps[0].gold - gold); await g.end(); await g.end(); r.push(name(), g.ps[0].discardPile.includes(INGO));
    return r;
  },
  // Coreling: Shroomasaur mit dem Zusatznamen „Spirit of the Ultimate Gun" gibt Haste
  coreling: async () => {
    const SP = 'Spirit of the Ultimate Gun', r = [];
    for (const mit of [true, false]) {
      const g = await game({ hand: ['Coreling'], heroes: [{ abil: [SU], sup: ['', 'Shroomasaur'] }, {}, {}] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 2 });
      if (mit) { g.on(/Shroomasaur/, SP); await g.creature(0, 0, 1); } await g.phase(3); await g.play(0, 'Coreling', { hero: 0, slot: 0 }); g.on(/Coreling/, 'hero-1-0', { kind: 'target' }); r.push(await g.creature(0, 0, 0));
    }
    return r;
  },
  // Hulijing als Creature zählt bei The White Army (Level 0), Elven Leader und Gloomy Village mit
  hulijing: async () => {
    const r = [], C = 'Golden Ladybug', zahl = require('../cards/effects/_mischief-militia-shared.js');
    { const g = await hulijing(C, { rest: [{ sup: ['Bird'] }, {}] }); r.push(zahl.countOwnCreatures(g.e, 0), g.e.kreaturLevelJetzt(g.e.heldCreatures()[0]), zahl.countOwnLv0Creatures(g.e, 0)); }
    { const g = await hulijing(C, { rest: [{ sup: ['Elven Leader'] }, {}] }); g.on(/./, 'hero-1-0', { kind: 'target', always: true }); await g.creature(0, 1, 0); r.push(g.hp(1, 0)); }
    { const g = await hulijing('Bird', { rest: [{ sup: ['Bird', 'Bird'] }, {}], area: 'Gloomy Village' }); await g.end(); r.push(g.sup(0)[1].filter(n => n === 'Bird').length); }
    return r;
  },
  // Hulijing nimmt die Handkopie, die das Level erfüllt, und löscht eine gestohlene Creature in den Stapel ihres Besitzers
  hulijingHand: async () => {
    const L3 = '3-Headed Giant', r = [];
    { const g = await game({ hand: [L3, L3], heroes: [{ name: HULI, abil: [MA] }, {}, {}] }, {}, { phase: 2 }); g.ps[0]._handLevelOffsetsTransient = { 1: -1 }; await g.settle(); r.push(await g.heroFx(0, 0), Object.keys(g.ps[0]._handLevelOffsetsTransient || {}).length); }
    { const g = await game({ hand: ['Bird'], rawDeck: x3('Beer'), heroes: [{ name: HULI, abil: [MA] }, {}, {}] }, {}, { phase: 2 }); g.e._tagHandCardOrigin(0, 'Bird', 1, 0); g.e._findHandInstanceAt(0, 0).originalOwner = 1; await g.settle(); g.on(/Hulijing/, () => ({ cardName: 'Bird', source: 'hand' }), { kind: 'cardGallery' }); await g.heroFx(0, 0); await g.end(); r.push(g.ps[0].deletedPile, g.ps[1].deletedPile); }
    return r;
  },
};

(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
