// ═══════════════════════════════════════════
//  CARD EFFECT: "Charm of Balance"
//  Artifact (Equipment, Cost 4)
//
//  ① While equipped, whenever an opponent's card or
//    effect does anything to the equipped Hero
//    (`_affected-shared`: damage, heal, status set or
//    healed, buff, ATK/max HP, attachment, link …;
//    Entscheidungen 221, 222, 227), put 1 Balance
//    Counter on this card.
//  ② Once per turn, the controller may activate
//    Charm of Balance to draw cards equal to the
//    number of Balance Counters currently on it.
//    The counters are NOT consumed by drawing.
//  ③ Hand-size guard: any time the controller's
//    hand size exceeds 7, Charm self-discards.
//    Hooked into every hand-grow path so the
//    rule fires immediately, not deferred.
// ═══════════════════════════════════════════

const { ZONES } = require('./_hooks');
const { trefferHooks } = require('./_affected-shared');
const { drawBlockedFor } = require('./_draw-block-shared');   // D1: Regel von Al - reine Zieh-Aktivierungen unter Zieh-/Hand-Sperre gesperrt

const CARD_NAME = 'Charm of Balance';
const HAND_LIMIT = 7;

/**
 * True if the source of an effect is an opponent of `pi`. Mirrors the
 * pattern in smugness.js — checks `controller` first (charmed source
 * routes there) and falls back to `owner`. Returns false for source-
 * less effects (status ticks with no clear caster, etc.) and self-
 * sourced effects.
 */

function _addBalance(ctx, n = 1) {
  const inst = ctx.card;
  if (!inst) return;
  if (!inst.counters) inst.counters = {};
  inst.counters.balance = (inst.counters.balance || 0) + n;
  ctx._engine.log('charm_of_balance_counter', {
    counters: inst.counters.balance,
  });
}

/**
 * Send this Charm to its owner's discard pile if their hand size now
 * exceeds the cap. Idempotent: skipped once the inst has already been
 * moved out of `support` (a chained second hand-grow event in the same
 * tick won't double-discard a card that's already gone).
 */
async function _maybeSelfDiscard(ctx) {
  const inst = ctx.card;
  if (!inst || inst.zone !== 'support') return;
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const ps = engine.gs.players[pi];
  if (!ps) return;
  // ★ Z4 (F01-06): die gerade aufloesende Karte (Boomerang, Capture Net, Cool/Cute Cheese …) liegt noch in `ps.hand`,
  // ist aber keine Handkarte mehr — „more than 7 cards in your hand" zaehlt sie nicht.
  if (engine.handSizeWithoutResolving(pi) <= HAND_LIMIT) return;

  // actionMoveCard with `fireCreatureDeath: false` is the right
  // primitive — Charm isn't a Creature, so no death hooks should run,
  // but the standard onCardLeaveZone wiring still fires which lets
  // grantAtk-style equip cleanup (none here, but matches the engine's
  // expectations) run.
  await engine.actionMoveCard(inst, ZONES.DISCARD, undefined, undefined, {
    fireCreatureDeath: false,
  });
  engine.log('charm_of_balance_self_discard', {
    player: ps.username,
    handSize: (ps.hand || []).length,
  });
  engine.sync();
}

