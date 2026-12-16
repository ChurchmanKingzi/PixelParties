'use strict';
// Experimentation (Spell, Normal, Magic Arts Lv0) — „Reveal the top card of your deck. If it is an Artifact, play it immediately without paying its Cost, if possible. Otherwise put it on
// top or bottom of your deck (your choice). If the user has at least Magic Arts 1, this counts as an additional Action. You can only play 1 "Experimentation" per turn."
// Die Szenen laufen im ECHTEN Spielweg (`experimentation.spielweg.js`: `doPlaySpell` aus server.js, echtes Zielfenster, echte Gratis-Spielwege der Artifacts; nur die Antworten auf
// Auswahlfenster sind Stubs).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'experimentation.spielweg.js')], { encoding: 'utf8', timeout: 120000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));

test('Kartendaten: Spell Normal Lv0, Magic Arts, Text, Kartenbild, Skript', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Experimentation');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Normal'); assert.equal(c.level, 0); assert.equal(c.spellSchool1, 'Magic Arts');
  assert.match(c.effect, /Reveal the top card of your deck\. If it is an Artifact, play it immediately without paying its Cost, if possible\./);
  assert.equal(require('../data/card-art/index.json').Experimentation.id, 'Experimentation');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Experimentation.png')));
  const sk = require('../cards/effects/experimentation.js');
  assert.equal(typeof sk.inherentAction, 'function'); assert.equal(typeof sk.spellPlayCondition, 'function'); assert.equal(typeof sk.onFizzledPlay, 'function');
});

test('Normal-Artifact (Treasure Chest) wird SOFORT gratis gespielt — ohne Rückfrage, nicht auf die Hand, danach Ablage; die Karte war in der Bildmitte', () => {
  const x = E.artefaktNormal;
  assert.equal(x.gespielt, true); assert.equal(x.goldA, 20, '+10 Gold'); assert.deepEqual(x.fragen, [], 'kein „may": keine Rückfrage');
  assert.deepEqual(x.deckA, ['Quick Attack']); assert.deepEqual(x.handA, []); assert.deepEqual(x.ablageA, ['Treasure Chest', 'Experimentation']);
  // Bildfolge: verdeckt in die Mitte → Werkzeuge → Umdrehen → weißes Aufleuchten (Artifact) → weiter zum Ziel
  assert.deepEqual(x.mitte, ['mill_center_reveal:Treasure Chest:center:verdeckt', 'play_experimentation:werk:', 'mill_center_flip:Treasure Chest:', 'play_experimentation:glow:', 'mill_center_release:Treasure Chest:discard']);
});

test('Animation: Nicht-Artifact leuchtet nicht (kein „glow") und fliegt sichtbar zum Deck zurück; unspielbares Artifact leuchtet trotzdem', () => {
  for (const k of ['keinArtefaktOben', 'keinArtefaktUnten']) {
    assert.deepEqual(E[k].mitte, ['mill_center_reveal:Quick Attack:center:verdeckt', 'play_experimentation:werk:', 'mill_center_flip:Quick Attack:', 'mill_center_release:Quick Attack:deck'], k);
  }
  assert.deepEqual(E.unspielbaresArtefakt.mitte, ['mill_center_reveal:Boots of Hermes:center:verdeckt', 'play_experimentation:werk:', 'mill_center_flip:Boots of Hermes:', 'play_experimentation:glow:', 'mill_center_release:Boots of Hermes:deck']);
  assert.deepEqual(E.artefaktEquip.mitte.slice(-2), ['play_experimentation:glow:', 'mill_center_release:Diver Helmet:support']);
});

test('Befunde 16.12.2026: Hämmer schlagen mit dem KOPF (Stiel oben); Rückflug ins Deck im Stapelmaß (nicht zu klein)', () => {
  const fx = lies('public/app-fx-118.jsx');
  const hammer = fx.match(/const HAMMER = \[([^\]]+)\]/)[1].match(/'([^']+)'/g).map(x => x.slice(1, -1));
  assert.match(hammer[0], /b/); assert.doesNotMatch(hammer[0], /[GgdD]/, 'oberste Zeile = Stiel');
  assert.match(hammer[hammer.length - 1], /d/); assert.doesNotMatch(hammer[hammer.length - 1], /b/, 'unterste Zeile = Kopf, kein Stiel');
  const board = lies('public/app-board.jsx');
  assert.match(board, /const stapelPunkt = \(el\) =>/); assert.match(board, /const pp = stapelPunkt\(pileEl\);\s*ex = pp\.x; ey = pp\.y; es = pp\.s;/);
  assert.match(board, /startScale: dp0\.s/); assert.match(lies('public/style.css'), /transform: scale\(var\(--ss, 1\)\)/);
});

