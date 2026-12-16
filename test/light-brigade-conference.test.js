'use strict';
// Light Brigade Conference (Spell, Area, Support Magic Lv1) — „Both players may once per turn redistribute the HP of all targets they control however they want. A target cannot have less than 1 or more
// than their max HP afterwards." Aktivierung über den echten Area-Weg (`activateAreaEffect`, Einmal-pro-Zug-Sperre); Zielwahlen und Regler sind Stubs (Hilfsprozess `light-brigade-conference.spielweg.js`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const r = spawnSync(process.execPath, [path.join(__dirname, 'light-brigade-conference.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
if (!zeile) throw new Error('Kein ERGEBNIS vom Spielweg-Helfer.\n' + r.stdout + '\n' + r.stderr);
const E = JSON.parse(zeile.slice('ERGEBNIS '.length));
const ziele = (p) => (p.ids || []);

test('Kartendaten: Area Lv1 Support Magic, Text (en/de/Academy), Kartenbild, Skript-Vertrag', () => {
  const c = require('../data/cards.json').find(x => x.name === 'Light Brigade Conference');
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Area'); assert.equal(c.level, 1); assert.equal(c.spellSchool1, 'Support Magic');
  assert.match(c.effect, /redistribute the HP of all targets they control however they want/);
  assert.ok(require('../data/i18n/de-cards.json')['Light Brigade Conference'].effect);
  assert.equal(require('../data/card-art/index.json')['Light Brigade Conference'].id, 'Light_Brigade_Conference');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Light_Brigade_Conference.png')));
  const sk = require('../cards/effects/light-brigade-conference.js');
  assert.equal(sk.areaEffect, true); assert.deepEqual(sk.activeIn, ['hand', 'area']); assert.equal(typeof sk.onAreaEffect, 'function'); assert.equal(typeof sk.canActivateAreaEffect, 'function');
});

test('HP werden umverteilt: A (mit Schaden) bekommt x HP, B verliert x HP — die Summe bleibt, Bild und Sperre', () => {
  const x = E.basis;
  assert.ok(!x.fehler, x.fehler);
  assert.deepEqual(x.hp, [360, 340, 200], 'Held 0 +60, Held 1 −60'); assert.equal(x.r, true); assert.equal(x.rest, 0, 'alle Antworten verbraucht');
  assert.deepEqual(x.transfers, [{ von: { owner: 0, heroIdx: 1, zoneSlot: -1 }, nach: { owner: 0, heroIdx: 0, zoneSlot: -1 }, x: 60 }], 'Kugeln fliegen vom Verlierer zum Empfänger');
  assert.ok(x.hopt != null, 'Einmal-pro-Zug-Sperre belegt'); assert.deepEqual(x.aktivierbar, [{ n: 'Light Brigade Conference', c: true }]);
});

test('Zielwahlen: Absender nur mit fehlenden HP; Empfänger nur andere eigene Ziele mit mehr als 1 HP; Regler 1 … min(fehlende HP, Empfänger-HP − 1)', () => {
  const p = E.basis.prompts;
  assert.deepEqual(ziele(p[0]), ['hero-0-0', 'hero-0-2'], 'Held 1 ist voll: kein Absender'); assert.equal(p[0].cancellable, true, 'vor der ersten Verschiebung abbrechbar');
  assert.deepEqual(ziele(p[1]), ['hero-0-1', 'hero-0-2'], 'nicht der Absender selbst');
  assert.equal(p[2].sliderMin, 1); assert.equal(p[2].sliderMax, 100, 'Held 0 fehlen 100 HP');
  assert.equal(p[3].alwaysConfirmable, true, 'danach „Done"'); assert.equal(p[3].cancellable, false);
  const k = E.kandidaten.prompts;
  assert.deepEqual(ziele(k[0]), ['hero-0-0', 'hero-0-1', 'equip-0-0-0'], 'Ziele mit Schaden (auch 1 HP, auch Creature); keine Gegner-Creature');
  assert.deepEqual(ziele(k[1]), ['hero-0-2', 'equip-0-0-0'], 'Ziel mit 1 HP kann keinen Schaden aufnehmen'); assert.deepEqual(E.kandidaten.transfers, []);
});

test('Creatures machen mit: sie tragen Schaden (mindestens 1 HP bleibt) und geben ihn ab', () => {
  assert.deepEqual(E.creatureTraegt.hp, [400, 400, 200]); assert.equal(E.creatureTraegt.kreaturHp['0Bird00'], 20, '120 − 100');
  assert.equal(E.creatureTraegt.prompts[2].sliderMax, 100, 'Held 0 fehlen 100 (Bird hätte 119 frei)');
  assert.deepEqual(E.creatureGibtAb.hp, [400, 340, 400]); assert.equal(E.creatureGibtAb.kreaturHp['0Bird00'], 80, '20 + 60');
  assert.equal(E.creatureGibtAb.transfers[0].nach.zoneSlot, 0, 'Bild: Ziel ist die Creature');
});

