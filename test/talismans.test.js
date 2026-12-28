'use strict';
// Talismans of Fate (PP MBS1): zwölf Equipment-Artifacts, die nur bei bestimmten Handkartenzahlen wirken.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const T = require('../cards/effects/_talisman-shared');
const { handSizeWithoutResolving } = require('../cards/effects/_hand-resolve');

const root = path.join(__dirname, '..');
const ALLE = require('../data/cards.json');
const karte = (n) => ALLE.find(c => c.name === n);

const CAP = 'Cap of The Fool', STAFF = 'Staff of The Magician', MASK = 'Mask of The High Priestess', SCEPTER = 'Scepter of The Empress';
const CROWN = 'Crown of The Emperor', KEYS = 'Keys of The Hierophant', RINGS = 'Rings of The Lovers', REINS = 'Reins of The Chariot';
const GARLAND = 'Garland of Strength', LANTERN = 'Lantern of The Hermit', WHEEL = 'The Wheel of Fortune', SCALES = 'Scales of Justice';
const NAMEN = [CAP, STAFF, MASK, SCEPTER, CROWN, KEYS, RINGS, REINS, GARLAND, LANTERN, WHEEL, SCALES];

/** Irgendeine Karte ohne Skript-Sonderrolle als Handfüllung. */
const FUELL = 'Fireball';

function neu({ antwort, ziel } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} });
  const spieler = (name, a) => ({ username: name, socketId: name, hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
    heroes: [held(a + '0'), held(a + '1'), { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [spieler('Ich', 'H'), spieler('Gegner', 'G')] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push(p); return antwort ? antwort(p, pi) : (p.type === 'confirm' ? { confirmed: true } : null); };
  e.promptEffectTarget = async (pi, targets, cfg) => { const w = ziel ? ziel(targets, cfg, pi) : null; return w || []; };
  for (const pi of [0, 1]) for (const hi of [0, 1]) e._trackCard(gs.players[pi].heroes[hi].name, pi, 'hero', hi, -1);
  const leg = (pi, hi, si, name) => {
    gs.players[pi].supportZones[hi][si] = [name];
    const inst = e._trackCard(name, pi, 'support', hi, si);
    inst.counters.currentHp = karte(name)?.hp ?? 100;
    return inst;
  };
  const hand = (pi, ...namen) => { for (const n of namen) { gs.players[pi].hand.push(n); e._trackCard(n, pi, 'hand'); } };
  const fuell = (pi, n) => { for (let i = 0; i < n; i++) hand(pi, FUELL); };
  return { e, gs, events, fragen, ich: gs.players[0], gegner: gs.players[1], leg, hand, fuell };
}

const skript = (inst) => loadCardEffect(inst.name);
const ctxVon = (t, inst, pi = inst.owner, extra = {}) => t.e._createContext(inst, { aktivierender: pi, ...extra });
const kann = (t, inst, pi) => !!skript(inst).canActivateEquipEffect(ctxVon(t, inst, pi));
const aktiviere = async (t, inst, pi) => { const ctx = ctxVon(t, inst, pi); return t.e._alsAkteur(ctx, () => skript(inst).onEquipEffect(ctx)); };
/** Zielwahl: die ersten `n` angebotenen Ziele mit diesem Namen (oder dieser ID). */
const waehle = (...namen) => (targets) => {
  const out = [];
  for (const n of namen) { const z = targets.find(x => !out.includes(x.id) && ((x.cardName || '') === n || x.id === n)); if (z) out.push(z.id); }
  return out;
};

test('Kartendaten: zwölf Talismane, Archetyp, Kosten, de/Academy, Platzhalterbild (intern markiert)', () => {
  const de = require('../data/i18n/de-cards.json');
  const idx = require('../data/card-art/index.json');
  for (const n of NAMEN) {
    const k = karte(n);
    assert.ok(k, n);
    assert.equal(k.setID, 'PP MBS1', n); assert.equal(k.archetype, 'Talismans of Fate', n); assert.equal(k.cardType, 'Artifact', n);
    assert.equal(k.subtype, 'Equipment', n); assert.equal(k.cost, n === SCALES ? 8 : 4, n); assert.equal(k.skilltestLegal, false, n);
    assert.ok(loadCardEffect(n)?.isEquip, n + ' lädt');
    assert.ok(de[n]?.name && de[n]?.effect && de._gender[n], n);
    assert.equal(idx[n].platzhalter, true, n);
    assert.ok(fs.existsSync(path.join(root, 'data/card-art/native', idx[n].id + '.png')), n);
    assert.ok(require('../public/cardgen/art.json').a[n], n + ': im Kartenblatt');
    for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
      assert.ok(JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).some(c => c.n === n), f + ' ' + n);
    }
  }
  assert.equal(de._archetypes['Talismans of Fate'], 'Talismane des Schicksals');
});

