'use strict';
// Wächter „Abgangs-Haken" (Spielgestalter 16.12.2026, Piggyfication: Karten „ploppten" nach ihrem Flug zur Ablage kurz wieder in der Zone auf).
// `onCardLeaveZone` feuert VOR dem Umbuchen; Fragen/Wahlen/lange Animationen im Haken zeigen die abgehende Karte nach ihrem Flug noch einmal, und Warten nach einem Entfernen ohne `sync()`
// lässt die Clients mit dem alten Zustand zurück.
//  1. statisch (scripts/checks/check-abgang-haken.js): kein neuer Treffer über der Grundlinie;
//  2. Selbsttest des Prüfers: erkennt den Fehler, lässt `nachAbgang…` und Area-Abgänge durch;
//  3. Lauf: Chaorc Rider Warg, Pollution Piranha (auch Schadenstod), Rain Viola, Thunder Trumpet, Aquanian Orkallion — Frage/Wahl/Animation kommen erst NACH dem Abgang; ein abgebrochener
//     Abgang löst die Arbeit nicht doppelt aus.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { pruefe, regelA, regelB, BASIS } = require('../scripts/checks/check-abgang-haken');

test('Statisch: kein neuer sichtbarer Auslöser im Abgangs-Haken und kein Warten nach Entfernen ohne sync (Grundlinie)', () => {
  const { a, b } = pruefe();
  const basis = JSON.parse(fs.readFileSync(BASIS, 'utf8'));
  const neu = [];
  for (const [r, ist] of [['A', a], ['B', b]]) for (const [f, n] of Object.entries(ist)) if (n > ((basis[r] || {})[f] || 0)) neu.push(`${r} ${f}: ${n}`);
  assert.deepEqual(neu, [], 'Neuer Treffer: Arbeit mit `engine.nachAbgangEinmal(inst, schluessel, fn)` auf NACH den Abgang schieben bzw. `engine.sync()` vor dem Warten rufen (Kopf von scripts/checks/check-abgang-haken.js); ein Ersatz-Fenster, das den Abgang umlenkt, gehört nach Prüfung in die Grundlinie (`--write`)');
});

test('Selbsttest des Prüfers', () => {
  const alt = "module.exports={hooks:{onCardLeaveZone: async (ctx) => {\n if (ctx.fromZone!=='support') return;\n await engine.sendBoardCardToDiscard(partner, {});\n }}}";
  assert.equal(regelA(alt).length, 1, 'Entfernen im Abgangs-Haken');
  assert.equal(regelA("x={ onCardLeaveZone(ctx) { engine.actionDestroyCard(a,b); } }").length, 1, 'Methodenform');
  assert.equal(regelA("x={ onCardLeaveZone: async (ctx) => { await engine.promptGeneric(1,{}); } }").length, 1, 'Frage im Haken');
  assert.equal(regelA("x={ onCardLeaveZone: async (ctx) => { await engine._delay(1300); } }").length, 1, 'langes Warten im Haken');
  assert.equal(regelA("x={ onCardLeaveZone: async (ctx) => { await engine._delay(350); } }").length, 0, 'kurzes Warten ist kürzer als der Flug');
  assert.equal(regelA(alt.replace('await engine.sendBoardCardToDiscard(partner, {});', "engine.nachAbgangEinmal(x, 'k', async () => { await engine.sendBoardCardToDiscard(partner, {}); });")).length, 0, 'nachAbgangEinmal');
  assert.equal(regelA("x={ onCardLeaveZone: async (ctx) => { if (ctx.fromZone !== 'area') return; await engine.promptGeneric(1,{}); } }").length, 0, 'Area verlässt die Zone vor dem Haken');
  assert.equal(regelA("x={ onCardLeaveZone: _durch('onCardLeaveZone'),\n onPlay: async (ctx) => { await engine.actionDestroyCard(a,b); } }").length, 0, 'durchgereichter Haken: nicht den Rumpf des nächsten lesen');
  const b = 'async function f(engine){\n  await engine.sendBoardCardToDiscard(p, {});\n  await engine._delay(1160);\n}';
  assert.equal(regelB(b).length, 1, 'Warten nach Entfernen ohne sync');
  assert.equal(regelB(b.replace('  await engine._delay', '  engine.sync();\n  await engine._delay')).length, 0, 'mit sync');
});

const r = spawnSync(process.execPath, [path.join(__dirname, 'abgang-haken.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const ohneFehler = (k) => { assert.ok(!E[k].fehler, k + ': ' + E[k].fehler); return E[k]; };

test('Chaorc Rider Warg: die Frage kommt erst, wenn der Warg die Zone verlassen hat; der Abwurf und das „Opfer" laufen', () => {
  const x = ohneFehler('wargZerstoeren');
  assert.deepEqual(x.fragen, [{ titel: 'Chaorc Rider Warg', zone: 'discard', imBrett: false }]);
  assert.equal(x.abwurf, 1); assert.equal(x.opfer, 1, 'zählt als geopfert');
});

test('Pollution Piranha: die Wahl kommt nach dem Abgang (Zerstören und Schadenstod), die Karte wird gelöscht; ein abgebrochener Abgang löst nichts doppelt aus', () => {
  const z = ohneFehler('piranhaZerstoeren');
  assert.deepEqual(z.fragen, [{ typ: 'forceDiscard', zone: 'discard', imBrett: false }]); assert.deepEqual(z.geloescht, ['Quick Attack']);
  const s = ohneFehler('piranhaSchadenstod');
  assert.equal(s.fragen.length, 1); assert.equal(s.fragen[0].imBrett, false, 'im Schadens-Batch-Weg ist die Zone beim Haken schon leer'); assert.deepEqual(s.geloescht, ['Heal']);
  const b = ohneFehler('piranhaBleibtDannGeht');
  assert.deepEqual(b, { nachVersuch: 0, fragenGesamt: 1 }, 'kein Angebot ohne Abgang, genau eines beim echten Abgang');
});

test('Rain Viola, Thunder Trumpet, Aquanian Orkallion: Suche/Zielwahl/Strudel erst nach dem Abgang', () => {
  const v = ohneFehler('violaZerstoeren');
  assert.ok(v.fragen.length >= 1 && v.fragen.every(f => f.zone === 'discard' && f.imBrett === false), 'Viola'); assert.deepEqual(v.hand, ['Quick Attack']);
  const t = ohneFehler('trumpetZerstoeren');
  assert.deepEqual(t.fragen, [{ zone: 'discard', imBrett: false }], 'Trumpet');
  const o = ohneFehler('orkallionAbgang');
  assert.deepEqual(o.folge, ['strudel:maelstrom:orkallionZone=discard,imBrett=false'], 'Orkallion'); assert.equal(o.areaZone, 'discard', 'alle Areas weg');
});
