// ═══════════════════════════════════════════
//  CARD EFFECT: "Necromancy"
//  Ability — Action-costing activation (HOPT).
//  Choose a Creature from your discard pile
//  with level ≤ Necromancy level that this Hero
//  can summon (spell school check), and place it
//  into a free Support Zone of this Hero.
//  The Creature's effects are negated until the
//  start of your next turn.
//  Animation: purple dark magic with skulls.
// ═══════════════════════════════════════════

// ─── HELPERS ─────────────────────────────

const { kreaturZonenZahl } = require('./_hooks');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
/**
 * Count a hero's ability level for a given spell school.
 * Mirrors the standard server-side summoning eligibility check.
 * Performance copies count toward the base ability's school.
 * Kept ONLY for the cpuMeta attachment-scoring branch below — the
 * live activation path now defers to `engine.heroMeetsLevelReq`, which
 * applies the full gap-coverage stack (Divinity, Wisdom paid coverage,
 * per-hero overrides, MAC, Lethe stamps via `pileSide`, …) instead of
 * the strict school count this helper used to perform.
 */
function countAbilityLevel(ps, heroIdx, school) {
  let count = 0;
  for (const slot of (ps.abilityZones[heroIdx] || [])) {
    if (!slot || slot.length === 0) continue;
    const base = slot[0];
    for (const ab of slot) {
      if (ab === school) count++;
      else if (ab === 'Performance' && base === school) count++;
    }
  }
  return count;
}

/**
 * Get free support zones for a specific hero (base slots plus Flying Island zones — the summon is always a Creature).
 */
function getFreeZones(ps, heroIdx, owner) {
  const hero = ps.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return [];
  const zones = [];
  const supZones = ps.supportZones[heroIdx] || [];
  for (let s = 0; s < kreaturZonenZahl(supZones); s++) {
    if ((supZones[s] || []).length === 0) {
      zones.push({ owner, heroIdx, slotIdx: s, label: `${hero.name} — Support ${s + 1}` });   // Styx 28.9.: Seite mitgeben
    }
  }
  return zones;
}

/**
 * ★ W62a: freie Zonen des Helden PLUS — mit Alice-Teilung des Kontrolleurs `pi` — die Zonen, in denen schon nur GLEICHNAMIGE
 * Kreaturen liegen (`engine.beschwoerZonenFuer`, Kontrolle statt Seite). W63a (Al): GETEILTE zuerst, dann die freien.
 */
function getZonesFor(engine, pi, ps, heroIdx, owner, cardName) {
  const frei = getFreeZones(ps, heroIdx, owner);
  if (!cardName || !ps.heroes?.[heroIdx]?.name || ps.heroes[heroIdx].hp <= 0) return frei;
  const geteilt = engine.beschwoerZonenFuer(pi, cardName, { seite: owner, heroIdx, livingHeroesOnly: true })
    .filter(z => z.shared).map(z => ({ owner, heroIdx, slotIdx: z.slotIdx, shared: true, label: z.label }));
  return [...geteilt, ...frei];   // W63a (Al, 22.10.2026): erst die geteilte Zone, DANN die erste leere
}

/**
 * Creatures mit eigener Regel, WO sie beschworen werden (Plant Golem, Elusive Hind, Hot Skull Potato, Stowaway, Chilly Wizard, 500 Piranhas), sind für „summon it with this Hero"
 * nicht wählbar (Nr. 129, Spielgestalter 25.12.2026). Aus dem Kartentext gelesen, damit neue Karten dieser Art von selbst dazugehören.
 */
const EIGENER_ORT = /(?:Summon|Place) this (?:card|Creature) into (?:the|a) (?:free )?Support Zone (?:of (?:a|any) Hero|the defeated Creature occupied)/;

/**
 * Get eligible creatures from discard pile for necromancy.
 * Must be a Creature with level ≤ necromancyLevel that
 * the hero can summon (spell school check).
 */
