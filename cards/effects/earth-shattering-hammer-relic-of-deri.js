// ═══════════════════════════════════════════
//  CARD EFFECT: "Earth-Shattering Hammer, Relic of Deri"
//  Artifact (Equipment, Cost 10)
//
//  ① Equipped Hero gains +10 ATK.
//  ② Aufstieg von "Layn, Defender of Deri": sie
//    prüft selbst, ob sie den Hammer trägt
//    (`refreshAscensionReadiness`).
//  ③ Whenever the equipped Hero hits exactly
//    1 Hero with an Attack, the player may
//    choose a card in one of that Hero's
//    Support Zones and send it to the discard
//    pile. All protection systems (Gate Shield,
//    Monia, immovable) apply via actionDestroyCard.
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

const CARD_NAME     = 'Earth-Shattering Hammer, Relic of Deri';
const ATK_BONUS     = 10;

module.exports = {
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // Definitely not Andras: sein Treffer-Effekt „genau 1 Ziel" läuft je Folgetreffer (Engine `_nurEinzelTreffer`, `_second-target-shared.js › alleZieleTreffen`).
  einzelTrefferListener: true,
  trefferEffekt: true,   // auch der verzögerte Schlag von Expedition (`meldeNurTreffer`, Entscheidung 139)

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],

  hooks: {
    // ── Equip: grant ATK ──────────────────────────────────────────────────

    onPlay: (ctx) => {
      ctx.grantAtk(ATK_BONUS);
    },

    onGameStart: (ctx) => {
      if ((ctx.card.counters.atkGranted || 0) > 0) return;
      ctx.grantAtk(ATK_BONUS);
    },

    // ── Unequip: revoke ATK ───────────────────────────────────────────────

    onCardLeaveZone: (ctx) => {
      if (!verlaesstSelbst(ctx)) return;
      ctx.revokeAtk();
    },

    // ── After an Attack resolves: offer to destroy a support zone card ────

    afterSpellResolved: async (ctx) => {
      if (!ctx.spellCardData || ctx.spellCardData.cardType !== 'Attack') return;
      if (ctx.casterIdx !== ctx.cardOwner || ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: gleicher Index reicht nicht — gleiche Brettseite (geliehener Held).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;

      // Exactly 1 Hero target (not a creature)
      const targets = ctx.damageTargets || [];
      if (targets.length !== 1 || targets[0].type !== 'hero') return;

      const engine    = ctx._engine;
      const gs        = engine.gs;
      const pi        = ctx.cardOwner;
      const tgt       = targets[0];
      const tgtOwner  = tgt.owner;
      const tgtHeroIdx = tgt.heroIdx;

      // Build list of cards in the target hero's support zones
      const supportTargets = [];
      const supportZones = gs.players[tgtOwner]?.supportZones?.[tgtHeroIdx] || [];
      for (let si = 0; si < supportZones.length; si++) {
        const slot = supportZones[si] || [];
        if (slot.length === 0) continue;
        const insts = engine.cardInstances.filter(c =>
          c.zone === 'support' && engine.physicalSide(c) === tgtOwner &&
          c.heroIdx === tgtHeroIdx && c.zoneSlot === si,
        );
        if (insts.length === 0) continue;
        const ziel = {
          id: `equip-${tgtOwner}-${tgtHeroIdx}-${si}`,
          type: 'equip',
          owner: tgtOwner,
          heroIdx: tgtHeroIdx,
          slotIdx: si,
          cardName: insts[0].name,
          cardInstance: insts[0],
        };
        // Darion: jede Karte des Stapels ist waehlbar, auch eine Cloak of Edge (sonst fragt die Engine nicht nach)
        if (insts.length > 1) ziel._erlaubteInstanzen = insts.map(i => i.id);
        supportTargets.push(ziel);
      }

      if (supportTargets.length === 0) return;

      // Prompt: optionally choose a card to destroy
      const selectedIds = await engine.promptEffectTarget(pi, supportTargets, {
        title: CARD_NAME,
        description: `Choose a card in ${gs.players[tgtOwner]?.heroes?.[tgtHeroIdx]?.name}'s Support Zone to send to the discard pile.`,
        confirmLabel: '🔨 Destroy!',
        confirmClass: 'btn-danger',
        cancellable: true,
        maxTotal: 1,
        minRequired: 1,
      });

      if (!selectedIds || selectedIds.length === 0) return;

      const chosen = supportTargets.find(t => t.id === selectedIds[0]);
      if (!chosen?.cardInstance) return;

      engine._broadcastEvent('play_zone_animation', {
        type: 'explosion',
        owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: chosen.slotIdx,
      });
      await engine._delay(400);

      await engine.actionDestroyCard(
        { name: CARD_NAME, owner: pi, heroOwner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx },
        chosen.cardInstance,
      );

      engine.log('hammer_destroy', {
        player: gs.players[pi]?.username,
        destroyed: chosen.cardName,
        targetHero: gs.players[tgtOwner]?.heroes?.[tgtHeroIdx]?.name,
      });
      engine.sync();
    },
  },
};
