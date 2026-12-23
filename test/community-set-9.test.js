'use strict';
// Behobene mittlere Fehler des Community-Sets (Playtest 22.12.2026), gespielt als kleine Partien (`community-set-9.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-9.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Staff of Uncontrollable Destruction sperrt Teal Fishing Rod und Lone Survivor', 'sperre', { 'Teal Fishing Rod': [false, true, false, true], 'Lone Survivor': [false, true, false, true] });
gleich('Alchemic Journal rechnet den Aufpreis mit echtem Preis und Kents Kredit', 'journal', { kent: true, arm: false, reich: true });
gleich('Blood-Soaked Coin nimmt auch die Creature unter einem besiegten Hero', 'muenze', 20);
gleich('The Yeeting verpufft gegen eine geschützte Karte, der Rückstoß trifft trotzdem', 'yeeting', { ablage: ['The Yeeting'], hp: 250, bird: 'Bird', zweite: false, fragen: 1 });
gleich('Liquid Luck und Flashbang überleben The First Circle of Hell', 'hoelle', { gesucht: true, amZug: 0 });
gleich('Liquid Luck ist auch unter Hand- und Suchsperre spielbar', 'ansage', { handLocked: 1, searchLocked: 1 });
gleich('Monster in a Bottle ist eine Zusatzaktion', 'monster', { nachKelch: false, netz: false, blitz: ['Bird', 0] });
gleich('Homecoming reagiert auf Sculpture Theft', 'heimkehr', { gefragt: true, dieb: false, besitzer: true, feld: '' });
gleich('Zwei Spectral Armor halbieren zweimal', 'ruestung', [50, 25]);
gleich('„enemy target“ richtet sich nach der Kontrolle', 'feind', { abgegeben: ['hero-0-0', 'hero-1-0', 'hero-1-1', 'hero-1-2'], geliehen: ['hero-1-1', 'hero-1-2'] });
gleich('Instant Cryo Stasis und Guard Change lesen die Stufe des geliehenen Heroes', 'leihstufe', { cryo: [true, false], guard: [true, false] });
gleich('Compulsory Body Swap und Aurora Borealis mit geliehenem Wirker', 'tausch', { fremd: false, dabei: true, aurora: [true, false] });
gleich('Friendship gewährt nach dem Tausch dem neuen Besitzer ihre Aktion', 'freund', { erste: true, zweite: false });
