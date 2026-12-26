// ═══════════════════════════════════════════
//  CARD EFFECT: "Chaorc Pyre Grill Master"
//  Creature (Summoning Magic Lv1, 50 HP)
//
//  "If you have sacrificed more Creatures this turn so far than you
//   have summoned, summoning this Creature counts as an additional
//   Action. You may once per turn sacrifice a Creature you control that
//   was not summoned this turn to permanently increase the Attack stats
//   of all Heroes both players control by 40 OR their current and max
//   HP by 80 each."
//
//   • Free-summon clause → `inherentAction` as a function (the
//     Aggressive Town Guard pattern). It compares the engine's two
//     per-turn tallies; the summon-tally hasn't counted THIS summon yet
//     at the gate, so "more sacrificed than summoned so far" is exactly
//     `_creaturesSacrificedThisTurn > _creaturesSummonedThisTurn`.
//
//   • Active clause → sacrifice (shared Chaorc filter) then a symmetric,
//     permanent global buff the player chooses between.
// ═══════════════════════════════════════════

const { chaorcSacrificeFilter, chaorcFreshSacCandidates } = require('./_chaorcs-shared');

const CARD_NAME = 'Chaorc Pyre Grill Master';

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,

  // "counts as an additional Action" when ahead on sacrifices.
  inherentAction: (gs, pi) => {
    const ps = gs.players[pi];
    return !!ps && (ps._creaturesSacrificedThisTurn || 0) > (ps._creaturesSummonedThisTurn || 0);
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    return chaorcFreshSacCandidates(engine, ctx.cardOwner, null).length > 0;   // „a Creature you control“: auch sich selbst
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];

    const paid = await engine.resolveSacrificeCost(ctx, {
      minCount: 1,
      maxCount: 1,
      title: `${CARD_NAME} — Sacrifice`,
      description: 'Sacrifice 1 of your Creatures (not summoned this turn) to empower every Hero on the battlefield.',
      confirmLabel: '🔥 Burn on the Pyre!',
      confirmClass: 'btn-danger',
      cancellable: true,
      filter: chaorcSacrificeFilter(engine),
      selbstErlaubt: true,
      // The tribute is burned on the stake — engulf it in flames instead
      // of the default knife-plunge. Slightly longer hold so the fire
      // fully reads before the Creature is consumed.
      sacrificeAnimation: 'flame_strike',
      sacrificeAnimationDelay: 650,
    });
    if (!paid) return false;

    const result = await engine.promptGeneric(pi, {
      type: 'optionPicker',
      title: CARD_NAME,
      description: 'Choose a permanent boon for ALL Heroes both players control:',
      options: [
        { id: 'atk', label: '⚔️ +40 Attack to every Hero' },
        { id: 'hp', label: '❤️ +80 current and max HP to every Hero' },
      ],
      cancellable: false,
      gerrymanderEligible: true,
    });
    const mode = result?.optionId || 'atk';

    const gestaerkt = [];
    // Apply to every living Hero on BOTH sides (symmetric by design).
    for (const p of engine.seitenFolge()) {
      const heroes = gs.players[p]?.heroes || [];
      for (let hi = 0; hi < heroes.length; hi++) {
        const hero = heroes[hi];
        if (!hero?.name || hero.hp <= 0) continue;
        // ★ Welle 14 (Q144/Q7): Max-HP-Gewinn auf einen Helden — Resistance blockt ihn je Held (eigene und fremde).
        // ★ Welle 15 (Al, R1: ATK-Gewinne prallen NICHT an Resistance ab — „Nein, sollen sie nicht."): der +40-ATK-Zweig fragt den Prüfer nicht mehr (wie Nero, Toras, Taio).
        if (mode !== 'atk' && await engine.heroNonDamageEffectBlocked(p, hi, 'max_hp', { sourceOwner: pi, source: CARD_NAME, amount: 80 })) continue;
        if (mode === 'atk') {
          // Auch der ATK-Zuwachs „betrifft" den Hero (Entscheidung 222): das „would be affected"-Fenster (Castling, Barrier of Faith …) geht auf.
          await engine.heroAffectWindow(p, hi);
          if (engine.hasEffectImmunity(p, hi, ctx.card)) continue;
          if (engine.actionPermAtk(hero, p, hi, 40, CARD_NAME)) gestaerkt.push(hero);   // W54a: DAUERHAFT — gebucht in hero.permAtkDelta, ueberlebt Aufstieg/Abstieg
        } else {
          if (engine.increaseMaxHp(hero, 80, { alsoHealCurrent: true }) > 0) gestaerkt.push(hero);
        }
      }
    }

    // White Sacrificial Bull zählt als Hero: HP ja, einen Attack-Wert hat er nicht.
    if (mode !== 'atk') {
      for (const b of engine.heldKreaturenZiele(gs.players.map((_, p) => p))) {
        if (await engine.kreaturWertGesperrt(b, ctx.card, { sourceOwner: pi })) continue;
        engine.increaseMaxHp(b, 80, { alsoHealCurrent: true, source: ctx.card });
      }
    }

    for (const hero of gestaerkt) await engine.meldeHeldBetroffen(hero, { sourceOwner: pi, source: CARD_NAME });   // „affected by a card" (Stellan, Charm of Balance)

    engine.log('pyre_grill_master', { player: ps.username, mode });
    engine.sync();
    return true;
  },

  cpuMeta: {
    onDeathBenefit: 6,
  },
};
