'use strict';
// ════════════════════════════════════════════════════════════════
//  WÄCHTER: JEDER EFFEKT, DER ALS ATTACK ODER SPELL GILT, DEFINIERT EIN LEVEL  (Spielgestalter 4.12.2026)
//
//  „Jeder Effekt, der als Attack oder Spell gilt, muss immer auch ein Level definieren. Für Hero Effekte ist das das Level der
//   zugehörigen Ability, sonst, wenn nichts anderes angegeben ist, ist es 0."
//
//  Ein Effekt „gilt als Attack/Spell" (Heldeneffekt, Gegenstand, Trank, Kreatur …), wenn er eine Attack-/Spell-Kette meldet
//  (`engine.alsAttackKette` / `alsSpellKette`) oder seine Zielwahl/Treffer mit Schadensart `attack`/`spell` fährt, ohne selbst eine
//  Attack-/Spell-KARTE zu sein. Damit Reaktionen mit Stufen-Bedingung (Glass Wall, Test Flight, Escape Device, Accidental Dodge, Anti Magic …)
//  die Quelle lesen können, trägt sein Skript die Deklaration `treatedAsAttack` bzw. `treatedAsSpell`:
//    • Heldeneffekt (Hero / Ascended Hero): Level = Ability-Level DES Helden — `treatedAsAttack: { ability: 'Fighting' }`,
//      `treatedAsSpell: { school: '<Schule des Spells>' }` (z. B. Destruction Magic). Keine feste Zahl.
//    • sonstige Effekte (Gegenstand, Trank, Kreatur): ebenfalls `{ ability }`/`{ school }` (Level des handelnden Helden), oder — wenn
//      der Text nichts anderes sagt — ausdrücklich `{ level: 0 }`.
//
//  Zwei Prüfungen:
//    1. DEKLARATION: jede Deklaration `treatedAsAttack`/`treatedAsSpell` an einem Kartenskript nennt ein Level (`ability`/`school`/`level`);
//       bei Heldenkarten muss es die Ability sein (Attack → Fighting, Spell → eine Magieschule).
//    2. VOLLSTÄNDIGKEIT: Skripte von Karten, die selbst KEINE Attack-/Spell-Karte sind und eine Attack-/Spell-Kette melden bzw. mit
//       Schadensart attack/spell treffen, tragen die Deklaration (Quellobjekte mit Stempel `treatedAsAttack: …` zählen als Deklaration).
//
//  Aufruf:  node scripts/checks/check-treated-as-level.js          Exit 1 = Verstoß
//  Als Modul: require('./check-treated-as-level').pruefe({ karten, ladeSkript })
// ════════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const DIR = path.join(ROOT, 'cards', 'effects');

const MAGIESCHULEN = ['Destruction Magic', 'Decay Magic', 'Support Magic', 'Summoning Magic', 'Magic Arts'];

