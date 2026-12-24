'use strict';
// Serket, Dread of the Desert: Beutemarker bei eigenen Opfern, Stich = 20 × Marker — Engine-Attrappe.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../cards/effects/serket-dread-of-the-desert');

const NAME = 'Serket, Dread of the Desert';

function aufbau({ marker = 0, alsHeld = false, heroSeite = 0 } = {}) {
  const serket = { name: NAME, hp: 450 };
  if (marker) serket._preyCounters = marker;
  const events = [], schaden = [];
  const engine = {
    gs: { players: [{ username: 'A', heroes: [serket] }, { username: 'B', heroes: [{ name: 'Gegner', hp: 300 }] }] },
    isHeroPassiveDormant: () => false, zaehltAlsHeld: () => alsHeld, heroSideOf: (seite) => heroSeite ?? seite,
    log: (n, d) => events.push([n, d]), sync() {}, _broadcastEvent() {}, _delay: async () => {}, nachOpfer: (_inst, fn) => fn(),
  };
  const ctx = (extra = {}) => ({ _engine: engine, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: serket, ...extra });
  return { engine, serket, ctx, events, schaden };
}

test('Serket: ein eigenes Kreaturen-Opfer legt 1 Beutemarker', async () => {
  const { serket, ctx } = aufbau();
  await S.hooks.onCreatureSacrificed(ctx({ creature: { owner: 0, controller: 0 }, source: { owner: 0 } }));
  assert.equal(serket._preyCounters, 1);
  await S.hooks.onCreatureSacrificed(ctx({ creature: { owner: 0, controller: 0 }, source: { owner: 0 } }));
  assert.equal(serket._preyCounters, 2);
});

test('Serket: fremde Kreatur oder Opfer des Gegners zählen nicht', async () => {
  const { serket, ctx } = aufbau();
  await S.hooks.onCreatureSacrificed(ctx({ creature: { owner: 1, controller: 1 }, source: { owner: 0 } }));
  await S.hooks.onCreatureSacrificed(ctx({ creature: { owner: 0, controller: 0 }, source: { owner: 1 } }));
  assert.equal(serket._preyCounters, undefined);
});

test('Serket: ein Helden-Opfer legt 1 + 2 = 3 Marker, ein fremdes nicht', async () => {
  const { serket, ctx } = aufbau({ heroSeite: 0 });
  await S.hooks.onHeroSacrificed(ctx({ hero: { name: 'X' }, heroOwner: 0, source: { owner: 0 } }));
  assert.equal(serket._preyCounters, 3);
  const b = aufbau({ heroSeite: 1 });
  await S.hooks.onHeroSacrificed(b.ctx({ hero: { name: 'Y' }, heroOwner: 1, source: { owner: 0 } }));
  assert.equal(b.serket._preyCounters, undefined);
});

test('Serket: eine Kreatur, die als Held zählt, legt 1 + 2 Marker', async () => {
  const { serket, ctx } = aufbau({ alsHeld: true });
  await S.hooks.onCreatureSacrificed(ctx({ creature: { owner: 0, controller: 0 }, source: { owner: 0 } }));
  assert.equal(serket._preyCounters, 3);
});

test('Serket: toter oder ruhender Serket sammelt nichts', async () => {
  const a = aufbau(); a.serket.hp = 0;
  await S.hooks.onCreatureSacrificed(a.ctx({ creature: { owner: 0, controller: 0 }, source: { owner: 0 } }));
  assert.equal(a.serket._preyCounters, undefined);
  const b = aufbau(); b.engine.isHeroPassiveDormant = () => true;
  await S.hooks.onCreatureSacrificed(b.ctx({ creature: { owner: 0, controller: 0 }, source: { owner: 0 } }));
  assert.equal(b.serket._preyCounters, undefined);
});

test('Serket: der Stich zählt als Attack (Stufe Fighting), braucht Marker; Abbruch verbraucht nichts, Treffer = 20 × Marker', async () => {
  assert.deepEqual(S.treatedAsAttack, { ability: 'Fighting' });
  const leer = aufbau();
  assert.equal(S.canActivateHeroEffect(leer.ctx()), false);
  const { engine, ctx, serket } = aufbau({ marker: 4 });
  assert.equal(S.canActivateHeroEffect(ctx()), true);
  const ziel = { type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' };
  let cfg = null, getroffen = null, gezaehlt = null;
  engine.heldenEffektZielwahl = async (c, konfig) => { cfg = konfig; return { target: konfig._ziel, negiert: !!konfig._neg }; };
  engine.alsAttackKette = async (o) => { await o.resolve(); };
  engine._fireAttackDeclare = async (q, z, d) => d;
  engine.actionDealDamage = async (q, h, d, art) => { getroffen = [h.name, d, art]; };
  engine.zaehleAlsArt = async (art) => { gezaehlt = art; };
  const lauf = (extra) => {
    engine.heldenEffektZielwahl = async (c, konfig) => { cfg = konfig; return extra; };
    return S.onHeroEffect(ctx());
  };
  assert.equal(await lauf({ target: null, negiert: false }), false);
  assert.equal(cfg.damageType, 'attack');
  assert.equal(cfg.baseDamage, 80);
  assert.equal(getroffen, null);
  assert.equal(await lauf({ target: null, negiert: true }), true);
  assert.equal(gezaehlt, 'attack');
  assert.equal(await lauf({ target: ziel, negiert: false }), true);
  assert.deepEqual(getroffen, ['Gegner', 80, 'attack']);
  assert.equal(serket._preyCounters, 4, 'die Marker bleiben liegen');
});
