// ═══════════════════════════════════════════
//  CARD EFFECT: "Healing Melody"
//  Spell (Support Magic Lv2, Normal)
//  Heal ALL targets you control (Heroes and
//  Creatures) for 100/150/200 HP based on the
//  caster's total Support Magic level.
//
//  No targeting required — automatically heals
//  every friendly hero and creature.
//
//  Animation: staggered music notes around all
//  friendly targets (even if they can't be healed),
//  followed by heal sparkles on impact.
// ═══════════════════════════════════════════

module.exports = {
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (heilt ALLE eigenen Ziele), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'music_notes' }, impactMs: 260,
  },

  includesHealing: true,
  /** Grau, wenn keins der eigenen Ziele für eine Heilung legal ist (Entscheidung 178). */
  canPlayWithHero: (gs, pi, heroIdx, _cd, engine) => !engine || engine.hatHeilZiel(engine.heilQuelleFuer('Healing Melody', pi, heroIdx), { seite: pi }),
  cpuMeta: { scalesWithSchool: 'Support Magic' },
  // ── CPU: Nutzlos-Play-Veto (cpuPlayVeto-Vertrag, Muster Heal) ──────
  // Heilt NUR eigene Ziele, ohne Overheal — bei komplett vollem Board
  // ist der Zauber wirkungslos. Ausnahme: Friendship ≥ 2 am Caster im
  // Additional-Pfad (Draw-Rider rechtfertigt den Cast).
  cpuPlayVeto(engine, pi, heroIdx, ctx2) {
    const ps = engine.gs?.players?.[pi];
    if (!ps) return false;
    // Naos Overheal-Passiv sitzt ZENTRAL in actionHealHero und gilt
    // damit auch für Healing Melody: Als Nao-Cast overhealt der Zauber
    // alle eigenen Ziele mit hp <= maxHp — nur bereits over-healte
    // Ziele (hp > maxHp) bekommen nichts.
    const caster = ps.heroes?.[heroIdx];
    const naoCaster = (caster?.baseName || caster?.name || '').startsWith('Nao');
    if (ctx2?.additional) {
      for (const slot of (ps.abilityZones?.[heroIdx] || [])) {
        if (slot && slot[0] === 'Friendship' && slot.length >= 2) return false;
      }
    }
    // Kontrolle statt Seite (Styx 28.9.)
    for (const { hero: hh } of engine.heroesControlledBy(pi)) {
      if (!hh?.name || hh.hp <= 0) continue;
      const max = hh.maxHp || hh.hp;
      if (naoCaster ? hh.hp <= max : hh.hp < max) return false;
    }
    for (const inst of (engine.cardInstances || [])) {
      if ((inst.controller ?? inst.owner) !== pi || inst.zone !== 'support') continue;
      const cur = inst.counters?.currentHp;
      const max = inst.counters?.maxHp;
      const base = inst.counters?.baseHp ?? max;
      if (typeof cur !== 'number' || typeof max !== 'number' || cur <= 0) continue;
      if (naoCaster ? cur <= base : cur < max) return false;
    }
    return true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroOwner = ctx.cardHeroOwner;
      const heroIdx = ctx.cardHeroIdx;
      const heroPs = gs.players[heroOwner];
      const hero = heroPs?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;

      // Calculate Support Magic level on the caster hero's ability zones
      const smLevel = engine.effectiveSchoolLevelForCaster('Support Magic', pi, heroIdx, heroOwner);   // W4a: harte Negierung -> Stufe 0; W16g (S02-18): + Xals Support-Zonen-Stapel
      const healAmount = smLevel >= 3 ? 200 : smLevel >= 2 ? 150 : 100;

      // Confirm prompt (no targeting, just confirm/cancel)
      const choice = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Healing Melody',
        message: `Heal ALL your Heroes and Creatures for ${healAmount} HP each. (Support Magic Lv${smLevel})`,
        confirmLabel: `🎵 Play Melody! (${healAmount})`,
        confirmClass: 'btn-success',
        cancellable: true,
      });

      if (!choice || choice.cancelled) {
        gs._spellCancelled = true;
        return;
      }

      // ── Collect all friendly targets (heroes + creatures) ──
      // "Targets you control" = KONTROLLE statt Besitz (S02-01): uebernommene Helden/Kreaturen
      // des Gegners zaehlen, eigene unter Gegnerkontrolle nicht. `ownerIdx` = Brettseite (Animation).
      const ps = gs.players[pi];
      const allTargets = [];
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
        if (!h?.name || h.hp <= 0) continue;
        allTargets.push({ type: 'hero', heroIdx: hi, zoneSlot: -1, ownerIdx: physOwner });
      }
      for (const inst of engine.cardInstances) {
        if ((inst.controller ?? inst.owner) !== pi || inst.zone !== 'support') continue;
        const seite = engine.physicalSide(inst);
        // Spielgestalter-Entscheidung 17.11.2026: „alle eigenen Creatures sollen geheilt werden, unabhaengig vom Hero" — auch Kreaturen
        // eines gefallenen Helden (sie bleiben auf dem Brett und sind bei Heal/Healing Potion Ziel). Kein Lebend-Filter am Helden mehr;
        // eine HP-teilende Kreatur (`sharesHpWithHero`) eines toten Helden bleibt wirkungslos (`actionHealCreature`: der Pool ist der tote Held).
        const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];   // wirksame Daten: Tokens/Artifact Creatures auf dem Brett (Als Sweep 9.10.)
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
        allTargets.push({ type: 'creature', heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, inst, ownerIdx: seite });
      }

      // Heilen ist „hit" (Spielgestalter 24.12.2026): bei 2+ Zielen darf Storm Ring den Spell negieren. Das Fenster läuft wie bei einem Flächenzauber ohne Schaden;
      // die Negationsbilder (`spellVisual`) spielt die Engine.
      const fenster = await engine.preDamageMultiTargetWindow(ctx.card, allTargets.map(t => ({
        type: t.type, owner: t.ownerIdx, heroIdx: t.heroIdx, slotIdx: t.type === 'hero' ? undefined : t.zoneSlot,
        cardName: t.type === 'hero' ? gs.players[t.ownerIdx].heroes[t.heroIdx].name : t.inst.name,
      })), { dealsDamage: false, flaeche: true });
      if (fenster?.effectNegated) return;

      // ── Phase 1: Music notes on ALL friendly targets (staggered) ──
      // Awaited rather than scheduled via setTimeout so the broadcasts
      // can't leak past an MCTS rollout boundary (see Treasure Hunter's
      // Backpack for the full rationale — same pattern, same bug class).
      for (const t of allTargets) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'music_notes', owner: t.ownerIdx, heroIdx: t.heroIdx, zoneSlot: t.zoneSlot,
        });
        await engine._delay(120);
      }
      await engine._delay(600);

      // ── Phase 2: Heal sparkles on all targets ──
      for (const t of allTargets) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'heal_sparkle', owner: t.ownerIdx, heroIdx: t.heroIdx, zoneSlot: t.zoneSlot,
        });
      }

      await engine._delay(400);

      // ── Phase 3: Apply healing to all hero targets ──
      for (const t of allTargets) {
        if (t.type !== 'hero') continue;
        const h = gs.players[t.ownerIdx]?.heroes?.[t.heroIdx];
        if (!h?.name || h.hp <= 0) continue;
        await ctx.healHero(h, healAmount);
      }

      // ── Phase 4: Apply healing to all creatures ──
      for (const t of allTargets) {
        if (t.type !== 'creature' || !t.inst) continue;
        await ctx.healCreature(t.inst, healAmount);
      }

      engine.log('healing_melody', {
        player: ps.username,
        hero: hero.name,
        amount: healAmount,
        smLevel,
      });
      engine.sync();
    },
  },
};
