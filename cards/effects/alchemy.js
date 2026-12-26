// ═══════════════════════════════════════════
//  CARD EFFECT: "Alchemy"
//  Ability — Free activation during Main Phase
//  (no action cost). Hard once per turn (by name).
//
//  Lv1: Pay 8 Gold → draw 1 from Potion Deck.
//  Lv2: Pay 4 Gold → draw 1 from Potion Deck.
//  Lv3: Free → draw 1 from Potion Deck.
//
//  Cannot activate if not enough gold or potion
//  deck is empty. When unusable, the zone is NOT
//  highlighted but also NOT grayed out.
// ═══════════════════════════════════════════

const { potionZugGesperrt } = require('./_draw-block-shared');   // D1: Regel von Al
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
const ALCHEMY_VORLAUF_MS = 320;   // Kraftstrom-Kugeln Fähigkeit → Potion Deck, bevor die Potion abhebt (Client: app-fx-69)

module.exports = {
  blockedByHandLock: true,
  activeIn: ['ability'],
  freeActivation: true,

  // CPU: confirm Alchemy's own activation prompt. The CPU's free-ability
  // loop only fires Alchemy when it wants the draw (gold + non-empty Potion
  // Deck are pre-checked, and a gold→card trade is treated as always
  // tempo-positive). But the generic CPU resolver DECLINES every cancellable
  // prompt by default, which would cancel this confirm — leaving the hard
  // once-per-turn unclaimed, so the CPU re-attempts Alchemy on every Hero
  // each phase (phantom "activated Alchemy" log spam with no actual draw).
  // Confirming lets the activation resolve once and claim its HOPT.
  cpuResponse(engine, kind, promptData) {
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  // CPU threat assessment. Potion draw per turn at all levels; net gold cost
  // varies. Returning numbers lets the CPU rank hero supporters dynamically
  // (see _cpu.js heroSupportUnits).
  supportYield(level) {
    const cost = level >= 3 ? 0 : level >= 2 ? 4 : 8;
    return { potionDrawsPerTurn: 1, goldPerTurn: -cost };
  },

  // Gold demand signal for the evaluator. Returns the gold Alchemy would
  // consume if activated RIGHT NOW — or 0 if activation isn't possible
  // (HOPT claimed, potion deck empty, hero KO'd/frozen/stunned). Used to
  // tell "gold gain is valuable because we could spend it on Alchemy".
  cpuGoldCostForActivation(engine, pi, heroIdx, level) {
    const gs = engine.gs;
    const ps = gs.players?.[pi];
    if (!ps) return 0;
    if (gs.hoptUsed?.[`free-ability:Alchemy:${pi}`] === gs.turn) return 0;
    if (engine.deckLeer(pi, 'potion') || potionZugGesperrt(engine, pi)) return 0;
    const hero = ps.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return 0;
    if (frostStumm(engine, hero) || hero.statuses?.stunned) return 0;
    return level >= 3 ? 0 : level >= 2 ? 4 : 8;
  },

  /**
   * Check if Alchemy can be activated right now.
   * Requires enough gold and at least 1 card in potion deck.
   */
  // Harte CPU-Restriktion (Als Ruling): Alchemy niemals unter Hand-
  // oder Draw-Lock aktivieren — der Potion-Draw fizzlet dann
  // (actionDrawFromPotionDeck liefert []), das Gold wäre verschwendet.
  // (Frueher "CPU-only: Menschen duerfen weiterhin" - D1 hat das mit der Regel von Al abgeloest, s. canFreeActivate.)
  cpuSkipActivationWhenDrawLocked: true,

  canFreeActivate(ctx, level) {
    const ps = ctx.players[ctx.cardOwner];
    // D1 (M01-23, Regel von Al): "spend N Gold in order to draw" / "draw" - der Zug ist der ganze Nutzen, das Gold nur sein Preis
    // (Smuggler's-Pier-artig). Unter Hand-/Zieh-Sperre nicht aktivierbar: weder Gold noch Einmal-Stempel gehen fuer nichts weg.
    if (potionZugGesperrt(ctx._engine, ctx.cardOwner)) return false;
    const goldCost = level >= 3 ? 0 : level >= 2 ? 4 : 8;
    if (!ctx._engine.canAffordGold(ctx.cardOwner, goldCost)) return false;   // samt Kredit (Kent) und Goldsperre
    if (ctx._engine.deckLeer(ctx.cardOwner, 'potion')) return false;
    return true;
  },

  /**
   * Execute: pay gold, draw 1 from potion deck.
   * Returns true to claim HOPT.
   */
  async onFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = ctx.players[pi];
    // W82 (Sinister Idol, Al): die Kosten bleiben die der Stufe BEIM Aktivieren — senkt Idol die Stufe vor der Auflösung, ändert das die Kosten nicht (`ctx.kostenStufe`).
    const kostenLevel = ctx.kostenStufe ?? level;
    const goldCost = kostenLevel >= 3 ? 0 : kostenLevel >= 2 ? 4 : 8;

    // Confirmation prompt
    const confirmed = await ctx.promptConfirmEffect({
      title: 'Alchemy',
      message: goldCost > 0
        ? `Spend ${goldCost} Gold to draw 1 card from your Potion Deck?`
        : 'Draw 1 card from your Potion Deck for free?',
    });
    if (!confirmed) return false; // Cancelled — don't claim HOPT

    // Pay gold
    if (goldCost > 0) {
      if (!engine.canAffordGold(pi, goldCost)) return false; // Safety
      await engine._payCardCost(pi, goldCost);
      engine.log('gold_spent', { player: ps.username, amount: goldCost, reason: 'Alchemy' });
      engine._broadcastEvent('gold_change', { owner: pi, amount: -goldCost });
    }

    // Draw 1 from potion deck
    if (engine.deckLeer(pi, 'potion')) return false; // Safety
    // Client (app-fx-69, Trailer-Look): die Fähigkeitskarte leuchtet in den Trankfarben, Kraftstrom-Kugeln fließen ins Potion Deck; die Potion hebt erst danach ab.
    // Die Engine wartet dafür `ALCHEMY_VORLAUF_MS` (= PpFx69.ALCHEMY_VORLAUF_MS) — die einzige Wartezeit, die dieser Look verlängert.
    {
      const inst = ctx.card, abSeite = engine.physicalSide(inst);
      engine._broadcastEvent('play_zone_animation', {
        type: 'alchemy_kraftstrom', owner: pi, heroIdx: inst.heroIdx, zoneSlot: -1,
        quelle: { owner: abSeite, heroIdx: inst.heroIdx, zoneIdx: inst.zoneSlot, zoneKind: inst.zone === 'support' ? 'support' : 'ability' },
      });
      await engine._delay(ALCHEMY_VORLAUF_MS);
    }
    await engine.actionDrawFromPotionDeck(pi, 1);

    engine.sync();
    return true;
  },
};
