'use strict';
// Engine-direkt, Kreatur-Zustände (Spielgestalter 1.12.2026: „Karten, die an der Engine vorbei irgendwas ändern, müssen unbedingt so angepasst werden,
// dass sie das nicht mehr tun"): Kartenskripte und Bausteine schreiben Status und Wirkungen an KREATUREN nicht selbst in `inst.counters`, sondern über die
// Engine — `applyCreatureStatus`, `actionRemoveCreatureStatus`, `cleanseCreatureStatusesGefragt`, `actionNegateCreature`, `actionAddCreatureBuff`/
// `actionRemoveCreatureBuff`, `actionStatusVerlaengern`, `actionKreaturWirkung` (Tor `kreaturWertGesperrt`: „unaffected by …", gegnerische Effekt-Immunität,
// Schutzfenster). Dasselbe gilt für Felder INNERHALB eines Heldenstatus (`statuses.frozen.duration = …`, `statuses.burned.permanent = …`).
//
// Geprüft werden nur Status- und Wirkungsfelder (Liste `FELD` unten), nicht jeder `counters`-Schreiber: eigene Zähler, Merker und Limits einer Karte
// (`_hopt…`, `summonedTurn`, Stufen, Bomb Counter …) sind Buchhaltung und bleiben ohne Markierung. Dazu dynamische Schlüssel (`counters[name] = …`, ein
// Status kann darin stecken) und `Object.assign(…counters, …)`. Begründete Ausnahmen (Selbstwirkung, laufende Aura der eigenen Karte, Begleitmarke NACH
// einem Engine-Tor, frische Instanz, Aufräumen/Ablauf) tragen `// engine-direkt-ok: <Grund>` in der Zeile oder höchstens drei Zeilen darüber.
// Doku: cards/effects/CARD_API.md, „Engine-direkt: Kreatur-Zustände".
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'cards', 'effects');
const MARKE = /engine-direkt-ok:\s*\S/;

// Katalogstatus (STATUS_EFFECTS in _hooks.js) samt Begleitzählern, Immunitäts-/Schutzmarken und Ziel-/Spott-Marken, die die Engine als Wirkung liest.
const STATUS = [
  'frozen', 'stunned', 'negated', 'burned', 'poisoned', 'bleeding', 'nulled', 'bound', 'blinded', 'blinded_hit', 'webbed', 'magic_silenced',
  'frightened', 'active_locked', 'berserked', 'ordered', 'polymorphed', 'shrunk', 'pranked', 'cursed', 'aged', 'mind_controlled', 'soul_transmitted',
  'immune', 'shielded', 'damage_proof', 'cloudy', 'submerged', 'negative_status_immune', 'medusa_petrified', 'golden_wings', 'damage_immune',
  'magic_immune', 'disrupted',
].join('|');
const BEGLEIT = '(?:Duration|Unhealable|AppliedBy\\w*|AppliedTurn|Stacks|Cleansable|UntilDamaged|Permanent|SourceBound|Hard)?';
const FELD = `(?:(?:${STATUS})${BEGLEIT}|poisonStacks|(?:burn|poison)(?:Permanent|AppliedBy)|\\w*_immune|_\\w*Immune|untargetable\\w*|softUntargetable\\w*|forcesTargeting\\w*|immovable`
  + '|_petrified|negated_placement|sirenLinked|_controlLocked|_effectLockedTurn|_monkeeShieldUntilTurn|_oneShotDmgShields|buffs)';
