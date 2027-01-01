// ═══════════════════════════════════════════
//  CARD EFFECT: "Mountain Tear River"
//  Spell (Destruction Magic Lv 1, Surprise)
//
//  Activate when the user (or a Creature in one
//  of the user's Support Zones) is chosen by an
//  Attack, Spell, or Creature effect. Burn the
//  attacker. With Destruction Magic 3 on the
//  user, Burn up to 2 additional targets
//  afterwards.
//
//  Implementation
//  ──────────────
//  • v703: `surpriseFiresOnSupportCreature: true`
//    — das generische Fenster (`_checkSurpriseWindow`)
//    laesst Kreaturenziele nur fuer Skripte mit
//    diesem Opt-in zu; bis v702 feuerte der Fluss
//    NUR, wenn der Held selbst gewaehlt wurde
//    (Kartentext: „or a Creature in one of its
//    Support Zones"). Die gewaehlte Kreatur steht
//    in `sourceInfo.chosenCreature`; der Angreifer
//    bleibt `sourceInfo.owner/heroIdx/cardInstance`.
//  • Standard Surprise lifecycle (Booby Trap
//    pattern) MINUS the negation behaviour —
//    Mountain Tear River does NOT cancel the
//    triggering effect even if the burn would
//    eventually finish off the attacker. The
//    incoming Attack / Spell / Creature effect
//    resolves normally; Burn is the only thing
//    we add.
//  • Burns are always until end-of-turn or
//    healed (cards.json text reflects that —
//    no `permanent: true` flag here).
//  • Creature attackers get `inst.counters.burned`
//    + `burnAppliedBy` directly; Hero attackers
//    go through `engine.addHeroStatus`. Both are
//    standard Burn application.
//  • Self-bounce guard: an attacker whose effect
//    is a passive "Mountain Tear River triggers
//    you" path can't be itself the user (the
//    surpriseTrigger refuses sourceInfo with no
//    owner / hero idx) — same shape Booby Trap
//    uses, no extra check needed here.
//  • DM-3 bonus: count the user's Destruction
//    Magic level (Performance copies count toward
//    the base) and prompt up to 2 additional
//    targets. Already-Burned candidates are
//    filtered out so the prompt doesn't waste
//    the player's pick on a no-op.
// ═══════════════════════════════════════════

const { isAttackSpellOrCreatureSource, istUngelegteCreatureSurprise, resolveAttacker } = require('./_hooks');
const { nurEinZiel } = require('./_einzelziel-shared');

const CARD_NAME = 'Mountain Tear River';
const REQUIRED_DM_LEVEL = 3;
const EXTRA_BURNS = 2;

function countDestructionMagic(ps, heroIdx) {
  let n = 0;
  for (const slot of (ps.abilityZones?.[heroIdx] || [])) {
    if (!slot || slot.length === 0) continue;
    const base = slot[0];
    for (const ab of slot) {
      if (ab === 'Destruction Magic') n++;
      else if (ab === 'Performance' && base === 'Destruction Magic') n++;
    }
  }
  return n;
}

async function burnHero(engine, owner, heroIdx, appliedBy, opts = {}) {
  await engine.addHeroStatus(owner, heroIdx, 'burned', {
    appliedBy,
    _skipReactionCheck: true,
    ...opts,
  });
}

async function burnCreature(engine, inst, appliedBy) {
  await engine.applyCreatureStatus(inst, 'burned', {
    sourceOwner: appliedBy,
    source: 'Mountain Tear River',
  });
}

