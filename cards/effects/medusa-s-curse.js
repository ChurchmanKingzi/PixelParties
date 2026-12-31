// ═══════════════════════════════════════════
//  CARD EFFECT: "Medusa's Curse"
//  Spell (Decay Magic Lv2, Normal)
//  Pollution archetype.
//
//  Place 2 Pollution Tokens into your free Support
//  Zones to use this Spell. Stun for 1 turn every
//  target your opponent controls that has NOT taken
//  damage yet this turn. Targets Stunned by this
//  effect take 0 damage (via the 'medusa_petrified'
//  buff — damageMultiplier: 0).
// ═══════════════════════════════════════════

const { placePollutionTokens, countFreeZones, payTokenCost, kostenSchonBezahlt } = require('./_pollution-shared');

module.exports = {
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (Stun auf ALLE gegnerischen Ziele), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'petrify' }, impactMs: 260,
  },

  // ★ Welle 11 (Q66, Al): trifft den Gegner nur mit Nicht-Schadens-Effekten (Stun auf alle seine Ziele) — gegen den durch die Erste-Runden-Immunität
  // geschützten Spieler unspielbar (`engine.ersterZugGeschuetzt`, Sperr-Stutzen `_cardBlockedBySearchLock`).
  blockedByFirstTurnProtection: true,
  placesPollutionTokens: true,

  // Cost gate: need 2 free Support Zones.
  spellPlayCondition(gs, pi) {
    return countFreeZones(gs, pi) >= 2;
  },

  // ★ W4b (Al, Welle 4): die Token-Kosten werden VOR dem Reaktionsfenster bezahlt und bleiben bei Ganz-Negierung bezahlt.
  async payActivationCost(ctx) {
    await payTokenCost(ctx, 2, "Medusa's Curse");
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);
      const opp = gs.players[oppIdx];

      const _vorab = kostenSchonBezahlt(ctx);   // W4b: Kosten schon vor dem Fenster bezahlt?
      if (!opp) {
        if (!_vorab) gs._spellCancelled = true;
        return;
      }

      // Collect eligible targets: opponent's Heroes and Creatures that have
      // NOT taken damage this turn. Check _damagedOnTurn !== current turn.
      const currentTurn = gs.turn;
      const heroTargets = []; // [{ owner, heroIdx, hero }]
      const creatureTargets = []; // CardInstance[]

      // Kontrolle statt Seite (Styx 28.9.): Helden, die der Gegner
      // KONTROLLIERT; `owner` bleibt physisch.
      for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(oppIdx)) {
        if (!hero?.name || hero.hp <= 0) continue;
        if (hero._damagedOnTurn === currentTurn) continue;
        heroTargets.push({ owner: physOwner, heroIdx: hi, hero });
      }
      for (const inst of engine.cardInstances) {
        if ((inst.controller ?? inst.owner) !== oppIdx) continue;   // Kontrolle statt Seite
        if (inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        if (!engine.istTarget(inst)) continue;
        if (inst.counters?._damagedOnTurn === currentTurn) continue;
        // NOTE: cardinal-immune / shielded creatures are intentionally
        // INCLUDED here so they get the petrify animation. The stun-
        // application loop below re-checks `canApplyCreatureStatus`
        // and skips the actual counter set on those targets.
        creatureTargets.push(inst);
      }

      const totalTargets = heroTargets.length + creatureTargets.length;
      if (totalTargets === 0) {
        engine.log('medusas_curse_fizzle', {
          player: gs.players[pi].username,
          reason: 'no_undamaged_targets',
        });
      }

      // ── Pay cost ──
      // The spell is always consumed — Pollution placement is a cost per the
      // card text ("Place 2 Pollution Tokens... to use this Spell"), so we
      // pay it even if the filter produced 0 eligible targets.
      if (!_vorab) await placePollutionTokens(engine, pi, 2, "Medusa's Curse", { promptCtx: ctx });

      if (totalTargets === 0) return;

      // ★ W14b (Q156, Al: „Jeder Treffer zählt, auch reines Status-Zufügen"): „hit by"-Surprises (Booby Trap, Toxic Trap) öffnen auch hier
      // (nach der Kostenzahlung, wie jede andere Abwehr der gewirkten Karte).
      const ziele = [...heroTargets.map(h => ({ type: 'hero', owner: h.owner, heroIdx: h.heroIdx, hero: h.hero })),
        ...creatureTargets.map(inst => ({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, inst }))];
      const sr = await engine.statusHitSurpriseWindow(ctx.card, heroTargets, 'decay_spell', { ziele });   // W15a (R01-10): + Hand-Reaktionen (Post-Target)
      if (sr?.effectNegated) return;
      if (sr?.umgeleitet) {   // Redirecting Aura: `ziele` ist schon umgebaut
        heroTargets.splice(0, heroTargets.length, ...ziele.filter(z => z.type === 'hero'));
        creatureTargets.splice(0, creatureTargets.length, ...ziele.filter(z => z.inst).map(z => z.inst));
      }

      // ── Animation: petrify on every affected target ──
      for (const ht of heroTargets) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'petrify', owner: ht.owner, heroIdx: ht.heroIdx, zoneSlot: -1,
        });
      }
      for (const inst of creatureTargets) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'petrify', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
        });
      }
      await engine._delay(900);

      // ── Apply stun + petrified buff ──
      // _processBuffExpiry expires a buff when `currentTurn === expiresAtTurn
      // && activePlayer === expiresForPlayer`. Since Medusa's Curse is cast
      // on the caster's own turn (gs.activePlayer === pi), the caster's NEXT
      // turn is two half-turns away (opponent's turn, then back to caster).
      // Using gs.turn + 2 matches Divine Gift of the Guardian's pattern and
      // ensures the damage-immunity buff ends exactly when the stun does.
      const expiresAtTurn = gs.activePlayer === pi ? gs.turn + 2 : gs.turn + (engine.statusAblaufVorbei() ? 3 : 1);   // im Zug des Gegners gewirkt (Magic Mirror): die Zugnummer verschiebt sich um eins
      const expiresForPlayer = pi;

      // W71b (Al, 25.10.2026): das Schutzfenster der Kreaturen (Cool Rescuer Monia & Co.) öffnet VORAB für alle Kreaturen — sonst wäre Monias Held schon betäubt, bevor die erste Kreatur dran ist.
      await engine.kreaturenVorab(creatureTargets, 'status', { name: "Medusa's Curse", owner: pi }, { sourceOwner: pi, statusName: 'stunned' });

      await engine.mitHeldenschutzVorab(async () => {   // alle zugleich: Johanna schützt ihre Mitstreiter auch dann, wenn sie selbst zuerst betäubt wird; Cactus Creature gilt auch für die Creatures
      for (const ht of heroTargets) {
        await engine.addHeroStatus(ht.owner, ht.heroIdx, 'stunned', {
          appliedBy: pi, renew: true,   // schon Stunned: der längere Timer gilt, der Schadensschutz kommt dazu (wie Cardinal Beast Baihu)
          expiresAtTurn,
          expiresForPlayer,
          _petrified: true,   // der Schutz hängt am Stun und geht bei einer Umlenkung (Reflection) mit
        });
        // Parallel damage-block buff (damageMultiplier: 0 comes from BUFF_EFFECTS).
        // ★ W15a: ein per Reaktion (Barrier of Faith) geschützter Held ist von ALLEN Wirkungen der Karte ausgenommen — auch vom Schadensschutz-Buff.
        if (engine.hasEffectImmunity(ht.owner, ht.heroIdx, ctx.card)) continue;
        if (!ht.hero.statuses?.stunned) continue;   // „Damage targets Stunned by this effect would take becomes 0": nur die Betäubten
        if (engine.ersterZugGeschuetzt(oppIdx, pi)) continue;   // Spielgestalter-Entscheidung 16.11.2026: Erste-Runden-Immunitaet — die Betaeubung verpufft, also gibt es auch den Schadensschutz-Buff nicht
        await engine.actionAddBuff(ht.hero, ht.owner, ht.heroIdx, 'medusa_petrified', {
          sourceOwner: pi,   // v1067: Quelle ist Pflicht (siehe _affected-shared)
          expiresAtTurn,
          expiresForPlayer,
        });
      }

      for (const inst of creatureTargets) {
        // Re-gate at apply time: cardinal-immune / shielded creatures
        // got the visual petrify above but the actual stun + buff are
        // refused here. applyCreatureStatus handles immunity internally.
        const warBetaeubt = !!inst.counters?.stunned;
        const applied = await engine.applyCreatureStatus(inst, 'stunned', {
          sourceOwner: pi, renew: true,
          source: "Medusa's Curse", _petrified: true,
        });
        if (!applied) continue;
        // Route through actionAddCreatureBuff so damageMultiplier is pulled
        // from BUFF_EFFECTS (the old inline write skipped this, leaving the
        // buff with no multiplier — which is why creature damage-immunity
        // wasn't actually landing). clearCountersOnExpire clears the stun
        // counter in lockstep with the buff since creature stun has no
        // independent end-of-turn tick.
        await engine.actionAddCreatureBuff(inst, 'medusa_petrified', {
          expiresAtTurn,
          expiresForPlayer,
          ...(warBetaeubt ? {} : { clearCountersOnExpire: ['stunned', 'stunnedAppliedBy'] }),   // eine ältere, längere Betäubung läuft weiter
          source: "Medusa's Curse",
        });
        engine.log('stun_applied', { target: inst.name, by: "Medusa's Curse" });
      }
      });

      engine.log('medusas_curse', {
        player: gs.players[pi].username,
        heroesAffected: heroTargets.length,
        creaturesAffected: creatureTargets.length,
      });
      engine.sync();
    },
  },
};
