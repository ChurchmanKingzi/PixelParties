'use strict';
// Gloomy Village (Spell, Area, Decay Magic Lv1) — „While this Area Spell remains on the board, each player must, if they control more than 2 Creatures at the end of their turn, choose Creatures
// they control and sacrifice them until they control 2 Creatures." Spielgestalter 16.12.2026: zählt ausdrücklich als SACRIFICE (löst Chosen Sacrifice & Co. aus).
// Die Szenen laufen mit dem ECHTEN `doPlaySpell` (server.js) und den echten Zugende-Haken der Engine (`runHooks('onTurnEnd', …)` wie in `_switchTurnInner`), Auswahlfenster sind Stubs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'gloomy-village.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));

test('Kartendaten: Area Lv1 Decay Magic, Text mit „sacrifice" (en/de/Academy), Kartenbild, Skript', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Gloomy Village');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Area'); assert.equal(c.level, 1); assert.equal(c.spellSchool1, 'Decay Magic');
  assert.match(c.effect, /choose Creatures they control and sacrifice them until they control 2 Creatures\./);
  assert.doesNotMatch(c.effect, /send them to the discard pile/);
  assert.match(require('../data/i18n/de-cards.json')['Gloomy Village'].effect, /und sie opfern, bis er 2 Kreaturen kontrolliert\./);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) assert.ok(lies(p).includes('choose Creatures they control and sacrifice them until they control 2 Creatures.'), p);
  assert.equal(require('../data/card-art/index.json')['Gloomy Village'].id, 'Gloomy_Village');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Gloomy_Village.png')));
  const sk = require('../cards/effects/gloomy-village.js');
  assert.deepEqual(sk.activeIn, ['hand', 'area']); assert.equal(typeof sk.hooks.onTurnEnd, 'function'); assert.equal(typeof sk.hooks.onPlay, 'function');
});

test('Gewirkt (echtes doPlaySpell): die Karte legt sich in die Area Zone', () => {
  assert.equal(E.gewirkt.gespielt, true); assert.deepEqual(E.gewirkt.area, ['Gloomy Village']); assert.deepEqual(E.gewirkt.handA, []);
});

test('Zugende mit mehr als 2 Kreaturen: genau so viele werden geopfert, bis 2 übrig sind — und es zählt als Opfer', () => {
  const x = E.vierKreaturen;
  assert.equal(x.brettA.length, 2); assert.deepEqual(x.ablageA.sort(), ['Bird', 'Royal Corgi']); assert.equal(x.geopfertA, 2, 'Opfer-Zähler (`onCreatureSacrificed`) läuft');
  assert.equal(x.schlurf.length, 2, 'je geopferter Kreatur ein Schlurf-Bild'); assert.deepEqual(x.schlurf.map(s => s.d), [0, 0], 'zum Ablagestapel des Besitzers');
  assert.deepEqual(E.zweiKreaturen.brettA.length, 2); assert.equal(E.zweiKreaturen.geopfertA, 0); assert.deepEqual(E.zweiKreaturen.schlurf, []);
});

test('Jeder Spieler am Ende SEINES Zuges: nur der Zugspieler opfert, der andere nicht', () => {
  const x = E.zugSpielerB;
  assert.equal(x.brettA.length, 4, 'Spieler 0 ist nicht am Zug'); assert.equal(x.geopfertA, 0);
  assert.equal(x.brettB.length, 2); assert.equal(x.geopfertB, 1); assert.deepEqual(x.ablageB, ['Bird'], 'Ablage des Besitzers (Spieler 1)'); assert.deepEqual(x.schlurf.map(s => s.d), [1]);
});

test('Chosen Sacrifice springt aus der Hand ein (zählt als Opfer, löst seine Belohnung aus); danach wird weiter gewählt, bis 2 übrig sind', () => {
  const x = E.chosenSacrifice;
  assert.ok(x.ablageA.includes('Chosen Sacrifice'), 'Handkarte geopfert'); assert.deepEqual(x.fragen, ['Chosen Sacrifice/optionPicker'], 'Belohnung: Karte ziehen ODER 4 Gold');
  assert.deepEqual(x.handA, ['Quick Attack'], 'gezogen'); assert.equal(x.brettA.length, 2); assert.equal(x.geopfertA, 3, 'Handkarte + zwei Brett-Kreaturen');
  assert.equal(x.schlurf.length, 2, 'Bilder nur für Brett-Kreaturen');
});

