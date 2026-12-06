'use strict';
// Metamorphosis of Serket: Anwender + Creatures seiner Support Zones opfern, Creature (Level ≤ 1 % der HP von vorher) aus Hand/Deck platzieren,
// solange sie auf dem Brett steht kann der Anwender nicht wiederbelebt werden (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/metamorphosis-of-serket');

const NAME = 'Metamorphosis of Serket';
const cards = require('../data/cards.json');
const karte = (n) => (cards.cards || cards).find(c => c.name === n);

function neu({ hp = 450, hand = [], deck = [], eigene = [], zweiterHeld = false } = {}) {
  const leer = () => [[], [], []];
  const hs = (n, h) => [0, 1, 2].map(i => (i === 0 ? { name: n, hp: h, maxHp: 500, atk: 0, baseAtk: 0, statuses: {} }
    : (i === 1 && zweiterHeld ? { name: n + '2', hp: 400, maxHp: 400, atk: 0, baseAtk: 0, statuses: {} } : { name: null, hp: 0 })));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [...hand], heroes: hs('Serket, Dread of the Desert', hp), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...deck], discardPile: [], deletedPile: [], areaZone: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: hs('Gegner', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {};
  const events = []; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  const meine = eigene.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  return { e, gs, ps: gs.players[0], meine, events };
}

const ctxFuer = (t) => ({ _engine: t.e, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 });
// Prompts: erste Creature, erste Zone
function antworten(t, { galerie = (cards) => cards[0], zone = (z) => z[0], log = [] } = {}) {
  t.e.promptGeneric = async (pi, cfg) => {
    log.push(cfg.type);
    if (cfg.type === 'cardGallery') { log.push(cfg.cards.map(c => c.name + ':' + c.source).join(',')); const c = galerie(cfg.cards); return c ? { cardName: c.name, source: c.source } : null; }
    if (cfg.type === 'zonePick') { const z = zone(cfg.zones); return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx } : null; }
    return null;
  };
  return log;
}

test('Kartendaten: „1%“ statt „1 percent“, Spell Level 0', () => {
  const k = karte(NAME);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.level, 0);
  assert.match(k.effect, /lower than or equal to 1% of the user's current HP before you sacrificed it/);
  assert.equal(/percent/i.test(k.effect), false);
});

test('Anwender: eigener, aktuell UND dauerhaft kontrollierter Held', () => {
  const t = neu();
  const gs = t.gs, hero = t.ps.heroes[0];
  assert.equal(S.canPlayWithHero(gs, 0, 0, null, t.e), true);
  assert.equal(S.spellPlayCondition(gs, 0, t.e), true);
  hero.charmedBy = 1;                      // temporär beim Gegner: aktuell nicht mehr meiner
  assert.equal(S.canPlayWithHero(gs, 0, 0, null, t.e), false);
  delete hero.charmedBy; hero.permaControlBy = 1;   // dauerhaft beim Gegner
  assert.equal(S.canPlayWithHero(gs, 0, 0, null, t.e), false);
  delete hero.permaControlBy; hero._originalOwner = 1;   // ursprünglich gegnerisch
  assert.equal(S.canPlayWithHero(gs, 0, 0, null, t.e), false);
  delete hero._originalOwner;
  gs._wirkerSeite = { pi: 0, heroIdx: 0, heroOwner: 1 };   // geliehener Held der Gegenspalte
  assert.equal(S.canPlayWithHero(gs, 0, 0, null, t.e), false);
  delete gs._wirkerSeite;
  hero.hp = 0;
  assert.equal(S.canPlayWithHero(gs, 0, 0, null, t.e), false);
  assert.equal(S.spellPlayCondition(gs, 0, t.e), false);
});

test('Opfer: Anwender und alle Creatures seiner Zonen, dann Creature aus der Hand (Level ≤ 4 bei 450 HP) in eine freie Zone', async () => {
  const t = neu({ hand: ['Slippery Whoolmoth', 'Cannon Tower', 'Cavalry'], eigene: ['Elven Rider', 'Aggressive Town Guard'] });
  const log = antworten(t, { galerie: (c) => c.find(x => x.name === 'Cannon Tower') });
  await S.hooks.onPlay(ctxFuer(t));
  const hero = t.ps.heroes[0];
  assert.equal(hero.hp, 0, 'der Anwender ist geopfert');
  assert.equal(t.meine.some(i => t.e.cardInstances.includes(i) && i.zone === 'support'), false, 'alte Creatures sind geopfert');
  const angebot = log.find(x => typeof x === 'string' && x.includes(':'));
  assert.equal(angebot.includes('Slippery Whoolmoth'), false, 'Level 5 > 4 → nicht wählbar');
  assert.ok(angebot.includes('Cannon Tower:hand') && angebot.includes('Cavalry:hand'));
  const neuInst = t.e.cardInstances.find(i => i.name === 'Cannon Tower' && i.zone === 'support');
  assert.ok(neuInst, 'Cannon Tower steht auf dem Brett');
  assert.equal(neuInst.heroIdx, 0);
  assert.deepEqual(t.ps.hand.sort(), ['Cavalry', 'Slippery Whoolmoth']);
  assert.deepEqual(neuInst.counters._serketSperre, { side: 0, heroIdx: 0 });
});

