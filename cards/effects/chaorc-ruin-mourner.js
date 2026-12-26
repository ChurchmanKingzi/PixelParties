// ═══════════════════════════════════════════
//  CARD EFFECT: "Chaorc Ruin Mourner"
//  Creature (Summoning Magic Lv4, 50 HP)
//
//  "This card's level in your hand is reduced by the number of targets
//   you've sacrificed since the start of this turn. Up to 4 times per
//   turn, when you sacrifice a target, choose a target and deal 80
//   damage to it."
//
//  Two independent pieces:
//
//   1. Hand level reduction — `reduceCardLevel` returns the controller's
//      per-turn sacrifice tally (`ps._creaturesSacrificedThisTurn`, kept
//      by the engine). The engine's `_applyCardLevelReductions` already
//      walks every owned instance that exports `reduceCardLevel`, sums
//      the results and clamps at 0, so a Lv4 Ruin Mourner becomes Lv0
//      after four sacrifices. We dedup to the lowest-id owned copy so
//      two Ruin Mourners don't double-count the reduction onto each
//      other.
//
//   2. The burn — a board passive (Support Zone) listening on
//      `onCreatureSacrificed`. Each time you sacrifice your own Creature
//      you MAY deal 80 damage to any target, up to four times per turn.
//      Declining (cancel) does not spend a use.
// ═══════════════════════════════════════════

const { isOwnSacrifice } = require('./_chaorcs-shared');

const CARD_NAME = 'Chaorc Ruin Mourner';
const MAX_BURNS = 4;

const { usesLeft, spendUse } = require('./_charges');
const USE_KEY = 'ruinBurn';
module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'explosion' }, impactMs: 260,
  },

  // Ladungsanzeige oben rechts (Als Vorgabe 16.8.): nur LESEN,
  // niemals den Zaehler anfassen — laeuft bei jedem Zustandsversand.
  chargesPerTurn: 4,
  chargeKey: USE_KEY,
  activeIn: ['hand', 'support'],

  /**
   * Lower this card's level in hand by the controller's sacrifices
   * this turn. Only the lowest-id owned copy contributes, so the
   * per-name reduction the engine applies is exactly the tally (not a
   * multiple of it when several copies are in play).
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst, heroIdx, evalOpts) {
    if (!cardData || cardData.name !== CARD_NAME) return 0;
    // "This card's level in your HAND is reduced" — never while it sits
    // in the deck / discard / deleted pile. `evalOpts.pileSide` is set
    // for those evaluations (e.g. Ladder to the Sky's deck search), so
    // bail and report the printed level there.
    if (evalOpts?.pileSide || (evalOpts?.inst && !['hand', 'creationZone'].includes(evalOpts.inst.zone))) return 0;   // nur „in your hand": nicht im Stapel, nicht für eine Karte auf dem Brett
    // Nur eine Kopie zaehlt — gemeinsamer Helfer (v1293).
    if (!require('./_hooks').selbstsenkungZaehlt(engine, inst, CARD_NAME, ownerIdx)) return 0;
    // Als Ruling (Al 26.10.): „Sie sollten zählen" — auch geopferte HELDEN sind „targets you've sacrificed" (Kreaturen- plus Helden-Opfer dieses Zuges).
    const _ps = engine.gs.players[ownerIdx];
    return Math.max(0, (_ps?._creaturesSacrificedThisTurn || 0) + (_ps?._heroesSacrificedThisTurn || 0));
  },

  hooks: {
    onCreatureSacrificed: async (ctx) => {
      // Board passive only — the burn is a property of the Creature in
      // play, not the copy sitting in hand.
      if (ctx.cardZone !== 'support') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardController ?? ctx.cardOwner;
      // `isOwnSacrifice` excludes the self-instance (Ruin Mourner can't
      // react to its OWN sacrifice — it's leaving the board) while still
      // allowing a separate copy's sacrifice to trigger the burn.
      if (!isOwnSacrifice(ctx, pi)) return;

      // Erst wenn das Opfer wirklich weg ist — ein gerettetes (Barrier of Undying, Great Immortal Hydra) löst nichts aus.
      await engine.nachOpfer(ctx.creature, async () => { if (ctx.card.zone === 'support') await burn(ctx, pi, ctx.creature?.id); });
    },

    // Als Ruling (Al 26.10.): „Sie sollten zählen" — ein geopferter HELD ist ebenfalls „a target you sacrifice" (Divine Gift of Sacrifice, Teocuilatl, Pharaoh …; Hook
    // `onHeroSacrificed` aus `actionDefeatHero` mit `isSacrifice`, wie bei Thuly/Sacrificial Dagger). Opferer = `source.owner`; ein Tod durch HP-Kosten ist kein Opfer (feuert nicht).
    onHeroSacrificed: async (ctx) => {
      if (ctx.cardZone !== 'support') return;
      const engine = ctx._engine;
      const pi = ctx.cardController ?? ctx.cardOwner;
      const opferer = ctx.source?.controller ?? ctx.source?.owner ?? (ctx.hero ? engine.heroSideOf(ctx.heroOwner, ctx.hero) : null);
      if (opferer !== pi) return;
      await burn(ctx, pi, null);
    },
  },

  cpuMeta: {
    // Cheap body that converts sacrifices into 80-damage pings — credit
    // ally deaths as fuel for its on-sacrifice burn.
    chainSource: {
      isArmed: (engine, inst) => {
        return inst.zone === 'support'
          && usesLeft(inst, engine.gs, { key: USE_KEY, max: MAX_BURNS }) > 0;
      },
      triggersOn: (engine, tributeInst, sourceInst) =>
        (tributeInst.controller ?? tributeInst.owner) === (sourceInst.controller ?? sourceInst.owner),
      valuePerTrigger: 80,
    },
  },
};

/**
 * Der 80-Schaden-Auslöser („Up to 4 times per turn, when you sacrifice a target, choose a target and deal 80 damage to it") — EIN Körper für beide Wege:
 * Kreaturen-Opfer (`onCreatureSacrificed`) und Helden-Opfer (`onHeroSacrificed`; Als Ruling Al 26.10.: „Sie sollten zählen"); die 4 Nutzungen je Zug gelten gemeinsam.
 * `sacrificedId` = die gerade geopferte Kreatur (kein Brennziel, sie verlässt das Brett); bei einem Helden-Opfer `null`.
 */
