// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Familiar"
//  Creature (Magic Arts + Summoning Magic Lv 1,
//  50 HP — Cute archetype). Max 1 controlled.
//
//  Four effects:
//
//  1. UNIQUENESS — only one "Cute Familiar"
//     per side (`canSummon` gate, mirrors
//     Cute Phoenix's pattern).
//
//  2. DISCARD-SUMMON — when discarded from hand,
//     may immediately summon as an additional
//     Action. No per-turn cap of its own — the
//     uniqueness rule is the natural limiter.
//
//  3. HOPT ADDITIONAL ACTION — once per turn,
//     pick a Hero you control with at least
//     Charme 2 and grant them an extra Action
//     via the engine's `performImmediateAction`.
//     If the Action is actually taken, that Hero
//     is locked from any further Actions this
//     turn (`hero._actionLockedTurn = gs.turn`,
//     same lock Treasure Hunter's Backpack uses).
//
//  4. END-OF-TURN REVIVE — when defeated, on the
//     turn end of the same turn, place a fresh
//     Cute Familiar from discard into the free
//     Support Zone of any own Hero with at least
//     Charme 2 (if such a Hero + slot exists).
//     Implemented by re-tracking the dying card
//     in the discard zone with a death-turn
//     stamp, and acting on `onTurnEnd` once.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const { kontrolliert } = require('./_double-shared');
const { schoolLevelMitSupport } = require('./_cute-shared');   // W16c (A04-29)

const { ablageAusgangGesperrt } = require('./_pfad-shared');
const CARD_NAME = 'Cute Familiar';
const REQUIRED_CHARME = 2;

// ─── HELPERS ─────────────────────────────

/**
 * Count a Hero's effective Charme level — Charme stacks plus any
 * Performance copies stacked on top of a Charme base, mirroring the
 * standard `countAbilityLevel` pattern from necromancy.js.
 */
function countCharme(ps, heroIdx) {
  let count = 0;
  for (const slot of (ps.abilityZones?.[heroIdx] || [])) {
    if (!slot || slot.length === 0) continue;
    const base = slot[0];
    for (const ab of slot) {
      if (ab === 'Charme') count++;
      else if (ab === 'Performance' && base === 'Charme') count++;
    }
  }
  return count;
}

/**
 * List own Heroes that have at least `REQUIRED_CHARME`, are alive,
 * not Frozen / Stunned / Bound, and not already action-locked this
 * turn (so the popup never offers a Hero who can't actually act).
 */
function eligibleCharmeHeroes(engine, pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return [];
  const out = [];
  // W33a (Al, 22.10.2026: „Hero you control" = aktuelle Kontrolle): alle Helden, die `pi` kontrolliert — ein abgegebener eigener Held fällt heraus, ein übernommener
  // Gegnerheld zählt (Schulen aus SEINEN Ability Zones). Eintrag: Index in der eigenen Spalte (Zahl, wie bisher) bzw. { owner, heroIdx } für einen übernommenen Helden.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!h?.name || h.hp <= 0) continue;
    if (h.statuses?.frozen || h.statuses?.stunned || h.statuses?.bound || !engine.canHeroPerformAction(physOwner, hi)) continue;   // auch Webbed, Plant Golem …
    if (h._actionLockedTurn === gs.turn || engine.heldUnwaehlbar(physOwner, hi)) continue;   // Jack nach einem Hero-Kill (Entscheidung 170)
    if (schoolLevelMitSupport(engine, 'Charme', physOwner, hi) < REQUIRED_CHARME) continue;   // W4a: harte Negierung -> Stufe 0
    if (!engine.canPerformImmediateActionAnyHero(pi, { nurHeld: { seite: physOwner, heroIdx: hi } })) continue;   // nichts Spielbares: die Zusatzaktion fände nicht statt
    out.push({ owner: physOwner, heroIdx: hi });
  }
  return out;
}