test('Die HP VOR dem Opfer zählen: 250 HP → höchstens Level 2', async () => {
  const t = neu({ hp: 250, hand: ['Cannon Tower', 'Cavalry', 'Ifrit'] });
  const log = antworten(t);
  await S.hooks.onPlay(ctxFuer(t));
  const angebot = log.find(x => typeof x === 'string' && x.includes(':'));
  assert.equal(angebot.includes('Cannon Tower'), false, 'Level 3 > 2');
  assert.ok(angebot.includes('Cavalry:hand'));
});

test('Auch aus dem Deck; ohne taugliche Creature bleibt es beim Opfer', async () => {
  const t = neu({ deck: ['Cavalry', 'X1'] });
  antworten(t, { galerie: (c) => c.find(x => x.source === 'deck') });
  await S.hooks.onPlay(ctxFuer(t));
  assert.ok(t.e.cardInstances.some(i => i.name === 'Cavalry' && i.zone === 'support'), 'aus dem Deck platziert');
  assert.deepEqual(t.ps.mainDeck, ['X1']);

  const t2 = neu({ hand: ['Slippery Whoolmoth'] });
  const log2 = antworten(t2);
  await S.hooks.onPlay(ctxFuer(t2));
  assert.equal(t2.ps.heroes[0].hp, 0, 'Opfer bezahlt');
  assert.equal(log2.includes('cardGallery'), false, 'keine Wahl ohne taugliche Creature');
  assert.deepEqual(t2.ps.hand, ['Slippery Whoolmoth']);
});

test('Beschwörungs-Voraussetzungen der Creature gelten: Ifrit (nur aus der Hand), Elven Rider (nur per eigenem Effekt), Blue-Ice Dragon (Opfer nötig)', async () => {
  const t = neu({ hp: 400, hand: ['Ifrit', 'Elven Rider', 'Blue-Ice Dragon', 'Cavalry'], deck: ['Ifrit'] });
  t.ps.heroes[0].hp = 0;
  const liste = S._test.taugliche(t.e, t.gs, 0, 0, 400).map(e => e.name + ':' + e.source);
  assert.ok(liste.includes('Ifrit:hand'));
  assert.equal(liste.includes('Ifrit:deck'), false, 'Ifrit: „cannot be summoned from anywhere, except your hand“');
  assert.equal(liste.includes('Elven Rider:hand'), false, '„cannot summon this Creature, except with its own effect“');
  assert.equal(liste.includes('Blue-Ice Dragon:hand'), false, 'ohne zwei zahlbare Opfer nicht beschwörbar → nicht eligible');
  assert.ok(liste.includes('Cavalry:hand'));
});

test('Blue-Ice Dragon wird eligible, sobald die Opfer zahlbar sind (andere Creatures vorhanden)', async () => {
  const t = neu({ hand: ['Blue-Ice Dragon'], zweiterHeld: true });
  t.ps.heroes[0].hp = 0;
  for (const [i, n] of ['Cavalry', 'Cannon Tower'].entries()) { t.gs.players[0].supportZones[1][i] = [n]; t.e._trackCard(n, 0, 'support', 1, i).turnPlayed = 1; }   // nicht „in diesem Zug beschworen“
  const liste = S._test.taugliche(t.e, t.gs, 0, 0, 400).map(e => e.name);
  assert.ok(liste.includes('Blue-Ice Dragon'));
});

