// ═══════════════════════════════════════════
//  CARD EFFECT: "Draw"
//  Spell (Decay Magic, Lv1, Normal)
//
//  "Both players discard their entire hands. Then, you draw 4/5/6
//   cards and your opponent draws 5/4/3 cards."
//
//  4/5/6 (you) and 5/4/3 (opponent) scale with the casting Hero's
//  Decay Magic level, clamped to [1, 3] (Performance on Decay Magic
//  counts via the engine helper):
//    DM 1 → you 4 / opp 5
//    DM 2 → you 5 / opp 4
//    DM 3 → you 6 / opp 3
//
//  ERSTE RUNDE (Als Regel 11.9.): Der Gegner ist von allem unbetroffen.
//  Wird „Draw" in der allerersten Runde gespielt, wirkt sie NUR fuer den
//  Nutzer — der Gegner behaelt seine Hand und zieht nichts.
//
//  Each player's hand-dump runs inside its own `withDiscardBatch`
//  (the Gigantisaur Spinor pattern) so per-card on-discard reactors
//  (Cute Bunny, Glass of Marbles, …) resolve AFTER the whole hand
//  has landed, batched as one event. The played "Draw" Spell is the
//  caster's resolving card — discarding it as part of "your entire
//  hand" is safe: doPlaySpell's `getResolvingHandIndex` returns -1
//  for a self-discarded resolving card and skips the post-resolution
//  re-discard (no duplicate).
// ═══════════════════════════════════════════

const CARD_NAME = 'Draw';

/** Casting Hero's Decay Magic level, clamped to [1, 3]. Caster-aware so
 *  an active `gs._castSchoolOverride` (Demon's Gate "as if Decay Magic 3")
 *  wins over the host hero's actual stack count. */
function decayLevel(engine, pi, heroIdx) {
  const dm = engine.effectiveSchoolLevelForCaster('Decay Magic', pi, heroIdx);
  return Math.max(1, Math.min(3, dm));
}

// Per-beat pacing for the synchronised hand-dump (one card per player
// per beat). Matches the engine's standard card-flow cadence.
const BEAT_MS = 260;

/**
 * Both players discard their ENTIRE hands CARD BY CARD, in lockstep:
 * each beat peels exactly ONE card off each player's hand at the same
 * time, until both are empty. Wrapped in nested `withDiscardBatch`
 * (one per player — nesting-safe; the outermost flush fires every
 * deferred per-card onDiscard then the aggregate batch-end with
 * `countByPlayer`) so per-card reactors resolve AFTER the whole dump.
 * Returns `{ my, opp }` counts.
 */
async function dumpHandsTogether(engine, pi, oppIdx, gegnerUnberuehrt, ichUnberuehrt = false) {
  const me = ichUnberuehrt ? null : engine.gs.players[pi];
  const op = gegnerUnberuehrt ? null : engine.gs.players[oppIdx];
  let my = 0;
  let opp = 0;

  await engine.withDiscardBatch(pi, { source: CARD_NAME }, async () =>
    engine.withDiscardBatch(oppIdx, { source: CARD_NAME }, async () => {
      let guard = 0;
      // W5b-B10 (Al, Welle 5: „eine gespielte Karte ist nie abgeworfen"): die gerade auflösende Draw gehört nicht zur
      // abzuwerfenden Hand – weder Zähler (Cute Bunny, Glass of Marbles) noch Archibald sehen sie als abgeworfen;
      // sie geht wie jede gespielte Karte erst nach der Auflösung in die Ablage (`doPlaySpell`).
      const meineIdx = () => (me ? engine._handIndizesOhneAufloesende(me) : []);
      while ((meineIdx().length > 0 || (op?.hand?.length || 0) > 0)
             && guard++ < 200) {
        const myI = meineIdx()[0];
        const myCard  = myI != null ? me.hand[myI] : null;
        const oppCard = (op?.hand?.length || 0) > 0 ? op.hand[0] : null;

        // Launch BOTH hand→discard flights on the same beat (before
        // the splice so the leftmost hand slot still renders for the
        // source rect; the pile-transfer bucket suppresses the diff
        // detector's duplicate). Then move state + fire (deferred)
        // onDiscard hooks for each.
        if (myCard != null) {
          engine._broadcastEvent('play_pile_transfer', {
            owner: pi, cardName: myCard, from: 'hand', to: 'discard', fromHandIdx: myI,
          });
        }
        if (oppCard != null) {
          engine._broadcastEvent('play_pile_transfer', {
            owner: oppIdx, cardName: oppCard, from: 'hand', to: 'discard', fromHandIdx: 0,
          });
        }
        // v696: der Helfer fliegt und taktet seit v696 selbst — hier
        // beides aus, weil BEIDE Flüge oben auf einem Takt starten und
        // der Gleichschritt (BEAT_MS) die Zeitführung ist.
        const lockstep = { source: CARD_NAME, _noFlight: true, _noPace: true };
        if (myCard != null
            && await engine.actionDiscardHandCard(pi, myCard, myI, lockstep)) my++;
        // Gegnerseite MIT Quellenangabe: das ist ein fremder Zwangs-
        // abwurf, kein Eigenabwurf. Damit oeffnet er das Ambush-Fenster
        // und faellt unter den Erstrunden-Riegel (v860).
        if (oppCard != null
            && await engine.actionDiscardHandCard(oppIdx, oppCard, 0,
                 { ...lockstep, sourceOwner: pi, _skipHandInteractionCheck: true })) opp++;   // W74c: das Fenster lief schon in `fremdAbwurfEntfaellt`

        engine.sync();
        const more = meineIdx().length > 0 || (op?.hand?.length || 0) > 0;
        if (more) await engine._delay(BEAT_MS);
      }
    }),
  );

  return { my, opp };
}

