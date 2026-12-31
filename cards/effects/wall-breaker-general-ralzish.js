// ═══════════════════════════════════════════
//  CARD EFFECT: "Wall Breaker General Ralzish"
//  Hero — 350 HP / 100 ATK (Fighting + Summoning Magic)
//
//  "Once per turn, if there are exactly 2 Creatures in this Hero's
//   Support Zones, you may choose any card on the board that is not a
//   Hero and send it to the discard pile. You cannot choose a
//   Creature that was summoned since the end of your last turn with
//   this effect."
//
//  ── Wiring ──────────────────────────────────────────────────────
//  Free activatable Hero Effect (no "spend your Action" wording →
//  NOT `heroEffectActionCost`). "Once per turn" is enforced
//  automatically by the engine's hero-effect HOPT (the server stamps
//  `gs.hoptUsed[hero-effect:<name>:<pi>:<heroIdx>]` only when
//  `onHeroEffect` resolves non-false — so cancelling preserves the
//  use for later in the turn).
//
//  Target scope = the canonical "any non-Hero card on the board"
//  scope used by The Yeeting / Coolness Overcharge (Creatures,
//  Equip Artifacts, Abilities, Permanents, Areas, face-down
//  Surprises, and the top of either Coolness Stack), MINUS any
//  Creature summoned "since the end of your last turn".
//
//  ── "summoned since the end of your last turn" ──────────────────
//  At the END of the controller's turn we stamp
//  `ps._lastTurnEndTick = gs.turn` (shared). A Creature is protected
//  from THIS effect iff its `turnPlayed` is greater than that tick
//  (i.e. it was summoned during the opponent's turn that followed,
//  or during the controller's current turn). Cards that aren't
//  summoned Creatures (Equips / Abilities / Areas / Surprises /
//  Stack tops) are never restricted by this clause. Fallback when no
//  turn of the controller has ended yet (their very first turn):
//  `gs.turn - 2`, matching the strict-alternation turn arithmetic
//  used elsewhere (Necromancy, Lethe).
//
//  `bypassStatusFilter: true` keeps ONLY the onTurnEnd bookkeeping
//  accurate while Ralzish is Frozen / Stunned / Negated — it grants
//  no power (a negated Ralzish still can't activate the effect; the
//  server gates that), it just keeps the recency window correct.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { gruppiereZiele } = require('./_equip-stack-shared');
// v685: Zeitmarke und Schwelle leben in `_turn-end-recency-shared` —
// Heragas liest dieselbe Marke mit umgekehrtem Vorzeichen.
const { lastTurnEndTick } = require('./_turn-end-recency-shared');
const { areaTargetId, coolnessSpitzeZiel, supportAbilityZiel } = require('./_targeting-shared');

const CARD_NAME = 'Wall Breaker General Ralzish';

/**
 * gs.turn threshold: a support-zone Creature whose `turnPlayed` is
 * strictly greater than this was "summoned since the end of your
 * last turn" and can't be chosen by Ralzish's effect.
 */
function recencyThreshold(ps, gs) {
  return lastTurnEndTick(ps, gs);
}

/** Count actual Creatures (not Equip Artifacts) in a Hero's Support Zones. */
function creaturesInSupport(engine, ownerIdx, heroIdx) {
  const cardDB = engine._getCardDB();
  let n = 0;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    // W16f (H04-10): "in this Hero's Support Zones" = BRETTSEITE (physicalSide), nicht Besitzer: eine seitenfremde Kreatur (Elusive Hind
    // & Co.: owner = Beschwörer, controller = Brettseite) steht in der Zone und zählt.
    if (engine.physicalSide(inst) !== ownerIdx || inst.heroIdx !== heroIdx) continue;
    if (inst.faceDown) continue;
    if (inst.counters?.treatAsEquip) continue; // Equip Artifact, not a Creature
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (cd && hasCardType(cd, 'Creature')) n++;
  }
  return n;
}

/**
 * Canonical "any non-Hero card on the board" target list (mirrors
 * The Yeeting / Coolness Overcharge), with Ralzish's extra filter:
 * skip Creatures summoned since the end of the controller's last
 * turn, and skip immovable cards.
 */