const SCHREIB = '(?:\\s*(?:[-+*/|&?]?=(?![=>])|\\+\\+|--))';
const DYN = '(?![A-Z_][A-Z0-9_]*\\])(?![A-Za-z_$][\\w$]*\\.[A-Z_][A-Z0-9_]*\\])(?![\'"`])[^\\]]+';   // kein KONSTANTER Schlüssel (KEY, P.PLAN, 'x')
const MUSTER = [
  new RegExp(`\\bcounters(?:\\?\\.|\\.)${FELD}\\b${SCHREIB}`),                       // counters.frozen = … / counters.frozenDuration += …
  new RegExp(`\\bdelete\\s+[^;]*?\\bcounters(?:\\?\\.|\\.)${FELD}\\b`),               // delete inst.counters.negated
  new RegExp(`\\bcounters(?:\\?\\.)?\\[['"\`]${FELD}['"\`]\\]${SCHREIB}`),           // counters['frozen'] = …
  new RegExp(`\\bcounters(?:\\?\\.)?\\[${DYN}\\]${SCHREIB}`),                         // counters[name] = … (dynamischer Schlüssel)
  new RegExp(`\\bdelete\\s+[^;]*?\\bcounters(?:\\?\\.)?\\[${DYN}\\]`),                // delete counters[name]
  /\bObject\.assign\(\s*[\w$.?]*\bcounters\s*,/,                                     // Object.assign(inst.counters, …)
  new RegExp(`\\bstatuses(?:\\?\\.|\\.)[A-Za-z_$][\\w$]*(?:\\?\\.|\\.)[A-Za-z_$][\\w$]*${SCHREIB}`),   // statuses.frozen.duration = … (Feld im Heldenstatus)
  // Nachtrag 2.12.2026: die UNGESPERRTEN Engine-Kerne — Kartenwirkungen nehmen `cleanseCreatureStatusesGefragt` / `actionRemoveCreatureStatus`
  // (Tor „unaffected by …", Schutzfenster); nur Selbstwirkung/Buchhaltung bleibt mit Markierung beim synchronen Kern.
  /\bcleanseCreatureStatuses\s*\(/,
  /\b_kreaturStatusLoeschen\s*\(/,
];
// Leere Tasche anlegen (`counters.buffs = counters.buffs || {}`) ist kein Schreiben einer Wirkung.
const TASCHE = /\bbuffs\s*=\s*(?:\{\s*\}|[\w$.?]*\bbuffs\s*\|\|\s*\{\s*\})\s*;?/g;

/** Kommentare durch Leerzeichen ersetzen (Zeilen bleiben erhalten; `://` in URLs bleibt). */
function ohneKommentare(src) {
  const leeren = (m) => m.replace(/[^\n]/g, ' ');
  return src
    .replace(/\/\*[\s\S]*?\*\//g, leeren)
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + leeren(m.slice(p1.length)));
}

/** Aliasnamen für eine counters-Tasche: `const c = inst.counters;`, `const c = x?.counters || {};`, `const c = inst.counters || (inst.counters = {});`. */
function aliase(code) {
  const namen = new Set();
  const re = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*[\w$.?\]\[]*\bcounters\b(?!\s*(?:\.|\?\.|\[))/g;
  let m;
  while ((m = re.exec(code))) namen.add(m[1]);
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
    muster.push(new RegExp(`(?<![\\w$.])${n}(?:\\?\\.|\\.)${FELD}\\b${SCHREIB}`));
    muster.push(new RegExp(`\\bdelete\\s+${n}(?:\\?\\.|\\.)${FELD}\\b`));
  }
  const funde = [];
  zeilen.forEach((z, i) => {
    const c = z.replace(TASCHE, ' ');
    if (!muster.some(m => m.test(c))) return;
    if (roh.slice(Math.max(0, i - 3), i + 1).some(u => MARKE.test(u))) return;
    funde.push({ zeile: i + 1, text: roh[i].trim() });
  });
  return funde;
}

function skripte() {
  return fs.readdirSync(DIR).filter(f => f.endsWith('.js') && f !== '_engine.js' && /^[a-z_]/.test(f)).sort();
}

test('Kartenskripte schreiben Kreatur-Status/-Wirkungen nicht an der Engine vorbei (Ausnahmen mit „engine-direkt-ok: <Grund>")', () => {
  const fehler = [];
  for (const f of skripte()) {
    for (const t of fundeIn(fs.readFileSync(path.join(DIR, f), 'utf8'))) fehler.push(`cards/effects/${f}:${t.zeile}  ${t.text}`);
  }
  assert.deepEqual(fehler, [], 'Direktzugriff auf Status-/Wirkungsfelder einer Kreatur — Engine-Weg nehmen (applyCreatureStatus, actionRemoveCreatureStatus, '
    + 'actionStatusVerlaengern, actionKreaturWirkung …) oder begründen:\n' + fehler.join('\n'));
});

test('Wächter-Selbsttest: Status-/Wirkungsfelder werden erkannt, Buchhaltung, Lesen und Markierung nicht', () => {
  const probe = [
    'delete inst.counters.frozen;',                                 // 1
    'target.cardInstance.counters.sirenLinked = 1;',                // 2
    'inst.counters[sName] = 1;',                                    // 3
    'c.counters.frozenDuration = (c.counters.frozenDuration || 1) + 2;', // 4
    'inst.counters.untargetable_all = 1;',                          // 5
    'Object.assign(inst.counters, { negated: 1 });',                // 6
    'hero.statuses.frozen.duration = cur + 1;',                     // 7
    'const k = inst.counters;',                                     // 8
    'k.negated = 1;',                                               // 9  (Alias)
    'delete k.frozen;',                                             // 10 (Alias)
    'inst.counters._ichZaehle = 3;',                                // 11 Buchhaltung
    'inst.counters[HOPT_KEY] = gs.turn;',                           // 12 konstanter Schlüssel
    'inst.counters[P.PLAN] = plan;',                                // 13 konstanter Schlüssel
    'if (inst.counters.frozen === 1) x();',                         // 14 Lesen
    'inst.counters.buffs = inst.counters.buffs || {};',             // 15 leere Tasche
    'delete inst.counters.buffs;',                                  // 16
    'x();', 'x();', 'x();',                                         // 17–19
    'inst.counters.negated = 1;   // engine-direkt-ok: Test',      // 20
    '// engine-direkt-ok: Block',                                   // 21
    'delete inst.counters.stunned;',                                // 22
    '// inst.counters.frozen = 1 (nur Kommentar)',                  // 23
    'x();', 'x();',                                                 // 24–25 (Abstand zur Markierung)
    'engine.cleanseCreatureStatuses(inst, ["frozen"], "X");',       // 26 ungesperrter Kern
    'await engine.cleanseCreatureStatusesGefragt(inst, ["frozen"], "X", { sourceOwner: pi });', // 27 gesperrt
  ].join('\n');
  assert.deepEqual(fundeIn(probe).map(f => f.zeile), [1, 2, 3, 4, 5, 6, 7, 9, 10, 16, 26]);
});