module.exports = {
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);
      const heroIdx = ctx.cardHeroIdx;

      const dm = decayLevel(engine, pi, heroIdx);
      const youDraw = 3 + dm;   // 4 / 5 / 6
      const oppDraw = 6 - dm;   // 5 / 4 / 3

      // ★ ERSTE RUNDE: der Gegner bleibt voellig unberuehrt (Als Regel).
      // Kein Abwurf seiner Hand UND kein Nachziehen fuer ihn — auch das
      // Ziehen ist ein Eingriff in seine Partie. Der Nutzer bekommt
      // seinen Teil ganz normal. Der Riegel in `actionDiscardHandCard`
      // wuerde den Abwurf ohnehin abfangen; hier steht er, damit die
      // Karte den Gegner gar nicht erst anfasst (kein Flug, kein Takt,
      // kein Zug aus seinem Deck).
      // ★ v1324 (Tester-Befund 23.9.): Boris darf das Abwerfen der Hand
      // ignorieren — fuer den Wirker wie fuer den Gegner, VOR dem Abwurf
      // gefragt. Wer verzichtet, behaelt seine Hand (und zieht trotzdem).
      const _meineHand = engine.handSizeWithoutResolving(pi);   // ohne Draw selbst
      const ichBoris = _meineHand > 0 && await engine.borisVerzicht(pi, _meineHand, { source: CARD_NAME, sourceOwner: pi });
      const _gegnerHand = (gs.players[oppIdx]?.hand || []).length;
      // ★ W74c: Reihenfolge wie bei jedem fremden Zwangsabwurf — ERST das Ambush-Fenster, DANN Boris (`fremdAbwurfEntfaellt`); vorher fragte Boris zuerst
      // und das Fenster ging erst beim Abwurf jeder einzelnen Karte auf.
      const _negiertVorher = engine.handInteraktionenNegiert();
      const gegnerBoris = gs.firstTurnProtectedPlayer !== oppIdx && _gegnerHand > 0
        && await engine.fremdAbwurfEntfaellt(oppIdx, _gegnerHand, { source: CARD_NAME, sourceOwner: pi });
      // ★ Spielgestalter-Entscheidung 17.11.2026 (Ambush the Scout, wie Champion): Ambush negiert die Seite des Ambush-Spielers — er wirft nichts ab und zieht deshalb auch nichts. Der Wirker wirft ab und zieht wie gedruckt.
      // (Boris' Verzicht bleibt wie bisher: wer verzichtet, behaelt seine Hand und zieht trotzdem.)
      const gegnerAmbush = engine.handInteraktionenNegiert() > _negiertVorher;
      const gegnerUnberuehrt = gs.firstTurnProtectedPlayer === oppIdx || gegnerBoris;

      // ── Both players discard their entire hands, card by card, in
      //    lockstep (one card each per beat). The resolving Draw itself
      //    is NOT part of the dumped hand (W5b-B10).
      const { my: myDiscarded, opp: oppDiscarded } =
        await dumpHandsTogether(engine, pi, oppIdx, gegnerUnberuehrt, ichBoris);
      engine.sync();
      await engine._delay(200);

      // ── Then draw ──
      const _gegnerGeschuetzt = gs.firstTurnProtectedPlayer === oppIdx;
      await engine.gemeinsamZiehen(pi, async () => {
        await engine.actionDrawCardsAnimated(pi, youDraw);
        // Boris verzichtet nur aufs ABWERFEN — gezogen wird trotzdem.
        if (!_gegnerGeschuetzt && !gegnerAmbush) await engine.actionDrawCardsAnimated(oppIdx, oppDraw);
      });

      engine.log('draw_card', {
        player: gs.players[pi]?.username,
        decayLevel: dm,
        myDiscarded, oppDiscarded,
        youDraw, oppDraw: (_gegnerGeschuetzt || gegnerAmbush) ? 0 : oppDraw,
        ...(_gegnerGeschuetzt ? { oppShielded: true } : {}),
        ...(gegnerAmbush ? { oppAmbushNegated: true } : {}),
      });
      engine.sync();
    },
  },
};
