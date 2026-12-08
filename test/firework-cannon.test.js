'use strict';
// Firework Cannon: Once per turn, wenn der ausgerüstete Held eine Attack/einen Spell ausführt, dabei aber KEIN anderes Ziel trifft, darf der Kontrolleur ein Ziel
// wählen und es für 1 Zug betäuben. „Treffen" = jede Form von Schaden, Heilung, Status, Buff/Debuff, Anhängsel, AoE; Mill/Area/Selbstwirkung treffen nichts.
// Echte Engine: Güsse laufen über `_castSpellImmediately` (dieselbe Treffer-Buchführung wie doPlaySpell).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/firework-cannon');

const CARD = 'Firework Cannon';
const cards = () => (require('../data/cards.json').cards || require('../data/cards.json'));
const karte = (n) => cards().find(c => c.name === n);

function neu({ hand = [], gegnerK = null, eigeneK = null } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [...hand], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: ['X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'X8'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].abilityZones[0][0] = ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'];
  gs.players[0].abilityZones[1][0] = ['Fighting'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  e.performKettenfenster = async () => ({ negated: false });
  const kanone = (hi = 0, slot = 2) => { gs.players[0].supportZones[hi][slot] = [CARD]; return e._trackCard(CARD, 0, 'support', hi, slot); };
  const kreatur = (pi, hi, slot, name = 'Archer') => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  const inst = kanone();
  const fragen = [];
  // Zielwahl der CPU: jeder Aufruf bekommt seine Antwort aus `antwort(ziele)`; die Kanonen-Frage (Titel = Kartenname) wird mitgeschrieben.
  e._getCpuTargetResponse = async (ziele, cfg) => {
    fragen.push({ titel: cfg?.title, ids: (ziele || []).map(z => z.id) });
    const wahl = (cfg?.title === CARD ? e.kanonenWahl : e.guss)?.(ziele);
    return wahl || [];
  };
  e.kanonenWahl = (ziele) => { const z = ziele.find(x => x.type === 'hero' && x.owner === 1) || ziele[0]; return z ? [z.id] : []; };
  e.guss = (ziele) => { const z = ziele.find(x => x.owner === 1); return z ? [z.id] : []; };
  const wirke = (name, heroIdx = 0) => e._castSpellImmediately(0, heroIdx, name, { fromZone: 'hand', pool: gs.players[0].hand, poolIndex: gs.players[0].hand.indexOf(name), by: 'test', alsZusatzaktion: true, ohneWisdom: true });
  return { e, gs, events, fragen, inst, kanone, kreatur, wirke };
}
const gestunnt = (gs, pi, hi) => !!gs.players[pi].heroes[hi].statuses?.stunned;
const feuerwerk = (t) => t.events.filter(([n]) => n === 'play_firework_cannon');

test('Kartendaten und Skript-Vertrag', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Artifact'); assert.equal(k.subtype, 'Equipment'); assert.equal(k.cost, 6); assert.equal(k.setID, 'PP MSCH');
  assert.equal(k.effect, 'Once per turn, when the equipped Hero performs an Attack or Spell but does not hit any other targets with it, you may choose a target and Stun it for 1 turn.');
  assert.equal(S.requiresTarget, true);
  assert.deepEqual(S.activeIn, ['support']);
  assert.equal(typeof S.hooks.afterSpellResolved, 'function');
});

test('Mill + Draw (Salute to the Fallen) trifft nichts → die Kanone feuert und betäubt das gewählte Ziel für 1 Zug', async () => {
  const t = neu({ hand: ['Salute to the Fallen'] });
  await t.wirke('Salute to the Fallen');
  assert.equal(t.fragen.filter(f => f.titel === CARD).length, 1, 'die Kanone fragt genau einmal');
  assert.equal(feuerwerk(t).length, 1, 'Animation gesendet');
  assert.ok(gestunnt(t.gs, 1, 0), 'der gegnerische Held ist betäubt');
  assert.equal(t.gs.players[1].heroes[0].statuses.stunned.duration ?? 1, 1);
  assert.equal(t.gs.hoptUsed[`firework-cannon:${t.inst.id}:0`], 3, 'Once per turn beansprucht');
});

test('Eine Area (Acid Rain) trifft nichts → Kanone feuert', async () => {
  const t = neu({ hand: ['Acid Rain'] });
  await t.wirke('Acid Rain');
  assert.equal(feuerwerk(t).length, 1);
  assert.ok(gestunnt(t.gs, 1, 0));
});

test('Schaden auf ein gewähltes Ziel (Fireball) ist ein Treffer → die Kanone schweigt', async () => {
  const t = neu({ hand: ['Fireball'] });
  await t.wirke('Fireball');
  assert.ok(t.gs.players[1].heroes[0].hp < 600, 'der Fireball hat getroffen');
  assert.equal(t.fragen.filter(f => f.titel === CARD).length, 0);
  assert.equal(feuerwerk(t).length, 0);
  assert.ok(!gestunnt(t.gs, 1, 0));
});

