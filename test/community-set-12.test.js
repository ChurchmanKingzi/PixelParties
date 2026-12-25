'use strict';
// Pollution Tokens, Fern und gestohlene Ausrüstung unter dauerhaftem Kontrollwechsel (Spielgestalter 23.12.2026), gespielt als kleine Partien (`community-set-12.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-12.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));
const F = 'Fern, the Liberated Fairy', PT = 'Pollution Token';

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Pollution Tokens: Zonen aller dauerhaft kontrollierten Heroes, sonst keine', 'zonen', [['0:0:0', '0:2:0'], ['1:0:0', '1:1:0', '1:2:0', '0:1:0'], ['0:0:0', '0:1:0', '0:2:0', '1:0:0'], ['1:1:0', '1:2:0']]);
gleich('Ein Token belastet den, der ihn gelegt hat, auch auf der Gegenseite', 'belastung', [['1:2:0→0 1:2:1→0', 5, 7], [2, 0, 5, 7], '1:2:1→0', ['', PT, ''], []]);
gleich('Goldify legt den Token zum übernommenen Hero und löscht sich nicht selbst', 'goldify', ['1:2:0→0', 6, ['Bird', 'Bird'], ['Goldify']]);
gleich('Living Illusion eines übernommenen Heroes nutzt dessen Zonen', 'illusion', [['Bird', PT, ''], 0, '1:1:1→0']);
gleich('Pollution Spewer reagiert auch auf zerstörte Tokens, je Token einmal', 'spewer', [1, 1]);
// Je Fall: Angebot an Ferns Beherrscher (Brettseite:Hero), Angebot an den anderen, sein Versuch, Wirt nach dem eigenen Lösen, Heimplatz, Kontrolleur des Wirts
// `ab` = der Wirt hat den Kontrolleur gewechselt: Fern hat sich sofort selbst abgelegt (Spielgestalter 25.12.2026, Nr. 120)
const wirt = (sitz, host, ab) => [ab ? '' : `${sitz}:0`, '', ab ? 'gelöst' : 'bleibt', '', [F, sitz, sitz], host, []];
gleich('Fern gehorcht nur ihrem Beherrscher; wechselt ihr Wirt den Kontrolleur, legt sie sich sofort selbst ab', 'fernWirt', { ohne: wirt(0, 0), genommen: wirt(0, 1, true), genommenSitz2: wirt(1, 0, true), zurueck: wirt(0, 0, true) });
gleich('Ferns Schutz gilt am Wirt; stirbt der, kehrt Fern unter ihrem Beherrscher heim', 'fernSchutz', [50, false, 0, [F, 0, 0], []]);
gleich('Endet die Übernahme des angelegten Fern, gehört er wieder seinem Besitzer', 'fernRueckgabe', [F, 1, 0, '', [F, 0, 0], []]);
gleich('Umhängen zwischen Heroes eines Spielers ändert Ferns Kontrolleur nicht', 'fernUmhaengen', [F, 0, F, 0]);
gleich('Andere angelegte Heroes gehören dem Kontrolleur ihres Wirts', 'ritual', ['Champion, the Stormbringer', [true, false], [false, true]]);
gleich('Gestohlener Fern kehrt unter dem Dieb heim und legt sich für ihn wieder an', 'fernDiebstahl', [true, [F, 1, 1], F, null, []]);
const passend = [false, true, false, true, true];   // Idej Sword (unpassend/passend), Crusader's (unpassend/passend), Cute Crown
gleich('Idej Swords und Crusader\'s nur an passende Heroes stehlbar, Cute Crown an jeden', 'diebstahl', { 'Treasure Theft': passend, 'Loot the Princess': passend });
