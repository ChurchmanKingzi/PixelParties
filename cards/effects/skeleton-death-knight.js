// ═══════════════════════════════════════════
//  CARD EFFECT: "Skeleton Death Knight"
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  You may once per turn choose a target your opponent controls.
//  That target cannot perform an Action, or, if it is a Creature,
//  its effects are negated until the end of your opponent's next
//  turn. This counts as a negative status effect.
//
//  Flavor: presented to the player as a "Silence" — the confirm
//  label, the badge tooltip, and the dark-green diagonal-cut
//  animation all use that wording. Mechanically still routes through
//  the engine's existing `bound` (heroes) and `negated` (creatures)
//  primitives — purely a cosmetic skin keyed on the
//  `source = "Skeleton Death Knight"` tag (heroes) and
//  `inst.counters._dkSilenced` flag (creatures) that StatusBadges
//  reads.
//
//  Mapping:
//    • Hero target   → `bound` status. Default expiry = end of bearer's
//      controller's turn = end of opp's next turn.
//    • Creature target → `actionNegateCreature` with expiresAtTurn =
//      gs.turn + 2 / expiresForPlayer = caster (Necromancy pattern).
//      Expires at start of caster's next turn = right after end of
//      opp's next turn.
//
//  Re-application protection: when bound (hero) or negated-buff
//  (creature) naturally expires, the engine grants post-cleanse
//  immunity automatically — `bound` is now in `CC_STATUSES` and
//  creature negation buffs carry `grantsCcImmuneOnExpire`. Death
//  Knight can't re-target the same victim on the very next turn.
// ═══════════════════════════════════════════

