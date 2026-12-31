// ═══════════════════════════════════════════
//  CARD EFFECT: "Slippery Skates"
//  Artifact (Equipment) — Active equip effect.
//  Once per turn, move a Creature from the
//  equipped Hero's Support Zone to an adjacent
//  ally Hero's free Support Zone.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Slippery Skates';
const SPELL_SCHOOLS_ALL = [
  'Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic', 'Summoning Magic',
];

// Effective Spell-School level for a hero (mirrors _cpu's logic). Counts
// real stacked abilities, then takes the max with any virtual floor the
// hero's own card script declares (e.g. Beato = 1, Ascended Beato = 9).
// Inlined here so the card stays self-contained and avoids importing
// from _cpu (which would create a circular dependency at load time).
function _effectiveSchoolLevel(engine, pi, hi, school) {
  const ps = engine.gs.players[pi];
  const hero = ps?.heroes?.[hi];
  if (!hero?.name) return 0;
  const abZones = ps.abilityZones?.[hi] || [];
  const real = engine.countAbilitiesForSchool(school, abZones);
  const heroScript = loadCardEffect(hero.name);
  const v = heroScript?.virtualSpellSchoolLevel;
  let floor = 0;
  if (typeof v === 'function') {
    try { const f = v(school, engine, pi, hi); if (f != null) floor = f; } catch {}
  } else if (typeof v === 'number') {
    floor = v;
  }
  return Math.max(real, floor);
}

