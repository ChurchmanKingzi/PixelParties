// ═══════════════════════════════════════════
//  CARD EFFECT: "Smuggler's Pier"
//  Artifact (Area, Cost 5) — Smugglers
//
//  Both players may once per turn, during their
//  turn, pay a multiple of 5 Gold to draw a card
//  for every 5 Gold paid, up to a maximum of 6.
//  If a player draws cards through this effect,
//  they cannot draw cards for the rest of the
//  turn afterwards.
//
//  Implementation
//  ──────────────
//  • This is an Artifact-typed Area, so it routes
//    through `doUseArtifactEffect` (NOT
//    `doPlaySpell` — that's the Spell-Area path
//    used by Crystal Well / Acid Rain). Three
//    pieces glue Artifact + Area together:
//
//      1. `canActivate(gs, pi)` returns false
//         when the player's Area Zone already
//         holds a card. The engine's generic Area
//         gate at `_engine.js` ~L9343 only fires
//         from `validateActionPlay` (the Spell
//         path), so the Artifact path needs an
//         explicit gate here. Identical effect:
//         the play is rejected upstream before
//         any state mutation.
//
//      2. `resolve(engine, pi)` calls
//         `engine.placeArea(pi, inst)` — same
//         helper Crystal Well / Acid Rain use
//         from their `onPlay` hooks. The helper
//         stamps `gs._spellPlacedOnBoard = true`
//         so the Artifact-disposition pass in
//         `doUseArtifactEffect` (see ~L6285)
//         skips the standard hand → discard push.
//
//      3. `areaEffect: true` + `onAreaEffect`
//         open the per-activator HOPT window
//         once the Area is on the board. The
//         engine HOPTs the activation per side
//         automatically.
//
//  • Cost picker — `optionPicker` rendered as a
//    dropdown of all affordable payment tiers
//    (5/10/.../30 Gold → 1–6 cards). Tiers above
//    the player's current gold are dropped from
//    the picker entirely.
//
//  • Hand-lock after drawing — `ps.handLocked =
//    true`. The engine's `actionDrawCards` early-
//    returns when this flag is set (same gate
//    Crystal Well / Acid Rain rely on). The
//    `handLocked` flag is the canonical engine
//    marker for "no more cards into hand this
//    turn"; using it keeps the contract
//    consistent with every other draw-
//    suppression effect.
// ═══════════════════════════════════════════

const CARD_NAME    = "Smuggler's Pier";
const GOLD_PER_CARD = 5;
const MAX_CARDS    = 6;
const { drawWouldBeBlocked } = require('./_draw-block-shared');

// Z6: waehlbare Zahlstufen (1..maxCards), die nicht von Tuscan Artist negiert werden.
function _stufen(engine, pi, ps) {
  const max = Math.min(MAX_CARDS, Math.floor(engine.goldBudget(pi) / GOLD_PER_CARD), (ps.mainDeck || []).length);
  const out = [];
  for (let n = 1; n <= max; n++) if (!drawWouldBeBlocked(engine, pi, n)) out.push(n);
  return out;
}

