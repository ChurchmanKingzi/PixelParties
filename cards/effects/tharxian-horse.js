// ═══════════════════════════════════════════
//  CARD EFFECT: "Tharxian Horse"
//  Spell (Surprise) — Magic Arts Lv3
//
//  "Activate this Surprise when the user is chosen by an Attack or
//   Spell. Negate the Attack/Spell and inflict 50 damage to the
//   attacker times the number of targets you control. Then, if this
//   damage defeated the attacker, you may immediately choose a
//   Creature from your discard pile and summon it as an additional
//   Action. You can only play 1 "Tharxian Horse" per game."
//
//  Mechanics
//  ─────────
//   • Trigger filters by the source CARD's actual cardType — only
//     Attack or Spell. A Spell cast through a Creature (Demon's Gate,
//     Skeleton Priest) still counts because the played card IS a
//     Spell; a Creature's own active effect does NOT count (cardType
//     'Creature'). Frost Rune fires for Attack+Spell+Creature; this
//     card is stricter.
//   • "Number of targets you control" = living Heroes + face-up
//     Creatures on the controller's side. Tokens / face-down (Bakhm-
//     staged) / dead Heroes excluded. AoE-style "targets" semantics —
//     anything that could be selected as a target by an Attack /
//     Spell counts.
//   • Defeat-then-revive: the discard-revive branch runs the FULL
//     `summonCreatureWithHooks` pipeline — so sacrifice tributes
//     (King Trex), uniqueness gates (Cute Phoenix), per-turn summon
//     caps (Deepsea Primordium), level/school requirements,
//     dead/Frozen/Stunned/Negated host gates, and beforeSummon-
//     dependent costs are ALL respected. Necromancy deliberately
//     bypasses beforeSummon; Tharxian Horse does the opposite.
//   • Once-per-game: `oncePerGame: true` + `oncePerGameKey: 'Tharxian Horse'`.
//     ★ Z7c (Als Entscheidung, Welle 3): die Grenze gilt für die
//     AKTIVIERUNG, nicht fürs verdeckte Setzen. Beliebig viele Kopien
//     dürfen (auch an mehreren Helden) verdeckt liegen; erst die
//     Aktivierung (`_activateSurprise`) stempelt `_oncePerGameUsed`,
//     danach lösen weitere Kopien nicht mehr aus
//     (`_canHeroActivateSurprise`) und bleiben verdeckt liegen. Die
//     Grenze ist mit dem Beginn der Aktivierung verbraucht — auch wenn
//     sie danach negiert wird (Boots of Hermes; Spielgestalter-
//     Entscheidung 16.11.2026).
//   • Telekinesis & Co. (Nr. 119): „the attacker" frei wählbar (nothing to negate, no
//     attacker to damage). Same gate Frost Rune / Magic Mirror use.
// ═══════════════════════════════════════════

const { resolveSourceCreature, isCreatureSource, zaehltAlsAttackOderSpell } = require('./_hooks');
const { heroActionLocked } = require('./_summon-eligibility');

const { freierAusloeser, negiertAusloeser } = require('./_freier-ausloeser-shared');

const CARD_NAME = 'Tharxian Horse';
const DAMAGE_PER_TARGET = 50;

/**
 * Count "targets you control" — living Heroes + face-up Creatures on
 * the controller's side. Bakhm-staged face-down Creatures are
 * excluded (they're staged, not yet on the board as targetable).
 */
function countTargetsYouControl(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return 0;
  let n = 0;
  // Kontrolle statt Seite (Styx 28.9.): kontrollierte Helden beider Spalten.
  for (const { hero } of engine.heroesControlledBy(pi)) {
    if (hero?.name && hero.hp > 0) n++;
  }
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    if (!engine.istTarget(inst)) continue;
    n++;
  }
  return n;
}

/**
 * For a given Creature name, find all (Hero, free-slot) destinations
 * the player could legally summon it into RIGHT NOW. Per-Hero gate:
 * living, not Frozen/Stunned/Webbed/Bound/Negated, meets school +
 * level, free Support Zone, canSummon passes. Cards whose summon
 * cost lives in beforeSummon (King Trex, Deepsea bounce-place, …)
 * still surface here — the loose canSummon mode they opt into via
 * `ctx._bypassBeforeSummon !== true` lets them appear in the picker,
 * and the actual cost gets paid inside `summonCreatureWithHooks`.
 */
