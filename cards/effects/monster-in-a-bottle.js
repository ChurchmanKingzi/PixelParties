// ═══════════════════════════════════════════
//  CARD EFFECT: "Monster in a Bottle"
//  Potion — Choose a level 3 or lower Creature
//  from your hand or discard pile and immediately
//  summon it to a free Support Zone of a Hero
//  that meets the summoning requirements.
//
//  Blocked by summonLocked. Counts as placement
//  (fires onPlay/onCardEnterZone hooks).
//  Deleted after use (standard Potion behavior).
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, kreaturZonenZahl } = require('./_hooks');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

const { getCardDB: _getCardDB } = require('./_card-db');

/**
 * Check if a specific hero can summon a specific creature.
 *
 * Delegates the level/school math to `engine.heroMeetsLevelReq`, which
 * already accounts for every reduction path the local copy was missing:
 *   • Generic `reduceCardLevel` hooks  (Slippery Whoolmoth's 0-level
 *     rebate when every alive own Hero has a Creature; Phatnir; …)
 *   • Per-card hero overrides  (Sol Rym)
 *   • Per-hand-position offsets  (Rocky Slime / Sparkfly rebate)
 *   • Mana Absorbing Crystal +1 on Spells
 *   • Lethe per-pile stamps  (passed via `source === 'discard'`)
 *   • Hard Negation suppressing ability zones, and Lizbeth-style borrows
 *
 * Pre-gates (alive + not Frozen/Stunned) stay here — the engine helper's
 * dead-hero branch is `canBypassLevelReq`-aware and the Frozen/Stunned
 * gate isn't strictly a "level req," so we keep them explicit.
 */
function canHeroSummon(engine, ps, pi, heroIdx, creatureData, source) {
  const hero = ps.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (hero.statuses?.frozen || hero.statuses?.stunned) return false;
  const opts = source === 'discard' ? { pileSide: 'discard' } : {};
  return engine.heroMeetsLevelReq(pi, heroIdx, creatureData, opts);
}

/**
 * Check if a hero has at least one free base support zone.
 */
function hasFreeZone(ps, heroIdx, engine = null, pi = null, cardName = null) {
  const supZones = ps.supportZones[heroIdx] || [];
  for (let z = 0; z < kreaturZonenZahl(supZones); z++) {
    if ((supZones[z] || []).length === 0) return true;
  }
  // W62a: mit Alice-Teilung zaehlt auch die Zone einer GLEICHNAMIGEN Creature (Landeplatz fuer die Kopie)
  if (engine && cardName && pi != null) {
    const { canShareInto } = require('./_alice-shared');
    for (let z = 0; z < kreaturZonenZahl(supZones); z++) if (canShareInto(engine, pi, heroIdx, z, cardName)) return true;
  }
  return false;
}

/**
 * Build the list of eligible creatures from hand + discard.
 *
 * `engine` (optional) — when present, the per-Hero filter also consults
 * `engine.isCreatureSummonable(name, pi, hi, { _bypassBeforeSummon: true })`,
 * so per-creature `canSummon` hooks like King Trex's relaxed-but-bypass-aware
 * rule are honored (placement here skips `beforeSummon`, so we want strict
 * mode — Trex can't land on a Gigantisaur-occupied Hero via the Bottle).
 */
function getEligibleCreatures(gs, pi, engine = null) {
  const cardDB = _getCardDB(engine);

  const ps = gs.players[pi];
  const eligible = [];
  const seen = new Set();
  const summonBlocked = gs.summonBlocked || [];

  // Effective level via the engine helper — honours `reduceCardLevel`
  // hooks (Slippery Whoolmoth's 0-level rebate, Phatnir, …),
  // per-card overrides, Mana Absorbing Crystal +1 on Spells, and the
  // generic reducer hooks. Falls back to raw level when no engine
  // ref is supplied (defensive — every live call site passes one).
  // `source` is forwarded so the discard branch picks up Lethe per-pile
  // +1 stamps via `pileSide`; hand reads stay unstamped.
  const effLvl = (cd, source) =>
    engine?.effectiveCardLevel
      ? engine.effectiveCardLevel(cd, pi, source === 'discard' ? { pileSide: 'discard' } : {})
      : (cd.level || 0);   // stufe-ok: Kreatur (Rückfall ohne Engine)

  const checkSource = (list, source) => {
    for (const name of list) {
      if (seen.has(name + ':' + source)) continue;
      const cd = cardDB[name];
      if (!cd || !isSummonablePileCreature(cd)) continue;
      if (effLvl(cd, source) > 3) continue;
      if (summonBlocked.includes(name)) continue;
      if (source === 'discard' && engine && !engine.darfAusAblageAufsFeld(name)) continue;   // v1389
      // Check if ANY living hero with free zones can summon this
      let canSummon = false;
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        if (engine && !canHeroSummon(engine, ps, pi, hi, cd, source)) continue;
        if (!hasFreeZone(ps, hi, engine, pi, name)) continue;
        if (engine && !engine.isCreatureSummonable(name, pi, hi, { _bypassBeforeSummon: true })) continue;
        canSummon = true;
        break;
      }
      if (!canSummon) continue;
      seen.add(name + ':' + source);
      eligible.push({ name, source, cardData: cd });
    }
  };

  checkSource(ps.hand || [], 'hand');
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): „from your hand OR discard pile" — unter der Stab-Sperre (Staff of the Teleporter) und
  // Knight of Kings [B] ist die Ablage als Quelle zu (früher angeboten, dann brach die Entnahme ab); die Hand bleibt, sonst ist der Trank nicht aktivierbar.
  if (!(engine && ablageAusgangGesperrt(engine, pi))) checkSource(ps.discardPile || [], 'discard');
  return { eligible, cardDB };
}