async function burn(ctx, pi, sacrificedId) {
  const engine = ctx._engine;
  const gs = engine.gs;
  // Kappe von 4 Nutzungen je Ruin-Mourner-Instanz. Rundenstempel
  // und Kappe stecken seit v417 im gemeinsamen Zaehler.
  const freiRB = usesLeft(ctx.card, gs, { key: USE_KEY, max: MAX_BURNS });
  if (freiRB <= 0) return;

  const heroIdx = ctx.cardHeroIdx;
  // The tribute that triggered this burn is already marked for death —
  // `onCreatureSacrificed` fires BEFORE the destroy, so it still
  // physically occupies its Support slot right now, but it must NOT be
  // a valid burn target (it's leaving the board regardless). Exclude
  // it from the picker via the prompt's `condition` filter (`sacrificedId`).
  const target = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'creature',
    baseDamage: 80,
    title: CARD_NAME,
    description: `You may deal 80 damage to a target. (${freiRB} use${freiRB !== 1 ? 's' : ''} left this turn.)`,
    confirmLabel: '💀 80 Damage!',
    confirmClass: 'btn-danger',
    cancellable: true,
    condition: (t) => !(sacrificedId != null && t.cardInstance?.id === sacrificedId),
  });
  if (!target) return; // declined — use not spent

  spendUse(ctx.card, gs, { key: USE_KEY, max: MAX_BURNS });

  const slot = target.type === 'hero' ? -1 : target.slotIdx;
  engine._broadcastEvent('play_zone_animation', {
    type: 'explosion', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: slot ?? -1,
  });
  await engine._delay(400);

  const source = { name: CARD_NAME, owner: pi, heroIdx };
  if (target.type === 'hero') {
    const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (tgtHero && tgtHero.hp > 0) await engine.actionDealDamage(source, tgtHero, 80, 'creature');
  } else if (target.cardInstance) {
    const live = engine.cardInstances.find(c2 => c2.id === target.cardInstance.id);
    if (live && live.zone === 'support') {
      await engine.actionDealCreatureDamage(source, live, 80, 'creature', { sourceOwner: pi, canBeNegated: true });
    }
  }
  engine.log('ruin_mourner_burn', {
    player: gs.players[pi]?.username, used: MAX_BURNS - usesLeft(ctx.card, gs, { key: USE_KEY, max: MAX_BURNS }), target: target.cardName || target.type,
  });
  engine.sync();
}
