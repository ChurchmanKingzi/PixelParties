'use strict';
// ═══════════════════════════════════════════
//  GESPIELTE POTIONS ZÄHLEN UND SPERREN
//
//  „After you have played your second Potion during a turn, you cannot play Potions for the rest of that turn" (Nicolas): Heldenskripte mit
//  `potionLockAfterN` sperren ihren Kontrolleur, sobald er so viele Potions IN EINEM ZUG gespielt hat.
//  Genutzt vom Server (Potions im eigenen Zug) und von der Engine (`_rxPotionAbschluss`: als Reaktion gespielte Potions, auch im Zug des Gegners).
//  `ps.potionsUsedThisTurn`/`ps.potionLocked` räumt der Zugbeginn des Spielers; dazwischen liegt der Gegnerzug. Der Zugstempel `_potionZaehlZug` trennt beide
//  Züge: ein neuer Zug beginnt bei 0, und eine Sperre gilt nur im Zug, in dem sie entstand (`arePotionsLockedFor`).
// ═══════════════════════════════════════════
const { heroScriptOf } = require('./_gained-effects-shared');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

/** Zählt eine gespielte Potion von `ps` (Sitz `pi`) und setzt die Sperre, wenn die Schwelle erreicht ist. */
function checkPotionLock(ps, gs, pi) {
  if (gs && ps._potionZaehlZug !== gs.turn) {
    if (ps._potionZaehlZug != null || pi !== gs.activePlayer) { ps.potionsUsedThisTurn = 0; ps.potionLocked = false; }
    ps._potionZaehlZug = gs.turn;
  }
  ps.potionsUsedThisTurn = (ps.potionsUsedThisTurn || 0) + 1;
  // Z1 (H03-21): „After YOU have played …" = KONTROLLEUR des Helden (wie `heroSideOf`/`heroesControlledBy`):
  // alle Helden, die `pi` fuehrt — eigene Spalte ohne die abgegebenen plus uebernommene der Gegenspalte.
  const spieler = (gs && gs.players) || [ps];
  for (let seite = 0; seite < spieler.length; seite++) {
    for (const hero of (spieler[seite]?.heroes || [])) {
      {   // Piggyfied Hero negiert den Heldeneffekt, Mummy Token ersetzt ihn (beides ohne Status)
        const hi = (spieler[seite].heroes || []).indexOf(hero), eng = gs?._engineRef;
        if (eng?._isHeroPiggyfied?.(seite, hi) || eng?._isHeroMummified?.(seite, hi)) continue;
      }
      // ★ W7a (H03-heroes-16, Al): die Sperre ist ein laufender Heldenpassiv — ruht bei Negation, Frost, Betäubung (wie `_isHeroEffectSilenced`).
      // ★ Welle 13 (Al, Q124): „(even if this Hero gets defeated before then)" — ein in DIESEM Zug gefallener Held (Stempel `_potionLockDiedTurn`
      // aus dem Heldentod, nur wenn sein Effekt beim Fall wirkte) sperrt trotzdem; ein lebender prüft wie bisher.
      if (!hero?.name || hero.statuses?.negated || frostStumm(gs?._engineRef, hero) || hero.statuses?.stunned || hero.statuses?.webbed) continue;
      if (hero.hp <= 0 && !(gs && hero._potionLockDiedTurn === gs.turn)) continue;
      const kontrolleur = hero.charmedBy ?? hero.permaControlBy ?? seite;
      if (gs && pi != null ? kontrolleur !== pi : seite !== 0) continue;
      const heroScript = heroScriptOf(hero);
      if (heroScript?.potionLockAfterN && ps.potionsUsedThisTurn >= heroScript.potionLockAfterN) {
        ps.potionLocked = true;
        return;
      }
    }
  }
}

/** Gilt die gesetzte Potion-Sperre im laufenden Zug? (Eine Sperre ohne Zugstempel gilt immer.) */
function potionSperreGilt(ps, gs) {
  if (!ps?.potionLocked) return false;
  return ps._potionZaehlZug == null || ps._potionZaehlZug === gs?.turn;
}

module.exports = { checkPotionLock, potionSperreGilt };
