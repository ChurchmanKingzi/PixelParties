// ═══════════════════════════════════════════
//  CARD EFFECT: "Grunge Harpyformer"
//  Creature (Summoning Magic Lv0)
//  Archetype: Harpyformers
//
//  ① First Creature of turn = additional Action.
//  ② On summon: may search deck for a
//    "Destruction Magic" Ability, reveal and
//    add it to hand.
//  ③ Once per turn: discard a Destruction Magic
//    Ability from hand to Burn any target
//    permanently. Only unbured targets are valid.
// ═══════════════════════════════════════════

const { harpyformerInherentAction, harpyformerDiscardCost, kostenTragbar, sucheGesperrt } = require('./_harpyformer-shared');
const { hasCardType } = require('./_hooks');

const CARD_NAME    = 'Grunge Harpyformer';
const ABILITY_NAME = 'Destruction Magic';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  inherentAction: harpyformerInherentAction,

  // ── On summon: search deck for Destruction Magic ──────────────────────────
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;

      if (sucheGesperrt(ctx._engine, ctx.cardOwner)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // Suchsperre: nicht erst fragen
      if (!(ps.mainDeck || []).includes(ABILITY_NAME)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4 (Al): kein Treffer → wirkt nicht → Blob stumm

      const confirm = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Search your deck for a "${ABILITY_NAME}" Ability and add it to your hand?`,
      });
      if (!confirm) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4 (Al): abgelehntes „you may" → Blob stumm

      await engine.searchDeckForNamedCard(pi, ABILITY_NAME, CARD_NAME);
    },
  },

  // ── Once-per-turn creature effect: Burn a target permanently ─────────────
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const ps = ctx.players[ctx.cardOwner];
    if (!kostenTragbar(ctx._engine, ctx.cardOwner, ABILITY_NAME)) return false;
    // Ohne ein noch nicht brennendes Ziel würde die Karte umsonst abgeworfen.
    const engine = ctx._engine;
    return engine.gs.players.some(p => (p?.heroes || []).some(h => h?.name && h.hp > 0 && !h.statuses?.burned))
      || engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && !c.counters?.burned
        && engine.isChoosableAsCreature(c, engine.getEffectiveCardData(c) || engine._getCardDB()[c.name]));
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;

    const ok = await harpyformerDiscardCost(engine, pi, ABILITY_NAME, {
      costKind: 'burn',        // ★ v1038: Lernkanal-Lage passend zur Gegenleistung
      title: CARD_NAME,
      description: `Discard "${ABILITY_NAME}" to permanently Burn any target.`,
      source: CARD_NAME,
      logType: 'grunge_discard',
    });
    if (!ok) return false;
    engine.sync();

    // Prompt for an unburned target
    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'status',
      dealsDamage: false, // Burn only — no damage; don't wake damage-mitigation Reactions (Spectral Armor)
      title: CARD_NAME,
        // Statusangabe fuer den LERNKANAL (Als Vorgabe 9.8.): diese Karte
        // traegt Schaden UND Status. Das Ziel-Gate filtert deshalb NICHT —
        // `classifyTargetTags` stempelt stattdessen `stat:sticks` bzw.
        // `stat:blocked`, damit `targetPriors` je Karte lernt, wie stark
        // das Haften die Schadens-Rangfolge verschiebt.
        appliesStatus: 'burned',
      description: 'Choose an unburned target to Burn permanently.',
      confirmLabel: '🔥 Burn!',
      confirmClass: 'btn-danger',
      cancellable: false, // pflichtwahl: Destruction Magic already discarded
      condition: (t) => {
        if (t.type === 'hero') {
          const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
          return h && !h.statuses?.burned;
        }
        if (t.type === 'equip' && t.cardInstance) {
          return !t.cardInstance.counters?.burned;
        }
        return true;
      },
    });
    if (!target) return true;

    const tgtOwner   = target.owner;
    const tgtHeroIdx = target.heroIdx;
    const tgtSlot    = target.type === 'hero' ? -1 : target.slotIdx;

    engine._broadcastEvent('play_zone_animation', {
      type: 'flame_strike', owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: tgtSlot,
    });
    await engine._delay(500);

    if (target.type === 'hero') {
      const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
      if (tgtHero && tgtHero.hp > 0 && !tgtHero.statuses?.burned) {
        await engine.addHeroStatus(tgtOwner, tgtHeroIdx, 'burned', { permanent: true, appliedBy: pi });
      }
    } else if (target.cardInstance) {
      const inst = target.cardInstance;
      const hookCtx = {
        creature: inst, effectType: 'status', statusName: 'burned',
        source: { name: CARD_NAME, owner: pi, heroIdx },
        cancelled: false, _skipReactionCheck: true,
      };
      await engine.runHooks('beforeCreatureAffected', hookCtx);
      if (!hookCtx.cancelled) {
        const applied = await engine.applyCreatureStatus(inst, 'burned', {
          sourceOwner: pi,
          source: CARD_NAME,
          _skipAffectedWindow: true,   // W16b: Fenster oben schon aufgegangen
        });
        if (applied) engine.log('creature_burned', { card: inst.name, owner: inst.owner, by: CARD_NAME });
      }
    }

    engine.log('grunge_burn', { player: ps.username, target: target.cardName });
    engine.sync();
    return true;
  },
};