test('Client: Handler (verdeckter Halt, Umdrehen, Werkzeuge/Glow), CSS, Build und Animation (app-fx-118) verdrahtet; Zeiten gespiegelt; Pixelart-Regeln', () => {
  const board = lies('public/app-board.jsx'), css = lies('public/style.css'), fx = lies('public/app-fx-118.jsx'), sk = lies('cards/effects/experimentation.js');
  assert.match(board, /socket\.on\('mill_center_flip', onMillCenterFlip\)/); assert.match(board, /socket\.off\('mill_center_flip', onMillCenterFlip\)/);
  assert.match(board, /socket\.on\('play_experimentation', onExperimentation\)/); assert.match(board, /socket\.off\('play_experimentation', onExperimentation\)/);
  assert.match(board, /verdeckt: !!faceDown/); assert.match(board, /kf-halt/);
  assert.match(css, /\.kassaran-flip-card\.kf-in\.kf-verdeckt/); assert.match(css, /\.kassaran-flip-card\.kf-halt/); assert.match(css, /@keyframes kassaran-flip-halt/);
  assert.match(lies('scripts/build.js'), /'app-fx-118'/); assert.match(lies('public/index.html'), /app-fx-118\.js/);
  const ms = (src, re) => Number(src.match(re)[1]);
  assert.equal(ms(fx, /WERK_MS = (\d+)/), ms(sk, /WERK_MS = (\d+)/)); assert.equal(ms(fx, /GLOW_MS = (\d+)/), ms(sk, /GLOW_MS = (\d+)/));
  assert.doesNotMatch(fx, /box-shadow|drop-shadow|blur\(|rotate\(|globalAlpha|createLinearGradient|createRadialGradient/, 'Pixelart: keine weichen Schatten, Drehungen, Alpha, Verläufe');
  assert.match(fx, /playSFX/, 'jede Animation hat Klang');
  for (const s of ['heavy_impact', 'pull_crack', 'pull_note', 'ui_click', 'elem_wind', 'reveal', 'pull_sparkle']) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'sounds', s + '.ogg')), s);
});

test('Equipment (Diver Helmet) wird sofort an den gewählten Helden gelegt (Platzwahl), kein Gold gezahlt', () => {
  const x = E.artefaktEquip;
  assert.deepEqual(x.ausruestung, [{ zone: 'support', owner: 0, hi: 1, slot: 0 }]); assert.deepEqual(x.fragen, ['Experimentation/zonePick']);
  assert.equal(x.goldA, 10); assert.deepEqual(x.deckA, ['Quick Attack']); assert.deepEqual(x.ablageA, ['Experimentation']);
});

test('Kein Artifact: oben oder unten (Wahl) — oben bleibt oben, unten geht ans Deckende', () => {
  assert.deepEqual(E.keinArtefaktOben.deckA, ['Quick Attack', 'Treasure Chest']);
  assert.deepEqual(E.keinArtefaktUnten.deckA, ['Treasure Chest', 'Quick Attack']);
  for (const k of ['keinArtefaktOben', 'keinArtefaktUnten']) { assert.deepEqual(E[k].fragen, ['Experimentation/confirm']); assert.deepEqual(E[k].ablageA, ['Experimentation']); assert.equal(E[k].goldA, 10); }
});

test('Nicht spielbares Artifact (Reaction) und abgebrochene Platzwahl: wie „otherwise" — oben/unten, nichts gespielt', () => {
  assert.deepEqual(E.unspielbaresArtefakt.deckA, ['Treasure Chest', 'Boots of Hermes']); assert.deepEqual(E.unspielbaresArtefakt.fragen, ['Experimentation/confirm']);
  const x = E.equipAbgebrochen;
  assert.deepEqual(x.ausruestung, []); assert.deepEqual(x.deckA, ['Quick Attack', 'Diver Helmet']); assert.deepEqual(x.fragen, ['Experimentation/zonePick', 'Experimentation/confirm']);
});

test('Nur 1 pro Zug: nach dem Spielen gesperrt (HOPT, auch bei Fizzle über `onFizzledPlay`); leeres Deck: nicht spielbar', () => {
  for (const k of ['artefaktNormal', 'artefaktEquip', 'keinArtefaktOben']) { assert.equal(E[k].hopt, E[k].zug, k); assert.equal(E[k].spielbar, false, k); }
  assert.equal(E.leeresDeck.spielbar, false);
  assert.match(lies('cards/effects/experimentation.js'), /onFizzledPlay: \(\{ engine, pi \}\) => \{ engine\.claimHOPT\(HOPT_KEY, pi\); \}/);
});

test('Zusatzaktion nur für Helden mit Magic Arts ≥ 1', () => {
  assert.deepEqual(E.zusatzaktion, { mitMA: true, anderer: false, ohneMA: false, ohneHeld: false });
});

test('CPU: Platzwahl = erste Zone, oben/unten über den Handwert; fremde Prompts bleiben unberührt', () => {
  const sk = require('../cards/effects/experimentation.js');
  const eng = { _cpuPlayerIdx: 0 };
  assert.deepEqual(sk.cpuResponse(eng, 'generic', { type: 'zonePick', title: 'Experimentation', zones: [{ owner: 0, heroIdx: 2, slotIdx: 1 }] }), { owner: 0, heroIdx: 2, slotIdx: 1 });
  assert.equal(sk.cpuResponse(eng, 'generic', { type: 'zonePick', title: 'Other', zones: [] }), undefined);
  assert.equal(sk.cpuResponse(eng, 'generic', { type: 'confirm', title: 'Experimentation' }), undefined);
});