/**
 * Heroes that can host a fresh Cute Familiar end-of-turn placement —
 * Charme ≥ 2 and at least one free Support Zone slot. No alive/frozen/
 * stun gate (Spielgestalter 22.12.2026: „place“ braucht keinen lebenden Helden, sein Zustand ist egal).
 */
function eligibleReviveHosts(engine, pi) {
  if (!engine.gs.players[pi]) return [];
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): „a Hero you control" — auch
  // uebernommene Helden der Gegenspalte. Eintrag: { owner, heroIdx }.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!h?.name) continue;
    const hps = engine.gs.players[physOwner];
    if (schoolLevelMitSupport(engine, 'Charme', physOwner, hi) < REQUIRED_CHARME) continue;   // W4a: harte Negierung -> Stufe 0
    const sup = hps.supportZones?.[hi] || [];
    if (!sup.some(slot => (slot || []).length === 0)) continue;
    out.push({ owner: physOwner, heroIdx: hi });
  }
  return out;
}

/**
 * Heroes that could host a fresh Cute Familiar summon RIGHT NOW
 * (discard-summon path). Standard summon gate: alive, not Frozen
 * or Stunned, hero meets level/school req, at least one free
 * Support slot, controller not summon-locked.
 */
function getDiscardSummonHosts(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  if (engine.getSummonBlockedFor(pi, CARD_NAME)) return [];   // auch Teil-Sperren (Greatmaw Remora, Grinning Cat auf der Hand)
  const cardDB = engine._getCardDB();
  const cd = cardDB[CARD_NAME];
  if (!cd) return [];
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // — auch uebernommene der Gegenspalte. Eintrag: { owner, heroIdx }.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!h?.name || h.hp <= 0) continue;
    if (h.statuses?.berserked || require('./_summon-eligibility').heroActionLocked(engine, pi, hi, physOwner)) continue;   // „as an additional Action": Berserk und Aktionssperren
    if (!require('./_summon-eligibility').heroAgiert(h)) continue;   // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer (nicht Frozen/Stunned/Webbed/Bound/Negated)
    const sup = engine.gs.players[physOwner]?.supportZones?.[hi] || [];
    if (!sup.some(slot => (slot || []).length === 0)) continue;
    if (!engine.heroMeetsLevelReq(physOwner, hi, cd)) continue;
    out.push({ owner: physOwner, heroIdx: hi });
  }
  return out;
}

// ─── CARD MODULE ─────────────────────────

