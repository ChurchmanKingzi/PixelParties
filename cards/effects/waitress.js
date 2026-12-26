const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  CARD EFFECT: "Waitress"
//  Creature (Summoning Magic Lv 0, 20 HP)
//
//  Two effects:
//
//  1. ALTERNATIVE SUMMON — at play time, IF an
//     own Hero has at least one cleansable
//     negative status, the card opts into the
//     "inherent additional Action" path. On that
//     path, `beforeSummon` prompts the player for
//     the own Hero to cleanse, removes ALL of
//     that Hero's cleansable statuses, plays the
//     Beer-bubble animation on the target, and
//     summons Waitress as a free Action. With no
//     statused own Hero, the card falls back to
//     the standard summon path (Lv 0 Summoning
//     Magic, costs the main action, no cleanse).
//
//  2. HOPT FREE CLEANSE — once per turn, choose
//     ANY own target (Hero OR Creature) with at
//     least one cleansable negative status, then
//     pick which statuses to remove. Mirrors
//     Beer's UX (`statusSelect` prompt + per-key
//     iteration), but free of charge and limited
//     to one target.
//
//  Wiring notes:
//    • Cleansable-status filter mirrors Beer:
//      `getCleansableStatuses` excludes the
//      permanent-silence statuses (negated /
//      nulled) that Beer / Tea / Cure also can't
//      remove. So a Negated Hero is NOT a valid
//      summon candidate for the alt path, and
//      isn't offered in the HOPT picker either.
//    • Summon-path cleanse is automatic (all
//      cleansable statuses go); HOPT cleanse is
//      a player choice via `statusSelect`.
//    • Both flows broadcast `beer_bubbles` on
//      each cleansed target's zone — same audio
//      cue and visual as Beer.
// ═══════════════════════════════════════════

const { STATUS_EFFECTS, getCleansableStatuses } = require('./_hooks');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

const { bullen } = require('./_held-kreatur-shared');

const CARD_NAME = 'Waitress';
const ANIM_HOLD_MS = 550;

// ─── HELPERS ─────────────────────────────

function getTargetCleansableStatuses(target, engine) {
  if (target.type === 'hero') {
    const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (!hero?.statuses) return [];
    // v1101: gemeinsamer Bauer — kennt auch Anhaengsel, die „als
    // negativer Statuseffekt zaehlen" (Decisive Defeat, Curse of Aging).
    return engine.cleansableHeroEntries(target.owner, target.heroIdx);
  }
  if (target.type === 'equip') {
    const inst = target.cardInstance;
    if (!inst?.counters) return [];
    // Instanz-bewusst: eine Negation, die kein Statuseffekt ist (Cosmic Depths, Dark Gear …),
    // ist nicht heilbar und darf weder als Ziel noch als Kosten der Karte dienen.
    return engine.getCleansableCreatureStatusKeys(inst)
      .map(k => ({ key: k, label: STATUS_EFFECTS[k].label, icon: STATUS_EFFECTS[k].icon }));
  }
  return [];
}

/** `alsKosten`: „heal … (at least 1) to summon": nur Helden, von denen sich jetzt wirklich ein Status entfernen lässt (Stinky Stables, unheilbar, Resistance …; wie Pet Snake). */
function heilbar(engine, pi, seite, hi, h, key) {
  const st = h.statuses?.[key];
  if (!st || st.unhealable) return false;
  if (key === 'poisoned' && engine._isPoisonHealLocked?.() && !engine._isDiverHelmetProtectedTarget?.(h, engine._poisonHealLockedBy())) return false;
  return !engine._heroStatusRemovalBlocked?.(seite, hi, key);
}