test('Heilung + Flächenschaden (Energy Drain) trifft andere Ziele → keine Kanone', async () => {
  const t = neu({ hand: ['Energy Drain'] });
  t.gs.players[0].heroes[0].hp = 300;
  await t.wirke('Energy Drain');
  assert.equal(feuerwerk(t).length, 0);
});

test('Anhängsel (Berserk) an einen anderen Helden ist ein Treffer → keine Kanone', async () => {
  const t = neu({ hand: ['Berserk'] });
  t.e.guss = (ziele) => { const z = ziele.find(x => x.type === 'hero' && x.owner === 1); return z ? [z.id] : []; };
  await t.wirke('Berserk');
  assert.equal(feuerwerk(t).length, 0, 'ein Anhängsel an einem Gegner ist ein Treffer');
});

test('Nur der Wirker selbst betroffen (Selbstheilung über afterHeal am eigenen Helden) zählt NICHT als anderes Ziel', async () => {
  const t = neu({ hand: ['Salute to the Fallen'] });
  const hero = t.gs.players[0].heroes[0]; hero.hp = 300;
  // Der Guss heilt während seiner Auflösung nur den Wirker selbst.
  const orig = t.e.runHooks.bind(t.e);
  let einmal = false;
  t.e.runHooks = async (name, ctx) => {
    if (name === 'afterSpellResolved' && !einmal) {
      einmal = true;
      await orig('afterHeal', { target: hero, healedAmount: 100, source: { name: 'Salute to the Fallen', owner: 0 }, targetOwner: 0, targetHeroIdx: 0, _skipReactionCheck: true });
      assert.equal(ctx.fremdTreffer, 0, 'der Wirker ist kein „anderes Ziel"');
    }
    return orig(name, ctx);
  };
  await t.wirke('Salute to the Fallen');
  assert.equal(feuerwerk(t).length, 1);
});

test('Heilung/Status/Buff/Anhängsel an einem ANDEREN Helden werden als Treffer mitgeschrieben (Zählung der Engine)', async () => {
  const t = neu();
  const log = t.gs._spellDamageLog = [];
  const w = { casterIdx: 0, heroOwner: 0, heroIdx: 0 };
  assert.equal(t.e.spellFremdeTreffer(w), 0);
  await t.e.runHooks('afterHeal', { target: t.gs.players[0].heroes[0], healedAmount: 50, source: { owner: 0 }, targetOwner: 0, targetHeroIdx: 0, _skipReactionCheck: true });
  assert.equal(t.e.spellFremdeTreffer(w), 0, 'Heilung des Wirkers selbst');
  await t.e.runHooks('afterHeal', { target: t.gs.players[0].heroes[1], healedAmount: 50, source: { owner: 0 }, targetOwner: 0, targetHeroIdx: 1, _skipReactionCheck: true });
  assert.equal(t.e.spellFremdeTreffer(w), 1, 'Heilung eines Mitstreiters');
  log.length = 0; delete log._treffer;
  await t.e.runHooks('onStatusApplied', { target: t.gs.players[1].heroes[0], statusName: 'frozen', status: 'frozen', opts: { appliedBy: 0 }, _skipReactionCheck: true });
  assert.equal(t.e.spellFremdeTreffer(w), 1, 'Status');
  delete log._treffer;
  await t.e.runHooks('afterBuff', { hero: t.gs.players[0].heroes[1], buffName: 'x', opts: { sourceOwner: 0 }, targetOwner: 0, targetHeroIdx: 1, _skipReactionCheck: true });
  assert.equal(t.e.spellFremdeTreffer(w), 1, 'Buff');
  delete log._treffer;
  const k = t.kreatur(1, 0, 0);
  await t.e.runHooks('afterCreatureDamageBatch', { entries: [{ inst: k, amount: 10, realDealt: 10, type: 'attack', source: { owner: 0 }, sourceOwner: 0 }], _skipReactionCheck: true });
  assert.equal(t.e.spellFremdeTreffer(w), 1, 'Kreaturenschaden');
  delete log._treffer;
  await t.e.runHooks('onCardEnterZone', { enteringCard: { owner: 1, name: 'Curse' }, toZone: 'support', toHeroIdx: 0, _anhaengselAnleger: 0, _skipReactionCheck: true });
  assert.equal(t.e.spellFremdeTreffer(w), 1, 'Anhängsel');
  delete log._treffer;
  await t.e.runHooks('afterDamage', { source: { owner: 1 }, target: t.gs.players[1].heroes[0], amount: 10, realDealt: 10, type: 'attack' });
  assert.equal(t.e.spellFremdeTreffer(w), 0, 'Schaden einer GEGNERISCHEN Quelle (Reaktion) zählt nicht für diesen Guss');
  log.push({ type: 'hero', owner: 1, heroIdx: 0, id: 'hero-1-0' });
  assert.equal(t.e.spellFremdeTreffer(w), 1, 'gewähltes Ziel');
  log.length = 0; log._mehrziel = 2;
  assert.equal(t.e.spellFremdeTreffer(w), 1, 'Flächenschlag mit zwei Zielen');
  log._mehrziel = 1;
  assert.equal(t.e.spellFremdeTreffer(w), 0, 'Flächenschlag nur auf den Wirker');
});

