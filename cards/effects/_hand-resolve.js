'use strict';
/**
 * ── AUFGESCHOBENE HANDENTNAHME ───────────────────────────────────────
 *
 * Eine Karte, die gespielt wird, verlaesst die Hand NICHT sofort. Sie
 * bleibt bis zur Aufloesung liegen — sichtbar, aber ausgegraut — und
 * wird erst in dem Moment entnommen, in dem sie tatsaechlich auf dem
 * Feld landet. Genau so verhaelt sich `doPlayCreature` seit jeher; die
 * Artefakt-Kreaturen (Debt-O-Tron) taten es nicht, und Al hat das als
 * „springt kurz in die Hand zurueck und dann wieder in die Zone"
 * gesehen (Report 16.8.).
 *
 * WARUM AUFGESCHOBEN UND NICHT SOFORT:
 * Zwischen „Karte gespielt" und „Karte liegt" oeffnet sich das
 * Kettenfenster, in dem der Gegner reagieren darf. Wird die Karte
 * vorher aus der Hand genommen, ist sie in diesem Fenster NIRGENDS —
 * weder in der Hand noch in der Zone. Der Client hat dann nichts zu
 * zeichnen und der Spieler sieht ein Zucken. Wird die Kette negiert,
 * muss die Karte ausserdem sauber in die Ablage geroutet werden statt
 * im Nichts zu haengen.
 *
 * WARUM EIN EIGENES MODUL:
 * Die Logik sass als `getResolvingHandIndex` fest in server.js, war
 * also nicht testbar (server.js startet beim Laden einen Server). Hier
 * liegt sie frei und wird von `test-hand-resolve` direkt geprueft.
 *
 * KERNPROBLEM, das `nth` loest: Handindizes verschieben sich waehrend
 * der Aufloesung (der Gegner laesst abwerfen, ein Effekt zieht nach).
 * Ein beim Spielen gemerkter Index zeigt danach womoeglich auf eine
 * FREMDE Karte. Gemerkt wird deshalb „die n-te Kopie von X in der
 * Hand", und der Index wird zum Entnahmezeitpunkt neu bestimmt.
 */

/**
 * Merkt vor, welche Handkarte gerade aufgeloest wird.
 * @param {object} ps  Spielerzustand (mit `hand`)
 * @param {string} cardName
 * @param {number} handIndex  Der Slot, den der Spieler angeklickt hat
 * @returns {{name: string, nth: number}} der gesetzte Merker
 */
/**
 * ★ 28.8.: Die Liste, aus der aufgeloest wird — Hand ODER Crestinas
 * Vorrat. Der Merker `_resolvingCard` traegt die Herkunft mit, damit
 * `getResolvingHandIndex` und `commitHandResolve` spaeter in
 * DERSELBEN Liste suchen wie `beginHandResolve`. Ohne das haette eine
 * aus dem Vorrat gespielte Karte in der Hand gesucht, dort nichts
 * gefunden und waere nie entnommen worden — sie laege nach dem Spielen
 * doppelt.
 */
function quelleVon(ps, fromCreation) {
  return (fromCreation ? ps?.creationZone : ps?.hand) || [];
}

function beginHandResolve(ps, cardName, handIndex, fromCreation) {
  const hand = quelleVon(ps, fromCreation);
  // „Die wievielte Kopie von `cardName` ist der geklickte Slot?"
  const nth = hand.slice(0, handIndex + 1).filter(c => c === cardName).length;
  ps._resolvingCard = { name: cardName, nth, fromCreation: !!fromCreation };
  // Den PHYSISCHEN Platz mitfuehren (handindiziertes Feld, wandert bei Splices/Umsortieren mit): gleichnamige Karten
  // sind per `nth` nicht unterscheidbar — und damit nicht deren HERKUNFT (gestohlene Kopie neben eigener).
  if (!fromCreation && handIndex >= 0 && hand[handIndex] === cardName) ps._handResolving = { [handIndex]: { n: cardName } };
  else ps._handResolving = null;
  return ps._resolvingCard;
}

/**
 * Wo liegt die aufzuloesende Karte JETZT? -1, wenn sie waehrend der
 * Aufloesung aus der Hand verschwunden ist (abgeworfen, gestohlen …).
 */
