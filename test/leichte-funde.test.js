'use strict';
// Die leichten Fehler der Pool-Prüfung vom 31.12.2026, gespielt als kleine Partien (`leichte-funde-a.spielweg.js` / `-b`, je ein eigener Prozess, gleichzeitig).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const spiele = (teil) => new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, `leichte-funde-${teil}.spielweg.js`)], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis (${teil}): ${err.slice(-1500)}` } }); });
});
const laeufe = Promise.all([spiele('a'), spiele('b')]).then(([a, b]) => ({ ...a, ...b }));
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('die Hilfsprozesse liefern ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Calm Diatribe: das Abzeichen endet auch ohne Action Phase', 'calm', [true, []]);
gleich('Definitely not Andras: „other Heroes you control“ zählt nach Kontrolle', 'andras', [true, false]);
gleich('Jenny nimmt die Support-Ability eines dauerhaft übernommenen Heroes', 'jenny', [true, ['Quick Attack', 'Fighting', 'Quick Attack'], '']);
gleich('Bakhm auf der Gegenseite: Surprise-Creatures kommen in SEINE Support Zones', 'bakhm', [true, true, 'Jumper Spider']);
gleich('Rick mit Lyta geliehen: das Opfer kehrt im nächsten eigenen Zug zurück', 'rick', [true, 0, 0, true]);
gleich('Pharaoh unter Lyta kann sich nicht selbst opfern', 'pharaoh', [['hero-1-0', 'hero-1-1', 'hero-1-2'], 0]);
gleich('Madame Guillotine und Zwei: die geliehene Ability kehrt zu ihrem Besitzer zurück', 'guillotineZwei', [[0, 1], [0, 1], [0, 2]]);
gleich('Dajan + Cool Cheese: für 0 Gold gespielt kostet die Verdopplung nichts', 'cheese', [true, false]);
gleich('Cloudy Slime bietet nur Creatures an, die irgendwo liegen dürfen', 'cloudy', [['Great Immortal Hydra', false], ['Guardian Beast Hou', false], ['Bird', true]]);
gleich('Cute Cat mahlt auch über Guardian Beast Yang und Crum, beim Beschwören genau einmal', 'cuteCat', [4, 4, 4]);
gleich('Lawn Gnome nennt die wirksame Stufe', 'gnom', [2, true]);
gleich('Pavi und Slippery Polar beschwören auch Reaction-Creatures', 'reaktionsCreature', [true, 'Wendy, the Shy Girl', ['Wendy, the Shy Girl']]);
gleich('Shroomasaurs Zusatzname zählt für Rook of Kings [W] und Trident Spirit', 'zusatzname', [true, false, true]);
gleich('Divine Gift of The Light antwortet nicht auf das Call for Help, das sie gelegt hat', 'light', [1, 0, true]);
gleich('Butterfly Cloud über Love Shot sperrt nicht den eigenen Wirker aus', 'butterfly', [true, []]);
gleich('Magic Mirror räumt die Kopie weg, nicht die eigene Karte', 'mirror', [true, true, []]);
gleich('Curse of Aging: der einzige ungetroffene Hero ist auch unsichtbar wählbar', 'aging', [['1-0'], true]);
gleich('The Master’s Orders: die Kontrolle endet mit dem Tod des Wirts', 'orders', [0, 0, null, true, 3]);
gleich('Ida kann Tier 2 - Flare nicht spielen', 'flare', [false, true]);
gleich('Supply Chain und Voice in your Head ziehen nie über 7', 'bisSieben', [[7, 0], [7, 0]]);
gleich('Crown of The Emperor negiert auch White Sacrificial Bull und Divine Gift of Coolness', 'crown', [true, true, true]);
gleich('Talismane mit „only control 1“: die zweite Kopie darf an einen gegnerischen Hero, nicht an einen eigenen', 'zweiteKopie', [[true, false, false], [true, false, false], [true, false, false]]);
gleich('Scales of Justice bietet nur an, was danach wirklich geht, und setzt Shield of Wisdom', 'scales', [[false, false, []], [false, false, []], [true, true, []], [true, true, ['Shield of Wisdom']]]);
gleich('Reins of The Chariot zählt die von Xalibur mitgenommene Ability in jeder Reihenfolge', 'reins', [[2, 0], [2, 0]]);
