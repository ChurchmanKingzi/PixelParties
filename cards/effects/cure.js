// ═══════════════════════════════════════════
//  CARD EFFECT: "Cure"
//  Spell (Support Magic Lv1, Reaction)
//  Choose any target with 1+ negative status
//  effects (except the caster). Cleanse ALL
//  negative statuses, then heal HP by 100 ×
//  number of effects removed.
//
//  Does NOT cleanse healReversed (Overheal Shock)
//  since it's not a registered negative status.
//
//  ★ v1379 (Als Errata): „You may play this card between phases of your
//  opponent's turn." — als Reaktion NUR noch im Phasenwechsel-Fenster des
//  Gegnerzugs (dasselbe Fenster wie Juice: `eventDesc === 'The phase has
//  ended'`), nicht mehr auf jedes Ereignis. Im eigenen Zug wie bisher
//  normal spielbar. „except the user" gilt jetzt auch im Reaktionsweg
//  (vorher nur beim normalen Spielen).
//
//  Animation: green healing sparkle on target.
// ═══════════════════════════════════════════

const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian
const { STATUS_EFFECTS, getCleansableStatuses } = require('./_hooks');

/**
 * Find all valid targets: heroes/creatures with 1+ negative status.
 *
 * Heroes / Creatures are enumerated via the engine's standard helpers
 * (`getHeroTargets` filters by alive, `getCreatureTargets` enumerates
 * every Support Zone regardless of host-Hero state — creatures are
 * independent of their Hero — and already filters down to actual
 * Creatures including Artifact-Creature hybrids). Cure-specific
 * filters layer on top.
 */
function getValidTargets(gs, engine, excludeHeroKey) {
  const negKeys = getCleansableStatuses();
  const targets = [];
  for (let pi = 0; pi < gs.players.length; pi++) {
    for (const t of engine.getHeroTargets(pi)) {
      if (excludeHeroKey && `${t.owner}-${t.heroIdx}` === excludeHeroKey) continue;
      const hero = gs.players[t.owner]?.heroes?.[t.heroIdx];
      if (!hero?.statuses) continue;
      // v1093: auch Anhaengsel, die „als negativer Statuseffekt
      // zaehlen" („Decisive Defeat") machen den Helden zum Ziel —
      // sonst waere ein Held, der NUR diese Karte traegt, fuer Cure
      // unsichtbar.
      if (engine.cleansableHeroEntries(t.owner, t.heroIdx).length > 0) targets.push(t);
    }
    for (const t of engine.getCreatureTargets(pi)) {
      const inst = t.cardInstance;
      if (!inst) continue;
      // Instance-aware: also includes per-instance-cleansable
      // negation (Unwanted Audience) on top of the global set.
      if (engine.getCleansableCreatureStatusKeys(inst).length > 0) targets.push(t);
    }
  }
  return targets;
}

/**
 * Core cleanse + heal logic used by both proactive and reaction paths.
 */
