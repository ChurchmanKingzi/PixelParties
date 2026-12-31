// ═══════════════════════════════════════════
//  CARD EFFECT: "Goldify"
//  Spell (Decay Magic Lv1, Normal)
//  Pollution archetype.
//
//  Place 1 Pollution Token into your free Support
//  Zone to use this Spell. Choose a Creature and
//  defeat it. Gain 5 × (its level) Gold.
//
//  If the defeated Creature is level 1 or lower,
//  this counts as an additional Action.
//
//  Main-Phase play:
//    Because "level ≤ 1 → additional Action" is a
//    conditional inherent-action grant, Goldify is
//    self-playable in Main Phases BUT ONLY when at
//    least one level-1-or-lower Creature exists on
//    the board. In that mode, target selection is
//    restricted to level-1-or-lower Creatures — the
//    player cannot silently spend the inherent grant
//    on a level-2+ target and retroactively claim
//    free-action status.
//
//    If a DIFFERENT additional-action source
//    (Divine Gift, etc.) is what allows Goldify to
//    be cast in Main Phase, no target restriction
//    applies — that's the other effect's grant, not
//    Goldify's. The server already picks inherent
//    first when both are available, so detecting
//    "is this an inherent cast?" is equivalent to
//    asking "does the inherent-action condition
//    currently hold?".
// ═══════════════════════════════════════════

const { placePollutionTokens, hasFreeZone, payTokenCost, kostenSchonBezahlt } = require('./_pollution-shared');
const { hasCardType, hasNumericCreatureLevel, kreaturZonenZahl } = require('./_hooks');
const { istUeberlagerung, kreaturBesiegt, zielEintraegeAlle } = require('./_hero-creature-shared');

/** Offene Karte in einer Support Zone — oder die Kreatur, zu der ein Hero gerade wurde (Hulijing: „treated as a Creature"). */
const liegtOffen = (inst) => (inst.zone === 'support' && !inst.faceDown) || istUeberlagerung(inst);

// Walk the board for any Creature whose level is ≤ 1. Used both by
// inherentAction (Main-Phase eligibility) and onPlay (target filtering).
function hasLowLevelCreatureTarget(gs, engine, pi) {
  if (!engine) return false;
  return waehlbare(engine, pi).some(inst => engine.kreaturLevelJetzt(inst) <= 1);   // aktuelles Level (Unwarranted Burst of Courage, Rocky Slime)
}

/** Die `verwandelbaren`, die `pi` jetzt auch WÄHLEN kann (Thicket, Golden Wings, Schirme …) — sonst wäre der Token umsonst gezahlt. */
function waehlbare(engine, pi) {
  const wirksam = new Set(verwandelbare(engine, pi));
  const ziele = [...engine.gs.players.flatMap((_, seite) => engine.getCreatureTargets(seite) || []), ...zielEintraegeAlle(engine, null, 'Goldify')]
    .filter(t => wirksam.has(t.cardInstance));
  return engine.waehlbareZiele(pi, ziele, { title: 'Goldify' }).map(t => t.cardInstance);
}

