// ═══════════════════════════════════════════
//  CARD EFFECT: "Güldefaber, the King of Dwarfs"
//  Hero (550 HP, 70 ATK — Toughness + Wealth)
//
//  Two passives, both Gold-flavoured:
//
//  1) Active — spend your Action to gain 20 Gold.
//     Adventurousness-Lv2 mirror, but on the Hero
//     itself. Wired through the `heroEffect` +
//     `heroEffectActionCost` channel that Champion
//     the Stormbringer pioneered: the action-cost
//     bookkeeping (Action Phase main slot OR a
//     Main-Phase additional-action provider) is
//     handled entirely by server.js
//     `doActivateHeroEffect`. No once-per-turn limit:
//     only the Action itself caps it.
//
//  2) Passive trigger — once per turn, when this
//     Hero performs an Attack or Spell, gain 10
//     Gold. Tracked via a counter on Güldefaber's
//     own card instance and reset at every turn
//     start (Stellan's HOPT pattern, generalised
//     to "fires once per either-player's turn").
//     Triggered from `onAnyActionResolved` so
//     ANY Attack / Spell counts — main slot,
//     additional, inherent, free-action, even a
//     Reaction Spell on the opponent's turn —
//     matching the user's "performs an Attack or
//     Spell" wording (no "Action" qualifier).
// ═══════════════════════════════════════════

const CARD_NAME = 'Güldefaber, the King of Dwarfs';
const HOPT_KEY = '_guldefaberGoldUsed';
const ACTION_GOLD = 20;
const TRIGGER_GOLD = 10;

