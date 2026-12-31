'use strict';
// Spielgestalter 31.12.2026 („Great Weapon Master"): Toras ist der einzige Angreifer, Angriffswaffen gehören nur ihm, Sacred Hammer nur bei brennenden Gegnern oder The Sun Sword, Golden Ankh holt ihn nur für
// einen Angriff (oder einen toten Hero als Opfer für Divine Gift of Sacrifice), übriges Fighting wirft Metal Harpyformer ab, Controlled Attack bevorzugt Heroes mit nutzbaren Effekten.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-toras');

const MASTER = "The Master's Sword", SUN = 'The Sun Sword', VULKAN = 'Sacred Hammer of the Volcano', FROST = 'Blade of the Frostbringer', SUMPF = 'Blade of the Swamp Witch', ERDE = 'Earth-Shattering Hammer, Relic of Deri', TOD = 'Shield of Death';
const CRIT = 'Critical Strike', QUICK = 'Quick Attack', HAMMER = 'Hammer Throw', THIEF = 'Thieving Strike', FIGHTING = 'Fighting', HARPY = 'Metal Harpyformer', ANKH = 'Golden Ankh', GIFT = 'Divine Gift of Sacrifice', CONTROL = 'Controlled Attack', SICKLY = 'Sickly Cheese';
const ARTHOR = 0, TORAS = 1, FIONA = 2, NAMEN = ['Arthor, the King of Blackport', 'Toras, Master of all Weapons', 'Fiona, the Princess of Blackport'], MAX = [400, 350, 450];
const DECK = [MASTER, SUN, VULKAN, FROST, SUMPF, ERDE, TOD, CRIT, CRIT, QUICK, QUICK, HAMMER, HAMMER, THIEF, THIEF, FIGHTING, HARPY, ANKH];
let id = 1;
function lage({ hand = [], hp = [400, 350, 450], fighting = 3, brett = [], gegHp = [400, 400, 400], geg = [{}, {}, {}], gegHand = ['Tea', 'Tea', 'Tea'], gold = 60, phase = 2, zwang = [], gespielt = 0, deck = DECK, effekte = {} } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]);
  const e = {
    gs: { turn: 7, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: {}, players: [
      { username: 'CPU', gold, hand: [...hand], mainDeck: deck, discardPile: [], supportZones: zonen(), attacksPlayedThisTurn: gespielt, abilityGivenThisTurn: [false, false, false],
        abilityZones: [[['Decay Magic'], ['Wealth']], [Array(fighting).fill(FIGHTING)], [['Wealth', 'Wealth']]],
        heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: MAX[i], atk: i === TORAS ? 120 + [0, 10, 20, 40][fighting] : 30, baseAtk: i === TORAS ? 120 : 30, statuses: {}, ...(zwang.includes(i) ? { _forceKillAtTurnEnd: 7 } : {}) })) },
      { username: 'Gegner', gold: 0, hand: gegHand, mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((h, i) => ({ name: `G${i}`, hp: h, maxHp: 400, statuses: { ...geg[i] } })) }] },
    cardInstances: [], _ertragsbuch: [null, {}],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), zaehltAlsCreature: (c) => getCardDB()[c.name]?.cardType === 'Creature', isOmniImmune: () => false, kreaturWert: () => 60, canReviveHero: () => true, canAttachAbilityToHero: () => true,
    getActiveHeroEffects: () => [0, 1, 2].filter(i => e.gs.players[1].heroes[i].controlledBy === 0 && effekte[i]).map(i => ({ heroIdx: i, heroName: `G${i}`, charmedOwner: 1 })),
    heroMeetsLevelReq: (pi, hi, cd) => (cd.level || 0) <= (e.gs.players[pi].abilityZones[hi].find(z => z[0] === cd.spellSchool1)?.length || 0),
  };
  brett.forEach(([name, hi, s]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: 0, controller: 0, heroIdx: hi, zoneSlot: s, counters: {} }); e.gs.players[0].supportZones[hi][s] = [name]; });
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a);
const heroes = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i, cardName: `G${i}` })), eigene = [0, 1, 2].map(i => ({ id: `hero-0-${i}`, type: 'hero', owner: 0, heroIdx: i, cardName: NAMEN[i] }));

