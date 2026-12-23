// ═══════════════════════════════════════════
//  CARD EFFECT: "Smugness"
//  Ability — Ascended Hero only.
//
//  Whenever this Hero takes damage from an
//  opponent's card or effect (not status, not
//  self-induced), the controller may choose
//  any target and deal scaled damage:
//    Lv1: half the damage taken
//    Lv2: same damage taken
//    Lv3: double the damage taken
//
//  Animation: raccoon projectile from hero
//  to target.
// ═══════════════════════════════════════════

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['ability'],
  // Spielgestalter 23.12.2026: auch der TÖDLICHE Treffer ist „takes damage" — Basis ist der wirklich erlittene Schaden (höchstens die HP vor dem Treffer, wie Punch in the Box).
  bypassDeadHeroFilterHooks: ['afterDamage'],
  ascendedHeroOnly: true,
  // Lizbeth/Smugbeth: auto-mirror disabled because the hook re-walks
  // `ps.abilityZones[heroIdx]` for level lookup using the redirected
  // (Lizbeth's) heroIdx — Lizbeth has no Smugness slot of her own so
  // the level resolves to 0 and the retaliation aborts. A bespoke
  // Lizbeth-side handler that reads the SOURCE Smugness's level is
  // tracked under Phase 3 (per-ability mirroring punch list).
  disableLizbethMirror: true,

  /**
   * Restrict placement to Ascended Heroes only.
   * Checked by the server's play_ability handler.
   */
  canAttachToHero(gs, pi, heroIdx, engine) {
    const hero = gs.players[pi]?.heroes?.[heroIdx];
    if (!hero?.name) return false;
    const cardDB = engine ? engine._getCardDB() : null;
    if (!cardDB) return true; // Fallback: allow (server will validate)
    const heroData = cardDB[hero.name];
    return heroData?.cardType === 'Ascended Hero';
  },

  hooks: {
    afterDamage: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      // Styx 28.9.: „dieser Held" steht auf der Brettseite (`feld`), „du" ist der Kontrolleur.
      const feld = ctx.cardHeroOwner ?? pi;
      const target = ctx.target;
      const source = ctx.source;
      const dmgType = ctx.type;
      const amount = ctx.realDealt ?? ctx.amount;

      // Only fire once per hero — skip if another Smugness instance on this hero already handled it
      const allSmugness = engine.cardInstances.filter(c =>
        c.name === 'Smugness' && c.owner === feld && c.heroIdx === heroIdx && engine.istWirksameAbility(c)
      );
      if (allSmugness.length > 0 && allSmugness[0].id !== ctx.card.id) return;

      // Only react to hero damage
      if (!target || target.hp === undefined) return;

      // Must be THIS ability's hero that was damaged
      let tgtPi = -1, tgtHi = -1;
      for (let p = 0; p < engine.playerCount(); p++) {
        for (let h = 0; h < (gs.players[p]?.heroes || []).length; h++) {
          if (gs.players[p].heroes[h] === target) { tgtPi = p; tgtHi = h; break; }
        }
        if (tgtPi >= 0) break;
      }
      if (tgtPi !== feld || tgtHi !== heroIdx) return;

      // No status/burn/poison damage
      const STATUS_TYPES = new Set(['status', 'burn', 'poison']);
      if (STATUS_TYPES.has(dmgType)) return;

      // Must be from opponent (not self-induced, not sourceless)
      const srcOwner = source?.controller ?? source?.owner ?? -1;
      if (srcOwner < 0 || srcOwner === pi) return;

      // Must have actually dealt damage
      if (!amount || amount <= 0) return;

      // Determine level from ability stack
      const ps = gs.players[pi];
      // 24.10.: echte Ability Zonen UND Support-Stapel (Xal).
      const eintrag = engine.abilityStapelEintrag(feld, heroIdx, 'Smugness');
      const level = eintrag ? eintrag.namen.length : 0;
      if (level <= 0) return;

      // Calculate retaliation damage
      let retDamage;
      if (level === 1) retDamage = Math.ceil(amount / 2);
      else if (level === 2) retDamage = amount;
      else retDamage = amount * 2; // Lv3+

      if (retDamage <= 0) return;

      // Zwei Smugness treffen sich gegenseitig: jede Antwort wird erst NACH der laufenden abgewickelt, nicht in ihr verschachtelt (sonst bricht die Tiefen-Sperre der Engine die Kette mit Folgen
      // für alle weiteren Haken ab).
      if (engine._smugnessWarteschlange) { engine._smugnessWarteschlange.push(antwort); return; }
      const schlange = engine._smugnessWarteschlange = [antwort];
      try { while (schlange.length > 0 && !gs.result) await schlange.shift()(); }
      finally { delete engine._smugnessWarteschlange; }

      async function antwort() {
      // Prompt: choose any target (hero or creature, friend or foe)
      const heroName = gs.players[feld].heroes[heroIdx]?.name || 'Hero';
      const picked = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'other',
        baseDamage: retDamage,
        title: 'Smugness',
        description: `${heroName} took ${amount} damage! Deal ${retDamage} to a target.`,
        confirmLabel: `🦝 Retaliate! (${retDamage})`,
        confirmClass: 'btn-danger',
        cancellable: true,
        noSpellCancel: true,
        _skipDamageLog: true,
      });

      if (!picked) return;

      // Raccoon projectile animation from Smugness hero to target
      const tgtZoneSlot = picked.type === 'equip' ? picked.slotIdx : -1;
      engine._broadcastEvent('play_projectile_animation', {
        sourceOwner: feld,
        sourceHeroIdx: heroIdx,
        targetOwner: picked.owner,
        targetHeroIdx: picked.heroIdx,
        targetZoneSlot: tgtZoneSlot,
        emoji: '🦝',
        emojiStyle: { fontSize: '72px', filter: 'drop-shadow(0 0 16px rgba(80,50,20,.9)) drop-shadow(0 0 32px rgba(139,90,43,.7))' },
        trailClass: 'projectile-raccoon-trail',
        duration: 600,
      });
      await engine._delay(500);

      // Impact animation
      engine._broadcastEvent('play_zone_animation', {
        type: 'explosion', owner: picked.owner,
        heroIdx: picked.heroIdx, zoneSlot: tgtZoneSlot,
      });
      await engine._delay(300);

      // Deal damage
      const dmgSource = { name: 'Smugness', owner: pi, heroOwner: feld, heroIdx };
      if (picked.type === 'hero') {
        const h = gs.players[picked.owner]?.heroes?.[picked.heroIdx];
        if (h && h.hp > 0) {
          await engine.actionDealDamage(dmgSource, h, retDamage, 'other');
        }
      } else if (picked.cardInstance) {
        await engine.actionDealCreatureDamage(
          dmgSource, picked.cardInstance, retDamage, 'other',
          { sourceOwner: pi, canBeNegated: true },
        );
      }

      engine.log('smugness', {
        player: ps.username,
        hero: heroName,
        damageTaken: amount,
        retDamage,
        level,
        target: picked.cardName,
      });
      engine.sync();
      }
    },
  },
};
