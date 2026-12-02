'use strict';
// Engine-direkt, Stapel/Hand/Zonen/Gold (Spielgestalter 1.12.2026: „Karten, die an der Engine vorbei irgendwas ändern, müssen unbedingt so angepasst
// werden, dass sie das nicht mehr tun, das ist eine echte Lücke im System!"): Kartenskripte und Bausteine bewegen Karten NICHT selbst durch die Arrays
// `mainDeck`, `discardPile`, `deletedPile`, `potionDeck`, `sideDeck`, `hand`, `supportZones`, `surpriseZones`, `abilityZones`, `areaZones` und schreiben
// `gold` nicht selbst — sonst laufen Ziehsperren, Such-/Hand-Zugangsfenster, Mill-/Delete-Hooks (Mystery Box, Rettung „deleted from anywhere"), der Stapel
// des permanenten Besitzers, Flüge, Logs, Zurückmisch-Sperren und die Gold-Regeln an der Engine vorbei. Wege: `legeInStapel`, `takeFromPile(Sync)`,
// `addFromPileToHand`, `deleteFromPile`, `actionMillCards` (`targetCardNames`, `deleteMode`), `actionShuffleBackToDeck`, `returnHandCardToDeck`,
// `handZugang(Sync)`, `reorderDeck`, `shuffleDeck`, `safePlaceInSupport`/`summonCreatureWithHooks`/`actionMoveCard`, `zoneEinsetzen`/`zoneEntnehmen`,
// `actionGainGold`/`actionSpendGold`/`goldErstatten` … (CARD_API.md „Engine-direkt: Stapel, Hand, Zonen, Gold").
//
// Gemeldet werden ändernde Zugriffe: `push`/`splice`/`shift`/`unshift`/`pop`/`sort`/`reverse`/`fill`/`copyWithin`, Index- oder Neuzuweisung,
// `length = …`, `delete`, beim Gold auch `+=`/`-=`/`++`/`--` — auch über einen Alias (`const deck = ps.mainDeck; deck.push(x)`,
// `const z = (ps.supportZones?.[h] || [])[s] || []; z.splice(i, 1)`). Lesen und das Anlegen leerer Behälter (`if (!ps.hand) ps.hand = []`,
// `ps.deletedPile = ps.deletedPile || []`, `= [[], [], []]`) sind kein Bewegen. Begründete Buchhaltung (CPU-/MCTS-Simulation, Was-wäre-wenn mit
// sofortigem Rücksetzen, Spiel-/Puzzle-Aufbau, Anzeige-Schnappschuss, Umsortieren einer schon von der Engine bewegten Karte, Schreiben NACH einem
// Engine-Tor) trägt `// engine-direkt-ok: <Grund>` in der Zeile oder höchstens drei Zeilen darüber.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'cards', 'effects');
const MARKE = /engine-direkt-ok:\s*\S/;

const FELD = '(?:mainDeck|discardPile|deletedPile|potionDeck|sideDeck|hand|supportZones|surpriseZones|abilityZones|areaZones|gold)';
const MUT = '(?:push|splice|shift|unshift|pop|sort|reverse|fill|copyWithin)';
const SCHREIB = '(?:\\s*(?:[-+*/|&?]?=(?![=>])|\\+\\+|--))';
const IDX = '(?:(?:\\?\\.)?\\[[^\\]]*\\])';
const LEER = '(?:\\[\\s*\\]|\\[\\s*\\[\\s*\\]\\s*(?:,\\s*\\[\\s*\\]\\s*)*\\]|\\{\\s*\\})';   // [], [[], [], []], {}
const PFAD = `[A-Za-z_$][\\w$.?\\]\\[]*\\.${FELD}${IDX}*`;   // beginnt mit einem Namen (nicht `[ps.hand, …]`)
const MUSTER = [
  new RegExp(`\\.${FELD}${IDX}*\\)*(?:\\?\\.|\\.)${MUT}\\(`),    // ps.mainDeck.push(…), ps.supportZones[h][s].splice(…)
  new RegExp(`\\.${FELD}${IDX}*${SCHREIB}`),                    // ps.hand = …, ps.supportZones[h][s] = […], ps.gold += 3
  new RegExp(`\\.${FELD}${IDX}*\\.length${SCHREIB}`),           // ps.discardPile.length = 0
  new RegExp(`(?:\\+\\+|--)\\s*${PFAD}`),                       // ++ps.gold
  new RegExp(`\\bdelete\\s+${PFAD}`),                           // delete ps.surpriseZones[h]
];

/** Kommentare durch Leerzeichen ersetzen (Zeilen bleiben erhalten; `://` in URLs bleibt). */
function ohneKommentare(src) {
  const leeren = (m) => m.replace(/[^\n]/g, ' ');
  return src
    .replace(/\/\*[\s\S]*?\*\//g, leeren)
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + leeren(m.slice(p1.length)));
}

/** Anlegen leerer Behälter entfernen: `if (!X) X = [];`, `X = X || [];`, `(X || (X = []))` → `X`. */
function ohneAnlegen(z) {
  return z
    .replace(new RegExp(`\\bif\\s*\\(\\s*!\\s*(${PFAD})\\s*\\)\\s*\\1\\s*=\\s*${LEER}\\s*;?`, 'g'), ' ')
    .replace(new RegExp(`(${PFAD})\\s*=\\s*\\1\\s*\\|\\|\\s*${LEER}`, 'g'), '$1')
    .replace(new RegExp(`(${PFAD})\\s*\\?\\?=\\s*${LEER}`, 'g'), '$1')
    .replace(new RegExp(`\\(\\s*(${PFAD})\\s*\\|\\|\\s*\\(\\s*\\1\\s*=\\s*${LEER}\\s*\\)\\s*\\)`, 'g'), '$1');
}

