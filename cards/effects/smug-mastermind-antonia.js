const { areaTargetId, coolnessSpitzeZiel, supportAbilityZiel } = require('./_targeting-shared');
// ═══════════════════════════════════════════
//  CARD EFFECT: "Smug Mastermind Antonia"
//  Creature (Summoning Magic Lv 0, 50 HP)
//
//  Active effect (free, once per turn — standard
//  creatureEffect HOPT keyed on instance id):
//
//    Place a "Cool Rescuer Monia" from your hand
//    or deck underneath this Creature.
//
//  While Monia is attached:
//    • +200 HP (current and max).
//    • Up to 2× per turn, when a Creature you
//      control takes damage, you may discard a
//      card to choose any non-Hero card on the
//      board and send it to the discard pile.
//
//  Trigger gate quirk — "Antonia damaged + dies
//  → does NOT trigger" is naturally satisfied by
//  the engine: AFTER_CREATURE_DAMAGE_BATCH fires
//  after the death loop has already untracked
//  dead instances, so a dead Antonia's hook
//  never runs. The other rule cases all fall
//  out of "any creature on Antonia's side took
//  damage in this batch".
// ═══════════════════════════════════════════

const ATTACHABLE = 'Cool Rescuer Monia';
const MAX_TRIGGERS = 2;

// Die drei Helfer laufen seit v417 ueber den gemeinsamen
// Rundenzaehler. Sie brauchen dafuer `gs` — der Rundenstempel steckt
// im Zaehler, damit die Ladungen in JEDEM Spielerzug frisch sind
// (Als Regel 16.8.). Das Reservieren-und-Zurueckgeben bleibt
// unveraendert: Antonia bucht vor dem Prompt und gibt bei Abbruch
// zurueck, damit eine wieder eintretende Schadensrunde ihr den Platz
// nicht wegschnappt.
function triggersUsed(card, gs) {
  return MAX_TRIGGERS - usesLeft(card, gs, { key: USE_KEY, max: MAX_TRIGGERS });
}
function reserveTrigger(card, gs) {
  spendUse(card, gs, { key: USE_KEY, max: MAX_TRIGGERS });
}
function refundTrigger(card, gs) {
  refundUse(card, gs, { key: USE_KEY });
}

/**
 * Every non-hand / non-discard / non-deck instance counts as a non-Hero
 * board target. Immunity counters (`_cardinalImmune`, `_stealImmortal`,
 * first-turn protection) are intentionally NOT filtered here: the user
 * wants the player to be able to TARGET an immune card and have the
 * destroy fizzle visibly (matching the "animations still play" rule
 * the slime/vial/tea status applies follow). The engine's
 * `actionDestroyCard` already returns silently on each of those gates
 * with a `destroy_blocked` log entry — no double-destroy risk. The
 * picker only filters `immovable`, which represents "literally part of
 * the world geometry" rather than a status-style immunity, and would
 * be silly to keep clicking.
 */

/** Seite, auf der eine Brettkarte physisch liegt (s. `engine.physicalSide`). */
function _brettSeite(engine, inst) {
  if (typeof engine?.physicalSide === 'function') return engine.physicalSide(inst);
  if (inst.stolenBy != null) return inst.owner;
  return inst.controller ?? inst.owner;
}

