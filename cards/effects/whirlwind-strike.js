// ═══════════════════════════════════════════
//  CARD EFFECT: "Whirlwind Strike"
//  Attack (Fighting Lv3, Normal)
//  Choose up to 2 opponent Heroes. Deal ATK
//  damage to those Heroes AND all Creatures
//  in their Support Zones.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

module.exports = {
  // W80a (Al 26.10.2026: "Ja"): die CPU-Heldenwahl rechnet die mitgetroffenen Kreaturen in den Support Zones des Helden in die Bilanz ein (`_cpu.js` `pickEnemyTargets`,
  // `_kreaturen-bilanz.js` `heldKreaturenWirkung`: Wert der getroffenen gegnerischen minus eigener Kreaturen nach Level, HP, Rest-HP). Die Wahl `side: 'enemy'` laesst nur
  // gegnerische Helden zu — eigene Treffer sind nur moeglich, wenn eine uebernommene eigene Kreatur in der Zone des gegnerischen Helden steht.
  cpuMeta: { trifftKreaturenAmHelden: true },
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten/Einmal-Stempel; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  requiresTarget: true,
  /** Zahl der getroffenen Ziele nach der Wahl (Golden Arrow: „hits exactly 1 target"). */
  trefferZiele: (engine, ids) => ids.reduce((n, id) => {
    const [, seite, hi] = /^hero-(\d+)-(\d+)$/.exec(id) || [];
    return seite === undefined ? n + 1 : n + 1 + engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && c.heroIdx === +hi && engine.physicalSide(c) === +seite
      && hasCardType(c.counters?._cardDataOverride || engine._getCardDB()[c.name], 'Creature')).length;
  }, 0),
  // ^ W16f (M02-04): Blinded-Sperre (wie Quick Attack) - die Karte wählt Ziele ("Choose a target" / "Choose up to 2 Heroes").
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  // Negiert (Frost Rune …): der ANGREIFER wirbelt los, nicht die Ziele.
  async spellVisual(engine, info) {
    if (info.schonGezeigt?.zone?.has('whirlwind_spin')) return;   // der Effekt hat sein Bild schon gespielt
    engine._broadcastEvent('play_zone_animation', {
      type: 'whirlwind_spin', owner: info.heroOwner ?? info.owner, heroIdx: info.heroIdx, zoneSlot: -1,
    });
    await engine._delay(400);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const oppIdx = engine.opponentOf(pi);
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;

      const atkDamage = hero.atk || 0;

      // Use generic targeting: up to 2 enemy heroes.
      // `_skipPostTargetReactions: true` because we run the
      // consolidated post-target window manually below with the FULL
      // target list (selected heroes + their Creatures). Letting
      // `promptMultiTarget` fire its own window with hero-only targets
      // would lock the per-source dedup flag before the Creature batch
      // is offered, hiding eligible reactions like Sculpture Guards on
      // a Frozen Creature in a hit hero's support zone.
      const selectedHeroes = await ctx.promptMultiTarget({
        types: ['hero'], heldKreaturen: true,   // White Sacrificial Bull (Entscheidung 152): nur er selbst, er hat keine Support Zones
        side: 'enemy',
        max: 2,
        baseDamage: atkDamage,
        title: 'Whirlwind Strike',
        description: `Deal ${atkDamage} damage to up to 2 Heroes and all their Creatures.`,
        confirmLabel: `🌪️ Whirlwind! (${atkDamage})`,
        confirmClass: 'btn-danger',
        cancellable: true,
        _skipPostTargetReactions: true,
        // Die Helden werden NACHEINANDER getroffen (wie Chain Lightning): das Surprise-Fenster
        // (Frost Rune, Booby Trap …) öffnet erst, wenn der jeweilige Held an der Reihe ist.
        _skipSurpriseCheck: true,
      });

      if (selectedHeroes.length === 0) return;

      // Toras (and any hero with singleTargetAttack) restricts Attacks to 1 target total.
      // The engine already capped hero selection to 1, but Whirlwind's secondary creature
      // hits count as additional targets — skip them when the restriction is active.
      const heroFlag = ctx._engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, heroIdx);   // Als Befund 29.9.: Brettseite des Angreifers
      const singleTargetOnly = !!heroFlag?.singleTargetAttack;

      const attackSource = { name: 'Whirlwind Strike', owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi, usesHeroAtk: true };   // Als Befund 29.9.: Brettseite des Angreifers

      // Pre-resolution hook (Doq's guess, future "when this Hero
      // attacks" effects) — fires AFTER multi-target pick but BEFORE
      // the spin-up animation, projectile, and damage. The whole
      // targets array is passed as `target` so listeners that need
      // to inspect specific picks can defensively handle the array
      // shape; single-card listeners that only care about the bonus
      // amount can ignore it.
      const cardDB = engine._getCardDB();
      /** „all Creatures in their Support Zones" eines gewählten Helden — nach BRETTSEITE, unter Toras' Deckel (`singleTargetOnly`) keine. */
      const kreaturenBei = (tgt) => tgt.cardInstance ? [tgt.cardInstance] : singleTargetOnly ? [] : engine.cardInstances.filter(inst => {
        if (inst.zone !== 'support' || inst.faceDown || inst.heroIdx !== tgt.heroIdx || engine.physicalSide(inst) !== tgt.owner) return false;
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name];   // Token-Fassung (Biomancy Token)
        return !!cd && hasCardType(cd, 'Creature');
      });
      // Gemeldet werden ALLE Ziele, Helden wie Creatures (Future Tech Glass Sword: „hits exactly 1 target").
      const finalAtk = await engine._fireAttackDeclare(attackSource, [...selectedHeroes, ...selectedHeroes.flatMap(t => kreaturenBei(t).map(i => engine.kreaturZiel(i)))], () => hero.atk || 0);

      // ── ANIMATION: spin up on attacker ──
      engine._broadcastEvent('play_zone_animation', {
        type: 'whirlwind_spin', owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1,   // Als Befund 29.9.: Brettseite des Angreifers
      });
      await engine._delay(400);

      // ── Collect ALL damage targets first, then process ──
      const heroDamageTargets = [];
      const allCreatureEntries = [];

      for (const tgt of [...selectedHeroes].sort((a, b) => !!a.cardInstance - !!b.cardInstance)) {   // der Bull zuletzt: liegt er bei einem gewählten Hero, trifft ihn der Schlag nur einmal
        const tgtHero = tgt.cardInstance ? null : gs.players[tgt.owner]?.heroes?.[tgt.heroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          heroDamageTargets.push({ hero: tgtHero, tgt });
        }

        for (const inst of kreaturenBei(tgt)) {
          if (allCreatureEntries.some(e => e.inst === inst)) continue;
          allCreatureEntries.push({
            inst, amount: finalAtk, type: 'attack',
            source: attackSource, sourceOwner: pi,
            canBeNegated: true,
            tgtHeroIdx: tgt.heroIdx, bull: !!tgt.cardInstance,
          });
        }
      }

      // ★ W76a: die Kreaturen in den Support Zones der gewählten Helden sind TREFFER dieser Attack (der Toras-Deckel oben zählt sie ebenso als zusätzliche Ziele). Sie kommen deshalb ins
      // Wurfprotokoll, damit „hits exactly 1 target"-Leser (Andras, Nieht, Reiza …) die wahre Zahl der Ziele sehen — Held MIT Kreaturen = mehrere Ziele, kein Zweitschlag-Angebot.
      if (Array.isArray(gs._spellDamageLog)) {
        for (const e of allCreatureEntries) {
          const z = engine.kreaturZiel(e.inst);
          if (!gs._spellDamageLog.some(t => t.id === z.id)) gs._spellDamageLog.push({ ...z });
        }
      }

      // Pre-damage post-target hand-reaction window — ONE consolidated
      // prompt per source covering selected Heroes + all Creatures
      // they're hitting. Built BEFORE damage flows so reactions
      // (Sculpture Guards / Spectral Armor / Bamboo Shield / Homerun!
      // / Cloud in a Bottle / Invisibility Cloak) see the full target
      // list and can choose between hero or creature protection.
      {
        const allTgts = [
          ...heroDamageTargets.map(({ tgt, hero: tgtHero }) => ({
            type: 'hero', owner: tgt.owner, heroIdx: tgt.heroIdx,
            cardName: tgtHero.name,
          })),
          ...allCreatureEntries.map(e => ({
            type: 'creature',
            owner: e.inst.controller ?? e.inst.owner,
            heroIdx: e.inst.heroIdx, slotIdx: e.inst.zoneSlot,
            cardName: e.inst.name,
            ...(e.bull ? {} : { mitgetroffen: true }),   // getroffen, nicht gewählt
          })),
        ];
        const _negR = await engine.preDamageMultiTargetWindow(attackSource, allTgts);
        if (_negR?.effectNegated) return;
      }

      // ★ v1042 („Interference"): EIN Schlag, mehrere Ziele — Helden UND
      // ihre Kreaturen. Die Klammer macht das fuer den Schadensweg
      // sichtbar; ohne sie waere Whirlwind fuer „Interference" ein
      // Haufen Einzeltreffer gewesen.
      // ★ v1392: sanktionierte Nacheinander-Form (`beginAoeStrike`) statt
      // roher Klammer — öffnet auch das Idol-Fenster für die Kreaturen.
      await engine.beginAoeStrike(heroDamageTargets.length + allCreatureEntries.length, {
        nacheinander: true,   // jedes Ziel hat sein eigenes Bild in der Schleife: Monia rettet je Treffer
        creatures: allCreatureEntries, source: attackSource, type: 'attack', sourceOwner: ctx.cardOwner,
        heroes: heroDamageTargets.map(({ hero: h }) => ({ hero: h, amount: finalAtk })),   // W78 (Pythia): Helden, die dieser Schlag faellt, sind todgeweiht
      });
      try {
      // ── NACHEINANDER: je Held erst er selbst (Surprise-Fenster an GENAU diesem Treffer), dann ──
      // ── alle Kreaturen in seinen Support Zones. Negiert ein Surprise (Frost Rune …) den Angriff, ──
      // ── endet er sofort: spätere Helden werden nie angezielt. ──
      let abgebrochen = false;
      for (let ti = 0; ti < heroDamageTargets.length && !abgebrochen; ti++) {
        const { hero: tgtHero, tgt } = heroDamageTargets[ti];
        if (ti > 0 && (gs._spellNegatedByEffect || engine._isEffectSourceNegated?.(attackSource))) break;

        // Fast ram
        engine._broadcastEvent('play_ram_animation', {
          sourceOwner: ctx.cardHeroOwner, sourceHeroIdx: heroIdx,
          targetOwner: tgt.owner, targetHeroIdx: tgt.heroIdx,
          cardName: hero.name, duration: 800,
        });
        await engine._delay(100);

        // Deal damage to the hero (öffnet das Surprise-Fenster dieses Helden)
        if (tgtHero.hp > 0) {
          // Explosion nur, wenn der Treffer nicht abgefangen wird — sie liegt hinter dem Fenster
          const vorherHp = tgtHero.hp;
          const r = await engine.actionDealDamage(attackSource, tgtHero, finalAtk, 'attack');
          if (r?.surpriseNegated || r?.effectNegated) { abgebrochen = true; break; }
          if (tgtHero.hp < vorherHp || !r?.cancelled) {
            engine._broadcastEvent('play_zone_animation', {
              type: 'explosion', owner: tgt.owner, heroIdx: tgt.heroIdx, zoneSlot: -1,
            });
          }
        }

        // Creatures in this hero's support zones (one batch per hero)
        const seine = allCreatureEntries.filter(e => !e.bull && e.tgtHeroIdx === tgt.heroIdx && engine.physicalSide(e.inst) === tgt.owner && e.inst.zone === 'support');
        if (seine.length > 0) {
          for (const e of seine) {
            engine._broadcastEvent('play_zone_animation', {
              type: 'explosion', owner: engine.physicalSide(e.inst), heroIdx: e.inst.heroIdx, zoneSlot: e.inst.zoneSlot,
            });
          }
          await engine.processCreatureDamageBatch(seine);
        }

        // Brief pause before second target
        if (ti < heroDamageTargets.length - 1) {
          await engine._delay(200);
        }
      }
      for (const e of allCreatureEntries.filter(x => x.bull)) {
        if (abgebrochen || e.inst.zone !== 'support' || gs._spellNegatedByEffect || engine._isEffectSourceNegated?.(attackSource)) break;
        const seite = engine.physicalSide(e.inst);
        engine._broadcastEvent('play_ram_animation', {
          sourceOwner: ctx.cardHeroOwner, sourceHeroIdx: heroIdx, targetOwner: seite, targetHeroIdx: e.inst.heroIdx, targetZoneSlot: e.inst.zoneSlot, cardName: hero.name, duration: 800,
        });
        await engine._delay(100);
        engine._broadcastEvent('play_zone_animation', { type: 'explosion', owner: seite, heroIdx: e.inst.heroIdx, zoneSlot: e.inst.zoneSlot });
        await engine.processCreatureDamageBatch([e]);
      }
      } finally {
        await engine.endMultiHit();
      }

      // Wait for ram return + spin down
      await engine._delay(500);

      engine.log('whirlwind_strike', {
        player: ps.username,
        targets: selectedHeroes.map(t => t.cardName),
        atkDamage: finalAtk,
        heroCount: heroDamageTargets.length,
        creatureCount: allCreatureEntries.length,
      });
      engine.sync();
    },
  },
};