function isAlreadyBurned(target, engine) {
  if (target.type === 'hero') {
    const h = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    return !!h?.statuses?.burned;
  }
  if (target.cardInstance) return !!target.cardInstance.counters?.burned;
  return false;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  isSurprise: true,
  // v703: Kartentext „the user or a Creature in one of its Support
  // Zones" — Kreaturenziele oeffnen das Fenster des Slot-Helden.
  surpriseFiresOnSupportCreature: true,

  /**
   * Trigger condition — fires when the host hero is targeted by an
   * Attack / Spell / Creature effect with a valid owner + hero idx.
   * Mirrors Booby Trap's gate: passive sources without an actor
   * (e.g. board-state effects) don't qualify.
   *
   * AoE gate: card text says "in response to targeting effects" —
   * effects that auto-fan-out across every matching target on the
   * board (Divine Gift of Fire, Cataclysm, etc.) do NOT count as
   * "targeting" the host. The engine stamps `_isAoeCheck = true` on
   * the source CardInstance for the duration of its AoE surprise
   * window (see `_engine.js` AoE block: `cardInst._isAoeCheck = true`
   * before `_checkSurpriseWindow`, deleted right after) — we read
   * that flag here and bail out so AoEs don't trigger the river.
   * Single-target picks AND multi-target prompts both go through the
   * non-AoE surprise paths and keep firing the river normally.
   */
  surpriseTrigger(gs, ownerIdx, heroIdx, sourceInfo, engine) {
    if (!sourceInfo) return false;
    if (sourceInfo.owner < 0 || sourceInfo.heroIdx < 0) return false;
    if (sourceInfo.cardInstance?._isAoeCheck) return false;
    // v666 (Sweep): „by an Attack, Spell or Creature effect“ — Helden-/
    // Artefakt-/Trank-Effekte als Quelle loesen NICHT aus.
    if (!isAttackSpellOrCreatureSource(engine, sourceInfo)) return false;
    if (istUngelegteCreatureSurprise(engine, sourceInfo)) return false;   // W46a: Creature-Surprise noch nicht auf dem Brett: kein Angreifer da (nicht ersatzweise ihr Träger-Held)

    // Source must be alive — burning a corpse is meaningless. Befund 14.12.2026: zentral über `resolveAttacker` — eine Creature im
    // Abgang (Todeseffekt von Flaming Dragonegg) oder schon abgelegt ist kein Angreifer, ihr Träger-Held springt nicht ein.
    return !!resolveAttacker(engine, sourceInfo);
  },

  /**
   * Apply Burn to the attacker, then optionally Burn 2 extra targets
   * (Destruction Magic ≥ 3). Returns null — does NOT negate the
   * triggering effect (deliberately distinct from Booby Trap).
   */
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const gs     = engine.gs;
    const pi     = ctx.cardOwner;
    const ps     = gs.players[pi];
    if (!ps) return null;
    let verbrannt = 0;   // schon getroffene Ziele: Ida trifft insgesamt höchstens 1

    // ── Telekinesis / Sabrina / Cute Spider: kein Ausloeser — „the attacker" haengt an der Aktivierungsbedingung, also waehlt der Spieler
    // ein beliebiges Ziel zum Verbrennen (Telekinesis-Text). Vorher las die Karte `sourceInfo.owner/heroIdx`, die diese Wege nicht setzen,
    // und verbrannte niemanden. Der DM-3-Bonus darunter bleibt.
    if (sourceInfo?.telekinesis) {
      const t = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'], appliesStatus: 'burned',
        title: CARD_NAME, description: 'Choose any target to Burn.',
        confirmLabel: '🔥 Burn!', confirmClass: 'btn-danger', cancellable: false, noSpellCancel: true,   // pflichtwahl: die Surprise ist schon aufgedeckt
        condition: (z, eng) => !isAlreadyBurned(z, eng),
      });
      if (t) {
        verbrannt++;
        engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : t.slotIdx });
        await engine._delay(500);
        if (t.type === 'hero') {
          const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
          if (h?.name && h.hp > 0) await burnHero(engine, t.owner, t.heroIdx, pi, { festesZiel: true });
        } else if (t.cardInstance) await burnCreature(engine, t.cardInstance, pi);
        engine.log('mountain_tear_river_burn', { target: t.cardName || gs.players[t.owner]?.heroes?.[t.heroIdx]?.name, type: t.type, player: ps.username, telekinesis: true });
        engine.sync();
      }
      if (!t) return null;   // das Ziel-Fenster hat die Wirkung negiert (MOE Shield …): keine zweite Frage
      sourceInfo = { ...sourceInfo, owner: -1, heroIdx: -1, cardInstance: null };   // der Angreifer-Teil unten entfaellt
    }

    // Angreifer zentral auflösen (`resolveAttacker`): lebende Creature, lebender Held oder keiner (Telekinesis: owner -1 → keiner).
    const angreifer = resolveAttacker(engine, sourceInfo);
    const srcInst = angreifer?.kreatur || null;
    const isCreatureSource = !!srcInst;

    // Steam-like overlay on the attacker — re-using existing fire
    // visual is fine, the burn itself plays its own status icon.
    const attackerOwner    = sourceInfo.owner;
    const attackerHeroIdx  = sourceInfo.heroIdx;
    const attackerSlot     = isCreatureSource ? srcInst.zoneSlot : -1;

    if (angreifer) {
      verbrannt++;
      engine._broadcastEvent('play_zone_animation', {
        type: 'flame_strike',
        owner: isCreatureSource ? srcInst.owner : attackerOwner,
        heroIdx: isCreatureSource ? srcInst.heroIdx : attackerHeroIdx,
        zoneSlot: attackerSlot,
      });
      await engine._delay(500);
    }

    // ── Burn the attacker ──
    if (isCreatureSource) {
      if (engine.creatureCurrentHp(srcInst) > 0) {
        await burnCreature(engine, srcInst, pi);
        engine.log('mountain_tear_river_burn', {
          target: srcInst.name, type: 'creature',
          player: ps.username,
        });
      }
    } else if (angreifer?.held) {   // Kreaturen-Quelle ohne lebende Creature: kein Angreifer, NICHT ihr Träger-Held
      const attacker = gs.players[attackerOwner]?.heroes?.[attackerHeroIdx];
      if (attacker?.name && attacker.hp > 0) {
        // `festesZiel`: der Angreifer ist das einzige Ziel dieses Teils (die zwei
        // Zusatzziele darunter waehlt der Spieler) — Als Ruling 9.10.
        await burnHero(engine, attackerOwner, attackerHeroIdx, pi, { festesZiel: true });
        engine.log('mountain_tear_river_burn', {
          target: attacker.name, type: 'hero',
          player: ps.username,
        });
      }
    }
    engine.sync();

    // ── DM-3 bonus: up to 2 additional Burns ──
    const dmLevel = engine.heroSchoolLevel('Destruction Magic', ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx);   // 29.9.: Traeger-Seite; W4a: harte Negierung -> Stufe 0
    const maxExtra = nurEinZiel(engine, ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx) ? 1 - verbrannt : EXTRA_BURNS;
    if (dmLevel >= REQUIRED_DM_LEVEL && maxExtra > 0) {
      const extra = await ctx.promptMultiTarget({
        side: 'any',
        types: ['hero', 'creature'],
        min: 0,
        max: maxExtra,
        title: CARD_NAME,
        // Sagt dem CPU-Ziel-Gate, WELCHEN Status diese Abfrage anwendet
        // (Als Auftrag 9.8.). Ohne die Angabe lief das Gate nicht, und
        // die CPU verbrannte Status an Zielen, die Johanna schuetzt.
        appliesStatus: 'burned',
        description: `Choose up to ${maxExtra} additional target${maxExtra > 1 ? 's' : ''} to Burn.`,
        confirmLabel: '🔥 Burn!',
        confirmClass: 'btn-danger',
        cancellable: true,
        noSpellCancel: true,   // R02-09: kein Abbruch des Zaubers des GEGNERS ("up to 2" erlaubt 0)
        condition: (t, eng) => !isAlreadyBurned(t, eng),
      });
      if (Array.isArray(extra) && extra.length > 0) {
        for (const t of extra) {
          const tSlot = t.type === 'hero' ? -1 : t.slotIdx;
          engine._broadcastEvent('play_zone_animation', {
            type: 'flame_strike',
            owner: t.owner, heroIdx: t.heroIdx, zoneSlot: tSlot,
          });
          await engine._delay(220);
          if (t.type === 'hero') {
            const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
            if (h?.name && h.hp > 0) await burnHero(engine, t.owner, t.heroIdx, pi);
          } else if (t.cardInstance) {
            await burnCreature(engine, t.cardInstance, pi);
          }
        }
        engine.log('mountain_tear_river_extra_burns', {
          count: extra.length, player: ps.username,
        });
        engine.sync();
      }
    }

    // Explicitly NOT { effectNegated: true } — Mountain Tear River
    // never cancels the triggering effect.
    return null;
  },
};
