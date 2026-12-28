// ═══════════════════════════════════════════
//  CARD EFFECT: "Rings of The Lovers"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 6 cards in your hand, all Heroes you control may use all Attacks and Spells and summon
//  all Creatures at least 1 other undefeated Hero you control could use or summon."
//
//  Reine Dauerwirkung: die Engine fragt `_talisman-shared.ringeErlauben` in der Stufenprüfung, bei den Wisdom-Kosten (der Nutzer
//  zahlt sie nicht) und bei Helden-Voraussetzungen („can only be summoned by …"). Der Partner muss die Karte JETZT nutzen können
//  (nicht gefroren/betäubt/gebunden); Sperren des Nutzers („cannot summon …") gelten weiter.
// ═══════════════════════════════════════════

module.exports = {
  isEquip: true,
  activeIn: ['support'],
};