// A "summoner" hero here = can legally summon a Creature of level ≥ 1 via
// any spell school. Beato (virtual Lv1 everywhere) qualifies; plain atk
// heroes with no abilities don't.
function _isSummonerHero(engine, pi, hi) {
  const hero = engine.gs.players[pi]?.heroes?.[hi];
  if (!hero?.name || hero.hp <= 0) return false;
  for (const s of SPELL_SCHOOLS_ALL) {
    if (_effectiveSchoolLevel(engine, pi, hi, s) >= 1) return true;
  }
  return false;
}

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  equipEffect: true,

  // The activation produces no immediate evaluator-visible value
  // (creature count is unchanged, gold/HP/hand sizes are unchanged) —
  // the move's worth is positional (frees a summoner zone, lands the
  // creature on a host-hero reactor like Ingo / Maya / Pes'zet). The
  // standard +3 commit threshold therefore vetoes every activation.
  // `alwaysCommit` lets the gate pick the best plan from variations
  // and commit. The activation is already gated by
  // `canActivateEquipEffect` (must have a creature + adjacent free
  // zone) AND `cpuCanActivateEquip` (defer in MP1 if zones are tight),
  // so force-commit is safe.
  cpuMeta: { alwaysCommit: true },

  // ── CPU prompt response for the custom `skatesMove` prompt ──
  // The engine's default declines cancellable prompts of unknown type,
  // which made the CPU silently cancel every Skates activation. Pick
  // a creature-and-destination pair here. Score destinations by host-
  // hero reactor synergy (Ingo / Maya / Pes'zet → +bonus) so MCTS gets
  // a sensible heuristic; no enumeration of alternatives is needed
  // because the move's eval delta is too small to vary meaningfully.
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic') return undefined;
    const promptData = payload;
    if (!promptData || promptData.type !== 'skatesMove') return undefined;
    // Styx 28.9.: Zonen liegen auf der Brettseite (`boardOwner`), nicht
    // zwingend beim Gefragten.
    const pi = promptData.boardOwner ?? promptData.ownerIdx;
    const ps = engine.gs.players[pi];
    if (!ps) return null;
    const creatures = promptData.creatures || [];
    const destZones = promptData.destZones || [];
    if (creatures.length === 0 || destZones.length === 0) return null;

    // Score each destination zone by host-hero presence. Reactors that
    // benefit from creature placement get a positive boost; otherwise
    // neutral. Zones on the strongest summoner are mildly preferred so
    // we don't move the creature back onto a non-summoner.
    const scoreZone = (z) => {
      const hostHero = ps.heroes?.[z.heroIdx];
      if (!hostHero?.name) return 0;
      let s = 0;
      // Reactor synergy: each of these heroes fires onCardEnterZone for
      // creatures landing in their owner's zones. Match by exact name.
      if (hostHero.name === 'Ingo, Investor of Evil') s += 50;       // +4 gold per move
      if (hostHero.name === 'Maya, the Nature Fairy') s += 40;       // +50 HP buff
      if (hostHero.name === "Pes'zet, the Plague Bringer") s += 30;  // +1 poison stack on any target
      // Mild preference for keeping a summoner zone clear by moving
      // ONTO a non-summoner, but only as a tiebreak.
      if (!_isSummonerHero(engine, pi, z.heroIdx)) s += 1;
      return s;
    };
    // ★ W63a (Al, 22.10.2026: „erst die geteilte Zone, DANN die erste leere"): gibt es eine geteilte Zone (Alice, `nurSlots` = die Kreaturen, die dort
    // hineinpassen), nimmt die CPU zuerst eine von ihnen; die Hero-Wertung entscheidet nur noch unter gleichwertigen Zonen.
    const geteilteZonen = destZones.filter(z => z.shared && (z.nurSlots || []).some(sl => creatures.some(c => c.zoneSlot === sl)));
    const zonenPool = geteilteZonen.length ? geteilteZonen : destZones.filter(z => !z.shared);
    if (zonenPool.length === 0) return null;
    let bestZone = zonenPool[0];
    let bestScore = scoreZone(bestZone);
    for (let i = 1; i < zonenPool.length; i++) {
      const sc = scoreZone(zonenPool[i]);
      if (sc > bestScore) { bestScore = sc; bestZone = zonenPool[i]; }
    }

    // Pick a creature to move. If the equipped hero is a strong summoner
    // (we want its zones free for next-turn summons) just take the first
    // creature; otherwise prefer the highest-HP / strongest creature so
    // the destination receives the more valuable piece.
    const cardDB = engine._getCardDB();
    const erlaubteKreaturen = bestZone.shared ? creatures.filter(c => (bestZone.nurSlots || []).includes(c.zoneSlot)) : creatures;   // W63a: in eine geteilte Zone passen nur gleichnamige
    let bestCreature = erlaubteKreaturen[0];
    let bestCreatureScore = -Infinity;
    for (const c of erlaubteKreaturen) {
      const cd = engine.getEffectiveCardData(c.inst) || cardDB[c.name];   // wirksame Daten (Als Sweep 9.10.)
      const lvl = cd ? engine.aktuelleStufe(cd, engine.kontrolleurVon(c.inst), { inst: c.inst }) : 0;   // aktuelle Stufe der Brettkreatur
      const hp = cd?.hp || 0;
      const sc = lvl * 100 + hp;
      if (sc > bestCreatureScore) { bestCreatureScore = sc; bestCreature = c; }
    }

    return {
      creatureSlot: bestCreature.zoneSlot,
      destHeroIdx: bestZone.heroIdx,
      destSlot: bestZone.slotIdx,
    };
  },

  /**
   * No per-Hero copy limit — multiple Slippery Skates may be equipped to
   * the same Hero (each grants its own once-per-turn move). Function is
   * kept (returning `true`) so the engine still treats Skates as an
   * own-side-only equip: removing it entirely would make Skates appear
   * in `getFreeSideEquipArtifacts` and let it be equipped onto opp Heroes.
   */
  canEquipToHero(gs, pi, hi, engine) {
    return true;
  },

  /**
   * CPU equip-target preference: strongly prefer heroes that can summon
   * Creatures of level ≥ 1 so the move ability actually has creatures to
   * relocate (and to keep the equip value-positive).
   */
  cpuPrefersEquipTarget(engine, pi, hi, _cardData) {
    return _isSummonerHero(engine, pi, hi);
  },

  /**
   * Numeric ranking among the preferred pool. The base brain picks at
   * random inside the pool; with this override we can route Skates onto
   * the hero that can summon the HIGHEST-level creatures (e.g. Ascended
   * Beato's virtual Lv9 beats any real Lv1 summoner), with a tiebreak
   * toward heroes that aren't already carrying an equipment.
   */
  cpuEquipTargetScore(engine, pi, hi, _cardData) {
    let maxLvl = 0;
    for (const s of SPELL_SCHOOLS_ALL) {
      const lvl = _effectiveSchoolLevel(engine, pi, hi, s);
      if (lvl > maxLvl) maxLvl = lvl;
    }
    if (maxLvl === 0) return 0; // Non-summoner — last choice.
    // Count existing NON-Creature support cards as "already equipped."
    // Fewer existing equips = higher score within the same level tier.
    const ps = engine.gs.players[pi];
    const zones = ps?.supportZones?.[hi] || [];
    const cardDB = engine._getCardDB();
    let equipCount = 0;
    for (let z = 0; z < zones.length; z++) {
      const slot = zones[z];
      if (!slot || slot.length === 0) continue;
      const inst = (engine.cardInstances || []).find(c => c.zone === 'support' && c.heroIdx === hi && c.zoneSlot === z
        && c.name === slot[0] && engine.physicalSide(c) === pi);
      const cd = inst?.faceDown ? null : (inst ? engine.getEffectiveCardData(inst) : null) || cardDB[slot[0]];   // wirksame Daten (Als Sweep 9.10.)
      if (cd && !engine.isChoosableAsCreature(inst, cd)) equipCount++;
    }
    return maxLvl * 100 - equipCount;
  },

  /**
   * CPU activation guard: during Main Phase 1 / Action Phase the CPU still
   * needs to keep summoner-hero zones open so it can actually play the
   * Creatures in its hand. Skates moves a Creature onto an adjacent ally
   * hero's zone, occupying one more slot. If the team currently has fewer
   * than 2 free summoner-hero zones, we defer — the activation can still
   * happen in Main Phase 2 (phase 4+) when the Action-Phase summon is
   * already behind us. After Action Phase: always proceed.
   */
  cpuCanActivateEquip(engine, pi, _hi, _zoneSlot) {
    const phase = engine.gs.currentPhase;
    if (phase >= 4) return true; // Main Phase 2 — Action Phase is over
    const ps = engine.gs.players[pi];
    if (!ps) return true;
    let summonerFree = 0;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      if (!_isSummonerHero(engine, pi, hi)) continue;
      for (let zi = 0; zi < kreaturZonenZahl(ps.supportZones?.[hi]); zi++) {
        if (((ps.supportZones?.[hi] || [])[zi] || []).length === 0) summonerFree++;
      }
    }
    return summonerFree >= 2;
  },

  /**
   * Can activate when equipped hero has 1+ Creatures AND
   * 1+ adjacent ally heroes have 1+ free Support Zones.
   */
  canActivateEquipEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOriginalOwner;   // Brettseite des ausgeruesteten Helden
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;
    if (!ps) return false;

    // Check for 1+ creatures on this hero (die der Kontrolleur kontrolliert)
    const hasCreature = _getCreaturesOnHero(ps, heroIdx, engine, _kontrolleur(ctx)).length > 0;
    if (!hasCreature) return false;

    // Check for 1+ adjacent heroes with free zones (W63a: oder, mit Alice-Teilung, einer geteilten Zone fuer eine der Kreaturen)
    return _getAdjacentFreeZones(ps, heroIdx, engine, _getCreaturesOnHero(ps, heroIdx, engine, _kontrolleur(ctx))).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    // Styx 28.9.: `pi` = Brettseite (Zonen des ausgeruesteten Helden und
    // seiner Nachbarn), `kontrolleur` = wer die Skates nutzt (uebernommen:
    // der Uebernehmer) — ihn fragen, nur seine Kreaturen verschieben.
    const pi = ctx.cardOriginalOwner;
    const kontrolleur = _kontrolleur(ctx);
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;
    if (!ps) return false;

    // Suppress card reveal until effect is confirmed
    const savedReveal = gs._pendingCardReveal;
    delete gs._pendingCardReveal;

    const creatures = _getCreaturesOnHero(ps, heroIdx, engine, kontrolleur);
    if (creatures.length === 0) return false;
    const freeZones = _getAdjacentFreeZones(ps, heroIdx, engine, creatures);   // W63a: + geteilte Zonen (Alice)
    if (freeZones.length === 0) return false;

    // Single combined prompt — client handles two-step click flow.
    // `ownerIdx` = Gefragter, `boardOwner` = Seite der Zonen (Styx 28.9.).
    const result = await engine.promptGeneric(kontrolleur, {
      type: 'skatesMove',
      title: 'Slippery Skates',
      ownerIdx: kontrolleur,
      boardOwner: pi,
      heroIdx,
      creatures: creatures.map(c => ({ zoneSlot: c.zoneSlot, name: c.name })),
      destZones: freeZones.map(z => ({ heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.shared ? { shared: true, nurSlots: z.nurSlots, stackDepth: z.stackDepth } : {}) })),   // W63a: geteilte Zone (Alice) nur fuer gleichnamige Kreaturen (`nurSlots`)
      cancellable: true,
    });

    if (!result || result.cancelled) return false;
    const srcSlot = result.creatureSlot;
    const destHeroIdx = result.destHeroIdx;
    const destSlot = result.destSlot;
    if (srcSlot == null || destHeroIdx == null || destSlot == null) return false;

    // Verify source creature still exists
    const srcCards = (ps.supportZones[heroIdx] || [])[srcSlot] || [];
    if (srcCards.length === 0) return false;
    const hier = creatures.filter(c => c.zoneSlot === srcSlot && c.inst.zone === 'support' && c.inst.zoneSlot === srcSlot).map(c => c.inst);   // nur angebotene Kreaturen
    const inst = new Set(hier.map(i => i.name)).size > 1
      ? (await require('./_equip-stack-shared').waehleMehrere(engine, kontrolleur, hier, { title: CARD_NAME, description: 'Choose which Creature to move.', hoechstens: 1 }))[0]
      : hier[0];
    if (!inst) return false;

    // Verify destination is still free (W63a: oder von einer GLEICHNAMIGEN Creature belegt und per Alice-Teilung geteilt)
    if (((ps.supportZones[destHeroIdx] || [])[destSlot] || []).length > 0
        && !require('./_alice-shared').canShareInto(engine, kontrolleur, destHeroIdx, destSlot, inst, pi)) return false;
    if (engine.isSupportZoneLocked?.(pi, destHeroIdx, { source: CARD_NAME, cardName: inst.name, via: 'move', instId: inst.id })) return false;   // Zonensperre der Zielspalte (s. `_getAdjacentFreeZones`)
    if (engine.kreaturVersetzenGesperrt(inst, pi, destHeroIdx, destSlot, { source: { name: CARD_NAME, owner: kontrolleur }, sourceOwner: kontrolleur })) return false;   // Verursacher ist, wer die Skates nutzt, nicht die Brettseite. Engine-direkt: Sperren wie `actionMoveCard`

    // Fire the card reveal now
    if (savedReveal) {
      gs._pendingCardReveal = savedReveal;
      engine._firePendingCardReveal();
    }

    // W71b (Al, 25.10.2026): Verschieben durch eine Karte ist ein Effekt auf die Kreatur — Schutzfenster (Cool Rescuer Monia & Co.), VOR der ersten Änderung; negiert = Kreatur bleibt stehen.
    if (!(await engine.kreaturBetroffen(inst, 'move', { name: CARD_NAME, owner: kontrolleur }, { sourceOwner: kontrolleur, detail: 'slide' }))) return true;   // negiert: die Nutzung dieses Zugs ist verbraucht (wie Slippery Ice), kein Abbruch

    // Suppress damage numbers for the creature leaving its zone
    engine._broadcastEvent('creature_zone_move', { owner: pi, heroIdx, zoneSlot: srcSlot });

    // Remove from source
    engine.zoneEntnehmen(ps, heroIdx, srcSlot, inst.name);
    engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf
    engine.mehrzonenRaeumen(inst);      // Land Sharks, Populated Island Turtle: ihre übrigen Zonen gehen mit

    // Animate slide (reuse Slippery Fridge's play_card_transfer)
    engine._broadcastEvent('play_card_transfer', {
      sourceOwner: pi,
      sourceHeroIdx: heroIdx,
      sourceZoneSlot: srcSlot,
      targetOwner: pi,
      targetHeroIdx: destHeroIdx,
      targetZoneSlot: destSlot,
      cardName: inst.name,
      duration: 600,
      particles: null,
    });
    engine.sync();
    await engine._delay(500);

    // Place into destination
    engine.zoneEinsetzen(ps, destHeroIdx, destSlot, inst.name);

    // Update card instance
    inst.heroIdx = destHeroIdx;
    inst.zoneSlot = destSlot;

    // Balancing rule: a Creature can only be moved by the effect of
    // "Slippery Skates" ONCE PER TURN — across ALL copies of Skates,
    // not once per copy. Stamp the turn on the Creature instance; it
    // self-expires when gs.turn advances and is excluded from every
    // Skates copy's movable-creature list this turn (see
    // _getCreaturesOnHero). Snapshot/restore preserves own props, so
    // MCTS rollouts honor it too.
    inst._slipperySkatesMovedTurn = gs.turn;

    engine.sync();

    // Fire onCardEnterZone WITHOUT `_onlyCard` so host-hero listeners
    // (Ingo, Maya, Pes'zet) react to the creature landing in their
    // zone. `_isMove: true` lets summon-gated reactors (Sandy Blob,
    // Orthos, Loyal Hountriever, Blood Moon) opt out — moving an
    // existing creature is not a summon.
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst,
      toZone: 'support', toHeroIdx: destHeroIdx,
      _skipReactionCheck: true,
      _isMove: true,
    });

    engine.log('slippery_skates_move', {
      card: inst.name,
      fromHero: ps.heroes[heroIdx]?.name || '?',
      toHero: ps.heroes[destHeroIdx]?.name || '?',
      player: gs.players[kontrolleur]?.username,
    });

    engine.sync();
    return true;
  },
};

