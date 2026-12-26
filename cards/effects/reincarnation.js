// ═══════════════════════════════════════════
//  CARD EFFECT: "Reincarnation"
//  Spell (Support Magic Lv2, Normal)
//  Pollution archetype.
//
//  Place 2 Pollution Tokens into your free Support
//  Zones to use this Spell. Then choose ONE:
//
//    • Revive Hero — click one of YOUR defeated
//      Heroes to revive them at full HP. Each Hero
//      can be revived by Reincarnation AT MOST
//      ONCE per game (tracked with an individual
//      `hero.reincarnationRevived` flag; dying
//      again later does not clear it).
//
//    • Revive Creature — pick a level-4-or-lower
//      Creature from your discard pile, then pick
//      any of your free Support Zones to summon
//      it there regardless of its level (the
//      normal school/level placement gate is
//      bypassed). Requires 3+ free zones because
//      the 2 Pollution Tokens are placed too; if
//      you can't fit creature + 2 tokens, this
//      mode is unavailable.
//      ★ W63a (Al, 22.10.2026: „2 freie + geteilte bei Alice-Effekt, oder
//      3 freie"): mit Alice-Teilung des Wirkers reichen 2 freie Zonen (fuer
//      die Pollution Tokens), wenn die Creature in eine GETEILTE Zone
//      passt — eine Zone, in der schon nur gleichnamige Creatures liegen.
//      Die geteilte Zone steht in der Zonenwahl vorn (Al: erst die geteilte
//      Zone, DANN die erste leere).
//
//  If exactly one mode is available the spell
//  enters it automatically. If BOTH are available,
//  the player is shown a Revive-Hero / Revive-
//  Creature / Cancel picker. If NEITHER is
//  available, spellPlayCondition grays the card
//  out in hand.
// ═══════════════════════════════════════════

