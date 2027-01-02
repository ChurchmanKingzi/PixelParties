// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Fire"
//  Spell (Destruction Magic Lv1) — Inherent
//  additional Action. Once per game (Divine Gift).
//  Choose a player. All targets that player
//  controls are Burned for the rest of the game.
//
//  Uses generic ctx.aoeHit() for target collection
//  and Ida single-target override.
// ═══════════════════════════════════════════

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_engulf' }, impactMs: 260,
  },

  inherentAction: true,
  // alwaysCommit (Balance-Präzedenz + Al-Design-Ansage: "vielleicht
  // DIE stärkste Karte im Deck, sollte mit großer Priorität gespielt
  // werden"): Der Play ist eine FREIE Zusatzaktion, und der Wert —
  // Dauerbrand auf ALLE gegnerischen Ziele "for the rest of the
  // game" — ist ein DoT, dessen Sofort-Delta ≈ 0 ist; kein
  // Rollout-Horizont sieht die Ticks über zehn Folgezüge. Das Gate
  // spielte sie deshalb nur in 9% der Spiele. Früh spielen =
  // maximale Ticks; die once-per-game-Divine-Gift-Restriktion ist
  // die einzige Ressource. Nebeneffekt: Tutor-Picks (MCTS-bewertet)
  // sehen nach dem Pick jetzt den sofortigen Gratis-Play im Rollout
  // → die Karte wird auch aktiver GESUCHT.
  cpuMeta: { alwaysCommit: true, brandSeite: true },   // `brandSeite`: verbrennt alle Ziele EINES Spielers (`_leitplanke-brand.js`: der Gegner, vor dem Ziehen und dem Heat Wave)
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  /** Brennt schon jedes Ziel auf dem Brett, wäre die Karte komplett nutzlos. */
  spellPlayCondition(gs, _pi, engine) {
    if (!engine) return true;
    return gs.players.some(p => (p?.heroes || []).some(h => h?.name && h.hp > 0 && !h.statuses?.burned))
      || engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && !c.counters?.burned && engine.istTarget(c));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Check Ida single-target override first — flag belongs to
      // the Hero PERFORMING the cast (board side), so use
      // cardHeroOwner. Diverges from cardOwner only under Love
      // Shot, where the caster casts through an opp-side Hero;
      // cardHeroOwner falls back to cardOwner for normal casts.
      const heroFlags = ctx._engine.heroFlagsLive(ctx.cardHeroOwner, heroIdx);
      if (heroFlags?.forcesSingleTarget) {
        // ── Ida mode: single-target burn via aoeHit ──
        const result = await ctx.aoeHit({
          side: 'both',
          types: ['hero', 'creature'],
          damage: 0,
          sourceName: 'Divine Gift of Fire',
          animationType: 'flame_engulf',
          animDelay: 600,
          singleTargetPrompt: {
            title: 'Divine Gift of Fire',
            description: 'Choose a target to Burn.',
            confirmLabel: '🔥 Burn!',
            cancellable: true,
          },
        });

        if (result.cancelled) return;

        // Apply burn to the single target
        for (const { hero, heroIdx: hi, owner } of result.heroes) {
          if (hero && hero.hp > 0 && !hero.statuses?.burned) {
            await engine.addHeroStatus(owner, hi, 'burned', { permanent: true, appliedBy: pi });
          }
        }
        for (const { inst } of result.creatures) {
          if (!inst || inst.faceDown) continue;
          const applied = await engine.applyCreatureStatus(inst, 'burned', {
            sourceOwner: pi,
            source: 'Divine Gift of Fire',
          });
          if (applied) engine.log('creature_burned', { card: inst.name, owner: inst.owner, by: 'Divine Gift of Fire' });
        }

        engine._broadcastEvent('play_zone_animation', {
          type: 'flame_strike', owner: result.heroes[0]?.owner ?? result.creatures[0]?.inst?.owner ?? pi,
          heroIdx: result.heroes[0]?.heroIdx ?? result.creatures[0]?.inst?.heroIdx ?? 0,
          zoneSlot: result.creatures[0]?.inst?.zoneSlot ?? -1,
        });
        await engine._delay(300);
        engine.sync();
        return;
      }

      // ── Normal mode: player picker, then AoE burn ──
      const pickerResult = await engine.promptGeneric(pi, {
        type: 'playerPicker',
        title: 'Divine Gift of Fire',
        description: 'Choose a player. All targets they control are Burned.',
        // Skill Test: jeder, der noch Ziele kontrolliert (Ausgeschiedene nur mit Creatures)
        allowedPlayers: gs.skillTest ? gs.players.map((_, i) => i).filter(i => gs.players[i].heroes.some(h => h?.name && h.hp > 0)
          || engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === i && engine.istTarget(c))) : undefined,
        // Man waehlt fast immer den GEGNER: er steht oben, man selbst unten (Tester-Rueckmeldung).
        opponentFirst: true,
        cancellable: true,
      });

      if (!pickerResult) {
        gs._spellCancelled = true;
        return;
      }
      const targetPlayerIdx = pickerResult.playerIdx;
      if (targetPlayerIdx === undefined || targetPlayerIdx < 0 || targetPlayerIdx >= engine.playerCount()) return;
      engine.setFocusOpponent?.(pi, targetPlayerIdx);   // Skill Test: der Fokus-Gegner ist der gewählte Spieler

      // Use aoeHit with damage: 0 to collect targets and play animations
      const side = targetPlayerIdx === pi ? 'own' : 'enemy';
      const result = await ctx.aoeHit({
        side, spielerGewaehlt: true,   // Skill Test: nicht noch einmal nach dem Spieler fragen
        types: ['hero', 'creature'],
        damage: 0,
        sourceName: 'Divine Gift of Fire',
        animationType: 'flame_engulf',
        animDelay: 600,
      });

      // Apply Burned status to all collected heroes (batch — no individual reaction windows)
      for (const { hero, heroIdx: hi, owner } of result.heroes) {
        if (!hero || hero.hp <= 0 || hero.statuses?.burned) continue;
        await engine.addHeroStatus(owner, hi, 'burned', { permanent: true, appliedBy: pi, _skipReactionCheck: true });
      }

      // Apply Burned to all collected creatures
      for (const { inst } of result.creatures) {
        if (!inst || inst.faceDown) continue;
        const applied = await engine.applyCreatureStatus(inst, 'burned', {
          sourceOwner: pi,
          source: 'Divine Gift of Fire',
        });
        if (applied) engine.log('creature_burned', { card: inst.name, owner: inst.owner, by: 'Divine Gift of Fire' });
      }

      // Single reaction window for the entire batch
      await engine._checkReactionCards('onStatusApplied', { status: 'burned', batchSource: 'Divine Gift of Fire' });

      engine.sync();
      await engine._delay(400);

      // Second wave of flame animations
      for (const { heroIdx: hi, owner } of result.heroes) {
        engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner, heroIdx: hi, zoneSlot: -1 });
      }
      for (const { inst } of result.creatures) {
        engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
      }
      await engine._delay(300);
      engine.sync();
    },
  },
};