/** Wer nutzt die Skates? Der Kontrolleur (uebernommener Held: Uebernehmer). */
function _kontrolleur(ctx) {
  return ctx.cardController ?? ctx.cardOwner ?? ctx.cardOriginalOwner;
}

/**
 * Get all Creatures on a hero's support zones.
 */
function _getCreaturesOnHero(ps, heroIdx, engine, kontrolleur = null) {
  const result = [];
  const cardDB = engine._getCardDB();
  const seite = engine.gs.players.indexOf(ps);   // Brettseite: gleiche Koordinaten gibt es auf beiden Seiten
  for (let zi = 0; zi < (ps.supportZones[heroIdx] || []).length; zi++) {
    const slot = (ps.supportZones[heroIdx] || [])[zi] || [];
    if (slot.length === 0) continue;
    // je Karte: unter Tempeste Moana kann eine Creature mitten in Darions gemeinsamer Zone liegen
    for (const inst of engine.cardInstances) {
      if (inst.zone !== 'support' || inst.heroIdx !== heroIdx || inst.zoneSlot !== zi || engine.physicalSide(inst) !== seite) continue;
      if (inst.faceDown) continue;
      const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];   // wirksame Daten (Als Sweep 9.10.)
      if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // "move a Creature": Tokens/Artifact Creatures zaehlen
      // Styx 28.9.: verschiebbar ist nur, was der Nutzer der Skates
      // kontrolliert (Kreaturen gehen bei Uebernahme nicht mit).
      if (kontrolleur != null && (engine.effektiveSeiten(inst).controller ?? inst.owner) !== kontrolleur) continue;
      // Balancing rule: a Creature already moved by a "Slippery Skates"
      // effect THIS turn is ineligible for ANY Skates copy's move this
      // turn. The marker self-expires when gs.turn advances, so no reset
      // is needed. Filtering here covers every consumer in one place:
      // canActivateEquipEffect (gray-out / gate), the activation prompt's
      // creature list, and the CPU's cpuCanActivateEquip check.
      if (inst._slipperySkatesMovedTurn === engine.gs.turn) continue;
      // Engine-direkt (2.12.2026): Kreaturen, die die Engine gar nicht versetzen ließe (immovable, „cannot be moved to a different Support Zone",
      // angehängte Fee, Spell-Immunität), sind nicht wählbar; die Zonensperre einer Zielspalte prüft `_getAdjacentFreeZones`/der Zug selbst.
      // Manche Sperren hängen an der Zielspalte (Gigantisaur, Mehrzonen-Kreatur ohne Platz): gewählt werden darf, was zu WENIGSTENS EINEM Nachbarn kann.
      const _gesperrt = (hi) => { const g = engine.kreaturVersetzenGesperrt(inst, seite, hi, 0, { source: { name: CARD_NAME, owner: kontrolleur ?? seite }, sourceOwner: kontrolleur ?? seite, still: true }); return g && g !== 'support_zones_locked'; };
      if ([heroIdx - 1, heroIdx + 1].filter(hi => hi >= 0 && hi <= 2 && engine.spalteGibtEs(hi)).every(_gesperrt)) continue;
      result.push({ name: inst.name, zoneSlot: zi, inst });
    }
  }
  return result;
}

