'use strict';
// Creepy Clown in the Box (Spell, Surprise, Summoning Magic Lv0) — „Activate this Surprise when the user is chosen by an Attack, Spell or Creature effect. Negate that Attack, Spell or effect
// and place a Creature with the same level as it from your hand into the Support Zone of any Hero your opponent controls. If you have no Creature of the same level in your hand, you cannot
// activate this Surprise." Die Szenen laufen im ECHTEN Spielweg (Hilfsprozess `creepy-clown.spielweg.js`: `doPlaySpell` / `doActivateCreatureEffect` aus server.js, echte Zielfenster,
// echtes Surprise-Fenster, echte Auflösung; nur die Antworten auf Auswahlfenster sind Stubs). Honest: Attack-Karten laufen über denselben `doPlaySpell`-Weg; die Opfer-Kosten sind nur im
// Fall „zwei Kreaturen, Standardwahl" bezahlt, nicht in jeder Auswahlvariante.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const CLOWN = 'Creepy Clown in the Box';
const r = spawnSync(process.execPath, [path.join(__dirname, 'creepy-clown.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const namen = (liste) => liste.map(k => k.name);

test('Kartendaten: Surprise-Spell Lv0, Summoning Magic, Text (same level as it, kein „and when you do"), Deutsch', () => {
  const c = require('../data/cards.json').find(x => x.name === CLOWN);
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Surprise'); assert.equal(c.level, 0); assert.equal(c.spellSchool1, 'Summoning Magic');
  assert.match(c.effect, /Negate that Attack, Spell or effect and place a Creature with the same level as it from your hand into the Support Zone of any Hero your opponent controls/);
  assert.doesNotMatch(c.effect, /when you do/);
  assert.match(require('../data/i18n/de-cards.json')[CLOWN].effect, /Negiere diesen Angriff, Zauber oder Effekt und platziere eine Kreatur mit demselben Level wie dieser/);
  assert.equal(require('../data/card-art/index.json')[CLOWN].id, 'Creepy_Clown_in_the_Box');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Creepy_Clown_in_the_Box.png')), 'Kartenbild (76×51, natives Raster)');
  const sk = require('../cards/effects/creepy-clown-in-the-box.js');
  assert.equal(sk.isSurprise, true); assert.equal(sk.negatesWholeCard, true); assert.equal(sk.canTelekinesisActivate, false);
});

test('Spell Lv1: nur die Kreatur der Stufe 1 passt (Bird Lv0 nicht), sie landet beim Gegner; der Spell ist negiert, der Clown in der Ablage', () => {
  const x = E.spellStufe1;
  assert.deepEqual(x.hpB, [400, 400, 400], 'Burning Finger negiert');
  assert.deepEqual(x.handB, ['Bird']); assert.deepEqual(x.ablageB, [CLOWN]); assert.deepEqual(x.surpriseB, []);
  assert.deepEqual(x.brettA.map(k => k.name), ['Burning Skeleton'], 'die Kreatur steht in der Zone des Gegners (Spieler 0)');
  assert.deepEqual(x.ablageA, ['Burning Finger']);
  assert.ok(x.fragen.includes(CLOWN + '/zonePick'), 'freie Zone wählen (mehrere Helden)');
  assert.equal(x.clown.length, 1); assert.deepEqual(x.clown[0].to, { owner: 0, heroIdx: 0, zoneSlot: -1 }, 'Animation: Clown aus der Zone von B in den Angreifer-Helden');
  assert.equal(x.clown[0].owner, 1); assert.equal(x.clown[0].heroIdx, 0);
});

test('Kontrolle und Eigentum: der Gegner führt die Kreatur in seiner Zone (kein seitenfremd), sie gehört dem Platzierer und geht bei dessen Ablage', () => {
  const x = E.spellStufe1;
  assert.equal(x.owner, 0); assert.equal(x.controller, 0); assert.equal(x.fremd, null); assert.equal(x.ownerOrig, 1);
  assert.deepEqual(E.eigentum.ablageB, [CLOWN, 'Burning Skeleton'], 'besiegt: in die Ablage des Platzierers (Spieler 1)');
  assert.deepEqual(E.eigentum.ablageA, ['Burning Finger']); assert.deepEqual(E.eigentum.brettA, []);
});

test('Ohne passende Kreatur nicht aktivierbar: der Spell trifft, die Surprise bleibt verdeckt liegen', () => {
  const x = E.keinTreffer;
  assert.deepEqual(x.hpB, [200, 400, 400]); assert.deepEqual(x.surpriseB, [CLOWN]); assert.deepEqual(x.fragen, []); assert.equal(x.clown.length, 0);
  assert.deepEqual(x.brettA, []); assert.deepEqual(x.handB, ['Bird']);
});

test('Stufe der Quelle ist die AKTUELLE zum Zeitpunkt der Aktivierung: Ethan −1 → Lv0 (Bird), Mana Absorbing Crystal +1 → Lv2 (Haressassin)', () => {
  assert.deepEqual(namen(E.mitEthan.brettA).filter(n => n !== 'Ethan, the Prodigy'), ['Bird'], 'Ethan: Burning Finger Lv1 → 0');
  assert.deepEqual(E.mitEthan.handB, ['Burning Skeleton']); assert.deepEqual(E.mitEthan.hpB, [400, 400, 400]);
  assert.deepEqual(namen(E.mitKristall.brettA), ['Haressassin'], 'Kristall: Lv1 → 2');
  assert.deepEqual(E.mitKristall.handB, ['Bird', 'Burning Skeleton']); assert.deepEqual(E.mitKristall.hpB, [400, 400, 400]);
  // Kristall ohne Lv2-Kreatur: Lv1-Kreatur (Burning Skeleton) passt NICHT mehr, also nicht aktivierbar
  assert.deepEqual(E.mitKristallOhneLv2.surpriseB, [CLOWN]); assert.deepEqual(E.mitKristallOhneLv2.hpB, [200, 400, 400]); assert.equal(E.mitKristallOhneLv2.clown.length, 0);
});

test('Zwei passende Kreaturen: Wahl auf der Hand (handPick), die gewählte wird platziert', () => {
  const x = E.zweiKandidaten;
  assert.ok(x.fragen.includes(CLOWN + '/handPick'));
  assert.deepEqual(namen(x.brettA), ['Elven Forager']); assert.deepEqual(x.handB, ['Burning Skeleton']);
});

test('Fizzle: ist zwischen Aktivierung und Auflösung keine legale Kreatur mehr in der Hand, fizzelt die Surprise (Ablage), der Spell läuft normal durch, keine Animation', () => {
  const x = E.fizzle;
  assert.deepEqual(x.hpB, [200, 400, 400], 'Burning Finger trifft'); assert.deepEqual(x.ablageB, [CLOWN]); assert.deepEqual(x.surpriseB, []);
  assert.deepEqual(x.brettA, []); assert.equal(x.clown.length, 0);
});

test('Creature-Effekt: die Stufe der KREATUR zählt (Cavalry Lv1), der Effekt ist negiert, der Clown crasht in die Kreatur (zoneSlot ≥ 0)', () => {
  const x = E.kreaturEffekt;
  assert.equal(x.aktiviert, true);
  assert.deepEqual(x.hpB, [400, 400, 400], 'Cavalrys 50 Schaden negiert'); assert.deepEqual(x.handB, ['Bird']); assert.deepEqual(x.ablageB, [CLOWN]);
  assert.deepEqual(namen(x.brettA), ['Cavalry', 'Burning Skeleton']);
  assert.equal(x.clown.length, 1); assert.deepEqual(x.clown[0].to, { owner: 0, heroIdx: 0, zoneSlot: 0 });
});

test('Attack-Karte (Quick Attack Lv1) löst ebenfalls aus und wird negiert', () => {
  const x = E.attackKarte;
  assert.equal(x.gespielt, true); assert.deepEqual(x.hpB, [400, 400, 400]); assert.deepEqual(x.ablageB, [CLOWN]); assert.deepEqual(namen(x.brettA), ['Burning Skeleton']);
  assert.deepEqual(x.clown[0].to, { owner: 0, heroIdx: 0, zoneSlot: -1 });
});

test('Bedingungen der Kreatur: „You can only control 1" (Platzierer UND Zonenbesitzer), Pflichtbedingung, Opfer — nur legale Kreaturen zählen', () => {
  assert.deepEqual(namen(E.nurEinsFrei.brettA), ['Censpartan War Counselor'], 'ohne Kopie legal');
  for (const k of ['nurEinsPlatzierer', 'nurEinsGastgeber']) {
    const x = E[k];
    assert.deepEqual(x.surpriseB, [CLOWN], k + ': nicht aktivierbar'); assert.deepEqual(x.handB, ['Censpartan War Counselor']); assert.equal(x.clown.length, 0); assert.deepEqual(x.hpB, [280, 400, 400]);
  }
  assert.deepEqual(E.bedingungNichtErfuellt.surpriseB, [CLOWN], 'Disgruntled Forest Warden: nur mit Ascended Hero beschwörbar → nicht legal');
  assert.equal(E.bedingungNichtErfuellt.clown.length, 0);
  assert.deepEqual(E.opferNichtZahlbar.surpriseB, [CLOWN], 'Blue-Ice Dragon: ein Opfer reicht nicht → nicht legal'); assert.deepEqual(E.opferNichtZahlbar.hpB, [100, 400, 400]);
  const z = E.opferZahlbar;
  assert.deepEqual(namen(z.brettA), ['Blue-Ice Dragon'], 'Opfer zahlbar → legal, Kosten bezahlt'); assert.deepEqual(z.brettB, [], 'beide Opfer sind weg'); assert.deepEqual(z.ablageB.sort(), ['Bird', CLOWN, 'Royal Corgi']);
  assert.deepEqual(z.drache, { owner: 0, ktrl: 0 }); assert.deepEqual(z.hpB, [400, 400, 400]);
});

test('place: auch gefallene und eingefrorene Helden des Gegners sind Gastgeber (Spielgestalter 16.12.2026)', () => {
  assert.deepEqual(E.gefallenerGastgeber.hpA, [400, 0, 400]);
  assert.deepEqual(E.gefallenerGastgeber.brettA.filter(k => k.name === 'Burning Skeleton'), [{ name: 'Burning Skeleton', hi: 1, si: 0 }], 'Held 1 ist gefallen');
  assert.deepEqual(E.eingefrorenerGastgeber.brettA.filter(k => k.name === 'Burning Skeleton'), [{ name: 'Burning Skeleton', hi: 2, si: 0 }], 'Held 2 ist eingefroren');
  for (const k of ['gefallenerGastgeber', 'eingefrorenerGastgeber']) { assert.deepEqual(E[k].hpB, [400, 400, 400]); assert.deepEqual(E[k].ablageB, [CLOWN]); }
});

test('Die Bilder des negierten Zaubers werden unterdrückt (der Angreifer ist zu erschrocken zum Agieren), bei Glass Wall laufen sie', () => {
  assert.equal(E.bilderKontrolleGlassWall.hpB[0], 400, 'Kontrolle: Glass Wall negiert ebenfalls');
  assert.ok(E.bilderKontrolleGlassWall.geschosse > 0, 'Kontrolle: das Geschoss des abgewehrten Zaubers wird gezeigt');
  for (const k of ['spellStufe1', 'mitEthan', 'mitKristall', 'zweiKandidaten', 'attackKarte', 'kreaturEffekt']) assert.equal(E[k].geschosse, 0, k + ': kein Geschoss des negierten Zaubers');
  assert.match(lies('cards/effects/creepy-clown-in-the-box.js'), /effectNegated: true, ohneZauberBilder: true/);
});

test('Place = Beschwörung: die Platzierung geht über actionPlaceCreature mit `wirtFuehrt` (Engine-Option), kein Held-Level/Abilities nötig', () => {
  const sk = lies('cards/effects/creepy-clown-in-the-box.js');
  assert.match(sk, /actionPlaceCreature\(wahl\.name, pi,[^)]*wirtFuehrt: true/s);
  assert.match(sk, /engine\.platzierbar\(name, pi, \{ seite: physOwner, heroIdx \}\)/);   // Platzier-Regel 22.12.2026: eigene Bedingungen samt Helden-Ausrüstung der Spirits gelten
  assert.match(lies('cards/effects/_engine.js'), /if \(opts\.wirtFuehrt\) inst\.originalOwner = playerIdx;/);
});

test('Client: Handler, Build, Skript und Animation (app-fx-117) sind verdrahtet; Aufprallzeit des Skripts = der der Animation; Pixelart-Regeln', () => {
  assert.match(lies('public/app-board.jsx'), /socket\.on\('play_creepy_clown', onCreepyClown\)/);
  assert.match(lies('public/app-board.jsx'), /socket\.off\('play_creepy_clown', onCreepyClown\)/);
  assert.match(lies('scripts/build.js'), /'app-fx-117'/);
  assert.match(lies('public/index.html'), /app-fx-117\.js/);
  const fx = lies('public/app-fx-117.jsx');
  assert.match(fx, /ppFx117Start/);
  const ms = (src, re) => Number(src.match(re)[1]);
  assert.equal(ms(fx, /T_AUFPRALL = (\d+)/), ms(lies('cards/effects/creepy-clown-in-the-box.js'), /AUFPRALL_MS = (\d+)/));
  assert.match(fx, /The Creepy Clown of Heaven/);
  assert.doesNotMatch(fx, /box-shadow|drop-shadow|blur\(|rotate\(|globalAlpha|createLinearGradient|createRadialGradient/, 'Pixelart: keine weichen Schatten, Drehungen, Alpha, Verläufe');
  assert.match(fx, /playSFX/, 'jede Animation hat Klang');
  for (const s of ['heavy_impact', 'attack_ram', 'critical_strike']) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'sounds', s + '.ogg')), s);
});

test('CPU: Antworten auf die eigenen Auswahlfenster (billigste Kreatur, erste Zone); fremde Prompts bleiben unberührt', () => {
  const sk = require('../cards/effects/creepy-clown-in-the-box.js');
  const eng = { _cpuPlayerIdx: 1, gs: { players: [{}, { hand: ['Royal Corgi', 'Bird', 'Haressassin'] }] }, _getCardDB: () => ({ 'Royal Corgi': { hp: 30 }, Bird: { hp: 10 }, Haressassin: { hp: 80 } }) };
  assert.deepEqual(sk.cpuResponse(eng, 'generic', { type: 'handPick', title: CLOWN, eligibleIndices: [0, 1, 2] }), { selectedCards: [{ handIndex: 1, cardName: 'Bird' }] });
  assert.deepEqual(sk.cpuResponse(eng, 'generic', { type: 'zonePick', title: CLOWN, zones: [{ heroIdx: 2, slotIdx: 1, owner: 0 }] }), { heroIdx: 2, slotIdx: 1, owner: 0 });
  assert.equal(sk.cpuResponse(eng, 'generic', { type: 'confirm', title: CLOWN }), undefined);
  assert.equal(sk.cpuResponse(eng, 'generic', { type: 'handPick', title: 'Other' }), undefined);
});