function getResolvingHandIndex(ps) {
  if (!ps?._resolvingCard) return -1;
  const { name, nth, fromCreation } = ps._resolvingCard;
  const hand = quelleVon(ps, fromCreation);
  if (!fromCreation && ps._handResolving) {
    for (const kStr of Object.keys(ps._handResolving)) {
      const k = +kStr;
      if (ps._handResolving[kStr]?.n === name && hand[k] === name) return k;
    }
  }
  let count = 0;
  let letzte = -1;
  for (let i = 0; i < hand.length; i++) {
    if (hand[i] !== name) continue;
    count++;
    letzte = i;
    if (count === nth) return i;
  }
  // ── RUECKFALL AUF EINE ANDERE KOPIE ────────────────────────────────
  // Faellt eine GLEICHNAMIGE Kopie VOR der aufzuloesenden weg, gibt es
  // die n-te nicht mehr — die Karte selbst liegt aber noch da. Ohne
  // Rueckfall meldete die Suche „verschwunden", die Entnahme unterblieb
  // und die Karte landete auf dem Feld UND blieb in der Hand liegen.
  // (Der Fehler steckt seit jeher auch im Kreatur-Pfad, der dieselbe
  // Zaehlung nutzt; er faellt nur selten auf, weil zwei Kopien
  // derselben Karte plus ein Abwurf mitten in der Kette zusammenkommen
  // muessen. Gefunden beim Absichern der Artefakt-Umstellung, v414.)
  //
  // Der Rueckfall ist unbedenklich, weil die Hand ein reines
  // Namens-Array ist: zwei Kopien derselben Karte sind NICHT
  // unterscheidbar, jede ist genauso richtig. Entscheidend ist nur,
  // dass GENAU EINE Karte DIESES Namens entnommen wird — nie eine
  // fremde. Gewaehlt wird die letzte verbliebene Kopie.
  return letzte;
}

/**
 * Nimmt die aufzuloesende Karte aus der Hand und loescht den Merker.
 *
 * Mehrfachaufruf ist ausdruecklich erlaubt und folgenlos: die Pfade
 * „aufgeloest", „negiert" und „Fehler" laufen teils ineinander, und
 * ein zweiter Aufruf darf keine FREMDE Karte entnehmen. Nach dem
 * ersten Aufruf ist der Merker weg, `getResolvingHandIndex` liefert
 * -1, und es passiert nichts mehr.
 *
 * @returns {number} der entnommene Handindex, oder -1 wenn nichts
 *          zu entnehmen war (Karte war schon weg / kein Merker).
 */
function commitHandResolve(ps, opts = {}) {
  if (!ps?._resolvingCard) return -1;
  const idx = getResolvingHandIndex(ps);
  const ausVorrat = ps._resolvingCard.fromCreation;
  ps._resolvingCard = null;
  ps._handResolving = null;
  if (idx < 0) return -1;
  // ★ Aus DERSELBEN Liste entnehmen, in der gesucht wurde.
  quelleVon(ps, ausVorrat).splice(idx, 1);
  if (typeof opts.onRemoved === 'function') opts.onRemoved(idx);
  return idx;
}

/** Merker verwerfen, ohne die Karte zu entnehmen (Abbruch/Fehler). */
function abortHandResolve(ps) {
  if (ps) { ps._resolvingCard = null; ps._handResolving = null; }
}

/**
 * Handindizes, die ein Zwangsabwurf anfassen darf — ohne die gerade
 * aufzuloesende Karte.
 *
 * Der Item-Lock-Abwurf laeuft VOR dem Kettenfenster. Ohne diese
 * Ausnahme koennte der Spieler ausgerechnet die Karte loeschen, die er
 * in diesem Moment spielt. Solange sie sofort aus der Hand genommen
 * wurde, konnte das nicht passieren — mit der aufgeschobenen Entnahme
 * schon. Als Funktion uebergeben, weil `actionPromptForceDiscard` die
 * Liste nach JEDEM Zug neu auswertet (die Indizes rutschen).
 */
/**
 * ★ 28.8., Als Befund: „ich darf die gerade benutzte, zum Abwerfen
 * bestimmte Karte nochmal abwerfen — die mechanisch schon gar nicht
 * mehr da ist."
 *
 * Spiegelbild zu `eligibleIndicesWithoutResolving`, nur fuer Crestinas
 * Vorrat. Die aufgeschobene Entnahme laesst die gespielte Karte bis
 * zum Ende der Aufloesung liegen; jede Auswahl AUS dem Vorrat muss sie
 * deshalb ausblenden. Ohne das kann derselbe Kartenkoerper zweimal
 * bezahlt werden.
 *
 * @returns {number[]} waehlbare Vorrats-Indizes
 */
