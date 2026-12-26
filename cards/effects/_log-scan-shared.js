// ═══════════════════════════════════════════
//  SHARED: In-Flight-Schutz für actionLog-Scans
//
//  Kartenskripte, die "erster X diese Runde"-Bedingungen über einen
//  Scan des engine.actionLog prüfen (Fire Bolts, Kitsune
//  Transformation, Tengu Windstorm), verließen sich auf die Annahme,
//  dass der eigene spell_played-Eintrag beim Betreten von onPlay noch
//  NICHT im Log steht (er feuert normalerweise erst mit dem ersten
//  Prompt/Reveal). `maybeFireCpuRevealEarly` bricht diese Annahme für
//  LIVE-CPU-Plays: dort feuert der Eintrag VOR der Resolution, damit
//  die Ankündigung der Animation vorausläuft — der Scan sah die
//  eigene Karte und meldete fälschlich "war schon dran" (Als
//  Fire-Bolts-Report: 50 statt 200 Recoil trotz inhärentem Play;
//  MCTS-Rollouts überspringen das Early-Reveal und rechneten mit 200
//  — Simulation und Realität divergierten).
//
//  Lösung: Der Resolving-Spell-Stack (gs._resolvingSpellStack) kennt
//  alle Spells, die gerade in Resolution sind. Scans iterieren den
//  Log RÜCKWÄRTS und verrechnen die neuesten passenden Einträge gegen
//  dieses Multiset — was in-flight ist, zählt nicht als "früher
//  gespielt". Steht der eigene Log-Eintrag noch aus (_pendingPlayLog
//  nicht gefeuert — Normalfall bei Menschen-Plays), wird die pending-
//  Karte vorab aus dem Multiset entfernt, sonst würde der Eintrag
//  eines FRÜHEREN, bereits resolvedeten Casts derselben Karte
//  geschluckt (Zweitcast-Randfall).
// ═══════════════════════════════════════════

/**
 * Multiset der Spells, die in Resolution sind UND bereits einen
 * eigenen Log-Eintrag haben. Verwendung im Scan (rückwärts!):
 *   if (inFlight[entry.card] > 0) { inFlight[entry.card]--; continue; }
 */
function inFlightSpellMultiset(engine) {
  const m = Object.create(null);
  for (const nm of (engine.gs?._resolvingSpellStack || [])) {
    m[nm] = (m[nm] || 0) + 1;
  }
  const pendingCard = engine.gs?._pendingPlayLog?.data?.card;
  if (pendingCard && m[pendingCard] > 0) m[pendingCard]--;
  return m;
}

/**
 * ★ 15.12.2026 (Rubin, Rückwirkung): hat dieser Spieler in DIESEM Zug schon einen Spell der Schule `school` gewirkt?
 * Dieselbe Log-Auswertung wie Fire Bolts („first Destruction Magic Spell"): gespielte Spell-Karten (`spell_played`), Sofort-Güsse (`immediate_action`)
 * Effekte, die als Spell zählen (`effect_counted_as_spell`: Alice, aktivierte Surprises — Schulen aus der Kartendatenbank, das Log nennt bei zwei Schulen nur eine) und Reaction-Spells aus der
 * Hand (`ps._reaktionsSpells`, `zaehleAlsArt`) — der Zauber, der GERADE aufgelöst wird (in-flight), zählt nicht als „früher".
 */
function schoolSpellSeenThisTurn(engine, playerIdx, school) {
  const currentTurn = engine.gs.turn;
  const playerName = engine.gs.players[playerIdx]?.username;
  const cardDB = engine._getCardDB();
  const inFlight = inFlightSpellMultiset(engine);
  const hatSchule = (n) => { const cd = cardDB[n]; return !!cd && (cd.spellSchool1 === school || cd.spellSchool2 === school); };
  const rx = engine.gs.players[playerIdx]?._reaktionsSpells;
  const laeuft = !!engine.gs.players[playerIdx]?._resolvingCard || (engine.gs._resolvingSpellStack || []).length > 0;
  if (rx?.turn === currentTurn && rx.liste.some(r => hatSchule(r.name) && !(laeuft && r.neben))) return true;
  const entries = engine.actionLog || [];
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i];
    if (entry.turn !== currentTurn) continue;
    if (entry.type === 'effect_counted_as_spell') {
      if (entry.player === playerName && (entry.school === school || hatSchule(entry.card))) return true;
      continue;
    }
    if (entry.type !== 'spell_played' && entry.type !== 'immediate_action') continue;
    if (entry.player !== playerName) continue;
    if (!hatSchule(entry.card)) continue;
    if (inFlight[entry.card] > 0) { inFlight[entry.card]--; continue; }
    return true;
  }
  return false;
}

module.exports = { inFlightSpellMultiset, schoolSpellSeenThisTurn };