test('Keys: genau 5 Handkarten; 2 Gold je ANDERES angelegtes Artifact', async () => {
  const t = neu();
  const keys = t.leg(0, 0, 0, KEYS);
  t.leg(0, 0, 1, STAFF); t.leg(0, 1, 0, RINGS);
  t.fuell(0, 4);
  assert.equal(kann(t, keys), false, '4 Karten');
  t.fuell(0, 1);
  assert.equal(kann(t, keys), true);
  assert.equal(await aktiviere(t, keys), true);
  assert.equal(t.ich.gold, 4);
});

test('Cap: nur mit leerer Hand; bei mehr als 2 gezogenen Karten gehen 2 angelegte Artifacts in die Ablage (auch die Kappe)', async () => {
  const t = neu({ antwort: (p) => (p.type === 'optionPicker' ? { optionId: '3' } : null), ziel: waehle(CAP, STAFF) });
  const cap = t.leg(0, 0, 0, CAP);
  t.leg(0, 0, 1, STAFF); t.leg(0, 0, 2, RINGS); t.leg(0, 1, 0, KEYS); t.leg(0, 1, 1, CROWN);
  t.ich.mainDeck.push(FUELL, FUELL, FUELL, FUELL);
  t.fuell(0, 1);
  assert.equal(kann(t, cap), false, 'Hand nicht leer');
  t.ich.hand.length = 0;
  assert.equal(await aktiviere(t, cap), true);
  assert.equal(t.ich.hand.length, 3, 'ceil(5/2) = 3');
  assert.deepEqual([...t.ich.discardPile].sort(), [CAP, STAFF].sort());
});

test('„only control 1": Cap, Scepter und Garland je Kontrolleur nur einmal', () => {
  for (const n of [CAP, SCEPTER, GARLAND]) {
    const t = neu();
    const s = loadCardEffect(n);
    assert.equal(s.canPlayWithHero(t.gs, 0, 1, karte(n), t.e), true, n);
    t.leg(0, 0, 0, n);
    assert.equal(s.canPlayWithHero(t.gs, 0, 1, karte(n), t.e), false, n);
    assert.equal(s.canEquipToHero(t.gs, 0, 1, t.e), false, n);
    assert.equal(s.canEquipToHero(t.gs, 1, 0, t.e), true, n + ': der Gegner darf eine eigene');
  }
});

test('Staff: +1 auf Effekt-Züge bei genau 1 Handkarte (auch „draw until"), nicht auf das normale Ziehen; zwei Staffs +2; Haupt+Potion nur einmal', async () => {
  const t = neu();
  t.leg(0, 0, 0, STAFF);
  t.ich.mainDeck.push(...Array(20).fill(FUELL)); t.ich.potionDeck.push(...Array(5).fill('Healing Potion'));
  t.fuell(0, 1);
  await t.e.actionDrawCards(0, 2, {});
  assert.equal(t.ich.hand.length, 4, '1 + 2 + 1');
  t.ich.hand.length = 1;
  await t.e.actionDrawCards(0, 1, { _isResourceDraw: true });
  assert.equal(t.ich.hand.length, 2, 'das normale Ziehen zählt nicht');
  t.ich.hand.length = 2;
  await t.e.actionDrawCards(0, 1, {});
  assert.equal(t.ich.hand.length, 3, 'bei 2 Karten nichts');
  t.ich.hand.length = 1;
  await t.e.actionDrawCards(0, 6, { bis: 7 });
  assert.equal(t.ich.hand.length, 8, 'draw until 7 … +1');
  t.ich.hand.length = 1;
  await t.e.actionDrawMainAndPotion(0, 1, 1, {});
  assert.equal(t.ich.hand.length, 4, 'ein Bonus für den ganzen Zug');
  t.ich.hand.length = 1;
  await t.e.actionDrawFromPotionDeck(0, 1, {});
  assert.equal(t.ich.hand.length, 3, 'Potion-Deck zählt');
  t.leg(0, 1, 0, STAFF);
  t.ich.hand.length = 1;
  await t.e.actionDrawCards(0, 1, {});
  assert.equal(t.ich.hand.length, 4, 'zwei Staffs: +2');
});

