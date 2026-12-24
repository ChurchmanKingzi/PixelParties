// ═══════════════════════════════════════════
//  CARD EFFECT: "Brackle, the Catapulting Turtle"
//  Hero — 400 HP, 60 ATK. Starting abilities:
//  Cannibalism × 2.
//
//  Hero Effect (once per turn):
//  Sacrifice a Creature you control that was NOT
//  summoned this turn → choose a target → deal
//  damage to it equal to the sacrificed Creature's
//  current HP, max 300. Treated as an Attack.
//
//  Implementation
//  ──────────────
//  • `heroEffect: true` + standard `onHeroEffect`
//    contract. The engine auto-stamps the per-hero
//    HOPT on truthy return (see `doActivateHeroEffect`
//    in `server.js` ~L5582). Returning false at any
//    cancel point refunds the slot for the turn.
//
//  • Sacrifice candidate filter: own-side, in
//    support, face-up, NOT summoned this turn
//    (`inst.turnPlayed !== gs.turn`). The engine's
//    `getSacrificableCreatures` already handles
//    Cardinal Beast immunity / tokens / etc., so
//    we only add the per-turn summoning-sickness
//    layer on top. Note that `getSacrificableCreatures`
//    intentionally does NOT filter by summoning
//    sickness itself — the Brackle rule is a
//    card-specific overlay.
//
//  • Damage snapshot: read `currentHp` at the
//    moment the sacrifice is committed (after
//    the player confirms the target). Capped at
//    300 per text. Snapshot survives the subsequent
//    destroyCard so even if the sacrifice timing
//    is later than the damage, the amount stays
//    correct.
//
//  • "Treated as an Attack" → damage type `'attack'`.
//    Composes with attack-keyed hooks (Sacred Hammer,
//    Sun Sword burn rider, Smug Coin, Bear Rider's
//    stun-on-attack, …) the same way a Hero's
//    direct attack would. The 300 cap applies to
//    the BASE amount; attack-side modifiers compose
//    on top, mirroring how `hero.atk` interacts
//    with arrow / Hammer riders.
//
//  • Animation: the sacrificed Creature visually
//    moves on top of Brackle (phase 1 `play_ram_animation`
//    sourced from the Creature's support slot,
//    targeting Brackle's hero zone), THEN dashes
//    from Brackle to the chosen target (phase 2,
//    sourced from Brackle's hero zone). `isSupportRamming`
//    on the client side hides the source slot's
//    card during phase 1, and `isRamming` hides
//    Brackle during phase 2 — visually selling
//    "Brackle picks up the Creature, then catapults
//    it". `cardName` on both broadcasts is the
//    SACRIFICED Creature's name so the same card
//    is what flies the full route. Same `play_ram_animation`
//    event "The Yeeting" uses for its dash.
//
//  • Das Opfer ist der Preis: es wird VOR dem Schuss bezahlt (`_opferBezahlen`). Wird es gerettet,
//    verpufft der Effekt (wie bei Occultism).
// ═══════════════════════════════════════════

const CARD_NAME = 'Brackle, the Catapulting Turtle';
const MAX_DAMAGE = 300;

// Catapult animation phases — driven by a single client event
// (`play_brackle_catapult`) that owns the full visual flow. The
// client interpolates ONE flying card across FIVE phases via three
// chained CSS animations (load → fire → discard-fly) with two
// `forwards`-filled gaps (hold on Brackle, impact at target) between
// them, so the Creature visibly LIFTS off its slot → LANDS on
// Brackle → HOLDS there for a beat → CATAPULTS to the target →
// IMPACTS while an explosion plays → FLIES from target to the
// discard pile. The source slot is hidden client-side for the entire
// window so the original render doesn't show through the flying
// overlay — and the client-side diff-detector that would otherwise
// animate the destroy's discard-flight from the source slot is
// pre-suppressed so it doesn't double-up.
const LOAD_MS    =  650;        // Creature slot → Brackle (zügig, aber mit Gewicht).
const HOLD_MS    =  200;        // Creature visibly parked on Brackle.
const FIRE_MS    =  200;        // Brackle → target (snappy release).
const IMPACT_MS  =  200;        // Creature parked at target while the
                                // explosion plays — sells the hit
                                // before the body flies to discard.
const DISCARD_MS =  350;        // Target → discard pile.

