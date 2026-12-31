// ═══════════════════════════════════════════
//  CARD EFFECT: "Flashbang"
//  Potion (Normal)
//
//  Your opponent's NEXT turn ends immediately
//  after they perform their first Action.
//
//  Implementation
//  --------------
//  • The potion's resolve() tracks a fresh
//    instance of itself directly into the
//    deleted pile, stamping per-instance
//    counters that identify the target player
//    AND mark the trigger as not-yet-armed.
//  • `activeIn: ['deleted']` keeps the instance
//    firing hooks while it sits in the deleted
//    pile.
//  • onTurnStart of the target's next turn arms
//    the trigger.
//  • The first onActionUsed by the target on
//    that turn forces a phase advance straight
//    to End Phase, then untracks the instance
//    so subsequent turns are unaffected.
//  • A `_flashbangedDebuff` flag is set on the
//    target's player state for the entire
//    duration the card is "in flight" (used →
//    triggered or expired). The board UI reads
//    that flag to render the "Flashbanged"
//    debuff banner. onTurnEnd cleans up the
//    flag if the target ended their turn
//    without consuming an action (rare but
//    legal — e.g. they had nothing to play).
//
//  Animation
//  ---------
//  Pure screen-wide white flash — broadcast as a
//  dedicated `flashbang_screen` event so the
//  client can fade a full-viewport overlay
//  independent of the per-zone animation system.
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');
const CARD_NAME = 'Flashbang';

// Per-instance counter keys
const TARGET_KEY = 'flashbangTargetIdx';
const ARMED_KEY  = 'flashbangArmedTurn';

