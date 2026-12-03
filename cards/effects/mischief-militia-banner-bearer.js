// ═══════════════════════════════════════════
//  CARD EFFECT: "Mischief Militia - Banner Bearer"
//  Creature (Surprise) — Decay+Summoning Magic Lv2, 40 HP
//
//  Activate this Surprise when your opponent
//  would deal damage to a target you control
//  (Hero OR Creature). Reduce that damage by
//  150 and Freeze the target for 2 turns. Then
//  place this Creature into one of your free
//  Support Zones (handled by the engine's
//  Creature-surprise placement flow after
//  `onSurpriseActivate` returns).
//
//  Trigger gating — only activatable while the
//  owner has at least one free own-side Support
//  Zone (the engine places Banner Bearer onto
//  the owner's side once activated; no slot =
//  no placement). Mirrors Pure Advantage Camel
//  by checking inside `surpriseTrigger`.
//
//  Wiring — opts into the new engine
//  `_checkDamageSurpriseWindow` via the
//  `firesOnAnyDamageTarget: true` flag. The
//  window scans BOTH hero and creature damage
//  events; existing surprises (Booby Trap,
//  Magic Mirror, Jumpscare, …) don't carry the
//  flag and are unaffected.
// ═══════════════════════════════════════════

const CARD_NAME = 'Mischief Militia - Banner Bearer';
const DAMAGE_REDUCTION = 150;
const FREEZE_DURATION = 2;

/** Does the owner have at least one free Support Zone to host
 *  Banner Bearer's body? */