// Damage lands ~70% through the fire phase — early enough that the
// impact reads as "the catapulted Creature hit the target" before
// the fire keyframes resolve.
const DAMAGE_LAND_MS = LOAD_MS + HOLD_MS + Math.round(FIRE_MS * 0.7);
// Destroy lands at the end of the IMPACT phase — the Creature has
// finished its hit visual and is about to fly to discard. By doing
// the engine-side destroy here we make the client's pre-suppressed
// diff-detector see the discard-pile entry exactly when the visual
// flight begins (no early pop, no late ghost).
const DESTROY_AT_MS  = LOAD_MS + HOLD_MS + FIRE_MS + IMPACT_MS;
// The full animation runtime — server holds the resolve open until
// the discard-fly keyframes complete so the calling stack doesn't
// race ahead of the visual.
const ANIM_TOTAL_MS  = DESTROY_AT_MS + DISCARD_MS;

/** Sacrifice candidates: engine pool intersected with the per-turn
 *  summoning-sickness filter. Pure read, side-effect-free. */
function _eligibleSacrificeCandidates(engine, pi, ausser) {
  const turn = engine.gs.turn || 0;
  // Zentraler Opfer-Sammler: ohne unbesiegbare Leihgaben (Deepsea Succubus), mit Hand-Ersatz (Chosen Sacrifice).
  return engine._collectSacrificeCandidates(pi, { filter: c =>
    c.inst.turnPlayed !== turn && !(ausser && ausser.includes(c.inst.id)) }, null)
    .filter(c => !(ausser && ausser.includes(c.inst.id)));
}

/**
 * Das Opfer ist der PREIS und wird vor dem Treffer bezahlt. `false`: die Creature wurde gerettet (Barrier of Undying, Pythia …) — der Preis ist nicht bezahlt, der Effekt verpufft.
 * `skipPileTransfer`: der Katapultflug zeigt den Weg in die Ablage selbst.
 */
async function _opferBezahlen(engine, source, inst, ohneFlug) {
  await engine.runHooks('onCreatureSacrificed', {
    creature: inst, cardName: inst.name, owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, source, _skipReactionCheck: true,
  });
  if (inst.zone === 'hand') { engine.handErsatzAblegen(inst); return true; }
  delete engine.gs._opferFizzle;
  await engine.actionDestroyCard(source, inst, { isSacrifice: true, ...(ohneFlug ? { skipPileTransfer: true } : {}) });
  if (!engine.gs._opferFizzle) return true;
  engine.log('sacrifice_fizzle', { card: CARD_NAME, player: engine.gs.players[source.owner]?.username, reason: 'saved' });
  engine.sync();
  return false;
}