/** Aliasnamen: `const deck = ps.mainDeck;`, `const z = (ps.supportZones?.[h] || [])[s] || [];`, `let dp = x?.discardPile ?? [];`. */
function aliase(code) {
  const namen = new Set();
  const nachsatz = `(?:${IDX}|\\s*(?:\\|\\||\\?\\?)\\s*${LEER}|\\s*\\))*`;
  const re = new RegExp(`\\b(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*\\(*\\s*${PFAD}${nachsatz}\\s*(?=[;,\\n]|$)`, 'gm');
  let m;
  while ((m = re.exec(code))) namen.add(m[1]);
  // Zuweisung an einen schon deklarierten Namen (`deck = ps.mainDeck;`) zählt mit.
  const re2 = new RegExp(`(?:^|[;{]\\s*)([A-Za-z_$][\\w$]*)\\s*=\\s*\\(*\\s*${PFAD}${nachsatz}\\s*;`, 'gm');
  while ((m = re2.exec(code))) namen.add(m[1]);
  return [...namen];
}

function fundeIn(src) {
  const roh = src.split('\n');
  const code = ohneKommentare(src);
  const zeilen = code.split('\n');
  const al = aliase(code);
  const muster = MUSTER.slice();
  if (al.length) {
    const n = `(?:${al.map(a => a.replace(/\$/g, '\\$')).join('|')})`;
    muster.push(new RegExp(`(?<![\\w$.])${n}${IDX}*(?:\\?\\.|\\.)${MUT}\\(`));
    muster.push(new RegExp(`(?<![\\w$.])${n}${IDX}+${SCHREIB}`));
    muster.push(new RegExp(`(?<![\\w$.])${n}${IDX}*\\.length${SCHREIB}`));
  }
  const funde = [];
  zeilen.forEach((z, i) => {
    const c = ohneAnlegen(z);
    if (!muster.some(m => m.test(c))) return;
    if (roh.slice(Math.max(0, i - 3), i + 1).some(u => MARKE.test(u))) return;
    funde.push({ zeile: i + 1, text: roh[i].trim() });
  });
  return funde;
}

function skripte() {
  return fs.readdirSync(DIR).filter(f => f.endsWith('.js') && f !== '_engine.js' && /^[a-z_]/.test(f)).sort();
}

module.exports = { fundeIn, skripte, DIR };

test('Kartenskripte bewegen Karten in Stapel/Hand/Zonen und Gold nicht an der Engine vorbei (Ausnahmen mit „engine-direkt-ok: <Grund>")', () => {
  const fehler = [];
  for (const f of skripte()) {
    for (const t of fundeIn(fs.readFileSync(path.join(DIR, f), 'utf8'))) fehler.push(`cards/effects/${f}:${t.zeile}  ${t.text}`);
  }
  assert.deepEqual(fehler, [], 'Direktzugriff auf Stapel/Hand/Zonen/Gold — Engine-Weg nehmen (legeInStapel, takeFromPile, actionMillCards, deleteFromPile, '
    + 'handZugang, zoneEinsetzen/zoneEntnehmen, safePlaceInSupport, actionMoveCard, goldErstatten …) oder begründen:\n' + fehler.join('\n'));
});

test('Wächter-Selbsttest: ändernde Zugriffe (auch über Alias) werden erkannt, Lesen, Anlegen und Markierung nicht', () => {
  const probe = [
    'ps.mainDeck.push(name);',                                       // 1
    'ps.discardPile.unshift(x);',                                    // 2
    'ops.deletedPile.splice(i, 1);',                                 // 3
    'ps.hand[k] = name;',                                            // 4
    'ps.hand.length = alt;',                                         // 5
    'ps.supportZones[h][s] = [name];',                               // 6
    'gs.players[p].supportZones[h][s].push(n);',                     // 7
    'ps.gold = (ps.gold || 0) + cost;',                              // 8
    'ps.gold += 3;',                                                 // 9
    'const deck = ps.mainDeck;',                                     // 10
    'deck.shift();',                                                 // 11 (Alias)
    'const z = (ps.supportZones?.[h] || [])[s] || [];',              // 12
    'z.splice(i, 1);',                                               // 13 (Alias)
    'if (!ps.hand) ps.hand = [];',                                   // 14 Anlegen
    'ps.deletedPile = ps.deletedPile || [];',                        // 15 Anlegen
    'if (!ps.supportZones[h]) ps.supportZones[h] = [[], [], []];',   // 16 Anlegen
    'const top = ps.mainDeck.slice(0, 3);',                          // 17 Lesen (Kopie)
    'top.push(x);',                                                  // 18 Kopie, kein Alias
    'if (ps.gold >= 4) x();',                                        // 19 Lesen
    'const n = ps.hand.length;',                                     // 20 Lesen
    'x();', 'x();', 'x();',                                          // 21–23
    'ps.mainDeck.unshift(n);   // engine-direkt-ok: Test',           // 24
    '// engine-direkt-ok: Block',                                    // 25
    'ps.potionDeck.shift();',                                        // 26
    '// ps.hand.push(x) nur Kommentar',                              // 27
    'x();',                                                          // 28
    '(bps.deletedPile = bps.deletedPile || []).push(name);',         // 29 Anlegen + push
    'engine.gs.areaZones[pi].push(name);',                           // 30
    'delete ps.surpriseZones[h];',                                   // 31
    'ps.potionDeck.sort(() => 0);',                                  // 32
    'const quellen = [ps.hand, ps.mainDeck];',                       // 33 Liste, kein Alias
    'quellen.push(x);',                                              // 34
  ].join('\n');
  assert.deepEqual(fundeIn(probe).map(f => f.zeile), [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 29, 30, 31, 32]);
});
