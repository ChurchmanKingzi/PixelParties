'use strict';

const { opponentsOfGs } = require('./_opp');
// ═══════════════════════════════════════════════════════════════════
//  ZIEH-SPERRE — die eine Auslegungsstelle für "Tuscan Artist"
//
//  > **Tuscan Artist** (Creature): *"While you control this Creature,
//  > any effect that would allow your opponent to draw 2 or 3 cards
//  > is negated."*
//
//  ALS RULINGS (16.8., verbindlich):
//   • GENAU 2 oder GENAU 3. Ein 1er-Zug und ein 4er-Zug laufen durch.
//   • Es wird NUR DAS ZIEHEN negiert, nicht die ganze Karte — es sei
//     denn, das Ziehen IST der ganze Nutzen (siehe unten).
//   • Das Potion Deck zählt genauso wie das Hauptdeck.
//   • Auch ein Zug aus dem GEGNERISCHEN Deck zählt ("Cell Escape").
//   • Ist der Zug der einzige Nutzen — auch wenn dafür Kosten anfallen
//     (Potion of Greed: "skip your Action Phase", Skeleton Mage:
//     "discard 1 afterwards") — dann ist die Karte bzw. der aktive
//     Effekt GESPERRT und wird ausgegraut. Ein Effekt, der so nicht
//     feuern kann, verbraucht auch sein Once-per-turn NICHT.
//   • "N Karten pro X" sind EINZELNE Instanzen von "ziehe N"
//     (Detection: 2 je entfernter Surprise). Jede davon wird für sich
//     geblockt — die Karte selbst bleibt spielbar, sie zieht nur nichts.
//
//  ── WARUM EIN GETEILTES MODUL ─────────────────────────────────────
//  Die Negation selbst braucht kein Kartenskript: sie hängt zentral
//  im `beforeDrawBatch`-Hook des Artists und erfasst damit ALLE 43
//  Karten des Pools automatisch, auch künftige.
//
//  Das AUSGRAUEN geht dagegen nicht generisch — der Server kann einer
//  Karte nicht ansehen, ob ihr Zug ihr einziger Nutzen ist. Die rund
//  zwölf betroffenen Karten fragen deshalb hier nach, mit EINER Zeile
//  in ihrem eigenen Gate. Diese Datei ist die einzige Stelle, an der
//  die Regel ausgelegt wird — kommt je eine zweite Sperrkarte dazu,
//  ändert sich nur `blockerAufDemBrett`.
//
//  ── ACHTUNG BEIM SCHREIBEN NEUER ZIEH-KARTEN ──────────────────────
//  Der Riegel sieht die Menge, die das Skript an `actionDrawCards`
//  übergibt — nicht die Zahl im Kartentext. Wer "ziehe 2" als zwei
//  Einzelzüge programmiert (nur wegen der Animation), umgeht ihn
//  versehentlich. `actionDrawCards` staffelt intern bereits, ein
//  eigener 1er-Loop ist also nie nötig. Gemessen am 16.8.: 25 von 27
//  Karten machten es richtig, Detection und Divine Zeal nicht — beide
//  in derselben Auslieferung auf die logische Menge gezogen.
// ═══════════════════════════════════════════════════════════════════

const BLOCKER_NAME = 'Tuscan Artist';
const MIN_BLOCKED = 2;
const MAX_BLOCKED = 3;

/**
 * Liegt bei `gegnerVon` eine aktive Sperrkarte, die gegen `playerIdx`
 * wirkt? Die Instanz muss in einer Support Zone liegen und darf nicht
 * stillgelegt sein — beides prüft die Engine bereits beim Hook-Versand,
 * hier brauchen wir es aber auch für die reine ANZEIGE-Abfrage, die
 * ohne Hook läuft.
 */
function blockerAufDemBrett(engine, playerIdx) {
  const gegner = opponentsOfGs(engine?.gs, playerIdx);
  for (const inst of (engine?.cardInstances || [])) {
    if (inst.name !== BLOCKER_NAME) continue;
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    // Kontrolle, nicht Besitz — eine gestohlene/gecharmte Kopie wirkt
    // für den, der sie gerade kontrolliert.
    if (!gegner.includes(inst.controller ?? inst.owner)) continue;
    if (engine.isCreatureEffectSuppressed(inst)) continue;   // derselbe Prüfer wie der Hook-Verteiler (auch die Aura von The Creepy Clown of Heaven)
    return true;
  }
  return false;
}

/** Fällt diese Menge unter die Sperre? Genau 2 oder genau 3. */
function mengeGesperrt(amount) {
  const n = Number(amount) || 0;
  return n >= MIN_BLOCKED && n <= MAX_BLOCKED;
}