module.exports = {
  // Active in 'hand' (for the play-time gate) and 'area' (for the
  // per-turn effect window after placement).
  activeIn: ['hand', 'area'],

  /**
   * Play-time gate. The card can only be played from hand when the
   * controller's Area Zone is free — same rule the engine enforces
   * generically for Spell-Areas (`_engine.js` ~L9343), re-stated
   * here because the Artifact path (`doUseArtifactEffect`) doesn't
   * route through that gate. Boomerang's Artifact-lockout is checked
   * upstream and doesn't need to be duplicated here.
   */
  canActivate(gs, pi, engine) {
    // Als Ruling (Al 27.10.): auch der Artifact-Area ist ein SPIELEN einer Area — Reality Crack („You cannot play another Area for the rest of the turn") und W82 (Shipwrecked) sperren sie.
    if (engine?.areaSpielGesperrt?.(pi)) return false;
    if (!gs?.areaZones) return true;
    // Als Fix (Al 27.10.): Area-Fassungsvermoegen statt „Zone leer" — mit Spatial Crevice (Limit 3 VERSCHIEDENE Areas) ist die Pier auch bei liegenden Areas spielbar.
    if (engine?.canPlaceAnotherArea) return engine.canPlaceAnotherArea(pi, CARD_NAME);
    return (gs.areaZones[pi] || []).length === 0;
  },

  /**
   * Place into the Area Zone. `_resolvingCard` (stamped by
   * `doUseArtifactEffect` before `resolve` runs) lets us locate the
   * specific instance being played even when the controller holds
   * multiple Smuggler's Pier copies. After placement, the engine's
   * post-resolve discard pass sees `gs._spellPlacedOnBoard` and
   * leaves the card on the board (see server.js ~L6285).
   */
  async resolve(engine, pi /*, selectedIds, validTargets */) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // Defensive: the play-time gate should already reject this, but
    // an interleaved effect between play-time and resolve could in
    // theory have placed an Area. Bail cleanly without a partial
    // commit.
    if (!engine.canPlaceAnotherArea(pi, CARD_NAME)) return { cancelled: true };   // Als Fix (Al 27.10.): Fassungsvermoegen/Dublette statt „Zone leer" (s. `canActivate`)
    if (engine.areaSpielGesperrt(pi)) return { cancelled: true };   // Als Ruling (Al 27.10.): Reality-Crack-/Shipwrecked-Sperre (s. `canActivate`)

    // Find the resolving inst — the card currently held at the
    // resolving hand-index. `getResolvingHandIndex` returns the
    // index that matches `ps._resolvingCard` (name + nth), and
    // `_findHandInstanceAt` looks up the tracked inst at that index.
    // Gratis aus dem DECK gespielt (Sky Archeologist, Experimentation; `_free-artifact-shared`): es gibt keine Handkarte, die Instanz bringt der Aufrufer mit.
    let inst = engine._gratisArtifactInst?.name === CARD_NAME ? engine._gratisArtifactInst : null;
    if (!inst) {
      const resolveHi = _getResolvingHandIndex(ps);
      if (resolveHi < 0) return { cancelled: true };
      inst = engine._findHandInstanceAt(pi, resolveHi);
    }
    if (!inst) return { cancelled: true };

    await engine.placeArea(pi, inst);

    engine.log('smugglers_pier_placed', { player: ps.username });
    engine.sync();
    return true;
  },

  // ── Area effect — both players, once per turn (engine HOPT) ──
  areaEffect: true,

  /**
   * Activatable iff the activator can afford at least the minimum
   * payment (5 Gold = 1 card) AND isn't already locked out of draws
   * for this turn. The engine handles the per-activator once-per-
   * turn gate via its own HOPT machinery.
   */
  canActivateAreaEffect(ctx) {
    const engine = ctx._engine;
    const pi     = ctx._activator ?? ctx.cardOwner;
    const ps     = engine.gs.players[pi];
    if (!ps) return false;
    if (ps.handLocked || ps.drawLocked) return false;   // Z6 (A09-13): auch die Zieh-Sperre (Jewel)
    if (ps.goldLocked) return false;                    // Z6 (A09-04): "spend Gold" - Golden Arrow
    if (!engine.canAffordGold(pi, GOLD_PER_CARD)) return false;   // samt Kredit (Kent)
    if ((ps.mainDeck || []).length === 0) return false;
    // Z6 (A09-13): Tuscan Artist negiert Zuege von genau 2/3 - die Stufe 1 (oder 4+) bleibt waehlbar.
    if (_stufen(engine, pi, ps).length === 0) return false;
    return true;
  },

  async onAreaEffect(ctx) {
    const engine = ctx._engine;
    const pi     = ctx._activator ?? ctx.cardOwner;
    const ps     = engine.gs.players[pi];
    if (!ps) return false;
    if (ps.handLocked || ps.drawLocked || ps.goldLocked) return false;   // Z6 (A09-04, A09-13)

    const deckSize = (ps.mainDeck || []).length;
    if (deckSize === 0) return false;

    const goldHave = engine.goldBudget(pi);   // samt Kredit (Kent)
    const maxByGold = Math.floor(goldHave / GOLD_PER_CARD);
    const maxCards = Math.min(MAX_CARDS, maxByGold, deckSize);
    if (maxCards < 1) return false;

    // Build a dropdown of affordable payment tiers. Each option's
    // label shows BOTH the gold cost and the card count so the player
    // can pick by either dimension without doing the math themselves.
    const options = [];
    for (let cards = 1; cards <= maxCards; cards++) {
      // Z6 (A09-13): ein von Tuscan Artist negierter Zug (genau 2/3) waere reines Geldverbrennen - nicht anbieten.
      if (drawWouldBeBlocked(engine, pi, cards)) continue;
      const cost = cards * GOLD_PER_CARD;
      options.push({
        id: `pay-${cards}`,
        label: `${cost} Gold  →  Draw ${cards} card${cards === 1 ? '' : 's'}`,
      });
    }

    const choice = await engine.promptGeneric(pi, {
      type: 'optionPicker',
      renderAs: 'dropdown',
      title: CARD_NAME,
      description: `Pay a multiple of ${GOLD_PER_CARD} Gold (max ${MAX_CARDS * GOLD_PER_CARD}) to draw 1 card per ${GOLD_PER_CARD} Gold. You will not be able to draw any more cards this turn afterwards.`,
      options,
      confirmLabel: '💰 Pay & Draw!',
      cancellable: true,
    });
    if (!choice || choice.cancelled || !choice.optionId) return false;

    const cards = parseInt(String(choice.optionId).replace('pay-', ''), 10);
    if (!Number.isInteger(cards) || cards < 1 || cards > maxCards) return false;
    if (drawWouldBeBlocked(engine, pi, cards)) return false;

    const cost = cards * GOLD_PER_CARD;
    // Defensive re-check — async prompt could have interleaved an
    // effect that drained gold or capped the deck. Bail without
    // partial payment if the situation changed underneath us.
    if (!engine.canAffordGold(pi, cost)) return false;
    if ((ps.mainDeck || []).length < cards) return false;

    await engine._payCardCost(pi, cost);
    await engine.actionDrawCards(pi, cards);

    // Lock further hand-additions for the rest of the turn. This is
    // the engine-canonical flag — turn-start resets it via the
    // standard cleanup path (see `_engine.js` ~L10011).
    // Z6 (A09-07): Kartentext "they cannot DRAW cards for the rest of the turn" - reine Zieh-Sperre wie Sacred
    // Jewel/Prayer (`drawLocked`), NICHT die volle Hand-Sperre (die auch Suchen/Adds verbietet).
    ps.drawLocked = true;

    engine.log('smugglers_pier_draw', {
      player: ps.username, cards, cost,
    });
    engine.sync();
    return true;
  },
};