function eligibleDestinations(engine, pi, creatureName) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const cd = cardDB[creatureName];
  if (!cd) return [];
  if (engine.getSummonBlockedFor(pi, creatureName)) return [];   // Beschwörungssperren (`summonLocked`, Grinning Cat, Greatmaw Remora) wie Necromancy
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert;
  // Pruefungen ueber die physische Adresse, `owner` = physische Seite.
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0) continue;
    if (hero.statuses?.frozen
        || hero.statuses?.stunned
        || hero.statuses?.webbed
        || hero.statuses?.bound
        || hero.statuses?.berserked) continue;   // Welle 12 (Al): Negated sperrt „summon" nicht; die harte Form (Abilities negiert) begrenzt ueber `heroMeetsLevelReq` auf Stufe 0
    if (heroActionLocked(engine, pi, hi, physOwner)) continue;   // „as an additional Action": Aktionssperren (Mission, Duigno, Kent …) wie Necromancy
    if (!engine.heroMeetsLevelReq(physOwner, hi, cd, { pileSide: 'discard', levelSourcePi: pi })) continue;
    if (!engine.isCreatureSummonable(creatureName, physOwner, hi, { beschwoerer: pi })) continue;
    // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): freie Zonen UND — mit
    // Alice-Teilung des Beschwoerers — die Zone einer GLEICHNAMIGEN Creature (`engine.beschwoerZonenFuer`).
    for (const zz of engine.beschwoerZonenFuer(pi, creatureName, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) {
      out.push({
        owner: physOwner, heroIdx: hi, slotIdx: zz.slotIdx,
        label: `${hero.name} — Slot ${zz.slotIdx + 1}${zz.shared ? ` (×${zz.stackDepth})` : ''}`,
        ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}),
      });
    }
  }
  return require('./_alice-shared').geteiltZuerst(out);
}