function _ownerHasFreeSupportZone(gs, ownerIdx) {
  const ps = gs.players[ownerIdx];
  if (!ps) return false;
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    const zones = ps.supportZones?.[hi] || [];
    for (const slot of zones) {
      if ((slot || []).length === 0) return true;
    }
  }
  return false;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'shield_block' }, impactMs: 260,
  },

  isSurprise: true,
  // Opt-in to the engine's _checkDamageSurpriseWindow. Existing
  // surprises (Booby Trap, etc.) do NOT carry this flag and are
  // unaffected by the new window.
  firesOnAnyDamageTarget: true,

  // Telekinesis / Sabrina / Cute Spider: wie beim Ausloeser nur mit einer freien Support Zone fuer den Koerper des Bearers.
  canTelekinesisActivate(engine, ownerIdx) {
    return _ownerHasFreeSupportZone(engine.gs, ownerIdx);
  },

  cpuMeta: {
    onDeathBenefit: 30,
  },

  /**
   * Trigger condition. Fires only on opp damage to an own-side target
   * with a free Support Zone available for Banner Bearer's body.
   * The new engine window already filters by target ownership before
   * calling here, but we re-check defensively.
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine, seite = ownerIdx) => {
    const tgt = sourceInfo.damageTarget;
    if (!tgt) return false;
    // Als Vorgabe 29.9.: „target you control" nach Kontrolle (geliehener
    // Held → Kontrolleur); `ownerIdx` = Ausloeser, `seite` = Brettseite.
    if ((sourceInfo.targetController ?? tgt.owner) !== ownerIdx) return false; // safety
    if ((sourceInfo.damageAmount || 0) <= 0) return false;

    // Source must be opp.
    const srcOwner = sourceInfo.controller
      ?? sourceInfo.cardInstance?.controller
      ?? sourceInfo.cardInstance?.owner
      ?? sourceInfo.owner;
    if (srcOwner === ownerIdx) return false;

    // Status-tick damage (Burn / Poison) — not a "card or effect"
    // hit per the natural reading. Skip.
    const dmgType = sourceInfo.damageType;
    if (dmgType === 'burn' || dmgType === 'poison' || dmgType === 'status') return false;

    // Banner Bearer's body needs somewhere to land — außer er liegt verdeckt in Bakhms Support Zone (Ruling 2.12.2026, `sourceInfo.bakhmSlot`):
    // dann deckt er sich dort nur auf und braucht keine weitere freie Zone.
    if (!Number.isInteger(sourceInfo.bakhmSlot) && !_ownerHasFreeSupportZone(gs, seite)) return false;

    return true;
  },

  /**
   * Returns { damageReduced, effectNegated } for the engine to apply.
   * Also Freezes the target for 2 turns. Banner Bearer's body is
   * placed by the engine's Creature-surprise post-resolution flow.
   */
  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const ownerIdx = ctx.cardOwner;
    let target = sourceInfo?.damageTarget;
    const incoming = sourceInfo?.damageAmount || 0;

    // ── Telekinesis / Sabrina / Cute Spider: kein eingehender Schaden — „the target" haengt an der Aktivierungsbedingung, also waehlt der
    // Spieler ein beliebiges Ziel (Telekinesis-Text) und friert es fuer 2 Zuege ein; danach legt die Engine den Bearer wie immer in eine
    // freie Support Zone des Users. Es gibt keinen Schaden zu senken. Vorher las die Karte `sourceInfo.damageTarget`, das diese Wege nicht
    // setzen — der Bearer landete ohne Einfrieren auf dem Brett.
    const tk = !!sourceInfo?.telekinesis;
    if (tk) {
      const t = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        dealsDamage: false,
        title: CARD_NAME,
        description: `Choose any target and Freeze it for ${FREEZE_DURATION} turns.`,
        confirmLabel: '❄️ Freeze!',
        confirmClass: 'btn-info',
        cancellable: false,
        noSpellCancel: true,
      });
      target = t ? {
        kind: t.type === 'hero' ? 'hero' : 'creature', owner: t.owner, heroIdx: t.heroIdx,
        slotIdx: t.slotIdx, inst: t.cardInstance || null, cardName: t.cardName,
      } : null;
    }

    if (!target) return null;

    // ── Banner waving animation on the target ──
    const tgtSlot = target.kind === 'hero' ? -1 : (target.slotIdx ?? -1);
    engine._broadcastEvent('play_zone_animation', {
      type: 'shield_block',
      owner: target.owner,
      heroIdx: target.heroIdx,
      zoneSlot: tgtSlot,
    });
    await engine._delay(500);

    // ── Freeze the target for 2 turns ──
    if (target.kind === 'hero') {
      const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (hero && hero.hp > 0) {
        await engine.addHeroStatus(target.owner, target.heroIdx, 'frozen', {
          appliedBy: ownerIdx,
          duration: FREEZE_DURATION,
          animationType: 'freeze',
          festesZiel: !tk,   // „the target": das getroffene Ziel steht fest (Als Ruling 9.10.); unter Telekinesis frei gewaehlt
        });
      }
    } else if (target.inst) {
      const inst = engine.cardInstances.find(c => c.id === target.inst.id);
      if (inst && inst.zone === 'support') {
        await engine.applyCreatureStatus(inst, 'frozen', {
          duration: FREEZE_DURATION,
          sourceOwner: ownerIdx,
          source: CARD_NAME,
          animationType: 'ice_encase',
        });
      }
    }

    engine.log('banner_bearer', {
      player: engine.gs.players[ownerIdx]?.username,
      reduced: tk ? 0 : DAMAGE_REDUCTION,
      target: target.cardName || (target.kind === 'hero' ? 'Hero' : 'Creature'),
      incoming,
      ...(tk ? { telekinesis: true } : {}),
    });
    if (tk) { engine.sync(); return { activated: true }; }   // nichts zu senken; die Platzierung uebernimmt die Engine

    // ── Return reduction directives to the engine ──
    // The window applies `damageReduced` to `entry.amount`; if amount
    // drops to 0, `effectNegated` short-circuits the rest of the batch
    // entry. Use explicit negation when 150 ≥ incoming so the engine
    // skips the residual zero-damage path entirely (animations stay
    // sane).
    // W25a (N1-14): ist die Reduktion gesperrt (Dichotomy of Luna and Tempeste), wird auch nichts „weg-reduziert" – kein Negieren, der Schaden bleibt (die Engine
    // setzt `damageReduced` dann auf 0).
    const gesperrt = engine._surpriseReduktionGesperrt?.(target, sourceInfo.cardInstance) === true;
    const effectNegated = DAMAGE_REDUCTION >= incoming && !gesperrt;
    return { damageReduced: DAMAGE_REDUCTION, effectNegated };
  },
};