/**
 * Local copy of server.js's `getResolvingHandIndex` (re-implemented
 * here so the card script stays self-contained — no cross-process
 * import). Finds the hand index of the Nth occurrence of the
 * resolving card name, matching the `_resolvingCard` stamp that
 * `doUseArtifactEffect` set just before calling `resolve`.
 */
function _getResolvingHandIndex(ps) {
  const rc = ps?._resolvingCard;
  if (!rc?.name) return -1;
  const wantedNth = rc.nth || 1;
  let seen = 0;
  for (let i = 0; i < (ps.hand || []).length; i++) {
    if (ps.hand[i] !== rc.name) continue;
    seen++;
    if (seen === wantedNth) return i;
  }
  return -1;
}

/**
 * CPU response handler for the optionPicker prompt that the area
 * effect opens ("Pay X Gold to draw N cards"). The decision is non-
 * trivial: spending Gold trades a fungible resource for hand cards,
 * but also locks ALL further draws this turn (handLocked = true).
 * Pure rule-of-thumb heuristics ("draw as many as you can afford")
 * over-spend when the CPU's hand is already deep, and under-spend
 * when a single key card would unlock the turn. MCTS-evaluates each
 * payment tier (and the decline branch) with a full rest-of-turn
 * rollout, then picks the tier that maximises the post-rollout
 * evaluator score.
 *
 * Mirrors the Spectral Armor / Barker pattern — async wrapper around
 * `mctsPickFromOptions`. Fast-mode and recursive-rollout bypasses
 * fall through to the default brain (decline) so nested MCTS sims
 * don't explode exponentially.
 */