test('Diver Helmet: Kreaturen unter dem Helm sind unaffected; zwei Areas opfern nicht doppelt; ohne Area geschieht nichts', () => {
  const d = E.diverHelmet;
  assert.deepEqual(d.ablageA.sort(), ['Mimic', 'Sky Shaman']); assert.ok(d.brettA.includes('Bird@00') && d.brettA.includes('Royal Corgi@01'));
  assert.equal(E.zweiAreas.brettA.length, 2); assert.equal(E.zweiAreas.geopfertA, 2);
  assert.equal(E.ohneArea.brettA.length, 4); assert.equal(E.ohneArea.geopfertA, 0);
});

test('Script: Opfer über resolveSacrificeCost (kein defeat), ohne eigenen Pile-Flug, Diver Helmet/Shipwrecked beachtet, kein Opfermesser-Bild', () => {
  const sk = lies('cards/effects/gloomy-village.js');
  assert.match(sk, /engine\.resolveSacrificeCost\(shim/); assert.match(sk, /sacrificeAnimation: false/); assert.match(sk, /skipPileTransfer: true/);
  assert.match(sk, /isAreaImmuneInst/); assert.match(sk, /spielerIstVonAreasAusgenommen/);
});

test('CPU: wählt die schwächsten Kreaturen (Hand-Ersatz zuerst); fremde Prompts bleiben unberührt', () => {
  const sk = require('../cards/effects/gloomy-village.js');
  const ziele = [{ id: 'a', type: 'equip', _meta: { maxHp: 120 } }, { id: 'b', type: 'equip', _meta: { maxHp: 20 } }, { id: 'h', type: 'hand', _meta: { maxHp: 20 } }];
  assert.deepEqual(sk.cpuResponse({}, 'effectTarget', { validTargets: ziele, config: { title: 'Gloomy Village — Sacrifice', minRequired: 2 } }), ['h', 'b']);
  assert.equal(sk.cpuResponse({}, 'effectTarget', { validTargets: ziele, config: { title: 'Other', minRequired: 2 } }), undefined);
});

test('Client: Handler, Build und Animation (app-fx-119) verdrahtet; Zeit gespiegelt; Pixelart-Regeln; Klänge', () => {
  const board = lies('public/app-board.jsx'), fx = lies('public/app-fx-119.jsx'), sk = lies('cards/effects/gloomy-village.js');
  assert.match(board, /socket\.on\('play_gloomy_schlurf', onGloomySchlurf\)/); assert.match(board, /socket\.off\('play_gloomy_schlurf', onGloomySchlurf\)/);
  assert.match(board, /ppFx119Start/); assert.match(board, /brackleDiscardSuppressRef\.current, smKey = /);
  assert.match(lies('scripts/build.js'), /'app-fx-119'/); assert.match(lies('public/index.html'), /app-fx-119\.js/);
  assert.equal(Number(fx.match(/SCHLURF_MS = (\d+)/)[1]), Number(sk.match(/SCHLURF_MS = (\d+)/)[1]));
  assert.doesNotMatch(fx, /box-shadow|drop-shadow|blur\(|rotate\(|globalAlpha|createLinearGradient|createRadialGradient/, 'Pixelart: keine weichen Schatten, Drehungen, Alpha, Verläufe');
  assert.match(fx, /GRAU = \[\[0x22/); assert.match(fx, /playSFX/);
  for (const s of ['debuff', 'footstep', 'discard', 'status_remove']) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'sounds', s + '.ogg')), s);
});

test('Area-Hintergrund: Registry-Eintrag, Komponente, alle Pixelart-Dateien da, nur Palettenfarben', () => {
  const areas = lies('public/app-areas.jsx');
  assert.match(areas, /'Gloomy Village':\s+\{ tier: 'opaque',\s+C: \(\) => <GloomyVillageOverlay \/> \}/); assert.match(areas, /const GloomyVillageOverlay = React\.memo/);
  const dir = path.join(__dirname, '..', 'public', 'areas', 'gloomy-village');
  for (const f of ['szene', 'rand', 'wellen', 'baeume', 'kahn', 'licht', 'rauch', 'ring', 'irrlicht', 'kraehe', 'nebel']) assert.ok(fs.existsSync(path.join(dir, f + '.png')), f);
  const palette = new Set(require('../data/palette.json').farben.map(c => c.hex.toLowerCase()));
  const { execFileSync } = require('child_process');
  const py = `from PIL import Image\nimport sys,glob\nfor f in glob.glob(sys.argv[1]+'/*.png'):\n  im=Image.open(f).convert('RGBA')\n  for p in set(im.getdata()):\n    if p[3]: print('#%02x%02x%02x'%p[:3])\n`;
  const farben = new Set(execFileSync('python3', ['-I', '-c', py, dir], { encoding: 'utf8' }).split('\n').filter(Boolean));
  assert.ok(farben.size > 3);
  for (const f of farben) assert.ok(palette.has(f), 'Farbe nicht in der Palette: ' + f);
});