module.exports = {
  // W26a (Al, Welle 26): als Attack geltender Heldeneffekt ohne Karte — Stufen-Bedingungen ("level X or lower": Glass Wall, Test Flight, Future Tech Escape Device …) lesen die Quellstufe.
  // W32a (Al, 22.10.2026): „Zählt als Attack/Spell eines Helden = Ability-Level dieses Helden": die Quellstufe ist das FIGHTING-LEVEL Brackles (nicht mehr fix 0) — Engine: `_heldenEffektStufe`.
  treatedAsAttack: { ability: 'Fighting' },
  activeIn: ['hero'],
  heroEffect: true,
  // Rein schaedlich: eigene Kreatur opfern, um Schaden auszuteilen. Unter
  // dem Spielstart-Schutz nicht nutzbar (Als Ruling 8.8.) — sonst waere
  // das Opfer bezahlt und der Schaden verpufft.
  heroEffectHarmfulOnly: true,

  /**
   * Pre-gate. Engine's standard checks (Hero alive / not frozen /
   * not stunned / HOPT clear) run first; we layer the card-specific
   * "at least one Creature is sacrificable this turn" check on top.
   */
  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (engine.gs.players[pi] == null) return false;
    // ★ W34a (Al, 22.10.2026): ein Effekt, der als Attack zählt, unterliegt den Attack-Zählern und -Sperren (Berserk-Limit, Knife Throw, Rioting Village, Mirjam, Muras …) — `heroKannAngreifen`.
    if (!ctx._engine.heroKannAngreifen(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, ctx.cardOwner, { name: 'Brackle, the Catapulting Turtle' })) return false;

    return _eligibleSacrificeCandidates(engine, pi).length > 0;
  },

  /**
   * Per-card CPU brain — only for the SACRIFICE prompt. The damage
   * target picker uses `promptDamageTarget`, which routes through the
   * standard MCTS-driven `_getCpuTargetResponse` (already capable of
   * picking the best damage target). This hook handles the OTHER
   * prompt: which Creature to load into the catapult.
   *
   * Heuristic — pick the highest currentHp Creature among the
   * candidates, capped at MAX_DAMAGE. Extra HP beyond 350 is wasted
   * (capped damage), so a 500-HP and a 350-HP sacrifice score
   * identically. Falls back to the generic brain (returns undefined)
   * if the payload shape isn't recognisable.
   */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'target') return undefined;
    const { validTargets } = payload || {};
    if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
    // Sacrifice prompt: all valid targets are own-side equips with a
    // cardInstance. The damage-target prompt won't reach here — it
    // doesn't pass `title: CARD_NAME` so the `_getCpuTargetResponse`
    // lookup doesn't route to this hook.
    const own = validTargets.filter(t => t.type === 'equip' && t.cardInstance);
    if (own.length === 0) return undefined;
    const sorted = own.slice().sort((a, b) => {
      const aHp = Math.min(engine.creatureCurrentHp(a.cardInstance), MAX_DAMAGE);   // Z5: unversehrt = gedruckte HP
      const bHp = Math.min(engine.creatureCurrentHp(b.cardInstance), MAX_DAMAGE);
      return bHp - aHp;
    });
    return [sorted[0].id];
  },

  // W40a (Al, 22.10.2026, Punkt 3): `wdh` = Wiederholung durch Idej Sword - Kunagi — „Im Fall von Brackle wäre dafür ein zweites Opfer nötig": die Wiederholung verlangt ein WEITERES Opfer
  // (`wdh.ausser` = das Opfer des ersten Schlags ist nicht noch einmal wählbar); gibt es keins, findet sie nicht statt und kostet nichts.
  async onHeroEffect(ctx, wdh) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const brackleHeroIdx = ctx.cardHeroIdx;
    if (!ps) return false;

    // ── Pick loop ────────────────────────────────────────────────────────
    // Sacrifice + target picks live in a `while` loop so the target
    // prompt's "Back" button (cancel) returns to the sacrifice prompt
    // instead of aborting the whole Hero effect. Cancelling the
    // sacrifice prompt ends the effect entirely (HOPT refunded).
    let creatureInst;
    let baseDamage;
    let target;
    let negiert = false;
    while (true) {
      const candidates = _eligibleSacrificeCandidates(engine, pi, wdh && wdh.ausser);
      if (candidates.length === 0) return false;

      const sacTargets = candidates.map(c => c._fromHand ? {
        id: `hand-${c.inst.owner}-${(ps.hand || []).indexOf(c.cardName)}`,
        type: 'hand', owner: c.inst.owner, handIndex: (ps.hand || []).indexOf(c.cardName), heroIdx: -1, slotIdx: -1,
        cardName: c.cardName, cardInstance: c.inst,
        _meta: { maxHp: c.maxHp, level: c.level },   // stufe-ok: Kreatur
      } : ({
        id: `equip-${c.inst.owner}-${c.inst.heroIdx}-${c.inst.zoneSlot}`,
        type: 'equip',
        owner: c.inst.owner, heroIdx: c.inst.heroIdx, slotIdx: c.inst.zoneSlot,
        cardName: c.cardName, cardInstance: c.inst, istOpfer: true,
        _meta: { maxHp: c.maxHp, level: c.level },   // stufe-ok: Kreatur
      }));

      // Sacrifice picker — `autoConfirm: true` + `maxTotal: 1` commits
      // the click immediately, so there's no "Load!" confirm submenu
      // between selecting the Creature and the target picker. Click
      // the creature → straight into the target prompt.
      const sacPick = await engine.promptEffectTarget(pi, sacTargets, {
        title: CARD_NAME,
        description: 'Click one of your Creatures (not summoned this turn) to load into the catapult.',
        confirmLabel: '🐢 Load!',     // Unreached with autoConfirm, kept for clarity in headers.
        confirmClass: 'btn-warning',
        cancellable: true,
        exclusiveTypes: true,
        maxPerType: { equip: 1, hand: 1 },
        maxTotal: 1,
        minRequired: 1,
        autoConfirm: true,
        redSelect: true,
      });
      // Sacrifice prompt cancelled → end the effect, refund HOPT.
      if (!sacPick || sacPick.length === 0) return false;

      const sacSel = sacTargets.find(t => t.id === sacPick[0]);
      if (!sacSel?.cardInstance) return false;
      creatureInst = sacSel.cardInstance;

      // Defensive re-validate — eligibility filter ran at pick-time; an
      // interleaved effect could have moved / destroyed / sickness-flipped
      // the Creature between picker render and pick.
      if ((creatureInst.controller ?? creatureInst.owner) !== pi) continue;
      const ausHand = creatureInst.zone === 'hand';
      if (creatureInst.zone !== 'support' && !ausHand) continue;
      if (!ausHand && creatureInst.turnPlayed === gs.turn) continue;
      if (creatureInst.faceDown) continue;

      // Snapshot the damage amount NOW so subsequent damage application
      // doesn't read a stale value (defensive — nothing should mutate
      // currentHp between here and the actionDealDamage call, but the
      // snapshot is the contract value per the card text).
      // Z5: unversehrte Kreatur hat noch kein `currentHp` -> gedruckte HP (sonst 0 Schaden).
      baseDamage = Math.min(engine.creatureCurrentHp(creatureInst), MAX_DAMAGE);

      // ── Target picker — Cancel reads as "Back" (return to sac picker) ──
      // ★ W36a (Al, 22.10.2026): „Negierter Treffer: ja, definitiv" — wird der Treffer im Zielfenster NEGIERT (Invisibility Cloak, Schutzkarten …), ist der Effekt für die Runde verbraucht
      // (Einmal-Stempel bleibt, Rückgabe `true`), zählt als gespielte Attack (Muster Alice) und das Opfer (Kosten) bleibt bezahlt; ein „Back" des Spielers bleibt ein Abbruch.
      ({ target, negiert } = await engine.heldenEffektZielwahl(ctx, {
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage,
        title: CARD_NAME,
        description: `Choose a target to deal ${baseDamage} damage to (treated as an Attack).`,
        confirmLabel: `💥 Catapult! (${baseDamage})`,
        confirmClass: 'btn-danger',
        cancellable: true,
        // Override the default "Cancel" label — cancelling here goes
        // BACK to the sacrifice picker, doesn't abort the effect.
        cancelLabel: '↩ Back',
        // Das Opfer wird erst nach dem Schaden abgelegt, steht aber nicht
        // mehr zur Wahl (sonst Selbstbeschuss + doppelte Ablage, H01-heroes-17).
        condition: (t) => t.cardInstance?.id !== creatureInst.id,
        // Das Opfer bleibt auf dem Brett sichtbar, aber gesperrt und ROT markiert — kein Fehlklick auf die eigene Opfer-Kreatur.
        dimUnmetCondition: true,
        markUnmetRed: true,
      }));
      if (target || negiert) break;     // Have both a sacrifice AND a target (or a negated hit) — proceed.
      // Target prompt cancelled → loop back to sacrifice picker.
    }

    if (negiert) {
      // W36a: Treffer negiert — kein Katapultflug, kein Schaden; das Opfer ist als Kosten bezahlt, der Treffer zählt als Attack dieses Helden.
      const quelleNeg = { name: CARD_NAME, owner: pi, heroIdx: brackleHeroIdx,
        ...((ctx.cardHeroOwner ?? pi) !== pi ? { heroOwner: ctx.cardHeroOwner } : {}) };
      await engine.zaehleAlsArt('attack', { pi, heroIdx: brackleHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi, name: CARD_NAME });
      await _opferBezahlen(engine, quelleNeg, creatureInst, false);
      engine.log('brackle_catapult', { player: ps.username, hero: CARD_NAME, sacrificed: creatureInst.name, damage: baseDamage, negated: true });
      engine.sync();
      return true;
    }

    // ── Step 3: catapult animation (load → hold → fire) ─────────────────
    // Single broadcast event — the client owns the full multi-phase
    // visual via two chained CSS animations. The source slot is
    // hidden for the entire window via a dedicated `bracklSourceHidden`
    // set (separate from `isSupportRamming` so the two never collide).
    // `targetZoneSlot` is included for support-zone targets so the
    // fire phase lands on the Creature, not the column's Hero zone.
    const catapultEvent = {
      // Styx 28.9.: Zeichen-Seiten statt Kontrolleur — Kreatur und Brackle
      // koennen (uebernommen/seitenfremd) auf der Gegenseite stehen.
      sourceOwner: engine.physicalSide(creatureInst),
      sourceHeroIdx: creatureInst.heroIdx,
      sourceZoneSlot: creatureInst.zoneSlot,
      brackleOwner: ctx.cardHeroOwner ?? pi,
      brackleHeroIdx,
      targetOwner: target.owner,
      targetHeroIdx: target.heroIdx >= 0 ? target.heroIdx : 0,
      targetType: target.type,
      // Where the corpse ends up. Creatures route to their original
      // owner's discard pile per the engine's standard
      // discard-routing rule — see `_engine.js` ~L20020.
      discardOwner: creatureInst.originalOwner ?? creatureInst.owner,
      cardName: creatureInst.name,
      loadMs:    LOAD_MS,
      holdMs:    HOLD_MS,
      fireMs:    FIRE_MS,
      impactMs:  IMPACT_MS,
      discardMs: DISCARD_MS,
    };
    if (target.type === 'creature' || target.type === 'equip') {
      catapultEvent.targetZoneSlot = target.slotIdx;
    }
    // ── Step 4: das Opfer bezahlen (vor dem Schuss: ein gerettetes Opfer laesst den Effekt verpuffen, der Einsatz bleibt verbraucht) ──
    const ausHand = creatureInst.zone === 'hand';
    const opferName = creatureInst.name;
    const source = { name: CARD_NAME, owner: pi, heroIdx: brackleHeroIdx,
      ...((ctx.cardHeroOwner ?? pi) !== pi ? { heroOwner: ctx.cardHeroOwner } : {}) };   // Styx 28.9.
    if (!ausHand) engine._broadcastEvent('play_brackle_catapult', { vorab: true, discardOwner: catapultEvent.discardOwner, cardName: opferName });
    if (!(await _opferBezahlen(engine, source, creatureInst, !ausHand))) return true;
    if (ausHand) {   // Handkarte: kein Platz auf dem Brett, von dem sie losfliegen koennte — nur der Einschlag
      await engine._delay(HOLD_MS);
      engine._broadcastEvent('play_zone_animation', { type: 'explosion', owner: target.owner, heroIdx: catapultEvent.targetHeroIdx, zoneSlot: catapultEvent.targetZoneSlot ?? -1 });
      await engine._delay(IMPACT_MS);
    } else {
      engine._broadcastEvent('play_brackle_catapult', catapultEvent);
      await engine._delay(DAMAGE_LAND_MS);
    }

    // ── Step 5: deal damage as an Attack ─────────────────────────────────
    // W32a (Al, 22.10.2026): der Treffer zählt als Attack — Attack-Reaktionen (Magic Topaz, Arrows …) über die virtuelle Attack-Kette; das Opfer (Kosten) bleibt bezahlt, auch wenn sie den Treffer negiert.
    await engine.alsAttackKette({ name: CARD_NAME, pi, heroIdx: brackleHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi, ziele: [target], wiederhole: () => module.exports.onHeroEffect(ctx, { ausser: [...((wdh && wdh.ausser) || []), creatureInst.id] }), resolve: async () => {
    if (target.type === 'hero') {
      const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (hero && hero.hp > 0) {
        await engine.actionDealDamage(source, hero, baseDamage, 'attack');
      }
    } else if ((target.type === 'creature' || target.type === 'equip') && target.cardInstance) {
      await engine.actionDealCreatureDamage(
        source, target.cardInstance, baseDamage, 'attack',
        { sourceOwner: pi, canBeNegated: true },
      );
    }
    return true;
    } });

    engine.log('brackle_catapult', {
      player: ps.username,
      hero: CARD_NAME,
      sacrificed: opferName,
      damage: baseDamage,
      target: target.cardName,
    });

    engine.sync();

    // Hold the resolve open until the discard-fly keyframes finish —
    // otherwise the engine starts processing the next thing (next
    // hero effect, phase advance, etc.) before the catapult overlay
    // has visibly landed in the discard pile.
    if (!ausHand) await engine._delay(ANIM_TOTAL_MS - DAMAGE_LAND_MS);
    return true;
  },
};
