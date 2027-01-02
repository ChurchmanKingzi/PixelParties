'use strict';
// Testrunde 5 (1.1.2027): Skill Test mit drei und vier Spielern — Rundentreiber, End Phase, Ausscheiden, und alles, was früher nur den „nächsten Sitz" kannte (`skilltest-sitze.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'skilltest-sitze.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Aufgeben oder Passen bei einer Frage am Rundenende lässt keine Runde ausfallen', 'treiber', { auf: [true, null, '0 1 2 R2 2 1 R3', 0], passen: [true, false, '0 1 2 R2 2 0 1 R3', 0] });
gleich('Blood Rock trifft am Zugende den Spieler am Zug, ohne zu fragen, auch nach dem Ausscheiden ihres Besitzers', 'bloodRock', [[800, 0, 800], []]);
gleich('Willy und Night wirken im ersten Zug jedes Sitzes, Frozen läuft an Karian ab', 'ersterZug', { Willy: [0, 1], Night: [2, 0], Karian: 0 });
gleich('Arcane Eyes, Tuscan Mystic, Gerrymander, Censpartan War Counselor und „cannot react" gelten gegen jeden Gegner', 'sperren', {
  eyes: [true, true, true], hand: [true, true, true], mystic: [true, true, true], gerry: [0, 0, 0], schirm: [false, true, true, true], reaktion: [false, true, true, true] });
gleich('Deepsea Horror Clown: auch der Gegner gegenüber muss ihn wählen', 'clown', ['equip-0-0-1']);
gleich('Das Antwortfenster für Beschwörungen durch Effekte geht auf, egal welcher Gegner die Antwort hält', 'platzierung', [true, true, false, true]);
gleich('Karten mit Ziel beim Gegner oder auf dem ganzen Brett erreichen jeden Spieler', 'ziele', Object.fromEntries(['Instant Cryo Stasis', 'Shattering Strike', 'Memory Wipe', 'Capture Net', 'Book of Doom', 'Sword in a Bottle', 'Berserk', 'Aligning Goals'].map(n => [n, true])));
gleich('Exploding Skull, Ghoul Guard, Salt Worm und Corpse Explosion (von einem Dritten) treffen den Verursacher', 'ausloeser', { 'Exploding Skull': [0, 80, 0], 'Ghoul Guard': [0, 3, 0], 'Salt Worm': [2, 1, 2, 1], 'Corpse Explosion': [50, 0, 0, 0] });
gleich('Mind Control über den Tisch: der übernommene Hero hat seine eigene Aktion; Aufgeben scheidet aus und gibt ihn zurück', 'uebernahme', [0, true, '0:0', true, [0], null]);
gleich('White Sacrificial Bull hält im Spiel; nach einem Sofortsieg stehen die Lebenden vor den Ausgeschiedenen; zwei Paare teilen sich nicht denselben Platz', 'ende', { bull: 0, sofort: { 0: 1, 1: 2, 2: 2, 3: 4 }, paare: { 0: 1, 1: 4, 2: 4, 3: 2, 4: 2 } });
gleich('Lizbeths Bonus gilt genau in ihrem Zug, Zugzahlen und „next turn" zählen Rounds', 'fristen', { lizbeth: [2], zuege: [1, 2, 3], naechster: [2, 0] });
gleich('Cybug ANTS, Reflection und Creepy Clown in the Box bieten nur Ziele des Angreifers an', 'angreifer', { 'Cybug ANTS': [2], Reflection: [2], 'Creepy Clown in the Box': [2] });
gleich('Fallen die Letzten gleichzeitig, gewinnt der Wirker der Karte', 'gleichstand', [2, 2, 2, 2, 2, 2]);
gleich('Saint Nicolas: die Potion geht an den getroffenen Gegner, sonst wählt der Benutzer', 'nicolas', { 'Acid Vial': [0, [0, 0, 1, 0]], 'Healing Potion': [1, [0, 0, 0, 1]] });
gleich('Mehrere Halter: der Betroffene wird zuerst gefragt, dann reihum', 'reihenfolge', { Looting: [2, 3, 1], 'Cool Rescuer Monia': [2, 3, 1] });
gleich('Looting nimmt aus jeder Ablage am Tisch', 'looting', [['Cloak of Edge/discard_opp_3', 'Cute Crown/discard'], false, true]);
gleich('Nach einem Verbindungsabbruch übernimmt die CPU erst nach der Frist, beim Verlassen sofort', 'wegFrist', [false, false, false, true, false, true]);
test('Oberfläche: freie Handkarten hängen im Skill Test nicht an der Main Phase (app-board.jsx, `hauptphase`)', () => {
  const quelle = require('node:fs').readFileSync(path.join(__dirname, '../public/app-board.jsx'), 'utf-8');
  assert.match(quelle, /const hauptphase = .*gameState\.skillTest && currentPhase === 3/);
  assert.ok(!/isMyTurn && \(currentPhase === 2 \|\| currentPhase === 4\) && card/.test(quelle), 'neue Handkarten-Prüfung mit `hauptphase` statt fester Phasen schreiben');
});
