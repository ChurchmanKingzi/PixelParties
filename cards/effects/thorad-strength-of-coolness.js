// ═══════════════════════════════════════════
//  HERO EFFECT: "Thorad, Strength of Coolness"
//  Any damage this Hero deals to a single target
//  with Attacks or Spells is increased by 40 ×
//  number of cards in your Coolness Stack.
// ═══════════════════════════════════════════

const { istHeldenTraeger } = require('./_gained-effects-shared');

const CARD_NAME = 'Thorad, Strength of Coolness';
const PER_STACK = 40;

/** Schadenstypen von Attacks und Spells (jede Schule: `destruction_spell`, `decay_spell`, `magic_arts_spell` …). */
const attackOderSpell = (t) => t === 'attack' || t === 'spell' || /_spell$/.test(t || '');

/** Heldenziel: ein einzelner Treffer von Thorad (normaler Schaden und True Damage). */
async function erhoehe(ctx) {
  if (!istHeldenTraeger(ctx.card)) return;
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  if (engine.gs._spellCasterOverride) return;
  // W16c (A04-14): "to a single target" - gleiche Auslegung wie Frog Race Boat (Al): ein Schlag auf 2+ Ziele
  // (Mehrziel-Klammer) ist kein Einzelziel - Helden- und Kreaturenzweig einheitlich.
  if (!engine.istEinzeltreffer()) return;
  const stackSize = engine.getCoolnessStackSize(pi);
  if (stackSize === 0) return;
  // Filter by source: must be Thorad himself.
  const src = ctx.source;
  const heroIdx = ctx.cardHeroIdx;
  // ctx.sourceHeroIdx / ctx.casterIdx exposes the casting hero on
  // hero spells; for Attacks the source instance is the hero card.
  // Styx 28.9.: Brettseite der Quelle (`heroOwner`) muss Thorads Seite
  // sein — sonst zaehlte der gleich indizierte eigene Held des Kontrolleurs.
  const feld = ctx.cardHeroOwner ?? pi;
  const fromThorad = (ctx.sourceHeroIdx === heroIdx && ctx.casterIdx === pi && (src?.heroOwner ?? pi) === feld)
    || (src && (src.heroOwner ?? src.owner) === feld && src.heroIdx === heroIdx);
  if (!fromThorad) return;
  // Only Attack / Spell damage.
  if (!attackOderSpell(ctx.type)) return;
  ctx.modifyAmount(PER_STACK * stackSize);
}

module.exports = {
  activeIn: ['hero'],

  /** Schadensvorschau der Zielwahl. */
  estimateDamageBonus(engine, seite, heroIdx, baseDamage, damageType, opts) {
    if (!opts?.isSingleTarget || !attackOderSpell(damageType) || engine.gs._spellCasterOverride) return baseDamage;
    return baseDamage + PER_STACK * engine.getCoolnessStackSize(engine.kontrolleurVonHeld(seite, heroIdx));
  },

  hooks: {
    /**
     * Single-target hero damage from Attacks / Spells dealt by Thorad.
     * Detect "single target" by gating on a single-target damage type
     * — beforeDamage fires per target; we modify per-call as long as
     * Thorad's hero zone produced the source.
     *
     * Creature-cast spells (Skeleton Priest, Wolflesia) set
     * `gs._spellCasterOverride` for the duration of their resolve.
     * In that window the *Creature* is the caster — Thorad isn't —
     * so the bonus must be skipped even if the source's `heroIdx`
     * still anchors to Thorad's hero zone.
     */
    beforeDamage: async (ctx) => erhoehe(ctx),
    beforeTrueDamage: async (ctx) => erhoehe(ctx),   // „cannot be reduced or negated" (Rockfall, Piercer of Heavens …) verbietet nur Senkungen, der Bonus erhöht

    /**
     * Same modifier for creature damage batches when Thorad casts a
     * single-target Spell that hits a creature.
     */
    beforeCreatureDamageBatch: async (ctx) => {
      if (!istHeldenTraeger(ctx.card)) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      // Same creature-cast skip as the hero-damage branch above.
      if (engine.gs._spellCasterOverride) return;
      if (!engine.istEinzeltreffer()) return;   // W16c (A04-14): Mehrziel-Schlag = kein Einzelziel
      const stackSize = engine.getCoolnessStackSize(pi);
      if (stackSize === 0) return;
      const entries = ctx.entries || [];
      // Single-target gate: only one entry in the batch.
      if (entries.length !== 1) return;
      for (const e of entries) {
        const fromThorad = (e.source?.heroOwner ?? e.source?.owner) === (ctx.cardHeroOwner ?? pi)   // Styx 28.9.
          && e.source?.heroIdx === ctx.cardHeroIdx;
        if (!fromThorad) continue;
        if (!attackOderSpell(e.type)) continue;
        if (typeof e.modifyAmount === 'function') e.modifyAmount(PER_STACK * stackSize); else e.amount += PER_STACK * stackSize;   // Zuschlag, nicht absolut
      }
    },
  },
};