test('Fighting geht nur an Toras, übriges wirft Metal Harpyformer ab', () => {
  const an = (o) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: FIGHTING, heroIdx: i }));
  assert.deepEqual(an({ hand: [FIGHTING], fighting: 2 }), [TORAS]);
  assert.ok(!an({ hand: [FIGHTING] }).includes(FIONA));
  const eff = { art: 'kreaturEffekt', cardName: HARPY, heroIdx: FIONA };
  assert.ok(v({ hand: [FIGHTING], fighting: 2 }, eff), 'die dritte Stufe geht vor');
  assert.ok(!v({ hand: [FIGHTING, FIGHTING], fighting: 2 }, eff));
  assert.ok(!v({ hand: [FIGHTING] }, eff));
  assert.ok(v({ hand: [HARPY] }, { art: 'karte', cardName: HARPY, cardType: 'Creature', heroIdx: TORAS }));
});

test('Angriffswaffen nur an Toras, Sacred Hammer nur bei Feuer, Schilde nehmen den Waffen nie den letzten Platz', () => {
  const an = (n, o = {}) => [0, 1, 2].filter(i => !v({ hand: [n], ...o }, { art: 'ausruesten', cardName: n, heroIdx: i }));
  assert.deepEqual(an(ERDE), [TORAS]);
  assert.deepEqual(an(ERDE, { hp: [400, 0, 450] }).includes(FIONA), false, 'bleibt für die Rückkehr auf der Hand');
  assert.deepEqual(an(VULKAN), []);
  assert.deepEqual(an(VULKAN, { brett: [[SUN, TORAS, 0]] }), [TORAS]);
  assert.deepEqual(an(VULKAN, { geg: [{ burned: true }, {}, {}] }), [TORAS]);
  assert.deepEqual(an(MASTER, { brett: [[MASTER, TORAS, 0]] }), [], 'zweite Kopie bringt keinen neuen Namen');
  assert.deepEqual(an(TOD), [TORAS]);
  assert.deepEqual(an(TOD, { brett: [[SUN, TORAS, 0], [FROST, TORAS, 1]] }), [ARTHOR, FIONA]);
});

test('Golden Ankh: Toras nur, wenn er danach angreift; sonst ein Opfer für Divine Gift of Sacrifice', () => {
  const tot = { hp: [400, 0, 450] };
  assert.equal(LP.ankhHeld(lage({ ...tot, hand: [ANKH, ERDE] }), 0), -1, 'keine Attack');
  assert.equal(LP.ankhHeld(lage({ ...tot, hand: [ANKH, CRIT] }), 0), TORAS);
  assert.equal(LP.ankhHeld(lage({ ...tot, hand: [ANKH, CRIT], phase: 4 }), 0), -1, 'nach der Action Phase zu spät');
  assert.equal(LP.ankhHeld(lage({ ...tot, hand: [ANKH, CRIT], fighting: 2 }), 0), -1, 'Critical Strike braucht Fighting 3');
  assert.equal(LP.ankhHeld(lage({ hp: [400, 350, 0], hand: [ANKH, GIFT], phase: 4 }), 0), FIONA);
  assert.equal(LP.ankhHeld(lage({ hp: [400, 350, 0], hand: [ANKH], phase: 4 }), 0), -1);
  assert.equal(lage({ ...tot }).gs.players[0].heroes[TORAS].hp, 0);
});

