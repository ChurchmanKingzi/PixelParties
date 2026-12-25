'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n02.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n02.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Deepsea-Creature in eine leere Zone: nur ein Hero mit der Stufe, auch wenn anderswo ein Tauschkandidat liegt (Handspiel, Coffee)', 'leereZone', [[false, true], [true, true], [false, true], [["Bird"], ""], [["Deepsea Werewolf", "Bird"], "Deepsea Werewolf"]]);
gleich('Deepsea Primordium: die Zusatzbeschwörung bleibt, wenn es noch im selben Zug auf die Hand zurückgeht (Monstrosity kopiert sie dann dazu)', 'primordium', [[true, true], [true, false]]);
gleich('Null Zone: eine zweite verlängert die Frist der noch genullten Creatures und Heroes', 'nullZone', [true, false, false, true]);
gleich('Deepsea Succubus und Spirit of the Heart Bow gegen Boris: beschwörbar, nur die Übernahme entfällt — auch wenn Monstrosity sie kopiert', 'boris', [true, 1, ["", "Deepsea Monstrosity", ""], 1, true, 0, ["", "Deepsea Monstrosity", ""], 0, true, false, "Bird"]);
gleich('Deepsea Werewolf, Deepsea Siren und Blood Moon under the Sea: die Zielwahl ist Pflicht', 'pflichtwahl', [[["Blood Moon under the Sea", false], ["Deepsea Werewolf", false]], [["Blood Moon under the Sea", false], ["Deepsea Siren", false]], [["Blood Moon under the Sea", false]]]);
gleich('Pyroblast und Sun Beam in der ersten Runde: auch geschützte Ziele sind gewählt und kosten ihren Pollution Token', 'ersteRunde', [["Pyroblast", 2, 400, 400, 2], ["Pyroblast", 2, 400, 300, 2], ["Sun Beam", 2, 400, 400, 2]]);
gleich('Deepsea Witch (und jede andere Deck-Suche mit Abbruch) zeigt das Deck nach Namen, nicht in seiner Reihenfolge', 'deckReihenfolge', [["Deepsea Bats", "Deepsea Mummy", "Deepsea Werewolf"], ["Fireball", "Heavy Hit", "Quick Attack"]]);
gleich('Deepsea Spores: Monstrosity kopiert nur echte Einsatz-Effekte, nicht den Dauerstempel von Royal Corgi', 'sporesKopie', [["Royal Corgi", 9, 7], ["Deepsea Jack O' Lantern", 10, 7]]);
gleich('Teppes zieht nur für Karten aus den Zonen SEINER Heroes, nicht für eine übernommene Creature bei einem gegnerischen Hero', 'teppes', [[true, 0], [true, 1]]);
gleich('Reincarnation: keine wirkungslose Zonenfrage vor Dark Deepsea God; Reincarnation und Goldify fordern keinen Token mehr, der schon liegt', 'fragen', [[0, "Dark Deepsea God"], ["Choose how to reincarnate.", "Defeat a level-1-or-lower Creature to gain gold equal to 5 × its level."]]);
gleich('Call of the Deepsea: Monstrosity, die in die Zone einer gerade besiegten Deepsea-Creature kommt, holt nicht die Tote zurück (sie läge doppelt vor)', 'toteNichtZurueck', [[1, true, "Deepsea Monstrosity", [], []], [1, true, "Deepsea Monstrosity", [2], ["Deepsea Mummy"]]]);