function getEligibleCreatures(engine, pi, heroIdx, necromancyLevel, feld = pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const result = [];
  for (const cardName of (ps.discardPile || [])) {
    if (!engine.darfAusAblageAufsFeld(cardName)) continue;   // v1389: Gigantisaur, Ifrit
    if (seen.has(cardName)) continue;
    const cd = cardDB[cardName];
    // Strict `cardType === 'Creature'` — Necromancy summons from the
    // discard pile, and per the design rule "anything summoning from
    // the discard pile should not count Artifact-Creatures" (Powder
    // Keg etc.), hybrids are deliberately excluded from the revival
    // pool. Sibling cards Glorious Rebirth, Forceful Revival, and
    // Cardinal Beast Xuanwu use the same strict check for the same
    // reason.
    if (!cd || cd.cardType !== 'Creature' || EIGENER_ORT.test(cd.effect || '')) continue;
    // Effective level (Whoolmoth-style rebates + any future
    // hand-active reducer that keys on card name). `pileSide: 'discard'`
    // picks up Lethe's per-pile +1 stamps applied to Creatures present
    // during prior Lethe-Necromancy resolutions — the +1 stacks against
    // BOTH the Necromancy level cap (here) and the school requirement
    // (`heroMeetsLevelReq` below, which is also stamp-aware).
    const effLvl = engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' });
    if (effLvl > necromancyLevel) continue;
    // Full Hero-summon eligibility — defers to the centralized engine
    // gate (Divinity-free / Wisdom-paid gap coverage, per-hero
    // overrides, MAC, etc.), matching every other Creature-revival
    // path. The local strict "school count ≥ printed level" check that
    // used to live here predated Divinity / Wisdom on Creatures and
    // silently blocked perfectly legal high-level revivals from any
    // Hero whose host abilities relied on gap coverage to cast.
    // Als Ruling: das Revival läuft NICHT über eine Swap-Platzierung —
    // der Deepsea-Bounce-Bypass darf hier nicht greifen, der Held muss
    // das echte Schul-Level für die Kreatur haben (Necromancy 2 + SM 1
    // darf KEINE Lv2-Witch holen).
    // Styx 28.9.: Held auf der Brettseite (`feld`), Karte/Ermaessigungen vom Beschwoerer.
    if (!engine.heroMeetsLevelReq(feld, heroIdx, cd, { pileSide: 'discard', noPlacementBypass: true, levelSourcePi: pi })) continue;
    // Per-card summoning condition (canSummon). Without this, per-turn
    // summon limits ("you can only summon 1 Deepsea Primordium per
    // turn"), uniqueness gates (Cute Phoenix), and sacrifice tributes
    // are all bypassed by Necromancy — the player could revive a
    // Primordium they already summoned this turn.
    // `_bypassBeforeSummon: true` tells cards whose summonability
    // depends on a `beforeSummon`-paid cost (King Trex's auto-
    // sacrifice path) to apply the STRICT per-Hero rule here, since
    // Necromancy bypasses beforeSummon entirely.
    if (!engine.isCreatureSummonable(cardName, feld, heroIdx, { _bypassBeforeSummon: true, beschwoerer: pi })) continue;
    // Die Aktivierung IST eine Beschwoerung: Beschwoerungssperren des Spielers (`summonLocked` — Shadowy Slime: „you cannot summon any more Creatures for
    // the rest of the turn", Tamed Primordium, Infected Squirrel …; Greatmaw-Remora-Teilsperre, Grinning Cat) gelten auch hier (CARD_API „Sperren auf
    // Nebenwegen": `getSummonBlockedFor`). Ohne Kandidat ist die Ability grau (`canFreeActivate`) und die Aktivierung wird verweigert. Kein Skript-Flag
    // `blockedBySummonLock`: der Client graut damit auch die Ability-KARTE auf der Hand aus, obwohl das Anlegen erlaubt bleibt.
    if (engine.getSummonBlockedFor(pi, cardName)) continue;
    seen.add(cardName);
    result.push({ name: cardName, source: 'discard' });
  }
  return result;
}

// ─── CARD MODULE ─────────────────────────

const { heroActionLocked, heroAgiert } = require('./_summon-eligibility');   // Z6 (H02-21)

