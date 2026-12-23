'use strict';
// „Mine! Mine! Mine!" und „Divine Gift of Sacrifice" (Spielgestalter 23.12.2026), gespielt als kleine Partien (`community-set-13.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-13.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));
const F = 'Fern, the Liberated Fairy', M = 'Mine! Mine! Mine!', G = 'Divine Gift of Sacrifice', C = 'Cute Crown';

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Mine! ohne Charme: kostet die Aktion, nur Artifacts, Ablage beim Besitzer', 'mineOhne', [[M], ['equip-1-0-0'], [C], '|Bird|', 0, 4, [M], [C], []]);
gleich('Mine! mit Charme: Zusatzaktion, kostenlos anlegen oder behalten', 'mineCharme', [[[], C + '||', 0, 2, []], [[C], '||', 0, 2, []], [[C], 'Bird|Bird|Bird', 0, 2, []]]);
gleich('Mine! legt nur passende Ausrüstung an, unpassende bleibt auf der Hand', 'minePasst', [[1, '||'], [0, 'Idej Sword - Muras||'], [1, '||'], [0, "Crusader's Cutlass||"], [1, "Crusader's Flintlock||"]]);
gleich('Mine! ohne Artifact beim Gegner: nicht spielbar', 'mineLeer', Array(4).fill([true, false, 1]));
gleich('Mine! richtet sich nach der Kontrolle über den Hero; Abbruch kostet nichts', 'mineKontrolle', [['equip-0-0-0', 'equip-1-1-0'], [M], 3, [C], '||', []]);
gleich('Mine! eines übernommenen Heroes legt an diesen an', 'mineWirker', [C + '||', '||', [], []]);
gleich('Defending the Gate hält Mine! auf', 'mineGate', [C + '||', [], 1]);
gleich('Mine! auf Fern: nur eine Hero-Karte auf der Hand, sein Platz bleibt leer', 'mineFern', [F + '||', [F], '||', '||', '400/400 - 400/400', 0, [F], [], 0]);
gleich('Der gestohlene Fern steigt auf einem eigenen Ship Slave auf', 'mineFernAufstieg', [F, '||', []]);
gleich('Gift of Sacrifice: Zusatzaktion, HP übertragen, ein Divine Gift pro Partie', 'giftNormal', [['hero-0-0', 'hero-0-1', 'hero-0-2'], ['hero-0-0', 'hero-0-1'], '400/400 500/800 0/400', '||', 2, true, true, false, []]);
gleich('Gift of Sacrifice: Opfer nach Besitz, Empfänger nach Kontrolle', 'giftGestohlen', [['hero-0-0', 'hero-0-1', 'hero-0-2'], ['hero-0-0', 'hero-0-1', 'hero-1-0'], '400/400 400/400 0/400', '450/800 400/400 400/400', []]);
gleich('Gift of Sacrifice opfert einen mit Mind Control gestohlenen Hero', 'giftMindControl', [1, '800/800 0/400 400/400', '||', ['Mind Control'], []]);
gleich('Gift of Sacrifice: Wirker als Opfer, gerettetes Opfer', 'giftWirker', [['0/400 800/800 400/400', []], ['400/400 800/800 400/400', ['Guardian Angel']]]);
gleich('Gift of Sacrifice ohne zweiten Hero oder ohne Decay Magic: nicht spielbar', 'giftNicht', [[true, false, '400/400 0/400 0/400', [], 1], [false, false, '400/400 400/400 400/400', [], 1], [false, true, '800/800 0/400 0/400', ['hero-0-1'], 0]]);
gleich('Gift of Sacrifice: Abbruch kostet nichts, Silence kostet Opfer und Einmal-pro-Partie', 'giftAbbruch', [['400/400 400/400 400/400', [G], false], ['400/400 400/400 0/400', [G], ['Silence'], ['divineGift']]]);
gleich('Gift of Sacrifice und angelegter Fern: leerer Platz nicht opferbar, Wirt schon', 'giftFern', [['hero-0-0', 'hero-0-2'], ['hero-0-1', 'hero-0-2'], '0/400 1000/1000 400/400', '||', []]);
gleich('Gift of Sacrifice am letzten Hero des Gegners gewinnt', 'giftSieg', [null, 0]);
