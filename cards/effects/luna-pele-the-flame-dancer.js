// ═══════════════════════════════════════════
//  CARD EFFECT: "Luna Pele, the Flame Dancer"
//  Hero (400 HP, 40 ATK — Destruction Magic + Singing)
//
//  "Whenever a target is Poisoned, it is also Burned
//   for the rest of the game. Up to 4 times per turn,
//   when a target is Burned, draw 1 card."
//
//  Two passive effects, both active only while
//  this Hero is alive on the board:
//
//  1. POISON → BURN (rest-of-game). Whenever a
//     target (Hero or Creature) gets Poisoned,
//     also Burn it permanently (Hero: `permanent:
//     true`, Creature: Burn ohne Dauer), so the
//     Burn never expires at end of turn (still
//     cleansable by Beer / Tea / Cure). Skips if
//     the target is already Burned (avoids the
//     re-application cascade that re-fires
//     `onStatusApplied`); instead, an existing Hero
//     Burn is upgraded in-place to `permanent: true`.
//
//  2. BURN → DRAW, capped at 4 per turn. Whenever
//     a target (Hero or Creature) gets Burned, this
//     Luna draws 1 card. Cap is per-Luna (each Luna
//     instance tracks its own counter, `_charges`).
//
//  ─── Scope note ─────────────────────────────
//  „target" = Heroes UND Creatures: `addHeroStatus`,
//  `actionAddStatus` und `applyCreatureStatus` feuern
//  alle `onStatusApplied` (Kreaturen mit `_onCreature`,
//  W16f). Nur ein Status, der wirklich GILT, zaehlt:
//  ein Abfaenger (Resistance, geliehene Resistance bei
//  Lizbeth) laeuft im Status-Fenster zuerst
//  (`hookPriority`) und bricht es ab — Luna sieht den
//  verschluckten Burn/Poison dann gar nicht und zieht
//  nicht (Pool-Befund Branden, 1.12.2026).
// ═══════════════════════════════════════════

const CARD_NAME = 'Luna Pele, the Flame Dancer';
const BURN_DRAW_CAP = 4;
const { usesLeft, spendUse } = require('./_charges');
const USE_KEY = 'lunaBurnDraw';

module.exports = {
  // Ladungsanzeige am Heldenportrait (Als Vorgabe 16.8.).
  chargesPerTurn: BURN_DRAW_CAP,
  chargeKey: USE_KEY,
  activeIn: ['hero'],

  hooks: {
    onStatusApplied: async (ctx) => {
      // Both `addHeroStatus` (uses `statusName`) and the generic
      // `actionAddStatus` (uses `status`) fire this hook, with
      // different field names — read both for safety.
      const statusName = ctx.statusName || ctx.status;
      if (!statusName) return;

      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      // Styx 28.9.: Luna selbst auf der Brettseite, Ziehen beim Kontrolleur.
      const luna   = ctx.attachedHero ?? gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[ctx.cardHeroIdx];
      if (!luna?.name || luna.hp <= 0) return;

      // ── Effect 1: Poisoned → also permanently Burned ────────────
      if (statusName === 'poisoned') {
        const target    = ctx.target;
        const heroOwner = ctx.heroOwner;
        const heroIdx   = ctx.heroIdx;
        if (target && target.hp !== undefined && heroOwner != null && heroIdx != null) {
          // Already burned: upgrade in-place to permanent (no hook
          // fire — avoids the re-application cascade that would
          // re-trigger every onStatusApplied listener including a
          // mirrored Luna on the other side).
          if (target.statuses?.burned) {
            // Engine-direkt (1.12.2026): das Aufwerten zu „for the rest of the game" ist eine Wirkung Lunas auf den Helden — Tor
            // `heroNonDamageEffectBlocked` (Golden Apple & Co., Effekt-/Spell-Immunität, Resistance) vor dem Schreiben.
            if (!target.statuses.burned.permanent
                && !(await engine.heroNonDamageEffectBlocked(heroOwner, heroIdx, 'status_modify', { sourceOwner: pi, source: CARD_NAME }))
                && target.statuses?.burned) {
              target.statuses.burned.permanent = true;   // engine-direkt-ok: Marke am liegenden Burn NACH dem Tor `heroNonDamageEffectBlocked`
              engine.log('luna_pele_burn_upgrade', {
                player: gs.players[pi]?.username,
                target: target.name,
              });
              engine.sync();
            }
          } else {
            await engine.addHeroStatus(heroOwner, heroIdx, 'burned', {
              permanent: true,
              appliedBy: pi,
              _skipReactionCheck: true,
              festesZiel: true,   // „it is also Burned": dasselbe Ziel, das eben vergiftet wurde (Als Ruling 9.10.)
            });
            engine.log('luna_pele_burn_apply', {
              player: gs.players[pi]?.username,
              target: target.name,
            });
          }
        }
        // W16f (H03-08): „a target" gilt auch für Kreaturen — `applyCreatureStatus` feuert den Hook mit `_onCreature` (siehe Kopfkommentar
        // oben). Ein Burn auf einer Kreatur ohne Dauer bleibt liegen (= „rest of the game"); er löst seinen eigenen Hook
        // aus, der Effekt 2 (Ziehen) für beide Lunas bedient.
        else if (ctx._onCreature && target?.zone === 'support' && !target.counters?.burned) {
          await engine.applyCreatureStatus(target, 'burned', {
            sourceOwner: pi,
            source: { name: CARD_NAME, owner: pi },
            _skipBoardGuard: true,
          });
          engine.log('luna_pele_burn_apply', { player: gs.players[pi]?.username, target: target.name });
        }
        // Fall through — even if effect 1 triggered, effect 2 must
        // also be checked (the burn application above will fire its
        // own onStatusApplied('burned') which separately runs effect
        // 2 for both Lunas; this current hook's path is on
        // 'poisoned', which the burn-draw branch ignores).
      }

      // ── Effect 2: a target was Burned → draw 1 (cap 4 per turn) ──
      if (statusName === 'burned') {
        if (ctx.wasAlreadyActive) return;   // brannte schon: ein erneuter Burn verbrennt niemanden neu
        // Rundenstempel und Kappe im gemeinsamen Zaehler (v421).
        if (!spendUse(luna, gs, { key: USE_KEY, max: BURN_DRAW_CAP })) return;
        await engine.actionDrawCards(pi, 1);
        engine.log('luna_pele_draw', {
          player: gs.players[pi]?.username,
          drawnThisTurn: BURN_DRAW_CAP - usesLeft(luna, gs, { key: USE_KEY, max: BURN_DRAW_CAP }),
        });
      }
    },
  },
};
