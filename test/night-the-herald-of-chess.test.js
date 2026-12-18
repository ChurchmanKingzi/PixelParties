'use strict';
// Night, the Herald of Chess: im ersten eigenen Zug die anderen 2 Helden löschen, ihre Effekte und max HP gewinnen, optional deren Namen annehmen; beim Aufstieg bleiben Effekte und HP.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/night-the-herald-of-chess');
const { heroScriptOf, gainedNames } = require('../cards/effects/_gained-effects-shared');

const CARD = 'Night, the Herald of Chess';
const A = 'Cute Angel Molinda', B = 'Rick, the Trigger Happy Undertaker';
const ALLE = require('../data/cards.json');

function neu({ ersterZug = true, a = A } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 1, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: [
      { name: CARD, hp: 150, maxHp: 150, atk: 60, baseAtk: 60, statuses: {} },
      { name: a, hp: 300, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} },
      { name: B, hp: 200, maxHp: 350, atk: 40, baseAtk: 40, statuses: {} },
    ], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: [0, 1, 2].map(i => ({ name: `G${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} })), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  gs.players[0].abilityZones[1][0] = ['Toughness']; gs.players[0].abilityZones[2][1] = ['Wisdom', 'Wisdom'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.isCpuPlayer = () => true;
  e.checkAllHeroesDead = async () => {};
  const inst = e._trackCard(CARD, 0, 'hero', 0, -1);
  e._trackCard(a, 0, 'hero', 1, -1); e._trackCard(B, 0, 'hero', 2, -1);
  const antwort = { ja: true, name: null };
  const fragen = [];
  const ctx = (extra = {}) => {
    const c = e._createContext(inst, { isMyTurn: true, ...extra });
    c.promptConfirmEffect = async (cfg) => { fragen.push(cfg); return antwort.ja; };
    c.promptCardGallery = async (cards, cfg) => { fragen.push({ cards, cfg }); return antwort.name ? { cardName: antwort.name } : null; };
    return c;
  };
  const night = gs.players[0].heroes[0];
  if (ersterZug) S.hooks.onGameStart({ ...ctx(), gameState: gs });
  return { e, gs, events, fragen, antwort, ctx, inst, night, ps: gs.players[0] };
}

test('Kartendaten, Art, Skript', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.match(k.effect, /^At the beginning of your first turn, you may delete your other 2 Heroes and all cards in their Ability Zones\./);
  assert.equal(k.hp, 150); assert.equal(k.atk, 60);
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Night_the_Herald_of_Chess');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Night_the_Herald_of_Chess.png')));
});

test('Annehmen: die anderen 2 Helden und ihre Ability-Karten sind gelöscht, max UND aktuelle HP +750, beide Effekte gewonnen', async () => {
  const t = neu();
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.ps.heroes[1].name, null); assert.equal(t.ps.heroes[2].name, null);
  assert.ok(t.ps.deletedPile.includes(A) && t.ps.deletedPile.includes(B), 'Helden im Deleted Pile');
  for (const n of ['Toughness', 'Wisdom']) assert.ok(t.ps.deletedPile.includes(n), `${n} gelöscht`);
  assert.equal(t.ps.deletedPile.filter(n => n === 'Wisdom').length, 2);
  assert.equal(t.night.maxHp, 150 + 400 + 350, 'kombinierte max HP');
  assert.equal(t.night.hp, 150 + 400 + 350, 'aktuelle HP steigen um denselben Betrag');
  assert.deepEqual(gainedNames(t.night).sort(), [A, B].sort());
  assert.equal(t.night.name, CARD, 'ohne Wahl bleibt der Name');
  assert.ok(heroScriptOf(t.night).heroEffect, 'Ricks Heldeneffekt ist da');
});

test('Ablehnen: nichts passiert, und es gibt nur EINEN Versuch', async () => {
  const t = neu();
  t.antwort.ja = false;
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.ps.heroes[1].name, A); assert.equal(t.night.maxHp, 150);
  t.antwort.ja = true; t.gs.turn = 3;
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.ps.heroes[1].name, A, 'kein zweiter Versuch');
});

test('Nur im ERSTEN eigenen Zug', async () => {
  const t = neu();
  t.gs.turn = 3;                                                     // zweiter Zug des Startspielers
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.ps.heroes[1].name, A); assert.equal(t.fragen.length, 0);
});

test('Nicht im Gegnerzug und nicht bei stummem Night', async () => {
  const t = neu();
  t.gs.activePlayer = 1;
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.fragen.length, 0);
  t.gs.activePlayer = 0;
  t.night.statuses.frozen = { duration: 1 };
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.fragen.length, 0, 'eingefroren: keine Frage');
});

test('Umbenennen in einen gelöschten Helden: Name, Heldeninstanz, nur der ANDERE Effekt ist ein gewonnener Träger', async () => {
  const t = neu();
  t.antwort.name = A;
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.night.name, A);
  assert.equal(t.inst.name, A);
  assert.deepEqual(gainedNames(t.night), [B], 'Molindas Effekt kommt über den eigenen Namen');
  assert.deepEqual(t.night._nightGewonnen.sort(), [A, B].sort(), 'beide Namen für den Aufstieg gemerkt');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'shapeshift_into'));
  assert.equal(t.night.maxHp, 900);
});

test('Wahl abgebrochen: Night bleibt Night, beide Effekte gewonnen', async () => {
  const t = neu();
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.night.name, CARD);
  assert.equal(gainedNames(t.night).length, 2);
});

test('Ein Träger gleichen Namens ruht, solange der Held diesen Namen selbst trägt (keine doppelten Hooks)', async () => {
  const t = neu();
  await S.hooks.onTurnStart(t.ctx());                                // beide als Träger
  const traeger = t.e.cardInstances.find(c => c.counters?._gainedEffectOnly && c.name === B);
  assert.ok(traeger);
  let gefeuert = 0;
  traeger.getHook = () => () => { gefeuert++; };
  t.e.cardInstances.push = t.e.cardInstances.push.bind(t.e.cardInstances);
  await t.e.runHooks('onTurnStart', { isMyTurn: true, activePlayer: 0, _onlyCard: traeger });
  assert.equal(gefeuert, 1, 'solange der Held anders heißt: er feuert');
  t.night.name = B;                                                  // der Held trägt jetzt selbst den Namen
  await t.e.runHooks('onTurnStart', { isMyTurn: true, activePlayer: 0, _onlyCard: traeger });
  assert.equal(gefeuert, 1, 'ruht');
});

test('Aufstieg: aktuelle UND max HP ändern sich nicht, die gewonnenen Effekte bleiben (auch der des alten Namens)', async () => {
  const BASIS = 'Visionary Genius Heinz', AUF = 'Future Tech Mecha Pilot Heinz';
  const t = neu({ a: BASIS });
  t.antwort.name = BASIS;
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.night.name, BASIS, 'umbenannt in die Basis des Aufstiegs');
  t.ps.hand.push(AUF); t.e._trackCard(AUF, 0, 'hand', -1, -1);
  const hpVorher = t.night.hp, maxVorher = t.night.maxHp;
  assert.equal(t.night._hpBleibtBeiAufstieg, true);
  const r = await t.e.performAscension(0, 0, AUF, 0, { cheat: true });
  assert.equal(r.success, true, JSON.stringify(r));
  assert.equal(t.night.name, AUF);
  assert.equal(t.night.maxHp, maxVorher, 'max HP unverändert (kein Aufstiegs-Zuschlag)');
  assert.equal(t.night.hp, hpVorher, 'aktuelle HP unverändert');
  assert.ok(gainedNames(t.night).includes(B), 'Ricks Effekt bleibt');
  assert.ok(gainedNames(t.night).includes(BASIS), 'der Effekt des alten Namens bleibt als gewonnener Effekt');
  assert.equal(t.night._hpBleibtBeiAufstieg, undefined, 'Marke verbraucht');
});

test('Puppet-Held (Tri Fecta): seine Puppets verlassen das Brett, danach genau EIN neuer Satz bei Night (Name Tri Fecta)', async () => {
  const P = require('../cards/effects/_puppets-shared');
  const t = neu({ a: P.TRI_FECTA });
  P.FECTA_SET.forEach((n, i) => { t.ps.supportZones[1][i] = [n]; t.e._trackCard(n, 0, 'support', 1, i); });
  t.antwort.name = P.TRI_FECTA;
  await S.hooks.onTurnStart(t.ctx());
  assert.equal(t.ps.heroes[1].name, null, 'Tri Fecta gelöscht');
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === 1 && P.isPuppetToken(c.name)).length, 0, 'alte Puppets weg');
  assert.deepEqual(t.ps.supportZones[1].map(z => z.length), [0, 0, 0], 'die Zonen des gelöschten Helden sind leer');
  assert.equal(t.night.name, P.TRI_FECTA);
  const neu0 = t.e.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === 0 && P.isPuppetToken(c.name));
  assert.equal(neu0.length, 3, 'ein neuer Satz bei Night, nicht zwei');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'shield_bubble'));
});

test('Tri Fecta absorbiert, Name NICHT angenommen: der gewonnene Puppet-Effekt legt trotzdem seinen Startsatz (und nur einen)', async () => {
  const P = require('../cards/effects/_puppets-shared');
  const t = neu({ a: P.TRI_FECTA });
  P.FECTA_SET.forEach((n, i) => { t.ps.supportZones[1][i] = [n]; t.e._trackCard(n, 0, 'support', 1, i); });
  await S.hooks.onTurnStart(t.ctx());                                 // Galerie abgebrochen → Night bleibt Night
  assert.equal(t.night.name, CARD);
  assert.ok(gainedNames(t.night).includes(P.TRI_FECTA));
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === 1 && P.isPuppetToken(c.name)).length, 0, 'alte Puppets weg');
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === 0 && P.isPuppetToken(c.name)).length, 3, 'neuer Satz bei Night');
  assert.equal(P.heroHasPuppetEffect(t.night), true);
  assert.equal(P.playerControlsPuppetHero(t.e, 0), true, 'Luck/Preserve-Counter bleiben erhalten');
});

test('Gewonnener Puppet-Effekt: ohne Tokens in den Support Zones wird Night sofort besiegt (Text von Tri Fecta)', async () => {
  const P = require('../cards/effects/_puppets-shared');
  const t = neu({ a: P.TRI_FECTA });
  await S.hooks.onTurnStart(t.ctx());
  for (const tok of t.e.cardInstances.filter(c => c.zone === 'support' && c.heroIdx === 0 && P.isPuppetToken(c.name))) t.e._untrackCard(tok.id);
  t.ps.supportZones[0] = [[], [], []];
  const besiegt = await P.checkPuppetHeroDefeat(t.e, 0, 0, null, null);
  assert.equal(besiegt, true);
  assert.ok(t.night.hp <= 0);
});