function buildOwnStatusedHeroes(engine, pi, alsKosten = false) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const negKeys = getCleansableStatuses();
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): „a Hero/target you control" —
  // alle kontrollierten Helden, physisch adressiert.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!h?.name || h.hp <= 0) continue;
    if (!h.statuses) continue;
    if (engine.cleansableHeroEntries(physOwner, hi).length === 0) continue;   // nur was sich wirklich entfernen lässt (samt ruhender Status-Anhängsel)
    if (alsKosten) {
      if (!negKeys.some(k => heilbar(engine, pi, physOwner, hi, h, k)) && !engine.heroHatRuhendesAnhaengsel(physOwner, hi)) continue;
      if (engine.heldWirkungWuerdeAbprallen?.(physOwner, hi, { sourceOwner: pi, source: CARD_NAME })) continue;
    }
    out.push({
      id: `hero-${physOwner}-${hi}`, type: 'hero',
      owner: physOwner, heroIdx: hi, cardName: h.name,
    });
  }
  // White Sacrificial Bull zählt auch als Hero (Entscheidung 152); der aktive Effekt nennt ihn schon als Creature.
  if (alsKosten) out.push(...bullen(engine, pi).filter(t => engine.getCleansableCreatureStatusKeys(t.cardInstance).length > 0));
  return out;
}

