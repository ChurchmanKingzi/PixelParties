'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n06.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n06.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('White Dragoneer: zieht nur, wenn er für die Beschwörung einer „Drago" Creature geopfert wird (Blue-Ice Dragon, Black-Thorn Dragon), nicht für den Schaden von Green Dragoneer', 'whiteOpfer', [[300, 0, true], [400, 0, true], [400, 0, true]]);
gleich('Priest of Luna, Priest of Tempeste: auch Artifact Creatures und Surprise-Creatures in der Ablage zahlen das Zurückmischen', 'priesterPreis', [[true, 0, 2], [true, 0, 2]]);
gleich('Ambush the Scout negiert das Verschenken (Chatty Town Guard, Crystal Well), den Letter of Misinformations bzw. Marys Zwangsabwurf: „once per turn" ist trotzdem verbraucht', 'ambushVerbraucht', [[1, 0, false, false], [0, false], [2, 0, 2], [1, 150]]);
gleich('Smug Mastermind Antonia, Chaorc Rider Warg, Life-Searcher from the Cosmic Depths: die gerade auflösende Karte ist keine Handkarte und bezahlt keinen Abwurf', 'aufloesendeZahltNicht', [[0, "Bird"], [1, ""], 0, ["Life-Searcher from the Cosmic Depths", 0, 0]]);
gleich('Big Gwen Guard: mit der Landung ist Weakening Crystal sofort außer Kraft, der Hero-Effekt ist gleich benutzbar', 'gwenSofort', [0, 1, [false, false, false]]);
gleich('Big Gwen Guard: mit einem übernommenen Hero beschworen, zählt dieser für die Wahl Action oder Abwurf, nicht der eigene Hero am selben Platz', 'gwenFremd', [1, "Big Gwen Guard", true, 4]);
gleich('Wolflesia: übernommen (Treacherous Crystal) wirkt sie für ihren Kontrolleur; die Hauptaktion bleibt, einmal je Zug, zurückgegeben wirkt sie wieder für den Besitzer', 'wolflesiaFremd', [[[["Heal"]], true, false, 250, 3, true], [["Heal"]]]);
gleich('Wolflesia: angeboten wird nur, was der Server annimmt — keine Reactions; auch unter einem besiegten Hero (Entscheidung 153)', 'wolflesiaAngebot', [[[["Heal", "Energy Drain"]], true], [[["Heal", "Energy Drain"]], true]]);
gleich('Kitsune Transformation: „[B]" und „[W]" sind derselbe Name — je Name nur eine Fassung, und keine Fassung einer zurückgemischten Karte', 'kitsuneNamen', [[["Rebelliokai Kind Kitsune", "Rook of Kings [B]", "Rook of Kings [W]"], 2, true], [["Bishop of Kings [B]", "Bishop of Kings [W]", "Cute Bird"], 2, true]]);
gleich('Kirin Firebreath: bliebe nach dem Preis keine „Rebelliokai" Creature in der Ablage, ist die Karte nicht spielbar', 'kirinOhneSchlag', [[true, false, 400, 0], [false, true, 350, 1], [false, true, 350, 1]]);
gleich('Crystal Well: nach dem Umsortieren der Hand entscheidet weiter die Herkunft der einzelnen Kopie', 'wellHerkunft', [[2], ["Bird"], 1]);
gleich('Stellin: „once per turn" gilt je Zug, auch wenn sie eingefroren in den Zug gestartet ist und mitten im Zug auftaut', 'stellinTaut', [1, true, 2]);
