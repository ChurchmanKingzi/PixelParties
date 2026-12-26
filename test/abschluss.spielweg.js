'use strict';
// Hilfsprozess zu `abschluss.test.js` (kein eigener Test): Funde der Abschlussprüfung über den ganzen Kartenpool, als echte Partien (`partie.spielweg.js`).
const { game, out } = require('./partie.spielweg.js');
const erg = {}; const T = [];
const t = (n, f) => T.push([n, f]);

// Chosen Sacrifice normal ausgespielt: die alte Handinstanz blieb liegen und ließ sich endlos „aus der Hand" opfern (je 1 Karte oder 4 Gold).
t('chosenSacrifice', async () => {
  const g = await game({ hand: ['Chosen Sacrifice'], heroes: [{ sup: ['Infected Greatmaw', 'Bird'], abil: [['Summoning Magic']] }] }, {}, { phase: 3 });
  await g.play(0, 'Chosen Sacrifice', { hero: 0, slot: 2 });
  let ziele = null;
  g.on(/Greatmaw — Sac/, ep => { ziele = ep.validTargets.map(z => z.id); return 'equip-0-0-1'; });
  await g.creature(0, 0, 0);
  return { ziele, handInstanzen: g.e.cardInstances.filter(c => c.zone === 'hand' && c.name === 'Chosen Sacrifice').length };
});
// Zwei Kopien auf der Hand, eine ausgespielt: die andere bleibt opferbar, genau einmal.
t('chosenSacrificeZwei', async () => {
  const g = await game({ hand: ['Chosen Sacrifice', 'Chosen Sacrifice'], heroes: [{ sup: ['Infected Greatmaw', 'Bird'], abil: [['Summoning Magic']] }] }, {}, { phase: 3 });
  await g.play(0, 'Chosen Sacrifice', { hero: 0, slot: 2 });
  let ziele = null;
  g.on(/Greatmaw — Sac/, ep => { ziele = ep.validTargets.map(z => z.id); return ziele.find(z => /^hand/.test(z)); });
  await g.creature(0, 0, 0);
  return { ziele, hand: g.ps[0].hand.filter(n => n === 'Chosen Sacrifice').length, ablage: g.ps[0].discardPile };
});

