// ═══════════════════════════════════════════
//  „Summon this Creature into the free Support Zone of ANY Hero" (Mischief Militia - Chilly Wizard, Stowaway)
//
//  Der Hero der Zielzone ist nur eine Adresse (auch besiegt, Frozen, gegnerisch). BESCHWÖREN muss trotzdem ein Hero, den der Spieler kontrolliert und der gerade handeln
//  kann (nicht Frozen, Stunned, Webbed, Bound, hart negiert) — der Hero der Zone selbst oder irgendein anderer, der die Stufe erreicht.
// ═══════════════════════════════════════════

/** Kann der Hero (Brettseite `seite`) gerade beschwören? */
function kannHandeln(engine, seite, heroIdx) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  return !engine.isHeroIncapacitated(seite, heroIdx) && !hero.statuses?.webbed && engine.canHeroPerformAction(seite, heroIdx);
}

/**
 * Skript-Felder `canBypassLevelReq` / `canBypassFreeZoneRequirement`. `taugt(engine, seite, heroIdx)` = dieser Hero erreicht die Stufe der Karte.
 * `pi` ist bei der Stufenfrage die Brettseite des gefragten Heroes; Beschwörer sind alle Heroes, die der Spieler KONTROLLIERT (übernommene zählen, abgegebene nicht).
 */
function jederHeldAlsAdresse(taugt) {
  const andererBeschwoerer = (engine, spieler, seite, heroIdx) => engine.heroesControlledBy(spieler)
    .some(({ physOwner, heroIdx: hi }) => !(physOwner === seite && hi === heroIdx) && kannHandeln(engine, physOwner, hi) && taugt(engine, physOwner, hi));
  return {
    canBypassLevelReq(gs, pi, heroIdx, cardData, engine, evalOpts) {
      return !!engine && andererBeschwoerer(engine, evalOpts?.levelSourcePi ?? pi, pi, heroIdx);
    },
    canBypassFreeZoneRequirement(gs, pi, heroIdx, cardData, engine) {
      if (!engine) return false;
      const seite = engine.heldSeiteFuer(pi, heroIdx);
      const selbst = engine.kontrolleurVonHeld(seite, heroIdx) === pi && kannHandeln(engine, seite, heroIdx);   // die Stufe prüft die Engine
      return selbst || andererBeschwoerer(engine, pi, seite, heroIdx);
    },
  };
}

module.exports = { jederHeldAlsAdresse };
