'use strict';
// ════════════════════════════════════════════════════════════════
//  WÄCHTER: STUFEN-REGEL (Spielgestalter 16.12.2026)
//
//  „Jeder Spell hat ein originales und ein aktuelles Level. Das aktuelle beginnt beim originalen, wird aber durch Effekte wie Castle of the
//   Light Brigade moduliert. Effekte, die nicht (wie Bartas) ‚original level' sagen, schauen IMMER aufs aktuelle."
//
//  Darum liest ein Kartenskript die Stufe einer Karte, die ein Spell sein kann, nie roh aus `cd.level`, sondern
//      engine.aktuelleStufe(cd, pi, { handIdx | pileSide | heroIdx | inst })     — Normalfall
//      engine.originalStufe(cd)                                                    — nur wenn der Kartentext „original level" sagt
//  (Spell im Flug/Reaktionsfenster: `engine.spellStufeImFlug`, gerade gewirkter Spell: `engine.gewirkteSpellStufe`).
//
//  GEPRÜFT: Anzahl der rohen `….level`-Lesungen je Skript unter `cards/effects/` (ohne Kommentare, ohne Zeilen mit `stufe-ok`) gegen die Grundlinie
//  `spell-level-baseline.json`. Die Grundlinie enthält nur Lesungen, die KEINE Spell-Stufe meinen (Kreaturen, Abilities, Zähler, Anzeige, CPU-Bewertung).
//  Eine NEUE Lesung schlägt fehl: erst `aktuelleStufe`/`originalStufe` nehmen; meint die Zeile wirklich etwas anderes (Kreatur, Ability, Zähler),
//  die Zeile mit `// stufe-ok: <Grund>` markieren (oder die Grundlinie bewusst per `--write` erneuern).
//
//  Aufruf:  node scripts/checks/check-spell-level.js [--write]      Exit 1 = Verstoß
// ════════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', '..', 'cards', 'effects');
const BASIS = path.join(__dirname, 'spell-level-baseline.json');
// Keine Ausnahmen: Engine, KI (_cpu, _deck-profile) und Messwerkzeuge zählen mit (Spielgestalter 16.12.: KI-Bewertungen müssen der Regel folgen).
const AUSGENOMMEN = new Set([]);   // keine Ausnahme: auch Engine, KI und Messwerkzeuge folgen der Regel (KI-Bewertungen rechnen mit der AKTUELLEN Stufe)

function ohneKommentare(zeile) {
  return zeile.replace(/\/\*.*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/, '$1');
}

function zaehle() {
  const out = {};
  for (const datei of fs.readdirSync(DIR).sort()) {
    if (!datei.endsWith('.js') || AUSGENOMMEN.has(datei)) continue;
    let n = 0;
    for (const roh of fs.readFileSync(path.join(DIR, datei), 'utf8').split('\n')) {
      if (/stufe-ok/.test(roh)) continue;
      if (/^\s*(\/\/|\*|\/\*)/.test(roh)) continue;
      if (/\.level\b/.test(ohneKommentare(roh))) n++;
    }
    if (n) out[datei] = n;
  }
  return out;
}

function pruefe() {
  const ist = zaehle();
  const basis = fs.existsSync(BASIS) ? JSON.parse(fs.readFileSync(BASIS, 'utf8')) : {};
  const fehler = [];
  for (const [datei, n] of Object.entries(ist)) {
    const erlaubt = basis[datei] || 0;
    if (n > erlaubt) fehler.push(`${datei}: ${n} rohe „.level"-Lesungen (Grundlinie ${erlaubt})`);
  }
  return { ist, fehler };
}

if (require.main === module) {
  if (process.argv.includes('--write')) {
    fs.writeFileSync(BASIS, JSON.stringify(zaehle(), null, 1) + '\n', 'utf8');
    console.log('[check-spell-level] Grundlinie geschrieben.');
    process.exit(0);
  }
  const { fehler } = pruefe();
  if (!fehler.length) { console.log('[check-spell-level] OK — keine neue rohe Stufen-Lesung.'); process.exit(0); }
  console.log('[check-spell-level] NEUE rohe Stufen-Lesung(en):\n  ' + fehler.join('\n  '));
  console.log('\nStufe eines Spells: engine.aktuelleStufe(cd, pi, opts) (oder engine.originalStufe(cd), wenn der Kartentext „original level" sagt). Meint die Zeile keinen Spell: Zeile mit `// stufe-ok: <Grund>` markieren.');
  process.exit(1);
}
module.exports = { pruefe, zaehle };