module.exports = {
  wirktAlsGewirkteForm: true,   // True Form: es zählt die Form beim Wirken (Entscheidung 213, `engine._formBeimWirken`)
  trefferHooks: ['onAnyActionResolved', 'onReactionResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  activeIn: ['hero'],
  heroEffect: true,
  heroEffectActionCost: true,

  // CPU threat assessment: 20 Gold from the active + 10 Gold from one
  // Attack / Spell trigger ≈ 30 / turn while Güldefaber stays alive
  // and casts at all. Conservative because not every turn includes
  // an Attack or Spell.
  supportYield() {
    return { goldPerTurn: ACTION_GOLD + TRIGGER_GOLD };
  },

  // No precondition beyond the engine's standard alive / not-frozen /
  // not-stunned / not-negated / HOPT-clean checks (handled centrally
  // in `getActiveHeroEffects`). The Action grants Gold unconditionally.
  // Ausnahme: gesperrter Goldgewinn (Tuscan Aristocrat) — die Aktion wäre verschenkt.
  canActivateHeroEffect(ctx) { return !require('./_gold-block-shared').goldGainWouldBeBlocked(ctx._engine, ctx.cardOwner); },

  /**
   * Optik (app-fx-72.jsx, `guldefaber_gold`): goldene Ringe am Helden, Münzen sprudeln hoch und fliegen zur Goldanzeige des Besitzers. Das Gold wird bei 700 ms gebucht — dann treffen die ersten
   * Münzen ein, Zahl und Anzeige ziehen mit. Zweiter Aufruf in kurzem Abstand (Aktion + Auslöser) ist unkritisch (Münzen je Aufruf).
   */
  async _goldBild(ctx, amount) {
    const engine = ctx._engine;
    engine._broadcastEvent('play_zone_animation', {
      type: 'guldefaber_gold', owner: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx: ctx.cardHeroIdx, zoneSlot: -1,
      amount, goldOwner: ctx.cardOwner, duration: 1700,
    });
    await engine._delay(700);
  },

  /**
   * Der Kartentext nennt für die 20 Gold KEINE Einmal-pro-Zug-Grenze („You may spend your Action to gain 20 Gold") — nur die Aktion begrenzt sie, wie bei Timeless King Zi.
   * „Once per turn" gehört allein zum 10-Gold-Auslöser.
   */
  stempelNegierteAktivierung() { return false; },

  async onHeroEffect(ctx) {
    ctx._skipHeroEffectHopt = true;
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    // Styx 28.9.: der Held selbst (Brettseite), Gold an den Kontrolleur.
    const hero = ctx.attachedHero ?? engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    await module.exports._goldBild(ctx, ACTION_GOLD);
    await ctx.gainGold(ACTION_GOLD);
    engine.log('guldefaber_action', {
      player: ps.username, hero: hero.name, gold: ACTION_GOLD,
    });
    return true;
  },

  hooks: {
    // „Once per turn": der Stempel trägt die ZUGNUMMER (kein Aufräumen zum Zugbeginn — der Hook liefe bei gefrorenem, betäubtem oder
    // besiegtem Güldefaber nicht). Reaction Spell im Gegnerzug und Attack im eigenen Zug lösen je einmal aus.
    // Universal "any action resolved" — fires for Spell / Attack /
    // Creature / Ability / HeroEffect plays regardless of action-slot
    // category (main / additional / inherent / free-action). Gives
    // the trigger Reaction-Spell coverage too, since reactions skip
    // `onActionUsed` (server.js:3486 isReactionSubtype filter) but
    // still flow through this hook.
    // ★ W39a (Al, 22.10.2026): „when this Hero performs an Attack or Spell" — auch ein Effekt, der als Attack/Spell dieses Helden zählt (Javelin Throw, Bamboo Staff, Alice …).
    onEffectCountedAsArt: async (ctx) => {
      if (ctx.karte) return;   // gespielte Karten laufen über `onAnyActionResolved`
      await module.exports.hooks.onAnyActionResolved({ ...ctx, actionType: ctx.art });
    },

    // Hand-/Kettenreaktion, die dieser Held wirkt („even a Reaction Spell on the opponent's turn"): die Engine meldet sie NICHT über `onAnyActionResolved`
    // (dort hängt die Aktionsfolge der Action Phase, in der eine Reaktion nicht zählt), sondern über `onReactionResolved` (`_rxAufgeloest`, `actionType` 'spell'/'attack').
    // Der Once-per-turn-Stempel unten verhindert ein Doppelt-Zählen, falls ein Weg beide Kanäle meldet.
    onReactionResolved: async (ctx) => {
      await module.exports.hooks.onAnyActionResolved(ctx);
    },

    onActionPrevented: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    onAnyActionResolved: async (ctx) => {
      // Actor must be Güldefaber on Güldefaber's owning player.
      if (ctx.playerIdx !== ctx.cardOwner) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: `heroOwner` = Brettseite des Handelnden (gleicher Index ≠ derselbe Held).
      if ((ctx.heroOwner ?? ctx.playerIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      // Filter to Attack and Spell card types.
      if (ctx.actionType !== 'attack' && ctx.actionType !== 'spell') return;
      // Once per turn — counter on the card instance.
      const card = ctx.card;
      if (!card) return;
      if (card.counters?.[HOPT_KEY] === ctx._engine.gs.turn) return;

      const engine = ctx._engine;
      const ps = engine.gs.players[ctx.cardOwner];
      const hero = ctx.attachedHero ?? engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx];
      if (!hero?.name || (hero.hp <= 0 && !ctx.schlagStand)) return;

      // Stamp the HOPT BEFORE the gold call so a re-entrant trigger
      // (chained reaction running another spell mid-resolve) can't
      // double-fire.
      if (!card.counters) card.counters = {};
      card.counters[HOPT_KEY] = engine.gs.turn;

      await module.exports._goldBild(ctx, TRIGGER_GOLD);
      await ctx.gainGold(TRIGGER_GOLD);
      engine.log('guldefaber_trigger', {
        player: ps.username, hero: hero.name,
        gold: TRIGGER_GOLD, action: ctx.actionType,
      });
    },
  },
};