test('Einmal pro Zug: der zweite Guss ohne Treffer im selben Zug löst nicht noch einmal aus; ein neuer Zug darf wieder', async () => {
  const t = neu({ hand: ['Salute to the Fallen', 'Acid Rain'] });
  await t.wirke('Salute to the Fallen');
  assert.equal(feuerwerk(t).length, 1);
  await t.wirke('Acid Rain');
  assert.equal(feuerwerk(t).length, 1, 'nicht zweimal im selben Zug');
  t.gs.turn = 4; t.gs.players[0].hand.push('Salute to the Fallen');
  await t.wirke('Salute to the Fallen');
  assert.equal(feuerwerk(t).length, 2, 'neuer Zug');
});

test('Eine abgelehnte Frage („may") verbraucht das Once per turn nicht', async () => {
  const t = neu({ hand: ['Salute to the Fallen', 'Acid Rain'] });
  t.e.kanonenWahl = () => [];
  await t.wirke('Salute to the Fallen');
  assert.equal(feuerwerk(t).length, 0);
  assert.equal(t.gs.hoptUsed[`firework-cannon:${t.inst.id}:0`], undefined);
  t.e.kanonenWahl = (ziele) => { const z = ziele.find(x => x.type === 'hero' && x.owner === 1); return z ? [z.id] : []; };
  await t.wirke('Acid Rain');
  assert.equal(feuerwerk(t).length, 1, 'ein späterer Guss darf noch');
});

test('Nur der AUSGERÜSTETE Held löst aus: ein Spell des Nachbarhelden lässt die Kanone ruhen', async () => {
  const t = neu({ hand: ['Salute to the Fallen'] });
  t.gs.players[0].abilityZones[1][0] = ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'];
  await t.wirke('Salute to the Fallen', 1);
  assert.equal(feuerwerk(t).length, 0);
  assert.equal(t.fragen.filter(f => f.titel === CARD).length, 0);
});

test('Kein Treffer bei einer Karte, die weder Attack noch Spell ist: Hook ignoriert andere Typen', async () => {
  const t = neu();
  const ctx = { _engine: t.e, card: t.inst, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, spellCardData: karte('Firework Cannon'), spellName: CARD, heroOwner: 0, heroIdx: 0, casterIdx: 0, fremdTreffer: 0,
    promptDamageTarget: async () => { throw new Error('darf nicht fragen'); } };
  await S.hooks.afterSpellResolved(ctx);
  assert.equal(feuerwerk(t).length, 0);
});

test('Ohne Treffer-Zahl der Engine (Reaktions-/Surprise-Güsse) löst die Kanone nicht aus', async () => {
  const t = neu();
  const ctx = { _engine: t.e, card: t.inst, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, spellCardData: karte('Acid Rain'), spellName: 'Acid Rain', heroOwner: 0, heroIdx: 0, casterIdx: 0,
    promptDamageTarget: async () => { throw new Error('darf nicht fragen'); } };
  await S.hooks.afterSpellResolved(ctx);
  assert.equal(feuerwerk(t).length, 0);
});

test('Ziel darf auch eine Creature sein → sie wird betäubt (Stun 1 Zug)', async () => {
  const t = neu({ hand: ['Salute to the Fallen'] });
  const k = t.kreatur(1, 0, 0);
  t.e.kanonenWahl = (ziele) => { const z = ziele.find(x => x.type !== 'hero' && x.owner === 1); return z ? [z.id] : []; };
  await t.wirke('Salute to the Fallen');
  assert.equal(feuerwerk(t).length, 1);
  assert.ok(k.counters?.stunned, 'die Creature ist betäubt');
});

test('CPU-Zielwahl: bevorzugt einen gegnerischen, noch nicht betäubten Helden mit viel Angriff, nie die eigene Seite', () => {
  const t = neu();
  const hero = (owner, heroIdx) => ({ id: `hero-${owner}-${heroIdx}`, type: 'hero', owner, heroIdx });
  t.gs.players[1].heroes[0].atk = 40; t.gs.players[1].heroes[1].atk = 120;
  const r = S.cpuResponse(t.e, 'effectTarget', { config: { title: CARD }, playerIdx: 0, validTargets: [hero(0, 0), hero(0, 1), hero(1, 0), hero(1, 1)] });
  assert.deepEqual(r, ['hero-1-1']);
  t.gs.players[1].heroes[1].statuses.stunned = { duration: 1 };
  assert.deepEqual(S.cpuResponse(t.e, 'effectTarget', { config: { title: CARD }, playerIdx: 0, validTargets: [hero(0, 0), hero(1, 0), hero(1, 1)] }), ['hero-1-0'], 'schon Betäubte werden übersprungen');
  assert.equal(S.cpuResponse(t.e, 'effectTarget', { config: { title: 'Anderes' }, playerIdx: 0, validTargets: [hero(1, 0)] }), undefined);
});