test('Mask: nur Zahlen, die zu einem Fund führen; 0 ist erlaubt, wenn ein Equipment für 0 im Deck liegt; hart 1×/Zug', async () => {
  const gratis = ALLE.find(c => c.cardType === 'Artifact' && c.subtype === 'Equipment' && (c.cost || 0) === 0);
  const teuer = ALLE.find(c => c.cardType === 'Artifact' && c.subtype === 'Equipment' && c.cost === 8);
  const t = neu({ antwort: (p) => (p.type === 'cardGallery' ? { cardName: p.cards[0].name } : { confirmed: true }), ziel: waehle(MASK, STAFF) });
  const mask = t.leg(0, 0, 0, MASK);
  t.fuell(0, 2);
  t.ich.mainDeck.push(teuer.name);
  assert.equal(kann(t, mask), false, 'für 8 bräuchte es 4 Artifacts');
  t.leg(0, 0, 1, STAFF); t.leg(0, 0, 2, RINGS); t.leg(0, 1, 0, KEYS);
  assert.equal(kann(t, mask), true);
  t.ich.mainDeck.length = 0; t.ich.mainDeck.push(KEYS);
  assert.equal(await aktiviere(t, mask), true);
  assert.ok(t.ich.hand.includes(KEYS));
  assert.deepEqual([...t.ich.discardPile].sort(), [MASK, STAFF].sort());
  const t2 = neu();
  const m2 = t2.leg(0, 0, 0, MASK);
  t2.fuell(0, 2);
  t2.leg(0, 0, 1, STAFF); t2.gs.hoptUsed['mask-of-the-high-priestess:0'] = t2.gs.turn;
  t2.ich.mainDeck.push(KEYS);
  assert.equal(kann(t2, m2), false, 'schon benutzt');
  if (gratis) {
    const t3 = neu();
    const m3 = t3.leg(0, 0, 0, MASK);
    t3.fuell(0, 2); t3.ich.mainDeck.push(gratis.name);
    assert.equal(kann(t3, m3), true, '0 Artifacts reichen für Kosten 0');
  }
});

test('Scepter: eine weitere Aktivierung ohne die Handzahl des Ziels; nicht die Mask (hartes 1×/Zug), nicht Teureres als X', async () => {
  const t = neu({ ziel: waehle(KEYS) });
  const scepter = t.leg(0, 0, 0, SCEPTER);
  const keys = t.leg(0, 0, 1, KEYS);
  t.leg(0, 0, 2, MASK); t.leg(0, 1, 0, RINGS);
  t.fuell(0, 3);
  assert.equal(kann(t, keys), false, 'Keys selbst wollen 5 Karten');
  assert.equal(kann(t, scepter), true);
  assert.equal(await aktiviere(t, scepter), true);
  assert.equal(t.ich.gold, 6, '3 andere Artifacts');
  const kandidatenOhneKeys = neu();
  const s2 = kandidatenOhneKeys.leg(0, 0, 0, SCEPTER);
  kandidatenOhneKeys.leg(0, 0, 1, MASK);
  kandidatenOhneKeys.fuell(0, 3); kandidatenOhneKeys.ich.mainDeck.push(KEYS);
  assert.equal(kann(kandidatenOhneKeys, s2), false, 'die Mask steht nicht zur Wahl');
  const t3 = neu();
  const s3 = t3.leg(0, 0, 0, SCEPTER);
  t3.leg(0, 0, 1, SCALES);
  t3.fuell(0, 3); t3.ich.mainDeck.push(FUELL);
  assert.equal(kann(t3, s3), false, 'Scales kosten 8, X ist nur 2');
});

