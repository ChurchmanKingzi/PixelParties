#!/usr/bin/env node
// ════════════════════════════════════════════════════════════════
//  WÄCHTER: ASCENSION-BONUS-VERTRAG
//
//  ANLASS (v1264, Als Befund 22.9.): „True Fairy Crestina" stieg auf,
//  bekam aber ihren Bonus „Wisdom 3" nie. Die Engine vergibt den
//  Ascension Bonus AUSSCHLIESSLICH über den Hook `onAscensionBonus`
//  der Ascended-Karte (`performAscension`) — es gibt keinen Rückfall
//  auf `cards.json`. Fehlt der Hook, steigt der Held still ohne Bonus
//  auf: kein Fehler beim Laden, keiner im Spiel, nur ein Tester merkt
//  es irgendwann.
//
//  Geprüft wird für jedes Ascended mit Skript:
//
//    1. BONUS NUR MIT HOOK — steht in `startingAbility1/2` überhaupt
//       ein Bonus (bei Ascended Heroes beschreiben diese Felder den
//       Bonus, nicht Starting Abilities), muss das Skript
//       `onAscensionBonus` tragen.
//
//    2. ABILITY-BONUS MIT NAMEN — hat der Bonus die Form „<Ability> N"
//       (Fighting 3, Wisdom 3 …) und ist <Ability> eine Karte vom Typ
//       Ability, muss ihr Name im Code als Zeichenkette vorkommen und
//       `performAscensionBonus(` aufgerufen werden. Als Zeichenkette
//       irgendwo, nicht zwingend im Aufruf: Cecilia reicht ihn über
//       eine Konstante (`BONUS_ABILITY = 'Charme'`).
//
//    3. ODER, NICHT UND (W71a) — mehrere Ability-Boni auf einer Karte
//       („Fighting 3" + „Destruction Magic 3") sind Alternativen: sie
//       stehen als Liste in EINEM `performAscensionBonus`-Aufruf, der
//       Spieler wählt eine. Zwei Aufrufe nacheinander wären UND.
//
//    4. „or" AUF DEM KARTENBILD (W77b, Al 26.10.2026) — zwei Ability-Boni stehen auf dem Kartenbild in EINER Zeile mit „or"
//       („Fighting 3 or Destruction Magic 3"). Das Bild setzt `card-render.js` zusammen (`ascBonusOder`); ein handgesetzter
//       Text in `data/card-render.json` (`sb`) muss das „or" selbst tragen. Gilt für ALLE Ascended Heroes mit zwei
//       Ability-Boni, auch ohne Skript (Champion, Fern: bei Skript-Anlage gelten zusätzlich Regel 1-3).
//
//  Aufruf:  node scripts/checks/check-ascension-bonus.js
//  Rückgabe 0 = sauber, 1 = mindestens ein Ascended ohne Bonus.
// ════════════════════════════════════════════════════════════════
'use strict';

const fs = require('fs');
const path = require('path');

const WURZEL = path.join(__dirname, '..', '..');
const EFFEKTE = path.join(WURZEL, 'cards', 'effects');
const KARTEN = path.join(WURZEL, 'data', 'cards.json');