function collectTargets(engine, controllerIdx) {
  const gs = engine.gs;
  const cardDB = engine._getCardDB();
  const threshold = recencyThreshold(gs.players[controllerIdx], gs);
  const targets = [];
  const seen = new Set();

  for (const inst of engine.cardInstances) {
    if (inst.zone === 'hand' || inst.zone === 'discard' || inst.zone === 'deleted'
        || inst.zone === 'hero' || inst.zone === 'deck') continue;
    if (inst.counters?._gainedEffectOnly) continue;   // unsichtbarer Träger eines gewonnenen Heldeneffekts: keine Karte
    if (inst.counters?.immovable) continue;
    if (seen.has(inst.id)) continue;
    seen.add(inst.id);

    if (inst.zone === 'support') {
      if (engine.zaehltAlsHeld && engine.zaehltAlsHeld(inst)) continue;   // W79 (White Sacrificial Bull): zählt auch als Hero → kein „Nicht-Held"-Ziel
      if (engine.puppetVerwaist(inst)) continue;   // Puppet eines besiegten Heroes (Entscheidung 154)
      const sa = supportAbilityZiel(engine, inst);   // 25.10.: Ability in einer Support Zone = Ability-Stapel (ein Ziel, oberste Kopie)
      if (sa !== undefined) { if (sa) targets.push(sa); continue; }
      // "You cannot choose a Creature that was summoned since the end
      // of your last turn." Only applies to actual Creatures — Equip
      // Artifacts in a Support Zone are always choosable.
      const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
      const isCreature = !inst.counters?.treatAsEquip && cd && hasCardType(cd, 'Creature');
      if (isCreature && (inst.turnPlayed || 0) > threshold) continue;
      // W16f (H04-10): Adresse = Brettseite (eindeutige Ziel-ID, Klick auf das Brettfeld findet sie wieder).
      const seite = engine.physicalSide(inst);
      targets.push({ id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
        owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst });
    } else if (inst.zone === 'ability') {
      const slot = gs.players[inst.owner]?.abilityZones?.[inst.heroIdx]?.[inst.zoneSlot] || [];
      if (slot.length > 0 && slot[slot.length - 1] !== inst.name) continue;
      // Ein Stapel gleichnamiger Karten (Ability Lv 2/3) hat mehrere Instanzen im selben Platz: EIN Ziel je Stapel (eindeutige ID), und zwar die letzte (= oberste) Kopie — wie `supportAbilitySpitze`.
      const _abId = `ability-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`;
      const _abErst = targets.find(x => x.id === _abId);
      if (_abErst) { _abErst._cardInstance = inst; continue; }
      targets.push({ id: _abId, type: 'ability',
        owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst });
    } else if (inst.zone === 'permanent') {
      targets.push({ id: `perm-${inst.owner}-${inst.counters?.permId || inst.id}`, type: 'perm',
        owner: inst.owner, heroIdx: -1, cardName: inst.name, _cardInstance: inst });
    } else if (inst.zone === 'area') {
      // ★ v1054: JEDE Area der Zone ist ihr eigenes Ziel. Der frühere
      // Filter auf den obersten Eintrag stammt aus der Zeit, als eine
      // Seite nur eine Area halten konnte — seit „Spatial Crevice"
      // machte er die unteren unauswählbar, und die Wahl landete
      // stumm auf der obersten. Die ID trägt den Stapelplatz.
      const areaArr = gs.areaZones?.[inst.owner] || [];
      const stapelPlatz = areaArr.indexOf(inst.name);
      if (stapelPlatz < 0 || engine.areaUnentfernbar(inst)) continue;
      targets.push({ id: areaTargetId(inst.owner, stapelPlatz), type: 'area',
        owner: inst.owner, heroIdx: -1, cardName: inst.name, _cardInstance: inst });
    } else if (inst.zone === 'surprise') {
      // W17a (Al, 19.10.2026: any card on the board that is not a Hero - auch verdeckte Surprises): Client-ID einer Surprise-Zone wie _targeting-shared (v706); die alte equip-…-surprise-ID war unklickbar.
      targets.push({ id: `surprise-${inst.owner}-${inst.heroIdx}`, type: 'surprise',
        owner: inst.owner, heroIdx: inst.heroIdx, cardName: inst.name, _cardInstance: inst });
    } else if (inst.zone === 'coolnessStack') {
      const spitze = coolnessSpitzeZiel(engine, inst);   // W19a: Stack-Spitze an EINER Stelle (_targeting-shared)
      if (spitze) targets.push(spitze);
    }
  }
  return gruppiereZiele(targets);   // Darion: ein Ziel je Stapelplatz, die Rueckfrage nennt alle Karten darin (auch Cloak of Edge)
}