function buildOwnStatusedTargets(engine, pi) {
  const targets = buildOwnStatusedHeroes(engine, pi);
  const negKeys = getCleansableStatuses();
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi || inst.zone !== 'support' || inst.faceDown) continue;
    if (engine.getCleansableCreatureStatusKeys(inst).length === 0) continue;   // nur, was die Engine wirklich heilt
    // Styx 28.9.: geliehene Helden der Gegenspalte — eine dort beschworene
    // Kreatur steht physisch bei `inst.owner` (eigene: identisch zu pi).
    targets.push({
      id: `equip-${inst.owner ?? pi}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip',
      owner: inst.owner ?? pi, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return targets;
}

async function cleanseTargetWithBeerBubbles(engine, target, statusKeys, sourceName, quelle = {}) {   // quelle: { sourceOwner, _wInst } (Engine-direkt 1.12.2026)
  const slot = target.type === 'hero' ? -1 : target.slotIdx;
  engine._broadcastEvent('play_zone_animation', {
    type: 'beer_bubbles',
    owner: target.owner, heroIdx: target.heroIdx, zoneSlot: slot,
  });
  await engine._delay(ANIM_HOLD_MS);

  if (target.type === 'hero') {
    const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (hero) {
      const weg = await engine.cleanseHeroStatuses(hero, target.owner, target.heroIdx, statusKeys, sourceName, quelle);
      return Array.isArray(weg) ? weg.length > 0 : !!weg;
    }
  } else if (target.cardInstance) {
    await engine.cleanseCreatureStatusesGefragt(target.cardInstance, statusKeys, sourceName, quelle);
    return true;
  }
  return false;
}

// ─── CARD MODULE ─────────────────────────

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'beer_bubbles' }, impactMs: 260,
  },

  requiresTarget: true,
  cpuMeta: { brandHeiler: { beschwoerung: true, effekt: true, auchKreaturen: true } },   // Brand-Deck: eigene Burns nach dem Ernten heilen (`_leitplanke-brand.js`)
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  // ★ Spielgestalter 14.12.2026: das Heil-Angebot bleibt auch als erste Aktion der Action Phase (`beforeSummon`).
  freiwilligeZusatzaktion: true,
  kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird

  // Inherent additional Action whenever an own Hero has at least
  // one cleansable status — the engine stamps `ctx.isInherentAction`
  // and `beforeSummon` charges the cleanse cost.
  inherentAction(gs, pi, heroIdx, engine) {
    return buildOwnStatusedHeroes(engine, pi, true).length > 0;
  },

  // Custom host pick — engine flag the client reads from
  // `gameState.customHostPickCards`. When set, a click play of this
  // card skips the generic spellHeroPick panel and `beforeSummon`
  // runs the richer zonePick host picker (with eligible heroes'
  // free Support Zones AND the heroes themselves clickable, like
  // the normal summoning UX). Drag-drop bypasses the picker
  // entirely — see `viaDragDrop` below.
  usesCustomHostPick: true,

  /**
   * Pre-placement cost. Only fires on the inherent path — a normal
   * Lv 0 main-action summon proceeds without cleansing anything.
   * Returning false aborts the summon (card returns to hand, action
   * slot stays unspent).
   *
   * Two independent picks happen here:
   *
   *   1. HOST zone — which Support Zone of which own Hero summons
   *      Waitress. Three sub-paths:
   *        • Drag-drop — `ctx.viaDragDrop` is true, the engine's
   *          drop hero/slot is taken as-is. No prompt.
   *        • Single eligible zone — auto-pick.
   *        • Multiple eligible zones — `zonePick` prompt, with each
   *          eligible Hero AND each free Support Zone clickable on
   *          the board (matches the normal-summoning UX).
   *
   *   2. CLEANSE target — which own Hero gets cleansed. Independent
   *      from the host: you can summon onto Hero B while cleansing
   *      Hero A.
   *
   * If the chosen host/slot differs from the engine's pre-pinned
   * drop slot, we manually place Waitress via `actionPlaceCreature`
   * and stamp `ps._placementConsumedByCard` so the server's default
   * placement is skipped — same path Steam Dwarf Dragon Pilot uses
   * for its all-full-slot summon.
   */
  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const pi     = ctx.cardOwner;
    const ps     = engine.gs.players[pi];
    // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
    // der Action Phase nimmt die Beschwörung die Hauptaktion („Hauptaktion zuerst", `ctx.isInherentAction` falsch). Hat ein eigener Held einen
    // Statuseffekt, fragt Waitress trotzdem: „Ja" = heilen wie auf dem inhärenten Weg, die Hauptaktion bleibt frei (`freiwilligeZusatzaktion`);
    // „Nein" = normale Beschwörung ohne Heilung. Bezahlt eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage.
    let alsZusatz = false;
    if (!ctx.isInherentAction) {
      if (ctx._isNormalSummon !== true || !ps) return true;
      if (buildOwnStatusedHeroes(engine, pi, true).length === 0) return true;
      if (!ZusatzaktionKosten.hauptaktionsFall(engine, pi, ctx.cardHeroIdx, CARD_NAME)) return true;
      const ja = await ZusatzaktionKosten.anbieten(engine, pi, ctx.cardHeroIdx, {
        karte: CARD_NAME,
        message: 'Heal a Hero you control from all status effects to summon Waitress as an additional Action? Otherwise it uses this Hero\'s Action.',
        confirmLabel: '🍺 Cleanse (additional Action)',
        kosten: { art: 'status', wirkung: 'heilen', eigen: true },   // eigene Helden heilen nützt
      });
      if (!ja) return true;              // Normal: die Hauptaktion ist schon verbucht
      alsZusatz = true;
    }
    if (!ps) return false;

    // ── Step 1: pick the HOST Hero + slot ───────────────────────
    // Eligible hosts: alive own Heroes that aren't Frozen / Stunned
    // / Bound, who MEET Waitress's school/level requirements (so
    // Heroes locked out of Summoning Magic don't appear), and who
    // have at least one free Support Zone slot. The level check
    // mirrors the normal-summon gate (`heroMeetsLevelReq` — same
    // helper `getHeroPlayableCards` uses to decide which Heroes
    // light up under a Creature drag).
    const cardDB = engine._getCardDB();
    const cd     = cardDB[CARD_NAME];
    // Styx 28.9.: geliehene Helden der Gegenspalte — alle Helden, die `pi`
    // kontrolliert; `owner` (physische Seite) nur, wenn ≠ pi.
    const hostZones = [];
    const helden = typeof engine.heroesControlledBy === 'function'
      ? engine.heroesControlledBy(pi)
      : (ps.heroes || []).map((hero, heroIdx) => ({ physOwner: pi, heroIdx, hero }));
    for (const { physOwner, heroIdx: hi, hero: h } of helden) {
      if (!h?.name || h.hp <= 0) continue;
      if (h.statuses?.frozen || h.statuses?.stunned || h.statuses?.bound || h.statuses?.berserked || !engine.canHeroPerformAction(physOwner, hi)) continue;   // auch Webbed, Plant Golem …
      if (cd && !(physOwner === pi
        ? engine.heroMeetsLevelReq(pi, hi, cd)
        : engine.heroMeetsLevelReq(physOwner, hi, cd, { levelSourcePi: pi }))) continue;
      // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): freie Zonen UND — mit
      // Alice-Teilung — die Zone einer GLEICHNAMIGEN Waitress (`engine.beschwoerZonenFuer`).
      for (const zz of engine.beschwoerZonenFuer(pi, CARD_NAME, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) {
        hostZones.push({
          heroIdx: hi, slotIdx: zz.slotIdx,
          ...(physOwner !== pi ? { owner: physOwner } : {}),
          label: `${h.name} — Support ${zz.slotIdx + 1}${zz.shared ? ` (×${zz.stackDepth})` : ''}`,
          ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}),
        });
      }
    }
    hostZones.splice(0, hostZones.length, ...require('./_alice-shared').geteiltZuerst(hostZones));
    if (hostZones.length === 0) return false; // no valid host
    const seiteVon = (z) => z.owner ?? pi;

    // Styx 28.9.: physische Seite des Wurfs — aus der Absichtsmarke
    // (`heroOwner`), sonst aus dem Kontext; fehlt beides → pi.
    const drop0 = ps._requestedNormalSummonSlot;
    const ctxSeite = (isSeat(engine, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;
    const dropSeite = (drop0 && (isSeat(engine, drop0.heroOwner))) ? drop0.heroOwner : ctxSeite;

    let hostHeroIdx, hostFreeSlot, hostSeite = pi;
    if (ctx.viaDragDrop) {
      // Drag-drop pinned the host: use the dropped hero/slot.
      // ps._requestedNormalSummonSlot is set by doPlayCreature for
      // every normal-summon emit (including drag-drop). Validate the
      // drop is still actually free as a defensive guard against the
      // rare race where another effect filled it during animation.
      // Styx 28.9.: nur Plaetze auf der Seite des Wurfs.
      const aufSeite = hostZones.filter(z => seiteVon(z) === dropSeite);
      hostSeite    = dropSeite;
      hostHeroIdx  = ctx.cardHeroIdx;
      hostFreeSlot = ps._requestedNormalSummonSlot?.slotIdx;
      const stillFree = hostFreeSlot != null
        && aufSeite.some(z => z.heroIdx === hostHeroIdx && z.slotIdx === hostFreeSlot);
      if (!stillFree) {
        const fallback = aufSeite.find(z => z.heroIdx === hostHeroIdx);
        if (!fallback) return false;
        hostFreeSlot = fallback.slotIdx;
      }
    } else if (hostZones.length === 1) {
      hostHeroIdx  = hostZones[0].heroIdx;
      hostFreeSlot = hostZones[0].slotIdx;
      hostSeite    = seiteVon(hostZones[0]);
    } else {
      const picked = await engine.promptGeneric(pi, {
        type: 'zonePick',
        zones: hostZones,
        title: CARD_NAME,
        description: 'Choose which Support Zone summons Waitress (independent of the cleanse target).',
        previewCardName: CARD_NAME,
        cancellable: true,
      });
      if (!picked || picked.cancelled) return false;
      // Styx 28.9.: die Antwort traegt `owner` (Klick auf eine Zone);
      // der Helden-Kurzklick nicht — dann die eigene Seite.
      const chosen = hostZones.find(z => seiteVon(z) === (picked.owner ?? pi)
        && z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx);
      if (!chosen) return false;
      hostHeroIdx  = chosen.heroIdx;
      hostFreeSlot = chosen.slotIdx;
      hostSeite    = seiteVon(chosen);
    }

    // ── Step 2: pick the CLEANSE target ─────────────────────────
    const cleanseCandidates = buildOwnStatusedHeroes(engine, pi, true);
    if (cleanseCandidates.length === 0) return false; // race — statuses cleared

    const pickedCleanse = await engine.promptEffectTarget(pi, cleanseCandidates, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: CARD_NAME,
      description: 'Heal one of your Heroes from ALL of their status effects.',
      confirmLabel: '🍺 Cleanse!',
      confirmClass: 'btn-success',
      cancellable: true,
      greenSelect: true,
      exclusiveTypes: true,
      maxPerType: { hero: 1 },
    });
    if (!pickedCleanse || pickedCleanse.length === 0) return false;
    const cleanseTarget = cleanseCandidates.find(t => t.id === pickedCleanse[0]);
    if (!cleanseTarget) return false;

    // ── Step 3: cleanse + animate ───────────────────────────────
    const allKeys = getCleansableStatuses();
    const geheilt = await cleanseTargetWithBeerBubbles(engine, cleanseTarget, allKeys, CARD_NAME, { sourceOwner: pi, _wInst: ctx.card?.id });
    if (!geheilt) return false;   // nichts geheilt (abgefangen) → die Beschwörung ist nicht bezahlt

    // ── Step 4: redirect placement if host/slot differs from drop ──
    // The engine's default placement uses ctx.cardHeroIdx +
    // ps._requestedNormalSummonSlot.slotIdx (the click-flow's first-
    // free-slot pick OR the drag-drop slot). If the player picked a
    // different host or slot via zonePick, we manually place Waitress
    // and stamp `_placementConsumedByCard` so doPlayCreature skips
    // its summonCreature call.
    const drop = ps._requestedNormalSummonSlot;
    // Styx 28.9.: geliehene Helden der Gegenspalte — auch die Seite muss
    // zum Wurf passen; sonst platziert Waitress selbst (mit `heldSeite`).
    const sameAsDrop = drop
      && hostSeite === ((isSeat(engine, drop.heroOwner)) ? drop.heroOwner : pi)
      && hostSeite === ctxSeite
      && hostHeroIdx === ctx.cardHeroIdx
      && hostFreeSlot === drop.slotIdx;
    if (!sameAsDrop) {
      const setzen = async () => {
        await engine.actionPlaceCreature(CARD_NAME, pi, hostHeroIdx, hostFreeSlot, {
          source: 'external', sourceName: CARD_NAME, fireHooks: true,
          ...(hostSeite !== pi ? { heldSeite: hostSeite } : {}),
        });
        ps._placementConsumedByCard = CARD_NAME;
      };
      if (ctx._kostenVorab) ctx._kostenVorab.danach = setzen;   // erst nach dem Reaktionsfenster (`kostenVorFenster`)
      else await setzen();
    }

    engine.log('waitress_summon_cleanse', {
      player: ps.username,
      host: engine.gs.players[hostSeite]?.heroes?.[hostHeroIdx]?.name,
      cleansed: cleanseTarget.cardName,
    });
    if (alsZusatz) engine.gs._summonModeUpgradedToInherent = pi;   // server.js gibt die Hauptaktion zurück
    engine.sync();
    return true;
  },

  // ── HOPT: free single-target cleanse, player picks statuses ──
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    return buildOwnStatusedTargets(ctx._engine, ctx.cardOwner).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi     = ctx.cardOwner;

    const targets = buildOwnStatusedTargets(engine, pi);
    if (targets.length === 0) return false;

    // ── Step 1: pick the target ──
    const picked = await engine.promptEffectTarget(pi, targets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: CARD_NAME,
      description: 'Choose a target you control to cleanse.',
      confirmLabel: '🍺 Serve!',
      confirmClass: 'btn-success',
      cancellable: true,
      greenSelect: true,
      exclusiveTypes: false,
      maxPerType: { hero: 1, equip: 1 },
    });
    if (!picked || picked.length === 0) return false;

    const target = targets.find(t => t.id === picked[0]);
    if (!target) return false;

    // ── Step 2: pick which statuses to remove (Beer's pattern) ──
    const statusOptions = getTargetCleansableStatuses(target, engine);
    if (statusOptions.length === 0) return false; // race — statuses cleared mid-flow

    const result = await engine.promptGeneric(pi, {
      type: 'statusSelect',
      targetName: target.cardName,
      statuses: statusOptions,
      title: CARD_NAME,
      description: `Choose status effects to remove from ${target.cardName}.`,
      confirmLabel: '🍺 Cheers!',
      cancellable: true,
    });
    if (!result || !Array.isArray(result.selectedStatuses) || result.selectedStatuses.length === 0) {
      return false; // player picked target then cancelled / chose 0 — no HOPT consumed
    }

    await cleanseTargetWithBeerBubbles(engine, target, result.selectedStatuses, CARD_NAME, { sourceOwner: pi, _wInst: ctx.card?.id });

    engine.log('waitress_hopt_cleanse', {
      player: engine.gs.players[pi]?.username,
      target: target.cardName,
      removed: result.selectedStatuses,
    });
    engine.sync();
    return true;
  },
};
