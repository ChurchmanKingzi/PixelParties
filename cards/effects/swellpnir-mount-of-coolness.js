// ═══════════════════════════════════════════
//  EQUIPMENT: "Swellpnir, Mount of Coolness"
//  Has no effect from your hand.
//
//  When it is the top of your Coolness Stack, you
//  may equip it to a Hero from there. The equipped
//  Hero may perform a second Action during the
//  Action Phase each turn, but it can only use
//  that Action for an Attack.
//
//  Implementation
//  ──────────────
//  Uses the shared `_second-action-shared` module
//  (same lifecycle Reiza, Soul Shard Ba, etc.
//  use). The shared module owns:
//   • Per-instance additional-action type registration.
//   • Host Hero badge.
//   • `_preventPhaseAdvance` gate that keeps the
//     player in Action Phase until the second
//     Action is reachable.
//   • Mid-phase fizzle when the player's universal
//     second-action slot is consumed elsewhere.
//   • Cleanup at phase-end / card-leave.
//
//  Swellpnir's only customisation is restricting
//  `allowedCategories` to `['attack']` so the
//  bonus Action can ONLY be used for an Attack.
// ═══════════════════════════════════════════

const { secondActionGrant, secondActionHooks } = require('./_second-action-shared');
const { waehleUndRuesteAus, vomStackGespielt } = require('./_coolness-shared');

const CARD_NAME = 'Swellpnir, Mount of Coolness';
const ALLOWED = ['attack'];

module.exports = {
  // ── CPU: Ziel-Intercept (Shield-of-Life-Klasse) ──────────────────
  // Cancellable Utility-Ziel ohne baseDamage fällt sonst auf den
  // Engine-Decline durch. Politik: Coolness-Equip auf den ersten legalen eigenen Helden
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const vt = payload?.validTargets || [];
    if (vt.length === 0) return undefined;
    const pick = vt[0];
    return [typeof pick === 'object' ? pick.id : pick];
  },


  isEquip: true,
  playableFromCoolnessStack: true,
  // Hand-grey: Stack-only equip. Plays from hand do nothing.
  neverPlayable: true,
  // Listeners fire only while equipped in a Support Zone.
  activeIn: ['support'],

  hooks: {
    // Pull in onActionUsed (phase-advance gate + universal-slot
    // fizzle), onAdditionalActionUsed (badge cleanup), onPhaseEnd
    // (end-of-Action-Phase cleanup), onCardLeaveZone (de-equip
    // cleanup) from the shared module.
    ...secondActionHooks,

    onPlay: async (ctx) => {
      // Only fires once Swellpnir lands in a support zone — the
      // Stack-equip flow places it via safePlaceInSupport then runs
      // onPlay scoped to this inst. Initial grant for the turn it
      // was equipped.
      // Von einem anderen Effekt angelegt statt vom Coolness Stack gespielt: wirkungslos, auch in jedem Folgezug.
      if (!vomStackGespielt(ctx.card)) { ctx.card.counters.ohneWirkung = 1; return; }
      await secondActionGrant(ctx, {
        sourceLabel: CARD_NAME,
        allowedCategories: ALLOWED,
      });
    },

    onTurnStart: async (ctx) => {
      // Re-grant at the start of each of the controller's turns —
      // the card text is "EACH turn", so every Action Phase gets a
      // fresh second-Action slot. Only fires while equipped (active
      // in 'support').
      if (ctx.activePlayer !== ctx.cardOwner || ctx.card.counters?.ohneWirkung) return;
      await secondActionGrant(ctx, {
        sourceLabel: CARD_NAME,
        allowedCategories: ALLOWED,
      });
    },

    // Der Träger kann erst in Main Phase 1 übernommen worden sein (Golden Apple, Charme …): der Zuschlag gilt für den, der ihn in der Action Phase führt (wie Zhigao; doppelt vergeben ist harmlos).
    onPhaseStart: async (ctx) => {
      if (ctx.phaseIndex !== 3 || ctx.activePlayer !== ctx.cardOwner || ctx.card.counters?.ohneWirkung) return;
      await secondActionGrant(ctx, { sourceLabel: CARD_NAME, allowedCategories: ALLOWED });
    },
  },

  async resolveFromCoolnessStack(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (engine.getCoolnessStackTop(pi) !== CARD_NAME) return { aborted: true, reason: 'not_top' };
    const ok = await waehleUndRuesteAus(engine, pi, CARD_NAME, {
      beschreibung: 'Equip Swellpnir to a Hero (auto-leftmost-free) or click a specific empty Support Zone.',
      knopf: '🐎 Mount up!',
    });
    return ok ? { played: true } : { aborted: true, reason: 'cancelled' };
  },
};