test('Divine Gift of Sacrifice: Toras bekommt die HP, geopfert wird, wer ohnehin stirbt oder fast tot ist, sonst früh Fiona', () => {
  assert.equal(LP.opfer(lage({}), 0), FIONA, 'solange alle drei stehen');
  assert.equal(LP.opfer(lage({ hp: [400, 350, 0] }), 0), -1);
  assert.equal(LP.opfer(lage({ hp: [0, 350, 100] }), 0), FIONA);
  assert.equal(LP.opfer(lage({ hp: [0, 350, 400] }), 0), -1);
  assert.equal(LP.opfer(lage({ hp: [90, 350, 100], zwang: [ARTHOR] }), 0), ARTHOR);
  assert.equal(LP.opfer(lage({ hp: [400, 0, 100] }), 0), -1);
  assert.deepEqual(L.ziel(lage({ hp: [400, 350, 100] }), 0, { validTargets: eigene.slice(0, 2), config: { title: GIFT, description: 'Choose a Hero to receive +450 max HP from Fiona.' } }), ['hero-0-1']);
});

test('Quick Attack zählt die Attack danach mit, die Hauptattacke nimmt den Kill', () => {
  const l = lage({ hand: [QUICK, HAMMER], gegHp: [400, 270, 400] });                                                                 // 120 + 160 = 280
  assert.deepEqual(L.ziel(l, 0, { validTargets: heroes, config: { title: QUICK, baseDamage: 120 } }), ['hero-1-1']);
  const m = lage({ hand: [HAMMER], gegHp: [400, 400, 150], phase: 3, gespielt: 1 });
  assert.deepEqual(L.ziel(m, 0, { validTargets: heroes, config: { title: HAMMER, baseDamage: 160 } }), ['hero-1-2']);
  const rang = (o, n) => L.vorrang(lage(o), 0, { art: 'karte', cardName: n, heroIdx: TORAS }), H = { hand: [CRIT, THIEF], phase: 3 };
  assert.ok(rang({ ...H, gegHp: [300, 320, 400] }, CRIT) > rang({ ...H, gegHp: [300, 320, 400] }, THIEF));
  assert.ok(rang({ ...H, gegHp: [150, 400, 400] }, THIEF) > rang({ ...H, gegHp: [150, 100, 100] }, HAMMER) - 9);
  assert.ok(v({ hand: [QUICK] }, { art: 'karte', cardName: QUICK, cardType: 'Attack', heroIdx: FIONA }));
});

test('Controlled Attack nimmt den Hero mit nutzbarem Effekt, Sickly Cheese immer Fiona', () => {
  const l = lage({ hand: [CONTROL], effekte: { 2: true } });
  assert.deepEqual(L.ziel(l, 0, { validTargets: heroes, config: { title: CONTROL } }), ['hero-1-2']);
  assert.ok(l.gs.players[1].heroes.every(h => h.controlledBy === undefined), 'die Probe räumt auf');
  assert.ok(!v({ hand: [CONTROL] }, { art: 'karte', cardName: CONTROL, cardType: 'Spell', heroIdx: ARTHOR }));
  assert.ok(v({ hand: [CONTROL], gegHand: ['Tea'] }, { art: 'karte', cardName: CONTROL, cardType: 'Spell', heroIdx: ARTHOR }));
  assert.deepEqual(L.ziel(lage({ hand: [SICKLY] }), 0, { validTargets: eigene, config: { title: SICKLY } }), ['hero-0-2']);
  assert.ok(v({ hand: [SICKLY], hp: [400, 350, 0] }, { art: 'artefakt', cardName: SICKLY }));
});

test('Suche: Critical Strike liegt bereit, dann fehlt nur noch Fighting', () => {
  const g = (o, namen) => L.antwort(lage(o), 0, { type: 'cardGallery', title: 'Magnetic Glove', cards: namen.map(name => ({ name, source: 'deck' })) }).cardName;
  assert.equal(g({ hand: [CRIT], fighting: 2 }, [HARPY, THIEF, ANKH, MASTER]), HARPY);
  assert.equal(g({ hand: [CRIT], hp: [400, 0, 450] }, [THIEF, ANKH, MASTER, FIGHTING]), ANKH);
  assert.ok([CRIT, THIEF, HAMMER].includes(g({ hand: [] }, [CRIT, THIEF, ANKH, FIGHTING, HAMMER])));
});
