'use strict';
// Behobene mittlere Fehler des Community-Sets (Playtest 22.12.2026), gespielt als kleine Partien (`community-set-7.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-7.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Slippery: eine Handinstanz mit richtiger Herkunft, Skates bewegen fremd beschworene Creatures, Umsetzen ist keine Beschwörung', 'slippery', { narw: [1, 1, ['Bird']], skates: true, circle: [1, 120] });
gleich('Echos negierte Kopie wählt nichts; Salt Ray negiert auch Paraseeds Rückkehr', 'echoRay', { kopie: true, fragen: 0, paraseed: ['Paraseed'] });
gleich('Crimson Web ohne freien Platz und am übernommenen Hero; Crimson Skull Spider; Baby Spider nach der Hauptaktion', 'spinnen', { voll: [400, ['Crimson Web']], zahlt: [-1, 0], skull: 300, baby: true });
gleich('Brain Spider gilt am Zugende und beim Defending the Gate, mit Wahl des Heroes', 'brain', { mit: [300, ['confirm']], ohne: [400, []], wahl: [300, ['confirm', 'target']], tor: ['Bird', ''] });
gleich('Performance zählt bei Cannibalism und Terror; Terror zählt Area-Effekte', 'stufen', { heil: [40, 80, 150], terror: [[7, 7], [6, 6], [5, 5], [6, 6]], area: ['Slippery Ice'] });
gleich('Diplomacy: only control 1, bezahlt ist benutzt; Trapping in der Zusatzzone', 'abilities', { counselor: [false, 64], gold: 54, zweimal: false, trapping: true });
gleich('Luck: Ende der Ansage in jedem Zustand, Übernehmen ist kein Spielen, Artifact-Area zählt einmal', 'luck', { offen: [null, null, null, null], uebernommen: 0, pier: 2 });
gleich('Skulltop Castle: die Marke wandert mit aufs Brett', 'skulltop', { area: ['Graveyard of Limited Power'], pier: ["Smuggler's Pier"], ability: ['Luck'] });
gleich('Gesperrte Namen gelten für Reaktionen und Aufstiege und enden mit dem Zug', 'sperre', { reaktion: 350, gegnerzug: 400, aufstieg: true });
gleich('Waflav zählt auch ohne Schaden besiegte Heroes, jeden einmal', 'waflav', { ohneSchaden: [0, 1], mitSchaden: [false, 1] });
gleich('Heirloom Flowers: Rose bei Treffern ohne Schaden, Peony ohne die auflösende Karte', 'blumen', { rose: 320, peony: 4 });
gleich('Rückstoß trifft den übernommenen Angreifer', 'rueckstoss', { Fireshield: [true, 400, true], 'Spiky Armor': [true, 400, true] });
