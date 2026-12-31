// ═══════════════════════════════════════════
//  Antworten des Clients auf Karten- und Handfragen (`promptGeneric`) gegen das ANGEBOT prüfen — das Gegenstück zu `zielAuswahlRegelverstoss` der Zielwahlen.
//
//  Gerufen vom Server, bevor die Antwort in die Engine geht. Geprüft wird nur, was die Oberfläche ohnehin nicht zulässt: nicht angebotene Karten, zu viele, falsche
//  Handplätze. Felder, die eine Frage nicht angibt, werden nicht geprüft; Abbrüche und Antworten anderer Art (`optionId` …) auch nicht.
// ═══════════════════════════════════════════

const HANDFRAGEN = new Set(['handPick', 'pickHandCard', 'forceDiscard', 'forceDiscardCancellable']);
const nameVon = (c) => (typeof c === 'string' ? c : c?.name ?? c?.cardName);

/** Trägt die offene Frage an Spieler `pi` feste Handplätze? Dann darf die Hand so lange nicht umsortiert werden. */
function fragtNachHandplatz(ep, pi) {
  return !!ep && ep.ownerIdx === pi && (HANDFRAGEN.has(ep.type) || Array.isArray(ep.eligibleIndices) || Array.isArray(ep.excludeIndices));
}

/** Ist dieser Handplatz (bzw. mit `fromCreation` der Platz in Crestinas Vorrat) angeboten? */
function platzAngeboten(ep, idx, fromCreation) {
  if (!Number.isInteger(idx)) return false;
  if (fromCreation) return !Array.isArray(ep.creationEligibleIndices) || ep.creationEligibleIndices.includes(idx);
  return (!Array.isArray(ep.eligibleIndices) || ep.eligibleIndices.includes(idx)) && !(ep.excludeIndices || []).includes(idx);
}

function zulaessig(ep, antwort) {
  if (!ep || !antwort || typeof antwort !== 'object' || antwort.cancelled) return true;
  const karten = Array.isArray(ep.cards) ? ep.cards.filter(c => c && c.selectable !== false) : null;
  if (ep.type === 'cardGallery' && karten && antwort.cardName != null) return karten.some(c => nameVon(c) === antwort.cardName);
  if (ep.type === 'cardGalleryMulti' && karten && Array.isArray(antwort.selectedCards)) {
    const namen = antwort.selectedCards.map(nameVon);
    const hoechstens = Array.isArray(ep.validCounts) && ep.validCounts.length ? Math.max(...ep.validCounts) : (ep.selectCount ?? ep.maxSelect ?? 3);   // wie `CardGalleryMultiPrompt`
    return namen.length <= hoechstens && namen.every(n => namen.filter(x => x === n).length <= karten.filter(c => nameVon(c) === n).length);
  }
  if (ep.type === 'handPick' && Array.isArray(antwort.selectedCards)) {
    const plaetze = antwort.selectedCards.map(c => `${c?.fromCreation ? 'c' : 'h'}${c?.handIndex}`);
    return plaetze.length <= (ep.maxSelect || 3) && new Set(plaetze).size === plaetze.length
      && antwort.selectedCards.every(c => platzAngeboten({ ...ep, eligibleIndices: ep.eligibleIndices || [] }, c?.handIndex, c?.fromCreation));
  }
  if (HANDFRAGEN.has(ep.type) && ep.type !== 'handPick' && antwort.handIndex != null) return platzAngeboten(ep, antwort.handIndex, antwort.fromCreation);
  return true;
}

module.exports = { fragtNachHandplatz, zulaessig };
