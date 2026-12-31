// ═══════════════════════════════════════════
//  SHARED: „Immediately end your turn afterwards" nach der eigenen BESCHWÖRUNG (Rebelliokai Terror Tengu, Gigantisaur Chimera)
//
//  Aus dem `onPlay` der Creature darf der Zug nicht sofort enden: Eintritts-Hooks, Beschwörungsfenster und Aktions-Meldung ihrer eigenen Beschwörung
//  liefen sonst im Zug des Gegners. Der Hebel der Engine (`gs._terrorForceEndTurn`, wie Gangster Angel) wartet, bis alles aufgelöst ist.
// ═══════════════════════════════════════════

/** Meldet das Zugende an; Simulationen ohne Server beenden den Zug wie bisher selbst. */
async function zugendeNachBeschwoerung(engine, pi, name) {
  const gs = engine.gs;
  if (gs.activePlayer !== pi || !(gs.currentPhase >= 2 && gs.currentPhase <= 4)) return;
  if (engine._inMctsSim || engine._fastMode) { await engine.advanceToPhase(pi, 5); return; }
  if (gs._terrorForceEndTurn != null) return;
  gs._terrorForceEndTurn = pi;
  gs._terrorForceEndSource = { name, owner: pi };
}

module.exports = { zugendeNachBeschwoerung };
