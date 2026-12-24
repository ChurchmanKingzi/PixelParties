'use strict';
// Rettungs-Dash (`cards/effects/_schutz-regie.js`): Angriffsanimation und Dash laufen zusammen (Monia mit Schild-Blase), bei Martyry/Challenge landen die Bilder am Platz des ursprünglichen Ziels beim Anwender.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const regie = require('../cards/effects/_schutz-regie');

const MONIA = 'Cool Birthday Girl Monia';
function neu(ja = true) {
  const leer = () => [[], [], []];
  const hs = (pre, name) => [0, 1, 2].map(i => ({ name: i === 0 && name ? name : `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} }));
  const sp = (n, m) => ({ username: n, socketId: n, hand: [], mainDeck: ['Spearman', 'Spearman'], discardPile: [], deletedPile: [], heroes: hs(n, m), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], permanents: [], gold: 0 });
  const gs = { turn: 5, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [sp('Ich', MONIA), sp('Gegner')] };
  const e = new GameEngine({ gameState: gs, players: [], spectators: [] }, null, () => {});
  const gesendet = [], t0 = Date.now();
  e.io = { to: () => ({ emit: (n, d) => gesendet.push([n, d, Date.now() - t0]) }), emit() {} };
  e.sync = () => {}; e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.promptGeneric = async (pi, cfg) => { gesendet.push(['frage', cfg, Date.now() - t0]); return cfg.title === MONIA ? ja : true; };
  gs.players[0].supportZones[2][1] = ['Spearman'];
  const inst = e._trackCard('Spearman', 0, 'support', 2, 1);
  e._activationSource = { cardName: 'Icebolt', owner: 1, turn: 5 };
  const erste = (n) => gesendet.find(x => x[0] === n), stelle = (n) => gesendet.findIndex(x => x[0] === n);
  return { e, gs, inst, gesendet, erste, stelle };
}
const Q = { name: 'Icebolt', owner: 1, controller: 1, heroIdx: 0 };
const kreaturZiel = (inst) => ({ type: 'equip', owner: 0, heroIdx: 2, slotIdx: 1, cardName: inst.name, cardInstance: inst });
const schaden = (t) => t.e.processCreatureDamageBatch([{ inst: t.inst, amount: 9999, type: 'destruction_spell', source: Q, sourceOwner: 1, canBeNegated: true }]);

test('Monia: Frage zuerst, dann Geschoss und Dash gleichzeitig, sie ist vor dem Einschlag da und fliegt erst nach dem Rest der Animation zurück', async () => {
  const t = neu();
  await t.e.spielZauberBilder('Icebolt', { owner: 1, heroIdx: 0, targets: [kreaturZiel(t.inst)] });
  assert.equal(t.stelle('play_projectile_animation'), -1, 'das Geschoss wartet auf die Antwort');
  await schaden(t);
  const fertig = Date.now(); await new Promise(r => setTimeout(r, 700));
  const prall = t.erste('play_schild_treffer'), dash = t.erste('play_schutz_dash'), bolzen = t.erste('play_projectile_animation'), eis = t.erste('play_zone_animation'), ende = t.erste('play_schutz_dash_ende');
  assert.ok(dash && bolzen && eis && ende);
  assert.ok(t.stelle('frage') < t.stelle('play_projectile_animation'));
  assert.ok(Math.abs(bolzen[2] - dash[2]) < 120, `gleichzeitig (${dash[2]}/${bolzen[2]})`);
  assert.ok(eis[2] - dash[2] >= dash[1].flug - 40, 'angekommen, bevor es einschlägt');
  assert.ok(prall && Math.abs(prall[2] - eis[2]) < 60 && prall[2] - dash[2] >= dash[1].flug, 'der Einschlag prallt an der fertigen Blase ab');
  assert.ok(ende[2] - prall[2] >= 400, 'der Rest der Animation läuft aus'); assert.ok(fertig > 0);
  assert.deepEqual(dash[1].ziele, [{ owner: 0, heroIdx: 2, zoneSlot: 1 }]);
  assert.ok(ende[1].rueck > dash[1].flug, 'zurück geht es langsamer');
  assert.equal(t.gs.players[0].supportZones[2][1].length, 1, 'die Creature ist sicher');
});

test('Monia abgelehnt: die Bilder laufen im alten Takt, kein Dash, die Creature fällt', async () => {
  const t = neu(false);
  await t.e.spielZauberBilder('Icebolt', { owner: 1, heroIdx: 0, targets: [kreaturZiel(t.inst)] });
  await schaden(t);
  const a = t.erste('play_projectile_animation'), b = t.erste('play_zone_animation');
  assert.ok(b[2] - a[2] >= require('../cards/effects/icebolt').spellVisual.flightMs - 50); assert.equal(t.stelle('play_schutz_dash'), -1);
  assert.equal((t.gs.players[0].supportZones[2][1] || []).length, 0);
});

test('Öffnet sich gar kein Fenster, spielt der Wächter die Bilder von selbst ab', async () => {
  const t = neu();
  t.e._broadcastEvent('play_zone_animation', { type: 'ice_encase', owner: 0, heroIdx: 2, zoneSlot: 1 });
  await t.e._delay(100);
  assert.equal(t.stelle('play_zone_animation'), -1);
  await new Promise(r => setTimeout(r, 400));
  assert.ok(t.erste('play_zone_animation')); assert.equal(t.e._schutzHalt, null);
});

test('Eigene Effekte und fremde Karten werden nicht zurückgehalten', () => {
  const t = neu();
  t.e._activationSource = { cardName: 'Icebolt', owner: 0, turn: 5 };
  t.e._broadcastEvent('play_zone_animation', { type: 'ice_encase', owner: 0, heroIdx: 2, zoneSlot: 1 });
  t.e._broadcastEvent('play_zone_animation', { type: 'ice_encase', owner: 0, heroIdx: 1, zoneSlot: -1 });
  assert.equal(t.gesendet.filter(x => x[0] === 'play_zone_animation').length % 2, 0); assert.ok(t.erste('play_zone_animation')); assert.ok(!t.e._schutzHalt);
});

test('Martyry/Challenge: der Anwender rast los, bekommt Geschoss und Einschlag am Platz des Ziels ab und fliegt danach zurück', async () => {
  const t = neu();
  regie.umleiten(t.e, 0, 1, kreaturZiel(t.inst), 'Martyry', { type: 'heal_sparkle' });
  await t.e.spielZauberBilder('Icebolt', { owner: 1, heroIdx: 0, targets: [{ type: 'hero', owner: 0, heroIdx: 1 }] });
  await t.e.actionDealDamage(Q, t.gs.players[0].heroes[1], 120, 'destruction_spell');
  const vorher = t.gesendet.length;
  assert.equal(t.stelle('play_schutz_dash_ende'), -1, 'noch steht er vor dem Ziel');
  await new Promise(r => setTimeout(r, 1300));
  const dash = t.erste('play_schutz_dash'), bolzen = t.erste('play_projectile_animation'), eis = t.erste('play_zone_animation');
  assert.equal(dash[1].art, 'opfer'); assert.equal(dash[1].sourceHeroIdx, 1);
  assert.deepEqual([bolzen[1].targetHeroIdx, bolzen[1].targetZoneSlot], [2, 1]); assert.deepEqual([eis[1].heroIdx, eis[1].zoneSlot], [2, 1]);
  assert.ok(bolzen[2] >= dash[2] && bolzen[2] - dash[2] < 400); assert.ok(eis[2] - dash[2] >= dash[1].flug - 40);
  assert.equal(t.gs.players[0].heroes[1].hp, 280);
  assert.ok(t.gesendet.slice(vorher).some(x => x[0] === 'play_schutz_dash_ende' && !x[1].tot));
  assert.ok(t.gesendet.some(x => x[0] === 'play_zone_animation' && x[1].type === 'heal_sparkle' && x[1].heroIdx === 2));
  assert.equal(t.e._schutzUmleitung, null);
});

test('In Simulationen macht die Regie nichts', async () => {
  const t = neu(); t.e._inMctsSim = true; t.e._fastMode = true;
  regie.umleiten(t.e, 0, 1, kreaturZiel(t.inst), 'Martyry'); regie.vormerken(t.e, { seite: 0, heroIdx: 0, name: MONIA }, t.inst);
  assert.ok(!t.e._schutzUmleitung && !t.e._schutzRettungen);
});

// ── Flächenschaden (Spielgestalter 24.12.2026): Animation → Monia von Creature zu Creature → erst dann Schadenszahlen ──
function flaeche(monia, ja = true, karten = [[1, 0], [2, 1]]) {
  const t = neu(ja), ps = t.gs.players[0];
  ps.heroes[0].name = monia; ps.supportZones[2][1] = []; t.e.cardInstances = t.e.cardInstances.filter(c => c !== t.inst);
  ps.hand = ['Alchemy', 'Alchemy', 'Alchemy'];
  t.insts = karten.map(([h, z]) => { ps.supportZones[h][z] = ['Spearman']; return t.e._trackCard('Spearman', 0, 'support', h, z); });
  t.held = t.e._trackCard(monia, 0, 'hero', 0, -1);
  if (monia === 'Cool Rescuer Monia') t.gs.heroFlags = { '0-0': { moniaProtection: true } };
  t.insts.forEach(i => { i.counters.currentHp = 40; });
  t.e.io = { to: (z) => ({ emit: (n, d) => { if (z === 'Ich') t.gesendet.push([n, d, Date.now()]); } }), emit() {} };   // nur eine Seite zählen
  const alt = t.e.promptGeneric;
  t.e.promptGeneric = async (pi, cfg) => {
    await alt(pi, cfg);
    if (cfg.type === 'optionPicker') return ja ? { optionId: 'save-all' } : null;
    if (cfg.type === 'handPick') return { selectedCards: [0, 1].map(i => ({ handIndex: i, cardName: ps.hand[i] })) };
    return ja;
  };
  const roh = t.e._actionDealDamageImpl;
  t.e._actionDealDamageImpl = function (q, ziel, ...r) { t.gesendet.push(['held_schaden', { name: ziel.name }, 0]); return roh.call(this, q, ziel, ...r); };
  t.alle = (n) => t.gesendet.map((x, i) => (x[0] === n ? i : -1)).filter(i => i >= 0);
  t.quelle = t.e._trackCard('Icebolt', 1, 'hand', 0, -1);
  return t;
}
for (const monia of [MONIA, 'Cool Rescuer Monia']) test(`Flächenschaden, ${monia}: Animation, dann eine Rundreise mit Blasen, dann erst die Treffer (auch die der Heroes)`, async () => {
  const t = flaeche(monia);
  await t.e.actionAoeHit(t.quelle, { damage: 100, damageType: 'destruction_spell', side: 'enemy', types: ['hero', 'creature'], animationType: 'explosion', sourceName: 'Icebolt', hitDelay: 0 });
  const bilder = t.alle('play_zone_animation').filter(i => t.gesendet[i][1].type === 'explosion'), dash = t.alle('play_schutz_dash'), helden = t.alle('held_schaden');
  assert.equal(bilder.length, 5, 'jedes Bild genau einmal'); assert.equal(dash.length, 1); assert.equal(helden.length, 3);
  const frage = t.stelle('frage');
  assert.ok(Math.max(...bilder) < frage && frage < dash[0] && dash[0] < helden[0], 'Animation < Frage < Dash < Schaden');
  assert.deepEqual(t.gesendet[dash[0]][1].ziele.map(z => [z.heroIdx, z.zoneSlot]), [[1, 0], [2, 1]]);
  assert.equal(t.alle('frage').filter(i => t.gesendet[i][1].type !== 'handPick').length, monia === MONIA ? 2 : 1, 'im Stapel keine zweite Frage');
  assert.deepEqual(t.insts.map(i => t.gs.players[0].supportZones[i.heroIdx][i.zoneSlot].length), [1, 1], 'beide Creatures sind sicher');
  assert.deepEqual(t.gs.players[0].heroes.map(h => h.hp), [300, 300, 300]);
});

test('Flächenschaden abgelehnt: keine zweite Frage, kein Dash, beide Creatures fallen', async () => {
  const t = flaeche(MONIA, false);
  await t.e.actionAoeHit(t.quelle, { damage: 100, damageType: 'destruction_spell', side: 'enemy', types: ['hero', 'creature'], animationType: 'explosion', sourceName: 'Icebolt', hitDelay: 0 });
  assert.equal(t.alle('frage').length, 2); assert.equal(t.alle('play_schutz_dash').length, 0);
  assert.deepEqual(t.insts.map(i => (t.gs.players[0].supportZones[i.heroIdx][i.zoneSlot] || []).length), [0, 0]);
});

test('Gestaffelte Bilder auf mehrere Ziele laufen im alten Takt, nichts bleibt liegen', async () => {
  const t = flaeche(MONIA), z = [[1, 0], [2, 1], [1, -1]];
  for (const [h, s] of z) { t.e._broadcastEvent('play_zone_animation', { type: 'explosion', owner: 0, heroIdx: h, zoneSlot: s }); await t.e._delay(80); }
  const zeiten = t.gesendet.filter(x => x[0] === 'play_zone_animation').map(x => x[2]);
  assert.equal(zeiten.length, 3); assert.ok(zeiten[1] - zeiten[0] >= 60 && zeiten[2] - zeiten[1] >= 60, zeiten.join('/')); assert.equal(t.e._schutzHalt, null);
});

test('Kettenblitz: jedes Glied hat sein eigenes Bild, Monia rettet je Treffer', async () => {
  const t = flaeche('Cool Rescuer Monia'), { kettenblitz } = require('../cards/effects/_kettenblitz-shared');
  const z = (i) => ({ id: `equip-0-${i.heroIdx}-${i.zoneSlot}`, type: 'equip', owner: 0, heroIdx: i.heroIdx, slotIdx: i.zoneSlot, cardName: i.name, cardInstance: i });
  await kettenblitz(t.e, { quelle: Q, ziele: t.insts.map(z), schaden: [100, 80], typ: 'destruction_spell' });
  assert.equal(t.alle('play_schutz_dash').length, 2, 'zu jeder Creature'); assert.equal(t.alle('frage').filter(i => t.gesendet[i][1].type === 'optionPicker').length, 1);
  assert.deepEqual(t.insts.map(i => t.gs.players[0].supportZones[i.heroIdx][i.zoneSlot].length), [1, 1]);
});

test('Jede Bildform (to, tgt, target, owner …) wartet auf Monia und schlägt erst in ihre Blase ein', async () => {
  const ziel = { owner: 0, heroIdx: 2, zoneSlot: 1 };
  const daten = { platz: { ...ziel }, to: { to: ziel }, target: { target: ziel }, tgt: { tgt: { kind: 'creature', ...ziel } }, tgtFlach: { tgtOwner: 0, tgtHeroIdx: 2, tgtZoneSlot: 1 }, flach: { targetOwner: 0, targetHeroIdx: 2, targetZoneSlot: 1 }, liste: { targets: [ziel] } };
  await Promise.all(Object.entries(regie.FORM).map(async ([event, form]) => {
    const t = neu();
    t.e._broadcastEvent(event, daten[form]);
    await t.e._delay(400);
    assert.equal(t.stelle(event), -1, `${event} wartet`);
    await schaden(t);
    const dash = t.erste('play_schutz_dash'), bild = t.erste(event), prall = t.erste('play_schild_treffer');
    assert.ok(dash && bild && prall, event);
    assert.ok(t.stelle('frage') < t.stelle(event) && prall[2] - dash[2] >= dash[1].flug, event);
    assert.equal(t.gs.players[0].supportZones[2][1].length, 1, event);
  }));
});

test('Attack mit Pfeilen: die beim Pfeilschild liegenden Bilder schlagen in Monias Blase ein statt nach der Attack ins Leere', async () => {
  const t = neu();
  t.e._pfeilSchild = { puffer: [], aktiv: true, davor: null };
  t.e._broadcastEvent('play_ram_animation', { sourceOwner: 1, sourceHeroIdx: 0, targetOwner: 0, targetHeroIdx: 2, targetZoneSlot: 1 });
  assert.equal(t.stelle('play_ram_animation'), -1);
  await schaden(t);
  assert.ok(t.stelle('play_schutz_dash') < t.stelle('play_ram_animation') && t.stelle('play_ram_animation') < t.stelle('play_schild_treffer'));
});
