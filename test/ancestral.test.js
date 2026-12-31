// „Ancestral" (PP MBS1): Asar, Balta (Student/Meister), Scroll, Ruins und vier Spells.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const A = require('../cards/effects/_ancestral-shared');

const R = path.join(__dirname, '..');
const liste = JSON.parse(fs.readFileSync(path.join(R, 'data/cards.json'), { encoding: 'utf8' }));
const DB = Object.fromEntries(liste.map(c => [c.name, c]));
const [ASAR, STUDENT, MEISTER, SCROLL, RUINS, MURDER, DAMAGE, HEAL, FLUCH] = ['Asar, the Ancestral Mentor', 'Balta, the Ancestral Student', 'Balta, the Ancestral Master',
  'Ancestral Scroll', 'Ancestral Ruins', 'Ancestral Murder Spell', 'Ancestral Damage Spell', 'Ancestral Healing Spell', 'Ancestral Maleficium'];
const NAMEN = [ASAR, STUDENT, MEISTER, SCROLL, RUINS, MURDER, DAMAGE, HEAL, FLUCH];

function neu({ antwort, ziel, helden = [ASAR, STUDENT] } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} });
  const spieler = (name, namen) => ({ username: name, socketId: name, hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
    heroes: [held(namen[0]), held(namen[1]), { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [spieler('Ich', helden), spieler('Gegner', ['G0', 'G1'])] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push([pi, p]); return antwort ? antwort(p, pi) : (p.type === 'confirm' ? { confirmed: true } : null); };
  e.promptEffectTarget = async (pi, targets, cfg) => (ziel ? ziel(targets, cfg, pi) : null) || [];
  for (const pi of [0, 1]) for (const hi of [0, 1]) e._trackCard(gs.players[pi].heroes[hi].name, pi, 'hero', hi, -1);
  const lege = (pi, hi, z, name, n = 1) => { for (let i = 0; i < n; i++) { gs.players[pi].abilityZones[hi][z].push(name); e._trackCard(name, pi, 'ability', hi, z); } };
  return { e, gs, ich: gs.players[0], gegner: gs.players[1], fragen, lege };
}

test('Kartendaten: neun Karten, deutsche Texte, Academy, Platzhalterbild, Skript', () => {
  const de = JSON.parse(fs.readFileSync(path.join(R, 'data/i18n/de-cards.json'), { encoding: 'utf8' }));
  const art = JSON.parse(fs.readFileSync(path.join(R, 'data/card-art/index.json'), { encoding: 'utf8' }));
  const academy = JSON.parse(fs.readFileSync(path.join(R, 'public/academy/cards.json'), { encoding: 'utf8' }));
  for (const n of NAMEN) {
    assert.equal(DB[n].archetype, 'Ancestral', n);
    assert.equal(DB[n].setID, 'PP MBS1', n);
    assert.ok(de[n]?.effect, n);
    assert.ok(art[n]?.platzhalter, n);
    assert.ok(academy.some(c => c.n === n), n);
    assert.ok(loadCardEffect(n), n);
  }
});

test('„n-te Karte aus der Hand": zählt je Zug, nur im eigenen Zug', () => {
  const t = neu();
  const frei = (n) => t.e.cardHasInherentAction(0, 0, DB[n]);
  assert.deepEqual([frei(HEAL), frei(DAMAGE), frei(MURDER)], [true, false, false]);
  t.e.notePlayedFromHand(0);
  assert.deepEqual([frei(HEAL), frei(DAMAGE), frei(MURDER)], [false, true, false]);
  t.e.notePlayedFromHand(0);
  assert.deepEqual([frei(HEAL), frei(DAMAGE), frei(MURDER)], [false, false, true]);
  t.gs.turn = 6;
  assert.equal(frei(HEAL), true, 'neuer Zug');
  assert.equal(A.istNteKarte(t.gs, 1, 1), false, 'nicht im Zug des Gegners');
});

test('Asar und Balta: nur erlaubte Abilities lassen sich anlegen', () => {
  const t = neu();
  const darf = (hi, n) => t.e.canAttachAbilityToHero(0, n, hi);
  assert.deepEqual(['Destruction Magic', 'Learning', 'Training', 'Wisdom', 'Fighting'].map(n => darf(0, n)), [true, true, true, false, false]);
  assert.deepEqual(['Magic Arts', 'Learning', 'Training'].map(n => darf(1, n)), [true, true, false]);
  t.ich.heroes[1].statuses.negated = true;
  assert.equal(darf(1, 'Fighting'), true, 'negiert: die Passive ruht');
});

test('Asar: keine Deck-Suche, außer durch Ancestral-Karten; Ablage und Gegner frei', () => {
  const t = neu();
  assert.equal(t.e._isSearchBlocked(0, { source: 'Magnetic Glove' }, 'deck'), true);
  assert.equal(t.e._isSearchBlocked(0, {}, 'deck'), true);
  assert.equal(t.e._isSearchBlocked(0, { source: FLUCH }, 'deck'), false);
  assert.equal(t.e._isSearchBlocked(0, { source: MEISTER }, 'deck'), false);
  assert.equal(t.e._isSearchBlocked(0, {}, 'discard'), false);
  assert.equal(t.e._isSearchBlocked(1, {}, 'deck'), false);
  t.ich.heroes[0].statuses.frozen = 1;
  assert.equal(t.e._isSearchBlocked(0, {}, 'deck'), false, 'eingefroren: keine Sperre');
});

test('Balta: eine Ability opfern negiert den Schaden, einmal pro Zug', async () => {
  let cfg = null;
  const t = neu({ ziel: (ziele, c) => { cfg = c; return [ziele[0].id]; } });
  t.lege(0, 1, 0, 'Destruction Magic', 2);
  const held = t.ich.heroes[1];
  const hau = () => t.e.actionDealDamage({ name: 'Test', owner: 1, heroIdx: 0 }, held, 100, 'other');
  await hau();
  assert.equal(held.hp, 400);
  assert.equal(t.ich.abilityZones[1][0].length, 1);
  assert.deepEqual(t.ich.deletedPile, ['Destruction Magic']);
  await hau();
  assert.equal(held.hp, 300, 'zweites Mal im selben Zug nicht');
  assert.deepEqual([cfg.cancellable, cfg.autoConfirm, cfg.ohneConfirm, cfg.noSpellCancel], [true, true, true, true], 'Klick auf die Ability, sonst nur Cancel');
});

test('Scroll: nur nach einem Spell, zieht je verschiedener Stufe, wirft unter 3 zwei ab', async () => {
  const t = neu();
  const s = loadCardEffect(SCROLL);
  assert.equal(s.canActivate(t.gs, 0), false);
  await t.e.zaehleAlsArt('spell', { pi: 0, heroIdx: 0, name: HEAL, karte: true });
  await t.e.zaehleAlsArt('spell', { pi: 0, heroIdx: 0, name: HEAL, karte: true });
  await t.e.zaehleAlsArt('spell', { pi: 0, heroIdx: 0, name: MURDER, karte: true });
  assert.equal(A.spellStufen(t.gs, 0), 2);
  assert.equal(s.canActivate(t.gs, 0), true);
  t.ich.mainDeck = ['A', 'B', 'C', 'D'];
  t.ich.hand = ['X', 'Y'];
  let abwurf = 0;
  t.e.actionPromptForceDiscard = async (pi, n) => { abwurf = n; };
  await s.resolve(t.e, 0);
  assert.equal(t.ich.hand.length, 4);
  assert.equal(abwurf, 2);
});

test('Ruins: ab Stufe 2 darf man aufdecken und zieht 1 nach — aber nie durch sich selbst', async () => {
  const t = neu();
  const ruins = t.e._trackCard(RUINS, 0, 'area', -1, -1);
  t.gs.areaZones[0] = [ruins.name];
  t.ich.mainDeck = [MURDER, DAMAGE, DAMAGE];
  await t.e.actionDrawCards(0, 1);
  assert.deepEqual(t.ich.hand, [MURDER, DAMAGE], 'eine Zusatzkarte, keine Kette');
  assert.equal(t.ich._permanentlyRevealedHandIndices[0], true);
  assert.equal(t.fragen.filter(([, p]) => p.type === 'confirm').length, 1);
  t.ich.mainDeck = [HEAL];
  await t.e.actionDrawCards(0, 1);
  assert.equal(t.fragen.filter(([, p]) => p.type === 'confirm').length, 1, 'Stufe 1 löst nicht aus');
});

test('Maleficium: nur mit Decay 3 und Destruction 3; 30 je Ability; halber Schaden aufgerundet aufs zweite Ziel', async () => {
  const t = neu({ helden: ['H0', 'H1'], ziel: (z, cfg) => { const w = z.find(x => x.type === 'hero' && x.owner === 1 && (!cfg.ersteWeg || true)); return w ? [w.id] : []; } });
  const s = loadCardEffect(FLUCH);
  t.lege(0, 0, 0, 'Decay Magic', 3);
  assert.equal(s.canPlayWithHero(t.gs, 0, 0, DB[FLUCH], t.e), false);
  t.lege(0, 0, 1, 'Destruction Magic', 3);
  assert.equal(s.canPlayWithHero(t.gs, 0, 0, DB[FLUCH], t.e), true);
  // 6 Abilities = 180; das erste Ziel halbiert auf 45 → zweites Ziel 23
  const schaden = [];
  t.e.dealDamageToTargets = async (q, ziele, opts) => {
    schaden.push(opts.damage);
    const z = ziele[0], h = t.gs.players[z.owner].heroes[z.heroIdx];
    h.hp -= schaden.length === 1 ? 45 : opts.damage;
  };
  let nr = 0;
  const inst = t.e._trackCard(FLUCH, 0, 'hand', 0);
  const ctx = t.e._createContext(inst, {});
  ctx.promptDamageTarget = async (cfg) => (++nr === 1 ? { id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 } : (assert.equal(cfg.condition({ id: 'hero-1-0' }), false), { id: 'hero-1-1', type: 'hero', owner: 1, heroIdx: 1 }));
  await s.hooks.onPlay(ctx);
  assert.deepEqual(schaden, [180, 23]);
});

test('Balta Meister: nur auf den Studenten mit drei Stufe-3-Abilities; wirkt alle Spells bis Stufe 3', () => {
  const t = neu();
  const s = loadCardEffect(MEISTER);
  t.lege(0, 1, 0, 'Destruction Magic', 3); t.lege(0, 1, 1, 'Magic Arts', 3); t.lege(0, 1, 2, 'Learning', 2);
  assert.equal(s.ascensionCondition(t.gs, 0, 1, t.e), false);
  t.lege(0, 1, 2, 'Learning', 1);
  assert.equal(s.ascensionCondition(t.gs, 0, 1, t.e), true);
  assert.equal(s.ascensionCondition(t.gs, 0, 0, t.e), false, 'nicht auf Asar');
  assert.equal(s.canBypassLevelReqForCard(t.gs, 0, 1, DB[FLUCH], t.e), true);
});

test('Asar: unterrichtet nach seinem Spell, auch nach einem negierten — nicht nach Attacks oder fremden Spells', async () => {
  const t = neu({ antwort: () => null });
  t.ich.mainDeck = ['Magic Arts'];
  const fragt = () => t.fragen.filter(([, p]) => p.type === 'cardGallery' && p.title === ASAR).length;
  const wirke = (name, heroIdx = 0) => t.e.runHooks('afterSpellResolved', { heroIdx, heroOwner: 0, casterIdx: 0, spellName: name, spellCardData: DB[name], damageTargets: [], _skipReactionCheck: true });
  await wirke(HEAL);
  assert.equal(fragt(), 1);
  await t.e._noteFizzledPlay(0, MURDER, 0, 'Spell', 0);
  assert.equal(fragt(), 2, 'negiert ist benutzt');
  const attacke = liste.find(c => c.cardType === 'Attack').name;
  await wirke(attacke);
  await t.e._noteFizzledPlay(0, attacke, 0, 'Attack', 0);
  await wirke(HEAL, 1);
  assert.equal(fragt(), 2, 'keine Attacks, nicht die Spells eines anderen Helden');
});

test('Asar: Held und Ability-Zone wählt der Spieler', async () => {
  const t = neu({ antwort: (p) => {
    if (p.type === 'cardGallery') return { cardName: 'Magic Arts', source: 'deck' };
    if (p.type === 'abilityAttachTarget') return { heroIdx: 1, zoneSlot: 2 };
    return null;
  } });
  t.ich.mainDeck = ['Magic Arts', 'Magic Arts'];
  const wirke = () => t.e.runHooks('afterSpellResolved', { heroIdx: 0, heroOwner: 0, casterIdx: 0, spellName: HEAL, spellCardData: DB[HEAL], damageTargets: [], _skipReactionCheck: true });
  await wirke();
  assert.deepEqual(t.ich.abilityZones[1], [[], [], ['Magic Arts']], 'die angeklickte freie Zone, nicht die erste');
  t.fragen.length = 0;
  await wirke();
  assert.deepEqual(t.ich.abilityZones[1][2], ['Magic Arts', 'Magic Arts']);
  assert.equal(t.fragen.some(([, p]) => p.type === 'abilityAttachTarget'), false, 'nur der eine Stapel: keine Frage');
});