const { placePollutionTokens, countFreeZones, getFreeZones, gleicherPlatz, payTokenCost, kostenSchonBezahlt } = require('./_pollution-shared');
const { hasCardType, isSummonablePileCreature } = require('./_hooks');
const { canReviveHero } = require('./_revive-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

// Free-zone requirements per mode. Reincarnation always costs 2 Pollution
// Tokens, but the Creature-restore path ALSO needs a zone for the creature
// itself — so the Creature mode is gated by an extra free slot (3 total),
// while the Hero-revive path only needs the 2 cost slots.
const FREE_ZONES_FOR_REVIVE = 2;
const FREE_ZONES_FOR_RESTORE = 3;
const MAX_CREATURE_LEVEL = 4;

// Kontrolle statt Seite (Styx 28.9.): „the free Support Zone of a Hero you
// control" — Zielzonen der Kreatur nach Kontrolle (jede traegt `owner`).
// Ist die Zone der Kreatur auch ein Platz fuer Pollution Tokens (dauerhaft
// kontrollierter Hero), braucht es 3 freie Zonen, sonst (zeitweise
// uebernommener Gegnerheld) nur die 2 fuer die Tokens.
function getCreatureZones(engine, gs, pi, bezahlt, name = null) {
  const ownFree = countFreeZones(gs, pi);
  // W4b: sind die 2 Tokens schon bezahlt (vor dem Reaktionsfenster), zaehlt nur noch, was FREI geblieben ist.
  // W63a: mit `name` kommt die Alice-Teilung dazu (`engine.beschwoerZonenFuer`): die Zone einer GLEICHNAMIGEN Creature braucht keine freie Zone —
  // vor dem Bezahlen genuegen die 2 freien Zonen fuer die Tokens; geteilte Zonen stehen vorn.
  const opts = { nachKontrolle: true, auchGeloeschte: true };   // auch Zonen gefallener Helden (Spielgestalter 22.12.2026: „place“ braucht keinen lebenden Helden)
  const alle = () => (name ? engine.beschwoerZonenFuer(pi, name, { ...opts, platzAus: 'discard' }) : engine.getFreeSupportZones(pi, opts));
  if (bezahlt) return alle();
  if (ownFree < FREE_ZONES_FOR_REVIVE) return [];
  const tokenZonen = getFreeZones(gs, pi);
  return alle().filter(z => z.shared || ownFree >= FREE_ZONES_FOR_RESTORE || !tokenZonen.some(t => gleicherPlatz(t, z, pi)));
}

/** Besiegte Heroes BEIDER Seiten („Choose a defeated Hero", Spielgestalter 23.12.2026), die Reincarnation noch nicht wiederbelebt hat. */
function getReviveTargets(gs, pi, engine) {
  const out = [];
  gs.players.forEach((ps, seite) => (ps?.heroes || []).forEach((hero, heroIdx) => {
    if (!hero?.name || hero.hp > 0 || hero.reincarnationRevived) return;
    // v1466: volle Heilung — bei 0 max HP kein Ziel (s. _revive-shared).
    // v1467: „fully healing its HP" — auch kein nicht heilbarer Held
    // (Mirjam, Curse of Aging); das weiss nur die Engine.
    if (engine ? !engine.canReviveHero(hero, { heilt: true }) : !canReviveHero(hero)) return;
    out.push({ seite, heroIdx, hero });
  }));
  return out;
}

/** Level-4-or-lower Creatures in caster's own discard pile, deduplicated.
 *  When `engine` + `pi` are provided, also filters by the per-card
 *  `canSummon` gate so per-turn summon limits (Deepsea Primordium and
 *  friends), uniqueness, and sacrifice-cost gates are respected — without
 *  this filter, Reincarnation could revive a Creature whose summoning
 *  condition can't be paid right now. */
function getRestoreCandidates(ps, cardDB, engine, pi) {
  const counts = {};
  // Spielgestalter-Entscheidung 18.11.2026 (allgemeine Regel „ein gesperrter Weg ist nicht wählbar, ist nur ein Weg frei, wird er automatisch genommen", `_pfad-shared.js`): unter der Stab-Sperre
  // (Staff of the Teleporter) und Knight of Kings [B] kann keine Kreatur die Ablage verlassen — der Weg „Kreatur wiederbeleben" ist zu, „Revive Hero" bleibt (früher kam das Menü, die
  // Pollution Tokens wurden gelegt und die Kreatur blieb in der Ablage).
  if (engine && pi != null && ablageAusgangGesperrt(engine, pi)) return counts;
  for (const name of (ps?.discardPile || [])) {
    if (!engine.darfAusAblageAufsFeld(name)) continue;   // v1389: Gigantisaur, Ifrit
    const cd = cardDB[name];
    if (!cd || !isSummonablePileCreature(cd, name)) continue;
    // Effective level (Whoolmoth-style reducers etc. + Lethe's
    // per-pile +1 stamps via `pileSide: 'discard'`).
    const lvl = engine?.effectiveCardLevel
      ? engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' })
      : (cd.level || 0); // stufe-ok: Kreatur, kein Spell (nur Kreaturen)
    if (lvl > MAX_CREATURE_LEVEL) continue;
    if (engine && pi != null && !engine.platzierbar(name, pi, { quelle: 'discard' })) continue;
    counts[name] = (counts[name] || 0) + 1;
  }
  return counts;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'angel_revival' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  placesPollutionTokens: true,
  // `canReviveDeadHero`: Zählt in _cpu.js (deadHeroCouldCastWithReviveInHand)
  // als Revive-Quelle für die castGate-Revive-Awareness — ein Spell, den
  // nur ein toter Held casten könnte, ist mit Reincarnation in der Hand
  // nur eine Setup-Aktion entfernt. BEWUSST NICHT `reviveCard`: die
  // Karte hat einen Creature-Zweitmodus und darf ohne tote Helden
  // keinen Handwert-Malus bekommen.
  cpuMeta: { canReviveDeadHero: true },

  // Gerrymander redirect — pick `restore` (Creature) instead of
  // `revive` (Hero). Reviving a Hero is generally far higher-impact
  // than restoring a Creature, so Gerrymander forces the smaller
  // payoff.
  cpuGerrymanderResponse(/* engine, gerryOwnerPi, promptData */) {
    return { optionId: 'restore' };
  },

  /** Die CPU belebt nur eigene Heroes wieder und spielt die Karte nicht, wenn allein der Gegner einen gefallenen hat. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget' || !String(promptData?.config?.title || '').startsWith('Reincarnation')) return undefined;
    const cpu = engine._cpuPlayerIdx;
    const eigene = (promptData.validTargets || []).filter(t => t.type === 'hero' && t.owner === cpu)
      .sort((a, b) => (engine.gs.players[cpu].heroes[b.heroIdx]?.maxHp || 0) - (engine.gs.players[cpu].heroes[a.heroIdx]?.maxHp || 0));
    return eigene.length ? [eigene[0].id] : undefined;
  },
  cpuShouldPlay(engine, pi) {
    const gs = engine.gs;
    if (getReviveTargets(gs, pi, engine).some(t => t.seite === pi)) return true;
    return Object.keys(getRestoreCandidates(gs.players[pi], engine._getCardDB(), engine, pi)).some(n => getCreatureZones(engine, gs, pi, false, n).length > 0);
  },

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    const freeZones = countFreeZones(gs, pi);

    const canRevive =
      freeZones >= FREE_ZONES_FOR_REVIVE &&
      getReviveTargets(gs, pi, engine || gs._engineRef).length > 0;

    // Without an engine reference we can't introspect card levels, so fall
    // back to a permissive "there's at least something in the discard" check.
    // The full gate still runs in onPlay.
    let canRestore;
    if (engine) {
      const cardDB = engine._getCardDB();
      canRestore =   // Kontrolle statt Seite (Styx 28.9.); W63a: je Karte — 3 freie Zonen ODER (Alice) 2 freie + geteilte Zone
        Object.keys(getRestoreCandidates(ps, cardDB, engine, pi)).some(n => getCreatureZones(engine, gs, pi, false, n).length > 0);
    } else {
      canRestore =
        freeZones >= FREE_ZONES_FOR_RESTORE &&
        (ps.discardPile || []).length > 0;
    }

    return canRevive || canRestore;
  },

  // ★ W4b (Al, Welle 4): die 2 Tokens sind Kostenpunkt („… to use this Spell") und werden VOR dem Reaktionsfenster
  // bezahlt; bei Ganz-Negierung bleiben sie liegen. Danach sind Modus-, Helden- und Kreaturwahl nicht mehr abbrechbar
  // (`vorab`); ohne `payActivationCost` (anderer Spielweg) gilt der alte Ablauf (Wahl abbrechbar, Tokens zum Schluss).
  async payActivationCost(ctx) {
    await payTokenCost(ctx, 2, 'Reincarnation');
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const cardDB = engine._getCardDB();
      const vorab = kostenSchonBezahlt(ctx);   // W4b: Tokens schon vor dem Fenster gelegt?
      const abbruch = () => { if (!vorab) gs._spellCancelled = true; };   // Kosten bezahlt: Karte ist verbraucht
      const freeZones = countFreeZones(gs, pi);

      const reviveTargets  = getReviveTargets(gs, pi, engine);
      const restoreCounts  = getRestoreCandidates(ps, cardDB, engine, pi);
      // W63a: nur Karten mit Zone (3 freie Zonen oder — Alice-Teilung — 2 freie + geteilte Zone)
      const restoreNames   = Object.keys(restoreCounts).filter(n => getCreatureZones(engine, gs, pi, vorab, n).length > 0);

      const canRevive  = (vorab || freeZones >= FREE_ZONES_FOR_REVIVE) && reviveTargets.length > 0;
      const canRestore = restoreNames.length > 0;   // Kontrolle statt Seite (Styx 28.9.)

      // spellPlayCondition should have blocked this already, but guard anyway.
      if (!canRevive && !canRestore) {
        abbruch();
        return;
      }

      // ── Mode selection ──
      let mode;
      if (canRevive && canRestore) {
        const pick = await engine.promptGeneric(pi, {
          type: 'optionPicker',
          title: 'Reincarnation',
          description: vorab ? 'Choose how to reincarnate.' : 'Place 2 Pollution Tokens, then choose how to reincarnate.',
          options: [
            { id: 'revive',  label: '👼 Revive Hero',     description: 'Bring a defeated Hero back at full HP.' },
            { id: 'restore', label: '🔮 Revive Creature', description: 'Return a Level 4 or lower Creature from your discard pile.' },
          ],
          cancellable: !vorab,
          gerrymanderEligible: true, // Hero revive vs Creature restore are distinct effects.
        });
        if (!pick || pick.cancelled) { abbruch(); return; }
        mode = pick.optionId;
      } else if (canRevive) {
        mode = 'revive';
      } else {
        mode = 'restore';
      }

      // ═════════════════ REVIVE HERO ═════════════════
      if (mode === 'revive') {
        // Present dead heroes as clickable targets (highlighted on the board
        // via the standard potion-target-valid styling).
        const validTargets = reviveTargets.map(({ seite, heroIdx, hero }) => ({
          id: `hero-${seite}-${heroIdx}`,
          type: 'hero',
          owner: seite,
          heroIdx,
          cardName: hero.name,
        }));

        const selectedIds = await engine.promptEffectTarget(pi, engine.belebungsHinweise(validTargets), {
          title: 'Reincarnation — Revive Hero',
          description: 'Choose a defeated Hero to revive at full HP.',
          confirmLabel: '👼 Revive!',
          confirmClass: 'btn-success',
          cancellable: !vorab,
          maxTotal: 1,
          allowDeadHeroes: true,
        });
        if (!selectedIds || selectedIds.length === 0) {
          abbruch();
          return;
        }
        const chosen = validTargets.find(t => t.id === selectedIds[0]);
        if (!chosen) { abbruch(); return; }
        const targetHero = gs.players[chosen.owner].heroes[chosen.heroIdx];
        if (!targetHero || targetHero.hp > 0 || targetHero.reincarnationRevived) {
          // Raced or blocked; bail without cost (commitment wasn't complete).
          abbruch();
          return;
        }

        // Pay cost, then mark + revive.
        if (!vorab) await placePollutionTokens(engine, pi, 2, 'Reincarnation', { promptCtx: ctx });
        targetHero.reincarnationRevived = true;

        engine._broadcastEvent('play_zone_animation', {
          type: 'angel_revival', owner: chosen.owner, heroIdx: chosen.heroIdx, zoneSlot: -1,
        });
        await engine._delay(900);

        const maxHp = targetHero.maxHp || cardDB[targetHero.name]?.hp || 1;
        await engine.actionReviveHero(chosen.owner, chosen.heroIdx, maxHp, { source: 'Reincarnation', heilt: true, sourceOwner: pi });

        engine.log('reincarnation_revive', {
          player: ps.username, hero: targetHero.name, heroIdx: chosen.heroIdx,
        });
        engine.sync();
        return;
      }

      // ═════════════════ REVIVE CREATURE ═════════════════
      // Gallery of Lv≤4 Creatures in the caster's discard, deduplicated.
      const gallery = restoreNames
        .sort((a, b) => (cardDB[a]?.level || 0) - (cardDB[b]?.level || 0) || a.localeCompare(b)) // stufe-ok: Kreatur, kein Spell (nur Kreaturen)
        .map(name => ({ name, source: 'discard', count: restoreCounts[name], level: cardDB[name]?.level || 0 })); // stufe-ok: Kreatur, kein Spell (nur Kreaturen)

      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: 'Reincarnation — Revive Creature',
        description: 'Choose a level-4-or-lower Creature from your discard pile.',
        cancellable: !vorab,
      });
      if (!picked || picked.cancelled) { abbruch(); return; }
      const creatureName = picked.cardName;

      // Pick placement zone BEFORE paying the Pollution cost, so the player
      // picks from their full set of free zones (matches the user-facing
      // "click any of your free Support Zones" UX). The 2 Pollution Tokens
      // are auto-placed in whatever's left afterward.
      const placementZones = getCreatureZones(engine, gs, pi, vorab, creatureName);   // Kontrolle statt Seite (Styx 28.9.); W63a: + geteilte Zone (Alice), vorn
      let destZone;
      if (placementZones.length === 0) {
        // Pre-check guaranteed 3+ zones; nothing should have consumed one
        // between the pre-check and here, but guard anyway.
        abbruch();
        return;
      } else if (placementZones.length === 1 || require('./_loader').loadCardEffect(creatureName)?.waehltPlatzSelbst) {   // Dark Deepsea God legt sich in die Zone eines Tributs: keine zweite Zonenfrage
        destZone = placementZones[0];
      } else {
        const zonePick = await ctx.promptZonePick(placementZones, {
          title: 'Reincarnation — Placement',
          description: `Click any of your free Support Zones to summon ${creatureName}.`,
          cancellable: false,
        });
        destZone = (zonePick && placementZones.find(z => z.owner === (zonePick.owner ?? pi) && z.heroIdx === zonePick.heroIdx && z.slotIdx === zonePick.slotIdx))
                 || placementZones[0];
      }

      // v1389: Ablage → Feld über die EINE Stelle (summonFromDiscard:
      // Sperre, Lethe-Stempel, Signal „summoned from discard"). Die
      // Engel-Animation vor der Landung bleibt.
      await engine.summonFromDiscard(pi, pi, creatureName, destZone.heroIdx, destZone.slotIdx, {
        source: 'Reincarnation', flug: false, vorAnim: { type: 'angel_revival', ms: 700 },
        summonOpts: { _ohneHero: true },   // „place" in eine beliebige Zone, nicht „into the user's" (Entscheidung 150)
        heldSeite: destZone.owner,   // Kontrolle statt Seite (Styx 28.9.)
      });

      // Now pay the Pollution cost into the remaining free zones. (W4b: Normalweg — schon vor dem Fenster bezahlt.)
      if (!vorab) await placePollutionTokens(engine, pi, 2, 'Reincarnation', { promptCtx: ctx });

      engine.log('reincarnation_restore', {
        player: ps.username, creature: creatureName,
        heroIdx: destZone.heroIdx, zoneSlot: destZone.slotIdx,
      });
      engine.sync();
    },
  },
};