test('Crown: Hero (Effekt), Creature (Status), Equipment (ohne Status, Boni ruhen) und Area für den Rest des Zuges; danach wieder da', async () => {
  const schwert = 'Legendary Sword of a Barbarian King';
  let naechstes = null;
  const t = neu({ ziel: (z) => waehle(naechstes)(z) });
  const crown = t.leg(0, 0, 0, CROWN);
  t.fuell(0, 4);
  const creature = t.leg(1, 0, 0, 'Mut-Ant Caregiver');
  const sword = t.leg(1, 1, 0, schwert);
  await t.e.runHooks('onPlay', { _onlyCard: sword, playedCard: sword, card: sword, cardName: schwert, zone: 'support', heroIdx: 1, zoneSlot: 0 });
  const mitSchwert = t.gegner.heroes[1].atk;
  assert.ok(mitSchwert > 40, 'Schwert gibt ATK');
  assert.equal(kann(t, crown), true);

  naechstes = 'G0'; await aktiviere(t, crown);
  assert.ok(t.gegner.heroes[0].statuses.negated?.effectOnly, 'Hero: nur der Effekt');

  naechstes = 'Mut-Ant Caregiver'; await aktiviere(t, crown);
  assert.ok(creature.counters.negated, 'Creature: Status');

  naechstes = schwert; await aktiviere(t, crown);
  assert.equal(t.gegner.heroes[1].atk, 40, 'ATK-Bonus ruht');
  assert.equal(t.e.istKroneNegiert(sword), true);
  assert.ok(!sword.counters.negated, 'kein Statuseffekt');
  assert.equal(t.e.isCardPassiveDormant(sword), true);

  t.gs.turn += 1;
  await T.wecken(t.e);
  assert.equal(t.gegner.heroes[1].atk, mitSchwert, 'Bonus kommt zurück');
  assert.equal(t.e.istKroneNegiert(sword), false);
});

test('Crown: verdeckte Karten stehen nicht zur Wahl', async () => {
  let angeboten = null;
  const t = neu({ ziel: (z) => { angeboten = z; return []; } });
  const crown = t.leg(0, 0, 0, CROWN);
  t.fuell(0, 4);
  t.gegner.surpriseZones[0] = ['Glass Wall'];
  t.e._trackCard('Glass Wall', 1, 'surprise', 0, 0).faceDown = true;
  await aktiviere(t, crown);
  assert.ok(angeboten.length > 0);
  assert.ok(!angeboten.some(z => z.cardName === 'Glass Wall'));
});

test('Rings: bei 6 Handkarten benutzt ein Hero die Spells des Partners ohne Wisdom-Kosten; nicht bei gefrorenem Partner', () => {
  const t = neu();
  t.leg(0, 1, 0, RINGS);
  const spell = ALLE.find(c => c.cardType === 'Spell' && c.level === 3 && c.spellSchool1 === 'Destruction Magic' && !c.spellSchool2 && c.subtype === 'Normal');
  t.ich.abilityZones[0] = [['Destruction Magic', 'Destruction Magic', 'Destruction Magic'], [], []];
  for (let i = 0; i < 3; i++) t.e._trackCard('Destruction Magic', 0, 'ability', 0, 0);
  t.hand(0, spell.name); t.fuell(0, 5);
  assert.equal(t.e.heroMeetsLevelReq(0, 0, spell, {}), true);
  assert.equal(t.e.heroMeetsLevelReq(0, 1, spell, {}), true, 'der Partner kann es');
  assert.equal(t.e.getWisdomDiscardCost(0, 1, spell), 0);
  t.gs.currentPhase = 3;
  assert.ok(t.e.getHeroPlayableCards(0).own[1].includes(spell.name), 'auch in der Spielbarkeitsliste des Clients');
  t.gs.currentPhase = 2;
  t.ich.heroes[0].statuses.frozen = true;
  assert.equal(t.e.heroMeetsLevelReq(0, 1, spell, {}), false, 'gefrorener Partner');
  delete t.ich.heroes[0].statuses.frozen;
  t.fuell(0, 1);
  assert.equal(t.e.heroMeetsLevelReq(0, 1, spell, {}), false, '7 Karten');
});

