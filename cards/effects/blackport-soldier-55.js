'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Blackport Soldier #55"
//  Creature (Normal, Lv0, 50 HP, Summoning Magic) — PP WAW
//
//  „While you control this Creature, Creatures you control are unaffected by your other cards and effects (except their own effects)."
//
//  ── Auslegung (Spielgestalter 18.12.2026) ───────────────────────────────
//  • ALLE Kreaturen des Kontrolleurs (auch Blackport Soldier #55 selbst) sind unbeeinflusst von den ANDEREN Karten und Effekten DERSELBEN Seite — Schaden (Armageddon …), Zerstören, Bounce/
//    Bewegen, Buffs, Heilung, Status, Negieren, Opfern. Ausgenommen sind die EIGENEN Effekte der Kreatur (Quelle = die Kreatur selbst). Effekte des Gegners wirken normal.
//  • Die Kreaturen bleiben LEGALE ZIELE für Zielwahlen (Book of Doom …) — der Effekt verpufft nur wirkungslos an ihnen (Immunität, kein Zielschutz).
//  • Opfern: eigene Kreaturen sind keine Opferkandidaten mehr (`getSacrificableCreatures`); das Zurücknehmen einer eigenen Deepsea-Kreatur durch die eigene Beschwörung entfällt (`_bounceableAt`).
//  • Gleichzeitig getroffen (Armageddon): Schadensstapel markieren ALLE Einträge vor der ersten Wirkung (`_markCreatureDamageImmunity`) — fällt #55 im selben Stapel (z. B. durch eine
//    gegnerische Quelle), hat er die anderen eigenen Kreaturen für diesen Stapel noch geschützt.
//  • Die Wirkung ist passiv und ruht, solange #55 negiert/eingefroren/betäubt ist (`isCreatureEffectSuppressed`, `isCardPassiveDormant`).
//
//  ── Technik ─────────────────────────────────────────────────────────────
//  Skript-Vertrag `guardsCreatureFromOwn(engine, inst, sourceOwner, source, guardInst)` (Engine: `_boardGuardsCreatureOwn`, gelesen von `kreaturGegnerEffektImmun`, `isOppEffectImmuneFrom`,
//  `isOppDamageImmuneFrom` — dieselben Sperrstellen wie Golden Wings / Board of Kings). Idas „ignoriert unaffected" gilt wie dort (`ignoreUnaffected`).
// ═══════════════════════════════════════════

const CARD_NAME = 'Blackport Soldier #55';

/** Ist `source` die Kreatur `inst` selbst (ihre EIGENE Wirkung)? */
function istEigeneWirkung(inst, source) {
  if (!source || !inst) return false;
  if (typeof source === 'object') {
    if (source.id != null && source.id === inst.id) return true;
    if (source.id == null && (source.name || source.cardName) === inst.name) return true;   // nur Name bekannt (Kopien derselben Karte sind ununterscheidbar)
    return false;
  }
  return source === inst.name;
}

module.exports = {
  activeIn: ['support'],

  guardsCreatureFromOwn(engine, inst, sourceOwner, source, guardInst) {
    if (!inst || !guardInst || inst.zone !== 'support' || inst.faceDown) return false;
    const seite = guardInst.controller ?? guardInst.owner;
    if ((inst.controller ?? inst.owner) !== seite || sourceOwner !== seite) return false;   // nur die Kreaturen des Kontrolleurs, nur Quellen seiner Seite
    const cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name];
    if (cd && !(cd.cardType === 'Creature' || String(cd.cardType || '').split('/').includes('Creature'))) return false;
    return !istEigeneWirkung(inst, source);
  },

  _test: { istEigeneWirkung, CARD_NAME },
};
