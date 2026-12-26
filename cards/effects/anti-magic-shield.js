// ═══════════════════════════════════════════
//  CARD EFFECT: "Anti Magic Shield"
//  Spell (Post-Target Reaction) — Magic Arts Lv1
//  When a hero that can use this is targeted by
//  an opponent's Spell whose level <= that hero's
//  Magic Arts level, negate the Spell entirely.
// ═══════════════════════════════════════════

const CARD_NAME = 'Anti Magic Shield';

/** Stufe des gegnerischen Spells; null = keine Quelle, auf die die Karte antwortet. */
function spellStufe(engine, pi, sourceCard, damageType) {
  if ((sourceCard?.controller ?? sourceCard?.owner ?? -1) === pi) return null;   // „an opponent's Spell"
  const srcData = engine._getCardDB()[sourceCard?.name];
  if (srcData?.cardType === 'Spell') return engine.spellStufeImFlug(srcData, sourceCard, pi);
  // W32a (Al, 22.10.2026): ein Heldeneffekt, der als Spell zählt (Alice), hat als Stufe das ABILITY-LEVEL seines Helden (Destruction Magic) — nicht mehr fix 0.
  return /_spell$/.test(damageType || '') ? (engine._heldenEffektStufe?.(sourceCard?.name, damageType, sourceCard) ?? 0) : null;
}

/** Ist `t` ein getroffener Hero, den `pi` kontrolliert (auch ein uebernommener der Gegenspalte, W20c), der die Karte wirken kann und genug Magic Arts hat? */
function heldPasst(engine, pi, t, stufe) {
  if (t?.type !== 'hero' || engine.zielSeite(t) !== pi) return false;
  if (!engine._canHeroActivateSurprise(t.owner, t.heroIdx, CARD_NAME, { spellInHand: true, ...(t.owner !== pi ? { reaktor: pi } : {}) })) return false;
  // Engine-Helfer (W24a, N1-15): zaehlt auch Abilities in Support Zones (Xal) und Performance; Stufenvergleich, keine Skalierung (Spielgestalter 23.12.2026): ohne Magic Arts 0
  return engine.effectiveSchoolLevelForCaster('Magic Arts', pi, t.heroIdx, t.owner) >= stufe;
}

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  isPostTargetReaction: true,

  /**
   * Condition: source is opponent's Spell (or Hero-effect damage
   * "treated as a Spell" via a `_spell`-typed damageType), at least
   * one targeted hero belongs to Shield's owner AND can cast it AND
   * has Magic Arts >= spell level. For Hero-effect "Spell"s the
   * "spell level" defaults to 0 (no card-spec level to read), so
   * the level gate degenerates to "Magic Arts ≥ 0" = always true.
   */
  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard, opts) {
    const stufe = spellStufe(engine, pi, sourceCard, opts?.damageType);
    if (stufe == null) return false;
    return (targetedHeroes || []).some(t => heldPasst(engine, pi, t, stufe));
  },

  /** „When a Hero that can use this Spell is hit … the user's Magic Arts level": Wirker ist nur ein GETROFFENER eigener Hero, dessen Magic-Arts-Stufe reicht. */
  reactionCasterAllowed(gs, pi, heroIdx, engine, info, seite = pi) {
    if (!info?.postTarget) return false;
    const stufe = spellStufe(engine, pi, info.sourceCard, info.damageType);
    return stufe != null && (info.targetedHeroes || []).some(t => t.owner === seite && t.heroIdx === heroIdx && heldPasst(engine, pi, t, stufe));
  },

  /**
   * Resolve: negate the effect, play bubble animation on targeted heroes.
   */
  async postTargetResolve(engine, pi, targetedHeroes, sourceCard) {
    const gs = engine.gs;
    const ps = gs.players[pi];

    // Bubble animation on all targeted heroes belonging to this player
    for (const tgt of (targetedHeroes || [])) {
      if (tgt.type !== 'hero') continue;
      engine._broadcastEvent('anti_magic_bubble', { owner: tgt.owner, heroIdx: tgt.heroIdx });
    }
    await engine._delay(600);

    engine.log('anti_magic_shield', {
      player: ps?.username,
      negated: sourceCard?.name || 'a Spell',
    });

    engine.sync();

    // Negate the entire effect
    return { effectNegated: true };
  },
};
