'use strict';
// Clash of Heroes: mittlere Fehler, gespielt als kleine Partien (`coh-3.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'coh-3.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Karians Frost zählt für Frost Breaker wie bei jedem anderen Hero", 'karianEis', [[true, true], [true, true]]);
gleich("Karian ist immun gegen Webbed", 'karianNetz', []);
gleich("Güldefaber bekommt sein Gold auch nach einem Zugbeginn unter Frost", 'gulde', [10, 10]);
gleich("Champion im ersten Zug: ohne Abwurf zieht der Gegner nichts", 'champion', 0);
gleich("Molinda übernimmt keine Creature, solange der Gegner Boris hat", 'molindaBoris', [["Bird"], []]);
gleich("Molinda bietet die Übernahme auch nach einem Treffer ohne Schaden an", 'molindaOhneSchaden', [["Bird"], 1]);
gleich("Toras: Spells treffen mehrere Ziele, und seine ATK stimmt nach Verlust eines Artifacts unter Frost", 'toras', [true, 2, true, true]);
gleich("Sids Rabatt gilt für den eigenen Sid, nicht für einen übernommenen Hero am selben Platz", 'sid', [true, true, true, false]);
gleich("Sabrina opfert unter Knight of Kings [B] nichts", 'sabrina', [true, true, false, false]);
gleich("Friendship: ein mitten im Zug aufgetauter Hero bekommt seine Zusatzaktion", 'friendship', [false, true]);
gleich("Necromancy: ein Bound-Hero beschwört nicht", 'necromancy', [true, false]);
gleich("Training 2 wirft unter Knight of Kings [B] nichts ab", 'training', [true, 1, false, 0]);
gleich("Poison Vial und Acid Vial wirken auf einen Plant Golem beim Gegner", 'golem', [[true, 1], [true, "besiegt"]]);
gleich("Wird nur der Schaden umgeleitet, treffen Gift und Frost das gewählte Ziel", 'umleitung', {"schwert": [false, true, ["poisoned", "stunned"], []], "kalt": [false, true, ["frozen", "stunned"], []]});
gleich("Elixir of Cold: Exploding Skull explodiert, der Rückstoß friert den Hero nicht ein, ein geretteter Hero ist Frozen", 'kalt', {"skull": true, "tackle": [[], true], "engel": [true, ["frozen", "stunned"]]});
gleich("Thieving Strike stiehlt auch, wenn Guardian Angel das Ziel rettet", 'thieving', [true, true]);
gleich("Divine Gift of Rain negiert Acid Vial ganz, auch den Schaden (Nr. 92)", 'regen', [true, false]);
gleich("The Master's Sword erhöht auch Surefire Shot", 'meister', [true]);
gleich("Treasure Hunter's Backpack: auf das gespielte Equipment kann der Gegner reagieren", 'backpack', [[["Phalanx Pike"], ["Treasure Hunter's Backpack"]], [[], ["Phalanx Pike", "Treasure Hunter's Backpack"]]]);
gleich("Treasure Hunter's Backpack ist unter Knight of Kings [B] nicht spielbar", 'backpackKnight', [false, true]);
gleich("Explosivo's Sword löst bei Decapitating Strike aus", 'explosivo', [true, true]);
gleich("Play Money verbilligt auch Reaction-Artifacts", 'playMoney', [true, 0]);
gleich("Curse trifft als bezahlte zweite Aktion jeden Hero", 'curse', ["cursed"]);
gleich("Eine abgelehnte Surprise wird beim selben Treffer nicht noch einmal angeboten", 'surprise', [1, 1, 1]);
gleich("Divine Zeal ist ohne heilbaren Status nicht spielbar", 'zeal', false);
gleich("Butterfly Cloud eines übernommenen Heroes hält bis zum nächsten Zug des Wirkers", 'butterfly', [true, true, false]);
gleich("Redirecting Aura fragt auch bei einem Spell über einen übernommenen Hero", 'aura', true);
gleich("Interference 3 schützt nach Kontrolle, nicht nach Brettseite", 'interference', true);
