const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  CARD EFFECT: "Gigantisaur Chimera"
//  Creature (Normal, Lv3, Summoning Magic) — Gigantisaurs
//  HP 900, secret_rare
//
//  ① UNIQUENESS — shared archetype rule.
//
//  ② TRIBUTE SUMMON — can only be summoned by
//    sending 3 different-named "Gigantisaur"
//    Creatures from your hand to the discard
//    pile. Summoning is an additional Action
//    (`inherentAction: true`), BUT the summoning
//    player's turn ends immediately afterwards
//    via `engine.advanceToPhase(pi, 5)`.
//
//  ③ ACTIVE (HOPT) — once per turn, choose any
//    target and deal damage equal to 100 × the
//    number of different "Gigantisaur" Creature
//    names in your discard pile.
// ═══════════════════════════════════════════

const { zugendeNachBeschwoerung } = require('./_zugende-shared');
const {
  gigantisaursCanSummon, isGigantisaurCreature,
  countDistinctGigantisaursInPile,
} = require('./_gigantisaurs-shared');

const CARD_NAME = 'Gigantisaur Chimera';
const HOPT_KEY = 'chimera-blast';
const DMG_PER_NAME = 100;

/**
 * How many DISTINCT Gigantisaur Creature names are AVAILABLE to be
 * sent to the discard pile to pay Chimera's cost? The in-flight
 * Chimera (the one being summoned) doesn't count — it's moving from
 * hand to support, not to the discard pile. A sibling Chimera in
 * another hand slot IS countable (different physical card, same
 * name).
 *
 * Optional `excludeHandIdx` pins the in-flight slot when known
 * (chain-summon path via Raptoren). When omitted (the standard
 * `canSummon` gate, which fires BEFORE `_resolvingCard` is set),
 * we approximate: if the hand holds exactly one Chimera, that one
 * is the in-flight copy — subtract Chimera from the distinct-name
 * count.
 */