const X = (n) => [n, n, n];
const WOW = 'Wowhalla, the Hall of the Cool', ONIMA = 'Idej Sword - Onima', TODU = 'Idej Lord Todugawin';
// Zwei Excavator Buckets: Wowhalla schützt sich beim zweiten nicht gratis mit.
t('wowhallaZweimal', async () => {
  const g = await game({ heroes: [{ sup: ['Excavator Bucket', 'Excavator Bucket'] }] }, { area: WOW, rawDeck: ['Bird', 'Cute Bird', 'Cute Cat', 'Cute Dog', 'Bird', 'Bird'] });
  await g.run(g.e.actionPushDeckTopToCoolnessStack(1, { source: WOW }));
  await g.equip(0, 0, 0); const nachEins = g.gs.areaZones[1].length; await g.equip(0, 0, 1);
  return [nachEins, g.gs.areaZones[1].length];
});
// Cybug RHINOCEROS beim Ausspielen: die ausgegebene Stack-Karte wird nicht ein zweites Mal gelegt.
t('wowhallaRhino', async () => {
  const g = await game({ hand: [WOW], deck: ['Bird', 'Cute Bird'], heroes: [{ abil: [X('Magic Arts')] }] }, { hand: ['Excavator Bucket'], heroes: [{ abil: [['Summoning Magic']], sur: 'Cybug RHINOCEROS' }] }, { phase: 3 });
  await g.play(0, WOW, { hero: 0 });
  return (g.ps[0].coolnessStack || []).length;
});
t('onimaCloak', async () => {
  const g = await game({ hand: ['Quick Attack'], heroes: [{ name: TODU, abil: [X('Fighting')], sup: [ONIMA] }] }, { heroes: [{ abil: [['Alchemy'], ['Charme']], sup: ['Cloak of Edge'] }] }, { phase: 3 });
  g.on(/Quick Attack/, 'hero-1-0', { kind: 'target' }); g.on(/Onima/, ['equip-1-0-0', 'ability-1-0-0-0'], { kind: 'target' });
  await g.play(0, 'Quick Attack', { hero: 0 });
  return [g.sup(1)[0][0], [...g.ps[1].hand].sort()];
});
t('beeRiffel', async () => {
  const g = await game({ deck: ['Bird', 'Bird', 'Fireball'], heroes: [{ name: 'Riffel, Master of the Ultimate Gun' }] }, { hand: ['Magnetic Glove'], heroes: [{ abil: [['Summoning Magic']], sur: 'Cybug BEE' }] });
  g.on(/Riffel/, 'Bird', { kind: 'cardGallery' }); g.on(/Riffel/, 'Fireball', { kind: 'cardGallery' });
  await g.heroFx(0, 0); await g.heroFx(0, 0);
  return [g.ps[1].hand.includes('Bird'), g.ps[0].discardPile.filter(n => n === 'Bird').length, g.ps[0].hand.includes('Fireball')];
});
t('zweiSpinnen', async () => {
  const g = await game({ hand: ['Booby Trap'], heroes: [{ abil: [['Destruction Magic']], sup: ['Cute Spider', 'Cute Spider', 'Gigantisaur Triceras'] }] }, {});
  await g.creature(0, 0, 2);
  return [g.hp(1, 0), g.find(/Activate the discarded/).length];
});
t('spinneAngebot', async () => {
  const r = {};
  for (const n of ['Spider Silk Bridge', 'Assault for Teocuilatl']) {
    const g = await game({ hand: [n], heroes: [{ abil: [['Support Magic'], ['Fighting']], sup: ['Cute Spider', '', 'Gigantisaur Triceras'] }] }, {});
    await g.creature(0, 0, 2); r[n] = g.find(/Activate the discarded/).length;
  }
  return r;
});
t('roseApfel', async () => {
  const g = await game({ hand: ['Golden Apple', 'Fireball'], heroes: [{ abil: [X('Destruction Magic')] }] }, { heroes: [{ sup: ['Heirloom Flower Rose'] }, {}] });
  g.on(/Golden Apple/, 'hero-1-0'); await g.play(0, 'Golden Apple'); await g.phase(3);
  g.on(/Fireball/, ['hero-1-1'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 });
  return [g.inst(1, 0, 0).counters.bloomCounter || 0, g.hp(0, 0)];
});
t('echoOffDuty', async () => {
  const g = await game({ hand: ['Fireball', 'Bird'], heroes: [{ name: 'Echo, Child of the Salt Dunes', abil: [X('Summoning Magic')] }, { abil: [X('Destruction Magic')], sup: ['Gigantisaur Spinor'] }] },
    { hand: ['Off Duty'], heroes: [{ abil: [['Decay Magic', 'Decay Magic']] }, { sup: ['Gigantisaur Triceras'] }] }, { phase: 3 });
  g.on(/Fireball/, 'equip-1-1-0', { kind: 'target', always: true }); g.on(/Spinor/, 'equip-1-1-0', { kind: 'target', always: true });
  await g.play(0, 'Fireball', { hero: 1 }); await g.creature(0, 1, 0);
  return g.find(/Echo/).filter(p => p.kind === 'cardGallery').length;
});
t('sneezeZweiKatapulte', async () => {
  const g = await game({ hand: ['Rocket Sneeze', 'Rocket Sneeze'], heroes: [{ sup: ['Pocket Catapult', 'Pocket Catapult'] }] }, {});
  g.on(/Catapult/, 'hero-1-0', { kind: 'target', always: true }); await g.equip(0, 0, 0); await g.equip(0, 0, 1);
  return g.find(/Sneeze/).length;
});
t('mirjamGerettet', async () => {
  const g = await game({ hand: ['Fireball'], heroes: [{ abil: [X('Destruction Magic')] }] }, { heroes: [{ name: 'Mirjam, the Fallen Cute Angel', hp: 100, sup: ['Guardian Angel'] }] }, { phase: 3 });
  g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 });
  const m = g.ps[1].heroes[0]; return [m.hp > 0, m.atk];
});
t('chaosDiamond', async () => {
  const g = await game({ discard: ['Juice'], heroes: [{ name: 'Chaos-Diamond, the Cracked Keeper', abil: [X('Destruction Magic'), ['Terror']] }] }, {}, { phase: 3, mut: g => { g.ps[0].potionDeck = ['Shooting Star', 'Heal']; } });
  g.ps[0].potionDeck = ['Shooting Star', 'Heal']; g.ps[0].heroes[0]._startingHeroOf = 0;
  g.on(/Heal/, 'hero-0-0', { kind: 'target' });
  await g.heroFx(0, 0);
  return [g.ps[0].hand.includes('Juice'), g.ps[0].hand.includes('Shooting Star'), [...g.ps[0].discardPile].sort(), g.gs._ablageNurAnzeige ?? null, g.state[0].players[0].discardPile.length];
});

(async () => {
  const nur = process.argv[2];
  for (const [n, f] of T) { if (nur && n !== nur) continue; try { erg[n] = await f(); } catch (e) { erg[n] = { fehler: String(e && e.stack) }; } }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