/** Build the discard-revive gallery, filtered to summonable Creatures. */
function eligibleDiscardCreatures(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return [];   // The Eye of Ren, Stäbe, Knight of Kings [B]: nichts verlässt die Ablage
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const out = [];
  for (const name of (ps.discardPile || [])) {
    if (!engine.darfAusAblageAufsFeld(name)) continue;   // v1389: Gigantisaur, Ifrit
    if (seen.has(name)) continue;
    const cd = cardDB[name];
    // Strict cardType === 'Creature' — discard-revive design rule
    // (Necromancy, Forceful Revival, Cardinal Beast Xuanwu all use
    // the same strict filter to exclude Artifact-Creature hybrids).
    if (!cd || cd.cardType !== 'Creature') continue;
    if (eligibleDestinations(engine, pi, name).length === 0) continue;
    seen.add(name);
    out.push({ name, source: 'discard' });
  }
  return out;
}

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'explosion' }, impactMs: 260,
  },

  isSurprise: true,
  oncePerGame: true,
  oncePerGameKey: CARD_NAME,

  /**
   * Trigger: host Hero is chosen by an Attack or Spell. The source
   * CARD must be Attack-typed or Spell-typed in cards.json. Creature
   * effects (cardType 'Creature') are deliberately excluded.
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) => {
    if (!sourceInfo || sourceInfo.owner == null || sourceInfo.owner < 0) return false;
    const cardDB = engine._getCardDB();
    const cd = sourceInfo.cardName ? cardDB[sourceInfo.cardName] : null;
    if (!cd) return false;
    // W30a (Al, 21.10.2026): auch Effekte, die als Attack/Spell ZÄHLEN (Broghan & Co., Alice, Gegenstandseffekte, Greatmaw-Treffer) — wie Flooding.
    if (cd.cardType !== 'Attack' && cd.cardType !== 'Spell' && !zaehltAlsAttackOderSpell(engine, sourceInfo)) return false;
    // Live attacker required — mirrors Booby Trap / Frost Rune.
    if (isCreatureSource(engine, sourceInfo)) {
      return !!resolveSourceCreature(engine, sourceInfo);
    }
    if (sourceInfo.heroIdx == null || sourceInfo.heroIdx < 0) return false;
    const attacker = gs.players[sourceInfo.owner]?.heroes?.[sourceInfo.heroIdx];
    return !!(attacker && attacker.hp > 0);
  },

  /**
   * Activation:
   *   1. Compute damage = 50 × targets-you-control.
   *   2. Apply to the attacker (Hero or live Creature).
   *   3. If the attacker died from THIS damage → offer a discard
   *      revive as an additional Action (full beforeSummon pipeline).
   *   4. Negate the triggering Attack/Spell.
   */
  onSurpriseActivate: async (ctx, ausloeser) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;

    const targetCount = countTargetsYouControl(engine, pi);
    const damage = DAMAGE_PER_TARGET * Math.max(0, targetCount);

    // Telekinesis & Co. (Nr. 119): „the attacker" ist ein frei gewähltes Ziel, negiert wird nichts.
    const sourceInfo = await freierAusloeser(ctx, ausloeser, {
      dealsDamage: true, damageType: 'magic_arts_spell', baseDamage: damage, title: CARD_NAME, description: `Deal ${damage} damage to any target.`, confirmLabel: `💥 ${damage} Damage!`,
    });
    if (!sourceInfo) return null;

    // ── Trojan Horse charge: large wooden horse rolls OUT of the
    // ── face-up-flipped Surprise Zone and rams into the attacker.
    // The Surprise is already flipped face-up by `_activateSurprise`
    // before this hook runs, so the horse visually emerges from the
    // revealed Tharxian Horse card. The custom event carries source
    // (the activator's Surprise Zone) + target (the attacker's
    // Hero zone OR Creature support slot) coordinates so the
    // client's trajectory renderer can draw the gallop path. Impact
    // animation lands on the attacker AFTER the charge completes.
    const chargePayload = {
      sourceOwner: ctx.cardHeroOwner ?? pi,
      sourceHeroIdx: ctx.cardHeroIdx,
      targetOwner: sourceInfo.owner,
      targetHeroIdx: -1,
      targetZoneSlot: -1,
      duration: 1100,
    };
    if (isCreatureSource(engine, sourceInfo)) {
      const srcInst = resolveSourceCreature(engine, sourceInfo);
      if (srcInst) {
        chargePayload.targetOwner = srcInst.owner;
        chargePayload.targetHeroIdx = srcInst.heroIdx;
        chargePayload.targetZoneSlot = srcInst.zoneSlot;
      }
    } else {
      chargePayload.targetHeroIdx = sourceInfo.heroIdx;
    }
    engine._broadcastEvent('play_tharxian_charge', chargePayload);
    // Hold for the charge to land (1100ms travel + ~150ms impact).
    await engine._delay(1100);

    // ── Damage the attacker ──
    let attackerDefeated = false;
    if (damage > 0) {
      if (isCreatureSource(engine, sourceInfo)) {
        const srcInst = resolveSourceCreature(engine, sourceInfo);
        if (srcInst) {
          const beforeHp = engine.creatureCurrentHp(srcInst);   // Z5: unversehrter Angreifer = gedruckte HP
          engine._broadcastEvent('play_zone_animation', {
            type: 'explosion', owner: srcInst.owner,
            heroIdx: srcInst.heroIdx, zoneSlot: srcInst.zoneSlot,
          });
          await engine._delay(200);
          await engine.actionDealCreatureDamage(
            { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner },
            srcInst, damage, 'magic_arts_spell',
            { sourceOwner: pi, canBeNegated: true },
          );
          const afterHp = engine.creatureCurrentHp(srcInst);   // Z5: Schaden verpufft (Immunitaet) -> unversehrt, nicht "besiegt"
          if (beforeHp > 0 && afterHp <= 0) attackerDefeated = true;
        }
      } else {
        const attacker = gs.players[sourceInfo.owner]?.heroes?.[sourceInfo.heroIdx];
        if (attacker && attacker.hp > 0) {
          engine._broadcastEvent('play_zone_animation', {
            type: 'explosion', owner: sourceInfo.owner,
            heroIdx: sourceInfo.heroIdx, zoneSlot: -1,
          });
          await engine._delay(200);
          // `festesZiel`: Vergeltung trifft immer den Angreifer (Als Ruling 9.10.).
          const stand = engine.koStand(attacker);   // auch ein sofort wiederbelebter Angreifer war besiegt
          await ctx.dealDamage(attacker, damage, 'magic_arts_spell', { festesZiel: !ausloeser.telekinesis, ohneWahl: !ausloeser.telekinesis });   // Spell-Schaden, keine Attack (wie Spike Trap): kein Elixir of Strength, kein „hits … with an Attack"
          if (engine.besiegtSeit(attacker, stand)) attackerDefeated = true;
        }
      }
    }

    engine.sync();
    await engine._delay(300);

    engine.log('tharxian_horse', {
      player: gs.players[pi]?.username,
      negated: ausloeser.telekinesis ? null : (sourceInfo.cardName || '?'),
      damage, targetCount,
      attackerDefeated,
    });

    // ── Discard-revive branch ──
    if (attackerDefeated) {
      const eligible = eligibleDiscardCreatures(engine, pi);
      if (eligible.length > 0) {
        const selected = await ctx.promptCardGallery(eligible, {
          title: CARD_NAME,
          description: 'Choose a Creature from your discard pile to summon as an additional Action.',
          cancellable: true,
        });
        if (selected && selected.cardName) {
          await reviveFromDiscard(engine, ctx, pi, selected.cardName);
        }
      }
    }

    // Negate the triggering Attack/Spell — the engine propagates
    // `effectNegated` so the original cast aborts with no targets hit.
    return negiertAusloeser(ausloeser);
  },
};

