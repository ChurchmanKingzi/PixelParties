// ═══════════════════════════════════════════
//  CARD EFFECT: "Golden Wings"
//  Spell (Summoning Magic Lv2, Reaction)
//  Pollution archetype.
//
//  Place 1 Pollution Token into your free Support
//  Zone, then pick one of YOUR Creatures and grant
//  it the "Golden Wings" buff — full immunity to
//  opponent effects for the rest of the current
//  turn (cleared at start of the next half-turn,
//  regardless of whose turn it was applied on).
//
//  Playable two ways:
//
//    1. As a Post-Target Reaction — fires ONLY
//       after an opponent's card has picked its
//       targets AND at least one of those targets
//       is one of this player's Creatures. The
//       chained reaction then lets the player
//       shield exactly one of the hit Creatures,
//       blanking damage / destroy / status that
//       the incoming effect would have applied to
//       it. Does NOT trigger on things like a
//       Spell being played from hand or a Creature
//       being summoned — the engine's generic
//       reaction chain fires on those, but Golden
//       Wings uses the narrower post-target hook
//       (_checkPostTargetHandReactions) so only
//       "my Creature was just chosen as a target"
//       events qualify.
//
//    2. Proactively on the user's own turn — plays
//       from hand like a normal Spell, costs no
//       Action (inherentAction: true, matching the
//       general rule that Reaction Spells never
//       spend the turn's Action). Any own Creature
//       is a valid target; the buff applies
//       preemptively.
//
//  Immunity: ★ W17b (A01-25): sets `_gwImmune` — eine EIGENE,
//  QUELLENBEWUSSTE Marke (nicht mehr `_cardinalImmune`, das
//  quellenblind alles sperrt und den Cardinal Beasts bleibt):
//  „unaffected by your OPPONENT'S cards and effects" — Schaden,
//  Zerstören, Zonenwechsel/Stehlen/Bewegen, Buff hinzufügen/
//  entfernen, Status, Negation und Aura-Negation prallen NUR ab,
//  wenn die Quelle einem anderen Spieler als dem Kontrolleur der
//  Kreatur gehört (`engine.kreaturGegnerEffektImmun`). Eigene
//  Karten/Effekte/Kosten (Opfer, Goldify, Buffs …) wirken normal;
//  ist keine Quelle bekannt, bleibt sie geschützt.
//  Dazu `untargetable_by_opponent`, damit gegnerische
//  Zielwahlen die Kreatur überspringen. Beide Zähler fallen beim
//  Ablauf über `clearCountersOnExpire`; `expiresForceClear: true`
//  lässt den Ablauf die Sperre von `actionRemoveCreatureBuff`
//  umgehen — sonst wäre der Schutz selbsterhaltend.
// ═══════════════════════════════════════════

const { placePollutionTokens, hasFreeZone, payTokenCost, kostenSchonBezahlt } = require('./_pollution-shared');
const { hasCardType } = require('./_hooks');

/** Shared precondition: caster has a Creature, a free zone, and a castable hero. */
function hasValidContext(gs, pi, engine) {
  if (!engine) return true; // Permissive fallback when engine isn't supplied.
  if (!hasFreeZone(gs, pi)) return false;

  const cardDB = engine._getCardDB();
  const ps = gs.players[pi];
  if (!ps) return false;

  let hasOwnCreature = false;
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
    if (cd && hasCardType(cd, 'Creature')) { hasOwnCreature = true; break; }
  }
  if (!hasOwnCreature) return false;

  const cardData = cardDB['Golden Wings'];
  if (!cardData) return false;
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    if (hero.statuses?.frozen || hero.statuses?.stunned) continue;   // W13 (Al, A2): `negated` sperrt die Reaktion nicht mehr
    if (engine.heroMeetsLevelReq(pi, hi, cardData)) return true;
  }
  return !!engine.fremderHeldKannStufe(pi, 'Golden Wings');   // W20c: auch ein uebernommener Held wirkt
}

