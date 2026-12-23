'use strict';
// Mittelschwere Fehler aus dem Playtest des Sets „Dreadful Future" (22.12.2026), Paket 3, gespielt im echten Spielweg (`dreadful-future-8.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'dreadful-future-8.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
test('Puppets und Pollution Tokens zählen nicht als Creatures', () => assert.deepEqual(E.zaehlen, [true, false, false]));
test('Dark Deepsea God: negiert schlägt er nicht ein', () => assert.deepEqual(E.ddg, { negiert: false, sonst: true }));
test('kopierter Horror Clown: der Ziel-Zwang gilt nicht für Artifacts', () => assert.deepEqual(E.clown, { attack: ['equip-1-1-0'], artifact: ['hero-1-2', 'equip-1-1-0'] }));
test('Dive Down schützt auch vor Heat Wave, Iceage und Poisoned Well', () => { for (const k of ['burned', 'frozen', 'poisoned']) assert.deepEqual(E.diveDown[k], [false, true, true], k); });
test('Escape und Last Second Escape gelten für alle Treffer derselben Karte, für keine andere', () => { for (const k of ['lse', 'escape']) assert.deepEqual(E.escape[k], { negiert: true, nach2: 40, fremd: false, danach: false }, k); });
test('Vampire on Fire: die geholten Karten sind gelöscht, die Karte dahinter ist gespielt', () => assert.deepEqual(E.vampire, {
  boomerang: { hand: [], geloescht: ['The Sun Sword'], ablage: ['Boomerang'], gold: 17 },
  meditation: { hand: [], geloescht: ['Burning Finger', 'Meditation', 'Shooting Star'], ablage: [], gold: 20 },
  liberation: { hand: [], geloescht: ['Bird', 'Deepsea Witch', 'Liberation'], ablage: [], gold: 20 },
}));
test('Surprise Party legt in die Zonen des übernommenen Wirkers', () => assert.deepEqual(E.party, { eigene: ['Bird', 'Bird', 'Bird'], seine: ['Lunatic Hawk', '', ''] }));
test('Deepsea Encounter: der Spieler wählt, welche Creature zurückkehrt', () => assert.deepEqual(E.encounter, { angebot: [['equip-0-0-0', 'equip-0-0-1']], zonen: ['Bird', 'Deepsea Pirate'], hand: ['Deepsea Witch'] }));
test('Shooting Star: Deck-Suchsperre greift nicht; von Atta gewirkt wird die Karte gelöscht', () => assert.deepEqual(E.shootingStar, {
  sperre: { hand: ['Bird'], ablage: ['Shooting Star', 'Wheels'], geloescht: [] }, atta: { hand: ['Bird'], ablage: ['Wheels'], geloescht: ['Shooting Star'] } }));
test('Blind Destruction: von Ida ein gewählter Held, von Friedhelm alle', () => assert.deepEqual(E.blindIda, { ida: ['The Sun Sword', ''], sonst: ['', ''], friedhelm: ['', '', false] }));
test('Cataclysm hat mit Area überall Stufe 0', () => assert.deepEqual(E.cataclysm, { ohne: 3, ablage: 0, deck: 0, hand: 0 }));
test('Armageddon trifft Creatures, keine Pollution Tokens', () => assert.deepEqual(E.armageddon, { bird: 70, zonen: ['Bird', 'Pollution Token'] }));
test('Meditation liest die Support Magic des Wirkers', () => assert.deepEqual(E.meditationWirker, { uebernommen: true, eigener: false }));
