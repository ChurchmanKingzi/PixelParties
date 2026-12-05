// ═══════════════════════════════════════════
//  CARD EFFECT: „Fern, the Ship Slave"
//  Hero (400 HP / 60 ATK — Adventurousness + Trade)
//
//  „Artifacts you equip to your Heroes (including this one) have their Costs halved
//   (rounded up)."
//
//  BAUART — reiner Dauer-Passiv, kein Hook: Die Engine fragt in `artifactPlayCost`
//  (`_equipCostHalvedFor`) nach einem lebenden, nicht stillgelegten eigenen Helden mit
//  `isEquipCostHalver`. Server (Ausrüsten, `handEquipHeroReductions`), CPU und Client lesen
//  dieselbe Rechnung.
//
//  • „you equip to your Heroes": nur Ausrüstungen (Subtype Equipment), die an einen EIGENEN
//    Helden gehen — Fern selbst eingeschlossen („including this one"); Free-Side-Ausrüstungen
//    an Helden des Gegners und alle Nicht-Ausrüstungs-Artefakte sind nicht betroffen.
//  • „Costs halved (rounded up)": Hälfte des Preises, der NACH allen anderen Rabatten und
//    Aufschlägen (Rusting Crystal ×2, Shu'Chaku, Play Money, Tsu'Ki …) zu zahlen wäre, aufgerundet.
//  • Der alte Zusatz „This only affects Artifacts with fixed Costs" entfällt mit dem neuen Text;
//    nur Artefakte mit eigener Kostenrechnung (`manualGoldCost`) bleiben ausgenommen.
//  • Wie jeder Heldenpassiv ruht er bei Frost/Betäubung/Negation und wenn Fern besiegt ist.
// ═══════════════════════════════════════════

module.exports = {
  activeIn: ['hero'],
  isEquipCostHalver: true,
};
