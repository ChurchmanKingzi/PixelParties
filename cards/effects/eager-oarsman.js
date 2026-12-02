'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Eager Oarsman"
//  Creature (Normal, Lv0, 50 HP, Summoning Magic) — Race Boats
//
//  „A Hero that is equipped with a "Race Boat" Artifact and that has no Creatures in its Support Zones may summon this Creature as an additional Action."
//
//  ── Auslegung ─────────────────────────────────────────────────
//  · `inherentAction` als Funktion `(gs, pi, heroIdx, engine)`: der beschwörende Held (`heroIdx`; bei einem geliehenen Helden die Brettseite `heldSeiteFuer`) trägt ein
//    Race Boat (`bootAmHeld`, verdeckte Karten zählen nicht) UND hat gerade KEINE Creature in seinen Support Zonen (`kreaturenAmHeld`: auch Bonus-Zonen,
//    nicht gezählt: Ausrüstungen/Boote, verdeckte Surprises). Die Prüfung gilt im Moment des Spielens; beim Greying der Hand fragt die Engine je Held.
//  · Trifft das nicht zu, bleibt der normale Beschwörungsweg unverändert offen (die Karte kostet dann die gewöhnliche Aktion).
//  · Kein eigener Effekt, kein Kostenabwurf: die Zusatzaktion ist die einzige Besonderheit.
// ═══════════════════════════════════════════

const boot = require('./_race-boat-shared');

module.exports = {
  inherentAction(gs, pi, heroIdx, engine) {
    const eng = engine || gs?._engineRef;
    if (!eng) return false;
    const seite = eng.heldSeiteFuer ? eng.heldSeiteFuer(pi, heroIdx) : pi;
    const hero = gs?.players?.[seite]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    if (!boot.bootAmHeld(eng, seite, heroIdx)) return false;
    return boot.kreaturenAmHeld(eng, seite, heroIdx) === 0;
  },
};
