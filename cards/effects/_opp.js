'use strict';
// ════════════════════════════════════════════════════════════════
//  GEGNER-INDEX — EINE Stelle für „wer ist der Gegner von pi?"
//
//  Bisher stand überall `pi === 0 ? 1 : 0` (≈ 500 Stellen). Das trägt
//  nur bis zwei Spieler. Der Skill Test (bis 8 Spieler) braucht eine
//  zentrale Auflösung; deshalb laufen alle Gegner-Fragen über diese
//  drei reinen Funktionen des Spielzustands `gs`:
//
//    opponentOfGs(gs, pi)   der EINE Gegner (z. B. Ziel von „target opponent")
//    opponentsOfGs(gs, pi)  ALLE Gegner (z. B. „each opponent")
//    playerCountGs(gs)      Anzahl der Spieler (statt der Literale 2 / [0, 1])
//
//  NORMALSPIEL (`gs.skillTest` falsch): bit-identisch zum alten Idiom,
//  es wird nicht einmal `gs.players.length` gelesen. Genau das sichert
//  der Regressionslauf `scripts/regress/compare.sh`.
//
//  SKILL TEST (`gs.skillTest` gesetzt): in einer Antwort der Spieler,
//  auf dessen Karte geantwortet wird (`gs._stAntwort`), sonst der Fokus des
//  Spielers (`gs.stFocus[pi]`), sonst der nächste Spieler (zyklisch),
//  der noch im Spiel ist (mindestens ein lebender Held).
//
//  Aufrufformen (erste passende nehmen):
//    in GameEngine-Methoden       this.opponentOf(pi)
//    in Kartenskripten            engine.opponentOf(pi)   (ctx._engine.opponentOf)
//    nur der Spielzustand da      opponentOfGs(gs, pi)    (require('./_opp'))
//  Nie wieder `pi === 0 ? 1 : 0` schreiben — scripts/checks/check-n-player.js
//  schlägt sonst an.
// ════════════════════════════════════════════════════════════════

/** Skill Test: ist der Sitz noch im Spiel? Ein lebender Hero, den er dauerhaft kontrolliert, oder ein White Sacrificial Bull (`gs._bullHaelt`); Ausgeschiedene nie. */
function sitzLebt(gs, i) {
  const ps = gs?.players?.[i];
  if (!ps || gs.skillTest?.eliminated?.includes(i)) return false;
  return gs.players.some((qs, s) => (qs?.heroes || []).some(h => h?.name && h.hp > 0 && (h.permaControlBy ?? s) === i)) || !!gs._bullHaelt?.[i];
}

/**
 * Der Gegner von `pi`. Normalspiel: exakt `pi === 0 ? 1 : 0`.
 * `gs` darf fehlen (kaputter/leerer Zustand) — dann gilt ebenfalls das
 * Zwei-Spieler-Verhalten, wie beim alten Idiom, das `gs` nie las.
 */
function opponentOfGs(gs, pi) {
  if (!gs || !gs.skillTest) return pi === 0 ? 1 : 0;
  const n = gs.players.length;
  if (!Number.isInteger(pi)) return 0;
  const a = gs._stAntwort;   // Antwort auf die Karte eines anderen (skilltest/antwort-gegner.js)
  if (a) {
    if (Number.isInteger(a.wahl[pi])) return a.wahl[pi];
    if (pi !== a.von) return a.von;
  }
  const fokus = gs.stFocus?.[pi];
  if (Number.isInteger(fokus) && fokus >= 0 && fokus < n && fokus !== pi) return fokus;
  if (a && Number.isInteger(a.auf) && a.auf !== pi) return a.auf;
  for (let k = 1; k < n; k++) {
    const i = (pi + k) % n;
    if (sitzLebt(gs, i)) return i;
  }
  return (pi + 1) % n;
}

/**
 * ALLE Gegner von `pi`. Normalspiel: `[pi === 0 ? 1 : 0]`,
 * Skill Test: jeder Index außer `pi`, aufsteigend.
 */
function opponentsOfGs(gs, pi) {
  if (!gs || !gs.skillTest) return [pi === 0 ? 1 : 0];
  const out = [];
  for (let i = 0; i < gs.players.length; i++) if (i !== pi) out.push(i);
  return out;
}

/**
 * Anhang für den Namen eines „je Zug"-Merkers, der in jedem Zug eines Spielers neu gilt („the first time every turn", „at the end of every turn", Fenster „at the beginning of your opponent's turn").
 * Im Skill Test trägt die ganze Round EIN `gs.turn`, und die Spieler wechseln sich darin mehrmals ab (1, 2, 3, 1, 2 …): je Spieler am Zug ein eigenes Feld, der Wert bleibt `gs.turn`. So gilt der
 * Merker je Round genau einmal im Zug JEDES Spielers (Spielgestalter 1.1.2027); eine Marke „zuletzt aktiver Spieler" griffe beim zweiten Mal wieder. Normalspiel: leer.
 * „Once per turn" des Besitzers bleibt bei `gs.turn` allein (im Skill Test je Round).
 */
function zugFeld(gs) { return gs?.skillTest ? `@${gs.activePlayer}` : ''; }

/** Alle Sitze, `pi` zuerst: Karten, die ein Ziel auf dem GANZEN Brett wählen („the Hero this card is attached to", Book of Doom). Duell: `[pi, Gegner]`. */
function alleSeitenGs(gs, pi) { return [pi, ...opponentsOfGs(gs, pi)]; }

/**
 * Anzahl der Spieler. Fehlt `gs.players` (kaputter Zustand), gilt 2 —
 * so liefen die alten Schleifen `i < 2` auch ohne Spielzustand.
 */
function playerCountGs(gs) {
  return Array.isArray(gs?.players) ? gs.players.length : 2;
}

/**
 * Ist `x` ein gültiger Sitzindex? Ersetzt die Prüfung `x === 0 || x === 1`.
 * `gsOrEngine`: Spielzustand oder Engine (`.gs`). Normalspiel (kein `skillTest`):
 * exakt das alte Idiom; Skill Test: jeder Sitz am Tisch.
 */
function isSeat(gsOrEngine, x) {
  const g = gsOrEngine && (gsOrEngine.players ? gsOrEngine : gsOrEngine.gs);
  if (!g || !g.skillTest) return x === 0 || x === 1;
  return Number.isInteger(x) && x >= 0 && x < g.players.length;
}

/**
 * Ein Ereignis an die Gegner von `pi` senden (Kartenenthüllung, Flug-Animation …).
 * Normalspiel: nur der EINE Gegner — exakt das alte `io.to(oppSid).emit(...)`.
 * Skill Test: alle anderen Sitze (jeder soll die Karte sehen).
 */
function emitToOpponentsGs(gs, io, pi, event, payload) {
  if (gs && gs._stSimulating) return;                // Skill Test: Lookahead-Simulation sendet nichts an Clients
  // ★ W63d: AUFTRITTS-PUFFER — solange die Karte des Senders noch nicht committed ist, geht nichts zum Gegner (Engine: `_auftrittHaelt`).
  if (gs && gs._pendingCardReveal && gs._engineRef && gs._engineRef._auftrittHaelt(pi, event, payload, 'gegner')) return;
  for (const oi of (gs && gs.skillTest) ? opponentsOfGs(gs, pi) : [opponentOfGs(gs, pi)]) {
    const sid = gs.players[oi]?.socketId;
    if (sid) io.to(sid).emit(event, payload);
  }
}

module.exports = { opponentOfGs, opponentsOfGs, playerCountGs, emitToOpponentsGs, isSeat, sitzLebt, alleSeitenGs, zugFeld };