function _availableDistinctGigantisaurNames(ps, engine, excludeHandIdx = -1) {
  const seenByIdx = new Map(); // name → count (excluding the in-flight slot)
  for (let i = 0; i < (ps.hand || []).length; i++) {
    if (i === excludeHandIdx) continue;
    const cn = ps.hand[i];
    if (!isGigantisaurCreature(cn, engine)) continue;
    seenByIdx.set(cn, (seenByIdx.get(cn) || 0) + 1);
  }
  if (excludeHandIdx >= 0) return seenByIdx.size;
  // canSummon-time approximation: subtract Chimera if it's only
  // present once (= the in-flight copy).
  const chimeraCount = (ps.hand || []).filter(cn => cn === CARD_NAME).length;
  let count = seenByIdx.size;
  if (chimeraCount <= 1 && seenByIdx.has(CARD_NAME) && !ps._spielfrageNichtAusHand) count -= 1;   // aus Crestinas Vorrat: die Handkopie ist eine andere
  return count;
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  bypassStatusFilterOnPlay: true,   // „immediately ends your turn" ist Teil der Beschwörung, kein Effekt der liegenden Creature (The Creepy Clown of Heaven)
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'dino_bite' }, impactMs: 260,
  },

  activeIn: ['support'],
  // Free additional Action — the summon itself doesn't consume the
  // host's action slot. The post-summon advanceToPhase(END) is what
  // limits the play, not an action gate.
  inherentAction: true,

  cpuMeta: {
    /**
     * Massive eval bonus while Chimera is on the board. Game-defining
     * body + once-per-turn N×100 blast off the discard pile — easily
     * outweighs the 3 hand-card discard cost (typical Lv≤3 Gigantisaurs
     * are ~30–60 in hand value, so 3 discards ≈ -150). +300 here keeps
     * the summon a clearly positive play whenever the cost is payable.
     */
    cpuInstBonus(engine, inst /*, ownerIdx */) {
      if (inst.zone !== 'support') return 0;
      if (inst.faceDown) return 0;
      return 300;
    },

    /**
     * Chimera's onPlay force-ends the controller's turn, so the CPU
     * must defer its summon until every OTHER viable play has been
     * exhausted. The `fireAdditionalActions` loop's two-pass hand
     * ordering respects this flag — non-deferred cards fire first,
     * Chimera only gets considered once nothing else is left to do.
     */
    cpuDeferUntilLast: true,
  },

  /**
   * Layered canSummon: standard per-Hero archetype gate PLUS the
   * cost gate (≥3 distinct Gigantisaur names in hand). Chimera in
   * hand counts toward the 3-different cost only if a SECOND copy
   * is present — the in-flight Chimera being summoned isn't itself
   * being "sent to the discard pile" by the cost.
   */
  canSummon(ctx) {
    if (!gigantisaursCanSummon(ctx)) return false;
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    return _availableDistinctGigantisaurNames(ps, engine) >= 3;
  },

  /**
   * Pay the 3-different-name discard cost. Iterative `forceDiscard-
   * Cancellable` prompts — same pattern as Pteranos's distinct-name
   * draw, but mandatory (3 picks; cancel any of them = refuse summon).
   */
  // ★ W4b (Al, Welle 4): der Abwurf der drei Gigantisaurs ist ein KOSTENPUNKT der Beschwörung und wird VOR dem Reaktionsfenster bezahlt (`paySummonCost`,
  // Engine `_payCreatureSummonCost`); wird die Beschwörung danach komplett negiert (Off Duty …), bleibt er bezahlt.
  // `beforeSummon` zahlt nur noch, wenn `paySummonCost` nicht lief (Effekt-Beschwörungen u. ä.; `ctx._summonKosten` fehlt).
  paySummonCost: async (ctx) => {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;

    // When the in-flight Chimera is still physically in hand (chain-
    // summon paths like Raptoren's that defer the splice until after
    // a successful summon — see gigantisaur-raptoren.js), exclude
    // that slot so the player can't pay for the summon by discarding
    // the Chimera they're trying to summon. `_resolvingCard` is the
    // standard engine signal for "this hand slot is the in-flight
    // copy."
    const resolvingIdx = (() => {
      if (!ps._resolvingCard || ps._resolvingCard.name !== CARD_NAME) return -1;
      const { name, nth } = ps._resolvingCard;
      let count = 0;
      for (let i = 0; i < (ps.hand || []).length; i++) {
        if (ps.hand[i] === name) {
          count++;
          if (count === nth) return i;
        }
      }
      return -1;
    })();

    if (_availableDistinctGigantisaurNames(ps, engine, resolvingIdx) < 3) return false;

    // Destination zone Chimera is about to land on — populated by
    // doPlayCreature (see server.js) before beforeSummon runs. Used
    // for the gore-bite animation site so each tribute reads as
    // being devoured by the incoming Chimera in its arrival slot.
    // Falls back to slot 0 / heroIdx in case the request flag isn't
    // set (defensive — every drag-drop path stamps it).
    // Styx 28.9.: geliehene Helden der Gegenspalte — die Marke gilt nur,
    // wenn auch die physische Seite (`heroOwner`, fehlt → pi) passt.
    const heroOwner = (isSeat(engine, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;
    const req = ps._requestedNormalSummonSlot;
    const destSlot = (req?.heroIdx === ctx.cardHeroIdx
      && ((isSeat(engine, req.heroOwner)) ? req.heroOwner : pi) === heroOwner
      ? req.slotIdx
      : 0);

    // All 3 tribute discards land in one forced-discard batch so any
    // on-discard reactors (Glass of Marbles, Skull Necklace) wait
    // until every tribute is in the pile before resolving — matches
    // the engine-wide "discards first, reactors after" ordering.
    return await engine.withDiscardBatch(pi, { source: CARD_NAME }, async () => {
      // ★ Abbruchregel (CARD_API „Auftritt/Kosten erst nach dem Commit"): erst ALLE drei Wahlen treffen (jede abbrechbar), dann erst abwerfen —
      // vorher blieben bei „Back" in der 2./3. Wahl die schon abgeworfenen Gigantisaurs in der Ablage, ohne dass Chimera kam.
      const discardedNames = new Set();
      const picks = [];   // { name, handIndex } — Handindizes gelten, solange noch nichts abgeworfen ist
      while (picks.length < 3) {
        const eligibleIndices = [];
        // ★ W77b (Al: „Eine Karte selbst zählt NIE als legales Abwurf-Material für ihre eigenen Kosten"): der Platz der aufzulösenden Chimera wird JE WAHL neu bestimmt —
        // `resolvingIdx` (oben, einmal) wird nach dem ersten Tribut falsch (die Hand rückt zusammen) und ließ die Chimera als 2./3. Tribut sich selbst abwerfen.
        const ohneAufl = new Set(engine._handIndizesOhneAufloesende(ps));
        for (let i = 0; i < (ps.hand || []).length; i++) {
          if (!ohneAufl.has(i)) continue;
          const cn = ps.hand[i];
          if (!isGigantisaurCreature(cn, engine)) continue;
          if (discardedNames.has(cn)) continue;
          eligibleIndices.push(i);
        }
        if (eligibleIndices.length === 0) return false;

        const remaining = 3 - picks.length;
        const result = await engine.promptGeneric(pi, {
          type: 'forceDiscardCancellable',
          title: CARD_NAME,
          description: `Send ${remaining} more different-named Gigantisaur Creature${remaining === 1 ? '' : 's'} to the discard pile to summon Gigantisaur Chimera.`,
          instruction: 'Click a highlighted Gigantisaur in your hand.',
          eligibleIndices,
          cancellable: true,
          cancelLabel: 'Back',
        });
        if (!result || result.cancelled || result.cardName == null) return false;

        // ★ W74c: Boris darf auch diese Abwurf-KOSTEN der Beschwörung („sending 3 Gigantisaur … to the discard pile") ignorieren — einmal nach der ersten
        // Wahl, vor dem ersten Abwurf. Feste Kosten: Verzicht = die Beschwörung gilt als bezahlt, alle Karten bleiben auf der Hand.
        if (picks.length === 0 && await engine.borisVerzicht(pi, 3, { source: CARD_NAME })) return true;

        picks.push({ name: result.cardName, handIndex: result.handIndex });
        discardedNames.add(result.cardName);
      }

      // Alle drei Wahlen stehen: jetzt zahlen (absteigende Handindizes, damit die übrigen Indizes gültig bleiben).
      picks.sort((a, b) => (b.handIndex ?? -1) - (a.handIndex ?? -1));
      for (const pick of picks) {
        const ok = await engine.actionDiscardHandCard(pi, pick.name, pick.handIndex, {
          source: CARD_NAME,
        });
        if (!ok) return false;

        // Bloodier dino-bite on the Chimera's arrival zone — same
        // jaw visual Spinor / Trex use, but in gore mode (deeper
        // crimson, denser splatter, DEVOUR! roar, blood drips).
        // Fires per discarded tribute so the player sees three
        // distinct chomps, ramping the brutality of the summon.
        engine._broadcastEvent('play_zone_animation', {
          type: 'dino_bite',
          owner: heroOwner,
          heroIdx: ctx.cardHeroIdx,
          zoneSlot: destSlot,
          damage: 400,
          gore: true,
        });
        await engine._delay(420);
      }
      return true;
    });
  },

  beforeSummon: async (ctx) => (ctx._summonKosten ? true : (await module.exports.paySummonCost(ctx)) !== false),

  hooks: {
    /**
     * Post-summon turn end. Filter to THIS Chimera's own summon
     * (sibling Chimera onPlay fires would otherwise re-end the turn
     * needlessly). The advance is async — let it run in the same
     * tick as Cooldin / Tengu Windstorm, both established prior art
     * for in-effect turn-end via `advanceToPhase(pi, 5)`.
     */
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card.id) return;
      if (ctx.cardZone !== 'support') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      if (gs.result) return; // game already over

      // Brief beat so the summon's onPlay visuals settle before the
      // turn-end housekeeping begins.
      await engine._delay(300);

      engine.log('chimera_force_end_turn', {
        player: ps.username, turn: gs.turn,
      });

      const phase = gs.currentPhase;
      if (phase >= 2 && phase <= 4) {
        await zugendeNachBeschwoerung(engine, pi, 'Gigantisaur Chimera');
      }
    },
  },

  creatureEffect: true,
  requiresTarget: true,   // Zielwahl-Effekt: Blinded sperrt ihn (siehe _hooks.js / getActivatableCreatures)

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const hoptKey = `${HOPT_KEY}:${ctx.card?.id ?? 'inst'}`;
    if (!ctx._borrowedUse && gs.hoptUsed?.[hoptKey] === gs.turn) return false;   // W12 (Q5): geliehene Verwendung ignoriert das Einmal-Limit
    const ps = gs.players[pi];
    if (!ps) return false;
    // Effect is meaningless with 0 distinct Gigantisaurs in discard.
    const { count } = countDistinctGigantisaursInPile(ps.discardPile, engine);
    return count > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;

    const { count } = countDistinctGigantisaursInPile(ps.discardPile, engine);
    if (count <= 0) return false;
    const damage = DMG_PER_NAME * count;

    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      title: CARD_NAME,
      description: `Deal ${damage} damage (${count} different Gigantisaurs × ${DMG_PER_NAME}) to a target.`,
      confirmLabel: `🦖 Crunch! (${damage})`,
      confirmClass: 'btn-danger',
      cancellable: true,
    });
    if (!target) return false;

    if (!ctx._borrowedUse) {   // W13 (Al, Rueckfrage 9): geliehene Verwendung verbraucht den Stempel NICHT
      if (!gs.hoptUsed) gs.hoptUsed = {};
      const hoptKey = `${HOPT_KEY}:${ctx.card?.id ?? 'inst'}`;
      gs.hoptUsed[hoptKey] = gs.turn;
    }

    const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
    // Chimera's signature chomp — `dino_bite` in gore mode (deeper
    // crimson, darker jaws, denser splatter, blood drips, DEVOUR! roar).
    // `damage` is forwarded as-is so the jaw size still scales with the
    // blast magnitude on top of the gore bump.
    // Optik (app-fx-72.jsx, `chimera_crunch`): ein großer Biss von oben und unten (Flammen am Oberkiefer, Gift am Unterkiefer, Blitz zwischen den Zähnen), Biss bei 400 ms.
    engine._broadcastEvent('play_zone_animation', {
      type: 'chimera_crunch', owner: target.owner,
      heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
      damage, duration: 1100,
    });
    // Spinor's bite waits ~420ms for jaws to drop and snap before the
    // damage number pops — match that beat so the visual lands with
    // the actual HP change instead of fizzling out behind it.
    await engine._delay(420);

    const dmgSource = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx };
    if (target.type === 'hero') {
      const h = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (h && h.hp > 0) {
        await engine.actionDealDamage(dmgSource, h, damage, 'creature');
      }
    } else if (target.cardInstance) {
      await engine.actionDealCreatureDamage(
        dmgSource, target.cardInstance, damage, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
    }

    engine.log('chimera_blast', {
      player: ps.username, target: target.cardName,
      distinct: count, damage,
    });
    engine.sync();
    return true;
  },
};
