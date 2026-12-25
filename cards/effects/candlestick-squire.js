const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
const { erzwungen } = require('./_extra-summon-shared');   // W11b (Q70): Main Phase / keine freie Aktion
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal
// ═══════════════════════════════════════════
//  CARD EFFECT: "Candlestick Squire"
//  Creature (Summoning Magic Lv 1, 30 HP, Banned)
//
//  Two effects:
//
//  1. ALTERNATIVE SUMMON — at play time, IF a
//     Burned target exists on either side of the
//     board, the card opts into the engine's
//     "inherent additional Action" path (no main
//     action consumed). On that path, `beforeSummon`
//     prompts for a Burned target, plays a flame
//     animation on it, and removes its Burn. With
//     no Burned targets in play, the card falls
//     back to the standard summon path (Lv 1
//     Summoning Magic, costs the main action,
//     no cleanse).
//
//  2. HOPT DRAW — once per turn, draw cards equal
//     to the count of Burned targets currently
//     on the board, capped at 4.
//
//  Wiring notes:
//    • `inherentAction` returns true iff at
//      least one Burned target exists. The engine
//      stamps `ctx.isInherentAction` accordingly
//      so `beforeSummon` knows which path to
//      take.
//    • Cleanse animation: existing `flame_strike`
//      flash on the target's slot — reads as the
//      flame flaring up briefly before being
//      snuffed out by the cleanse.
//    • `cleanseHeroStatuses` / `cleanseCreatureStatuses`
//      handle status removal centrally and skip
//      unhealable statuses on their own.
//    • The HOPT count is re-checked at activation
//      time so a Burned target dying mid-turn
//      doesn't leave a stale cap.
// ═══════════════════════════════════════════

const CARD_NAME = 'Candlestick Squire';
const { drawWouldBeBlocked } = require('./_draw-block-shared');
const HOPT_DRAW_CAP = 4;
const ANIM_HOLD_MS  = 500;

// ─── HELPERS ─────────────────────────────

