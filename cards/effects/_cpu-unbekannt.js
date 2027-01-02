'use strict';
// ═══════════════════════════════════════════════════════════════════
//  WAS DIE CPU NICHT SEHEN KANN, WÜRFELT SIE FÜR IHRE VORAUSSCHAU AUS
//
//  Die Simulation spielt die Folgezüge beider Seiten auf einer Kopie des Spiels. Mit der echten Gegnerhand, den echten verdeckten Surprises und der echten
//  Deckreihenfolge wäre sie allwissend. Darum direkt nach dem Schnappschuss (das Zurücksetzen nimmt alles wieder weg):
//    • unbekannte Handkarten und Deck des Gegners (Potions getrennt: Hand + Potion Deck) werden gemeinsam gemischt und neu verteilt,
//    • jede verdeckte, ihr unbekannte Surprise wird gegen eine gleichartige aus Deck/Hand/Surprises des Gegners getauscht,
//    • die Decks beider Seiten (auch ihr eigenes) werden gemischt.
//  Bekannt und damit unverändert: aufgedeckte Handkarten (`revealedHandIndices`, auch Arcane Eyes), offen auf die Hand gesuchte (`_cardKnowledge`), Handplätze mit eigenem Merkmal
//  (gestohlen, Stufe, Kosten …), die gerade gespielte Karte, `knownToOpponent`-Surprises, aufgedeckte Deckspitzen (`deckTopVisible`).
//
//  Gemischt wird ab der sortierten Liste: die Verteilung hängt nur davon ab, WELCHE Karten unbekannt sind, nie davon, wo sie wirklich liegen.
//  Derselbe `wurf` ergibt dieselbe Verteilung: Alternativen EINER Entscheidung werden immer auf derselben verglichen, sonst entschiede das Würfeln.
// ═══════════════════════════════════════════════════════════════════

const { getResolvingHandIndex } = require('./_hand-resolve');

/** Zufallsfolge zu einer Zahl (mulberry32); rührt `Math.random` nicht an. */
function folge(wurf) {
  let a = wurf >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function mische(arr, zufall) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  return arr;
}

/** Handplätze von `og`, deren Karte `pi` nicht kennt. */
function unbekannteHandplaetze(engine, pi, og, behalten) {
  const ps = engine.gs.players[og], hand = ps.hand || [];
  const bekannt = new Set(engine.revealedHandIndices(og));
  const r = getResolvingHandIndex(ps); if (r >= 0) bekannt.add(r);
  for (const feld of engine._handIndexedFields?.keys() || []) for (const k of Object.keys(ps[feld] || {})) if (ps[feld][k] && feld !== '_startingCountedHandIndices' && feld !== '_vorStarthandIndices') bekannt.add(+k);
  const offen = { ...(engine.gs._cardKnowledge?.[pi]?.hand || {}) };
  for (const i of bekannt) if (offen[hand[i]] > 0) offen[hand[i]]--;
  const frei = [];
  hand.forEach((name, i) => {
    if (bekannt.has(i) || behalten?.has(name)) return;
    if (offen[name] > 0) { offen[name]--; return; }
    frei.push(i);
  });
  return frei;
}

function umbenennen(inst, name) { if (inst) { inst.name = name; inst.script = null; } }