/**
 * Get free Support Zones on adjacent heroes.
 * Adjacency: hero 0↔1, hero 1↔2 (hero 0 and 2 are NOT adjacent).
 */
function _getAdjacentFreeZones(ps, heroIdx, engine = null, creatures = null) {
  const adjacent = [];
  if (heroIdx > 0) adjacent.push(heroIdx - 1);
  if (heroIdx < 2) adjacent.push(heroIdx + 1);

  // Auch die Spalte eines besiegten oder GELÖSCHTEN Heroes nebenan ist ein
  // Ziel: „move" braucht keinen Hero (Nr. 117).
  const result = [];
  const geteilt = [];
  // Zonensperre der Spalte (Tri Fecta/Tri Ad, Bonded Companion): dorthin darf nichts gelegt werden — die Spalte wird nur angeboten, wenn mindestens eine der
  // beweglichen Kreaturen hinein darf (sonst nimmt `_enforceSupportZoneLock` die Kreatur nach dem Zug auf die Hand zurueck).
  const seite = engine ? engine.gs.players.indexOf(ps) : -1;
  const gesperrt = (hi, c) => !!(engine && seite >= 0 && (engine.isSupportZoneLocked?.(seite, hi, { source: CARD_NAME, cardName: c.name, via: 'move', instId: c.inst?.id })
    || engine.mehrzonenPlatzFehlt(c.inst, seite, seite, hi) || engine.gigantisaurJeHeldBelegt(c.inst, seite, hi)));
  for (const hi of adjacent) {
    if (engine && !engine.spalteGibtEs(hi)) continue;   // Single Hero: keine äußeren Spalten
    if (creatures && creatures.length > 0 && creatures.every(c => gesperrt(hi, c))) continue;
    for (let zi = 0; zi < kreaturZonenZahl(ps.supportZones[hi]); zi++) {
      if (((ps.supportZones[hi] || [])[zi] || []).length === 0) {
        result.push({ heroIdx: hi, slotIdx: zi });
      } else if (engine && creatures) {
        // ★ W63a (Al, 22.10.2026: „Solange der Effekt aktiv ist, kann eine Creature in eine geteilte Zone bewegt werden"): mit Alice-Teilung ist die Zone einer
        // GLEICHNAMIGEN Creature ein Ziel — aber nur fuer die gleichnamigen Kreaturen (`nurSlots` = deren Zonen-Slots am ausgeruesteten Helden).
        const nurSlots = creatures.filter(c => require('./_slippery-shared').teilbarZiel(engine, c.inst, hi, zi)).map(c => c.zoneSlot);
        if (nurSlots.length) geteilt.push({ heroIdx: hi, slotIdx: zi, shared: true, nurSlots, stackDepth: ps.supportZones[hi][zi].length });
      }
    }
  }
  return geteilt.length ? [...geteilt, ...result] : result;   // Al: erst die geteilte Zone, DANN die erste leere
}
