'use strict';
// Wächter (Spielgestalter 1.12.2026: „Karten, die an der Engine vorbei irgendwas ändern, müssen unbedingt so angepasst werden, dass sie das nicht mehr tun"):
// Kartenskripte und gemeinsame Bausteine schreiben HP/Max-HP von Helden und Kreaturen und die ATK von Helden NICHT selbst, sondern über die Engine-Tore
// (`actionSetHeroHp`, `actionSetCreatureHp`, `actionHeroHpKosten`, `actionAtkAura`, `actionDealDamage`, `actionHealHero`, `increaseMaxHp`, `actionPermAtk` …,
// siehe CARD_API.md „Engine-Tore für Direktwerte") — sonst greifen Golden Apple & Co., Immunitäten, Resistance und das Kreaturen-Schutzfenster nicht.
// Begründete Buchhaltung (Startwerte einer frisch beschworenen eigenen Kreatur, Zurücksetzen, CPU-Simulation, Schreiben NACH einem Engine-Tor …) bleibt direkt
// und trägt in derselben oder der Zeile darüber `// engine-direkt-ok: <Grund>`.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const EFFEKTE = path.join(__dirname, '..', 'cards', 'effects');
const MARKE = /engine-direkt-ok:\s*\S/;

/** Kommentare durch Leerzeichen ersetzen (Zeilen bleiben erhalten; `://` in URLs bleibt). */
function ohneKommentare(src) {
  const leeren = (m) => m.replace(/[^\n]/g, ' ');
  return src
    .replace(/\/\*[\s\S]*?\*\//g, leeren)
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + leeren(m.slice(p1.length)));
}

const FELD = '(?:hp|maxHp|currentHp|atk|baseAtk)';
const SCHREIBEN = new RegExp(
  `\\.${FELD}\\s*(?:[-+*/]?=(?!=)|\\+\\+|--)`       // x.hp = …, x.maxHp -= …, x.atk++ …
  + `|(?:\\+\\+|--)\\s*[\\w$.\\]\\[]*\\.${FELD}\\b`  // ++x.hp
  // Nachtrag 2.12.2026 — Formen, die nicht `.hp =` heißen (ein Alias des Objekts, `const h = hero; h.hp = …`, fängt schon die erste Zeile):
  + `|\\[\\s*['"\`]${FELD}['"\`]\\s*\\]\\s*(?:[-+*/]?=(?!=)|\\+\\+|--)`                       // x['hp'] = …
  + `|\\bObject\\.assign\\(\\s*(?!\\{)[^,()]+,\\s*\\{[^}]*\\b${FELD}\\s*:`                            // Object.assign(hero, { hp: … })
  + `|\\[[^\\]=]*\\.${FELD}\\b[^\\]=]*\\]\\s*=(?![=>])`                                        // [a.hp, b.hp] = [b.hp, a.hp] (Tausch per Destructuring)
  + `|\\(\\s*\\{[^}]*:\\s*[\\w$.?\\]\\[]+\\.${FELD}\\b[^}]*\\}\\s*=(?![=>])`                    // ({ hp: hero.hp } = quelle)
  + '|\\b_applyHeroAtkDelta\\s*\\(');                 // ATK-Trichter ohne Tor (`actionAtkAura`/`actionPermAtk` statt dessen)

/** Fundstellen ohne Marke in einem Quelltext: [{ zeile, text }]. */
function pruefeQuelle(src) {
  const roh = src.split('\n');
  const code = ohneKommentare(src).split('\n');
  const out = [];
  code.forEach((z, i) => {
    if (!SCHREIBEN.test(z)) return;
    if (MARKE.test(roh[i]) || (i > 0 && MARKE.test(roh[i - 1]))) return;
    out.push({ zeile: i + 1, text: roh[i].trim() });
  });
  return out;
}

function dateien() {
  return fs.readdirSync(EFFEKTE).filter(f => f.endsWith('.js') && f !== '_engine.js' && (/^[a-z]/.test(f) || f.startsWith('_'))).sort();
}

test('Kartenskripte und Bausteine schreiben HP/Max-HP/ATK nicht an der Engine vorbei (sonst `// engine-direkt-ok: <Grund>`)', () => {
  const fehler = [];
  for (const f of dateien()) {
    for (const { zeile, text } of pruefeQuelle(fs.readFileSync(path.join(EFFEKTE, f), 'utf8'))) fehler.push(`cards/effects/${f}:${zeile}: ${text}`);
  }
  assert.deepEqual(fehler, [], 'Direktschreiber ohne Engine-Tor (Engine-Weg nehmen oder begründen):\n' + fehler.join('\n'));
});

test('Wächter-Selbsttest: Direktschreiber werden gemeldet, markierte und Lesezugriffe nicht', () => {
  const src = [
    'hero.hp = 1;',
    'inst.counters.currentHp -= 10;',
    'target.maxHp = 1;',
    'if (hero.hp === 0) return;',
    'const maxHp = hero.maxHp || 400;',
    'engine._applyHeroAtkDelta(hero, 0, 1, 20);',
    'hero.atk++;',
    'inst.counters.maxHp = 1;   // engine-direkt-ok: Startwerte der frisch beschworenen Kreatur',
    '// engine-direkt-ok: CPU-Simulation, wird sofort zurückgesetzt',
    'h.hp = 0;',
    '// hero.hp = 5; (nur Kommentar)',
    'await engine.actionSetHeroHp(hero, { hp: 1 }, { sourceOwner: pi });',
    'const h2 = hero; h2.hp = 5;',                          // 13 Alias des Helden
    'hero["maxHp"] = 10;',                                  // 14
    'Object.assign(hero, { hp: 1, atk: 0 });',              // 15
    '[a.hp, b.hp] = [b.hp, a.hp];',                         // 16 Tausch
    '({ hp: inst.counters.currentHp } = neu);',             // 17
    'const { hp, maxHp } = hero;',                          // 18 Lesen per Destructuring
    'const werte = [a.hp, b.hp];',                          // 19 Lesen
    'const k = Object.assign({}, { hp: 1 });',              // 20 frisches Objekt
  ].join('\n');
  assert.deepEqual(pruefeQuelle(src).map(f => f.zeile), [1, 2, 3, 6, 7, 13, 14, 15, 16, 17]);
});
