// ═══════════════════════════════════════════
//  CARD EFFECT: "Resuscitation Potion"
//  Potion — Choose one of your defeated Heroes
//  and revive it with 50 HP. That Hero's max HP
//  become 50 and cannot be increased in any way.
//  Hard once per GAME. Deleted after use.
//
//  Targeting: only own dead heroes (hp <= 0).
//  Grayed out if no dead heroes exist.
// ═══════════════════════════════════════════

const CARD_NAME = 'Resuscitation Potion';

/** Eigene besiegte Heroes, die sich wiederbeleben lassen (nicht unter Metamorphosis of Serket; die max HP setzt die Potion selbst). */
const ziele = (gs, pi, engine) => engine.belebungsHinweise(engine.getControlledHeroTargets(pi, { defeated: true, ausserImmun: true })
  .filter(t => engine.canReviveHero(gs.players[t.owner].heroes[t.heroIdx], { maxHpCap: 50 })), { heilt: false });

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Spiel"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  // Als Pro-Spiel-Limit (`ps._oncePerGameUsed`) stempelt die Engine es auch bei einer negierten Karte selbst.
  oncePerGame: true,
  oncePerGameKey: CARD_NAME,

  isPotion: true,
  // `reviveCard`: Ohne besiegten eigenen Helden ist die Karte als
  // Suchziel/Handkarte wertlos — _cpu.js (reviveCardSituation) deckelt
  // sie dann hart, statt den kontextfreien gelernten cardValue gelten
  // zu lassen. Kein `reviveTemporary`: der Revive ist permanent.
  cpuMeta: { reviveCard: true },
  isTargetingArtifact: true, // Uses the targeting flow

  canActivate(gs, pi, engine) {
    if (gs.players[pi]?._oncePerGameUsed?.has(CARD_NAME)) return false;   // once per GAME
    // Must have at least one dead hero
    // W31a (Al, 22.10.2026: „one of your Heroes" gilt nach aktueller KONTROLLE, auch temporaer uebernommene Helden, ausser durch die Kontrolle immune):
    // „one of your defeated Heroes" = `getControlledHeroTargets(pi, { defeated: true, ausserImmun: true })` (`owner` = Brettseite).
    if (engine) return ziele(gs, pi, engine).length > 0;
    const ps = gs.players[pi];
    return (ps.heroes || []).some(h => h?.name && h.hp <= 0);
  },

  getValidTargets(gs, pi, engine) {
    if (engine) return ziele(gs, pi, engine);
    const ps = gs.players[pi];
    const targets = [];
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (!hero?.name) continue;
      if (hero.hp > 0) continue; // Only dead heroes
      targets.push({
        id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi, cardName: hero.name,
      });
    }
    return targets;
  },

  targetingConfig: {
    description: 'Choose a defeated Hero to revive with 50 HP.',
    confirmLabel: '✨ Revive!',
    confirmClass: 'btn-success',
    cancellable: true,
    greenSelect: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1 },
  },

  validateSelection: (selectedIds) => selectedIds && selectedIds.length === 1,

  animationType: 'holy_revival',

  resolve: async (engine, pi, selectedIds, validTargets) => {
    if (!selectedIds || selectedIds.length === 0) return false;

    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target || target.type !== 'hero') return false;

    const feld = target.owner ?? pi;   // W31a: Brettseite des (kontrollierten) Helden
    const hero = engine.gs.players[feld]?.heroes?.[target.heroIdx];
    if (!hero?.name) return false;
    if (hero.hp > 0) return false; // Safety: hero must actually be dead

    // Claim once-per-game
    const ps = engine.gs.players[pi];
    (ps._oncePerGameUsed || (ps._oncePerGameUsed = new Set())).add(CARD_NAME);

    // Revive with 50 HP, cap max HP at 50
    await engine.actionReviveHero(feld, target.heroIdx, 50, {
      maxHpCap: 50,
      source: 'Resuscitation Potion',
    });

    return true;
  },
};