module.exports = {

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  // CPU: confirm this card's beneficial "you may" prompt — the default brain
  // declines cancellable confirms raised outside a card-cast (board
  // activation), which would otherwise make this effect a no-op for the CPU.
  // (The prompt title must equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  activeIn: ['support'],
  equipEffect: true,

  // ── Activated effect: draw N cards (N = current Balance Counters) ──
  // No-op when the counter is zero — keeps the equip from being clicked
  // in error before it has accumulated anything.
  canActivateEquipEffect(ctx) {
    // D1 (Regel von Al): der Zug ist der einzige Nutzen - unter Hand-/Zieh-Sperre nicht aktivierbar.
    if (drawBlockedFor(ctx._engine, ctx.cardOwner ?? (ctx.card.controller ?? ctx.card.owner), ctx.card.counters?.balance || 0)) return false;
    return (ctx.card.counters?.balance || 0) > 0;
  },

  async onEquipEffect(ctx) {
    const counters = ctx.card.counters?.balance || 0;
    if (counters <= 0) return false;

    // Confirm with the player so they can see the draw count up front
    // (the equip has no other UI surface for the counter — this also
    // gives them an out if they're already close to the 7-card cap).
    const confirmed = await ctx.promptConfirmEffect({
      title: CARD_NAME,
      message: `Draw ${counters} card${counters !== 1 ? 's' : ''}?`,
    });
    if (!confirmed) return false;

    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    await engine.actionDrawCards(pi, counters, { source: CARD_NAME });

    engine.log('charm_of_balance_draw', {
      player: engine.gs.players[pi]?.username,
      counters,
    });

    // The hand-grow check is also wired via the onDraw hook, but call
    // it explicitly here too — actionDrawCards may bail early (deck out,
    // hand-lock, …) and then the onDraw hooks don't fire. Without this,
    // a Charm activation that drew zero cards but pushed hand to >7 by
    // some other path during the same async tick wouldn't self-discard.
    await _maybeSelfDiscard(ctx);
    return true;
  },

  hooks: {
    // ── Zaehler: „whenever that Hero is affected by an opponent's card
    //    or effect" — ALLE VIER Wege (v1067, Als Befund 14.9.).
    //
    // ★ VORHER UNVOLLSTAENDIG: hier standen nur `afterDamage` und
    // `onStatusApplied`. Heilungen und Buffs des Gegners liefen daran
    // vorbei, obwohl der Kartentext sie ausdruecklich einschliesst
    // („affected by an opponent's card or effect"). Der gemeinsame
    // Helfer deckt jetzt Schaden, Heilung, Status UND Buff ab — und
    // „The Stormblade" benutzt denselben, sodass beide Karten nicht
    // wieder auseinanderlaufen koennen.
    ...trefferHooks(
      (ctx) => {
        const inst = ctx.card;
        if (!inst || inst.zone !== 'support') return null;
        if (inst.heroIdx == null || inst.heroIdx < 0) return null;
        // Styx 28.9.: `ich` = Kontrolleur (geliehener Held), `owner` = Brettseite.
        return { owner: ctx._engine.physicalSide(inst), heroIdx: inst.heroIdx, ich: ctx.cardOwner };
      },
      (ctx) => {
        _addBalance(ctx, 1);
        ctx._engine.sync();
      },
      { uebernahme: true },   // Golden Apple & Co. betreffen den Helden auch (Spielgestalter 22.12.2026); je Karte/Effekt genau 1 Counter
    ),

    // „If you ever have more than 7 cards": auch beim Anlegen selbst (die gespielte Karte zählt nicht mehr zur Hand).
    onCardEnterZone: async (ctx) => {
      if (ctx.enteringCard?.id !== ctx.card.id || ctx.toZone !== 'support') return;
      await _maybeSelfDiscard(ctx);
    },
    // ── Hand-size guard: every path that can grow the controller's hand ──
    // Uses async hooks because actionMoveCard awaits sync + onCardLeaveZone.
    onDraw: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      await _maybeSelfDiscard(ctx);
    },
    onCardAddedToHand: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      await _maybeSelfDiscard(ctx);
    },
    onCardAddedFromDiscardToHand: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      await _maybeSelfDiscard(ctx);
    },
    // ★ Z4 (F01-06 b): Handzugaenge OHNE Such-/Zieh-Hook (Geschenk-Karten wie Birthday Present, Rueckgaben/Bounces ueber
    // `handZugang`) melden sich ueber den allgemeinen Hook `onHandGrew` (Kontext: { playerIdx }).
    onHandGrew: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      await _maybeSelfDiscard(ctx);
    },
    // Belt-and-suspenders catch-all: if some exotic path grew the hand
    // without firing any of the hooks above (rare — the hand-grow
    // primitives all funnel through them), the next turn-start sweep
    // still self-discards.
    onTurnStart: async (ctx) => {
      await _maybeSelfDiscard(ctx);
    },
  },
};
