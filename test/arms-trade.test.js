'use strict';
// Arms Trade (Spell, Support Magic Lv0) — „Choose an Artifact equipped to another Hero you control and equip it to the user. You gain Gold equal to the Artifact's base Cost.
// If the user has at least Support Magic 2, this counts as an additional Action. You can only play 1 "Arms Trade" per turn."
// Echte Engine: Kandidaten (nur eigene andere Helden, nur Equips), Umhängen mit Haken, Gold = voller Base-Cost (auch bei Kostenrabatt; ohne Wert 0), Zusatzaktion, HOPT, Abbruch, Animation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const script = require('../cards/effects/arms-trade');

const CARD = 'Arms Trade';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

/** Spieler 0: Held 0 (Nutzer), Held 1, Held 2; Gegner: Held 0. `equips` = [[heroIdx, slot, name], …] bei Spieler 0. */
function neu({ equips = [[1, 0, 'Anti-Magnetic Armor']], supportMagic = 0, gold = 3 } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp = 600) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [CARD], heroes: [held('I0'), held('I1'), held('I2')], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
      surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
      surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {}; e.effectSourceGlow = async () => {};
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('I1', 0, 'hero', 1); e._trackCard('I2', 0, 'hero', 2); e._trackCard('G0', 1, 'hero', 0);
  e._trackCard(CARD, 0, 'hand', -1, -1);
  for (let i = 0; i < supportMagic; i++) { gs.players[0].abilityZones[0][0].push('Support Magic'); }
  if (supportMagic) e._trackCard('Support Magic', 0, 'ability', 0, 0);
  const insts = [];
  for (const [h, s, n] of equips) { gs.players[0].supportZones[h][s] = [n]; insts.push(e._trackCard(n, 0, 'support', h, s)); }
  const t = { e, gs, ereignisse, insts, zielFragen: 0, listen: [], wahl: null, cancel: false, zonenFrage: null };
  e.promptEffectTarget = async (_pi, liste, cfg) => {
    if (cfg?.title !== CARD) { t.zonenFrage = { liste, cfg }; return [liste[0].id]; }   // erste freie Zone (`t.zone` ist die Abfrage-Funktion unten; [] wäre der Abbruch)
    t.zielFragen++; t.listen.push(liste);
    if (t.cancel) return [];
    const z = t.wahl != null ? liste.find(x => x.id === t.wahl) : liste[0];
    return z ? [z.id] : [];
  };
  t.spiele = async (casterIdx = 0) => { const ctx = { _engine: e, cardOwner: 0, cardHeroIdx: casterIdx, cardHeroOwner: 0 }; await script.hooks.onPlay(ctx); return ctx; };
  t.zone = (h, s) => gs.players[0].supportZones[h][s];
  return t;
}