const CARD_NAME = 'Skeleton Death Knight';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'silence_cut' }, impactMs: 260,
  },

  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  // CPU: gratis und ohne Nachteil; „kann nicht handeln" sieht die Sofortbewertung kaum. Das Ziel sucht weiter die Zielwahl aus.
  cpuMeta: { alwaysCommit: true },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (ctx._infighting) return true;   // Infighting: die Ziele (andere Creatures des Besitzers) prüft die Karte „Infighting" selbst
    const oi = engine.opponentOf(pi);
    const oppPs = engine.gs.players[oi];
    if (!oppPs) return false;

    // Any opp hero alive + not already bound + not post-cleanse immune?
    // Kontrolle statt Seite (Styx 28.9.)
    if (engine.gegnerZielWaehlbar(ctx, ['hero'], t => { const s = engine.gs.players[t.owner].heroes[t.heroIdx].statuses; return !s?.bound && !s?.immune; })) return true;   // Jack nach einem Kill zählt nicht
    // Any opp creature able to receive negated?
    for (const inst of engine.cardInstances) {
      if (inst.zone !== 'support') continue;
      if ((inst.controller ?? inst.owner) !== oi) continue;
      if (inst.counters?.negated) continue;
      if (inst.counters?.cc_immune) continue;
      // Targeting-side gate — omni-immune Creatures stay in the
      // activation pool. The Negate application fizzles in resolve.
      if (engine.canTargetForStatus(inst, 'negated')) return true;
    }
    return false;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;

    const target = await ctx.promptDamageTarget({
      side: 'enemy',
      types: ['hero', 'creature'],
      damageType: 'status', dealsDamage: false,   // kein Schaden: Bamboo Shield & Co. werden nicht gefragt
      title: CARD_NAME,
        // Statusangabe fuer den LERNKANAL (Als Vorgabe 9.8.): diese Karte
        // traegt Schaden UND Status. Das Ziel-Gate filtert deshalb NICHT —
        // `classifyTargetTags` stempelt stattdessen `stat:sticks` bzw.
        // `stat:blocked`, damit `targetPriors` je Karte lernt, wie stark
        // das Haften die Schadens-Rangfolge verschiebt.
        appliesStatus: 'bound',
      description: 'Choose a target your opponent controls. Until the end of their next turn, that Hero cannot perform Actions; a Creature has its effects negated instead.',
      confirmLabel: '🤐 Silence!',
      confirmClass: 'btn-warning',
      cancellable: true,
      condition: (t) => {
        if (t.type === 'hero') {
          const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
          if (!h || h.hp <= 0) return false;
          if (h.statuses?.bound) return false;
          if (h.statuses?.immune) return false;
          return true;
        }
        if (t.type === 'creature' || t.type === 'equip') {
          const inst = engine.zielKreatur(t);
          if (!inst) return false;
          if (inst.counters?.negated) return false;
          if (inst.counters?.cc_immune) return false;
          // Targeting-side gate — omni-immune Creatures stay selectable.
          return engine.canTargetForStatus(inst, 'negated');
        }
        return false;
      },
    });
    if (!target) return false;

    // Dark-green diagonal slash animation on the target zone — fires
    // for both branches before the status lands so the cut visually
    // causes the silence.
    engine._broadcastEvent('play_zone_animation', {
      type: 'silence_cut',
      owner: target.owner,
      heroIdx: target.heroIdx,
      zoneSlot: target.type === 'hero' ? -1 : target.slotIdx,
    });
    await engine._delay(200);

    if (target.type === 'hero') {
      // `source: CARD_NAME` is what the StatusBadges renderer keys on
      // to display the "Silenced" variant of the bound badge. The
      // mechanical effect (cannot act) is identical to bound.
      await engine.addHeroStatus(target.owner, target.heroIdx, 'bound', {
        appliedBy: pi,
        source: CARD_NAME,
        ...(gs.activePlayer === pi ? {} : { duration: 2 }),   // im Zug des Gegners benutzt: sein NÄCHSTER Zug ist erst der übernächste
      });
      engine.log('skeleton_death_knight_silence', {
        player: gs.players[pi]?.username,
        target: target.cardName,
      });
    } else {
      const inst = engine.zielKreatur(target);
      if (inst) {
        // W16c (A05-20): Schutzkarten (Winged Skeleton: "chosen by an opponent's card") lesen `beforeCreatureAffected` (wie Grunge Harpyformer).
        const hookCtx = {
          creature: inst, effectType: 'status', statusName: 'negated',
          source: { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx },
          cancelled: false, _skipReactionCheck: true,
        };
        await engine.runHooks('beforeCreatureAffected', hookCtx);
        if (hookCtx.cancelled) { engine.sync(); return true; }
        const buffKey = 'skeleton_death_knight_negated';
        const vorher = inst.counters?.buffs?.[buffKey];
        await engine.actionNegateCreature(inst, CARD_NAME, {
          gwSourceOwner: pi,   // W17b: eigene Kosten – Golden Wings schützt nur gegen den Gegner
          sourceOwner: pi,     // Engine-direkt (1.12.2026): Seite der Quelle — Sparkfly Attendant, Board of Kings, Negations-Wächter
          expiresAtTurn: gs.turn + (gs.activePlayer === pi ? 2 : 3),   // Beginn meines Zuges nach dem nächsten Gegnerzug
          expiresForPlayer: pi,
          cleansable: true, heldStatus: 'bound',   // „This counts as a negative status effect."
        });
        // Stamp the "Silenced" cosmetic marker. The StatusBadges
        // renderer checks for `c._dkSilenced` and renders the
        // Silenced variant of the negated badge. The marker is
        // cleaned up alongside the negated counter when the buff
        // expires — extending the buff's `clearCountersOnExpire`
        // list with `_dkSilenced` makes the engine's expiry path
        // remove it automatically.
        // Engine-direkt (1.12.2026): nur, wenn die Negierung wirklich gehaftet hat (neuer Buff) — sonst trug eine geschützte Kreatur das Abzeichen ohne Wirkung.
        const buff = inst.counters?.buffs?.[buffKey];
        if (buff && buff !== vorher) {
          inst.counters._dkSilenced = 1;
          buff.clearCountersOnExpire = [...(buff.clearCountersOnExpire || []), '_dkSilenced'];
        }
        engine.log('skeleton_death_knight_silence', {
          player: gs.players[pi]?.username,
          target: inst.name,
        });
      }
    }
    engine.sync();
    return true;
  },
};