test('Rings: auch Helden-Voraussetzungen des Partners zählen (Spirit nur mit seiner Waffe)', () => {
  const t = neu();
  t.leg(0, 1, 0, RINGS);
  t.leg(0, 0, 0, 'Legendary Sword of a Barbarian King');
  t.ich.abilityZones[0] = [['Summoning Magic', 'Summoning Magic', 'Summoning Magic'], [], []];
  for (let i = 0; i < 3; i++) t.e._trackCard('Summoning Magic', 0, 'ability', 0, 0);
  t.fuell(0, 6);
  const spirit = karte('Spirit of the Barbarian Sword');
  assert.equal(t.e.beschwoerHeldBedingungOk(spirit.name, 0, 1), true);
  t.fuell(0, 1);
  assert.equal(t.e.beschwoerHeldBedingungOk(spirit.name, 0, 1), false);
});

test('Reins: bis zu 3 Karten mit verschiedenen Namen aus Ability-/Support-Zonen gegen ebenso viele neue', async () => {
  const wahl = [REINS, 'Fighting', STAFF];
  let i = 0;
  const t = neu({ ziel: (z) => waehle(wahl[i++])(z) });
  const reins = t.leg(0, 0, 0, REINS);
  t.leg(0, 0, 1, STAFF); t.leg(0, 1, 0, STAFF);
  t.ich.abilityZones[0] = [['Fighting', 'Fighting'], [], []];
  for (let k = 0; k < 2; k++) t.e._trackCard('Fighting', 0, 'ability', 0, 0);
  t.ich.mainDeck.push(...Array(5).fill(FUELL));
  t.fuell(0, 7);
  assert.equal(kann(t, reins), true);
  assert.equal(await aktiviere(t, reins), true);
  assert.equal(t.ich.hand.length, 10, '7 + 3');
  assert.deepEqual([...t.ich.discardPile].sort(), ['Fighting', REINS, STAFF].sort());
  assert.equal(t.ich.abilityZones[0][0].length, 1, 'nur die oberste Kopie');
});

test('Garland: bei genau 8 Karten +1 auf alle Action-Karten beider Hände; Senkung gegen 100 Schaden, nur so lange die Girlande wirkt', async () => {
  const t = neu({
    ziel: (z) => waehle('H1', 'G1')(z).slice(0, 1),
    antwort: (p) => (p.type === 'handPick' ? { selectedCards: [{ handIndex: p.eligibleIndices[0] }] } : null),
  });
  const g = t.leg(0, 0, 0, GARLAND);
  const spell = karte(FUELL);
  t.fuell(0, 8); t.fuell(1, 2);
  assert.equal(t.e.effectiveCardLevel(spell, 0, { handIdx: 0 }), spell.level + 1);
  assert.equal(t.e.effectiveCardLevel(spell, 1, { handIdx: 0 }), spell.level + 1, 'auch beim Gegner');
  assert.equal(kann(t, g, 0), true);
  await aktiviere(t, g, 0);
  assert.equal(t.ich.heroes[1].hp, 300, '100 Schaden am eigenen Ziel');
  assert.equal(t.e.effectiveCardLevel(spell, 0, { handIdx: 0 }), spell.level);
  assert.equal(t.e.effectiveCardLevel(spell, 0, { handIdx: 1 }), spell.level + 1, 'nur die gewählte Kopie');
  assert.equal(kann(t, g, 1), true, 'der Gegner darf in seinem Zug ebenfalls');
  await aktiviere(t, g, 1);
  assert.equal(t.gegner.heroes[1].hp, 300);
  t.fuell(0, 1);
  assert.equal(t.e.effectiveCardLevel(spell, 0, { handIdx: 0 }), spell.level, '9 Karten: ganz aus, auch die Senkung');
  assert.equal(t.e.effectiveCardLevel(spell, 1, { handIdx: 0 }), spell.level);
  assert.equal(kann(t, g, 0), false);
});