module.exports = {
  // v834: NUR Beschwoerung (aus Hand ODER Ablage): unter `ps.summonLocked` nicht aktivierbar.
  blockedBySummonLock: true,
  // v826: NICHT "nur Stapel-Bewegung" (auch aus der HAND spielbar); die Auto-Erkennung
  // des Loaders wuerde sonst unter Knight of Kings [B] die ganze Karte sperren.
  blockedByPileLock: false,
  isPotion: true,
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral; `commitAppearance()` unten = nach Kreatur + Zone.

  canActivate(gs, pi, engine) {
    const ps = gs.players[pi];
    // Summon lock blocks all summoning
    if (ps?.summonLocked) return false;
    // Need eligible creatures
    const { eligible } = getEligibleCreatures(gs, pi, engine);
    return eligible.length > 0;
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // Re-check summon lock
    if (ps.summonLocked) return { cancelled: true };

    // Build eligible creatures
    // v323: NICHT je Auslösung von der Platte lesen — 0,83 MB Datei,
    // mehrere MB Müll je Hook-Auslösung, dazu synchrone E/A im Event-Loop.
    const cardDB = _getCardDB();

    while (true) {
      // Recompute eligible each loop iteration (state may change)
      const eligible = [];
      const seen = new Set();
      const summonBlocked = gs.summonBlocked || [];

      // Same effective-level helper as `getEligibleCreatures` —
      // pile reads pick up Lethe per-pile stamps.
      const effLvl = (cd, source) => engine.effectiveCardLevel(
        cd, pi, source === 'discard' ? { pileSide: 'discard' } : {}
      );

      const checkSrc = (list, source) => {
        for (const name of list) {
          if (seen.has(name + ':' + source)) continue;
          const cd = cardDB[name];
          if (!cd || !isSummonablePileCreature(cd)) continue;
          if (effLvl(cd, source) > 3) continue;
          if (summonBlocked.includes(name)) continue;
          if (source === 'discard' && !engine.darfAusAblageAufsFeld(name)) continue;   // v1389
          let canSummon = false;
          for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
            if (!canHeroSummon(engine, ps, pi, hi, cd, source)) continue;
            if (!hasFreeZone(ps, hi, engine, pi, name)) continue;   // W62a: frei oder geteilt (Alice)
            if (!engine.isCreatureSummonable(name, pi, hi, { _bypassBeforeSummon: true })) continue;
            canSummon = true;
            break;
          }
          if (!canSummon) continue;
          seen.add(name + ':' + source);
          eligible.push({ name, source });
        }
      };

      checkSrc(ps.hand || [], 'hand');
      if (!ablageAusgangGesperrt(engine, pi)) checkSrc(ps.discardPile || [], 'discard');   // Ablage-Quelle gesperrt: siehe `getEligibleCreatures`

      if (eligible.length === 0) return { cancelled: true };

      // Step 1: Pick a creature
      const selected = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: eligible,
        title: 'Monster in a Bottle',
        description: 'Choose a Lv 3 or lower Creature to summon.',
        cancellable: true,
      });
      if (!selected) return { cancelled: true };

      const creatureName = selected.cardName;
      // ★ v1364 (Als Befund): die Quelle kommt aus der WAHL — liegt dieselbe
      // Creature in Hand UND Ablage, nahm der Namens-Lookup immer den ersten
      // Eintrag (die Hand), auch wenn der Spieler die Ablage-Kopie waehlte.
      const creatureSource = (selected.source === 'hand' || selected.source === 'discard')
        && eligible.some(e => e.name === creatureName && e.source === selected.source)
        ? selected.source
        : (eligible.find(e => e.name === creatureName)?.source || 'hand');
      const cd = cardDB[creatureName];
      if (!cd) return { cancelled: true };

      // Step 2: Pick a support zone on an eligible hero
      let freeZones = [];
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        if (!canHeroSummon(engine, ps, pi, hi, cd, creatureSource)) continue;
        if (!engine.isCreatureSummonable(creatureName, pi, hi, { _bypassBeforeSummon: true })) continue;
        const hero = ps.heroes[hi];
        const supZones = ps.supportZones[hi] || [];
        for (let s = 0; s < kreaturZonenZahl(supZones); s++) {
          if ((supZones[s] || []).length === 0) {
            freeZones.push({ heroIdx: hi, slotIdx: s, label: `${hero.name} — Support ${s + 1}` });
          }
        }
      }
      // W62a: + Zonen gleichnamiger Creatures (Alice-Teilung), hinter den freien
      for (const z of engine.beschwoerZonenFuer(pi, creatureName, {})) {
        if (z.shared && canHeroSummon(engine, ps, pi, z.heroIdx, cd, creatureSource)
            && engine.isCreatureSummonable(creatureName, pi, z.heroIdx, { _bypassBeforeSummon: true })) {
          freeZones.push({ heroIdx: z.heroIdx, slotIdx: z.slotIdx, shared: true, label: z.label });
        }
      }

      freeZones = require('./_alice-shared').geteiltZuerst(freeZones);   // W63a (Al, 22.10.2026): erst die geteilte Zone, DANN die erste leere
      if (freeZones.length === 0) return { cancelled: true };

      const zone = await engine.promptGeneric(pi, {
        type: 'zonePick',
        zones: freeZones,
        title: 'Monster in a Bottle',
        _cpuKreatur: creatureName,   // CPU-Platzierungsregel (`zonenNachPlatzRegel` in _cpu.js)
        description: `Place ${creatureName} into a Support Zone.`,
        cancellable: true,
      });
      if (!zone) continue; // Back → re-pick creature

      // Spielgestalter-Entscheidung 17.11.2026 (NECRO-02): „summon … as an additional Action" ist eine Beschwörung — die Pflicht-KOSTEN der Karte („Sacrifice … to summon this Creature":
      // Blue-Ice Dragon, Foresta, The Egg of God …) gelten auch hier und werden VOR dem Auftritt bezahlt (abbrechbar: zurück zur Kreaturenwahl). Die Helden-Voraussetzung der Spirits
      // steckt schon im Angebot (`isCreatureSummonable` je Held).
      const kosten = await engine.zahleEffektBeschwoerKosten(creatureName, pi, zone.heroIdx, zone.slotIdx, {
        source: 'Monster in a Bottle',
        hookExtras: creatureSource === 'discard' ? engine.ablageHookExtras() : { _summonedFromPile: 'hand' },
      });
      if (!kosten.ok && !kosten.selbstGelegt) continue; // Kosten abgebrochen/nicht zahlbar → zurück zur Wahl

      // All decisions finalized — stream the card NOW (W64b: zentral über den Auftritts-Puffer, auch für Zuschauer)
      engine.commitAppearance();
      await engine._delay(100);

      if (kosten.selbstGelegt) {
        // 500 Piranhas legt sich in `beforeSummon` selbst aufs gegnerische Brett: nur die Quelle abrechnen, kein zweites Platzieren.
        if (creatureSource === 'hand') {
          const hIdx = ps.hand.indexOf(creatureName);
          if (hIdx >= 0) engine.takeFromPileSync(ps, 'hand', hIdx);
        } else {
          const abSelbst = await engine.ablageEntnahme(pi, pi, creatureName, { source: 'monster-in-a-bottle' });
          if (abSelbst) engine.ablageLandung(kosten.selbstGelegt, abSelbst, 'summon');
        }
        engine.sync();
        break;
      }

      // Execute: remove from source, place into support zone
      // v1389: der Ablage-Zweig läuft über die EINE Stelle (Sperre, Lethe).
      let ab = null;
      if (creatureSource === 'hand') {
        const idx = ps.hand.indexOf(creatureName);
        if (idx < 0) return { cancelled: true };
        engine.takeFromPileSync(ps, 'hand', idx);
      } else {
        ab = await engine.ablageEntnahme(pi, pi, creatureName, { source: 'monster-in-a-bottle' });
        if (!ab) return { cancelled: true };
      }

      const hi = zone.heroIdx;
      const si = zone.slotIdx;
      engine.zoneEintragen(pi, hi, si, creatureName, pi);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben

      // Track card instance
      const inst = engine._trackCard(creatureName, pi, 'support', hi, si);
      inst.counters.isPlacement = 1;
      engine.zaehleBeschwoerung(pi, creatureName);   // Welle 10 (Q47): Platzierung zaehlt als Beschwoerung
      const ablageExtras = ab ? engine.ablageLandung(inst, ab, 'summon') : {};   // Lethe, SC, Signal

      if (await engine.eigenLandungNegiert(inst, pi, { fromHand: creatureSource === 'hand' })) break;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)
      engine.log('placement', { card: creatureName, by: 'Monster in a Bottle', from: creatureSource, heroIdx: hi, zoneSlot: si });

      // Summon animation
      engine._broadcastEvent('summon_effect', { owner: pi, heroIdx: hi, zoneSlot: si, cardName: creatureName });
      engine._broadcastEvent('play_zone_animation', { type: 'deep_sea_bubbles', owner: pi, heroIdx: hi, zoneSlot: si });

      // Fire on-summon hooks
      await engine.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: creatureName, zone: 'support', heroIdx: hi, zoneSlot: si, ...ablageExtras, ...kosten.extras });
      await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: hi, ...ablageExtras, ...kosten.extras });

      engine.sync();
      break;
    }
  },
};
