'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n24.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n24.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Divine Gift of The Light: heilt während eines Support Spells eine andere Karte (Mana-Consuming Blade), zählt der Spell weiter als nicht heilend', 'lichtUndKlinge', [[1, 200, 300], [1, 300, 300], [0, 400, 200]]);
gleich('Holy Cheese und Regeneration heilen als Karte dessen, der sie spielt: Holy Cheese des Gegners löst Stellan aus, eine per Transmission erhaltene eigene Regeneration nicht', 'heilquelle', [[300, "Bird"], [380, 0], [380, 0]]);
gleich('Call for Help mischt das Deck, wenn der Spell aus dem Deck kommt (mit einem Spell aus der Hand nicht)', 'hilferufMischt', [[false, true, ["Heal", "Call for Help"]], [true, true, ["Heal", "Call for Help"]]]);
gleich('Light Brigade Conference bewegt keine HP an Heroes, die gegen Spells oder Effekte immun sind (Anti Magic, Resistance 3); Energy Aura fängt sie ab und ist verbraucht (2 Karten)', 'konferenz', [[true, ["hero-0-0", "hero-0-2"], 100, 400, "", 1, false], [true, ["hero-0-2"], 400, 100, "Anti Magic", 1, true], [true, ["hero-0-2"], 400, 100, "", 1, true], [true, ["hero-0-0", "hero-0-2"], 400, 100, "", 3, false]]);
gleich('Blessing of the Sun antwortet auf Compulsory Body Swap des Gegners: der Tausch bleibt aus; lehnt der Spieler ab, wird getauscht', 'segenGegenTausch', [[1, [["Magic Arts", "", ""], ["Support Magic", "Leadership", ""]], ["Blessing of the Sun"], ["Compulsory Body Swap"]], [1, [["Support Magic", "Leadership", ""], ["Magic Arts", "", ""]], [], ["Compulsory Body Swap"]]]);
gleich('Stellan löst auch aus, wenn der Gegner ihn ohne Schaden besiegt (Off with His Head!) oder seine max HP erhöht (Life Serum, Chaorc Pyre Grill Master); Charm of Balance zählt solche Erhöhungen', 'stellanBetroffen', [[0, "Bird"], [450, "Bird"], [380, "Bird", null], [380, "Charm of Balance", 1]]);
gleich('Inverted Levitation: nutzt Nao sie, geht die Heilung über das Maximum hinaus', 'naoLevitation', [500, 400]);
gleich('Schaden einer erhaltenen oder gestohlenen Karte kommt von dem, der sie gespielt hat (500 Piranhas) bzw. kontrolliert (Man-Eater Birds), nicht von ihrem Deckbesitzer: Charm of Balance zählt nur Karten des Gegners', 'wirkerStattBesitzer', [[320, 1], [350, 0], [350, 0]]);
