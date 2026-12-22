'use strict';
// Behobene Fehler des Community-Sets (Playtest 22.12.2026), gespielt als kleine Partien (`community-set-3.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-3.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Asriel: gewonnener Effekt wirkt, negierter ruht', 'asriel', { asriel: true, negiert: false, fremd: false, gewonnen: true });
gleich('Brackle: Opfer vor dem Schuss, Chosen Sacrifice als Ersatz', 'brackle', { normal: { hp: 280, bird: '', hand: [] }, ersatz: { hp: 380, bird: 'Bird', hand: [] } });
gleich('Hel zahlt den gesenkten Preis', 'hel', { lebt: true, gold: 0, zone: 'Shield of Life' });
gleich('Thalia: jede wirkende Thalia senkt', 'thalia', { grund: 3, eine: 1, tot: 1, beide: 0 });
gleich('Fern steigt mit Divine Awakening ohne Ausrüstungen auf', 'awakening', 'Fern, the Liberated Fairy');
gleich('ein als Artifact angelegter Hero ist Ziel von Overheat und Disarm', 'angelegt', { liegt: ['Fern, the Liberated Fairy', '', ''], gesperrt: [false, false] });
gleich('Book of Doom und Staff of Illusions: Rabatte, Aufschläge und Kents Kredit', 'preis', { stufe: 3, bodPM: [0, 350], bodRost: [12, 350], soiPM: [0, true], soiKent: [-11, true], soiArm: [19, false] });
gleich('Key zahlt für ein gestohlenes Artifact den ganzen Preis', 'key', { arm: [false, 11], reich: [true, 0] });
gleich('Barker später gewonnen: keine Platzierung mehr', 'barker', 0);
gleich('Crusader-Ausrüstung an einem übernommenen Hero: Tausch beim Kontrolleur', 'crusader', { zone: "Crusader's Cutlass", inv: [] });
