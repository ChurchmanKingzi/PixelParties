// ═══════════════════════════════════════════
//  CARD EFFECT: "Blade of the Swamp Witch"
//  Artifact (Equipment, Cost 5)
//
//  ① Equipped Hero gains +10 ATK.
//  ② Any target hit by an Attack of the equipped
//    Hero gains 1 Poison Stack (permanent).
//    Already-Poisoned targets also just receive
//    +1 stack (the stack system handles the
//    resulting +30 damage per stack naturally).
//
//  Hero targets  → engine.addHeroStatus (afterDamage)
//  Creature targets → engine.actionApplyCreaturePoison
//                     (afterCreatureDamageBatch)
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

const ATK_BONUS = 10;
const CARD_NAME = 'Blade of the Swamp Witch';

module.exports = {
  trefferHooks: ['afterDamage', 'afterCreatureDamageBatch'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  activeIn: ['support'],

  /** Der Schaden ging an ein anderes Ziel (Prophecy of Tempeste, Bubbles …): getroffen ist das gewählte Ziel, es bekommt den Gift-Stapel (Engine `_trefferZusaetzeOhneSchaden`). */
  async trefferOhneSchaden(engine, inst, source, target) {
    const pi = engine.effektiveSeiten(inst).controller ?? inst.controller ?? inst.owner;
    const seite = engine.physicalSide(inst);
    if (engine.isCardPassiveDormant?.(inst)) return;
    await engine.announceHookActivation(CARD_NAME, pi, { source });
    if (target.zone === undefined) {   // Heldenobjekt; auch Creature-Instanzen haben ein `statuses`
      const tpi = engine._findHeroOwner(target);
      await engine.addHeroStatus(tpi, engine.gs.players[tpi].heroes.indexOf(target), 'poisoned', { addStacks: 1, appliedBy: pi });
    } else await engine.actionApplyCreaturePoison({ name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx, heroOwner: seite }, target);
  },

  hooks: {
    onPlay: (ctx) => {
      ctx.grantAtk(ATK_BONUS);
    },

    onGameStart: (ctx) => {
      if ((ctx.card.counters.atkGranted || 0) > 0) return;
      ctx.grantAtk(ATK_BONUS);
    },

    onCardLeaveZone: (ctx) => {
      if (!verlaesstSelbst(ctx)) return;
      ctx.revokeAtk();
    },

    /**
     * After attack damage is dealt to a hero target, apply 1 Poison stack.
     * ctx.type = damage type tag ('attack') — lowercase.
     */
    afterDamage: async (ctx) => {
      if (ctx.type !== 'attack') return;
      if (ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
      if (!ctx._engine.quelleIstHeld(ctx.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const target = 'zusatzZiel' in ctx ? ctx.zusatzZiel : ctx.target;   // nur der Schaden umgeleitet: `null`; geteilter HP-Pool (Clone): die Creature
      if (!target) return;
      if (target.zone === 'support') {
        await engine.actionApplyCreaturePoison({ name: CARD_NAME, owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi }, target);
        return;
      }

      // Only hero objects have statuses
      if (target.hp === undefined || !target.statuses) return;

      // Find the target hero's player/heroIdx
      for (let tpi = 0; tpi < engine.playerCount(); tpi++) {
        const tps = gs.players[tpi];
        for (let thi = 0; thi < (tps.heroes || []).length; thi++) {
          if (tps.heroes[thi] !== target) continue;
          if (target.hp <= 0) return;
          // Auftritt links am Feld (Als Regel 21.8.: beim Status-Zufuegen).
          // `ctx.source` als Schluessel — eine AoE-Attacke reicht dasselbe
          // Quellobjekt an jeden Treffer weiter, also EIN Auftritt.
          await engine.announceHookActivation('Blade of the Swamp Witch',
            ctx.cardOwner, { source: ctx.source });
          await engine.addHeroStatus(tpi, thi, 'poisoned', {
            addStacks: 1,
            appliedBy: pi,
          });
          engine.log('swamp_witch_poison', {
            attacker: ctx.attachedHero?.name, target: target.name,
          });
          return;
        }
      }
    },

    /**
     * After a batch of creature damage, apply 1 Poison stack to each creature
     * hit by this hero's attacks.
     */
    afterCreatureDamageBatch: async (ctx) => {
      if (!ctx.entries) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      for (const e of ctx.entries) {
        if (e.type !== 'attack') continue;
        if ((e.source?.heroIdx ?? -1) !== heroIdx) continue;
        // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
        if (!engine.quelleIstHeld(e.source, ctx.cardHeroOwner ?? pi, heroIdx)) continue;
        // Full negation (Idej Projection, Spectral Armor zero-cap,
        // Anti Magic void, future similar) → skip the poison rider
        // per "and all associated effects".
        if (e.cancelled || e.nurUmgeleitet) continue;   // `nurUmgeleitet`: nur der Schaden kam hierher (Mean Cute Cat, Brachion)
        if (!e.inst || e.inst.zone !== 'support') continue;

        await engine.actionApplyCreaturePoison(
          { name: CARD_NAME, owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
          e.inst,
        );
      }

      engine.sync();
    },
  },
};