/** Creatures mit Level, auf die Goldify wirkt (keine Pollution Tokens, keine Artifact Creatures). */
function verwandelbare(engine, pi) {
  return engine.cardInstances.filter(inst => {
    if (!liegtOffen(inst)) return false;
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
    return !!cd && hasCardType(cd, 'Creature') && hasNumericCreatureLevel(cd) && engine.wirktAufKreatur(inst, pi, 'Goldify');
  });
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'goldify_transmute' }, impactMs: 260 },

  // Blinded: nur eigene Ziele — ohne eigene Creature mit Level grau (der Token wäre umsonst gezahlt).
  requiresTarget: true,
  blindedEigeneZiele: ({ engine, pi }) => verwandelbare(engine, pi).some(i => engine.kontrolleurVon(i) === pi),
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  placesPollutionTokens: true,

  // Cannot be cast without at least one free Support Zone for the token,
  // and at least one Creature on the board to target.
  spellPlayCondition(gs, pi, engine) {
    if (!hasFreeZone(gs, pi)) return false;
    // W4b: der Token wird jetzt VOR dem Reaktionsfenster bezahlt — also nur spielbar, wenn eine echte Kreatur mit Level
    // (kein Pollution Token, keine Artifact Creature) als Ziel da ist, sonst wäre der Preis ohne Wirkung gezahlt.
    if (engine) {
      return waehlbare(engine, pi).length > 0;
    }
    // Pre-check: any Creature on the board? If there isn't, the effect
    // can't resolve even after paying the token cost.
    for (const ps of gs.players) {
      if (!ps) continue;
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        for (let si = 0; si < kreaturZonenZahl(ps.supportZones?.[hi]); si++) {
          const slot = ps.supportZones?.[hi]?.[si] || [];
          if (slot.length > 0) return true;
        }
      }
    }
    return false;
  },

  // Ob sie als Zusatzaktion zählt, entscheidet erst eine Wahl beim Auflösen: vorher negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachWahl: true,
  // Goldify's conditional "+additional Action on lv ≤ 1" is modeled as a
  // Main-Phase-only inherent action: playable without consuming an additional
  // action, but only when a low-level Creature exists to spend it on.
  inherentAction(gs, pi, heroIdx, engine) {
    const isMainPhase = gs.currentPhase === 2 || gs.currentPhase === 4;
    if (!isMainPhase) return false;
    return hasLowLevelCreatureTarget(gs, engine, pi);
  },

  // ★ W4b (Al, Welle 4): der Token ist Kostenpunkt („… to use this Spell") und wird VOR dem Reaktionsfenster bezahlt;
  // bei Ganz-Negierung bleibt er liegen. Danach ist die Zielwahl nicht mehr abbrechbar (die Kosten sind gezahlt).
  async payActivationCost(ctx) {
    await payTokenCost(ctx, 1, 'Goldify');
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const cardDB = engine._getCardDB();
      const _vorab = kostenSchonBezahlt(ctx);   // W4b: Token schon vor dem Fenster gelegt?

      // Nur wenn Goldifys eigene Zusatzaktion das Spiel trägt (Main Phase), muss es eine Creature bis Level 1 sein; zahlt eine Action oder ein anderer Effekt, ist jede wählbar.
      const restrictToLowLevel = engine.zahltEigeneZusatzaktion(pi, 'Goldify') && hasLowLevelCreatureTarget(gs, engine, pi);

      // ── Target selection: any Creature on the board ──
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['creature'],
        title: 'Goldify',
        description: (_vorab ? 'Defeat ' : 'Place 1 Pollution Token, then defeat ') + (restrictToLowLevel
          ? 'a level-1-or-lower Creature to gain gold equal to 5 × its level.'
          : 'a Creature to gain gold equal to 5 × its level. Level 1 or lower → additional Action.'),
        confirmLabel: '🪙 Goldify!',
        confirmClass: 'btn-success',
        cancellable: !_vorab,
        condition: (t) => {
          // Only Creatures count (not equips/abilities)
          if (t.type !== 'equip' && t.type !== 'creature' && !t.alsKreatur) return false;
          const inst = t.cardInstance;
          if (!inst) return false;
          const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
          if (!cd || !hasCardType(cd, 'Creature')) return false;
          if (!hasNumericCreatureLevel(cd)) return false;   // Gold = 5 x Level: Artifact Creatures haben keins (Als Ruling 9.10.)
          if (restrictToLowLevel && engine.kreaturLevelJetzt(inst) > 1) return false;
          return true;
        },
      });

      if (!target) {
        if (!_vorab) gs._spellCancelled = true;   // Kosten bezahlt: Karte ist verbraucht (negiert / kein Ziel)
        return;
      }

      const inst = target.cardInstance || engine.zielKreatur(target);
      if (!inst) {
        if (!_vorab) gs._spellCancelled = true;
        return;
      }

      const creatureLevel = engine.kreaturLevelJetzt(inst);   // aktuelles Level (wirksame Daten + Level-Zähler)
      const goldGain = 5 * creatureLevel;

      // ── Pay cost: place 1 Pollution Token FIRST (per card text ordering) ──
      if (!_vorab) await placePollutionTokens(engine, pi, 1, 'Goldify', { promptCtx: ctx });

      // ── Transmutation animation on the target ──
      engine._broadcastEvent('play_zone_animation', {
        type: 'goldify_transmute', owner: target.owner,
        heroIdx: target.heroIdx, zoneSlot: target.slotIdx ?? -1,
      });
      await engine._delay(1000); // Full transmute animation duration

      // ── Defeat the Creature (routes via destroyCard → discard) ──
      await engine.actionDestroyCard(ctx.card, inst);
      engine.sync();
      await engine._delay(300);

      // ★ Welle 9 (Al, 15.10.2026, A01-pollution-26): Gold und Zusatzaktion NUR, wenn die Kreatur tatsächlich besiegt wurde.
      // Überlebt sie (Golden Wings, Warrior of Teocuilatl, Cardinal-Immunität …), gibt es weder Gold noch Zusatzaktion;
      // der Token ist bezahlt und die Karte verbraucht. „Besiegt" = die Instanz steht nicht mehr im Support.
      const besiegt = kreaturBesiegt(engine, inst);
      if (!besiegt) {
        engine.log('goldify', {
          player: gs.players[pi].username,
          creature: inst.name, level: creatureLevel,
          gold: 0, additionalAction: false, survived: true,
        });
        engine.sync();
        return;
      }

      // ── Gold gain ──
      if (goldGain > 0) {
        await engine.actionGainGold(pi, goldGain);
      }

      // ── "Level 1 or lower → additional Action" rider ──
      if (creatureLevel <= 1) {
        gs._spellFreeAction = true;
      }

      engine.log('goldify', {
        player: gs.players[pi].username,
        creature: inst.name, level: creatureLevel,
        gold: goldGain,
        additionalAction: creatureLevel <= 1,
      });

      engine.sync();
    },
  },
};