function eligibleCreationIndices(ps) {
  const gesperrt = ps?._resolvingCard?.fromCreation ? getResolvingHandIndex(ps) : -1;
  const raus = [];
  for (let i = 0; i < (ps?.creationZone || []).length; i++) {
    if (i !== gesperrt) raus.push(i);
  }
  return raus;
}

function eligibleIndicesWithoutResolving(ps) {
  return () => {
    // Loest gerade eine Karte AUS DEM VORRAT auf, ist in der Hand
    // nichts zu sperren — ein Handabwurf kann sie gar nicht treffen
    // (Als Ruling: Vorratskarten sind keine legalen Ziele fuer
    // Handzugriffs-Effekte).
    const gesperrt = ps?._resolvingCard?.fromCreation ? -1 : getResolvingHandIndex(ps);
    const alle = [];
    for (let i = 0; i < (ps?.hand || []).length; i++) {
      if (i !== gesperrt) alle.push(i);
    }
    return alle;
  };
}

/**
 * ★ v1288 — Handgroesse OHNE die gerade aufloesende Karte.
 *
 * Eine aufloesende Karte liegt waehrend ihres Effekts noch in der Hand —
 * ausser sie wird aus der CREATION ZONE gewirkt (`fromCreation`) oder ist
 * waehrend der Aufloesung verschwunden. Zaehlungen wie „draw until you
 * have 7" oder das Handlimit zogen bisher pauschal 1 ab, sobald
 * irgendeine Karte aufloeste. Bei einem Wirken aus der Creation Zone
 * (True Fairy Crestina legt ihre Karte dorthin) war das eins zu viel:
 * Supply Chain zog bis 8 (Befund 22.9.).
 */
function handSizeWithoutResolving(ps) {
  const hand = ps?.hand || [];
  const rc = ps?._resolvingCard;
  let n = hand.length;
  if (rc && !rc.fromCreation && getResolvingHandIndex(ps) >= 0) n--;
  // ★ v1323 (Tester-Befund 23.9.: Yukana + Supply Chain zog nur bis 6):
  // Zusatz-Guesse, die WAEHREND eines anderen Zaubers laufen (Learning,
  // Rubin, Yukana, Junshi, Ellie …), liegen ebenfalls noch in der Hand.
  // Sie stehen auf einem eigenen Stapel und zaehlen genauso wenig mit —
  // jede Kopie einmal, solange sie wirklich noch in der Hand ist.
  const rest = hand.slice();
  if (rc && !rc.fromCreation) { const i = getResolvingHandIndex(ps); if (i >= 0) rest[i] = undefined; }
  for (const name of (ps?._zusatzAufloesend || [])) {
    const j = rest.indexOf(name);
    if (j >= 0) { rest[j] = undefined; n--; }
  }
  return n;
}

/**
 * ★ Wave 2 / Z4 — die ECHTEN Handplaetze OHNE die gerade aufloesende(n) Karte(n).
 *
 * Zentraler Zugriff „Hand ohne die gerade auflösende Karte" fuer alle Handzugriffe
 * (Abwurf-/Geschenk-/Raub-/Misch-Auswahl, Bezahlbarkeits- und Mengenpruefungen):
 * die Karte liegt bis zum Ende ihrer Aufloesung noch in `ps.hand`, ist aber
 * keine Handkarte mehr. Gleiche Regel wie `handSizeWithoutResolving` (Primaerkarte
 * + Zusatz-Guesse), nur als Indexliste — `liste.length === handSizeWithoutResolving(ps)`.
 *
 * Die Indizes sind die PHYSISCHEN Plaetze in `ps.hand` (die Client-Anzeige zeigt die
 * aufloesende Karte ausgegraut mit, Anzeige-Index == Handplatz). Wer nur die Karten
 * braucht: `handCardsWithoutResolving`.
 * @returns {number[]} aufsteigende Handindizes
 */
function handIndicesWithoutResolving(ps) {
  const hand = ps?.hand || [];
  const raus = new Set();
  const rc = ps?._resolvingCard;
  if (rc && !rc.fromCreation) { const i = getResolvingHandIndex(ps); if (i >= 0) raus.add(i); }
  for (const name of (ps?._zusatzAufloesend || [])) {
    const j = hand.findIndex((c, k) => c === name && !raus.has(k));
    if (j >= 0) raus.add(j);
  }
  const out = [];
  for (let i = 0; i < hand.length; i++) if (!raus.has(i)) out.push(i);
  return out;
}

