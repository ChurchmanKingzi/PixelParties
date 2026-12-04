'use strict';
// Infighting: eine gegnerische Creature setzt ihren aktiven Effekt ein und wählt dabei — nach MEINER Wahl — eine ANDERE Creature desselben Spielers (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/infighting');

const CARD = 'Infighting';

/** `kreaturen` = Namen auf Gegners Support-Zonen (Held 0, Slots 0..); Spieler 0 (Infighting) wird als CPU geführt, damit seine Zielwahlen ohne Client laufen. */
function neu(kreaturen, { eigene = [] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [CARD], heroes: [{ name: 'Held', hp: 400, maxHp: 400, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 600, maxHp: 600, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  const inst = kreaturen.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  const meine = eigene.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  return { e, gs, inst, meine };
}
const eintrag = (i) => ({ id: `equip-${i.owner}-${i.heroIdx}-${i.zoneSlot}`, type: 'equip', owner: i.owner, heroIdx: i.heroIdx, slotIdx: i.zoneSlot, cardName: i.name, cardInstance: i });
const ctxFuer = (e, gs, wahl) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: gs.players[0].heroes[0],
  promptDamageTarget: async (cfg) => { ctxFuer.letzte = cfg; return typeof wahl === 'function' ? wahl(cfg) : wahl; } });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.inherentAction, true);
  assert.equal(S.requiresTarget, true);
  assert.equal(S.blindedEigeneZiele, false);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell');
  assert.equal(k.subtype, 'Normal');
  assert.match(k.effect, /choosing another Creature your opponent controls of your choice\. This counts as an additional Action\./);
});

test('spellPlayCondition: braucht eine gegnerische Creature, deren Effekt EINE andere Creature desselben Spielers wählen kann', () => {
  const keine = neu([]);
  assert.equal(S.spellPlayCondition(keine.gs, 0, keine.e), false);
  const allein = neu(['Cannon Tower']);                 // Effekt passt, aber keine ANDERE Creature
  assert.equal(S.spellPlayCondition(allein.gs, 0, allein.e), false);
  const passt = neu(['Cannon Tower', 'Cavalry']);       // „choose a target and deal 150 damage" — Cavalry ist wählbar
  assert.equal(S.spellPlayCondition(passt.gs, 0, passt.e), true);
  const nurGegner = neu(['Burning Skeleton', 'Cavalry']); // „choose a target YOUR OPPONENT controls" → das wäre der Infighting-Spieler: nicht aufgenommen
  assert.equal(S.spellPlayCondition(nurGegner.gs, 0, nurGegner.e), false);
  const mehrfach = neu(['Mr. Jiggles', 'Cavalry']);      // „up to 2 targets" → nicht EXAKT eine
  assert.equal(S.spellPlayCondition(mehrfach.gs, 0, mehrfach.e), false);
  const ohneEffekt = neu(['Treasure Skeleton', 'Cavalry']); // aktiver Effekt ohne Zielwahl
  assert.equal(S.spellPlayCondition(ohneEffekt.gs, 0, ohneEffekt.e), false);
});

test('Statusbedingung am Ziel: Glasowt braucht eine BRENNENDE andere Creature, Pet Snake eine vergiftete', () => {
  const t = neu(['Glasowt', 'Cavalry']);
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false);
  t.inst[1].counters.burned = true;
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true);
  const p = neu(['Pet Snake', 'Cavalry']);
  assert.equal(S.spellPlayCondition(p.gs, 0, p.e), false);
  p.inst[1].counters.poisoned = true;
  assert.equal(S.spellPlayCondition(p.gs, 0, p.e), true);
});

test('Zielfilter der Karte: nur geeignete gegnerische Creatures; eigene Creatures und Creatures ohne passenden Effekt fallen weg', async () => {
  const t = neu(['Cannon Tower', 'Cavalry', 'Treasure Skeleton'], { eigene: ['Cannon Tower'] });
  let erg = null;
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, (cfg) => {
    erg = { turm: cfg.condition({ type: 'equip', cardInstance: t.inst[0] }), kavallerie: cfg.condition({ type: 'equip', cardInstance: t.inst[1] }),
      skelett: cfg.condition({ type: 'equip', cardInstance: t.inst[2] }), meinTurm: cfg.condition({ type: 'equip', cardInstance: t.meine[0] }) };
    return null;
  }));
  assert.deepEqual(erg, { turm: true, kavallerie: false, skelett: false, meinTurm: false });
  assert.equal(t.gs._spellCancelled, true);
});

test('Ausführung: die Creature feuert für ihren Besitzer, der Infighting-Spieler wählt — nur andere Creatures des Besitzers stehen zur Wahl', async () => {
  const t = neu(['Cannon Tower', 'Cavalry', 'Cavalry'], { eigene: ['Cavalry'] });
  const [turm, kav1, kav2] = t.inst;
  const hp0 = [kav1, kav2].map(k => t.e.getCurrentHp?.(k) ?? k.counters?.currentHp ?? null);
  let angeboten = null, gefragt = null;
  t.e._getCpuTargetResponse = async (ziele, cfg, p) => { angeboten = ziele.map(z => z.id); gefragt = p; return [ziele[0].id]; };
  const heldHp = t.gs.players[0].heroes[0].hp, gegnerHp = t.gs.players[1].heroes[0].hp;
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(turm)));
  assert.equal(gefragt, 0, 'der Infighting-Spieler wählt');
  assert.deepEqual(angeboten.sort(), [eintrag(kav1).id, eintrag(kav2).id].sort(), 'nur die anderen Creatures des Besitzers (nicht der Turm, keine eigene Creature, keine Helden)');
  assert.equal(t.gs.players[0].heroes[0].hp, heldHp, 'mein Held bleibt unberührt');
  assert.equal(t.gs.players[1].heroes[0].hp, gegnerHp, 'auch der gegnerische Held nicht');
  const nachher = t.e.cardInstances.filter(c => c.id === kav1.id || c.id === kav2.id);
  assert.ok(nachher.length < 2 || [kav1, kav2].some((k, i) => (t.e.getCurrentHp?.(k) ?? k.counters?.currentHp) !== hp0[i]), 'eine der beiden Cavalry hat den Treffer genommen');
  assert.equal(t.gs.hoptUsed?.[`creature-effect:${turm.id}`], t.gs.turn, 'Einmal-Limit des Turms ist verbraucht');
  assert.notEqual(t.gs._spellCancelled, true);
  // und danach ist der Turm nicht mehr geeignet
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false);
});

test('Ausführung: die gewählte Creature nimmt den Schaden des Effekts (Cannon Tower: 150)', async () => {
  const t = neu(['Cannon Tower', 'Cavalry']);
  const [turm, kav] = t.inst;
  const vorher = t.e.cardInstances.length;
  t.e._getCpuTargetResponse = async (ziele) => [ziele[0].id];
  const lebteVorher = t.e.cardInstances.includes(kav);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(turm)));
  const log = t.gs.log.map(l => JSON.stringify(l)).join('\n');
  assert.ok(lebteVorher);
  // Cavalry hat weniger als 150 HP (Kartendaten) → sie stirbt am Treffer, oder trägt Schaden; in beiden Fällen ist sie nicht mehr unversehrt
  const cd = require('../data/cards.json'); const hp = (cd.cards || cd).find(c => c.name === 'Cavalry').hp;
  const noch = t.e.cardInstances.includes(kav);
  assert.ok(hp <= 150 ? !noch : noch, `Cavalry (HP ${hp}) lebt: ${noch}\n${log.slice(-400)}`);
  assert.ok(vorher >= 2);
});
