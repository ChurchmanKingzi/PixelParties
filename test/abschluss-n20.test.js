'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n20.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n20.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Im Fenster von Ambush the Scout gespielte, selbst negierte Karten verschieben die Hand: Charme 2, Gather Intel, Bottled Flame, Cool Presents und The Root of all Presents treffen trotzdem die gewählte Karte', 'handNachAmbush', [["Cute Cat"], ["Bird", "Hell Fox"], ["Ambush the Scout"], ["Cute Cat"], ["Bird", "Hell Fox"], ["Bird", "Hell Fox"], ["Ambush the Scout", "Cute Cat", "Quick Attack", "Quick Attack", "Quick Attack"], ["Hell Fox"], ["Bird", "Cute Cat"], ["Hell Fox"], ["Bird", "Cute Cat"]]);
gleich('Reverse Trap nimmt eine negierte Unwanted Audience bzw. Jump in the River auf die Hand, Lunar Eclipse löscht sie; die zweite Unwanted Audience wird danach noch angeboten', 'audienceNegiert', [true, ["Unwanted Audience"], false, true, [], true, [], ["Unwanted Audience"]]);
gleich('Unwanted Audience und Dive Down sind gespielte Spells (Zähler); sie, Reverse Trap und Lunar Eclipse verbrauchen ein Forbidden Grimoire, ohne das sie nicht spielbar wären', 'grimoireOhneAktion', ["", 1, "", 1, "", true, ["", "", ""], ["Wheels"]]);
gleich('Dark Deal antwortet auf Biomancy Tokens (sie wählen ein Ziel), nicht aber auf Hammer Skeleton (Area), The Weather Orchestra (Artifact) und Super Fan; Spirit of the Forbidden Grimoire darf Tokens nutzen', 'darkDealZiele', [1, 340, true, 0, ["Tree of Golden Apples"], true, 0, ["Vampiric Sword"], true, 0, [], true, 340]);
gleich('Schickt Barrel Home einen Hell Fox in die Ablage, ist er nicht besiegt: er wird nicht gelöscht (auch nicht durch Spirit of the Super-Killing Knife)', 'fassOhneNiederlage', [["Hell Fox"], [], ["Bird"], []]);
gleich('Fällt der Wirt der angelegten Fern, kehrt sie zurück: Quetzahuitl kommt nicht (der Spieler hätte nicht verloren)', 'quetzaFern', [1, "Fern, the Liberated Fairy", 300, null]);
gleich('Crum: der getauschte Double Spell wird am Zugende auch dann gelöscht, wenn er gespielt und aus der Ablage zurückgeholt wurde; eine gleichnamige andere Kopie bleibt', 'crumZurueckgeholt', [1, [0, 0, 1], 1, [0, 0, 1], 1, [0, 1, 1], 0, [0, 0, 0]]);
gleich('Ambush the Scout darf auch mitten in einem Reaktionsfenster antworten: auf den Abwurf durch eine andere Ambush the Scout und auf Loot the Leftovers', 'ambushGegenAmbush', [2, ["Hell Fox"], 1, ["Bird", "Cute Cat"], 0]);
gleich('Poisoned Meat: das Bild erscheint auf der Brettseite einer zeitweise übernommenen Creature', 'fleischBild', [1, 0, 30]);