/** Beendet den Zug des Ziels und räumt die Karte ab — sobald dessen erste Action im scharfen Zug ausgeführt ist. */
async function zuenden(ctx) {
  const armedTurn = ctx.card.counters?.[ARMED_KEY];
  const targetIdx = ctx.card.counters?.[TARGET_KEY];
  const engine = ctx._engine;
  const gs = engine.gs;

  if (targetIdx == null) return;
  if (armedTurn !== gs.turn) return;
  // Only the target's own actions count.
  if (ctx.playerIdx !== targetIdx) return;
  // Disarm immediately so a chain of recursive onActionUsed events
  // (e.g. additional actions, follow-up plays in the same handler)
  // doesn't re-fire.
  ctx.card.counters[ARMED_KEY] = -1;

  // Clear the debuff flag — the trigger has fired.
  const targetPs = gs.players[targetIdx];
  if (targetPs) delete targetPs._flashbangedDebuff;

  // Visual: short flash to show the round-ending pop. Falls back
  // gracefully on the client if `flashbang_screen` isn't registered.
  engine._broadcastEvent('flashbang_screen', { source: ctx.cardOwner });
  await engine._delay(450);

  // The active player must still be the target — otherwise advanceToPhase
  // is a no-op (it gates on `playerIdx === gs.activePlayer`).
  if (gs.activePlayer === targetIdx) {
    // legalTransitions: MAIN1→END, ACTION→END, MAIN2→END all allowed.
    // From START/RESOURCE the card text doesn't really apply (no actions
    // can be taken there), so we don't bother handling those.
    const cur = gs.currentPhase;
    if (cur >= 2 && cur <= 4) {
      // Blackstache: "your opponent cannot end your turn with card
      // effects." Flashbang is fundamentally an opp-source turn-end,
      // so this gate fully no-ops the force-advance when Blackstache
      // is alive on the target's side. The Flashbang inst is still
      // untracked below so the card doesn't hang around.
      if (engine._blackstacheBlocksTurnEnd(targetIdx, { name: CARD_NAME, owner: ctx.cardOwner })) {
        engine.log('flashbang_blocked', {
          target: gs.players[targetIdx]?.username, reason: 'blackstache',
        });
      } else {
        await engine.advanceToPhase(targetIdx, 5);
      }
    }
  }

  engine.log('flashbang_triggered', {
    target: gs.players[targetIdx]?.username,
    atPhase: gs.currentPhase,
  });

  // Untrack the instance so this Flashbang doesn't fire again.
  engine._untrackCard(ctx.card.id);
  engine.sync();
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  isPotion: true,

  // ── CPU-Gate-Bypass ──────────────────────────────────────────────
  // Als Trainings-Befund (Gather that Storm, 1360 Spiele): Flashbang lag
  // in 895 Spielen nachweislich auf der Hand — häufiger als Elixir of
  // Quickness und Magnetic Potion, die 2352× bzw. 2324× gespielt
  // wurden — und wurde NULL Mal eingesetzt. Ursache: `playPotions`
  // schickt jede Potion durch `mctsGatedActivation`, und dessen
  // Bewertung schaut auf die Stellung UNMITTELBAR nach dem Einsatz.
  // Flashbangs kompletter Wert liegt aber im GEGNERZUG danach — direkt
  // nach dem Wurf sieht die Bewertung nur eine Karte weniger auf der
  // Hand und sonst nichts, also gewinnt der Skip-Zweig jedes Mal.
  // `evaluateThroughTurnEnd` würde nicht reichen: es verlängert die
  // Bewertung nur bis zum ENDE DES EIGENEN Zuges, der Effekt zündet
  // aber erst danach. Genau dafür gibt es `alwaysCommit` (dokumentiert
  // in playPotions: "Future-trigger-Potions, deren Auszahlung die
  // Sofortbewertung nicht sieht").
  //
  // Als Funktion statt hartem `true`, damit die CPU den Wurf nicht
  // verschwendet: liegt beim Gegner schon ein Flashbang in der Luft,
  // brächte ein zweiter nichts (dieselbe eine Aktion würde gekappt) —
  // dann greift wieder die normale Bewertung, die ihn liegen lässt.
  cpuMeta: {
    alwaysCommit: (engine, pi) => {
      const oppIdx = opponentOfGs(engine?.gs, pi);
      return !engine?.gs?.players?.[oppIdx]?._flashbangedDebuff;
    },
  },
  // Hooks must keep firing while sitting in the deleted pile.
  activeIn: ['deleted'],

  // ★ v1364 (Als Befund): Erst-Runden-Schutz. Der Gegner des Startspielers
  // ist in Runde 1 gegen ALLES geschuetzt — auch gegen eine Wirkung, die
  // erst in seinem naechsten Zug zuendet. Vorher war Flashbang in Runde 1
  // spielbar und umging den Schutz.
  // ★ Spielgestalter-Entscheidung 16.11.2026: ÜBERHOLT — auch in Runde 1 spielbar; gegen den Geschuetzten verpufft die Karte (`resolve`: gespielt, bezahlt, kein Effekt).
  canActivate(gs, pi) {
    return true;
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const oppIdx = engine.opponentOf(pi);
    const oppPs = gs.players[oppIdx];
    const ps    = gs.players[pi];
    if (!oppPs || !ps) return;
    if (gs.firstTurnProtectedPlayer === oppIdx) return {};   // v1364; Spielgestalter-Entscheidung 16.11.2026: verpufft (gespielt), statt abzubrechen (Karte zurueck auf die Hand)

    // Track a Flashbang instance directly in the deleted pile so the
    // hooks below fire for it. We DON'T add the card name to ps.deletedPile
    // here — the standard potion-resolution path in server.js does that
    // after resolve() returns. Tracking is purely for hook attachment.
    const inst = engine._trackCard(CARD_NAME, pi, 'deleted', -1, -1);
    if (!inst.counters) inst.counters = {};
    inst.counters._nachwirkung = true;   // wirkt weiter, auch wenn der Trank selbst den Gelöscht-Stapel verlässt (The First Circle of Hell)
    inst.counters[TARGET_KEY] = oppIdx;
    // Not yet armed — only arms once the target's turn actually begins.
    inst.counters[ARMED_KEY] = -1;

    // Surface the "Flashbanged" status to the board UI.
    oppPs._flashbangedDebuff = true;

    // ── Screen-wide white flash ──
    engine._broadcastEvent('flashbang_screen', { source: pi });
    await engine._delay(900);

    engine.log('flashbang_used', {
      player: ps.username,
      target: oppPs.username,
    });
    engine.sync();
  },

  hooks: {
    /**
     * Arm the trigger at the start of the target's NEXT turn (any turn
     * after this potion was used where the active player matches our
     * stamped target index).
     */
    onTurnStart: (ctx) => {
      const targetIdx = ctx.card.counters?.[TARGET_KEY];
      if (targetIdx == null) return;
      if (ctx.activePlayer !== targetIdx) return;
      // Don't double-arm if onTurnStart fires twice (it shouldn't, but
      // defensive — the second arm would otherwise replace the original).
      if (ctx.card.counters[ARMED_KEY] === ctx.turn) return;
      // Arm now — the next onActionUsed by `targetIdx` will skip-end.
      ctx.card.counters[ARMED_KEY] = ctx.turn;
      // Re-assert the debuff flag in case it was cleared somehow.
      const ps = ctx._engine.gs.players[targetIdx];
      if (ps) ps._flashbangedDebuff = true;
      ctx._engine.log('flashbang_armed', {
        target: ps?.username,
      });
    },

    /**
     * On the first action the armed target performs this turn, force
     * the turn straight to End Phase. Then untrack this instance so
     * subsequent turns aren't affected.
     *
     * Listens on `onAnyActionResolved` (NOT `onActionUsed`) so the
     * trigger fires for ALL Action types — including inherent
     * (Quick Attack, Tarleinn's Floating Island when she casts it),
     * additional, and free-action plays. The plain `onActionUsed`
     * hook skips inherent + free plays so cards like Reiza's
     * second-action grant don't false-fire on Quick Attack; Flashbang
     * needs the broader signal.
     */
    onAnyActionResolved: async (ctx) => {
      // ★ Welle 13 (Al, Q133): „Nein, absolut nicht. Nur Attacks, Spells, Creatures (inklusive 'place') sowie Effekte wie Adventurousness oder
      // Zi, die explizit eine Action kosten (also auch nicht JEDER aktive Hero-Effekt!)." — `onAnyActionResolved` ist Sammelpunkt auch für Tränke
      // ('potion') und Normal-Artefakte ('artifact'), die keine Aktion sind; Heldeneffekte melden den Haken nur, wenn sie eine Aktion kosten.
      // ★ Spielgestalter 14.12.2026 (ersetzt „inklusive 'place'"): „'place' gilt nicht als Action" — ein Place (Deepsea-Tauschplatz, 500 Piranhas) erreicht diesen
      // Haken nicht mehr (`engine.runHooks` hält Meldungen mit `platzieren` zentral zurück).
      if (!['attack', 'spell', 'creature', 'ability_activation', 'hero_effect', 'creature_effect'].includes(ctx.actionType)) return;

      await zuenden(ctx);
    },

    /** Jede von einem Hero gespielte Reaction ist eine Action (Spielgestalter 31.12.2026), auch negiert. */
    onReactionResolved: async (ctx) => { if (['attack', 'spell', 'creature'].includes(ctx.actionType)) await zuenden(ctx); },
    onActionPrevented: async (ctx) => { if (ctx.isReaction && ['attack', 'spell', 'creature'].includes(ctx.actionType)) await zuenden(ctx); },

    /**
     * Die erste Action wurde NEGIERT und der angebotene Ersatz (The Master's Plan, Off Duty …) nicht genommen: sie ist trotzdem ausgeführt, der Zug endet
     * (Spielgestalter 22.12.2026). Nimmt der Spieler den Ersatz, meldet der sich über `onAnyActionResolved`.
     */
    onNegatedActionLost: (ctx) => zuenden(ctx),

    /**
     * If the target ended their turn without consuming an action (rare
     * — e.g. they had nothing legal to play), clean up the debuff
     * banner and untrack the instance so future turns are unaffected.
     */
    onTurnEnd: (ctx) => {
      const targetIdx = ctx.card.counters?.[TARGET_KEY];
      const armedTurn = ctx.card.counters?.[ARMED_KEY];
      if (targetIdx == null) return;
      if (ctx.activePlayer !== targetIdx) return;
      // Only fire cleanup if THIS turn was the one we'd armed for.
      if (armedTurn !== ctx.turn) return;

      const engine = ctx._engine;
      const targetPs = engine.gs.players[targetIdx];
      if (targetPs) delete targetPs._flashbangedDebuff;
      engine._untrackCard(ctx.card.id);
      engine.log('flashbang_expired', { target: targetPs?.username });
      engine.sync();
    },
  },
};