test('Sperre: solange die Creature auf dem Brett steht, ist der Anwender nicht wiederbelebbar — danach wieder', async () => {
  const t = neu({ hand: ['Cavalry'] });
  antworten(t);
  await S.hooks.onPlay(ctxFuer(t));
  const hero = t.ps.heroes[0];
  assert.equal(hero.hp, 0);
  assert.equal(t.e.canReviveHero(hero), false);
  assert.equal(await t.e.actionReviveHero(0, 0, 100, { source: 'Golden Ankh' }), false);
  assert.equal(hero.hp, 0, 'bleibt tot');
  // andere Helden sind nicht betroffen
  assert.equal(t.e.canReviveHero({ name: 'Fremd', hp: 0, maxHp: 400 }), true);
  // Creature verlässt das Brett → Sperre endet
  const inst = t.e.cardInstances.find(i => i.name === 'Cavalry' && i.zone === 'support');
  await t.e.actionDestroyCard({ name: 'X', owner: 1 }, inst);
  assert.equal(t.e.canReviveHero(hero), true);
});

test('Freie Zone: alle Zonen des Anwenders sind nach dem Opfer frei; bei mehreren wird gewählt', async () => {
  const t = neu({ hand: ['Cavalry'], eigene: ['Aggressive Town Guard'] });
  const wahlen = [];
  t.e.promptGeneric = async (pi, cfg) => {
    if (cfg.type === 'cardGallery') return { cardName: cfg.cards[0].name, source: cfg.cards[0].source };
    if (cfg.type === 'zonePick') { wahlen.push(cfg.zones.map(z => `${z.heroIdx}:${z.slotIdx}`).join(',')); return { heroIdx: 0, slotIdx: 2 }; }
    return null;
  };
  await S.hooks.onPlay(ctxFuer(t));
  assert.equal(wahlen.length, 1);
  assert.ok(wahlen[0].includes('0:0') && wahlen[0].includes('0:1') && wahlen[0].includes('0:2'));
  assert.ok(t.e.cardInstances.some(i => i.name === 'Cavalry' && i.zone === 'support' && i.zoneSlot === 2));
});

test('Abbruch der Creature-Wahl: nur das Opfer, nichts platziert', async () => {
  const t = neu({ hand: ['Cavalry'] });
  antworten(t, { galerie: () => null });
  await S.hooks.onPlay(ctxFuer(t));
  assert.equal(t.ps.heroes[0].hp, 0);
  assert.deepEqual(t.ps.hand, ['Cavalry']);
  assert.equal(t.e.cardInstances.some(i => i.name === 'Cavalry' && i.zone === 'support'), false);
});

test('Pflicht-Kosten der Creature werden beim Platzieren bezahlt: Blue-Ice Dragon opfert zwei andere Creatures', async () => {
  const t = neu({ hand: ['Blue-Ice Dragon'], zweiterHeld: true, eigene: ['Aggressive Town Guard'] });
  const opfer = [];
  for (const [i, n] of ['Cavalry', 'Cannon Tower'].entries()) { t.gs.players[0].supportZones[1][i] = [n]; opfer.push(t.e._trackCard(n, 0, 'support', 1, i)); opfer[i].turnPlayed = 1; }
  antworten(t);
  t.e.promptEffectTarget = async (pi, targets) => targets.filter(x => x.cardInstance && opfer.includes(x.cardInstance)).slice(0, 2).map(x => x.id);
  await S.hooks.onPlay(ctxFuer(t));
  assert.ok(t.e.cardInstances.some(i => i.name === 'Blue-Ice Dragon' && i.zone === 'support' && i.heroIdx === 0), 'Dragon steht in der Zone des Anwenders');
  assert.equal(opfer.some(i => i.zone === 'support'), false, 'beide Tribute sind geopfert');
  assert.deepEqual(t.ps.hand, []);
});

test('Wird die Kostenwahl abgebrochen, bleibt die Creature auf der Hand (kein Platzieren ohne Zahlung)', async () => {
  const t = neu({ hand: ['Blue-Ice Dragon'], zweiterHeld: true });
  const opfer = [];
  for (const [i, n] of ['Cavalry', 'Cannon Tower'].entries()) { t.gs.players[0].supportZones[1][i] = [n]; opfer.push(t.e._trackCard(n, 0, 'support', 1, i)); opfer[i].turnPlayed = 1; }
  let runde = 0;
  t.e.promptGeneric = async (pi, cfg) => {
    if (cfg.type === 'cardGallery') return (++runde === 1) ? { cardName: cfg.cards[0].name, source: cfg.cards[0].source } : null;   // 2. Runde: abbrechen
    if (cfg.type === 'zonePick') return { heroIdx: 0, slotIdx: 0 };
    return null;
  };
  t.e.promptEffectTarget = async () => null;   // Opferwahl abbrechen
  await S.hooks.onPlay(ctxFuer(t));
  assert.deepEqual(t.ps.hand, ['Blue-Ice Dragon']);
  assert.equal(opfer.every(i => i.zone === 'support'), true, 'nichts bezahlt');
});
