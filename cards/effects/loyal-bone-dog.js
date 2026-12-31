// COST-DISCARD-CHANNEL: n/a — wirft sich selbst ab, keine Wahl aus der Hand (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Loyal Bone Dog"
//  Creature (Summoning Magic Lv1) — 50 HP
//  Archetype: Loyals
//
//  When a "Loyal" or "Skeleton" Creature you
//  control would be defeated, you may discard
//  this card from your hand to revive that
//  Creature with full HP after it dies.
//
//  This Creature is also treated as a "Skeleton"
//  Creature.
//
//  Wiring:
//    • Hand reaction via the engine's
//      `isCreaturePreDefeatReaction` window
//      (in `_engine.js`'s
//      `_checkCreaturePreDefeatHandReactions`,
//      called from `actionApplyDamageBatch`
//      before each lethal entry finalizes).
//    • Condition: dying Creature is on the same
//      side as Bone Dog's controller AND is a
//      Loyal OR a Skeleton.
//    • Resolve semantics: this is a "kill AND
//      revive" effect, not a "protect from death"
//      effect. The resolver stamps the dying
//      instance with `_reviveAfterDeath` and
//      returns `{ saved: false }` — letting the
//      lethal HP application, onCardLeaveZone,
//      and onCreatureDeath all fire normally so
//      every other on-death trigger (Loyal
//      Terrier's death-watch chain, etc.) sees
//      the creature as having actually died.
//      The engine's death-batch processor reads
//      `_reviveAfterDeath` after `_untrackCard`
//      and re-summons a fresh instance into the
//      same slot raw (no onPlay/onCardEnterZone
//      hooks — it's a revive, not a fresh play).
//    • The "treated as Skeleton" half of the
//      rules text lives in `_skeleton-shared.js`'s
//      `TREATED_AS_SKELETON` set — any current or
//      future Skeleton-tribal effect that calls
//      into `isSkeletonCreature` sees Bone Dog
//      automatically.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { isLoyalCreature } = require('./_loyal-shared');
const { isSkeletonCreature } = require('./_skeleton-shared');

const CARD_NAME = 'Loyal Bone Dog';

module.exports = {
  // Die Karte wird nur abgeworfen, nicht beschworen: kein Hero muss sie wirken können (Playtest 22.12.2026).
  reaktionOhneWirker: true,
  // Engine flag — surfaces this card in the creature pre-defeat hand
  // reaction window.
  isCreaturePreDefeatReaction: true,
  // Welle 10 (Al, Q37 / A06-rebelliokai-02): Bone Dog wird auch gegen ZERSTÖREN-Effekte angeboten (zusätzlich zu tödlichem Schaden).
  // ★ Spielgestalter-Entscheidung 16.11.2026 („Opfern gilt als defeat"): das gilt jetzt AUCH für ein Opfer (Kosten oder Effekt, `info.isSacrifice`) — der frühere
  // Ausschluss („Zerstören ja, opfern nein") entfällt. Das Opfer ist bezahlt; Bone Dog belebt die Kreatur sofort in IHREM Platz zurück (Kartentext „same Support Zone").
  // Ausnahme bleibt, was die Engine ohnehin nie als Fenster öffnet: Opfer als Beschwörungskosten (Foresta, Blue-Ice Dragon …; Welle 4/W19a).
  preDefeatOnDestroy: true,

  // Der Abwurf ist nur ein ZUSATZ: aus der Hand lässt sie sich beschwören wie jede Lv-1-Creature („This Creature is also treated as a Skeleton Creature" setzt voraus, dass sie auf dem
  // Brett liegt) — darum kein `neverPlayable`. Sie öffnet nur ihr eigenes Fenster (`isCreaturePreDefeatReaction`), nie eine Kette.
  activeIn: ['hand'],

  /**
   * Trigger condition — the engine hands over the dying creature
   * instance with the FINAL damage amount about to land, AFTER all
   * other modifiers (Cloudy, Smug Coin equivalents, Labradoodle
   * reduction). Bone Dog fires when the doomed Creature is on the
   * controller's side AND is a Loyal or Skeleton.
   */
  creaturePreDefeatCondition(gs, ownerIdx, engine, creatureInst, source, amount, type, info) {
    if (!creatureInst) return false;
    // Dying creature must be on our side.
    const targetController = creatureInst.controller ?? creatureInst.owner;
    if (targetController !== ownerIdx) return false;
    // Kehrt sie schon zurück (erste Kopie, Extra Life) oder darf sie die Ablage nicht verlassen, kann (noch) ein Bone Dog nichts tun: keine Frage, die Karte bleibt auf der Hand.
    if (creatureInst._reviveAfterDeath || !engine.darfAusAblageAufsFeld(creatureInst.name)) return false;
    // „into the same Support Zone": was dort mit ihr liegt, hält den Platz besetzt (Monster Nest unter ihr) — nur gleichnamige Creatures einer geteilten Zone (Alice) stören nicht.
    const seite = engine.physicalSide(creatureInst), { heroIdx, zoneSlot } = creatureInst;
    if ((gs.players[seite]?.supportZones?.[heroIdx]?.[zoneSlot] || []).some(n => n !== creatureInst.name)) return false;
    // Loyal OR Skeleton — Bone Dog is excluded from the dying-self
    // case implicitly: a Bone Dog only fires from HAND, so a Bone Dog
    // on the board dying could only be saved by ANOTHER Bone Dog in
    // hand, which is fine per card text.
    if (anyName(creatureInst, (n) => isLoyalCreature(n, engine))) return true;
    if (anyName(creatureInst, (n) => isSkeletonCreature(n, engine))) return true;
    return false;
  },

  /**
   * Mark the doomed creature for revive-after-death and let the
   * death proceed. The engine's death-batch processor reads
   * `_reviveAfterDeath` after onCreatureDeath has fired and
   * re-summons a fresh instance into the same slot. Returning
   * `{ saved: false }` is intentional — Bone Dog does NOT protect
   * from death; it kills then revives, so every other on-death
   * trigger (Terrier's chain, etc.) fires on the way through.
   */
  async creaturePreDefeatResolve(engine, ownerIdx, creatureInst /*, source, amount, type */) {
    if (!creatureInst) return { saved: false };
    const cardDB = engine._getCardDB();
    const cd     = cardDB[creatureInst.name];
    const maxHp  = creatureInst.counters.maxHp ?? cd?.hp ?? 0;
    if (maxHp <= 0) return { saved: false };

    creatureInst._reviveAfterDeath = {
      name: creatureInst.name,
      owner: engine.physicalSide(creatureInst), controller: engine.kontrolleurVon(creatureInst),   // sie gehorcht weiter dem, der sie kontrollierte (auch unter einem übernommenen Gegner-Hero)
      originalOwner: creatureInst.originalOwner,
      heroIdx: creatureInst.heroIdx,
      zoneSlot: creatureInst.zoneSlot,
      by: CARD_NAME,
      // Welle 10 (Al, Q38): „revive … immediately" — vor den Todes-Triggern anderer Karten (Shepherd, Terrier …) aufgelöst.
      sofort: true,
    };

    engine.log('loyal_bone_dog_save', {
      player: engine.gs.players[ownerIdx]?.username,
      target: creatureInst.name,
      restoredTo: maxHp,
    });
    engine.sync();
    return { saved: false };
  },
};
