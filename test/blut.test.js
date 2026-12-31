// Blut-Karten (PP MBS1): Saint Gwen, Blood Potion, Ritual Animal, Gwen's Altar.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const R = path.join(__dirname, '..');
const liste = JSON.parse(fs.readFileSync(path.join(R, 'data/cards.json'), { encoding: 'utf8' }));
const DB = Object.fromEntries(liste.map(c => [c.name, c]));
const [GWEN, TRANK, TIER, ALTAR] = ['Saint Gwen, the Blood Fanatic', 'Blood Potion', 'Ritual Animal', "Gwen's Altar"];
const HELD = liste.find(c => c.cardType === 'Hero' && c.name !== GWEN && c.hp >= 400 && c.name.startsWith('Alex')).name;

function neu({ ziel } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 80, baseAtk: 80, statuses: {} });
  const spieler = (name, namen) => ({ username: name, socketId: name, hand: [], mainDeck: ['A', 'B', 'C', 'D', 'E', 'F'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
    heroes: [held(namen[0]), held(namen[1]), { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [spieler('Ich', [GWEN, HELD]), spieler('Gegner', ['G0', 'G1'])] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push([pi, p]); return p.type === 'confirm' ? { confirmed: true } : null; };
  e.promptEffectTarget = async (pi, targets, cfg) => { fragen.push([pi, cfg, targets]); return (ziel ? ziel(targets, cfg, pi) : null) || []; };
  for (const pi of [0, 1]) for (const hi of [0, 1]) e._trackCard(gs.players[pi].heroes[hi].name, pi, 'hero', hi, -1);
  const creature = (pi, hi, z, name, alt = true) => {
    gs.players[pi].supportZones[hi][z].push(name);
    const inst = e._trackCard(name, pi, 'support', hi, z);
    inst.turnPlayed = alt ? gs.turn - 1 : gs.turn;
    return inst;
  };
  return { e, gs, ich: gs.players[0], gegner: gs.players[1], fragen, creature };
}
const opfern = (ziele, cfg) => (cfg.title === GWEN ? [ziele[0].id] : null);

test('Kartendaten: vier Karten, deutsche Texte, Academy, Platzhalterbild, Skript, beliebig viele Ritualtiere', () => {
  const de = JSON.parse(fs.readFileSync(path.join(R, 'data/i18n/de-cards.json'), { encoding: 'utf8' }));
  const art = JSON.parse(fs.readFileSync(path.join(R, 'data/card-art/index.json'), { encoding: 'utf8' }));
  const academy = JSON.parse(fs.readFileSync(path.join(R, 'public/academy/cards.json'), { encoding: 'utf8' }));
  for (const n of [GWEN, TRANK, TIER, ALTAR]) {
    assert.equal(DB[n].setID, 'PP MBS1', n);
    assert.equal(DB[n].archetype, '', n);
    assert.ok(de[n]?.effect, n);
    assert.ok(art[n]?.platzhalter, n);
    assert.ok(academy.some(c => c.n === n), n);
    assert.ok(loadCardEffect(n), n);
  }
  for (const f of ['public/app-shared.jsx', 'server.js']) assert.match(fs.readFileSync(path.join(R, f), { encoding: 'utf8' }), /UNLIMITED_COPY_CARDS = new Set\(\[[^\]]*'Ritual Animal'/, f);
});

test('Gwen: opfert eine alte Creature vor der Attack, +20 je blutendem Ziel — dauerhaft', async () => {
  const t = neu({ ziel: opfern });
  t.creature(0, 1, 0, 'Ghoul Guard', false);   // frisch: kein Kandidat
  t.creature(0, 1, 1, 'Mut-Ant Caregiver');
  t.gegner.heroes[0].statuses.bleeding = { permanent: true };
  t.gegner.heroes[1].statuses.bleeding = { permanent: true };
  await t.e.vorDerAttacke({ cardName: 'Attack', heroOwner: 0, heroIdx: 0 });
  const [, cfg, ziele] = t.fragen.find(f => f[1].title === GWEN);
  assert.deepEqual(ziele.map(z => z.cardName), ['Mut-Ant Caregiver']);
  assert.deepEqual([cfg.cancellable, cfg.autoConfirm, cfg.ohneConfirm], [true, true, true]);
  assert.equal(t.ich.supportZones[1][1].length, 0);
  assert.equal(t.ich.heroes[0].atk, 120);
  assert.equal(t.ich.heroes[0].permAtkDelta, 40);
  assert.deepEqual(t.e.gs._attackeVerbindlich, { pi: 0, cardName: 'Attack' });
});

test('Gwen: nur sie selbst, und ohne Opfer passiert nichts', async () => {
  const t = neu();
  t.creature(0, 1, 0, 'Mut-Ant Caregiver');
  await t.e.vorDerAttacke({ cardName: 'Attack', heroOwner: 0, heroIdx: 1 });
  assert.equal(t.fragen.length, 0, 'Attack eines anderen Heros');
  await t.e.vorDerAttacke({ cardName: 'Attack', heroOwner: 0, heroIdx: 0 });
  assert.equal(t.ich.supportZones[1][0].length, 1, 'abgelehnt');
  assert.equal(t.ich.heroes[0].atk, 80);
  assert.equal(t.e.gs._attackeVerbindlich, undefined);
});

test('Gwen + Ritual Animal: das beim Opfer neu blutende Ziel zählt schon mit', async () => {
  const t = neu({ ziel: (ziele, cfg) => (cfg.title === GWEN ? [ziele[0].id] : cfg.title === TIER ? ['hero-1-0'] : null) });
  t.creature(0, 1, 0, TIER);
  await t.e.vorDerAttacke({ cardName: 'Attack', heroOwner: 0, heroIdx: 0 });
  assert.ok(t.gegner.heroes[0].statuses.bleeding, 'Ritualtier lässt bluten');
  assert.equal(t.ich.heroes[0].atk, 100);
});

test('Blood Potion: 3 Karten für eine alte Creature, 1 für eine in diesem Zug beschworene', async () => {
  const s = loadCardEffect(TRANK);
  const t = neu();
  assert.equal(s.canActivate(t.gs, 0, t.e), false, 'ohne Creature nicht spielbar');
  t.creature(0, 1, 0, 'Mut-Ant Caregiver');
  t.creature(0, 1, 1, 'Ghoul Guard', false);
  const trinke = async (name) => {
    const z = s.getValidTargets(t.gs, 0, t.e);
    const vorher = t.ich.hand.length;
    await s.resolve(t.e, 0, [z.find(x => x.cardName === name).id], z);
    return t.ich.hand.length - vorher;
  };
  assert.equal(await trinke('Mut-Ant Caregiver'), 3);
  assert.equal(await trinke('Ghoul Guard'), 1);
  assert.equal(t.ich.supportZones[1].flat().length, 0);
});

test('Ritual Animal: Zusatzaktion nur mit Decay Magic 3 und nur vor dem ersten Ritualtier des Zuges', async () => {
  const t = neu();
  const frei = () => loadCardEffect(TIER).inherentAction(t.gs, 0, 1, t.e);
  assert.equal(frei(), false);
  for (let i = 0; i < 3; i++) { t.ich.abilityZones[1][0].push('Decay Magic'); t.e._trackCard('Decay Magic', 0, 'ability', 1, 0); }
  assert.equal(frei(), true);
  t.e.zaehleBeschwoerung(0, TIER);
  t.e._zaehleNegierteBeschwoerung(TIER, 0, {});
  assert.equal(t.e.diesenZugBeschworen(0, TIER), true);
  assert.equal(frei(), false);
  t.gs.turn = 6;
  assert.equal(frei(), true, 'neuer Zug');
});

test("Gwen's Altar: aller Blutungsschaden +50, zwei Altäre +100", async () => {
  const t = neu();
  const wert = () => t.e._bleedDamageAmount({ kind: 'hero', owner: 1, heroIdx: 0 });
  assert.equal(await wert(), 50);
  t.gs.areaZones[0].push(ALTAR); t.e._trackCard(ALTAR, 0, 'area', -1, -1);
  assert.equal(await wert(), 100);
  t.gs.areaZones[1].push(ALTAR); t.e._trackCard(ALTAR, 1, 'area', -1, -1);
  assert.equal(await wert(), 150);
});
