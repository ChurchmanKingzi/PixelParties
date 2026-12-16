'use strict';
// ════════════════════════════════════════════════════════════════
//  WÄCHTER: SICHTBARE ARBEIT IM ABGANGS-HAKEN & WARTEN OHNE SYNC
//
//  ANLASS (Spielgestalter 16.12.2026, Piggyfication): Eine Karte flog zur Ablage und „ploppte" danach kurz wieder in ihrer Zone auf (dreimal, an drei Stellen).
//  Zwei Ursachen, beide unsichtbar für jeden Test, der nur den Endzustand prüft:
//
//   A. `onCardLeaveZone` feuert VOR dem Umbuchen (`_actionMoveCardKern`/`actionDestroyCard`): die abgehende Karte steht im Zustand noch in ihrer Zone.
//      Wer im Haken andere Karten bewegt/entfernt/platziert (`sendBoardCardToDiscard`, `actionDestroyCard`, `actionMoveCard`, `actionPlaceCreature`), eine Wahl/ein Fenster
//      öffnet (`prompt…`) oder länger wartet (`_delay(≥ 600)`), lässt den Client die Karte nach ihrem Flug (~0,7 s) wieder zeigen. Richtig: die Arbeit mit
//      `engine.nachAbgang(inst, fn)` auf NACH den Abgang verschieben (läuft am Ende von actionMoveCard/actionDestroyCard).
//
//   B. `_broadcastEvent`/`_delay` schicken KEINEN Zustand. Wer eine Karte entfernt/bewegt und danach länger wartet (`_delay(≥ 600)`), ohne zwischen Entfernen
//      und Warten `sync()` zu rufen, lässt die Clients mit dem alten Zustand zurück: der Flug ist vorbei, die Karte steht noch da.
//
//  BEWUSST in der Grundlinie (Stand 16.12.2026): zwei ERSATZ-Fenster, die den Abgang noch umlenken müssen und deshalb VOR dem Umbuchen fragen müssen — Bonegrinder („delete it instead
//  and draw") und Spirit of the Shattered Trident („take it back to your hand instead"). Sie zeigen die Karte während der Frage nach ihrem Flug noch einmal; sauber ginge das nur mit
//  einem Fenster VOR dem Vorab-Flug (wie Homecoming, `_checkCreatureLeftBoardHandReactions`) — ein Engine-Umbau, siehe Abschlussbericht.
//
//  Gefundene Stellen sind in `abgang-haken-baseline.json` (Datei → Anzahl je Regel) erfasst, jeweils von Hand geprüft: entweder ungefährlich (z. B. die Karte steht dort
//  bewusst weiter, kein Flug) oder behoben. Ein NEUER Treffer braucht diese Prüfung; danach `--write`.
//
//  Aufruf:  node scripts/checks/check-abgang-haken.js [--write] [--liste]      Exit 1 = neuer Treffer über der Grundlinie
// ════════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');