/** Clickable target list of the caster's own Creatures. */
function getOwnCreatureTargets(engine, pi) {
  const cardDB = engine._getCardDB();
  const targets = [];
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    targets.push({
      id: `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return targets;
}

/** Die getroffenen Creatures, die `pi` KONTROLLIERT — auch an einem übernommenen Hero (`t.owner` der Trefferliste ist meist die Brettseite). */
function getroffeneEigene(engine, pi, targetedHeroes) {
  const treffer = (targetedHeroes || []).filter(t => t.type === 'equip' || t.type === 'creature');
  return getOwnCreatureTargets(engine, pi).filter(c => !c.cardInstance.counters?._gwImmune && treffer.some(t => {   // trägt sie die Flügel schon, bringt eine zweite Kopie nichts
    const inst = t.cardInstance || t.inst;
    return inst ? inst.id === c.cardInstance.id : t.owner === c.owner && t.heroIdx === c.heroIdx && t.slotIdx === c.slotIdx;
  }));
}

/** Apply the Golden Wings buff + immunity flags to a specific creature instance. */
async function applyBuff(engine, pi, inst, promptCtxShim, vorab) {
  const gs = engine.gs;
  const ps = gs.players[pi];

  // Cost: 1 Pollution Token. (W4b: im proaktiven Spielweg schon vor dem Reaktionsfenster bezahlt, `payActivationCost`.)
  if (!vorab) await placePollutionTokens(engine, pi, 1, 'Golden Wings', { promptCtx: promptCtxShim });

  // Shield animation on the protected creature.
  engine._broadcastEvent('play_zone_animation', {
    type: 'golden_wings', owner: inst.owner,
    heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
  });
  await engine._delay(1100);

  // Order matters: add buff FIRST (while _gwImmune is still unset so
  // actionAddCreatureBuff's own guard doesn't reject it), then set the
  // immunity counters. On expiry, clearCountersOnExpire strips both
  // flags together, and expiresForceClear lets the expiry path bypass
  // _gwImmune's guard in actionRemoveCreatureBuff.
  const gewirkt = await engine.actionAddCreatureBuff(inst, 'golden_wings', {
    expiresAtTurn: gs.turn + 1,
    expiresForPlayer: engine.opponentOf(gs.activePlayer), // end of current half-turn, whichever side we're on
    expiresForceClear: true,
    source: 'Golden Wings', sourceOwner: pi,   // die eigene Karte: kein „opponent's card" für Vinny, Defending the Gate, Cool Birthday Girl Monia
    clearCountersOnExpire: ['_gwImmune', 'untargetable_by_opponent', 'untargetable_by_opponent_pi', 'untargetable_by_opponent_ausser'],
  });
  // W71b: negiert ein Schutzfenster (Cool Rescuer Monia & Co.) den Buff, fallen auch die Immunitäts-Marken weg (ein Effekt, eine Negation).
  if (gewirkt === false) { engine.log('golden_wings_negated', { player: ps.username, creature: inst.name }); engine.sync(); return; }
  // engine-direkt-ok: Begleitmarken NACH dem Engine-Tor (`actionAddCreatureBuff` oben), fallen mit dem Buff (`clearCountersOnExpire`)
  inst.counters._gwImmune = true;   // W17b: quellenbewusst (nur Gegner), nicht `_cardinalImmune`
  inst.counters.untargetable_by_opponent = 1;
  inst.counters.untargetable_by_opponent_pi = engine.opponentOf(pi);
  if (gs.skillTest) inst.counters.untargetable_by_opponent_ausser = pi;   // engine-direkt-ok: Teil des Schirms oben, gegen jeden Gegner (`schirmGegen`)

  engine.log('golden_wings', { player: ps.username, creature: inst.name });
  engine.sync();
}

/**
 * Prompt the caster to click one of their Creatures, then apply the buff.
 * Used for the proactive play path (all own creatures eligible).
 */
async function promptAndApply(engine, pi, promptCtxShim, vorab) {
  const gs = engine.gs;
  const targets = getOwnCreatureTargets(engine, pi);
  if (targets.length === 0) {
    engine.log('golden_wings_fizzle', { player: gs.players[pi].username, reason: 'no_creature' });
    return false;
  }

  const selectedIds = await engine.promptEffectTarget(pi, targets, {
    title: 'Golden Wings',
    description: 'Click one of your Creatures to grant it Golden Wings — full immunity to opponent effects for the rest of this turn.',
    confirmLabel: '🪽 Shield!',
    confirmClass: 'btn-success',
    cancellable: !vorab,
    maxTotal: 1,
  });
  if (!selectedIds || selectedIds.length === 0) return false;

  const chosen = targets.find(t => t.id === selectedIds[0]);
  if (!chosen?.cardInstance) return false;

  await applyBuff(engine, pi, chosen.cardInstance, promptCtxShim, vorab);
  return true;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'golden_wings' }, impactMs: 260,
  },

  // Zählt als "Spell that places Pollution Tokens" (Als Ruling Juli 2026)
  // — der Token ist hier Einsatz-KOSTEN ("to use this Spell") statt
  // Wirkung, gilt aber trotzdem. Praktisch relevant für Mana Beacons
  // Zusatz-Aktion; Mana Minings Reduktion ist bei Level 0 gegenstandslos.
  placesPollutionTokens: true,

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // Narrow reaction trigger: only fires after an opponent's card has picked
  // its targets AND at least one of our Creatures is in that target list.
  // (The engine's generic reaction chain window — isReaction + reactionCondition
  // — would let this fire on "opponent played a card from hand" events, which
  // is too broad. We intentionally only hook into _checkPostTargetHandReactions.)
  isPostTargetReaction: true,
  fragtJeKarteEinmal: true,   // das Kreaturen-Nachfenster (Schaden) fragt nach einem Nein im Zielfenster nicht noch einmal
  postTargetKreaturWahl: true,   // auch Karten, die eine Creature nur wählen (Kidnapping, Capture Net, Dark Gear, Snow Cannon …)
  proactivePlay: true,
  inherentAction: true,

  // CPU opt-out: only fire reactively (when a Creature is about to be hit).
  // Without this, the brain would spam Golden Wings proactively every turn
  // since it's an inherent Additional Action.
  cpuSkipProactive: true,

  // Gray out in hand when the caster couldn't meaningfully resolve it.
  spellPlayCondition(gs, pi, engine) {
    return hasValidContext(gs, pi, engine);
  },

  /**
   * Post-target reaction gate. Receives the list of targets the opponent's
   * card just picked (same shape promptDamageTarget / promptMultiTarget /
   * the AoE helper produce: { type, owner, heroIdx, slotIdx?, cardName, ... }).
   *
   * Fires only if:
   *   • The source card belongs to the opponent.
   *   • At least one target is a Creature the reacting player owns.
   *   • The reactor has the resources to cast (free zone + castable hero).
   */
  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard) {
    if (!sourceCard) return false;
    const srcOwner = sourceCard.controller ?? sourceCard.owner ?? -1;
    if (srcOwner === pi) return false;

    if (getroffeneEigene(engine, pi, targetedHeroes).length === 0) return false;

    return hasValidContext(gs, pi, engine);
  },

  /**
   * Post-target reaction resolve. Restricts the creature pick to the caster's
   * OWN Creatures that are in the incoming-effect's target list — per the
   * card's design, Golden Wings protects one of the Creatures actually being
   * hit. A single creature is auto-selected; multiple prompt a pick.
   */
  async postTargetResolve(engine, pi, targetedHeroes /* , sourceCard */) {
    const candidates = getroffeneEigene(engine, pi, targetedHeroes);
    if (candidates.length === 0) return null;

    const promptCtxShim = {
      promptZonePick: (zs, cfg) => engine.promptGeneric(pi, {
        type: 'zonePick', zones: zs,
        title: cfg?.title || 'Golden Wings',
        description: cfg?.description || 'Select a zone.',
        cancellable: cfg?.cancellable !== false,
      }),
    };

    let chosen;
    if (candidates.length === 1) {
      chosen = candidates[0];
    } else {
      const selectedIds = await engine.promptEffectTarget(pi, candidates, {
        title: 'Golden Wings',
        description: 'Click one of your Creatures being targeted to shield it.',
        confirmLabel: '🪽 Shield!',
        confirmClass: 'btn-success',
        cancellable: false,   // pflichtwahl: die Reaktion ist gespielt, der Token liegt schon
        maxTotal: 1,
      });
      if (!selectedIds || selectedIds.length === 0) return null;
      chosen = candidates.find(t => t.id === selectedIds[0]) || candidates[0];
    }

    if (!chosen?.cardInstance) return null;
    await applyBuff(engine, pi, chosen.cardInstance, promptCtxShim);
    // Returning null (not { effectNegated: true }) — Golden Wings does NOT
    // negate the source effect; the buff just blanks any impact on the
    // shielded creature specifically.
    return null;
  },

  // ★ W4b (Al, Welle 4): im proaktiven Spielweg ist der Token Kostenpunkt und wird VOR dem Reaktionsfenster bezahlt (bleibt
  // bei Ganz-Negierung liegen); danach ist die Kreaturwahl nicht mehr abbrechbar. Die Post-Target-Reaktion (`postTargetResolve`)
  // kennt kein Negationsfenster und zahlt weiter beim Auflösen.
  async payActivationCost(ctx) {
    await payTokenCost(ctx, 1, 'Golden Wings');
  },

  hooks: {
    // Proactive play path — no Action cost (inherentAction above). Any own
    // Creature is a valid pick; the ctx already wires promptZonePick for
    // placePollutionTokens.
    onPlay: async (ctx) => {
      const vorab = kostenSchonBezahlt(ctx);
      const ok = await promptAndApply(ctx._engine, ctx.cardOwner, ctx, vorab);
      if (!ok && !vorab) ctx.gameState._spellCancelled = true;
    },
  },
};
