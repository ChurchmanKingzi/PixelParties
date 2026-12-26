'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mo.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mo.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('„until the end of your / your opponent\'s next turn": Icy Slime (beide Seiten, Hero und Creature), Frost Rune und Skeleton Death Knight halten bis zum genannten Zugende, in beiden Zügen benutzt (# = wirkt zu Beginn dieses Zuges)', 'fristen', [[0, "hero-1-1", "###.."], [0, "hero-0-1", "###.."], [0, "equip-1-0-0", "###.."], [0, "equip-0-0-0", "###.."], [1, "hero-1-1", "##..."], [1, "hero-0-1", "##..."], [1, "equip-1-0-0", "##..."], [1, "equip-0-0-0", "##..."], ["Knight", 0, "hero-1-1", "##..."], ["Knight", 0, "equip-1-0-0", "##..."], ["Knight", 1, "hero-1-1", "###.."], ["Knight", 1, "equip-1-0-0", "###.."], ["Rune", "###.."]]);
gleich('Smoke Vial und String of Fine im Zug des Gegners benutzt: die Frist richtet sich nach MEINEM nächsten Zug', 'gegnerzug', [true, true, false]);
gleich('Hammer Skeleton: jede Area (auch Blood Rock, Smuggler\'s Pier); Hammer Skeleton und Tengu Windstorm markieren eine an meinen Hero gelegte Crimson Web auf meiner Seite; Exorcism und Pressure Projectile sehen sie auch', 'hammer', [["Blood Rock", true, 0], ["Smuggler's Pier", true, 0], ["Slippery Ice", true, 0], [["equip-0-0-0"], ""], ["Tengu Windstorm", ["equip-0-0-0"]], ["Pressure Projectile", ["equip-0-0-0"]]]);
gleich('Puppets und Clone teilen die HP ihres Heroes: Skeleton Reaper, Wire Hatchling, Divine Gift of Equality und Cardinal Beast Baihu treffen sie', 'puppen', [["Skeleton Reaper", true, true], ["Cardinal Beast Baihu", true, true], ["Wire Hatchling", 200, 0], ["Divine Gift of Equality", 200, 200]]);
gleich('Slippery Narw darf sich selbst wählen (und dann suchen), Sparkfly Worker auch sich selbst zurücknehmen', 'selbst', [1, false, true, true, ["Sparkfly Queen", "", ""]]);
gleich('Frozen/Stunned legt passive Wirkungen still: Sparkfly Attendant (Schutz der Queen), Race Boat Captain (Preis 4), Spirit of the Shattered Trident; Tuscan Mystic auch unter The Creepy Clown of Heaven', 'stumm', [[null, 0, 4], ["frozen", 50, 12], ["stunned", 50, 12], ["", false], ["The Creepy Clown of Heaven", true]]);
gleich('Destructive Puppet Shishi: Winged Skeleton darf auf die Dreierwahl antworten; gleiche Namen werden abgewiesen, der Effekt verfällt nicht. Future Tech Bazooka: Winged Skeleton antwortet auch', 'shishi', [[1, true], ["", ["Bird"]], 1]);
gleich('Hardy Slime muss unter den gewählten Zielen sein, bei mehreren Zielen sind die übrigen frei; bei einem Ziel nur er; Deepsea Horror Clown bleibt das einzige Ziel', 'hardy', [["Hardy Slime", "Fireball", [[5, true], [5, false]], "", true], ["Hardy Slime", "Icebolt", [[1, false]], "", false], ["Deepsea Horror Clown", "Fireball", [[1, true], [1, true], [1, false]], "", false]]);
gleich('Gorinthian War Counselor, Petrifier und Medusa\'s Curse auf ein schon betäubtes Ziel: der längere Timer gilt, der Schadensschutz kommt dazu; eine noch längere Betäubung (Baihu) wird nicht gekürzt', 'gorinthian', [["Gorinthian", "hero-1-0", 1, 2, 0], ["Petrifier", "hero-1-0", 1, 3, 0], ["Medusa's", "hero-1-0", 1, 1, 0], ["Gorinthian", "equip-1-1-0", 1, 2, 0], ["Petrifier", "equip-1-1-0", 1, 3, 0], ["Medusa's", "equip-1-1-0", 1, 1, 0], ["Gorinthian", "hero-1-0", 3, 3, 0], ["Petrifier", "hero-1-0", 3, 3, 0], ["Medusa's", "hero-1-0", 3, 3, 0], ["Gorinthian", "equip-1-1-0", 3, 3, 0], ["Petrifier", "equip-1-1-0", 3, 3, 0], ["Medusa's", "equip-1-1-0", 3, 3, 0]]);
gleich('Infallible Oracle Pythia: Chosen Sacrifice aus der Hand darf statt einer Creature geopfert werden (nur, wenn eine opferbare Creature liegt)', 'pythia', [[true, ["Infallible Oracle Pythia", "Bird", ""], ["Chosen Sacrifice"], 50, 0], [false, ["", "", ""], ["Infallible Oracle Pythia"], null, 0]]);
gleich('„You can only control 1 …" (Celia, Albrecht, Crum, Ellie, Ethan, Tobi): die zweite Kopie ist auf der Hand ausgegraut', 'nurEiner', [false, true, false, true, false, true, false, true, false, true, false, true]);
gleich('Golden Exploding Skull zählt jedes getroffene Ziel: auch den von Guardian Angel geretteten Hero und eine Creature mit genau 50 HP neben Bunny Bombs; Ferocious Tiger Kick heilt um den zugefügten Schaden, auch wenn Guardian Angel das Ziel danach heilt oder das Ziel ein Puppet ist', 'treffer', [15, 25, ["", "", ""], [true, 160], [300, 200]]);
gleich('Steam Dwarf Dragon Pilot: der Abwurf auf das Handlimit ist EIN Abwurfvorgang (eine Frage)', 'pilot', [5, 1]);
gleich('Mausoleum Worm: stirbt der Hero an gegnerischem Gift oder Brand, kommt kein Angebot (kein Effekt des Gegners); durch Fireball schon', 'wurm', [["poisoned", false, 0], ["burned", false, 0], ["", false, 1]]);
gleich('Embodiment of Aeterna: nur Beschwörungen aus der EIGENEN Ablage des Beschwörenden senken die Stufe', 'aeterna', [[0, 0, "Bird", -1], [1, 0, "Bird", 0], [0, 1, "Bird", 0], [1, 1, "Bird", -1]]);
gleich('Clone und Puppets ohne eigene HP bleiben Ziele von Chain Lightning, Punch in the Box und Booby Trap; Pusher wirft alle Handkopien als EINEN Vorgang ab (Cute Bunny)', 'ohneHp', [true, true, 1, ["Cute Bunny"]]);
gleich('Anti Magic nimmt auch einen vom GEGNER an meinen Hero gelegten Spell ab (Crimson Web gehört dem Gegner, liegt aber auf meiner Seite)', 'fremdesAnhaengsel', ["Crimson Web", ["", "Anti Magic", ""], ["Crimson Web"]]);
