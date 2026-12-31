'use strict';
// Die mittleren Fehler der Pool-Prüfung vom 31.12.2026, gespielt als kleine Partien (`mittlere-funde-a.spielweg.js` / `-b`, je ein eigener Prozess, gleichzeitig).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawn } = require('node:child_process');

const spiele = (teil) => new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, `mittlere-funde-${teil}.spielweg.js`)], { env: { ...process.env, PP_ST_SIM: '1' }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis (${teil}): ${err.slice(-1500)}` } }); });
});
const laeufe = Promise.all([spiele('a'), spiele('b')]).then(([a, b]) => ({ ...a, ...b }));
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('die Hilfsprozesse liefern ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
// [Bird darf während der Gestalt dazu?, Hero danach, Bird danach auf den Platz des Bird?]
gleich('Shapeshifter als Alice: das Teilen der Zone endet mit der Gestalt', 'aliceGestalt', [true, '???', false]);
gleich('Hot Skull Potato auf Hulijing explodiert, statt unsichtbar in eine Zone des Gegners zu gehen', 'kartoffel', [0, true]);
gleich('Shapeshifter: Kasperov [B] und [W] sind derselbe Name (kontrolliert, schon benutzt)', 'kasperov', [false, false, true]);
gleich('Eine über Dangerous Knowledge gelernte Hero-Reaktion (Key) nennt sich beim Namen und wirkt wie die gedruckte', 'gelernterKey', [[1, 10], [1, 10]]);
gleich('Night als Gestalt: der spätere Aufstieg bekommt die gedruckten HP', 'nightGestalt', [true, true]);
gleich('Gestalt + Teleport: die angelegte Karte bleibt nicht am alten Platz liegen', 'gestaltTeleport', ['???', '', true]);
gleich("Rha'Bi und Rick lösen ihre Zusage auch nach dem Ende der Gestalt ein; stirbt der Hero vorher, wird Rha'Bis Beute gelöscht", 'nachlauf', [[1, 0, 0], [0, 1, 0], [0, '???', true]]);
gleich('Zwei: eine vom Brett genommene Leihgabe geht als echte Karte zu ihrem Besitzer, genau einmal', 'zweiAbgang', ['Fire Bomb', 'Tengu Windstorm', 'Divine Gift of Forgetting', 'Initiation Ritual'].map(k => [k, 1, 1, false]));
gleich('Molinda: ein von Resistance abgefangener Versuch verbraucht den Effekt für den Zug', 'molinda', [true, false, false]);
gleich('Teleport: Resistance-Zähler, Toras-Bonus, Lytas Ziel und zweite Actions ziehen mit dem Hero um', 'teleport', { resistance: ['burned'], toras: 0, lyta: { owner: 1, heroIdx: 1 }, zweite: [[true, true], [true, true]] });
gleich('Handstufen: Sids Rabatt überlebt Corelings eigenen, befristete Rabatte nehmen dauerhafte nicht mit, die Hero-Bindung gilt nur für ihren Anteil', 'handstufen', [true, true, [true, 0, 2], [true, 0, 2], [true, true]]);
gleich('Loyal Bone Dog und Trial of Coolness: die Creature kehrt unter dem übernommenen Hero zu ihrem Kontrolleur zurück', 'wiederbelebt', [['Loyal Rottweiler', 0], ['Loyal Rottweiler', 0]]);
gleich('Abwurfkosten gelten als bezahlt, auch wenn der Abwurf Karten auf die Hand bringt (Plant Golem, Backup Bakus)', 'abwurfKosten', ['', true]);
gleich('Tamed Hell Fox löst über Loving Puppet Pavi aus', 'effektBeschwoerung', true);

gleich('Exorcism mit geliehenem Hero: seine Support Magic zählt', 'exorcism', true);
// [Water Golem gelöscht?, Crushing Defeat angeboten?, Handkarten]
gleich('Detection: eine offene Surprise-Creature geht den normalen Weg vom Brett', 'detection', [[true, false, 3], [false, true, 3]]);
gleich('Acid Rain straft nicht den Spell, der sie gelegt hat, den nächsten schon', 'acidRain', [['Acid Rain', 0, true], ['Acid Rain', 0, true]]);
gleich('Guardian und Barrier of Undying werden auch angeboten, wenn der einzige Wirker im selben Schlag fällt', 'sterbenderWirker', [true, true]);
gleich('Point-Blank Annihilation besiegt die Creatures des Gegners, der Nutzer fällt danach trotzdem', 'pointBlank', [['Elven Archer', true, 0, 0], ['Elven Archer', false, 0, 2], ['Dragolfin', true, 0, 0]]);
gleich("Medusa's Curse schützt nur, solange das Ziel Stunned ist", 'medusa', [0, 100]);
gleich('Missing People und Goldify sind ohne wählbares Ziel gesperrt und kosten nichts', 'ohneZiel', [['Missing People', true, false, 0], ['Missing People', false, true, 0], ['Goldify', true, false, 0], ['Goldify', false, true, 1]]);
gleich('Tiered Spells werden nie als geschenkte Zusatzaktion gewirkt', 'tierZusatz', [false, false, false, [true, true, true]]);
gleich('Tier 3 - Inferno mit Ida trifft höchstens 1 Ziel', 'idaInferno', [[0, 0, 0], [150, 0, 0]]);
gleich('Tier 3 - Plague öffnet die „hit by a Spell"-Fenster', 'plague', [[false, true], [true, false]]);
// je Szene [aktiviert?, vorher, negiert, nächster Zug], je Bild [ATK, HP, Fighting-Stufe, Karten im Support, Karten in der Ability Zone]
const F3 = 'Fighting+Fighting+Fighting';
gleich('Crown: Ability-Stapel im Support ganz negiert, Xalibur wirft nichts ab, Performance schadet nicht noch einmal', 'krone', [
  ...[1, 2].map(() => [true, [40, 400, 3, F3, 0], [40, 400, 0, F3, 0], [80, 400, 3, F3, 0]]), [true, [40, 400, 2, '', 2], [40, 400, 0, '', 2], [60, 400, 2, '', 2]]]);
gleich('Single Hero: die äußeren Spalten gibt es nicht', 'singleHero', [false, [1], [0, 1, 2]]);
gleich('Scales: behaltener Edelstein bleibt, Abbruch führt zurück in die Main Phase, geteilte Zonen werden angeboten', 'scales', { gem: [true, true, false], abbruch: [2, true, true], danach: [4, true], geteilt: [[0, 1]] });
gleich('Mask und Cap schicken aus Darions Zone so viele Karten, wie sie sagen', 'darion', [6, 2]);
gleich('Artifact Creatures teilen sich bei Alice die Zone auch aus der Hand', 'robird', [[true, 'Robird+Robird'], [false, 'Robird']]);