// Spielwiese: Quelltext-Muster „dieser Effekt meldet eine Attack-/Spell-Kette"
const KETTE = /\b(alsAttackKette|alsSpellKette)\s*\(/;
// Zielwahl/Treffer mit Schadensart attack|spell (heldenEffektZielwahl-Konfig oder actionDeal…(…, 'attack'))
const SCHADENSART = /(heldenEffektZielwahl\s*\([\s\S]{0,900}?damageType\s*:\s*['"](?:attack|spell)['"])|(actionDeal(?:Creature)?Damage\s*\([^;]{0,200},\s*['"](?:attack|spell)['"])/;

function dateiFuer(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.js';
}

function ladeSkriptStandard(name) {
  const datei = path.join(DIR, dateiFuer(name));
  if (!fs.existsSync(datei)) return undefined;
  let modul; try { modul = require(datei); } catch { modul = undefined; }
  return { modul, quelle: fs.readFileSync(datei, 'utf8') };
}

/** Quelltext ohne Kommentare (Kommentare nennen die Muster nur zur Erklärung). */
const ohneKommentare = (q) => String(q).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

const istHeld = (karte) => /Hero/.test(String(karte.cardType || ''));
const istAttackOderSpellKarte = (karte) => /\b(Attack|Spell)\b/.test(String(karte.cardType || ''));

/** Nennt die Deklaration ein Level? → `null` = in Ordnung, sonst die Begründung. */
function pruefeDeklaration(art, decl, heldenkarte) {
  if (!decl || typeof decl !== 'object') return `${art} ist keine Deklaration (Objekt mit Level erwartet)`;
  const hatLevel = Object.getOwnPropertyDescriptor(decl, 'level') != null && Number.isFinite(decl.level);
  const faehigkeit = art === 'treatedAsAttack' ? (decl.ability || decl.school) : (decl.school || decl.ability);
  if (heldenkarte) {
    if (!faehigkeit) return `${art} einer Heldenkarte braucht die Ability: ${art === 'treatedAsAttack' ? "{ ability: 'Fighting' }" : "{ school: '<Magieschule>' }"} (Level der zugehörigen Ability, keine feste Zahl)`;
    if (art === 'treatedAsAttack' && faehigkeit !== 'Fighting') return `treatedAsAttack einer Heldenkarte nutzt Fighting (statt „${faehigkeit}")`;
    if (art === 'treatedAsSpell' && !MAGIESCHULEN.includes(faehigkeit)) return `treatedAsSpell nennt keine bekannte Magieschule („${faehigkeit}")`;
    return null;
  }
  if (!faehigkeit && !hatLevel) return `${art} nennt kein Level — ${art === 'treatedAsAttack' ? "{ ability: 'Fighting' }" : "{ school: '…' }"} oder ausdrücklich { level: 0 }`;
  if (faehigkeit && art === 'treatedAsSpell' && !MAGIESCHULEN.includes(faehigkeit)) return `treatedAsSpell nennt keine bekannte Magieschule („${faehigkeit}")`;
  return null;
}

/**
 * @param {{ karten: object[], ladeSkript?: (name:string)=>({modul?:object, quelle:string})|undefined }} o
 * @returns {{ verstoesse: string[], gepruefte: string[] }}
 */
function pruefe({ karten, ladeSkript = ladeSkriptStandard }) {
  const verstoesse = [], gepruefte = [];
  for (const karte of karten) {
    const s = ladeSkript(karte.name);
    if (!s) continue;
    const { modul = {} } = s;
    const quelle = ohneKommentare(s.quelle || '');
    const held = istHeld(karte);
    for (const art of ['treatedAsAttack', 'treatedAsSpell']) {
      if (modul[art] === undefined) continue;
      gepruefte.push(karte.name);
      const grund = pruefeDeklaration(art, modul[art], held);
      if (grund) verstoesse.push(`${karte.name}: ${grund}`);
    }
    if (istAttackOderSpellKarte(karte)) continue;               // echte Karten haben ihre gedruckte Stufe
    const meldetKette = KETTE.test(quelle) || SCHADENSART.test(quelle);
    if (!meldetKette) continue;
    const spell = /alsSpellKette\s*\(|damageType\s*:\s*['"]spell['"]/.test(quelle);
    const attack = /alsAttackKette\s*\(|damageType\s*:\s*['"]attack['"]|actionDeal(?:Creature)?Damage\s*\([^;]{0,200},\s*['"]attack['"]/.test(quelle);
    // Stempel (`treatedAsAttack: engine.heldenAngriffStempel(…)`) am Quellobjekt zählt wie die Deklaration.
    const traegtAttack = modul.treatedAsAttack !== undefined || /treatedAsAttack\s*:/.test(quelle);
    const traegtSpell = modul.treatedAsSpell !== undefined || /treatedAsSpell\s*:/.test(quelle);
    if (attack && !traegtAttack) verstoesse.push(`${karte.name}: meldet eine Attack, deklariert aber kein treatedAsAttack (Level)`);
    if (spell && !traegtSpell) verstoesse.push(`${karte.name}: meldet einen Spell, deklariert aber kein treatedAsSpell (Level)`);
  }
  return { verstoesse, gepruefte };
}

module.exports = { pruefe, pruefeDeklaration, MAGIESCHULEN };

if (require.main === module) {
  const cards = require('../../data/cards.json');
  const karten = Array.isArray(cards) ? cards : Object.values(cards);
  const r = pruefe({ karten });
  if (r.verstoesse.length) { console.error('Effekte, die als Attack/Spell gelten, ohne Level:\n  ' + r.verstoesse.join('\n  ')); process.exit(1); }
  console.log(`OK — ${r.gepruefte.length} Deklaration(en) geprüft.`);
}
