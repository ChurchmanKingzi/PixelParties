// ═══════════════════════════════════════════
//  CARD EFFECT: "Torchure"
//  Spell (Magic Arts Lv1)
//
//  "Inflict 4 Stacks of Poison to a Hero you control that is not
//   Poisoned to play this card. During your next turn, if that Hero
//   is still Poisoned from this effect, you may perform a second
//   Action during your Action Phase. This counts as an additional
//   Action." Nie mehr als zwei Actions, auch mit zwei Torchures (Nr. 118).
//   (Text Al 26.9., v1444 — vorher Lv3, 2 Stacks, zweite
//   Action im SELBEN Zug, nur in Main Phase 1)
//
//  Das Gift traegt die Marke `_torchure = { owner, turn }`. Den
//  naechsten eigenen Zug haelt `engine._torchureZugMerken` fest, die
//  Zusatz-Action (`_bonusMainActions`, zweiter Platz der Action Phase)
//  gibt `engine._torchureZusatz` zu Beginn der Action Phase — nur wenn
//  der Held dann noch lebt und DIESES Gift noch traegt.
//
//  Torchure selbst ist eine INHAERENTE Zusatz-Action (Als Vorgabe 26.9.)
//  und verbraucht die Action des Zuges nicht.
//
//  Animation `torchure` (app-board.jsx, Kartenbild als Vorlage): das
//  Schwein frisst die Fackel und foltert damit mental seine Aufpasserin
//  — Fackel faellt ein, Schwein kaut, violette Gedankenringe ziehen sich
//  um den Kopf des Helden zusammen, dann greift das Gift.
// ═══════════════════════════════════════════

const { bullen } = require('./_held-kreatur-shared');   // White Sacrificial Bull (Entscheidung 152)

const POISON_STACKS = 4;

/**
 * Kann dieser Hero die Kosten tragen („Inflict 4 Stacks of Poison … to play this card")? Lebend, nicht vergiftet, und das Gift muss landen: giftimmun, Stoneskin, Resistance … scheiden aus
 * (wie Sickly Cheese). Ausnahme W31a: beim temporär übernommenen Hero verpufft es nur (`ohneCharme`; die Abprall-Probe fragt darum ohne `sourceOwner`). Eine Prüfung für Spielbarkeit und Wahl.
 */
function kannVergiftetWerden(engine, pi, seite, heroIdx) {
  const h = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!h?.name || h.hp <= 0 || h.statuses?.poisoned) return false;
  if (engine.heroBlocksStatusNow(seite, heroIdx, 'poisoned', { appliedBy: pi, ohneCharme: true, festesZiel: true })) return false;
  return !engine.heldWirkungWuerdeAbprallen(seite, heroIdx, { source: 'Torchure' });
}

/** White Sacrificial Bull: noch nicht vergiftet und vergiftbar. */
const bullVergiftbar = (engine, pi, inst) => !inst.counters?.poisoned && engine.canApplyCreatureStatus(inst, 'poisoned', { name: 'Torchure', owner: pi });

module.exports = {
  inherentAction: true,   // v1444: Zusatz-Action, verbraucht die Action nicht
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).

  // Kosten: ein eigener, lebender, nicht vergifteter Held muss da sein.
  // W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): „a Hero you control" = `heroesControlledBy` (abgegebener eigener Held nein,
  // uebernommener Gegnerheld ja; Gift, Animation und Statusziel laufen ueber die BRETTSEITE `target.owner`).
  spellPlayCondition(gs, pi, engine) {
    if (engine) {
      // W31a (Al, 22.10.2026: „temporäre Heroes sind mögliche Ziele, auch wenn der Schaden verpufft"): ein temporär übernommener (Charme-)Gegnerheld IST ein gültiges
      // Kostenziel — das Gift verpufft dort (Charme-Schutz), die Kosten sind bezahlt (W28a hatte ihn ausgeschlossen).
      return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx }) => kannVergiftetWerden(engine, pi, physOwner, heroIdx))
        || bullen(engine, pi).some(t => bullVergiftbar(engine, pi, t.cardInstance));
    }
    const ps = gs.players[pi];
    return (ps.heroes || []).some(h => h?.name && h.hp > 0 && !h.statuses?.poisoned);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      // Prompt player to pick one of their own unpoisoned heroes
      const target = await ctx.promptDamageTarget({
        side: 'my',
        types: ['hero'], heldKreaturen: true,
        damageType: 'status',
        heroChoiceIsCost: true, // „… to play this card“: die Heldenwahl ist der KOSTENPUNKT, nicht das Ziel einer Wirkung (Flesh-Eating Swarm Trap reagiert nicht)
        dealsDamage: false, // Poison only — no damage; don't wake damage-mitigation Reactions (Spectral Armor)
        title: 'Torchure',
        // Statusangabe fuer den LERNKANAL (Als Vorgabe 9.8.): diese Karte
        // traegt Schaden UND Status. Das Ziel-Gate filtert deshalb NICHT —
        // `classifyTargetTags` stempelt stattdessen `stat:sticks` bzw.
        // `stat:blocked`, damit `targetPriors` je Karte lernt, wie stark
        // das Haften die Schadens-Rangfolge verschiebt.
        appliesStatus: 'poisoned',
        description: `Choose one of your Heroes to Poison (${POISON_STACKS} stacks, permanent). If it is still Poisoned during your next turn, you get an additional Action.`,
        confirmLabel: '\u2620\uFE0F Torchure!',
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => t.cardInstance ? bullVergiftbar(engine, pi, t.cardInstance) : kannVergiftetWerden(engine, pi, t.owner, t.heroIdx),
      });

      if (!target) {
        gs._spellCancelled = true;
        return;
      }

      // Torch + Torture: erst die Szene, dann das Gift.
      engine._broadcastEvent('play_zone_animation', {
        type: 'torchure', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx ?? -1,
        duration: 2000,
      });
      await engine._delay(1250);

      // 4 Stacks, dauerhaft; die Marke reitet am Gift-Status mit.
      if (target.cardInstance) {
        const bull = target.cardInstance;
        await engine.actionApplyCreaturePoison({ name: 'Torchure', owner: pi, heroIdx: ctx.cardHeroIdx }, bull, POISON_STACKS);
        if (bull.counters?.poisoned) bull.counters._torchure = { owner: pi, turn: gs.turn };
        engine.log('torchure_poison', { player: ps.username, hero: bull.name });
        return;
      }
      await engine.addHeroStatus(target.owner, target.heroIdx, 'poisoned', {
        stacks: POISON_STACKS,
        permanent: true,
        _torchure: { owner: pi, turn: gs.turn },
        appliedBy: pi,   // v1067: eigener Held — loest korrekt KEINEN Gegner-Trigger aus
        festesZiel: true,   // Selbstkosten des eigenen Helden (Als Ruling 9.10.)
      });

      engine.log('torchure_poison', {
        player: ps.username,
        hero: gs.players[target.owner]?.heroes?.[target.heroIdx]?.name,
      });
    },
  },
};