function countBurnedTargets(engine) {
  let n = 0;
  for (const ps of (engine.gs.players || [])) {
    if (!ps) continue;
    for (const h of (ps.heroes || [])) {
      if (h?.name && h.hp > 0 && h.statuses?.burned) n++;
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (inst.counters?.burned) n++;
  }
  return n;
}

/** Als Preis zählt nur ein Brand, der sich heilen lässt (nicht „cannot be healed": Perilous Journey; nicht festgehalten: Aged, Chilly Wizard). */
function buildBurnedTargets(engine) {
  const targets = [];
  for (let pi = 0; pi < (engine.gs.players?.length || 0); pi++) {
    const ps = engine.gs.players[pi];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      if (!h.statuses?.burned || !engine.getRemovableHeroStatuses(h).includes('burned') || engine._heroStatusRemovalBlocked(pi, hi, 'burned')) continue;
      targets.push({
        id: `hero-${pi}-${hi}`, type: 'hero',
        owner: pi, heroIdx: hi, cardName: h.name,
      });
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (!inst.counters?.burned || !engine.getRemovableCreatureStatuses(inst).includes('burned')) continue;
    targets.push({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip',
      owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return targets;
}

// ─── CARD MODULE ─────────────────────────
const { drawBlockedFor } = require('./_draw-block-shared');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  requiresTarget: true,
  cpuMeta: { brandErnte: { effekt: true }, brandHeiler: { beschwoerung: true, auchKreaturen: true } },   // Brand-Deck: erst je Brand ziehen, dann eigene Burns heilen (`_leitplanke-brand.js`)
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  // ★ Spielgestalter 14.12.2026: die Special/Normal-Wahl bleibt auch als erste Aktion der Action Phase — „Special" spart die Hauptaktion.
  freiwilligeZusatzaktion: true,
  kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird

  // Inherent additional Action whenever a Burned target is on the
  // board — engine stamps `ctx.isInherentAction = true` on the summon
  // path and `beforeSummon` charges the cleanse cost.
  // ★ Welle 11 (Q70, Al: „Normale Beschwörung sollte möglich sein!"): wie bei den anderen „may … as an additional Action"-Kreaturen
  // (Regel 10.10., `_extra-summon-shared.js`) ist die Heilung nur dort ZWANG, wo die Zusatzaktion der einzige Weg ist (Main Phase /
  // Action Phase ohne freie Aktion). In der Action Phase MIT freier Aktion und einem Brand auf dem Brett fragt `beforeSummon`
  // „Special (heilen, Aktion zurück)" oder „Normal (Aktion des Helden, keine Heilung)".
  inherentAction(gs, pi, heroIdx, engine) {
    return buildBurnedTargets(engine).length > 0 && erzwungen(gs, pi, heroIdx);
  },

  /** CPU: „Special" (Brand heilen, Aktion sparen) wie bisher auf dem inhärenten Weg. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || !payload) return undefined;
    if (payload.type === 'confirm' && payload.title === CARD_NAME && /Choose how to summon/.test(payload.message || '')) return { confirmed: true };
    return undefined;
  },

  // Custom host pick — same flag Waitress uses. The client reads this
  // from `gameState.customHostPickCards` and skips the generic
  // `spellHeroPick` panel on click-play; `beforeSummon` runs the
  // richer zonePick host picker (with eligible Heroes' free Support
  // Zones AND the Heroes themselves clickable, like the normal
  // summoning UX). Drag-drop bypasses the picker entirely via
  // `ctx.viaDragDrop`.
  usesCustomHostPick: true,

  /**
   * Pre-placement cost. Only fires the cleanse on the inherent path —
   * a normal Lv1-Summoning-Magic main-action summon proceeds without
   * paying anything. Returning false aborts the summon (engine's
   * summonCreatureWithHooks + the server's play_creature handler both
   * respect this — the card returns to hand and the action slot stays
   * unspent).
   *
   * Two independent picks happen here:
   *
   *   1. HOST zone — which Support Zone of which own Hero summons
   *      Squire. Three sub-paths (mirrors Waitress):
   *        • Drag-drop — `ctx.viaDragDrop` is true, the engine's
   *          drop hero/slot is taken as-is. No prompt.
   *        • Single eligible zone — auto-pick.
   *        • Multiple eligible zones — `zonePick` prompt, with each
   *          eligible Hero AND each free Support Zone clickable on
   *          the board.
   *
   *   2. CLEANSE target — which Burned target gets healed. Spans both
   *      sides of the board (any Burned hero / face-up creature).
   *
   * If the chosen host/slot differs from the engine's pre-pinned
   * drop slot, we manually place Squire via `actionPlaceCreature`
   * and stamp `ps._placementConsumedByCard` so the server's default
   * placement is skipped — same path Waitress uses.
   */
  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const pi     = ctx.cardOwner;
    const ps     = engine.gs.players[pi];
    // Q70: freie Aktion UND ein Brand auf dem Brett → beide Wege; „Normal" (oder Effekt-Beschwörung, kein Brand) = Standardweg.
    let alsSpecial = false;
    if (!ctx.isInherentAction) {
      if (ctx._isNormalSummon !== true || !ps || buildBurnedTargets(engine).length === 0) return true;   // standard summon path
      // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): auch als erste Aktion
      // der Action Phase („Hauptaktion zuerst") — „Special" heilt und die Hauptaktion bleibt frei (`freiwilligeZusatzaktion`). Bezahlt dort eine
      // Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen, gibt es keine Wahl (`ZusatzaktionKosten.angebotGilt`).
      if (!ZusatzaktionKosten.angebotGilt(engine, pi, ctx.cardHeroIdx, CARD_NAME)) return true;
      const wahl = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Choose how to summon ${CARD_NAME}:`,
        showCard: CARD_NAME,
        confirmLabel: '🔥 Special (heal a Burn, free Action)',
        cancelLabel: '⚔️ Normal (use the Hero\'s Action)',
        cancellable: true,
        equalButtons: true,
        gerrymanderEligible: false,
        // CPU-Lernkanal: einen eigenen Brand zu heilen nützt, nur gegnerische Brände sind ein Preis.
        ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: CARD_NAME, art: 'status', wirkung: 'heilen',
          eigen: buildBurnedTargets(engine).some(t => t.owner === pi) }),
      });
      if (!wahl) return true;          // Normal: die Engine hat die Aktion schon eingezogen, keine Heilung
      alsSpecial = true;
    }
    if (!ps) return false;

    // ── Step 1: pick the HOST Hero + slot ───────────────────────
    // Eligible hosts: alive own Heroes that aren't Frozen / Stunned
    // / Bound, who MEET Squire's school/level requirements (Lv 1
    // Summoning Magic), and who have at least one free Support Zone
    // slot. Mirrors `getHeroPlayableCards`'s normal-summon gate.
    const cardDB = engine._getCardDB();
    const cd     = cardDB[CARD_NAME];
    // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi`
    // kontrolliert — auch uebernommene der Gegenspalte (`owner`).
    const hostZones = [];
    for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
      if (!h?.name || h.hp <= 0) continue;
      if (h.statuses?.frozen || h.statuses?.stunned || h.statuses?.bound || h.statuses?.berserked || !engine.canHeroPerformAction(physOwner, hi)) continue;   // auch Webbed, Plant Golem …
      // Styx 28.9.: geliehene Helden der Gegenspalte — Ermaessigungen aus
      // der Hand von `pi` (fuer eigene Helden identisch zu vorher).
      if (cd && !engine.heroMeetsLevelReq(physOwner, hi, cd, { levelSourcePi: pi })) continue;
      // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): freie Zonen UND — mit
      // Alice-Teilung — die Zone eines gleichnamigen Candlestick Squire (`engine.beschwoerZonenFuer`).
      for (const zz of engine.beschwoerZonenFuer(pi, CARD_NAME, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) {
        hostZones.push({
          owner: physOwner, heroIdx: hi, slotIdx: zz.slotIdx,
          label: `${h.name} — Support ${zz.slotIdx + 1}${zz.shared ? ` (×${zz.stackDepth})` : ''}`,
          ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}),
        });
      }
    }
    hostZones.splice(0, hostZones.length, ...require('./_alice-shared').geteiltZuerst(hostZones));
    if (hostZones.length === 0) return false; // no valid host

    // Styx 28.9.: geliehene Helden der Gegenspalte — physische Seite des
    // Wurfs: aus der Absichtsmarke (`heroOwner`), sonst aus dem Kontext.
    const drop0 = ps._requestedNormalSummonSlot;
    const ctxSeite = (isSeat(engine, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;
    const dropSeite = (drop0 && (isSeat(engine, drop0.heroOwner))) ? drop0.heroOwner : ctxSeite;
    let hostHeroIdx, hostFreeSlot, hostSeite = pi;
    if (ctx.viaDragDrop) {
      // Drag-drop pinned the host: use the dropped hero/slot — auf der
      // Seite des Wurfs (Styx 28.9.: geliehene Helden der Gegenspalte).
      const eigene = hostZones.filter(z => z.owner === dropSeite);
      hostSeite    = dropSeite;
      hostHeroIdx  = ctx.cardHeroIdx;
      hostFreeSlot = ps._requestedNormalSummonSlot?.slotIdx;
      const stillFree = hostFreeSlot != null
        && eigene.some(z => z.heroIdx === hostHeroIdx && z.slotIdx === hostFreeSlot);
      if (!stillFree) {
        const fallback = eigene.find(z => z.heroIdx === hostHeroIdx);
        if (!fallback) return false;
        hostFreeSlot = fallback.slotIdx;
      }
    } else if (hostZones.length === 1) {
      hostHeroIdx  = hostZones[0].heroIdx;
      hostFreeSlot = hostZones[0].slotIdx;
      hostSeite    = hostZones[0].owner;
    } else {
      const picked = await engine.promptGeneric(pi, {
        type: 'zonePick',
        zones: hostZones,
        title: CARD_NAME,
        description: 'Choose which Support Zone summons Candlestick Squire (independent of the Burned target).',
        previewCardName: CARD_NAME,
        cancellable: true,
      });
      if (!picked || picked.cancelled) return false;
      const chosen = hostZones.find(z => z.owner === (picked.owner ?? pi)
        && z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx)
        || hostZones.find(z => z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx);
      if (!chosen) return false;
      hostHeroIdx  = chosen.heroIdx;
      hostFreeSlot = chosen.slotIdx;
      hostSeite    = chosen.owner;
    }

    // ── Step 2: pick the BURNED target to cleanse ───────────────
    const targets = buildBurnedTargets(engine);
    if (targets.length === 0) return false; // race — burn went away

    const picked = await engine.promptEffectTarget(pi, targets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: CARD_NAME,
      description: 'Heal a Burned target from its Burn to summon Candlestick Squire.',
      confirmLabel: '🔥 Heal Burn!',
      confirmClass: 'btn-success',
      cancellable: true,
      greenSelect: true,
      exclusiveTypes: true,
      maxPerType: { hero: 1, equip: 1 },
    });
    if (!picked || picked.length === 0) return false; // player cancelled

    const target = targets.find(t => t.id === picked[0]);
    if (!target) return false;

    // ── Step 3: cleanse + animate ───────────────────────────────
    // Burning animation on the target — fire flares up before the
    // cleanse extinguishes it.
    const slot = target.type === 'hero' ? -1 : target.slotIdx;
    engine._broadcastEvent('play_zone_animation', {
      type: 'flame_strike',
      owner: target.owner, heroIdx: target.heroIdx, zoneSlot: slot,
    });
    await engine._delay(ANIM_HOLD_MS);

    // Remove Burn (the only status this card cleanses, per text).
    let geheilt = [];
    if (target.type === 'hero') {
      const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (hero) {
        geheilt = await engine.cleanseHeroStatuses(hero, target.owner, target.heroIdx, ['burned'], CARD_NAME, { sourceOwner: pi, _wInst: ctx.card?.id });   // Engine-direkt 1.12.2026: Quelle
      }
    } else if (target.cardInstance) {
      geheilt = await engine.cleanseCreatureStatusesGefragt(target.cardInstance, ['burned'], CARD_NAME, { sourceOwner: pi });
    }
    if (!geheilt?.includes('burned')) return false;   // nichts geheilt (abgefangen) → die Beschwörung ist nicht bezahlt (wie Waitress)

    // ── Step 4: redirect placement if host/slot differs from drop ──
    const drop = ps._requestedNormalSummonSlot;
    // Styx 28.9.: geliehene Helden der Gegenspalte — gleiche Seite wie der
    // Wurf, dann platziert der Server (der die Seite kennt) selbst.
    const sameAsDrop = drop
      && hostSeite === ((isSeat(engine, drop.heroOwner)) ? drop.heroOwner : pi)
      && hostSeite === ctxSeite
      && hostHeroIdx === ctx.cardHeroIdx
      && hostFreeSlot === drop.slotIdx;
    if (!sameAsDrop) {
      const setzen = async () => {
        await engine.actionPlaceCreature(CARD_NAME, pi, hostHeroIdx, hostFreeSlot, {
          source: 'external', sourceName: CARD_NAME, fireHooks: true,
          ...(hostSeite !== pi ? { heldSeite: hostSeite } : {}),   // Kontrolle statt Seite (Styx 28.9.)
        });
        ps._placementConsumedByCard = CARD_NAME;
      };
      if (ctx._kostenVorab) ctx._kostenVorab.danach = setzen;   // erst nach dem Reaktionsfenster (`kostenVorFenster`)
      else await setzen();
    }

    engine.log('candlestick_squire_cleanse', {
      player: ps.username,
      host: engine.gs.players[hostSeite]?.heroes?.[hostHeroIdx]?.name,
      target: target.cardName,
    });
    if (alsSpecial) engine.gs._summonModeUpgradedToInherent = pi;   // Q70: server.js erstattet die Aktion (Zusatzaktion)
    engine.sync();
    return true;
  },

  // ── HOPT: draw N cards, N = Burned targets on board (cap 4) ──
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    // Z6 (C01-15): der Zug ist der einzige Nutzen - Hand-/Zieh-Sperre und Tuscan Artist (genau 2/3) sperren ihn (Ruling 16.8.).
    const n = Math.min(HOPT_DRAW_CAP, countBurnedTargets(ctx._engine));
    if (drawBlockedFor(ctx._engine, ctx.cardOwner, n)) return false;
    return countBurnedTargets(ctx._engine) > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const n = Math.min(HOPT_DRAW_CAP, countBurnedTargets(engine));
    if (n <= 0) return false;
    if (drawWouldBeBlocked(engine, ctx.cardOwner, n)) return false;   // ★ Z7: negiertes Ziehen stempelt nicht
    await ctx.drawCards(ctx.cardOwner, n);
    engine.log('candlestick_squire_draw', {
      player: engine.gs.players[ctx.cardOwner]?.username,
      drawn: n, burnedCount: countBurnedTargets(engine),
    });
    engine.sync();
    return true;
  },
};
