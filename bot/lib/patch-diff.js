'use strict';
// ═══════════════════════════════════════════════════════════════════
//  Patchnotes: WAS an einer Karte geändert wurde, als Zeilen für Discord.
//   • Werte: „HP: 200 → 150“ (auch Level, Cost, ATK, Typ, Schulen …).
//   • Effekttext: nur die geänderten Stellen mit etwas Umfeld; Gestrichenes ~~durchgestrichen~~, Neues **fett**.
//     Ist der Text weitgehend neu, stehen „Before“ und „Now“ ganz da (ein Wort-Vergleich wäre dann unlesbar).
// ═══════════════════════════════════════════════════════════════════

const UMFELD = 6;          // Wörter/Zeichen vor und nach einer Änderung
const KLEINE_LUECKE = 2;   // so wenig Gleiches zwischen zwei Änderungen wird mitgestrichen/-ersetzt (sonst Flickenteppich)
const NEU_GESCHRIEBEN = 0.45;   // weniger Anteil gleich geblieben → ganzer Text vorher/nachher

const escape = s => String(s).replace(/([\\*_~`|])/g, '\\$1');
const leer = v => v === undefined || v === null || v === '';
const wert = v => (leer(v) ? '—' : escape(v));

/** Text in Wörter und Satzzeichen; `sp` = davor stand Leerraum. */
function tokens(text) {
  const out = [];
  for (const m of String(text || '').matchAll(/(\s*)([\p{L}\p{N}'’]+|[^\s\p{L}\p{N}])/gu)) out.push({ t: m[2], sp: m[1].length > 0 });
  return out;
}

/** Längste gemeinsame Teilfolge → Folge von Abschnitten: { gleich:[…] } oder { alt:[…], neu:[…] }. */
function abschnitte(a, b) {
  const n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].t === b[j].t ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const roh = [];
  let i = 0, j = 0;
  const letzter = (art) => { const l = roh[roh.length - 1]; if (l && art in l) return l; const neu = art === 'gleich' ? { gleich: [] } : { alt: [], neu: [] }; roh.push(neu); return neu; };
  while (i < n || j < m) {
    if (i < n && j < m && a[i].t === b[j].t) { letzter('gleich').gleich.push(b[j]); i++; j++; }
    else if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) letzter('alt').alt.push(a[i++]);
    else letzter('alt').neu.push(b[j++]);
  }
  // Winzige gleiche Stücke zwischen zwei Änderungen aufschlucken
  const out = [];
  for (let k = 0; k < roh.length; k++) {
    const s = roh[k], vor = out[out.length - 1], nach = roh[k + 1];
    if (s.gleich && s.gleich.length <= KLEINE_LUECKE && vor && !vor.gleich && nach && !nach.gleich) {
      vor.alt.push(...s.gleich, ...nach.alt); vor.neu.push(...s.gleich, ...nach.neu); k++;
    } else out.push(s);
  }
  return out;
}

/** Tokens wieder zu Text (Zeilenumbrüche werden zu Leerzeichen). */
const zusammen = (liste) => liste.reduce((s, x, k) => s + (k && x.sp ? ' ' : '') + escape(x.t), '');
/** Hängt `stueck` an und setzt davor ein Leerzeichen, wenn dort im Text eines stand. */
const an = (s, stueck, sp) => (stueck ? s + (s && sp ? ' ' : '') + stueck : s);

/** Die geänderten Stellen eines Textes als eine Zeile je Stelle (nahe beieinanderliegende zusammen). */
function stellen(teile) {
  const zeilen = [];
  let zeile = null;
  for (let k = 0; k < teile.length; k++) {
    const s = teile[k];
    if (s.gleich) {
      if (!zeile) continue;
      const weitere = k + 1 < teile.length;
      if (weitere && s.gleich.length <= 2 * UMFELD) { zeile = an(zeile, zusammen(s.gleich), s.gleich[0].sp); continue; }
      zeile = an(zeile, zusammen(s.gleich.slice(0, UMFELD)), s.gleich[0].sp);
      zeilen.push(zeile + (s.gleich.length > UMFELD ? ' …' : ''));
      zeile = null;
      continue;
    }
    if (zeile === null) {
      const davor = teile[k - 1]?.gleich || [];
      const stueck = davor.slice(-UMFELD);
      zeile = (davor.length > UMFELD ? '…' : '') + (davor.length > UMFELD && stueck[0].sp ? ' ' : '') + zusammen(stueck);
    }
    const sp = (s.alt[0] || s.neu[0]).sp;
    if (s.alt.length) zeile = an(zeile, `~~${zusammen(s.alt)}~~`, sp);
    if (s.neu.length) zeile = an(zeile, `**${zusammen(s.neu)}**`, s.alt.length ? true : sp);
  }
  if (zeile !== null) zeilen.push(zeile);
  return zeilen;
}

/** Zeilen zur Änderung eines Effekttextes. */
function textChanges(alt, neu) {
  const a = tokens(alt), b = tokens(neu);
  if (!a.length) return ['Effect added: ' + escape(neu)];
  if (!b.length) return ['Effect removed: ~~' + zusammen(a) + '~~'];
  const teile = abschnitte(a, b);
  if (teile.every(s => s.gleich)) return ['Effect: only the layout changed'];
  const gleich = teile.reduce((n, s) => n + (s.gleich ? s.gleich.length : 0), 0);
  const gross = Math.max(a.length, b.length);
  if (gross > 12 && gleich / gross < NEU_GESCHRIEBEN) return ['Effect rewritten', 'Before: ' + zusammen(a), 'Now: ' + zusammen(b)];
  return stellen(teile).map(z => 'Effect: ' + z);
}

// Felder, die zusammen EINE Angabe sind; `lesen` macht daraus den angezeigten Wert
const paar = (k1, k2) => c => [c[k1], c[k2]].filter(v => !leer(v)).join(' / ');
const ANGABEN = [
  { keys: ['level'], label: 'Level', lesen: c => c.level },
  { keys: ['cost', 'costLabel'], label: 'Cost', lesen: c => (leer(c.costLabel) ? c.cost : c.costLabel) },
  { keys: ['hp'], label: 'HP', lesen: c => c.hp },
  { keys: ['atk'], label: 'ATK', lesen: c => c.atk },
  { keys: ['cardType'], label: 'Type', lesen: c => c.cardType },
  { keys: ['subtype'], label: 'Subtype', lesen: c => c.subtype },
  { keys: ['archetype', 'archetype2'], label: 'Archetype', lesen: paar('archetype', 'archetype2') },
  { keys: ['spellSchool1', 'spellSchool2'], label: 'Spell school', lesen: paar('spellSchool1', 'spellSchool2') },
  { keys: ['startingAbility1', 'startingAbility2'], label: 'Starting abilities', lesen: paar('startingAbility1', 'startingAbility2') },
  { keys: ['banned'], label: 'Ban status', lesen: c => (leer(c.banned) ? 'legal' : 'banned') },
  { keys: ['maxCopies'], label: 'Max copies', lesen: c => c.maxCopies },
];

/**
 * @param {object} alt  Karteneintrag vorher
 * @param {object} neu  Karteneintrag jetzt
 * @param {Set<string>} [ohne] Felder, die niemanden interessieren
 * @returns {string[]} eine Zeile je Änderung (Discord-Markdown)
 */
function describeChanges(alt, neu, ohne = new Set()) {
  const geaendert = new Set([...Object.keys(alt), ...Object.keys(neu)].filter(k => !ohne.has(k) && JSON.stringify(alt[k] ?? null) !== JSON.stringify(neu[k] ?? null)));
  const zeilen = [];
  for (const a of ANGABEN) {
    if (!a.keys.some(k => geaendert.has(k))) continue;
    a.keys.forEach(k => geaendert.delete(k));
    const vorher = wert(a.lesen(alt)), jetzt = wert(a.lesen(neu));
    if (vorher !== jetzt) zeilen.push(`${a.label}: ${vorher} → ${jetzt}`);
  }
  if (geaendert.delete('effect')) zeilen.push(...textChanges(alt.effect, neu.effect));
  for (const k of geaendert) zeilen.push(`${escape(k)}: ${wert(alt[k])} → ${wert(neu[k])}`);
  return zeilen;
}

module.exports = { describeChanges, textChanges };