test('Alice-geteilte Zone: JEDE Instanz ist ein eigenes Ziel mit eigenen HP; die Instanzwahl fragt nur unter den zulässigen Kopien', () => {
  const a = E.aliceAbsender;
  assert.ok(!a.fehler, a.fehler);
  assert.equal(a.prompts.filter(p => p.art === 'kopie').length, 1, 'Absender: ein Platz mit zwei zulässigen Kopien → Instanzwahl'); assert.deepEqual(a.prompts.find(p => p.art === 'kopie').kopien, a.ids);
  assert.deepEqual(a.kreaturHp, { '0Bird00': 100, '0Bird00#1': 80 }, 'nur die gewählte Kopie (30/120) bekam +50, die andere blieb'); assert.deepEqual(a.hp, [350, 400, 400]);
  assert.deepEqual(a.prompts.find(p => p.art === 'ziel' && p.ids.length === 4).ids, ['hero-0-0', 'hero-0-1', 'hero-0-2', 'equip-0-0-0'], 'die zweite Kopie desselben Platzes ist als Empfänger wählbar (ein Platz-Eintrag)');
  const e = E.aliceEmpfaenger;
  assert.equal(e.prompts.filter(p => p.art === 'kopie').length, 1, 'Empfänger: zwei Kopien → Instanzwahl'); assert.deepEqual(e.kreaturHp, { '0Bird00': 60, '0Bird00#1': 50 }, 'nur die gewählte Kopie verlor 40, die andere nicht'); assert.deepEqual(e.hp, [340, 400, 400]);
  assert.equal(e.prompts.find(p => p.art === 'generic').sliderMax, 99, 'Held fehlen 100, die Kopie (100 HP) behält 1');
  assert.equal(E.aliceCpu.eindeutig, true, 'CPU: eindeutige Schlüssel je Instanz'); assert.equal(E.aliceCpu.keys.length, 5); assert.equal(E.aliceCpu.summe, 1140, 'Summe der HP bleibt'); assert.equal(E.aliceCpu.r, true);
});

test('Beliebig viele Verschiebungen, auch derselbe Absender mehrfach an verschiedene Ziele', () => {
  const x = E.mehrfach;
  assert.deepEqual(x.hp, [400, 360, 140]); assert.equal(x.transfers.length, 2); assert.equal(x.rest, 0);
  assert.deepEqual(x.transfers.map(t => t.von.heroIdx), [1, 2]); assert.deepEqual(x.transfers.map(t => t.nach.heroIdx), [0, 0]);
});

test('Abbrechen und Zurück kosten nichts: keine Änderung, die Sperre bleibt frei', () => {
  for (const k of ['abbrechen', 'zurueck']) { assert.deepEqual(E[k].hp, [300, 400, 200], k); assert.deepEqual(E[k].transfers, [], k); assert.equal(E[k].hopt, null, k + ': Sperre frei'); assert.deepEqual(E[k].danach, [true], k + ': weiter aktivierbar'); assert.equal(E[k].rest, 0, k); }
  assert.equal(E.zurueck.prompts.filter(p => p.art === 'generic').length, 1, 'der Regler wurde erreicht und mit „Back" verlassen');
});

test('Umverteilen ist KEIN Schaden und keine Heilung: Inverted Levitation wird nicht angeboten, keine Schadens-/Heil-Haken, HP exakt wie berechnet', () => {
  const x = E.keinSchaden2;
  assert.ok(!x.fehler, x.fehler);
  assert.deepEqual(x.hp, [380, 320, 400], 'Held 0 +80, Held 1 −80 — nicht als Heilung umgekehrt'); assert.deepEqual(x.handA, ['Inverted Levitation'], 'die Reaktion bleibt auf der Hand'); assert.deepEqual(x.ablageA, []);
  assert.deepEqual(x.haken, [], 'weder beforeDamage/afterDamage noch Heil-Haken'); assert.deepEqual(x.prompts.filter(p => p.art === 'generic' && p.typ === 'confirm'), [], 'kein Reaktionsfenster');
  const sk = lies('cards/effects/light-brigade-conference.js'); assert.doesNotMatch(sk, /actionDealDamage|actionHealHero|actionDealCreatureDamage|actionHealCreature/, 'das Skript ruft nie Schaden/Heilung auf');
});

