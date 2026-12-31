'use strict';
// Inverted Levitation (Spell, Reaction, Magic Arts Lv2) — „Play this card immediately when a Hero who can use this Spell and whose HP are lower than their max would take damage that would not
// defeat it. That damage is applied as healing instead." Die Szenen laufen durch die ECHTE Schadens-Pipeline (`actionDealDamage` mit Vor-Schaden-Reaktionsfenster); Fragen sind Stubs
// (Hilfsprozess `inverted-levitation.spielweg.js`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'inverted-levitation.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const FRAGE = ['0:Inverted Levitation/confirm/fenster'];

test('Kartendaten: Reaction Lv2 Magic Arts, Text (en/de/Academy), Kartenbild, Skript-Vertrag', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Inverted Levitation');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Reaction'); assert.equal(c.level, 2); assert.equal(c.spellSchool1, 'Magic Arts');
  assert.match(c.effect, /would take damage that would not defeat it\./); assert.match(c.effect, /That damage is applied as healing instead\./);
  assert.ok(require('../data/i18n/de-cards.json')['Inverted Levitation'].effect);
  assert.ok(lies('academy/src/generated/cards.json').includes('That damage is applied as healing instead.'));
  assert.equal(require('../data/card-art/index.json')['Inverted Levitation'].id, 'Inverted_Levitation');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Inverted_Levitation.png')));
  const sk = require('../cards/effects/inverted-levitation.js');
  assert.equal(sk.isPreDamageReaction, true); assert.equal(sk.casterIsTarget, true); assert.deepEqual(sk.activeIn, ['hand']); assert.equal(sk.neverPlayable, true);
  assert.equal(typeof sk.preDamageCondition, 'function'); assert.equal(typeof sk.preDamageResolve, 'function');
});

test('Der Schaden wird zur Heilung gleicher Höhe: kein Treffer, kein Schaden, Karte verbraucht, Bild gesendet', () => {
  const x = E.umgekehrt;
  assert.ok(!x.fehler, x.fehler);
  assert.equal(x.hp, 350, '300 HP + 50 Heilung statt −50 Schaden'); assert.deepEqual(x.fragen, FRAGE);
  assert.deepEqual(x.handA, []); assert.deepEqual(x.ablageA, ['Inverted Levitation']); assert.deepEqual(x.anim, [{ o: 0, h: 0 }]);
  assert.equal(x.nachTreffer, 0, 'kein afterDamage: der Treffer gilt als verhindert'); assert.deepEqual(x.ergebnis, { dealt: 0, cancelled: true, healed: true });
});

test('Die Heilung ist an das Maximum gedeckelt', () => {
  assert.equal(E.gedeckelt.hp, 400, '380 + 50 → 400'); assert.deepEqual(E.gedeckelt.ablageA, ['Inverted Levitation']);
});

test('Nur bei HP unter dem Maximum und nur bei Schaden, der NICHT besiegt', () => {
  assert.deepEqual(E.vollHp.fragen, [], 'volle HP: nicht angeboten'); assert.equal(E.vollHp.hp, 350, 'Schaden geht durch'); assert.deepEqual(E.vollHp.handA, ['Inverted Levitation']);
  assert.deepEqual(E.toedlich.fragen, [], 'tödlich (Schaden = HP): nicht angeboten'); assert.equal(E.toedlich.hp, 0);
  assert.deepEqual(E.knappUeberlebt.fragen, FRAGE, 'HP − 1 Schaden besiegt nicht: angeboten'); assert.equal(E.knappUeberlebt.hp, 79, '40 + 39');
});

test('„A Hero who can use this Spell": Magic Arts Lv2 nötig, kein betäubter Held', () => {
  assert.deepEqual(E.zuWenigStufe.fragen, [], 'nur Magic Arts Lv1'); assert.equal(E.zuWenigStufe.hp, 250);
  assert.deepEqual(E.betaeubt.fragen, [], 'betäubt kann nichts wirken'); assert.equal(E.betaeubt.hp, 250);
});

test('Ablehnen oder keine Karte: der Schaden läuft normal', () => {
  assert.deepEqual(E.abgelehnt.fragen, FRAGE); assert.equal(E.abgelehnt.hp, 250); assert.deepEqual(E.abgelehnt.handA, ['Inverted Levitation']); assert.deepEqual(E.abgelehnt.anim, []);
  assert.deepEqual(E.ohneKarte.fragen, []); assert.equal(E.ohneKarte.hp, 250);
});

test('Auch eigener Schaden (Selbsttreffer) wird umgekehrt', () => {
  assert.equal(E.selbstschaden.hp, 350); assert.equal(E.selbstschaden.nachTreffer, 0);
});

test('„Cannot be negated"-Schaden (Ida, True Damage): angeboten, aber die Umkehr greift nicht — der Treffer geht durch', () => {
  for (const k of ['nichtNegierbar', 'trueDamage']) { assert.equal(E[k].hp, 250, k); assert.deepEqual(E[k].fragen, FRAGE, k); assert.deepEqual(E[k].ablageA, ['Inverted Levitation'], k + ': Karte ist verbraucht'); assert.equal(E[k].nachTreffer, 1, k); }
  const sk = require('../cards/effects/inverted-levitation.js');
  assert.equal(sk.preDamageUseless({ cannotBeNegated: true }), true); assert.equal(sk.preDamageUseless({}), false);
});

test('Engine-Vertrag und Client: healInstead in actionDealDamage, Animation verdrahtet', () => {
  const eng = lies('cards/effects/_engine.js');
  assert.match(eng, /reactRes\.healInstead/); assert.match(eng, /return \{ karte: cardName, negated, healInstead, amountOverride, multiplier, nachTreffer, trefferGilt \}/);
  const ui = lies('public/app-board.jsx'); assert.match(ui, /play_inverted_levitation/); assert.match(ui, /ppFx121Start/);
  const fx = lies('public/app-fx-121.jsx'); assert.match(fx, /root\.ppFx121Start/); assert.match(fx, /PP_FX121/);
  assert.ok(lies('scripts/build.js').includes("'app-fx-121'")); assert.ok(lies('public/index.html').includes('/dist/app-fx-121.js'));
  const warte = Number(/const WARTE_MS = (\d+)/.exec(lies('cards/effects/inverted-levitation.js'))[1]), frei = Number(/T_FREI = (\d+)/.exec(fx)[1]);
  assert.ok(warte >= frei, 'der Server wartet mindestens bis die Figur freigegeben ist');
});