// W20c: `casterSeite` = Brettseite des Wirkers (uebernommener Held der Gegenspalte), Standard `pi`.
async function doCure(engine, pi, target, casterHeroIdx, casterSeite = pi) {
  const negKeys = getCleansableStatuses();
  let removed = 0;

  // Build the heal source. When a `casterHeroIdx` is provided
  // (reaction-chain path threading the picked-hero idx down from the
  // engine's reaction window, OR the proactive path passing
  // `ctx.cardHeroIdx`), the source carries that heroIdx so passive
  // checks like Nao's overheal — which gate on
  // `source.heroIdx >= 0` and look up `gs.heroFlags['<owner>-<heroIdx>']`
  // — can fire correctly. Falls back to a tracked Cure inst (rare —
  // the spell is being resolved, the inst usually only exists for
  // the brief window before the discard at the chain's end).
  const heroIdxForSource = (casterHeroIdx != null && casterHeroIdx >= 0) ? casterHeroIdx : -1;
  const sourceInst = engine.cardInstances.find(c =>
    c.owner === pi && c.name === 'Cure'
  );
  const healSource = (heroIdxForSource < 0 && sourceInst) || { name: 'Cure', owner: pi, heroIdx: heroIdxForSource, ...(casterSeite !== pi ? { heroOwner: casterSeite } : {}) };

  if (target.type === 'hero') {
    const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (!hero?.statuses) return 0;

    // Play heal sparkle animation
    engine._broadcastEvent('play_zone_animation', {
      type: 'heal_sparkle', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
    });
    await engine._delay(400);

    // Remove all negative statuses (centralized — skips unhealable)
    // v1093: die Anhaengsel-Schluessel gehen MIT — sonst faellt
    // „Decisive Defeat" zwar (Vollheilungs-Weg), zaehlt aber nicht fuer
    // die Heilmenge „100 × entfernt".
    const eintraege = engine.cleansableHeroEntries(target.owner, target.heroIdx);
    const anhaengsel = eintraege.filter(e => String(e.key).startsWith('attach:')).map(e => e.key);
    const removedKeys = await engine.cleanseHeroStatuses(
      hero, target.owner, target.heroIdx, [...negKeys, ...anhaengsel], 'Cure', { sourceOwner: pi });   // Engine-direkt 1.12.2026: Quellen-Seite
    // Prallt die Reinigung ab (Resistance, Kontroll-Schutz, Effekt-Immunität — Ruling 2.12.2026), ging auch kein Anhängsel: nichts zählt, keine Heilung.
    removed = removedKeys.length + (removedKeys.abgeprallt ? 0 : anhaengsel.length);

    // Heal 100 × removed
    if (removed > 0 && hero.hp > 0) {
      const healAmount = 100 * removed;
      await engine.actionHealHero(healSource, hero, healAmount);
    }
  } else if (target.type === 'equip') {
    const inst = target.cardInstance || engine.zielKreatur(target);
    if (!inst) return 0;

    // Play heal sparkle animation
    engine._broadcastEvent('play_zone_animation', {
      type: 'heal_sparkle', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
    });
    await engine._delay(400);

    // Remove all negative statuses from creature (centralized — skips
    // unhealable). Instance-aware key set so a per-instance-cleansable
    // negation (Unwanted Audience) is included alongside the globals.
    const removedCreatureKeys = await engine.cleanseCreatureStatusesGefragt(
      inst, engine.getCleansableCreatureStatusKeys(inst), 'Cure');
    removed += removedCreatureKeys.length;

    // Heal creature 100 × removed
    if (removed > 0) {
      const healAmount = 100 * removed;
      await engine.actionHealCreature(healSource, inst, healAmount);
    }
  }

  engine.sync();
  return removed;
}

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte „Choose any target … except the user" — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine,
  // auch im Reaktionsfenster zwischen den Phasen). Spielbar/aktivierbar ist Cure dann nur, wenn es ein eigenes Ziel (ausser dem Nutzer) mit negativem Status gibt (`blindedEigeneZiele`).
  requiresTarget: true,
  blindedEigeneZiele({ gs, engine, pi, seite, heroIdx }) {
    return getValidTargets(gs, engine, `${seite}-${heroIdx}`).some(t => engine.zielSeite(t, t.owner) === pi);
  },

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'heal_sparkle' }, impactMs: 260,
  },

  isReaction: true,
  proactivePlay: true,
  inherentAction: true,
  includesHealing: true,

  reactionCondition: (gs, pi, engine, chainCtx) => {
    // v1379: nur zwischen den Phasen des GEGNERZUGS (Juice-Fenster).
    if (gs.activePlayer === pi) return false;
    if (chainCtx?.eventDesc !== 'The phase has ended') return false;
    if (!engine) return false;
    // Ein Held muss wirken koennen UND es muss ein Ziel ausser ihm geben.
    // W20c (Al 20.10.): auch ein uebernommener Held der Gegenspalte wirkt (`reaktionsWirkerFuer`: eigene + kontrollierte).
    for (const { seite, heroIdx } of engine.reaktionsWirkerFuer(pi, 'Cure')) {
      if (getValidTargets(gs, engine, `${seite}-${heroIdx}`).length > 0) return true;
    }
    return false;
  },

  /** „any target … except the user": nur Wirker, fuer die ein anderes Ziel da ist (Gegenstueck zu `canPlayWithHero`). */
  reactionCasterAllowed: (gs, pi, heroIdx, engine, _info, seite = pi) => getValidTargets(gs, engine, `${seite}-${heroIdx}`).length > 0,

  spellPlayCondition(gs, pi, engine) {
    // Proactive: need at least 1 valid target (no engine access here, optimistic check)
    // Dieselbe Zielliste wie `onPlay` (ohne unheilbare Status); der Wirker selbst fällt je Held in `canPlayWithHero` heraus.
    if (engine) return getValidTargets(gs, engine, null).length > 0;
    const negKeys = getCleansableStatuses();
    for (let phi = 0; phi < gs.players.length; phi++) {
      const ps = gs.players[phi];
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        const hero = ps.heroes[hi];
        if (!hero?.name || hero.hp <= 0) continue;
        if (hero.statuses && negKeys.some(k => getrageneStatus(hero)[k])) return true;
      }
    }
    return false;
  },

  /** „any target … except the user": für DIESEN Wirker muss ein anderes Ziel da sein (geliehener Held: Brettseite aus `gs._wirkerSeite`). */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    const eng = engine || gs._engineRef;
    if (!eng) return true;
    const w = gs._wirkerSeite;
    const seite = w && w.pi === pi && w.heroIdx === heroIdx ? w.heroOwner : pi;
    return getValidTargets(gs, eng, `${seite}-${heroIdx}`).length > 0;
  },

  hooks: {
    /**
     * Proactive play path (spell played from hand).
     */
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const heldSeite = ctx.cardHeroOwner ?? pi;   // W20c: Brettseite des Wirkers (uebernommener Held)
      const excludeKey = `${heldSeite}-${heroIdx}`;

      const targets = getValidTargets(gs, engine, excludeKey);
      if (targets.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const picked = await engine.promptEffectTarget(pi, targets, {
        maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
        title: 'Cure',
        description: 'Choose a target to cleanse all negative status effects and heal.',
        confirmLabel: '💚 Cure!',
        confirmClass: 'btn-success',
        // v385: Cure heilt UND reinigt — beides ist auf einem Gegner ohne
        // `healReversed` ein Geschenk. Das Flag schaltet die Heil-Gates in
        // `cpuPickTargets` scharf (eigene Seite oder geschockter Gegner);
        // ohne es entschied allein der gelernte Prior, und im Messlauf
        // 14.8. 12:02 gingen so 2 Cures an offene Gegner.
        isHealing: true,
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1, equip: 1 },
      });

      if (!picked || picked.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const target = targets.find(t => t.id === picked[0]);
      if (!target) { gs._spellCancelled = true; return; }

      // Ensure card is revealed to opponent (belt-and-suspenders with _pendingCardReveal)
      if (gs._pendingCardReveal) engine._firePendingCardReveal();

      const removed = await doCure(engine, pi, target, heroIdx, heldSeite);
      engine.log('cure', { player: gs.players[pi]?.username, target: target.cardName, removed });
    },
  },

  /**
   * Reaction path (activated from chain).
   */
  resolve: async (engine, pi, selectedIds, validTargets, chain, chainIdx) => {
    // v1379: „except the user" auch hier — der Wirker ist der im
    // Reaktionsfenster gewaehlte Held.
    const _wirker = chain?.[chainIdx]?.casterHeroIdx;
    const _wirkerSeite = chain?.[chainIdx]?.casterOwner ?? pi;   // W20c: Brettseite des Wirkers
    const targets = getValidTargets(engine.gs, engine, (_wirker != null && _wirker >= 0) ? `${_wirkerSeite}-${_wirker}` : null);
    if (targets.length === 0) {
      engine.log('reaction_fizzle', { card: 'Cure', reason: 'no valid targets' });
      return false;
    }

    const picked = await engine.promptEffectTarget(pi, targets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: 'Cure',
      description: 'Choose a target to cleanse all negative status effects and heal.',
      confirmLabel: '💚 Cure!',
      confirmClass: 'btn-success',
      isHealing: true,   // v385, Begruendung im onPlay-Zweig
      cancellable: false,   // pflichtwahl: Kettenglied — die Karte ist schon gespielt (der proaktive Weg oben ist abbrechbar)
      greenSelect: true,
      exclusiveTypes: true,
      maxPerType: { hero: 1, equip: 1 },
    });

    if (!picked || picked.length === 0) return false;

    const target = targets.find(t => t.id === picked[0]);
    if (!target) return false;

    // The reaction-window picked a casting Hero (engine threads it
    // onto the chain link's `casterHeroIdx`). Pass it down so
    // `actionHealHero` can credit the Hero's passives — Nao's
    // overheal in particular gates on
    // `source.heroIdx >= 0 && gs.heroFlags['<owner>-<heroIdx>'].overhealPassive`.
    const casterHeroIdx = chain?.[chainIdx]?.casterHeroIdx;
    const removed = await doCure(engine, pi, target, casterHeroIdx, _wirkerSeite);
    engine.log('cure', { player: engine.gs.players[pi]?.username, target: target.cardName, removed });
    return true;
  },
};
