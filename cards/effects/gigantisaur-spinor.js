// ═══════════════════════════════════════════
//  CARD EFFECT: "Gigantisaur Spinor"
//  Creature (Normal, Lv3, Summoning Magic) — Gigantisaurs
//  HP 200
//
//  ① UNIQUENESS — shared archetype rule.
//
//  ② ACTIVE — Once per turn, discard your entire
//    hand → deal 50 × (cards discarded) damage to
//    a chosen target.
// ═══════════════════════════════════════════

const { gigantisaursCanSummon } = require('./_gigantisaurs-shared');

const CARD_NAME = 'Gigantisaur Spinor';
const PER_CARD_DAMAGE = 50;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'dino_bite' }, impactMs: 260,
  },

  activeIn: ['support'],
  canSummon: gigantisaursCanSummon,

  creatureEffect: true,
  requiresTarget: true,   // Zielwahl-Effekt: Blinded sperrt ihn (siehe _hooks.js / getActivatableCreatures)

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    // Effect is meaningless with an empty hand (zero damage).
    return (ps.hand?.length || 0) >= 1;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = engine.gs.players[pi];
    if (!ps) return false;

    // Erst das Ziel (abbrechbar, nichts bezahlt), dann sofort der Preis: „discard your entire hand to choose a target" — vor den Reaktionen auf die Zielwahl, eine Negation lässt ihn bezahlt.
    const zahler = engine.aktivierungsZahler(ctx), zahlerPs = engine.gs.players[zahler];   // unter Dark Deal: die Hand dessen, der aktiviert hat
    const handCount = zahlerPs.hand.length;
    const damagePreview = PER_CARD_DAMAGE * handCount;
    const stand = engine.negationsStand();
    let discarded = null;   // null = noch nicht bezahlt
    const abwerfen = async () => {
      if (discarded !== null) return true;
      // ★ W74c: Boris darf den Abwurf ignorieren — einmal gefragt (vor dem ersten Abwurf), die Antwort gilt für den ganzen Stapel. Die Wirkung hängt an der
      // ANZAHL der abgeworfenen Karten ("that many", "the same number"): bei Verzicht 0, der Effekt endet ohne Wirkung.
      // Der Effekt ist damit aktiviert (Sperre gestempelt), richtet aber keinen Schaden an („50 times the number of cards discarded" = 0).
      if (handCount > 0 && await engine.borisVerzicht(zahler, handCount, { source: CARD_NAME, skipVoidsEffect: true })) {
        engine.log('spinor_boris_skipped', { player: zahlerPs.username });
        discarded = 0;
        return true;
      }
      // Discard the entire hand. Walk left-to-right and use
      // `actionDiscardHandCard` so onDiscard hooks fire normally
      // (Cute Cat self-mill, Skull Necklace damage, etc.). The whole
      // hand-dump runs inside a single `withDiscardBatch` so the per-
      // card on-discard reactors resolve AFTER every card has landed
      // in the pile — multiple Glass of Marbles draws fire after the
      // entire hand is discarded, not interleaved between discards.
      const n = await engine.alsAktivierungsZahler(ctx, () => engine.withDiscardBatch(zahler, { source: CARD_NAME }, async () => {
        let abgeworfen = 0;
        while ((zahlerPs.hand?.length || 0) > 0) {
          const ok = await engine.actionDiscardHandCard(zahler, zahlerPs.hand[0], 0, { source: CARD_NAME });
          if (!ok) break;
          abgeworfen++;
        }
        return abgeworfen;
      }));
      if (n === 0) return false;
      discarded = n;
      return true;
    };
    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'creature',
      baseDamage: damagePreview,   // Vorschau mit Zuschlägen (Spirit of the Ultimate Gun)
      title: CARD_NAME,
      description: `Discard your entire hand (${handCount} card${handCount === 1 ? '' : 's'}) and deal ${damagePreview} damage to a target.`,
      confirmLabel: `🦕 Crunch! (${damagePreview})`,
      confirmClass: 'btn-danger',
      cancellable: true,
      onTargetChosen: abwerfen,
    });
    if (!target) return engine.ohneZielBenutzt(discarded !== null, stand);
    if (!discarded) { engine.sync(); return true; }   // Boris hat den Abwurf ignoriert

    const damage = PER_CARD_DAMAGE * discarded;
    if (damage <= 0) return false;

    // Brief beat so the multi-discard syncs settle before the impact.
    await engine._delay(200);

    // Dinosaur-bite animation on the target. The client scales jaw
    // size, tooth count, blood splatter, and the "CHOMP!" roar text
    // off the `damage` payload (50 = unassuming, 400 = full-force).
    // The `duration` extends with damage so the giant-jaw retreat
    // still completes before the entry is GC'd.
    const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
    // Optik (app-fx-72.jsx, `spinor_crunch`): Kiefer von links und rechts beißen zu — 1 Biss (≤ 3 Karten), 2 (≤ 7) oder 3 (mehr) im Abstand von 200 ms, erster bei 300 ms
    // (`ppFx72SpinorBisse`: gleiche Rechnung). Der Schaden kommt mit dem letzten Biss.
    const bisse = discarded <= 3 ? 1 : discarded <= 7 ? 2 : 3;
    engine._broadcastEvent('play_zone_animation', {
      type: 'spinor_crunch', owner: target.owner,
      heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
      damage, cards: discarded,
      duration: 1500,
    });
    await engine._delay(300 + (bisse - 1) * 200 + 40);

    const dmgSource = { name: CARD_NAME, owner: pi, heroIdx };
    if (target.type === 'hero') {
      const h = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (h && h.hp > 0) {
        await engine.actionDealDamage(dmgSource, h, damage, 'creature');
      }
    } else if (target.cardInstance) {
      await engine.actionDealCreatureDamage(
        dmgSource, target.cardInstance, damage, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
    }

    engine.log('spinor_smash', {
      player: ps.username, target: target.cardName,
      discarded, damage,
    });
    engine.sync();
    return true;
  },
};
