'use strict';
// Wächter: Denkt die CPU voraus, bleibt das echte Spiel nachweislich unverändert (Testrunde 6: Warteschlangen, Merker und abgehängte Objekte aus der Simulation wirkten im echten Spiel).
// 1. Zufallsbretter aus dem ganzen Kartenpool (`cpu-spurlos.spielweg.js`), 2. kein Merker in Modul-Variablen der Kartenskripte, 3. das Gedächtnis selbst (`_gedaechtnis.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const EFFEKTE = path.join(__dirname, '..', 'cards', 'effects');

test('nach dem Vorausdenken und nach jeder Antwort der CPU ist alles wie vorher: Inhalt, Objekte, Warteschlangen, Merker', () => {
  const lauf = spawnSync(process.execPath, [path.join(__dirname, 'cpu-spurlos.spielweg.js'), '1', '15'], { encoding: 'utf-8', timeout: 120000 });
  const zeile = (lauf.stdout || '').trim().split('\n').pop();
  assert.ok(zeile?.startsWith('{'), `kein Ergebnis: ${(lauf.stderr || '').slice(-1500)}`);
  const r = JSON.parse(zeile);
  assert.deepEqual(r.funde, [], `${r.n} Reste der Simulation. Neues Engine-Feld, das die Simulation überleben SOLL: BLEIBT_NACH_SIMULATION in _engine.js`);
  assert.deepEqual(r.ohneAntwort, {});
  assert.ok(r.bretter >= 5 && r.zuege >= 10, `zu wenig geprüft: ${zeile}`);
});

// Modul-Variablen, die leben dürfen: reine Zwischenspeicher je Kartenname und Merker, die nur an Wegwerf-Objekten EINER Auflösung hängen.
const ERLAUBT = new Set(['_cpu.js:_exploreAttempts', '_cpu.js:_platzNeutralCache', '_deck-profile.js:_profilesByDir', '_deck-profile.js:_roleCache', '_engine.js:QUELLE_VORBEI', '_engine.js:_atkMultiplikatorMemo',
  '_engine.js:_creatureAuraMemo', '_engine.js:_scopeCardIds', '_engine.js:_spielstandFeld', '_ertragsbuch.js:_entfernt', '_flaechen-gefahr.js:_merk', '_leitplanke-cute-phoenix.js:_wirftAb',
  '_leitplanke-elven-leader.js:_opfert', '_leitplanke-hoellentor.js:einmal', '_leitplanke-sparkfly.js:_weg', '_loader.js:cache', '_loader.js:rawCache', '_treffer-plan.js:_gross', '_value-encode.js:_unknown',
  '_waflav-plan.js:_merk', 'dark-deal.js:_zielCache', 'shield-of-wisdom.js:_zielCache',                       // je Kartenname
  'elixir-of-immortality.js:_gussIds', 'mana-consuming-blade.js:geheilt', 'vinepire.js:_spellSessionIds',      // Wurfprotokoll bzw. Quellobjekt eines Gusses
  'front-soldier.js:imFlug']);                                                                                 // im `finally` geleert

test('kein Kartenskript merkt sich Spielgeschehen in einer Modul-Variablen (WeakMap/Map/Set): das überlebt die Simulation — `Merker` aus _gedaechtnis.js nehmen', () => {
  const neu = [];
  for (const datei of fs.readdirSync(EFFEKTE).filter(f => f.endsWith('.js'))) {
    for (const m of fs.readFileSync(path.join(EFFEKTE, datei), 'utf8').matchAll(/^(?:const|let|var) (\w+) *= *new (?:Weak)?(?:Map|Set)\(\)/gm)) if (!ERLAUBT.has(`${datei}:${m[1]}`)) neu.push(`${datei}:${m[1]}`);
  }
  assert.deepEqual(neu, []);
});

test('Gedächtnis: derselbe Inhalt in denselben Objekten, samt Funktionen, geteilten Verweisen, Sets, Maps, Merkern und unsichtbaren Überlagerungen', () => {
  const { Gedaechtnis, Merker } = require('../cards/effects/_gedaechtnis');
  class Kopie { constructor(id) { this.id = id; this.script = { x: 1 }; this.counters = { a: 1 }; } }
  const f = () => 1, geteilt = { n: 1 }, k = new Kopie(1), mk = new Merker(), raum = { nicht: 'anfassen' };
  const stand = { liste: [1, geteilt, f], geteilt, menge: new Set([1, geteilt]), karte: new Map([['a', geteilt]]), k, raum, leer: [], null: null };
  stand.selbst = stand; mk.set(k, new Set(['x']));
  Object.defineProperty(stand.leer, 'push', { value: f, enumerable: false, configurable: true, writable: true });
  const g = new Gedaechtnis([raum], Kopie); g.merke(stand); g.merkeVerborgenes(stand.leer);
  const { liste, menge, karte, leer } = stand, schluessel = Object.keys(stand);
  liste.length = 0; geteilt.n = 2; geteilt.neu = 1; menge.clear(); karte.set('b', 1); delete stand.k; stand.liste = [9]; k.counters.a = 5; k.extra = 1; mk.get(k).add('y'); raum.nicht = 'geändert';
  delete leer.push; leer.push(7); const anderer = new Merker(); anderer.set(k, 1); stand.null = {};
  g.zurueck();
  assert.equal(stand.liste, liste); assert.deepEqual(liste, [1, { n: 1 }, f]); assert.equal(liste[1], geteilt); assert.deepEqual([...menge], [1, geteilt]); assert.deepEqual([...karte], [['a', geteilt]]);
  assert.equal(stand.k, k); assert.deepEqual({ ...k }, { id: 1, script: null, counters: { a: 1 } }); assert.deepEqual([...mk.get(k)], ['x']); assert.equal(anderer.has(k), false);
  assert.equal(stand.leer, leer); assert.equal(leer.length, 0); assert.equal(leer.push, f); assert.equal(raum.nicht, 'geändert', 'Grenzen bleiben unberührt'); assert.equal(stand.null, null);
  assert.deepEqual(Object.keys(stand), schluessel);
  const c = g.kopie(stand); assert.notEqual(c, stand); assert.equal(c.selbst, c); assert.equal(c.liste[1], c.geteilt); assert.notEqual(c.geteilt, geteilt);
});
