'use strict';
// Beschwörungsszenen (public/app-fx-142.jsx): jede Creature hat eine eigene, jede verweist nur auf vorhandene Teile, Farbrampen, Kulissen, Motive und Klänge; die Engine meldet jeden Auftritt genau einmal.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const W = path.join(__dirname, '..');

function lade() {
  const fenster = { performance, Math, console, setTimeout, clearTimeout };
  fenster.window = fenster;
  fenster.document = { createElement: () => { throw new Error('beim Laden wird nichts gezeichnet'); }, querySelector: () => null };
  vm.createContext(fenster);
  for (const n of [136, 143, 144, 141, 142]) {
    const q = fs.readFileSync(path.join(W, 'public', `app-fx-${n}.jsx`), 'utf8');
    vm.runInContext(q, fenster, { filename: `app-fx-${n}.jsx` });
  }
  return fenster;
}

const fenster = lade();
const karten = JSON.parse(fs.readFileSync(path.join(W, 'data/cards.json'), 'utf8'));
const buch = fenster.ppFx142.KREATUR;
const quelle = fs.readFileSync(path.join(W, 'public/app-fx-142.jsx'), 'utf8');

test('jede Creature hat eine eigene Beschwörungsszene (Slimes: app-fx-138)', () => {
  const kreaturen = karten.filter((k) => /Creature/.test(k.cardType || '') || /Creature/.test(k.subtype || '')).map((k) => k.name).filter((n) => !/ Slime$/.test(n));
  const fehlt = kreaturen.filter((n) => !buch[n]);
  assert.deepEqual(fehlt, [], 'Ohne Szene — in public/app-fx-142.jsx eine Zeile K(…) ergänzen');
});

test('keine zwei Creatures teilen sich dieselbe Szene, kein Name steht doppelt', () => {
  const zeilen = [...quelle.matchAll(/^ {2}K\((['"])(.+?)\1, (.+)\);$/gm)].map((m) => [m[2].replace(/\\'/g, "'"), m[3]]);
  assert.ok(zeilen.length > 400, `nur ${zeilen.length} Zeilen erkannt`);
  assert.equal(new Set(zeilen.map((z) => z[0])).size, zeilen.length);
  assert.equal(new Set(zeilen.map((z) => z[1])).size, zeilen.length);
});

test('Szenen verweisen nur auf vorhandene Teile, Rampen, Kulissen, Hüllen und Klänge', () => {
  const { R, SPR, KUL, HUE } = fenster.ppFx141, falsch = [];
  for (const m of quelle.matchAll(/\bspr: (\[[^\]]*\]|'[^']*')/g)) for (const n of m[1].matchAll(/'([^']+)'/g)) if (!SPR[n[1]]) falsch.push('Teil ' + n[1]);
  for (const m of quelle.matchAll(/\b(?:r|br): '([^']+)'/g)) if (!R[m[1]]) falsch.push('Rampe ' + m[1]);
  for (const m of quelle.matchAll(/kulisse\(\{[^}]*?\bart: '([^']+)'/g)) if (!KUL[m[1]]) falsch.push('Kulisse ' + m[1]);
  for (const m of quelle.matchAll(/huelle\(\{[^}]*?\bart: '([^']+)'/g)) if (!HUE[m[1]]) falsch.push('Hülle ' + m[1]);
  for (const [name, e] of Object.entries(buch)) {
    if (!e.ton.length) falsch.push('stumm: ' + name);
    for (const t of e.ton) if (!fs.existsSync(path.join(W, 'public/sounds', t[1] + '.ogg'))) falsch.push(`Klang ${t[1]} (${name})`);
  }
  assert.deepEqual([...new Set(falsch)], []);
});

test('die Module sind im Bundle und in index.html in der richtigen Reihenfolge eingetragen', () => {
  for (const datei of ['scripts/build.js', 'public/index.html']) {
    const t = fs.readFileSync(path.join(W, datei), 'utf8'), p = [136, 143, 144, 141, 142].map((n) => t.indexOf(`app-fx-${n}`));
    assert.ok(p.every((x, i) => x > 0 && (!i || x > p[i - 1])), `${datei}: ${p}`);
  }
});

test('Engine: je Beschwörung genau eine Szene, Singing nur der Schein', () => {
  const { GameEngine } = require('../cards/effects/_engine');
  const inst = { id: 'a', name: 'Ifrit', zone: 'support', owner: 0, controller: 0, heroIdx: 1, zoneSlot: 2, turnPlayed: 3, counters: {} };
  const gesendet = [], E = Object.create(GameEngine.prototype);
  Object.assign(E, { gs: { turn: 3, players: [{}, {}] }, cardInstances: [inst] });
  E.physicalSide = (i) => i.owner; E.getEffectiveCardData = () => ({ cardType: 'Creature' });
  E._broadcastEvent = (e, d) => gesendet.push(E._auftrittStempeln(d));
  const ort = { owner: 0, heroIdx: 1, zoneSlot: 2, cardName: 'Ifrit' };
  E._broadcastEvent('summon_effect', { ...ort, nurGlanz: true });
  E._auftrittNachholen('onCardEnterZone', { toZone: 'support', enteringCard: inst, _isMove: true });
  assert.equal(gesendet.length, 1, 'Umsetzen ist keine Beschwörung');
  E._auftrittNachholen('onPlay', { playedCard: inst });
  E._auftrittNachholen('onCardEnterZone', { toZone: 'support', enteringCard: inst });
  E._broadcastEvent('summon_effect', ort);
  assert.deepEqual(gesendet.map((d) => [!!d.nurGlanz, !!d.ohneGlanz, !!d.ohneSzene]), [[true, false, false], [false, true, false], [false, false, true]]);
  inst.counters._potionKreatur = 'Beer'; E._auftritte = null;
  assert.equal(E._auftrittStempeln(ort).auftritt, 'Potion');
});

test('Unholy Combination: `auftritt: false` unterdrückt die Szene, auch aus den Hooks', () => {
  const q = fs.readFileSync(path.join(W, 'cards/effects/unholy-combination.js'), 'utf8');
  assert.match(q, /placeOpts: \{[^}]*auftritt: false/);
});