/**
 * Beschwört die gewählte Creature aus der Ablage als zusätzliche Aktion über `engine.summonFromDiscard` (Kosten beim Beschwörer, Beschwörungssperren, Fenster für
 * Off Duty & Co.; scheitert die Beschwörung, bleibt die Karte in der Ablage).
 */
async function reviveFromDiscard(engine, ctx, pi, chosenName) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return;

  // Pick a (Hero, free-slot) destination. State may have shifted
  // between the gallery pick and now (the prior step had no async
  // gaps that would let opp interact, but a chain reaction or auto-
  // trigger could still mutate the board); recompute against the
  // live state.
  const dests = eligibleDestinations(engine, pi, chosenName);
  if (dests.length === 0) {
    engine.log('tharxian_horse_revive_fizzle', {
      reason: 'no_destination', creature: chosenName,
    });
    return;
  }
  let chosenDest;
  if (dests.length === 1) {
    chosenDest = dests[0];
  } else {
    const picked = await ctx.promptZonePick(dests, {
      title: CARD_NAME,
      description: `Place ${chosenName} into a Support Zone.`,
      cancellable: true,
    });
    if (!picked) {
      engine.log('tharxian_horse_revive_cancelled', { creature: chosenName });
      return;
    }
    chosenDest = dests.find(d => d.owner === (picked.owner ?? pi) &&
      d.heroIdx === picked.heroIdx && d.slotIdx === picked.slotIdx
    ) || dests[0];
  }

  // Zentraler Weg: Sperren und Kosten zuerst (der Beschwörer zahlt, auch unter einem übernommenen Hero), Abbruch lässt die Karte in der Ablage;
  // dann die volle Beschwörung samt Reaktionsfenster (Off Duty …) und die Meldung als Zusatzaktion.
  const res = await engine.summonFromDiscard(pi, pi, chosenName, chosenDest.heroIdx, chosenDest.slotIdx, {
    mode: 'summon', source: CARD_NAME, last: true,
    ...(chosenDest.owner !== pi ? { heldSeite: chosenDest.owner } : {}),
    hookExtras: { _isNormalSummon: false, _summonedBy: CARD_NAME },
    summonOpts: { alsZusatzaktion: true },
  });
  const inst = res?.inst;
  if (!inst) {
    engine.log('tharxian_horse_revive_fizzle', { reason: 'not_summoned', creature: chosenName });
    return;
  }

  engine.log('tharxian_horse_revive', {
    player: gs.players[pi]?.username,
    creature: chosenName,
    heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
  });
  engine.sync();
}
