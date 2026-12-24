'use strict';
// Hand-Spielsperre gegen Karteneffekte in echten Partien (`handsperre.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'handsperre.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Handsperre: Effekte bringen keine Creature aus der Hand aufs Brett (Beschwören, Platzieren, Tausch)", 'kreaturen', {"Psychic Scout": [[["Heal", "Quick Attack"], ["Psychic Scout", "Bird"]], [["Bird", "Heal", "Quick Attack"], ["Psychic Scout"]]], "Drill Sergeant": [[["Heal", "Quick Attack"], ["Drill Sergeant", "Bird"]], [["Bird", "Heal", "Quick Attack"], ["Drill Sergeant"]]], "Mischief Militia - SnowItAll": [[["Heal", "Quick Attack"], ["Mischief Militia - SnowItAll", "Bird"]], [["Bird", "Heal", "Quick Attack"], ["Mischief Militia - SnowItAll"]]], "Damus": [[["Quick Attack"], ["Ifrit"]], [["Ifrit", "Quick Attack"], []]], "Creepy Villager": [[["Creepy Villager", "Quick Attack"], ["Dark Deepsea God"]], [["Dark Deepsea God", "Quick Attack"], ["Creepy Villager"]]]});
gleich("Handsperre: bei „hand or deck“ bleibt nur das Deck", 'handOderDeck', [["Bird", "Cute Bird"], ["Cute Bird"]]);
gleich("Handsperre: keine Zauber und Anlagen aus der Hand per Effekt", 'zauber', {"Demon's Gate": [[["Quick Attack"], ["Demon's Gate"], 250], [["Fireball", "Quick Attack"], ["Demon's Gate"], 400]], "Skeleton Wizard": [[["Betrayal", "Brainstorming", "Disarm", "Quick Attack"], ["Skeleton Wizard", "Bird"], ["handPick", "cardGallery", "deckSearchReveal"]], [["Betrayal", "Brainstorming", "Create Illusion", "Disarm", "Quick Attack"], ["Skeleton Wizard"], []]], "Training": [[["Fighting", "Magic Arts", "Quick Attack"], [], [["Fighting", "Magic Arts"]]], [["Fighting", "Magic Arts", "Quick Attack"], [], []]]});
gleich("Handsperre gilt auch für Güsse mit einem verzauberten Helden (Love Shot)", 'verzaubert', [["Fireball"], []]);
gleich("Handsperre: Abwerfen und Löschen bleibt erlaubt", 'erlaubt', {"Abwurf": [[["Quick Attack"], [], 1], [["Quick Attack"], [], 1]], "Dante": [[["Quick Attack", "Quick Attack", "Quick Attack"], [], true], [["Quick Attack", "Quick Attack", "Quick Attack"], [], true]]});
gleich("Handsperre mit Board of Kings: „of Kings“-Karten bleiben für Effekte frei", 'ofKings', [["Pawn of Kings [W]", false, true], ["Pawn of Kings [B]", false, true], ["Bird", true, false]]);
gleich("Queen of Kings [B] zählt beim Beschwören nicht als Knight of Kings", 'queenZaehltNicht', {"Queen of Kings [B]": [["Queen of Kings [B]"], false], "Knight of Kings [B]": [["Knight of Kings [B]"], true]});