function collectNonHeroBoardTargets(gs, engine) {
  const targets = [];
  const seen = new Set();

  for (const inst of engine.cardInstances) {
    if (
      inst.zone === 'hand' || inst.zone === 'discard' ||
      inst.zone === 'deleted' || inst.zone === 'hero' || inst.zone === 'deck'
    ) continue;
    if (inst.counters?.immovable) continue;
    if (seen.has(inst.id)) continue;
    seen.add(inst.id);

    if (inst.zone === 'support') {
      if (engine.zaehltAlsHeld && engine.zaehltAlsHeld(inst)) continue;   // W79 (White Sacrificial Bull): zählt auch als Hero → kein „Nicht-Held"-Ziel
      if (engine.puppetVerwaist(inst)) continue;   // Puppet eines besiegten Heroes (Entscheidung 154)
      const sa = supportAbilityZiel(engine, inst);   // 25.10.: Ability in einer Support Zone = Ability-Stapel (ein Ziel, oberste Kopie)
      if (sa !== undefined) { if (sa) targets.push(sa); continue; }
      targets.push({
        // ★ 26.9. (Als Befund, Crimson Web): ID und `owner` nennen die Seite, auf
        // der die Zone LIEGT — sonst findet der Client sie nicht. Eine an
        // den Angreifer angelegte Crimson Web gehoert dem Verteidiger,
        // steckt aber in einer Support Zone des Angreifers.
        id: `equip-${_brettSeite(engine, inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
        type: 'equip', owner: _brettSeite(engine, inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'ability') {
      const slot = gs.players[inst.owner]?.abilityZones?.[inst.heroIdx]?.[inst.zoneSlot] || [];
      if (slot.length > 0 && slot[slot.length - 1] !== inst.name) continue;
      // Ein Stapel gleichnamiger Karten (Ability Lv 2/3) hat mehrere Instanzen im selben Platz: EIN Ziel je Stapel (eindeutige ID), und zwar die letzte (= oberste) Kopie — wie `supportAbilitySpitze`.
      const _abId = `ability-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`;
      const _abErst = targets.find(x => x.id === _abId);
      if (_abErst) { _abErst._cardInstance = inst; continue; }
      targets.push({
        id: _abId,
        type: 'ability', owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'permanent') {
      targets.push({
        id: `perm-${inst.owner}-${inst.counters?.permId || inst.id}`,
        type: 'perm', owner: inst.owner, heroIdx: -1,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'area') {
      // ★ v1054: JEDE Area der Zone ist ihr eigenes Ziel. Der frühere
      // Filter auf den obersten Eintrag stammt aus der Zeit, als eine
      // Seite nur eine Area halten konnte — seit „Spatial Crevice"
      // machte er die unteren unauswählbar, und die Wahl landete
      // stumm auf der obersten. Die ID trägt den Stapelplatz.
      const areaArr = gs.areaZones?.[inst.owner] || [];
      const stapelPlatz = areaArr.indexOf(inst.name);
      if (stapelPlatz < 0 || engine.areaUnentfernbar(inst)) continue;
      targets.push({
        id: areaTargetId(inst.owner, stapelPlatz),
        type: 'area', owner: inst.owner, heroIdx: -1,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'surprise') {
      targets.push({
        // W16d (A07-24): Client-ID einer Surprise-Zone (wie _targeting-shared v706) – die alte `equip-…-surprise`-ID war unklickbar.
        id: `surprise-${inst.owner}-${inst.heroIdx}`,
        type: 'surprise', owner: inst.owner, heroIdx: inst.heroIdx,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'coolnessStack') {
      // W19a (Al, 19.10.2026): „any card on the board that is not a Hero" bietet auch die oberste Karte der Coolness Stacks an.
      const spitze = coolnessSpitzeZiel(engine, inst);
      if (spitze) targets.push(spitze);
    }
  }

  return require('./_equip-stack-shared').gruppiereZiele(targets);   // Darion: ein Ziel je Stapelplatz, alle Karten darin wählbar
}

/**
 * Resolve one trigger: target picker → discard 1 → destroy. Returns true
 * iff the destroy actually committed (so the caller can refund the
 * reserved trigger slot otherwise).
 */
async function runAntoniaEffect(ctx) {
  const engine = ctx._engine;
  const gs     = engine.gs;
  const pi     = ctx.cardOwner;
  const ps     = gs.players[pi];
  if (!ps) return false;

  // No card to discard → effect can't pay its cost; bail without using
  // up the trigger. Die gerade auflösende Karte liegt noch in `ps.hand`, zahlt aber nicht.
  if (engine.handSizeWithoutResolving(pi) === 0) return false;

  const boardTargets = collectNonHeroBoardTargets(gs, engine);
  if (boardTargets.length === 0) return false;

  // Pick a board target first (cancellable). The discard cost is taken
  // only after the player commits to a target, so a cancel doesn't burn
  // a card.
  // Danach sofort der Preis („discard a card to choose any card"), vor den Reaktionen auf die Wahl: eine Negation lässt ihn bezahlt.
  let bezahlt = false;
  const abwerfen = async () => {
    if (bezahlt) return true;
    // Race: prompt was open long enough for hand to empty (e.g. an
    // interleaved discard-everything from another hook). Refund silently.
    if (engine.handSizeWithoutResolving(pi) === 0) return false;
    bezahlt = true;
    // Ihr Kartenbild an den GEGNER streamen, sobald der Effekt wirklich
    // ausgeloest wird (Ziel bestaetigt) — sonst ist fuer ihn unklar, was
    // gerade seine Karte entfernt hat (Als Vorgabe).
    await engine.showTriggeredEffect('Smug Mastermind Antonia', { playerIdx: pi });
    await engine.actionPromptForceDiscard(pi, 1, {
      costFor: 'Smug Mastermind Antonia',          // ★ v1041: Kosten-Abwurf-Lernkanal
      costKind: 'disrupt',
      title: 'Smug Mastermind Antonia — Discard 1',
      source: 'Smug Mastermind Antonia',
      selfInflicted: true,
    });
    return true;
  };
  const pick = await engine.promptEffectTarget(pi, boardTargets, {
    nachZielwahl: abwerfen,
    maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
    title: 'Smug Mastermind Antonia',
    description: 'Discard a card to destroy any non-Hero card on the board.',
    confirmLabel: '🗑️ Eliminate!',
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { equip: 1, ability: 1, perm: 1, area: 1, surprise: 1, coolnessStackTop: 1 },
  });
  if (!pick || pick.length === 0) return bezahlt;

  const sel = boardTargets.find(t => t.id === pick[0]);
  if (!sel?._cardInstance) return bezahlt;
  const targetInst = sel._cardInstance;

  const dmgSource = { name: 'Smug Mastermind Antonia', owner: pi };
  await engine.actionDestroyCard(dmgSource, targetInst);

  engine.log('antonia_destroy', {
    player: ps.username,
    target: targetInst.name,
  });
  engine.sync();
  return true;
}

const { usesLeft, spendUse, refundUse, charges } = require('./_charges');
const USE_KEY = 'antonia';
const { heldHolbar, heldFolgtAbgang } = require('./_dream-lander-shared');   // A07-05

module.exports = {
  // Ladungsanzeige oben rechts (Als Vorgabe 16.8.). SONDERFALL: den
  // Effekt gibt es ueberhaupt erst, wenn „Cool Rescuer Monia" unter
  // ihr liegt. Ohne Monia also KEINE Anzeige — sonst stuende dort eine
  // 2 fuer einen Effekt, den die Karte gar nicht hat.
  chargesPerTurn: MAX_TRIGGERS,
  remainingCharges: (inst, gs) => (inst?.counters?.attachedHero
    ? charges(inst, gs, { key: USE_KEY, max: MAX_TRIGGERS })
    : null),
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],

  attachableHeroes: [ATTACHABLE],

  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    if (ctx.card.counters?.attachedHero) return false;
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    const hasMonia = heldHolbar(ctx._engine, ctx.cardOwner, ATTACHABLE);
    return hasMonia;
  },

  async onCreatureEffect(ctx) {
    return await ctx._engine.actionAttachHeroToCreature(
      ctx.cardOwner, ATTACHABLE, ctx.card,
      { source: 'Smug Mastermind Antonia' },
    );
  },

  onAttachHero(engine, ctx) {
    engine.increaseMaxHp(ctx.card, 200);
  },

  cpuMeta: { alwaysCommit: true },

  hooks: {
    // A07-05: der angelegte Held folgt der Kreatur in die Ablage, wenn sie ohne Schadens-Tod geht.
    onCardLeaveZone: heldFolgtAbgang,

    // Ruecksetzung entfaellt (v417) — der gemeinsame Zaehler stempelt
    // die Runde mit. Der alte Hook loeschte bei JEDEM Rundenbeginn und
    // traf damit zufaellig schon die richtige Regel; jetzt steht sie
    // ausdruecklich im Zaehler statt in einem Hook.

    /**
     * "Up to 2 per turn, when a Creature you control takes damage". Each
     * damaged creature in the batch is its own trigger event — a single
     * AOE that lands on two of Antonia's creatures should produce two
     * fires (capped by remaining per-turn triggers). Fires after the
     * damage batch has resolved (and dead creatures untracked) — so
     * Antonia herself dying naturally suppresses her own trigger because
     * runHooks won't dispatch to an untracked instance.
     */
    afterCreatureDamageBatch: async (ctx) => {
      if (!ctx.card.counters?.attachedHero) return;
      // Defensive: dead-but-still-tracked edge case — the batch could
      // mark Antonia at 0 HP without untracking yet under unusual orderings.
      if ((ctx.card.counters?.currentHp || 0) <= 0) return;

      const gsA = ctx._engine?.gs;
      if (triggersUsed(ctx.card, gsA) >= MAX_TRIGGERS) return;

      const entries = ctx.entries || [];
      const myController = ctx.cardOwner;
      const damagedCount = entries.reduce((n, e) => (
        e?.inst &&
        !e.cancelled &&
        (e.inst.controller ?? e.inst.owner) === myController &&
        (e.amount || 0) > 0
      ) ? n + 1 : n, 0);
      if (damagedCount === 0) return;

      // Run up to (remaining per-turn triggers) ∩ (damaged-creature
      // count) iterations. Each iteration reserves a trigger up front
      // (so a re-entrant batch can't steal a slot mid-prompt) and
      // refunds on cancel — meaning the player can stop early by
      // cancelling the second prompt and the unused trigger goes back
      // into the per-turn budget.
      const fires = Math.min(damagedCount, MAX_TRIGGERS - triggersUsed(ctx.card, gsA));
      for (let i = 0; i < fires; i++) {
        // Re-check survival between iterations — Antonia might die to
        // an interleaved effect launched from her own destroy.
        if ((ctx.card.counters?.currentHp || 0) <= 0) break;
        if (triggersUsed(ctx.card, gsA) >= MAX_TRIGGERS) break;

        reserveTrigger(ctx.card, gsA);
        let fired = false;
        try {
          fired = await runAntoniaEffect(ctx);
        } catch (err) {
          console.error('[Antonia] effect threw:', err.message);
        }
        if (!fired) {
          refundTrigger(ctx.card, gsA);
          // Cancel propagates — stop offering further triggers from
          // this batch (the player explicitly declined).
          break;
        }
      }
    },
  },
};
