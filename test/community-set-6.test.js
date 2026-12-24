'use strict';
// Behobene mittlere Fehler des Community-Sets (Playtest 22.12.2026), gespielt als kleine Partien (`community-set-6.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-6.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Elven Druid und Elven Rider: Zusatzaktion eines handlungsfähigen Helden (frei, Mission leer, Berserk)', 'elven', { druid: ['Elven Archer', '', ''], rider: ['Elven Rider', '', ''] });
gleich('Hatusbal: Sperre und Bonus gelten für jedes Zurückmischen', 'hatusbal', {
  massRouting: { eigen: [true, 0, 1], gegner: [false, 2, 0] }, expedition: { eigen: [true, 0, 1], gegner: [false, 2, 0] }, brainstorming: { eigen: [true, 1], gegner: [false, 0] },
  ghazma: { eigen: [0, 1], gegner: [3, 0] }, escape: { eigen: [400, 0, 1], gegner: [400, 2, 0] }, forgetting: { eigen: [false, 0], gegner: [true, 1] }, marketeer: { eigen: 1, gegner: 2 }, apfel: [false, true],
});
gleich('Loyals: Erstattung, Zusatzaktion, Negation vor dem On-Summon-Effekt, Beschwörungssperre', 'loyals', { nein: false, mission: 2, shepherd: ['Loyal Pinpom', '', true], rottweiler: ['Loyal Beagle', 'Loyal Rottweiler'] });
gleich('Greatmaw Shark und Pyre Grill Master opfern auch sich selbst; Remora sperrt nur aus der Hand', 'greatmaw', { shark: ['', 140], grill: '', zweiter: false, remora: ['Greatmaw Remora', 0, false] });
gleich('Skeleton Demon zählt jede Karte einmal', 'demon', { birthday: 100, entrance: 100, charme: 50, wheels: 150, glove: 50 });
gleich('Doctor Fester, Vacarn und Kitsune Transformation unter dem Skeleton Wizard', 'skelette', { fester: true, vacarn: [['Burning Skeleton'], []], selbst: false, abgelegt: 1 });