test('Kartendaten: Text („base Cost"), Schule Support Magic, Kartenbild, Skript-Vertrag', () => {
  const c = karte(CARD);
  assert.equal(c.cardType, 'Spell'); assert.equal(c.level, 0); assert.equal(c.spellSchool1, 'Support Magic');
  assert.match(c.effect, /equal to the Artifact's base Cost/);
  assert.match(require('../data/i18n/de-cards.json')[CARD].effect, /Basiskosten/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Arms_Trade.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Arms_Trade');
  assert.equal(typeof script.inherentAction, 'function'); assert.equal(typeof script.spellPlayCondition, 'function');
});

test('Umhängen: das Equip wandert vom anderen eigenen Helden zum Anwender, Gold = Base-Cost', async () => {
  const t = neu();
  await t.spiele(0);
  assert.deepEqual(t.zone(1, 0), []);
  assert.deepEqual(t.zone(0, 0), ['Anti-Magnetic Armor']);
  assert.equal(t.insts[0].heroIdx, 0);
  assert.equal(t.gs.players[0].gold, 3 + 8);
  assert.equal(t.zielFragen, 0, 'ein einziger Kandidat: keine Rückfrage');
});

test('Animation: Ereignis play_arms_trade über dem ALTEN Träger (Seite, Held, Ziel, Summe)', async () => {
  const t = neu();
  await t.spiele(0);
  const ev = t.ereignisse.find(x => x[0] === 'play_arms_trade');
  assert.ok(ev);
  assert.deepEqual({ owner: ev[1].owner, heroIdx: ev[1].heroIdx, toHeroIdx: ev[1].toHeroIdx, amount: ev[1].amount }, { owner: 0, heroIdx: 1, toHeroIdx: 0, amount: 8 });
  assert.ok(t.ereignisse.some(x => x[0] === 'play_card_transfer'), 'Flug der Ausrüstung');
});

test('Gold = VOLLER Base-Cost, auch wenn die Kosten verringert werden können (Future Tech Laser Cannon 60)', async () => {
  const t = neu({ equips: [[1, 0, 'Future Tech Laser Cannon']] });
  await t.spiele(0);
  assert.equal(t.gs.players[0].gold, 3 + 60);
});

test('Ohne festen Cost-Wert zählt der Artifact als 0: kein Gold', async () => {
  const t = neu({ equips: [[1, 0, 'Anti-Magnetic Armor']] });
  const db = t.e._getCardDB(); const alt = db['Anti-Magnetic Armor'].cost;
  try {
    db['Anti-Magnetic Armor'].cost = null;
    await t.spiele(0);
    assert.equal(t.gs.players[0].gold, 3);
    assert.deepEqual(t.zone(0, 0), ['Anti-Magnetic Armor'], 'umgehängt wird er trotzdem');
  } finally { db['Anti-Magnetic Armor'].cost = alt; }
});

test('Zwei Kandidaten: Wahl per Zielklick; nur Equips anderer eigener Helden stehen zur Wahl (nicht die des Anwenders, nicht die des Gegners)', async () => {
  const t = neu({ equips: [[1, 0, 'Anti-Magnetic Armor'], [2, 1, 'Blade of the Frostbringer'], [0, 2, 'Cloak of Edge']] });
  t.gs.players[1].supportZones[0][0] = ['Cloak of Edge']; t.e._trackCard('Cloak of Edge', 1, 'support', 0, 0);
  t.wahl = 'equip-0-2-1';
  await t.spiele(0);
  assert.equal(t.zielFragen, 1);
  assert.deepEqual(t.listen[0].map(x => x.cardName).sort(), ['Anti-Magnetic Armor', 'Blade of the Frostbringer']);
  assert.deepEqual(t.zone(2, 1), []);
  assert.equal(t.zone(1, 0)[0], 'Anti-Magnetic Armor', 'der andere bleibt liegen');
  assert.equal(t.gs.players[0].gold, 3 + 5);
  assert.ok(t.zone(0, 0).includes('Blade of the Frostbringer') || t.zone(0, 1).includes('Blade of the Frostbringer'));
});

test('Mehrere freie Zonen beim Anwender: Zonenwahl; die gewählte Zone nimmt das Equip auf', async () => {
  const t = neu();
  t.gs.players[0].supportZones[0][0] = ['Cloak of Edge']; t.e._trackCard('Cloak of Edge', 0, 'support', 0, 0);   // Zone 0 belegt → frei: 1, 2
  t.zone_ = 'equip-0-0-2'; t.zone = (h, s) => t.gs.players[0].supportZones[h][s];
  const alt = t.e.promptEffectTarget;
  t.e.promptEffectTarget = async (pi, liste, cfg) => (cfg?.title !== CARD ? ['equip-0-0-2'] : alt(pi, liste, cfg));
  await t.spiele(0);
  assert.deepEqual(t.gs.players[0].supportZones[0][2], ['Anti-Magnetic Armor']);
});

test('Kein Kandidat → Karte wird abgebrochen (Hand behält sie); Anwender ohne freie Zone, nur eigene Equips, kein Gegner-Equip', async () => {
  const t = neu({ equips: [] });
  await t.spiele(0);
  assert.equal(t.gs._spellCancelled, true);
  const t2 = neu({ equips: [[0, 0, 'Cloak of Edge'], [0, 1, 'Cloak of Edge'], [0, 2, 'Cloak of Edge']] });   // nur der Anwender trägt etwas
  await t2.spiele(0);
  assert.equal(t2.gs._spellCancelled, true);
  const t3 = neu({ equips: [[1, 0, 'Anti-Magnetic Armor'], [0, 0, 'Cloak of Edge'], [0, 1, 'Cloak of Edge'], [0, 2, 'Cloak of Edge']] });   // Anwender voll
  await t3.spiele(0);
  assert.equal(t3.gs._spellCancelled, true);
});

test('Abbruch der Zielwahl: nichts geschieht, kein Gold, kein HOPT', async () => {
  const t = neu({ equips: [[1, 0, 'Anti-Magnetic Armor'], [2, 0, 'Blade of the Frostbringer']] });
  t.cancel = true;
  await t.spiele(0);
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.gs.players[0].gold, 3);
  assert.deepEqual(t.zone(1, 0), ['Anti-Magnetic Armor']);
  assert.notEqual(t.gs.hoptUsed[`arms-trade:0`], 5);
});

test('„Only 1 per turn": nach dem Spielen ausgegraut, nächster Zug wieder frei', async () => {
  const t = neu({ equips: [[1, 0, 'Anti-Magnetic Armor'], [2, 0, 'Blade of the Frostbringer']] });
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), true);
  await t.spiele(0);
  assert.equal(t.gs.hoptUsed['arms-trade:0'], 5);
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), false);
  t.gs.turn = 6;
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), true);
});

