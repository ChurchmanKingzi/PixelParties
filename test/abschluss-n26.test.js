'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n26.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n26.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Tushu: ein Scroll Token des Gegners, mit seinem geliehenen Tushu gewirkt, geht in die Ablage seines Besitzers', 'tushuFremderToken', [["Fireball"], [], ["Fireball"], []]);
gleich('Drowned Remains antwortet auch, wenn eine Creature auf die Hand zurückgeht, um eine andere zu legen (Creepy Villager, Deepsea Castle)', 'drownedRueckgabe', ["Villager", ["Dark Deepsea God"], ["Drowned Remains"], ["", "", ""], 400, "Castle", ["Aggressive Town Guard"], ["Drowned Remains"], ["", "", ""], 400]);
gleich('Angler Angel verstärkt, was SEIN Spieler führt: 500 Piranhas und Powder Keg gehören auf dem Brett dem, in dessen Zone sie liegen', 'anglerFuehrt', [320, 250, 270, 200]);
gleich('Unter „cannot … add cards to your hand" (Kazena) nimmt nichts mehr eine eigene Karte vom Brett auf die Hand: The Spawn Mother, Jenny, Surprising Opportunity, Shu\'Chaku', 'handSperreBrett', [[0, 1, 2], [], false, false, false, 3, [["The Spawn Mother", "", ""], ["", "", ""], ["Communication Device", "", ""]], 7, false, true]);
gleich('Coreling im Vorrat von True Fairy Crestina bekommt nach einem Kill Level 0 wie auf der Hand, am nächsten Zug wieder Level 3; ebenso Bear Rider je Frozen-Ziel', 'corelingVorrat', [{}, {"0": 0, "1": 0}, [true, true, true], {}, [1, 0], [0, 1]]);
gleich('Communication Device: der Partner-Hero darf auch, was der andere nur dank Kai, Forbidden Grimoire oder eigener Fähigkeit (Beato) wirken kann; das Grimoire bleibt dabei liegen, Wisdom des anderen kostet nichts (Entscheidung 187)', 'geraetAlles', [[], ["Fireball", "Heal"], 250, ["Fireball"], ["Communication Device", "Kai, the Rowdy", ""], ["Fireball", "Heal"], 250, ["Fireball"], ["Communication Device", "Forbidden Grimoire of a Forgotten Sorceress", ""], ["Heal"], ["Fireball", "Heal"], 250, ["Fireball"], ["Communication Device", "", ""]]);
gleich('„the first Creature you summon this turn": 500 Piranhas, Powder Keg, Biomancy Token und Mummy Token zählen beim Spieler, der sie legt; Aggressive Town Guard ist danach nicht mehr gratis', 'ersteBeschwoerung', [true, false, [1, 0], true, false, [1, 0], true, false, [1, 0], true, false, [1, 0]]);