module.exports = {
  activeIn: ['ability'],
  freeActivation: true,
  noDefaultFlash: true, // Skip the generic gold sparkle — Necromancy plays its own animation

  // CPU per-hero attachment scoring. Necromancy's value is entirely
  // gated on the host Hero's Summoning Magic level (the cap on which
  // Creatures from discard the activation can revive) AND on whose
  // school requirements those Creatures actually meet via the host's
  // existing ability stacks. Without this hook, `scoreAbilityPlacement`
  // sees Necromancy as "no school unlocks, no scaling" and ranks
  // every Hero ~equally — the CPU would slap Necromancy onto whichever
  // Hero won the random tiebreak even when only one of them can host
  // a summon-from-discard.
  //
  // Score formula: each Creature in OWN discard the host could summon
  // post-attach is worth +50 (≈ a free Creature on the board next
  // activation). Latent fuel — Creatures still in deck the host could
  // summon if they reach the discard pile — adds +10 per match,
  // gated at deck.length ≥ 22 so the bonus isn't free-rolling into
  // deck-out territory.
  cpuMeta: {
    attachmentBonus(engine, pi, heroIdx) {
      const ps = engine.gs.players?.[pi];
      if (!ps) return 0;
      const abZones = ps.abilityZones?.[heroIdx] || [];
      // Necromancy's revive cap = stack level on this Hero AFTER the
      // pending attach (= existing-stack + 1).
      let necroLevel = 0;
      for (const slot of abZones) {
        if (!slot) continue;
        if (slot[0] === 'Necromancy') necroLevel = Math.max(necroLevel, slot.length);
      }
      necroLevel += 1;
      if (necroLevel <= 0) return 0;

      const cardDB = engine._getCardDB();

      // Predicate: could THIS host summon `cd` right now (post-attach)?
      // Uses the EFFECTIVE level so Whoolmoth-style reducers and Lethe
      // pile stamps stay consistent with the live activation path
      // (which routes through `engine.heroMeetsLevelReq` at line 91).
      // Each declared spell school must be covered by the Hero's stack
      // (Performance copies count via the engine helper).
      const heroCanSummon = (cd, source) => {
        const opts = { pileSide: source === 'discard' ? 'discard' : 'deck' };
        const cLvl = engine.effectiveCardLevel(cd, pi, opts);
        if (cd.spellSchool1) {
          if (engine.countAbilitiesForSchool(cd.spellSchool1, abZones) < cLvl) return false;
        }
        if (cd.spellSchool2) {
          if (engine.countAbilitiesForSchool(cd.spellSchool2, abZones) < cLvl) return false;
        }
        return true;
      };

      // Effective level applies — Whoolmoth-style reducers may push
      // a printed Lv5 card to 0 and make it summonable. Discard reads
      // pick up Lethe per-pile stamps via the pileSide opt-in.
      let summonable = 0;
      for (const name of (ps.discardPile || [])) {
        if (!engine.darfAusAblageAufsFeld(name)) continue;   // v1389: Gigantisaur, Ifrit
        const cd = cardDB[name];
        if (!cd || cd.cardType !== 'Creature') continue;
        if (engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' }) > necroLevel) continue;
        if (!heroCanSummon(cd, 'discard')) continue;
        summonable++;
      }

      let latent = 0;
      if ((ps.mainDeck?.length || 0) >= 22) {
        for (const name of ps.mainDeck) {
          const cd = cardDB[name];
          if (!cd || cd.cardType !== 'Creature') continue;
          if (engine.kreaturStufeIn(pi, name, 'deck') > necroLevel) continue;
          if (!heroCanSummon(cd, 'deck')) continue;
          latent++;
        }
      }

      return summonable * 50 + latent * 10;
    },
  },

  /**
   * Pre-check: can this hero activate Necromancy right now?
   * Requires eligible creatures in discard AND a free support zone.
   */
  canFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = ctx.players[pi];
    if (!ps) return false;
    if (ablageAusgangGesperrt(engine, pi)) return false;   // Knight of Kings [B], The Eye of Ren, Stäbe: nichts verlässt die Ablage
    // Styx 28.9.: Held und Support-Zonen liegen auf der Brettseite.
    const feld = ctx.cardHeroOwner ?? pi;
    const hps = ctx.players[feld] || ps;
    // Per-hero Necromancy lock — once a Hero with a per-turn limit
    // override (Lethe, 3/turn) has used Necromancy this turn, it is
    // pinned to that Hero for the rest of the turn. Other Necromancy
    // Heroes on the same side are silenced even though `clearHOPT` has
    // released the global slot. Stored as a `{ turn, heroName }` so it
    // auto-expires when the turn ticks.
    const lock = ps._necromancyLockedToHero;
    if (lock && lock.turn === engine.gs.turn) {
      const hostName = hps.heroes?.[heroIdx]?.name;
      if (hostName && lock.heroName && hostName !== lock.heroName) return false;
    }
    // Z6 (H02-21): die Beschwoerung ist eine Zusatz-AKTION - Aktionssperren des Helden (Lethe `_actionLockedTurn`, Skill-/Aktionslimit,
    // Kent/Chalice) gelten (Ruling 28.8., `_summon-eligibility.heroActionLocked`).
    if (heroActionLocked(engine, pi, heroIdx, feld)) return false;
    if (!heroAgiert(hps.heroes?.[heroIdx])) return false;   // „summon“: auch ein Bound-Hero (Forbidden Zone, Skeleton Death Knight) beschwört nicht
    // W62a: Zone frei ODER (Alice-Teilung) die Zone einer gleichnamigen Creature, je Kandidat
    return getEligibleCreatures(engine, pi, heroIdx, level, feld).some(c => getZonesFor(engine, pi, hps, heroIdx, feld, c.name).length > 0);
  },

  /**
   * Execute: gallery picker → zone picker → summon + negate.
   * Returns false if cancelled (don't claim HOPT).
   */
  async onFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    // Styx 28.9.: Held und Support-Zonen liegen auf der Brettseite (`feld`);
    // die Kreatur kommt aus MEINER Ablage und gehoert mir (seitenfremd).
    const feld = ctx.cardHeroOwner ?? pi;
    const hps = gs.players[feld] || ps;

    // Build eligible creature list
    const eligible = getEligibleCreatures(engine, pi, heroIdx, level, feld);
    if (eligible.length === 0) return false;

    // Check free zones (W62a: je Karte, frei oder geteilt)
    const eligibleMitZone = eligible.filter(c => getZonesFor(engine, pi, hps, heroIdx, feld, c.name).length > 0);
    if (eligibleMitZone.length === 0) return false;

    // Step 1: Gallery picker — choose a creature from discard
    const selected = await ctx.promptCardGallery(eligibleMitZone, {
      title: 'Necromancy',
      description: `Choose a Lv ${level} or lower Creature from your discard pile to summon.`,
      cancellable: true,
    });
    if (!selected) return false; // Cancelled — don't claim HOPT

    const creatureName = selected.cardName;

    // Step 2: Zone picker — choose a free support zone (auto-pick if only one)
    let chosenZone;
    const currentFreeZones = getZonesFor(engine, pi, hps, heroIdx, feld, creatureName);   // W62a: + geteilte Zone (Alice)
    if (currentFreeZones.length === 0) return false;
    if (currentFreeZones.length === 1) {
      chosenZone = currentFreeZones[0];
    } else {
      const picked = await ctx.promptZonePick(currentFreeZones, {
        title: 'Necromancy',
        description: `Place ${creatureName} into a Support Zone.`,
        cancellable: true,
      });
      if (!picked) return false; // Cancelled — don't claim HOPT
      chosenZone = currentFreeZones.find(z => z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx) || currentFreeZones[0];
    }

    // ── Beschwörungs-Voraussetzungen (Spielgestalter-Entscheidung 17.11.2026, NECRO-02) ──
    // „Restriktionen wie die der Spirits, aber z. B. auch Opfer-Anforderungen, gelten IMMER, egal, von wo eine Creature beschworen wird." Die Helden-Voraussetzung (Spirit-Ausrüstung)
    // steckt schon im Angebot (`isCreatureSummonable` in `getEligibleCreatures`); die Pflicht-KOSTEN der Karte („Sacrifice … to summon this Creature": Blue-Ice Dragon, Foresta, The Egg of
    // God, Dragon Pilot, Pollution Piranha …) bezahlt die Necromancy hier — VOR jeder Animation, abbrechbar (dann bleibt die Aktivierung unverbraucht). Die Necromancy ist selbst die
    // Zusatzaktion; „may"-Alternativwege der Karte fragen nicht.
    // „summon it with this Hero as an additional Action": der Aktionspreis des Heroes (Saint Nicolas) wird fällig — wie bei jeder Action, übergeben nach der Beschwörung (auch einer negierten).
    if (!(await engine.payHeroActionCost(feld, heroIdx))) return false;
    const kosten = await engine.zahleEffektBeschwoerKosten(creatureName, feld, chosenZone.heroIdx, chosenZone.slotIdx, {
      source: 'Necromancy', controller: pi,
      hookExtras: engine.ablageHookExtras({ _summonedByNecromancy: true, _necromancyLevel: level }),
    });
    if (kosten.selbstGelegt) {
      // 500 Piranhas legt sich in `beforeSummon` selbst auf das gegnerische Brett (wie bei den Pile-Wegen): nur noch die Ablage abrechnen.
      const abSelbst = await engine.ablageEntnahme(pi, pi, creatureName, { source: 'necromancy' });
      if (abSelbst) engine.ablageLandung(kosten.selbstGelegt, abSelbst, 'summon');
      await engine.commitHeroActionCost(feld, heroIdx);
      engine.sync();
      return true;
    }
    if (!kosten.ok) { await engine.refundHeroActionCost(feld, heroIdx); return false; } // Kosten abgebrochen/nicht zahlbar — don't claim HOPT

    // ── Effect resolves here ──
    await engine.beschwoerpreisSofort(feld, heroIdx, creatureName);   // Santa Klaus
    await engine.aktionspreisVorab(feld, heroIdx, { gezeigt: true });   // Saint Nicolas: die Potion ist übergeben, bevor die Creature zurückkommt

    engine.divinityMerken(pi, feld, heroIdx, creatureName);   // Pharaoh: vor der Landung

    // Play dark magic skull animation on the Necromancy ability zone
    const necroSlotIdx = ctx.card.zoneSlot;
    engine._broadcastEvent('play_zone_animation', {
      type: 'necromancy_summon', owner: feld,
      heroIdx, zoneSlot: -1,
    });
    // Also play on the target support zone
    engine._broadcastEvent('play_zone_animation', {
      type: 'necromancy_summon', owner: feld,
      heroIdx: chosenZone.heroIdx, zoneSlot: chosenZone.slotIdx,
    });
    await engine._delay(800);

    // v1389: Entnahme über die EINE Ablage-Stelle (Sperre für
    // Gigantisaur/Ifrit, Lethe-Stempel) — die Inszenierung bleibt hier.
    const ab = await engine.ablageEntnahme(pi, pi, creatureName, { source: 'necromancy' });
    if (!ab) { await engine.refundHeroActionCost(feld, heroIdx); return false; } // Safety — card no longer in discard / nicht belebbar

    // Place into support zone
    const hi = chosenZone.heroIdx;
    const si = chosenZone.slotIdx;
    engine.zoneEintragen(feld, hi, si, creatureName, pi);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben

    // Track card instance — Landung meldet Lethe, Heimkehr, SC, Signal.
    const inst = engine._trackCard(creatureName, feld, 'support', hi, si);
    if (feld !== pi) engine.markiereSeitenfremd(inst, pi);   // Styx 28.9.
    const ablageExtras = engine.ablageLandung(inst, ab, 'summon');

    // Permanently stamp this instance as "summoned by Necromancy" so
    // Holy Selection (and any future card that gates on this) can
    // identify Necromancy-revived Creatures on the board. The stamp
    // lives on the inst.counters object — survives turn changes,
    // control flips, status changes; dies only with the instance
    // itself (a destroy / discard returns the Creature to its name in
    // the pile, and a re-summon creates a fresh inst with no stamp,
    // matching "the CURRENT body was Necromancy-summoned" semantics).
    inst.counters = inst.counters || {};
    inst.counters._summonedByNecromancy = true;
    // Host-Held mitstempeln (Sett: „Creatures summoned by the effect of
    // THIS Hero's Necromancy"). Brettseite + Heldenplatz sind der Anker;
    // der Stempel stirbt wie `_summonedByNecromancy` mit der Instanz.
    inst.counters._necromancyHost = { side: feld, heroIdx };

    // Tick the per-turn summon counter. Other "summon from outside the
    // board" paths (Raise the Minions, Skeleton Necromancer, Thep, Soul
    // Shard Khet) all route through `summonCreature` / `actionPlaceCreature
    // {countAsSummon: true}` which bumps this counter automatically.
    // Necromancy bypasses both helpers (direct discard-splice + _trackCard
    // because the negation + summoning-sickness paths need the inst before
    // hooks fire), so without an explicit bump here the counter stays at 0
    // and "first-summon-this-turn" gates (Aggressive Town Guard's
    // inherent additional Action, Harpyformer's same gate, etc.) wrongly
    // believe no Creature was summoned yet.
    engine.zaehleBeschwoerung(pi, creatureName);
    const meldeAufgeloest = async () => {
      // Generic Necromancy lock — pin this turn's Necromancy slot to the
      // activating Hero. Default HOPT already prevents a second Necromancy
      // on the same player this turn; this lock only matters if a Hero
      // script chooses to clear that HOPT (Lethe — 3 uses/turn). The lock
      // then enforces "only the same Hero may re-activate" via
      // `canFreeActivate` above. Stamped with `turn` so it auto-expires.
      const wirt = hps.heroes?.[heroIdx]?.name;
      if (wirt) ps._necromancyLockedToHero = { turn: gs.turn, heroName: wirt };
      // Generic per-Necromancy-resolution hook. Cards that extend or
      // alter Necromancy (Lethe — 3 uses/turn + stamp wave) listen here
      // so they don't have to be referenced by name from this file.
      // `hostHeroName` is deliberately NOT named `heroName` — the engine's
      // hook ctx already exposes a same-named METHOD (returns the LISTENER's
      // own hero name) and it would shadow this payload field on spread.
      await engine.runHooks('onNecromancyResolved', {
        playerIdx: pi, hostHeroIdx: heroIdx, hostHeroOwner: feld, hostHeroName: wirt || null,
        level, summonedCreature: creatureName, _skipReactionCheck: true,
      });
    };
    if (await engine.eigenLandungNegiert(inst, pi, { besitzer: ab.pileOwner })) {   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)
      await meldeAufgeloest();   // Necromancy wurde benutzt (Lethe: 1 von 3 Einsätzen, Level-Welle)
      await engine.commitHeroActionCost(feld, heroIdx);
      await engine.meldeNegierteBeschwoerung(pi, heroIdx, creatureName, feld, { heldenpreisBezahlt: true });
      return true;
    }

    // Apply negation until start of controller's next turn — UNLESS the
    // summoned Creature opts out via `bypassNecromancyNegation: true`
    // (Soul Shards). Without this opt-out, the standard runHooks
    // `negated`-zone filter silently swallows the Soul Shard's
    // discard-trigger onPlay, defeating the whole archetype. The flag
    // is checked via the loaded card script so the immunity is purely
    // archetype-driven, not per-summon-source.
    //
    // Vacarn, the Dark Goblin Necromancer ALSO bypasses both the
    // negation and the summoning-sickness gate, but ONLY for Skeleton
    // Creatures he himself revives. Detected here by checking the
    // host hero's name and the summoned card's Skeleton-tribal status
    // (which `_skeleton-shared.isSkeletonCreature` already handles
    // including the "treated as Skeleton" overrides).
    const summonedScript = require('./_loader').loadCardEffect(creatureName);
    const skipNegate = summonedScript?.bypassNecromancyNegation === true;
    const hostHero = hps.heroes?.[heroIdx];
    let vacarnBypass = false;
    if (hostHero && require('./_gained-effects-shared').heldenEffektWirkt(engine, feld, heroIdx, 'Vacarn, the Dark Goblin Necromancer')) {   // auch gewonnen, nie negiert
      const { isSkeletonCreature } = require('./_skeleton-shared');
      if (isSkeletonCreature(creatureName, engine)) vacarnBypass = true;
    }
    if (!skipNegate && !vacarnBypass) {
      // Current turn = gs.turn (pi's turn), next pi turn = gs.turn + 2
      await engine.actionNegateCreature(inst, 'Necromancy', {
        expiresAtTurn: gs.turn + (gs.activePlayer === pi ? 2 : 1),
        expiresForPlayer: pi,
        fristBeginn: true,   // W68a: „until the beginning of your next turn"
        selfInflicted: true,
      });
    }
    if (vacarnBypass) {
      // Lift summoning sickness so the Skeleton can fire its active
      // effect this turn ("may use their active effects the turn
      // they're summoned"). Mark the inst with the Haste flag —
      // engine-side creature-effect summoning-sickness gates honor
      // `counters._hasHaste`. `turnPlayed` stays at the real summon
      // turn so "was summoned this turn" reads (Alice the Puppeteer
      // Girl, Hive's Crown, Singing's exclude-fresh filter, etc.)
      // correctly recognize the Creature as a fresh summon.
      if (!inst.counters) inst.counters = {};
      inst.counters._hasHaste = true;
    }

    engine.log('necromancy', {
      player: ps.username, creature: creatureName, level,
      heroIdx: hi, zoneSlot: si, negated: !skipNegate,
    });

    // Emit summon effect glow
    engine._broadcastEvent('summon_effect', { owner: feld, heroIdx: hi, zoneSlot: si, cardName: creatureName });

    // Fire on-summon hooks. `_summonedFromDiscard` and
    // `_summonedByNecromancy` flags let archetype-trigger creatures
    // (Soul Shards) detect that this is a discard-pile revival and
    // fire their unique effects accordingly. `_necromancyLevel` is
    // the stack size, used by Soul Shard Ka to gate its "level
    // 0/1/2 or lower" search at level − 1. Negated creatures' hooks
    // still get filtered out by the runHooks zone-status check, but
    // Soul Shards skip the negation above so their hooks run.
    const summonExtras = {
      ...ablageExtras,
      ...kosten.extras,   // `_tributePaid`, wenn die Beschwörung mit Opfern bezahlt wurde (Vertrag `takeTributeSummonExtras`)
      _summonedByNecromancy: true,
      _necromancyLevel: level,
    };
    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst,
      cardName: creatureName, zone: 'support',
      heroIdx: hi, zoneSlot: si,
      ...summonExtras,
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: hi,
      ...summonExtras,
    });

    // Necromancy summon counts as an additional action
    await engine.runHooks('onActionUsed', {
      actionType: 'creature', source: 'Necromancy', playerIdx: pi,
      cardName: creatureName, heroIdx: hi,
      _skipReactionCheck: true,
    });
    await engine.runHooks('onAdditionalActionUsed', {
      actionType: 'creature', source: 'Necromancy', playerIdx: pi,
      cardName: creatureName, heroIdx: hi, heroOwner: feld,
      _skipReactionCheck: true,
    });

    // „as an additional Action": die ausgeführte Aktion melden (Pharaoh, Hat of Madness, The Stormblade …) und unter Mission of the Light Brigade die Ladung buchen.
    await engine.meldeBeschwoerungAlsAktion(pi, heroIdx, creatureName, inst, feld, { heldenpreisBezahlt: true });

    await engine.commitHeroActionCost(feld, heroIdx);
    await meldeAufgeloest();

    engine.sync();
    return true;
  },
};