/**
 * DIE Frage für Kartenskripte: würde ein Zug von `amount` Karten für
 * `playerIdx` gerade negiert?
 *
 * Nutzung im Gate einer Karte, deren Zug ihr einziger Nutzen ist:
 *
 *     const { drawWouldBeBlocked } = require('./_draw-block-shared');
 *     canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
 *       return !drawWouldBeBlocked(engine, pi, 3);
 *     },
 *
 * @param {object} engine
 * @param {number} playerIdx  Der ZIEHENDE Spieler
 * @param {number} amount     Die logische Zugmenge laut Kartentext
 */
function drawWouldBeBlocked(engine, playerIdx, amount) {
  if (!mengeGesperrt(amount)) return false;
  return blockerAufDemBrett(engine, playerIdx);
}

/**
 * Z6: DIE Sammelfrage fuer Zieh-Aktivierungen ("Zug ist der einzige Nutzen"): wuerde ein Zug von
 * `amount` Karten fuer `playerIdx` GANZ ausfallen? Hand-Sperre (`handLocked`), Zieh-Sperre
 * (`drawLocked`, Sacred Jewel) und Tuscan Artist (genau 2/3) in EINER Zeile - statt dass jede Karte
 * nur eine der drei Sperren kennt (A07-19, A02-20, H04-16, C03-08, F03-16 ...).
 * `amount` darf fehlen (dann zaehlen nur die beiden Spielerflaggen).
 */
function drawBlockedFor(engine, playerIdx, amount) {
  const ps = engine?.gs?.players?.[playerIdx];
  if (!ps) return false;
  if (ps.handLocked || ps.drawLocked) return true;
  return amount == null ? false : drawWouldBeBlocked(engine, playerIdx, amount);
}

/** Bringt ein Zug aus dem POTION Deck für `playerIdx` nichts? Hand-/Zieh-Sperre oder „you can never draw cards from your Potion Deck" (Pinta, Chaos-Diamond: `potionDrawBanned`). */
function potionZugGesperrt(engine, playerIdx) {
  const ps = engine?.gs?.players?.[playerIdx];
  return !!(ps && (ps.handLocked || ps.drawLocked === true || ps.potionDrawBanned));   // 'deck' (Jenny: „cards from your deck") meint nur das Main Deck (Entscheidung 182)
}

/** „You may draw N cards" ausgelöst: lohnt die Frage? Nein unter Hand-/Ziehsperre, bei negiertem Zug (Tuscan Artist) und bei leerem Deck (das „Ja" verlöre nur die Partie). */
function ziehFrageLohnt(engine, playerIdx, amount) {
  return (engine?.gs?.players?.[playerIdx]?.mainDeck || []).length > 0 && !drawBlockedFor(engine, playerIdx, amount);
}

/**
 * Spielgestalter-Entscheidung 17.11.2026 (Leadership x Tuscan Artist): Mischkarten duerfen unter Tuscan Artist weiter mit genau 2/3 Karten gewaehlt werden
 * (das Mischen laeuft, nur das Nachziehen von genau 2/3 ist negiert) — der Auswahldialog warnt aber. Warnungsprinzip wie `engine._nutzlosHinweis`:
 * kurzer englischer Hinweis, kein Ausgrauen. `amount` = die Menge, die das Skript an `actionDrawCards` uebergeben wuerde. '' = keine Warnung noetig.
 */
function tuscanArtistHinweis(engine, playerIdx, amount) {
  if (!drawWouldBeBlocked(engine, playerIdx, amount)) return '';
  return `${BLOCKER_NAME} negates drawing exactly ${Number(amount)} cards \u2013 you will shuffle but not draw.`;
}

/**
 * Dieselbe Warnung als fertige Rückfrage für „mische N, ziehe M" (Orphy, Elana, Staff of the Teleporter, Crescent Moon): `true` = weiter (keine Warnung nötig oder trotzdem), `false` = „Back"
 * (zurück zur Auswahl) bzw. bei der CPU: lassen.
 */
async function trotzTuscanArtist(engine, playerIdx, amount, title) {
  const hinweis = tuscanArtistHinweis(engine, playerIdx, amount);
  if (!hinweis) return true;
  const frage = await engine.promptGeneric(playerIdx, {
    type: 'confirm', title, message: `${hinweis} Shuffle anyway?`,
    confirmLabel: '🔄 Shuffle!', cancelLabel: 'Back', cancellable: true, _nutzlos: true,
  });
  return !!engine._confirmSaidYes(frage);
}
/** Nach einem „Back": darf die Auswahl noch einmal kommen (Mensch) oder ist Schluss (CPU, sonst liefe die Schleife ewig)? */
const nochmalWaehlen = (engine, playerIdx) => !(engine.isCpuPlayer?.(playerIdx) || engine._inMctsSim || engine._fastMode);

module.exports = {
  trotzTuscanArtist,
  nochmalWaehlen,
  drawBlockedFor,
  potionZugGesperrt,
  ziehFrageLohnt,
  tuscanArtistHinweis,
  BLOCKER_NAME,
  MIN_BLOCKED,
  MAX_BLOCKED,
  mengeGesperrt,
  blockerAufDemBrett,
  drawWouldBeBlocked,
};