/** ★ Z4: die Handkarten (Namen) ohne die aufloesende(n) Karte(n) — `handIndicesWithoutResolving` als Namensliste. */
function handCardsWithoutResolving(ps) {
  const hand = ps?.hand || [];
  return handIndicesWithoutResolving(ps).map(i => hand[i]);
}

/**
 * v1323 — ein Zusatz-Guss aus der Hand laeuft: seine Karte zaehlt fuer
 * `handSizeWithoutResolving` nicht mit, bis `fn` fertig ist. Verschachtelt
 * ist erlaubt (Stapel).
 */
async function mitZusatzAufloesung(ps, name, fn) {
  if (!ps) return fn();
  if (!ps._zusatzAufloesend) ps._zusatzAufloesend = [];
  ps._zusatzAufloesend.push(name);
  try { return await fn(); }
  finally {
    const i = ps._zusatzAufloesend.lastIndexOf(name);
    if (i >= 0) ps._zusatzAufloesend.splice(i, 1);
    if (ps._zusatzAufloesend.length === 0) delete ps._zusatzAufloesend;
  }
}

/**
 * Eine KREATUR wirkt eine Karte aus der Hand bzw. aus Crestinas Vorrat (Skeleton Wizard, Demon's Gate): die Karte liegt bis zum Ende noch dort, darf aber nicht als eigene
 * Abwurf-/Mischkosten gewählt werden und zählt nicht zur Hand. Eine außen schon auflösende Karte bleibt ebenso geschützt.
 * @returns {Promise<number>} der Platz der gewirkten Karte NACH `fn` (-1 = nicht mehr da)
 */
async function mitEigenerAufloesung(ps, cardName, handIndex, fromCreation, fn) {
  const vorKarte = ps._resolvingCard, vorPlatz = ps._handResolving;
  beginHandResolve(ps, cardName, handIndex, fromCreation);
  try {
    if (vorKarte && !vorKarte.fromCreation) await mitZusatzAufloesung(ps, vorKarte.name, fn); else await fn();
    return ps._resolvingCard ? getResolvingHandIndex(ps) : quelleVon(ps, fromCreation).indexOf(cardName);
  } finally {
    ps._resolvingCard = vorKarte;
    ps._handResolving = vorPlatz;
  }
}

/**
 * „ANDERE Karten auf der Hand": die Handplätze ohne die Karte, die gespielt wird. Beantwortet dieselbe Frage VOR dem Spielen (`canActivate`: es zählt eine eigene Kopie auf der Hand
 * nicht mit) und WÄHREND der Auflösung (`_resolvingCard`). Kommt die Karte nicht aus der Hand (Crestinas Vorrat, Dajans Deck), zählen alle Handkarten — `spielfrageNichtAusHand` sagt es dem Tor.
 */
function andereHandIndizes(ps, cardName) {
  if (ps?._resolvingCard?.name === cardName) return handIndicesWithoutResolving(ps);
  const hand = ps?.hand || [];
  const eigen = ps?._spielfrageNichtAusHand ? -1 : hand.indexOf(cardName);
  return handIndicesWithoutResolving(ps).filter(i => i !== eigen);   // auch eine andere gerade auflösende Karte (Experimentation, die diese spielt) zählt nicht
}

/** Führt ein Spielbarkeits-Tor für eine Karte aus, die NICHT auf der Hand liegt (siehe `andereHandIndizes`). */
function spielfrageNichtAusHand(ps, fn) {
  if (!ps) return fn();
  const vorher = ps._spielfrageNichtAusHand;
  ps._spielfrageNichtAusHand = true;
  try { return fn(); }
  finally { if (vorher) ps._spielfrageNichtAusHand = vorher; else delete ps._spielfrageNichtAusHand; }
}

module.exports = {
  andereHandIndizes,
  spielfrageNichtAusHand,
  mitEigenerAufloesung,
  mitZusatzAufloesung,
  handSizeWithoutResolving,
  handIndicesWithoutResolving,
  handCardsWithoutResolving,
  eligibleCreationIndices,
  beginHandResolve,
  getResolvingHandIndex,
  commitHandResolve,
  abortHandResolve,
  eligibleIndicesWithoutResolving,
};
