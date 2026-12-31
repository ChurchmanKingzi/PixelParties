'use strict';
// Regelentscheidungen des Spielgestalters zum Community-Set (22.12.2026), gespielt als kleine Partien (`community-set-2.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'community-set-2.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Queen of Kings: „1 pro Zug“ nur auf [W]', 'queens', { b: true, w: false });
gleich('Shields: Pflicht, nur der erste Treffer, erst nach dem ganzen Schlag', 'shields', { eigene: [320, 320, 400], gegner: 300, abbrechbar: [false, false] });
gleich('Mecha Pilot Heinz: von selbst auslösende Ausrüstungen laufen zweimal', 'heinz', { whale: [40, 80], brewer: [1, 2] });
gleich("Mecha Pilot Heinz: Howitzer, Hands of Big Gwen, Gravedigger's Shovel", 'heinz2', { muehle: 10, hand: 3, kanone: 100 });
gleich('Cloak of Edge zählt auf dem Brett nur als Ability', 'cloak', 20);
gleich('Heirloom Flower Rose wirkt noch, wenn der Träger am Treffer stirbt', 'rose', { angreifer: 320, traeger: 0, inv: [] });
gleich('The Seventh Circle of Hell: jeder abgehende Circle verursacht seinen Schaden', 'circles', { hp: 100, fragen: 2 });
gleich('The Seventh Circle of Hell: am Zugende genau einmal je Circle', 'circlesEnde', 200);
gleich('Crimson Web gegen den eigenen Angriff', 'webEigen', { netz: 'Crimson Web', webbed: true, hp: 400, inv: [] });
gleich('Crimson Web lässt sich im Zug des Gegners lösen', 'webLoesen', { zug: 1, an: 1, r: true, webbed: false, ablage: true, inv: [] });
gleich('Sett legt auch in der Action Phase ab', 'sett', { da: 1, an: 1, r: true, danach: 0, phase: 3 });
gleich("The Warlord's Bite braucht ein nicht vergiftetes Ziel", 'bite', { alle: false, einer: true });
gleich('Horn in a Bottle: Ziehsperre und Tuscan Artist', 'horn', { gesperrt: false, eins: [-1, 1, 1], zwei: [-2, 2, 1], drei: [1, -1, 0] });
gleich('Alchemic Journal unter Ziehsperre: nur mit etwas zum Suchen spielbar', 'journal', { arm: [false, ['Alchemic Journal']], reich: [true, ['Acid Vial']] });
gleich('Spider Dance unter Suchsperre: nur mit beschwörbarer Creature', 'dance', { ohne: false, mit: true });
gleich('Baby Spider nutzt geliehene Surprise Zones', 'baby', { ohne: 400, mit: 300 });
gleich('Skeleton King Skullmael: Dauereffekt gilt, solange Skullmael liegt', 'skullmael', { vor: [true, false], mit: [false, true], nach: [true, false] });
gleich('Inconspicuous Lawn Gnome behält die in der Hand gesetzte Stufe', 'gnome', { stufe: 3, fragen: ['optionPicker'] });
gleich('Baby Spider erzwingt Jumper Spider und Spider Silk Bridge', 'babyErzwingt', [true, true]);
gleich("Rescued Damsel Cecilia: das Crusader's-Artefakt fällt am Zugende ab", 'damsel', { zonen: [], ablage: ["Crusader's Flintlock"], inv: [] });
gleich('„revive“ zählt als besiegt, „instead“ nicht (Rocket Fist, Wanted Poster)', 'wiederbelebt', { damsel: [true, true, 2], engel: [true, false, 0], coin: [true, false, 0] });
gleich('Fun-Fun Circus Director: der Kontrolleur der besiegten Creature wird zuerst gefragt', 'director', { ja: { gefragt: [1], hand: [false, true], besitzer: 1 }, nein: { gefragt: [1, 0], hand: [true, false], besitzer: 1 } });
gleich('Charm of Balance: ein Counter je Karte, auch bei Übernahme', 'charm', { apfel: 1, zwei: 2, neu: 3 });
gleich('Very Special Prisoner sieht Golden Apple', 'prisoner', true);
gleich('Gift und Burn ticken im Zug des Kontrolleurs', 'gift', { besitzer: 400, kontrolleur: 310 });
gleich('Bloom gegen Paraseed Control: der Zugspieler hat Vorrang', 'bloom', [[true, true], [false, false], [true, true]]);
gleich('Trap Sabotage läuft durch, bevor Aquatic-Surprises auslösen', 'sabotage', 3);
gleich('Water Golem reagiert auf offene Surprise-Creatures', 'golem', { surprise: true, normal: false });
gleich('Dark Deal gegen Harpyformer: der Harpyformer-Spieler wirft ab', 'darkDeal', { hand0: false, hand1: true, hp: 350 });
gleich('Performance durch einen Effekt: der Spieler wählt den Stapel', 'performance', ['Wealth', 'Fighting+Performance', '']);
gleich('Terror zählt sich selbst und greift bei schon erreichter Schwelle', 'terror', { vor: 0, unter: 0, erreicht: 1 });
gleich('eine Karte landet immer im Stapel ihres echten Besitzers', 'besitzer', [true, false]);
gleich('The Stormblade löst auf die eigene Aktion aus', 'stormblade', true);