module.exports.cpuResponse = function cpuResponse(engine, kind, promptData) {
  if (kind !== 'generic') return undefined;
  if (promptData?.type !== 'optionPicker') return undefined;
  if ((promptData?._gerryOriginalTitle || promptData?.title) !== CARD_NAME) return undefined;

  const baseOptions = promptData.options || [];
  if (baseOptions.length === 0) return null;

  let mctsPick = null;
  try { ({ mctsPickFromOptions: mctsPick } = require('./_cpu')); } catch {}
  if (typeof mctsPick !== 'function' || engine._inMctsSim) {
    // Inside an outer rollout — can't nest a second MCTS. Pick a
    // conservative mid-range payment (one card for 5 Gold) as the
    // approximation so the outer rollout sees a realistic "I'd spend
    // a little Gold for tempo" signal instead of a flat zero. Live
    // (outside the rollout), the full MCTS picks the optimal tier.
    // Falls back to decline only when the cheapest tier isn't on the
    // option list (defensive — getValidTargets / canActivateAreaEffect
    // should have already ruled this out).
    const cheapest = baseOptions.find(opt => /pay-1$/.test(String(opt.id)));
    if (cheapest) return { optionId: cheapest.id };
    return null;
  }

  const cpuIdx = engine._cpuPlayerIdx;
  if (typeof cpuIdx !== 'number' || cpuIdx < 0) return undefined;

  // Two kinds of options: pay-N (each baseOptions entry) and decline.
  // Decline is the canonical cancel — Smuggler's Pier's per-activator
  // HOPT is only stamped on commit, so declining leaves the area
  // window open for the rest of the turn (in case future state makes
  // a draw more valuable).
  const options = [
    ...baseOptions.map(opt => ({ kind: 'pay', id: opt.id })),
    { kind: 'cancel', id: 'cancel' },
  ];

  const apply = async (eng, opt) => {
    const ps = eng.gs.players[cpuIdx];
    if (!ps) return false;
    if (opt.kind === 'cancel') return true; // no state change
    const cards = parseInt(String(opt.id).replace('pay-', ''), 10);
    if (!Number.isInteger(cards) || cards < 1) return false;
    const cost = cards * GOLD_PER_CARD;
    if (!eng.canAffordGold(cpuIdx, cost)) return false;
    const deck = ps.mainDeck || [];
    if (deck.length < cards) return false;
    // `eng` ist im Rollout die SIMULIERTE Engine, `cpuIdx` der Spieler
    // dieses Aufrufs. Vorher stand hier `engine._payCardCost(pi, …)`:
    // `pi` gibt es in diesem Bereich gar nicht (ReferenceError), und
    // `engine` haette waehrend jedes Rollouts die ECHTE Partie belastet.
    await eng._payCardCost(cpuIdx, cost);
    for (let i = 0; i < cards; i++) ps.hand.push(deck.shift());   // engine-direkt-ok: CPU-Rollout auf der SIMULIERTEN Engine (Ziehen nachgebildet, wie `_cpu.js`)
    ps.drawLocked = true;   // Z6 (A09-07)
    return true;
  };

  return (async () => {
    try {
      const best = await mctsPick(engine, options, apply, { horizon: 2 });
      if (!best) return null;
      if (best.kind === 'cancel') return { cancelled: true };
      return { optionId: best.id };
    } catch (err) {
      console.error('[Smuggler\'s Pier MCTS]', err.message);
      return null;
    }
  })();
};
