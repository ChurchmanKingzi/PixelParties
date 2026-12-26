// ═══════════════════════════════════════════
//  CARD EFFECT: "Snowstorm Mischief"
//  Spell — Decay Magic Lv1
//
//  Freeze all Creatures on the board for 2 turns.
//  Hero targets are ignored (rules text reads
//  "all Creatures"). Iterates every face-up
//  Creature in a support zone and applies the
//  status via the standard creature-status gate
//  (Cardinal/omni-immune/Gate-shield/freeze_immune
//  / Sparkfly opp-immune all honoured).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Snowstorm Mischief';

module.exports = {
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (Freeze auf ALLE Kreaturen des Bretts), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,
  requiresTargetKind: 'creatureOnBoard',   // ohne eine betreffbare Creature wirkungslos → unspielbar

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'ice_encase' }, impactMs: 260,
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const cardDB = engine._getCardDB();

      // Collect every face-up Creature in support zones on both sides.
      const targets = [];
      for (const inst of engine.instanzenNachSeiten()) {
        if (inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        targets.push(inst);
      }

      if (targets.length === 0) {
        engine.log('snowstorm_mischief_no_targets', { player: engine.gs.players[pi]?.username });
        engine.sync();
        return;
      }

      // ★ W15a (Al, R01-10): Fläche ohne Schaden — Hand-Reaktionen (Divine Gift of Rain, Anti Magic Shield …) über alle Kreaturen des Bretts, vor dem Frost.
      {
        const sr = await engine.statusHitSurpriseWindow(ctx.card, [], 'decay_spell', {
          ziele: targets.map(inst => ({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name })),
        });
        if (sr?.effectNegated) return;
      }

      // Per-target freeze via the centralised helper (handles immunity,
      // animation, and onStatusApplied hook fire so listeners like
      // Bear Rider's hand-level recompute and Chilly Wizard's mirror
      // observe each freeze).
      let frozenCount = 0;
      await engine.batchStatusWindow('frozen', async () => {   // EIN Reaktionsfenster nach dem ganzen Effekt (The Melting)
        for (const inst of targets) {
          const applied = await engine.applyCreatureStatus(inst, 'frozen', {
            duration: 2, renew: true,   // schon Frozen: der längere Frost gilt (Entscheidung 183, Spielgestalter 26.12.2026)
            sourceOwner: pi,
            source: CARD_NAME,
            animationType: 'ice_encase',
          });
          if (applied) frozenCount++;
        }
      });
      await engine._delay(400);

      engine.log('snowstorm_mischief', {
        player: engine.gs.players[pi]?.username,
        frozen: frozenCount,
      });
      engine.sync();
    },
  },
};