module.exports = {
  // 'support' — HOPT effect & dying-self detection.
  // 'discard' — discard-summon trigger AND end-of-turn revive listener
  //             (re-tracked in onCreatureDeath so the dead instance
  //             survives long enough to fire onTurnEnd).
  activeIn: ['support', 'discard'],

  // ── 1. UNIQUENESS ──────────────────────────────────────────────
  // „You can only control 1" gilt auch fuer jede Beschwoerung, die nicht
  // ueber die Hand laeuft (Cute Bird, Annoyance Mini, ...): `beforeSummon`
  // laeuft vor JEDER Beschwoerung dieser Karte (A04-cute-10).
  async beforeSummon(ctx) {
    return !kontrolliert(ctx._engine, ctx.cardOwner, CARD_NAME);
  },

  canSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    for (const c of engine.cardInstances) {
      if (c.zone !== 'support') continue;
      if (c.name !== CARD_NAME) continue;
      if ((c.controller ?? c.owner) !== pi) continue;
      if (c.id === ctx.card?.id || engine.faelltGerade?.(c)) continue;   // im selben Schlag besiegt = nicht mehr kontrolliert
      return false;
    }
    return true;
  },

  // ── 3. HOPT ADDITIONAL ACTION ──────────────────────────────────
  creatureEffect: true,
  // Als Ruling (Al 26.10., Blinded): der aktive Effekt wählt einen eigenen Helden (Charme 2) — ein geblendeter Träger/Wirtsheld kann ihn nicht aktivieren.
  requiresTarget: true,

  canActivateCreatureEffect(ctx) {
    // ★ Spielgestalter 14.12.2026 („Auch die verbrauchen Ladungen."): die geschenkte Zusatzaktion fände unter Mission of the Light Brigade ohne Ladung (oder Duignos Sperre) nicht statt.
    if (ctx._engine.zusatzaktionGesperrt(ctx.cardOwner)) return false;
    return eligibleCharmeHeroes(ctx._engine, ctx.cardOwner).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi     = ctx.cardOwner;
    const ps     = engine.gs.players[pi];
    if (!ps) return false;

    const heroes = eligibleCharmeHeroes(engine, pi);
    if (heroes.length === 0) return false;

    // Pick which Charme-2+ Hero gets the extra Action. Auto-select
    // when only one is eligible.
    let target;
    if (heroes.length === 1) {
      target = heroes[0];
    } else {
      const zones = heroes.map(e => ({
        heroIdx: e.heroIdx, slotIdx: -1, ...(e.owner !== pi ? { owner: e.owner } : {}),
        label: `${engine.gs.players[e.owner].heroes[e.heroIdx].name} (Charme ${schoolLevelMitSupport(engine, 'Charme', e.owner, e.heroIdx)})`,
      }));
      const picked = await engine.promptGeneric(pi, {
        type: 'zonePick',
        zones,
        title: CARD_NAME,
        description: 'Choose a Charme 2+ Hero to perform an additional Action (that Hero can\'t perform other Actions this turn).',
        cancellable: true,
      });
      if (!picked || picked.cancelled) return false;
      target = typeof picked.heroIdx === 'number'
        ? heroes.find(e => e.heroIdx === picked.heroIdx && e.owner === (picked.owner ?? pi))
        : null;
      if (!target) target = heroes[0];
    }
    const targetHi = target.heroIdx;
    const targetHero = engine.gs.players[target.owner]?.heroes?.[targetHi];
    if (!targetHero?.name || targetHero.hp <= 0) return false;

    // Grant the bonus Action via the canonical helper. Returns
    // { played: false } if the Hero has nothing eligible OR the
    // player cancelled — in either case we DON'T lock the Hero
    // (the "if you do" rider didn't trigger).
    const result = await engine.performImmediateAction(pi, targetHi, {
      title: CARD_NAME, erzwingbar: true,
      description: `${targetHero.name} may perform an additional Action — but cannot perform any other Actions this turn.`,
      ...(target.owner !== pi ? { heroOwner: target.owner } : {}),   // W33a: übernommener Gegnerheld (Brettseite)
    });
    if (!result?.played) return false;

    // Lock the Hero from any further Actions this turn. Standard
    // per-hero `_actionLockedTurn` flag — blocks Spell/Attack/Creature
    // plays AND ability activations for the rest of this turn,
    // cleared automatically at turn-start.
    targetHero._actionLockedTurn = engine.gs.turn;
    targetHero._actionLockedFremd = engine.gs.turn;   // W8: Fremdsperre (Lethes Selbstabgleich löst nur die eigene)

    engine.log('cute_familiar_extra_action', {
      player: ps.username,
      hero: targetHero.name,
      played: result.cardName,
      cardType: result.cardType,
    });
    engine.sync();
    return true;
  },

  // ── 2. DISCARD-SUMMON  +  4. END-OF-TURN REVIVE ────────────────
  hooks: {
    onDiscard: async (ctx) => {
      // Same gating as Cute Dog: only the just-discarded copy fires.
      if (!ctx._fromHand) return;
      if (ctx.discardedCardName !== CARD_NAME) return;
      if (ctx.card?.zone !== 'discard') return;
      if (ctx.discardedInstId != null && ctx.discardedInstId !== ctx.card.id) return;   // nur die soeben abgeworfene Kopie

      const engine = ctx._engine;
      const pi     = ctx.playerIdx;   // „When you discard this card": wer abwirft, beschwört (auch eine gestohlene Karte aus der Ablage ihres Besitzers)
      const pileOwner = engine.kartenBesitzerVon(ctx.card);
      const ps     = engine.gs.players[pi];
      if (!ps) return;

      // Uniqueness pre-check — if a Familiar is already in support,
      // canSummon would refuse anyway. Skip prompting in that case.
      const dummyCtx = { _engine: engine, cardOwner: pi, card: { id: -1 } };
      if (!module.exports.canSummon(dummyCtx)) return;

      if (ablageAusgangGesperrt(engine, pileOwner)) return;   // sie käme nicht aus der Ablage heraus (Staff of the Teleporter, The Eye of Ren, Knight of Kings [B])
      const hosts = getDiscardSummonHosts(engine, pi);
      if (hosts.length === 0) return;

      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Immediately summon ${CARD_NAME} as an additional Action?`,
        confirmLabel: '✨ Summon!',
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true, // True "you may" — opt-in summon.
      });
      if (!confirmed) return;

      // Pick destination zone
      const zones = [];
      for (const { owner, heroIdx: hi } of hosts) {   // Kontrolle statt Seite (Styx 28.9.)
        const hps = engine.gs.players[owner];
        const sup = hps?.supportZones?.[hi] || [];
        for (let s = 0; s < kreaturZonenZahl(sup); s++) {
          if ((sup[s] || []).length === 0) {
            zones.push({ owner, heroIdx: hi, slotIdx: s, label: `${hps.heroes[hi].name} — Support ${s + 1}` });
          }
        }
      }
      if (zones.length === 0) return;

      let chosen;
      if (zones.length === 1) {
        chosen = zones[0];
      } else {
        const picked = await engine.promptGeneric(pi, {
          type: 'zonePick',
          zones,
          title: CARD_NAME,
          description: `Choose a Support Zone to summon ${CARD_NAME} into.`,
          cancellable: true,
        });
        if (!picked || picked.cancelled) return;
        // Antwort ohne `owner` = eigene Seite (Kontrolle statt Seite, Styx 28.9.).
        chosen = zones.find(z => z.owner === (picked.owner ?? pi) && z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx)
          || zones.find(z => z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx) || zones[0];
      }

      // Pop one copy out of the discard pile array & untrack the
      // listener instance to avoid an orphan tracked in 'discard'.
      // v1389: Ablage → Feld über die EINE Stelle (summonFromDiscard).
      const oldInst = ctx.card;
      const res = await engine.summonFromDiscard(pi, pileOwner, CARD_NAME, chosen.heroIdx, chosen.slotIdx, {
        source: CARD_NAME, flug: false,
        summonOpts: { alsZusatzaktion: true },   // "as an additional Action" ist eine Aktion (A04-cute-24)
        ...(chosen.owner !== pi ? { heldSeite: chosen.owner } : {}),   // Kontrolle statt Seite (Styx 28.9.)
      });
      if (oldInst && oldInst.zone === 'discard') {
        engine._untrackCard(oldInst.id);
      }
      if (!res) return;
      engine.log('cute_familiar_discard_summon', {
        player: ps.username, heroIdx: chosen.heroIdx,
      });
      engine.sync();
    },

    // ── 4. END-OF-TURN REVIVE (setup) ──
    // When the live Familiar dies, re-track a fresh instance in the
    // discard zone with a death-turn stamp. The instance survives the
    // engine's `_untrackCard` of the original (different `id`) and
    // listens for `onTurnEnd` to attempt the placement once.
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || death.instId !== ctx.card.id) return;
      if (death.ziel !== undefined && death.ziel !== 'discard') return;   // gelöscht, beansprucht oder gerettet: sie liegt nicht in der Ablage — nie eine andere Kopie zurückholen

      const engine = ctx._engine;
      const pi = ctx.cardOwner;

      // Re-track a discard-zone listener for this turn's revive
      // attempt. Using `_trackCard` directly (not `safePlaceInSupport`)
      // because this isn't a placement — just a parking-spot for the
      // hooks until end-of-turn.
      const reviveInst = engine._trackCard(CARD_NAME, pi, 'discard');
      if (reviveInst) {
        reviveInst._cuteFamiliarDiedTurn = engine.gs.turn;
        reviveInst._cuteFamiliarReviveOwner = pi;
        reviveInst._cuteFamiliarBesitzer = engine.kartenBesitzerVon(ctx.card) ?? pi;   // in wessen Ablage die Karte liegt (gestohlen: beim echten Besitzer)
      }
    },

    // ── 4. END-OF-TURN REVIVE (resolve) ──
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      // Only the discard-side parking instance with a same-turn death
      // stamp acts. Live support copies (or stale parked instances
      // from past turns) skip out.
      if (ctx.card?.zone !== 'discard') return;
      if (ctx.card._cuteFamiliarDiedTurn !== engine.gs.turn) return;

      const pi = ctx.card._cuteFamiliarReviveOwner ?? ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;

      // Defensive: don't double-revive if a Familiar is already
      // back on the field somehow (e.g., manually re-summoned this
      // turn). The uniqueness rule still applies.
      const alreadyAlive = engine.cardInstances.some(c =>
        c.zone === 'support' && !c.faceDown && c.name === CARD_NAME && (c.controller ?? c.owner) === pi
      );
      if (alreadyAlive) {
        engine._untrackCard(ctx.card.id);
        return;
      }

      const hosts = eligibleReviveHosts(engine, pi);
      if (hosts.length === 0) {
        // "if possible" — silently skip and clean up the parker.
        engine._untrackCard(ctx.card.id);
        return;
      }

      // Auto-pick when only one eligible host; prompt otherwise.
      let chosen;
      // Kontrolle statt Seite (Styx 28.9.): Eintraege tragen `owner`.
      if (hosts.length === 1) {
        const { owner, heroIdx: hi } = hosts[0];
        const sup = engine.gs.players[owner]?.supportZones?.[hi] || [];
        const slot = sup.findIndex(s => (s || []).length === 0);
        chosen = { owner, heroIdx: hi, slotIdx: slot >= 0 ? slot : -1 };
      } else {
        const zones = [];
        for (const { owner, heroIdx: hi } of hosts) {
          const hps = engine.gs.players[owner];
          const sup = hps?.supportZones?.[hi] || [];
          for (let s = 0; s < kreaturZonenZahl(sup); s++) {
            if ((sup[s] || []).length === 0) {
              zones.push({ owner, heroIdx: hi, slotIdx: s, label: `${hps.heroes[hi].name} — Support ${s + 1}` });
            }
          }
        }
        const picked = await engine.promptGeneric(pi, {
          type: 'zonePick',
          zones,
          title: CARD_NAME,
          description: `Place ${CARD_NAME} into the free Support Zone of a Charme 2+ Hero you control.`,
          cancellable: false,
        });
        chosen = zones.find(z => z.owner === (picked?.owner ?? pi) && z.heroIdx === picked?.heroIdx && z.slotIdx === picked?.slotIdx)
          || zones.find(z => z.heroIdx === picked?.heroIdx && z.slotIdx === picked?.slotIdx) || zones[0];
      }

      // Pop from discard pile array (the dead Familiar) and untrack
      // the parker before placing.
      // v1389: Bausteine der EINEN Ablage-Stelle (eigene Inszenierung).
      const besitzer = ctx.card._cuteFamiliarBesitzer ?? pi;
      const bps = engine.gs.players[besitzer];
      let ab = await engine.ablageEntnahme(pi, besitzer, CARD_NAME, { source: CARD_NAME, last: true });
      // W16c (A04-18): Hat Wildur die Leiche auf den Coolness Stack umgeleitet (sie war nie in der Ablage), ist die
      // obenauf liegende Kadaver-Kopie die Karte, die zurueckkehrt (wie bei der Phoenix-Wiederbelebung, A04-17).
      let vomStack = false;
      if (!ab) {
        // Der Kadaver liegt nicht zwingend oben (Wowhalla legt am Zugende noch eine Karte darauf) - wie Thrysh:
        // eine beliebige Kopie des Namens aus dem Stapel nehmen, die Kadaver-Instanz abraeumen.
        const kadaver = engine.findCards({ owner: besitzer, zone: 'coolnessStack', name: CARD_NAME }).find(c => c._wildurKadaver);
        const si = bps.coolnessStack.lastIndexOf(CARD_NAME);
        if (kadaver && si >= 0) {
          bps.coolnessStack.splice(si, 1);
          engine._untrackCard(kadaver.id);
          engine._broadcastEvent('coolness_stack_change', { owner: besitzer, mode: 'pop', card: CARD_NAME, dest: 'board' });
          ab = { name: CARD_NAME, pileOwner: besitzer, idx: -1, lethe: 0 }; vomStack = true;
        }
      }
      engine._untrackCard(ctx.card.id);
      if (!ab) return;

      // Use safePlaceInSupport + manual on-play hooks (Necromancy's
      // pattern) — placements bypass the regular summon path so we
      // don't increment _creaturesSummonedThisTurn at end-of-turn.
      // Kontrolle statt Seite (Styx 28.9.): Feldseite = Held, Kontrolle = `pi`.
      const placeRes = engine.safePlaceInSupport(CARD_NAME, chosen.owner, chosen.heroIdx, chosen.slotIdx,
        chosen.owner !== pi ? { controller: pi } : {});
      if (!placeRes) {
        if (vomStack) { bps.coolnessStack.push(CARD_NAME); engine._trackCard(CARD_NAME, besitzer, 'coolnessStack'); engine.sync(); }
        else engine.ablageRueckgabe(ab);
        return;
      }
      const { inst, actualSlot } = placeRes;
      if (vomStack && besitzer !== pi) inst.originalOwner = besitzer;   // Heimkehr-Besitzer (aus der Ablage setzt ihn `ablageLandung`)
      const ablageExtras = vomStack ? {} : engine.ablageLandung(inst, ab, 'place');

      engine._broadcastEvent('summon_effect', {
        owner: chosen.owner, heroIdx: chosen.heroIdx, zoneSlot: actualSlot, cardName: CARD_NAME,
      });
      engine.beschwoererSetzen(inst, null);   // „place" durch einen fremden Effekt: kein Hero beschwört sie (Entscheidung 150)
      if (await engine.eigenLandungNegiert(inst, pi)) return;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

      await engine.runHooks('onPlay', {
        _onlyCard: inst, playedCard: inst, cardName: CARD_NAME,
        zone: 'support', heroIdx: chosen.heroIdx, zoneSlot: actualSlot,
        _skipReactionCheck: true, ...ablageExtras,
      });
      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: chosen.heroIdx, ...ablageExtras,
      });

      engine.log('cute_familiar_eot_revive', {
        player: ps.username, heroIdx: chosen.heroIdx, zoneSlot: actualSlot,
      });
      engine.sync();
    },
  },

  cpuMeta: {
    // Death is heavily mitigated by the end-of-turn revive AND the
    // hand value of an additional discard-summon path.
    onDeathBenefit: 30,
    /** Der Abwurf beschwört ihn gratis (nur einer je Seite; eine Kopie in der Ablage kann schon auf ihr Angebot warten). */
    abwurfGewollt: (engine, pi) => !(engine.gs.players[pi].discardPile || []).includes(CARD_NAME) && !ablageAusgangGesperrt(engine, pi)
      && module.exports.canSummon({ _engine: engine, cardOwner: pi, card: { id: -1 } }) && getDiscardSummonHosts(engine, pi).length > 0,
  },
};
