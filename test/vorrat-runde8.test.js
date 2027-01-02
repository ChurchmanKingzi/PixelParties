'use strict';
// Testrunde 8 (2.1.2027): Crestinas Vorrat verhält sich wie die Hand („as if they were part of your hand"); Luck und Liquid Luck zählen jede gespielte Artifact-Reaction.
// Kleine Partien (`vorrat-runde8.spielweg.js`, eigener Prozess); dass der Client die Herkunft mitschickt, prüft `vorrat-herkunft.test.js`.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'vorrat-runde8.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));
const beide = x => [x, x];

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

const ja = [true, true], nein = [false, false];
gleich('Der Level-Rabatt einer Kopie gilt nur für sie, auch zwischen Hand und Vorrat (Anzeige und Server)', 'stufeJeKopie', Object.fromEntries(['Explosion', 'Haressassin'].flatMap(n => [
  [`${n}, Hand gesenkt`, [ja, nein]], [`${n}, Vorrat gesenkt`, [nein, ja]], [`${n}, zweite im Vorrat gesenkt`, [nein, ja]]])));
gleich('Zusatzaktion aus einer Frage: die ungesenkte Vorratskopie ist nicht spielbar, die selbst gesenkte schon', 'stufeZusatz', [[false, 1], [true, 0]]);
gleich('„This card\'s level in your hand is reduced" der of-Kings-Karten gilt auch im Vorrat', 'koenige', { 'Queen of Kings [W]': beide([1, true]), Castling: beide([1, true]), 'Board of Kings': beide([1, true]) });
gleich('Wolflesia nennt Spells aus dem Vorrat, zwei Cute Crown stehen auch für eine Vorratskarte zur Wahl', 'listen', beide([['Icebolt'], [['Cute Cat', 2]]]));
const um = [400, 'Bird,Heal', 'Warhorse', 0];
gleich('Umsortieren während Crestinas Frage: genau die Karte am gewählten Platz wird gelöscht, keine verdoppelt', 'umsortiert', { 'confirm ersetzt': um, 'confirm umgestellt': um, 'creationDiscard ersetzt': um, 'creationDiscard umgestellt': um });
gleich('Crestina fragt nicht, wenn nur die auflösende Karte im Vorrat liegt', 'leereFrage', [[false, 300], [true, 400]]);
gleich('Lolek bietet keine Vorratskarten zum Abwerfen an', 'lolek', [[true, 'Quick Attack', 'Warhorse'], [false, '', ''], [true, 'Quick Attack', 'Warhorse']]);
gleich('Effekte, die eine Karte aus der Hand benutzen, nehmen sie auch aus dem Vorrat', 'benutzen', { Piggyfication: beide('Zone'), 'Throne Robber': beide('Hero'), 'Hammer Absorbed': beide('Hero'), Hulijing: beide('auf dem Hero'), 'Creepy Clown': beide('Zone'), 'Paraseed Zombie': beide('Zone') });
gleich('Elven Rider aus dem Vorrat zählt als von der Hand gespielte Karte', 'ahnen', beide([true, 2]));
gleich('Rusting Crystal aus dem Vorrat kostet neben einem auf der Hand das Doppelte', 'rost', [15, 30, 30]);
gleich('Cheat Chair im Vorrat rettet, wenn Crestina mit den letzten Heroes fällt', 'cheatChair', Array(4).fill([1, null]));
gleich('Luck zählt Pfeile, Tool Freezer, Deepsea Idol und Reactions aus dem Vorrat, jede genau einmal', 'luck', Object.fromEntries(['Flame Arrow', "Rainbow's Arrow", 'Spiky Armor', 'Tool Freezer', 'Deepsea Idol', 'Invisibility Cloak'].map(n => [n, beide([true, 4])])));

test('reorder_creation: während einer Frage nach Vorratsplätzen gesperrt, sonst an Ort und Stelle', () => {
  const S = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf-8'), a = S.indexOf("socket.on('reorder_creation'"), h = S.slice(a, S.indexOf('\n  });', a));
  assert.match(h, /fragtNachHandplatz\(room\.gameState\.effectPrompt, pi\)/);
  assert.doesNotMatch(h, /ps\.creationZone = /, 'laufende Effekte halten die Liste');
});
