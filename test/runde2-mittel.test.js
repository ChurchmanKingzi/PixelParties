'use strict';
// Die mittleren Funde der zweiten Fehlersuche vom 31.12.2026, gespielt als kleine Partien (`runde2-mittel-a.spielweg.js` / `-b`, je ein eigener Prozess, gleichzeitig).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const spiele = (teil) => new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, `runde2-mittel-${teil}.spielweg.js`)], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis (${teil}): ${err.slice(-1500)}` } }); });
});
const laeufe = Promise.all([spiele('a'), spiele('b')]).then(([a, b]) => ({ ...a, ...b }));
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('die Hilfsprozesse liefern ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich("Cactus Creature lenkt eine Negierung auf eine Creature um: sie endet wie direkt gelegt", 'umgelenkt', {"Sparky Slime": "110000", "Quick Attack": "111100"});
gleich("Golden Wings: eine Negierung, die im selben Moment ausläuft, endet trotzdem", 'goldenWings', [true, false]);
gleich("Teleportation Powder: Fristen, die in der Abwesenheit enden, gelten nach der Rückkehr nicht weiter (Throne Robber, Cloud Pillow)", 'powder', {"robber": ["Stormkissed Waflav", "???, the Throne Robber"], "pillow": [["cloudy"], "Gon, the Frostbringer", []]});
gleich("Fern, the Liberated Fairy entgeht der Niederlage nach Golden Ankh nicht, indem sie sich anlegt", 'fernAnkh', [true, true, "Fern, the Liberated Fairy", 0]);
gleich("Karian: Icy Slime des Gegners endet nach seinem nächsten Zug; Statusschaden heilt den Endbetrag (Bulwark Snake)", 'karian', ["1110", 460]);
gleich("Perfect Disguise schützt eine Creature unter einem übernommenen Hero genau einen Gegnerzug", 'disguise', [true, true, false]);
gleich("Johanna: spätere Halbierer rechnen auf dem Rest, nicht auf dem vollen Schaden", 'johanna', [[100, 100], [100, 50]]);
gleich("Teleport: keine Wirkung ohne Karte (2 Phalanx Pikes), Pythias Ziel und Pseudonias Aufnahme folgen dem Hero", 'teleport', {"pike": [100, [100, 40], false], "pythia": [true, false], "pseudonia": [["Ingo, Investor of Evil", 1]]});
gleich("Crown of The Emperor: Curse und Decisive Defeat wirken nach der Negierung wieder", 'crown', {"Curse": ["cursed", "", "cursed"], "Decisive Defeat": ["negated", "", "negated"]});
gleich("Monster Nest unter Alice: keine zweite Creature in seiner Zone", 'nest', [false, ["Monster Nest", "", ""]]);
gleich("Asar als gewonnener Effekt, Monia per True Form, Fern nur aufgenommen", 'gestalten', {"asar": [true, false], "monia": ["Cool Rescuer Monia", true], "fern": [["Fern, the Liberated Fairy"], 120, true]});
gleich("Zwei gleiche Karten, eine gesenkt: Celia, Kettenfenster, Learning und Necromancy sehen die richtige Kopie", 'kopien', {"celia": 400, "kette": [["Shamanic Curse", "Bird"], {}], "learning": [[1]], "necromancy": false});
gleich("Mana Mining gilt für Stealth; Scales verdoppelt die Stufe nach den Senkungen vom Brett", 'stufen', [true, false, true]);
gleich("Misfire und Shu'Chaku gelten für Reaction-Artifacts und werden verbraucht; Gratis-Artifact unter Rusting Crystal zeigt 0", 'preise', [[false, 0, 0], [true, 0, 0], [true, 0, 0], 100]);
gleich("Terror zählt negierte Karten nicht", 'terror', [[1, 0], [0, 4], [0, 4], [0, 4]]);
gleich("„the n-th card you play from your hand\": Coffee, Learning, Loyal Pinpom, Elixir of Quickness", 'nteKarte', [2, 2, 2, 2, 1]);
gleich("Rebelliokai Terror Tengu: der Zug endet erst nach der ganzen Beschwörung", 'zugende', [[0, 1], [1, 0]]);
gleich("Local Idol fragt bei der zweiten Potion auch, wenn der Potion Launcher sie spielt", 'idol', [1, 0, true]);
gleich("Spearman darf auf Creature-Effekte reagieren, die Kohta, Skeleton Bard und War Council Gathering Place auslösen", 'zugabe', [2, 2, 1]);
gleich("Nasty Prank öffnet auch nach Learning und Nieht", 'prank', [["Heal", "Fireball"], ["Quick Attack", "Quick Attack"]]);
gleich("Balta × Unguarded Gate, Rain of Death × Zwei, Inferno × Alleria", 'uebrige', {"balta": [1, 150], "rain": [false, 0, true], "inferno": 0});
gleich("Pflichtgalerie beim Gegner leer, eigenes Deck sortiert, unzulässige Antworten und Umsortieren abgewiesen", 'schutz', [["cardGallery", [], ""], true, [true, false, false, true, true, false, false, true, false, false], [true, false, false]]);