const WURZEL = path.join(__dirname, '..', '..');
const BASIS = path.join(__dirname, 'abgang-haken-baseline.json');
const WARTE_MS = 600;   // kürzer als der Flug zur Ablage (~700 ms): die Karte ist dann noch verborgen
const BEWEGUNG = /\b(?:sendBoardCardToDiscard|actionDestroyCard|actionMoveCard|actionPlaceCreature|returnToPile|bounceToDeck|actionSummonCreature)\s*\(/;
const FENSTER = /\b(?:promptGeneric|promptEffectTarget|_promptEffectTargetKern|promptChoice|promptConfirm|promptDamageTarget|promptZonePick|showTriggeredEffect)\s*\(/;
// Der Abgang betrifft keine Brett-Zone mit Flug: Areas verlassen ihre Zone VOR dem Haken (`removeArea`/`deleteArea` spleißen und syncen zuerst), der Coolness Stack hat keinen Zonenflug.
const KEIN_BRETT_ABGANG = /\bverlaesstBrett\s*\(|fromZone\s*!==\s*'(?:area|coolnessStack|hand|deck)'/;

function dateien() {
  const d = path.join(WURZEL, 'cards', 'effects');
  return fs.readdirSync(d).filter(f => f.endsWith('.js') && f !== '_engine.js').map(f => path.join('cards', 'effects', f));
}
/** Kommentare raus (Zeilenzahl bleibt). Strings bleiben, denn Zeichenketten enthalten keine Hook-Namen, die uns stören. */
function ohneKommentare(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, (m, a) => a);
}
/** Passende schließende Klammer zu `src[i]` (Strings/Template/Regex-Grobheit: Zeichenketten werden übersprungen). */
function klammer(src, i) {
  const auf = src[i], zu = { '{': '}', '(': ')', '[': ']' }[auf];
  let t = 0, q = null;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (q) { if (c === '\\') k++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === auf) t++; else if (c === zu) { t--; if (t === 0) return k; }
  }
  return -1;
}
const zeile = (src, i) => src.slice(0, i).split('\n').length;

/** Rumpf jedes `onCardLeaveZone`-Hakens (Objekt-Eigenschaft `onCardLeaveZone: …` oder Methode `onCardLeaveZone(…) {`). */
function abgangsHaken(src) {
  const out = [];
  const re = /\bonCardLeaveZone\b\s*(?::|\()/g;
  let m;
  while ((m = re.exec(src))) {
    // erste öffnende geschweifte Klammer des Rumpfs: nach `=>` bzw. nach der Parameterliste
    let i = m.index + m[0].length - 1;
    if (src[i] === '(') { const e = klammer(src, i); if (e < 0) continue; i = e + 1; }
    else {
      const a = src.indexOf('=>', i), f = src.indexOf('function', i); const k = [a, f].filter(x => x >= 0).sort((x, y) => x - y)[0]; if (k == null) continue;
      // nur eine echte Funktion als Wert (`async (ctx) =>` / `async function (ctx)`), nicht `: _durchreichen('…'),` o. ä. (sonst griffe der Rumpf des NÄCHSTEN Hakens)
      if (!/^\s*(?:async\s*)?(?:\([^()]*\)|\w+)?\s*$/.test(src.slice(i + 1, k))) continue;
      i = k; const p = src.indexOf('(', i); if (src.slice(i, i + 8) === 'function' && p >= 0) { const e = klammer(src, p); i = e + 1; } else i += 2; }
    const b = src.indexOf('{', i);
    if (b < 0 || src.slice(i, b).trim() !== '') continue;   // Ausdruckskörper o. ä.: nicht untersucht
    const e = klammer(src, b);
    if (e < 0) continue;
    out.push({ von: b, bis: e, rumpf: src.slice(b, e + 1) });
  }
  return out;
}
/** `_delay(<Zahl>)` mit Literal ≥ WARTE_MS (oder variabler Dauer: unbekannt → nicht gemeldet). */
const langeWarten = (t) => [...t.matchAll(/_delay\(\s*(\d+)\s*\)/g)].some(x => Number(x[1]) >= WARTE_MS);

/** Regel A auf einen Text. */
function regelA(src) {
  const t = ohneKommentare(src), treffer = [];
  for (const h of abgangsHaken(t)) {
    if (/\bnachAbgang\w*\s*\(/.test(h.rumpf)) continue;   // schiebt seine Arbeit nach dem Abgang
    if (KEIN_BRETT_ABGANG.test(h.rumpf)) continue;
    const gruende = [];
    if (BEWEGUNG.test(h.rumpf)) gruende.push('Bewegung');
    if (FENSTER.test(h.rumpf)) gruende.push('Fenster');
    if (langeWarten(h.rumpf)) gruende.push('Warten');
    if (gruende.length) treffer.push({ zeile: zeile(t, h.von), gruende });
  }
  return treffer;
}
/** Regel B auf einen Text: Entfernen/Bewegen, danach `_delay(≥ WARTE_MS)` ohne `sync()` dazwischen — je Funktionsrumpf (grob: Abschnitt bis zur nächsten Zeile mit gleicher oder kleinerer Einrückung als der Aufruf). */
function regelB(src) {
  const t = ohneKommentare(src), treffer = [];
  const zeilen = t.split('\n');
  const entfernt = /\b(?:sendBoardCardToDiscard|actionDestroyCard|actionMoveCard|returnToPile|bounceToDeck)\s*\(/;
  for (let i = 0; i < zeilen.length; i++) {
    if (!entfernt.test(zeilen[i])) continue;
    const ein = zeilen[i].match(/^\s*/)[0].length;
    for (let k = i + 1; k < zeilen.length && k < i + 40; k++) {
      const z = zeilen[k];
      if (z.trim() === '') continue;
      const e2 = z.match(/^\s*/)[0].length;
      if (e2 < ein) break;   // Block des Aufrufs zu Ende
      if (/\bsync\s*\(/.test(z) || /\bcardInstances\b.*splice|resolve\(/.test(z)) break;
      const w = z.match(/_delay\(\s*(\d+)\s*\)/);
      if (w && Number(w[1]) >= WARTE_MS) { treffer.push({ zeile: k + 1, gruende: ['Warten nach Entfernen'] }); break; }
    }
  }
  return treffer;
}
function pruefe() {
  const a = {}, b = {}, liste = [];
  for (const f of dateien()) {
    const src = fs.readFileSync(path.join(WURZEL, f), 'utf8');
    const ta = regelA(src), tb = regelB(src);
    if (ta.length) { a[f] = ta.length; for (const x of ta) liste.push(`A ${f}:${x.zeile} ${x.gruende.join('+')}`); }
    if (tb.length) { b[f] = tb.length; for (const x of tb) liste.push(`B ${f}:${x.zeile} ${x.gruende.join('+')}`); }
  }
  return { a, b, liste };
}
module.exports = { pruefe, regelA, regelB, abgangsHaken, BASIS };

if (require.main === module) {
  const { a, b, liste } = pruefe();
  if (process.argv.includes('--liste')) { console.log(liste.join('\n')); process.exit(0); }
  if (process.argv.includes('--write')) { fs.writeFileSync(BASIS, JSON.stringify({ A: a, B: b }, null, 2) + '\n', 'utf8'); console.log('Grundlinie geschrieben.'); process.exit(0); }
  const basis = fs.existsSync(BASIS) ? JSON.parse(fs.readFileSync(BASIS, 'utf8')) : { A: {}, B: {} };
  const neu = [];
  for (const [r, ist] of [['A', a], ['B', b]]) for (const [f, n] of Object.entries(ist)) if (n > ((basis[r] || {})[f] || 0)) neu.push(`${r} ${f}: ${n} (Grundlinie ${(basis[r] || {})[f] || 0})`);
  if (neu.length) { console.error('Abgangs-Haken/Sync: neuer Treffer —\n  ' + neu.join('\n  ') + '\nSiehe Kopf von scripts/checks/check-abgang-haken.js; prüfen, dann --write.'); process.exit(1); }
  console.log('Abgangs-Haken/Sync: ok (' + Object.values(a).reduce((x, y) => x + y, 0) + ' + ' + Object.values(b).reduce((x, y) => x + y, 0) + ' Grundlinie)');
}