test('Auch keine HEILUNG: Anti Grav Trap des Gegners wird nicht ausgelöst, keine Zugmarke, HP exakt wie berechnet', () => {
  const x = E.keineHeilung;
  assert.ok(!x.fehler, x.fehler);
  assert.deepEqual(x.heilFenster, [], 'das Heil-Fenster (`_checkSurpriseOnHeal`) öffnet nie'); assert.deepEqual(x.marken, [false, false, false, false], 'keine „Heilung wird zu Schaden"-Marke an Helden oder Creature');
  assert.deepEqual(x.surprise, ['Anti Grav Trap'], 'die Surprise bleibt liegen'); assert.deepEqual(x.hp, [370, 330, 380], 'Held 0 +70 von Held 1; die Creature +20 von Held 2');
  assert.equal(x.kreaturHp['0Bird00'], 80);
});

test('Regler zeigt beide Ziele mit HP vorher → nachher, live', () => {
  const sk = lies('cards/effects/light-brigade-conference.js'); assert.match(sk, /sliderVergleich: \{ links: \{ name: A\.name, hp: A\.hp, max: A\.max, richtung: 1 \}, rechts: \{ name: B\.name, hp: B\.hp, max: B\.max, richtung: -1 \} \}/);
  const ui = lies('public/app-board.jsx'); assert.match(ui, /function SliderVergleich\(/); assert.match(ui, /ep\.sliderVergleich && ep\.sliderVergleich\.links/); assert.match(ui, /<SliderVergleich v=\{ep\.sliderVergleich\} wert=\{wert\}/);
  assert.match(ui, /function ppSliderVergleichWerte\(/);
});

test('Ohne Schaden nicht aktivierbar; einmal pro Zug und Spieler; die Area des Gegners darf ebenfalls genutzt werden', () => {
  assert.deepEqual(E.keinSchaden.aktivierbar, [false]); assert.equal(E.keinSchaden.r, false); assert.deepEqual(E.keinSchaden.prompts, []);
  assert.deepEqual(E.einmalProZug.nach, [{ c: false, ex: true }]); assert.equal(E.einmalProZug.nochmal, false); assert.equal(E.einmalProZug.transfers.length, 1);
  assert.deepEqual(E.areaBeimGegner.hp, [325, 375, 200]); assert.equal(E.areaBeimGegner.r, true);
});

test('CPU: kein Prompt, endlicher Plan, HP-Summe bleibt, nach einem Versuch nie wieder im selben Zug (keine Endlosschleife)', () => {
  const x = E.cpu;
  assert.ok(!x.fehler, x.fehler); assert.deepEqual(x.prompts, []); assert.ok(x.planLaenge >= 1 && x.planLaenge <= 6, 'Plan endlich');
  assert.equal(x.hp.concat([x.kreaturHp['0Bird00']]).reduce((a, b) => a + b, 0), x.summeVorher, 'die Summe der HP bleibt'); assert.equal(x.r, true);
  assert.ok(x.hp[0] > 100, 'der gefährdete Held bekommt HP'); assert.ok(x.hp.every(h => h >= 1));
  assert.deepEqual(x.nach, [{ c: false, ex: true }]); assert.equal(x.wieder, false);
  assert.deepEqual(E.cpuNichts.aktivierbar, [false]); assert.deepEqual(E.cpuNichts.plan, []);
  assert.equal(E.cpuZufall.schlecht, 0, 'Plan verletzt nie 1 ≤ HP ≤ Max oder die Summe'); assert.ok(E.cpuZufall.maxSchritte <= 6, 'höchstens 6 Schritte in 150 Zufallslagen');
});

test('Client und Verdrahtung: Animation, Area-Hintergrund, Wartezeit', () => {
  const ui = lies('public/app-board.jsx'); assert.match(ui, /play_lbc_transfer/); assert.match(ui, /ppFx123Start/);
  const fx = lies('public/app-fx-123.jsx'); assert.match(fx, /root\.ppFx123Start/); assert.match(fx, /PP_FX123/);
  assert.ok(lies('scripts/build.js').includes("'app-fx-123'")); assert.ok(lies('public/index.html').includes('/dist/app-fx-123.js'));
  assert.equal(Number(/const FLUG_MS = (\d+)/.exec(lies('cards/effects/light-brigade-conference.js'))[1]), Number(/LAND_MS = (\d+)/.exec(fx)[1]), 'HP werden gebucht, wenn die Kugeln landen');
  assert.match(lies('public/app-areas.jsx'), /'Light Brigade Conference':\s*\{ tier: 'opaque'/); assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'areas', 'light-brigade-conference', 'saal.png')));
});
