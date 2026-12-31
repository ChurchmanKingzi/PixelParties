// ═══════════════════════════════════════════
//  CARD EFFECT: "Metal Harpyformer"
//  Creature (Summoning Magic Lv0)
//  Archetype: Harpyformers
//
//  ① First Creature of turn = additional Action.
//  ② On summon: may search deck for a "Fighting"
//    Ability, reveal and add it to hand.
//  ③ Once per turn: discard a Fighting Ability
//    from hand to deal 50 damage to any target.
// ═══════════════════════════════════════════

const { szene, kartenZone, HARPYIE_MS } = require('./_film-szenen-shared');
const { harpyformerInherentAction, harpyformerDiscardCost, kostenTragbar, sucheGesperrt } = require('./_harpyformer-shared');

const CARD_NAME    = 'Metal Harpyformer';
const ABILITY_NAME = 'Fighting';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'explosion' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  inherentAction: harpyformerInherentAction,

  // ── On summon: search deck for Fighting ───────────────────────────────────
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;

      // N5-02: unter Such-/Hand-Sperre kann die Suche nichts finden → gar nicht erst fragen, Effekt wirkt nicht → Blob stumm
      if (sucheGesperrt(engine, pi)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });
      if (!(ps.mainDeck || []).includes(ABILITY_NAME)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4 (Al): kein Treffer → wirkt nicht → Blob stumm

      const confirm = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Search your deck for a "${ABILITY_NAME}" Ability and add it to your hand?`,
      });
      if (!confirm) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4 (Al): abgelehntes „you may" → Blob stumm

      await engine.searchDeckForNamedCard(pi, ABILITY_NAME, CARD_NAME);
    },
  },

  // ── Once-per-turn creature effect: deal 50 damage ─────────────────────────
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const ps = ctx.players[ctx.cardOwner];
    return kostenTragbar(ctx._engine, ctx.cardOwner, ABILITY_NAME);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;

    const ok = await harpyformerDiscardCost(engine, pi, ABILITY_NAME, {
      costKind: 'damage',        // ★ v1038: Lernkanal-Lage passend zur Gegenleistung
      title: CARD_NAME,
      description: `Discard "${ABILITY_NAME}" to deal 50 damage to any target.`,
      source: CARD_NAME,
      logType: 'metal_discard',
    });
    if (!ok) return false;
    engine.sync();

    // Prompt for target
    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'creature',   // wie der Treffer unten: Boni des Heroes gelten nicht, die für Creature-Effekte schon
      baseDamage: 50,
      title: CARD_NAME,
      description: 'Deal 50 damage to any target.',
      confirmLabel: '⚔️ 50 Damage!',
      confirmClass: 'btn-danger',
      cancellable: false, // pflichtwahl: Fighting already discarded
    });
    if (!target) return true;

    const tgtOwner   = target.owner;
    const tgtHeroIdx = target.heroIdx;
    const tgtSlot    = target.type === 'hero' ? -1 : target.slotIdx;

    // Salve aus Metallfedern (app-fx-146), der Schaden fällt mit der Explosion am Ende
    const ziel = { owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: tgtSlot }, von = kartenZone(engine, ctx.card);
    if (von) await szene(engine, 'play_harpy_feathers', { from: von, to: ziel }, HARPYIE_MS);
    else await szene(engine, 'play_zone_animation', { type: 'explosion', ...ziel }, 400);

    // ★ v1038: Fuer den Kosten-Lernkanal zaehlt nicht nur die LAGE vor
    // der Zahlung, sondern auch, was dabei herauskam — „hat der Schaden
    // getoetet?" (Als Praezisierung 12.9.). Deshalb den Zustand VORHER
    // festhalten und danach als Ausgangs-Tag nachtragen.
    const warGegner = tgtOwner !== pi;
    let getoetet = false;
    if (target.type === 'hero') {
      const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
      if (tgtHero && tgtHero.hp > 0) {
        const stand = engine.koStand(tgtHero);
        await ctx.dealDamage(tgtHero, 50, 'creature');
        getoetet = engine.besiegtSeit(tgtHero, stand);
      }
    } else if (target.cardInstance) {
      const inst = target.cardInstance;
      await engine.actionDealCreatureDamage(
        { name: CARD_NAME, owner: pi, heroIdx },
        inst, 50, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
      getoetet = inst.zone !== 'support';
    }
    engine.noteCostDiscardOutcome(pi, CARD_NAME, [
      getoetet ? 'killed' : 'noKill',
      warGegner ? 'hitOpp' : 'hitSelf',
      target.type === 'hero' ? 'hitHero' : 'hitCreature',
    ]);

    engine.log('metal_strike', { player: ps.username, target: target.cardName });
    engine.sync();
    return true;
  },
};