/**
 * Teilmenge von `collectTargets`, an der eine Zerstoerung auch wirklich
 * ankommt — `actionDestroyCard` prallt bei Karten des Spielers unter
 * `gs.firstTurnProtectedPlayer` mit `destroy_blocked` ab.
 *
 * ALS RULING (8.8.), ausdruecklich: der MENSCH bekommt weiterhin die
 * VOLLSTAENDIGE Zielliste. Er darf ein unzerstoerbares Ziel waehlen und
 * damit schlicht einen Fehler machen — das ist Spielerentscheidung, nicht
 * Aufgabe der Engine. Diese Einschraenkung dient allein dem Piloten, der
 * sonst den Effekt anfaengt, um im Ziel-Picker abzubrechen.
 */
function destroyableTargets(engine, controllerIdx) {
  // ★ Spielgestalter-Entscheidung 16.11.2026: ÜBERHOLT — auch die Karten des Erste-Runden-Geschuetzten sind waehlbar; die Zerstoerung verpufft (`actionDestroyCard`: `destroy_blocked`).
  return collectTargets(engine, controllerIdx);
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  activeIn: ['hero'],
  heroEffect: true,
  // Keep ONLY the onTurnEnd recency bookkeeping firing through
  // Frozen / Stunned / Negated — no power granted (the server still
  // blocks activating the effect while CC'd).
  bypassStatusFilter: true,

  // ── CPU / MCTS state valuation ───────────────────────────────────
  // Ralzish's "send any non-Hero board card to the discard pile" is
  // gated on EXACTLY 2 Creatures in his Support Zones. We make the
  // MCTS evaluator treat that board STATE as enormously desirable —
  // close to the value of killing an enemy Hero (the evaluator's
  // discrete hero-kill swing is ±500) — and grade the off-peak
  // counts so the score strictly climbs as Ralzish approaches 2.
  //
  // This is intentionally a pure `evaluateState` term (read generically
  // by the engine's per-instance `cpuMeta.cpuInstBonus` loop — no card
  // name hard-coded in the CPU brain, no action heuristic). MCTS then
  // discovers the behaviour on its own: when it expands a "summon a
  // Creature" move, the child state where the Creature landed in
  // Ralzish's Support Zone (0→1, 1→2) scores higher than landing it
  // elsewhere, so the search prefers it; and 2→3 scores far LOWER than
  // 2 (Ralzish loses the effect), so MCTS protects the exact-2 state
  // and won't over-summon onto him. The bonus is scoped to Ralzish's
  // OWN Support Zone count (`inst.heroIdx`), so summoning onto a
  // different Hero never perturbs it — the CPU stays free to develop
  // the rest of its board normally.
  //
  // Symmetry is automatic: the eval subtracts this for an opponent's
  // Ralzish, so the CPU also values denying / breaking the opponent's
  // exact-2 state.
  cpuMeta: {
    cpuInstBonus(engine, inst, ownerIdx) {
      // Only the live Ralzish Hero instance contributes.
      if (!inst || inst.zone !== 'hero') return 0;
      const hero = engine.gs.players?.[ownerIdx]?.heroes?.[inst.heroIdx];
      if (!hero?.name || hero.hp <= 0) return 0;

      const n = creaturesInSupport(engine, ownerIdx, inst.heroIdx);
      // Peak at exactly 2 (effect online) ≈ a hero kill. Graded so the
      // MCTS gradient points monotonically toward 2 from below, and
      // drops off a cliff past it so over-summoning is self-punishing.
      switch (n) {
        case 2:  return 450;   // effect ONLINE — almost a hero kill
        case 1:  return 150;   // one summon away — strong pull to finish
        case 3:  return 50;    // overshot: effect OFFLINE, far below 2
        default: return 0;     // 0, or 4+ (badly overshot)
      }
    },
  },

  /**
   * CPU-Gate (Als Vorgabe 8.8.: „die CPU soll WISSEN, dass nur eigene
   * Ziele legal waeren, und den Effekt nicht anfangen, um dann
   * abzubrechen").
   *
   * `canActivateHeroEffect` fragt nur, ob ueberhaupt ein Ziel existiert —
   * und eigene Karten sind immer waehlbar. Unter dem Spielstart-Schutz
   * (oder bei leerem Gegnerbrett) blieben fuer die CPU also nur Ziele
   * uebrig, die entweder ihr selbst gehoeren oder an denen die
   * Zerstoerung abprallt; der Pilot lief an, um im Ziel-Picker
   * abzubrechen. Ralzish soll fuer die CPU eine Abriss-Birne gegen den
   * GEGNER sein; das eigene Brett einzureissen bewertet niemand.
   *
   * Bewusst NUR CPU-seitig, an zwei Stellen zugleich: der Mensch behaelt
   * die vollstaendige Zielliste (auch unzerstoerbare Ziele — er darf
   * einen Fehler machen) UND darf sein eigenes Brett gezielt abraeumen.
   * Wird in `activateHeroEffects` VOR Gate und Kartenreveal ausgewertet
   * — es entsteht also gar kein Anlauf.
   */
  cpuShouldUseHeroEffect(engine, pi) {
    try {
      const opp = engine.opponentOf(pi);
      return destroyableTargets(engine, pi).some(t => t.owner === opp);
    } catch { return true; }
  },

  /**
   * Gate: exactly 2 Creatures in Ralzish's Support Zones AND at least
   * one legal (non-Hero, non-recent-Creature) board target exists.
   * "Once per turn" is handled by the hero-effect HOPT upstream.
   */
  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const hero = ctx.attachedHero;
    if (!hero?.name || hero.hp <= 0) return false;
    // Styx 28.9.: Ralzishs Zonen auf seiner Brettseite.
    if (creaturesInSupport(engine, ctx.cardHeroOwner ?? pi, heroIdx) !== 2) return false;
    return collectTargets(engine, pi).length > 0;
  },

  /**
   * Pick any non-Hero card on the board (minus recently-summoned
   * Creatures) and send it to the discard pile. Returns false on a
   * no-pick cancel so the once-per-turn isn't burned.
   */
  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    // Styx 28.9.: Ralzish und seine Zonen auf der Brettseite `feld`.
    const feld = ctx.cardHeroOwner ?? pi;

    // Re-verify the activation condition (state can shift between the
    // availability check and resolution).
    if (creaturesInSupport(engine, feld, heroIdx) !== 2) return false;

    const targets = collectTargets(engine, pi);
    if (targets.length === 0) return false;

    const pick = await engine.promptEffectTarget(pi, targets, {
      title: CARD_NAME,
      description: 'Send any non-Hero card on the board to the discard pile. (Creatures summoned since the end of your last turn cannot be chosen.)',
      confirmLabel: '🧱 Break!',
      confirmClass: 'btn-danger',
      cancellable: true,
      exclusiveTypes: true,
      maxPerType: { equip: 1, ability: 1, perm: 1, area: 1, surprise: 1, coolnessStackTop: 1 },
      // Einfachauswahl auch ausdruecklich deklariert (v940): die Karte
      // liest nur `pick[0]`, und `exclusiveTypes` + `maxPerType: 1`
      // begrenzen zwar faktisch schon auf eine Karte — `maxTotal` ist
      // aber die Stelle, an der der Waechter `check-single-target`
      // nachsieht.
      maxTotal: 1,
    });
    if (!pick || pick.length === 0) return false; // cancelled — keep HOPT

    const sel = targets.find(t => t.id === pick[0]);
    if (!sel) return false;
    const targetInst = sel._cardInstance;

    if (targetInst?.counters?.immovable) {
      engine.log('ralzish_blocked', { card: sel.cardName, reason: 'immovable' });
      return false;
    }

    // ── Ram + explosion: Ralzish (the Wall Breaker) charges the
    //    target's zone, then it shatters. Mirrors Coolness Overcharge.
    const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
    if (hero?.name && hero.hp > 0) {
      const isStack = sel.type === 'coolnessStackTop';
      const ramTarget = isStack
        ? { owner: sel.owner, heroIdx: -1, zoneSlot: -1, zoneType: 'coolnessStack' }
        : { owner: targetInst.zone === 'support' ? engine.physicalSide(targetInst) : targetInst.owner, heroIdx: targetInst.heroIdx, zoneSlot: targetInst.zoneSlot, zoneType: targetInst.zone };   // W16f: Brettseite für die Animation

      const ramEvent = {
        sourceOwner: feld, sourceHeroIdx: heroIdx,
        targetOwner: ramTarget.owner,
        targetHeroIdx: ramTarget.heroIdx >= 0 ? ramTarget.heroIdx : 0,
        cardName: hero.name, duration: 1200,
      };
      if (ramTarget.zoneType === 'ability') {
        ramEvent.targetZoneType = 'ability';
        ramEvent.targetZoneSlot = ramTarget.zoneSlot;
      } else if (ramTarget.zoneType === 'permanent') {
        ramEvent.targetZoneType = 'permanent';
        ramEvent.targetPermId = targetInst.counters?.permId || targetInst.id;
      } else if (ramTarget.zoneType === 'area') {
        ramEvent.targetZoneType = 'area';
      } else if (ramTarget.zoneType === 'coolnessStack') {
        ramEvent.targetZoneType = 'coolnessStack';
      } else if (ramTarget.zoneSlot >= 0) {
        ramEvent.targetZoneSlot = ramTarget.zoneSlot;
      }
      engine._broadcastEvent('play_ram_animation', ramEvent);
      await engine._delay(300);

      const explEvent = { type: 'explosion', owner: ramTarget.owner };
      if (ramTarget.zoneType === 'ability') {
        explEvent.heroIdx = ramTarget.heroIdx;
        explEvent.zoneSlot = ramTarget.zoneSlot;
        explEvent.zoneType = 'ability';
      } else if (ramTarget.zoneType === 'permanent') {
        explEvent.heroIdx = 0;
        explEvent.zoneSlot = -1;
        explEvent.zoneType = 'permanent';
        explEvent.permId = targetInst.counters?.permId || targetInst.id;
      } else if (ramTarget.zoneType === 'area') {
        explEvent.heroIdx = -1;
        explEvent.zoneSlot = -1;
        explEvent.zoneType = 'area';
      } else if (ramTarget.zoneType === 'coolnessStack') {
        explEvent.heroIdx = -1;
        explEvent.zoneSlot = -1;
        explEvent.zoneType = 'coolnessStack';
      } else if (ramTarget.heroIdx >= 0) {
        explEvent.heroIdx = ramTarget.heroIdx;
        explEvent.zoneSlot = ramTarget.zoneSlot >= 0 ? ramTarget.zoneSlot : -1;
      }
      engine._broadcastEvent('play_zone_animation', explEvent);
      await engine._delay(200);
    }

    const source = { name: CARD_NAME, owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers
    if (sel.type === 'coolnessStackTop') {
      await engine.actionPopCoolnessStackTo(sel.owner, 'discard', { source: CARD_NAME });
    } else if (targetInst) {
      if (sel.type === 'area') {
        // Area protection window (Wowhalla etc.) — same as The Yeeting.
        const negated = await engine.tryAreaProtection(targetInst, source, pi);
        if (negated) {
          engine.log('ralzish_negated_by_area', { card: sel.cardName });
          engine.sync();
          return true; // committed — claim the once-per-turn
        }
      }
      // KEIN eigener play_pile_transfer mehr: `actionDestroyCard`
      // sendet den zonenverankerten Flug selbst — und zwar erst NACH
      // allen Abbruchpfaden (Immunität, Gate, Monias Schutz). Der
      // frühere Broadcast HIER lief davor und erzeugte damit zwei
      // Probleme zugleich: einen Doppelflug im Normalfall und eine
      // Animation für eine Zerstörung, die anschließend abgewehrt
      // wurde. Eigene Leichen-Animationen laufen über
      // `{ skipPileTransfer: true }` (siehe Brackle).
      await engine.actionDestroyCard(source, targetInst);
    }

    engine.log('ralzish_wall_break', {
      player: gs.players[pi]?.username,
      destroyed: sel.cardName, zone: sel.type,
    });
    engine.sync();
    return true;
  },
};
