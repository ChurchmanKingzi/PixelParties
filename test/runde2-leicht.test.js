'use strict';
// Die leichten Funde der zweiten Fehlersuche vom 31.12.2026, gespielt als kleine Partien (`runde2-leicht-a.spielweg.js` / `-b`, je ein eigener Prozess, gleichzeitig).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const spiele = (teil) => new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, `runde2-leicht-${teil}.spielweg.js`)], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis (${teil}): ${err.slice(-1500)}` } }); });
});
const laeufe = Promise.all([spiele('a'), spiele('b')]).then(([a, b]) => ({ ...a, ...b }));
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('die Hilfsprozesse liefern ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich("Initiation Ritual: der Effekt endet sofort, wenn die angelegte Hero-Karte zerstört wird [geht Golden Apple, Kontrolleur]", 'ritual', [[true, 1], [false, 0]]);
gleich("Mummy Token ersetzt den Effekt von Saint Nicolas, Lizbeth und Karian ganz (und gibt ihn danach zurück)", 'ersetzt', {"nicolas": [[false, false, false], [true, true, true], [true, true, false], [true, true, false]], "lizbeth": [true, false], "karian": [[true, 360], [false, 240], [true, 360]]});
gleich("ein aufgenommener Heldeneffekt ist keine wählbare Karte (Cecilia, Sun Beam, Ralzish, The Yeeting)", 'traeger', [["Ingo, Investor of Evil"], false, false]);
gleich("Tempelunas Preis löscht die Karte ???, the Shapeshifter, nicht seine Gestalt", 'preis', [["???, the Shapeshifter"], true]);
gleich("True Form auf dem verwandelten Shapeshifter: danach ist er wieder in seiner Gestalt", 'trueForm', ["Ingo, Investor of Evil", "Arnold, the Maximum Lotl", "Ingo, Investor of Evil", 4, "???, the Shapeshifter", true]);
gleich("Coreling: Shroomasaur als „Spirit of the Ultimate Gun“ gibt Haste", 'coreling', [true, false]);
gleich("Hulijing als Creature zählt bei The White Army, Elven Leader und Gloomy Village", 'hulijing', [2, 0, 2, 300, 1]);
gleich("Hulijing: richtige Handkopie, gestohlene Creature in den Stapel ihres Besitzers", 'hulijingHand', [true, 0, [], ["Bird"]]);
gleich("Sids Rabatt gilt nur für Sid selbst [Drill Sergeant eines anderen Heroes, Sid, Anzeige]", 'sid', [false, true, {"0": 0}]);
gleich("Boris erlässt Abwurfkosten auch bei leerer Hand [mit, ohne Boris]", 'boris', {"Ankylos": [true, false], "Triceras": [true, false], "Shishi": [true, false], "NewMoon": [true, false], "Inventing1": [true, false], "Inventing3": [true, false], "Training2": [true, false], "PlantGolem": [true, false], "Greenhouse": [true, false], "Unholy": [true, false], "Techno": [true, false]});
gleich("Lawn Gnome: die gestellte Stufe bleibt bei ihrer Kopie (Umsortieren, Abwurf)", 'gnom', [[0, 3, {"2": 4}], 3]);
gleich("Levelanzeige der Handkarten = Regel (Mana Absorbing Crystal mit Senkungen, Big Gwen Guard) [Anzeige, Regel]", 'anzeige', [[[0, 0], [0, 0]], [[1, 1], [0, 0]]]);
gleich("Terror zählt Spells von Creatures; Abgebrochenes zählt nicht und bleibt dem Gegner verborgen", 'terror', [["Skeleton Wizard", "Teleportal"], [[], true, false], [[], true, false]]);
gleich("Gerrymanders „Ja“ ist Pflicht (Compulsory Body Swap, Call of the Deepsea)", 'gerrymander', [[true, false], [false, null], "Bird"]);
gleich("„into the same Support Zone“: Loyal Bone Dog und Hockey Genie bieten nichts an, wenn der Platz nicht leer wird", 'platz', {"boneDog": [true, false], "genie": [true, false]});
gleich("Compulsory Body Swap: „once per turn“ gilt pro Hero, der neu ausgestattete zieht mit Creativity noch einmal", 'tausch', [2, 2]);
gleich("Bakhm nur auf vorhandene Zonen; dauerhaft Aufgedecktes bleibt beim Umsortieren aufgedeckt", 'server', [true, false, false, ["0"], "Fireball"]);
gleich("gefrorener Race Boat Captain und Big Gwen Guard wirken nicht auf die Preise der Hand [Captain, Gwen]", 'bretthilfe', [[true, true], [false, false]]);