/** Kartenname → Dateiname, identisch zu `nameToFile` im Loader. */
function nameZuDatei(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Kommentare raus — geprüft wird nur CODE (wie in `_loader.js`). */
function ohneKommentare(src) {
  return String(src || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/([^:'"`])\/\/.*$/gm, '$1');
}

const karten = JSON.parse(fs.readFileSync(KARTEN, 'utf8'));
const abilities = new Set(karten.filter(k => k.cardType === 'Ability').map(k => k.name));

const renderMeta = JSON.parse(fs.readFileSync(path.join(WURZEL, 'data', 'card-render.json'), 'utf8')).cards || {};
const renderJs = fs.readFileSync(path.join(WURZEL, 'public', 'card-render.js'), 'utf8');

const maengel = [];
let geprueft = 0;
let oderBilder = 0;

// 4. „or" auf dem Kartenbild: der Zeichner muss die Zusammenfassung kennen ...
if (!/function ascBonusOder\b/.test(renderJs) || !/ascBonusOder\(c\)/.test(renderJs)) {
  maengel.push('public/card-render.js: `ascBonusOder` fehlt oder wird in `specFromCard` nicht benutzt (zwei Ability-Boni brauchen ein „or" auf dem Kartenbild)');
}
// ... und kein handgesetzter Text darf es unterdrücken
for (const karte of karten) {
  if (karte.cardType !== 'Ascended Hero') continue;
  const felder = [karte.startingAbility1, karte.startingAbility2].map(t => String(t || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const ab = felder.filter(t => { const m = t.match(/^(.+?) (\d+)$/); return m && abilities.has(m[1]); });
  if (ab.length < 2) continue;
  oderBilder++;
  const sb = renderMeta[karte.name]?.sb;
  if (sb != null && !/\bor\b/.test(sb)) maengel.push(`${karte.name}: zwei Ability-Boni (${ab.join(' / ')}), aber der Kartenbild-Text in data/card-render.json (\`sb\`) hat kein „or"`);
}

for (const karte of karten) {
  if (karte.cardType !== 'Ascended Hero') continue;
  const datei = path.join(EFFEKTE, nameZuDatei(karte.name) + '.js');
  if (!fs.existsSync(datei)) continue;   // noch nicht implementiert — nicht Sache dieses Wächters
  geprueft++;

  const code = ohneKommentare(fs.readFileSync(datei, 'utf8'));
  const boni = [karte.startingAbility1, karte.startingAbility2]
    .map(t => String(t || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (boni.length === 0) continue;

  const hatHook = /\bonAscensionBonus\b/.test(code);
  if (!hatHook) {
    maengel.push(`${karte.name}: Bonus „${boni.join(' / ')}" in cards.json, aber kein \`onAscensionBonus\` im Skript`);
    continue;
  }

  for (const bonus of boni) {
    const m = bonus.match(/^(.+?) (\d+)$/);
    if (!m || !abilities.has(m[1])) continue;   // kein Ability-Bonus (z.B. „Any 2 Spells …")
    const ability = m[1];
    const literal = new RegExp(`(['"\`])${ability.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\1`);
    if (!/\bperformAscensionBonus\s*\(/.test(code)) {
      maengel.push(`${karte.name}: Bonus „${bonus}", aber kein Aufruf von \`performAscensionBonus(\``);
    } else if (!literal.test(code)) {
      maengel.push(`${karte.name}: Bonus „${bonus}", aber „${ability}" steht nirgends als Zeichenkette im Code`);
    }
  }

  // 3. ODER, NICHT UND (W71a, Al 25.10.2026): stehen mehrere Ability-Boni auf der Karte, sind das ALTERNATIVEN
  //    (der Spieler waehlt EINE). Sie muessen in EINEM `performAscensionBonus`-Aufruf stehen - zwei Aufrufe
  //    nacheinander waeren wieder eine UND-Folge.
  const aufrufe = code.match(/performAscensionBonus\s*\(/g) || [];
  if (aufrufe.length > 1) {
    maengel.push(`${karte.name}: ${aufrufe.length}× \`performAscensionBonus(\` - mehrere Ability-Boni gehören als Alternativen in EINEN Aufruf (ODER, nicht UND)`);
  }
  const abBoni = boni.map(t => t.match(/^(.+?) (\d+)$/)).filter(m => m && abilities.has(m[1])).map(m => m[1]);
  if (abBoni.length > 1) {
    const aufruf = /performAscensionBonus\s*\([^)]*?\[([^\]]*)\]/.exec(code);
    if (aufruf) {
      for (const ab of abBoni) {
        if (!aufruf[1].includes(ab)) maengel.push(`${karte.name}: Ability-Bonus „${ab}" fehlt in der Alternativen-Liste des \`performAscensionBonus\`-Aufrufs`);
      }
    }
  }
}

if (maengel.length) {
  console.error(`[check-ascension-bonus] ${maengel.length} Mangel/Mängel bei ${geprueft} Ascended Heroes:`);
  for (const z of maengel) console.error('  ✗ ' + z);
  process.exit(1);
}
console.log(`[check-ascension-bonus] sauber — ${geprueft} Ascended Heroes mit Skript geprüft, ${oderBilder} mit „or" auf dem Kartenbild.`);