test('spellPlayCondition: ohne passendes Paar ausgegraut', () => {
  assert.equal(script.spellPlayCondition(neu({ equips: [] }).gs, 0, neu({ equips: [] }).e), false);
  const t = neu();
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), true);
});

test('Nutzer-Tor: nur Helden, die ein Equip eines ANDEREN eigenen Helden übernehmen können (nicht der einzige Held mit Equips)', () => {
  const t = neu({ equips: [[1, 0, 'Anti-Magnetic Armor']] });   // nur Held 1 trägt Ausrüstung
  const ok = (h) => script.canPlayWithHero(t.gs, 0, h, {}, t.e);
  assert.equal(ok(0), true, 'Held 0 (ohne Equip) darf Held 1s Equip nehmen');
  assert.equal(ok(2), true);
  assert.equal(ok(1), false, 'Held 1 ist der einzige eigene Held mit Equips: kein Nutzer');
  const z = neu({ equips: [[1, 0, 'Anti-Magnetic Armor'], [2, 0, 'Anti-Magnetic Armor']] });
  assert.equal(script.canPlayWithHero(z.gs, 0, 1, {}, z.e), true, 'mit einem zweiten Equip-Träger ist Held 1 als Nutzer erlaubt');
  const leer = neu({ equips: [] });
  assert.equal(script.canPlayWithHero(leer.gs, 0, 0, {}, leer.e), false);
});

test('Animation: große „$", Druckwelle, Gold-Klänge', () => {
  const fx = lies('public/app-fx-115.jsx');
  assert.match(fx, /K = 2/);
  assert.match(fx, /ring\(s, cx, mid/);
  assert.match(fx, /'gold_gain'/);
});

test('Zusatzaktion nur mit Support Magic ≥ 2 des Anwenders', () => {
  const ohne = neu({ supportMagic: 1 });
  assert.equal(script.inherentAction(ohne.gs, 0, 0, ohne.e), false);
  const mit = neu({ supportMagic: 2 });
  assert.equal(script.inherentAction(mit.gs, 0, 0, mit.e), true);
  assert.equal(script.inherentAction(mit.gs, 0, 1, mit.e), false, 'Held 1 hat keine Support Magic');
});

test('CPU-Antwort: teuerstes Equip', () => {
  const t = neu({ equips: [[1, 0, 'Anti-Magnetic Armor'], [2, 0, 'Blade of the Frostbringer']] });
  const gueltig = t.insts.map((inst, i) => ({ id: `x${i}`, type: 'equip', cardInstance: inst }));
  assert.deepEqual(script.cpuResponse(t.e, 'effectTarget', { config: { title: CARD }, validTargets: gueltig }), ['x0']);   // Armor 8 > Blade 5
  assert.equal(script.cpuResponse(t.e, 'effectTarget', { config: { title: 'Anderes' }, validTargets: gueltig }), undefined);
});

test('Client: Handler, Build und Animation (app-fx-115) sind verdrahtet; Brett-Log-Zeile', () => {
  assert.match(lies('public/app-board.jsx'), /socket\.on\('play_arms_trade', onArmsTrade\)/);
  assert.match(lies('public/app-board.jsx'), /t === 'arms_trade_move'/);
  assert.match(lies('scripts/build.js'), /'app-fx-115'/);
  assert.match(lies('public/index.html'), /app-fx-115\.js/);
  const fx = lies('public/app-fx-115.jsx');
  assert.match(fx, /ppFx115Start/);
  assert.match(fx, /TOTAL_MS = 1900/);
});

test('Angelegter Cloak of Edge ist eine Ability, kein Artifact: nicht wählbar (Spielgestalter 23.12.2026)', async () => {
  const t = neu({ equips: [[1, 0, 'Cloak of Edge']] });
  await t.spiele(0);
  assert.equal(t.gs._spellCancelled, true);
  assert.deepEqual(t.zone(1, 0), ['Cloak of Edge']);
});