/** Die unbekannten Karten eines Gegners neu verteilen. */
function gegnerAuswuerfeln(engine, pi, og, zufall, behalten) {
  const ps = engine.gs.players[og], db = engine._getCardDB(), hand = ps.hand || [];
  const plaetze = unbekannteHandplaetze(engine, pi, og, behalten);
  const insts = new Map(plaetze.map(i => [i, engine._findHandInstanceAt(og, i)]));   // vor dem ersten Umbenennen: der Rang je Name zählt
  const oben = (ps.deckTopVisible || []).length;
  // Verdeckte Surprises (eigene Zone, bei Bakhm auch Support): Tausch gegen eine gleichartige Karte aus Deck, Hand oder einer anderen verdeckten
  const deck = ps.mainDeck || [], quelle = [];
  for (let i = oben; i < deck.length; i++) quelle.push({ get: () => deck[i], set: (n) => { deck[i] = n; } });   // engine-direkt-ok: nur in der Simulation, restore() setzt zurück
  for (const i of plaetze) quelle.push({ get: () => hand[i], set: (n) => { hand[i] = n; umbenennen(insts.get(i), n); } });
  for (const inst of engine.cardInstances) {
    if (!inst.faceDown || inst.knownToOpponent || (inst.controller ?? inst.owner) !== og || (inst.zone !== 'surprise' && inst.zone !== 'support')) continue;
    const zone = (inst.zone === 'surprise' ? engine.gs.players[inst.heroOwner ?? inst.owner]?.surpriseZones?.[inst.heroIdx] : engine.gs.players[inst.heroOwner ?? inst.owner]?.supportZones?.[inst.heroIdx]?.[inst.zoneSlot]);
    const stelle = zone ? zone.indexOf(inst.name) : -1, cd = db[inst.name];
    if (stelle < 0 || !cd || Object.keys(inst.counters || {}).length) continue;
    const passt = quelle.filter(q => { const c = db[q.get()]; return c && c.cardType === cd.cardType && /Surprise/.test(c.subtype || ''); });
    const alt = inst.name, namen = [alt, ...passt.map(q => q.get())].sort(), neu = namen[Math.floor(zufall() * namen.length)];
    if (neu === alt) continue;
    passt.find(q => q.get() === neu).set(alt); zone[stelle] = neu; umbenennen(inst, neu);
  }
  // Hand und Deck: Potions kommen aus dem Potion Deck, alles andere aus dem Hauptdeck
  const istPotion = (n) => db[n]?.cardType === 'Potion';
  for (const [stapel, ab, potion] of [[deck, oben, false], [ps.potionDeck || [], 0, true]]) {
    const sitze = plaetze.filter(i => istPotion(hand[i]) === potion);
    const topf = mische([...sitze.map(i => hand[i]), ...stapel.slice(ab).filter(n => istPotion(n) === potion)].sort(), zufall);
    for (const i of sitze) { const n = topf.pop(); if (n !== hand[i]) { hand[i] = n; umbenennen(insts.get(i), n); } }
    for (let i = ab; i < stapel.length; i++) if (istPotion(stapel[i]) === potion) stapel[i] = topf.pop();
  }
}

/**
 * Alles, was `pi` nicht sehen kann, neu auswürfeln. NUR nach `engine.snapshot()` und vor `engine.restore()` aufrufen.
 * @param {number} wurf  gleiche Zahl = gleiche Verteilung
 * @param {Set<string>} [behalten]  Kartennamen, die auf der Gegnerhand bleiben (die Entscheidung nennt sie selbst)
 */
function unbekanntesAuswuerfeln(engine, pi, wurf, behalten) {
  const gs = engine.gs;
  if (pi == null || pi < 0 || !gs.players[pi] || engine.isPuzzle) return;   // Puzzle: alle Karten liegen offen
  const zufall = folge(wurf);
  for (const og of engine.opponentsOf(pi)) if (gs.players[og]) gegnerAuswuerfeln(engine, pi, og, zufall, behalten);
  const ps = gs.players[pi];
  for (const [stapel, ab] of [[ps.mainDeck, (ps.deckTopVisible || []).length], [ps.potionDeck, 0]]) {
    if (!stapel) continue;
    const rest = mische(stapel.slice(ab).sort(), zufall);
    for (let i = 0; i < rest.length; i++) stapel[ab + i] = rest[i];
  }
}

module.exports = { unbekanntesAuswuerfeln, folge, umbenennen, unbekannteHandplaetze };   // die Helfer nutzt auch skilltest/unbekannt.js