test('Lantern: bis zu 3 Karten löschen und je eine gleichartige aus der Ablage zurückholen', async () => {
  const t = neu({
    antwort: (p) => {
      if (p.type === 'handPick') return { selectedCards: p.eligibleIndices.slice(0, 2).map(handIndex => ({ handIndex })) };
      return { cardName: p.cards[0].name, selectedCards: p.cards.slice(0, p.selectCount).map(c => c.name) };
    },
  });
  const lantern = t.leg(0, 0, 0, LANTERN);
  t.hand(0, FUELL, KEYS); t.fuell(0, 7);
  t.ich.discardPile.push('Heal', STAFF);
  assert.equal(kann(t, lantern), true);
  assert.equal(await aktiviere(t, lantern), true);
  assert.equal(t.ich.hand.length, 9);
  assert.ok(t.ich.hand.includes('Heal') && t.ich.hand.includes(STAFF), 'Spell und Artifact getauscht');
  assert.deepEqual([...t.ich.deletedPile].sort(), [FUELL, KEYS].sort());
});

test('The Wheel of Fortune: alle angelegten Artifacts (auch das Rad) in die Ablage, 50 Schaden je Karte', async () => {
  const t = neu();
  const wheel = t.leg(0, 0, 0, WHEEL);
  t.leg(0, 0, 1, STAFF); t.leg(0, 1, 0, RINGS);
  t.fuell(0, 10);
  const ctx = ctxVon(t, wheel);
  ctx.promptDamageTarget = async () => ({ type: 'hero', owner: 1, heroIdx: 0 });
  assert.equal(await t.e._alsAkteur(ctx, () => skript(wheel).onEquipEffect(ctx)), true);
  assert.equal(t.ich.discardPile.length, 3);
  assert.equal(t.gegner.heroes[0].hp, 250);
});

test('Scales: ungleiche Hände → ziehen/abwerfen lassen (eigene Sperre); gleiche Hände → Leihgabe aus der Ablage mit doppelter Stufe, zählt nicht, geht am Zugende zurück', async () => {
  const t = neu({
    antwort: (p) => {
      if (p.type === 'optionPicker') return { optionId: p.options.find(o => o.id === 'draw-0').id };
      if (p.type === 'cardGallery') return { cardName: p.cards[0].name };
      return null;
    },
  });
  const scales = t.leg(0, 0, 0, SCALES);
  t.ich.mainDeck.push(FUELL, FUELL);
  t.ich.abilityZones[0] = [['Destruction Magic', 'Destruction Magic'], ['Support Magic', 'Support Magic'], []];
  for (const [n, z] of [['Destruction Magic', 0], ['Support Magic', 1]]) for (let i = 0; i < 2; i++) t.e._trackCard(n, 0, 'ability', 0, z);
  t.fuell(1, 1);
  t.ich.discardPile.push('Heal');
  assert.equal(kann(t, scales), true, 'ungleich: 0 gegen 1');
  assert.equal(await aktiviere(t, scales), true);
  assert.equal(t.ich.hand.length, 1);
  assert.equal(t.gs.hoptUsed[`scales-wahl:${scales.id}`], t.gs.turn);
  // jetzt gleich viele: der zweite Teil ist noch frei
  assert.equal(kann(t, scales), true);
  assert.equal(await aktiviere(t, scales), true);
  const heal = karte('Heal');
  const idx = t.ich.hand.indexOf('Heal');
  assert.ok(idx >= 0, 'Leihgabe auf der Hand');
  assert.equal(handSizeWithoutResolving(t.ich), 1, 'zählt nicht');
  assert.equal(t.e.effectiveCardLevel(heal, 0, { handIdx: idx }), heal.level * 2);
  assert.equal(kann(t, scales), false, 'beide Teile verbraucht');
  T.leiheZurueck(t.e);
  assert.deepEqual(t.ich.hand, [FUELL]);
  assert.ok(t.ich.discardPile.includes('Heal'));
});

test('Scales: geliehene Artifacts kosten das Doppelte', () => {
  const t = neu();
  t.hand(0, STAFF);
  t.ich._waageLeihe = { 0: { name: STAFF, turn: t.gs.turn } };
  assert.equal(t.e.artifactPlayCost(0, STAFF, 0).cost, 8);
});
