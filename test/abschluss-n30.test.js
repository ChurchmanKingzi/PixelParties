'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n30.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n30.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Ghuanjun: die Kombo gilt auch nach einer Creature oder Ability und übersteht eine von sich aus freie Attack; ebenso Karians zweite Aktion', 'komboBleibt', ["Bird", [3, 2], [3, 2], true, [3, 1], "Adventurousness", [3, 2], [3, 2], true, [3, 1], "Heavy Hit", [3, 2], [3, 2], true, [3, 1], "Karian", 3, true, 4]);
gleich('„until the end of the turn" endet mit dem Gegnerzug, in dem es begann: Ghuanjuns HP-Boden (Epic Entrance), Hunting 2, Soul Shard Ka', 'gegnerzugEnde', [1, true, false, true, false, [true], [false]]);
gleich('Blade of the Frostbringer: ein vom Frost geheilter Hero wird im nächsten Zug nicht wieder eingefroren, erst im übernächsten', 'klingeGeheilt', [true, false, false, true]);
gleich('Muscle Training zählt die Attacks am Hero: ein übernommener Hero, der schon angegriffen hat, spielt sie nicht mehr gratis, der eigene Hero am gleichen Platz schon', 'muscleUebernommen', [true, false, 2, true, true, 2]);
gleich('„its max HP" eines Clone ist das Maximum des geteilten HP-Vorrats: Heragas, Ultimate Destroyer Punch', 'cloneMaxHp', [true, 600, false, 100]);
gleich('Nur der Schaden wird umgeleitet (Johanna, Prophecy of Tempeste, Brachion): Burn, Bleed, HP-Boden, Gift und das Messer gelten dem getroffenen Ziel, nie dem Ersatzziel', 'umgeleiteteZusaetze', ["The Sun Swor Johanna burned -", "The Sun Swor Prophecy burned -", "The Sun Swor Brachion burned -", "Devlin, the  Johanna bleeding -", "Devlin, the  Prophecy bleeding -", "Devlin, the  Brachion bleeding -", "Ghuanjun, th Johanna -! -", "Ghuanjun, th Prophecy -! -", "Ghuanjun, th Brachion -! -", "Blade of the Johanna poisoned -", "Blade of the Prophecy poisoned -", "Blade of the Brachion poisoned -", "Super-Killin Johanna weg -", "Super-Killin Prophecy weg -", "Super-Killin Brachion - -"]);
gleich('Zielabfragen nennen den wirklichen Schaden: Whirlwind Strike, Fireball und Ricochet mit Cheering Rabbit bzw. Ghuanjun, Effekt-Attacks (Bamboo Staff, Javelin Throw), Folgeschlag von Shattering Strike mit übernommenem Hero', 'schadensVorschau', [["Whirlwind Strike", "130", 130], ["Fireball", "200", 200], ["Ricochet", "130", 130], ["Whirlwind Strike", "80", 80], ["Ricochet", "80", 80], ["Bamboo Staff", "130", 130], ["Javelin Throw", "130", 130], ["Shattering Strike", "200", 200]]);
