// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Magic"
//  Spell (Magic Arts Lv1, Normal)
//
//  Once per game (shared "Divine Gift" key).
//  Inherent additional Action — played at sorcery
//  speed before the spell you want discounted.
//
//  Reveal a Spell from your hand. Until the end of
//  this turn, that Spell's level in your hand is
//  reduced by 3.
//
//  Targeting: in-hand pick — the player clicks the
//  Spell in their own hand directly (no separate
//  gallery picker). Only Spells with level > 0 are
//  eligible (a level-0 Spell can already be cast
//  freely; a -3 reduction is meaningless for it).
//
//  Play gate: `spellPlayCondition` refuses the cast
//  when no level-1+ Spells exist in hand, so the
//  card greys out instead of activating into a
//  no-op.
//
//  Storage (Al 16.10.2026, Welle 14, Q165: „Nur die
//  eine Kopie"): die Senkung gilt NUR fuer die eine
//  offenbarte Kopie, nicht namensweit. Sie steht als
//  Handindex-Rabatt `ps._handLevelOffsetsTransient`
//  (wandert bei Hand-Splices mit der Kopie, faellt
//  weg, sobald sie die Hand verlaesst) plus
//  Verfallsstempel `_handLevelOffsetsExpireTurn`,
//  den der Zugbeginn abraeumt = „until the end of this
//  turn" (Muster Fiona, the Empty Vessel).
//  ★ Welle 15 (Al, C2: „Der Rabatt soll exakt die geklickte/
//  ausgewaehlte Karte treffen"): der Rabatt gilt NUR, wenn genau
//  diese Kopie gespielt wird; eine andere Kopie gleichen Namens
//  bekommt keinen (Stufenpruefung je Handindex, `_kopieNurIndex`).
//
//  Animation: a screen-wide arcane burst —
//  concentric shockwaves, a rotating star glyph,
//  orbital runes, vertical magic streaks rising
//  from below, and a wide spread of sparkle
//  particles. Broadcast via `divine_magic_burst`.
// ═══════════════════════════════════════════

const CARD_NAME = 'Divine Gift of Magic';

/**
 * Hand indices the player may target — Spells (other than this card)
 * with level >= 1. Excludes level-0 Spells (the discount has no effect).
 */
function eligibleTargetIndices(ps, cardDB, engine, pi) {
  const out = [];
  const frei = engine?._handIndizesOhneAufloesende ? new Set(engine._handIndizesOhneAufloesende(ps)) : null;   // eine gerade auflösende Karte (Aurora Borealis wirkt diese hier) ist keine Handkarte mehr
  for (let i = 0; i < (ps.hand || []).length; i++) {
    const cn = ps.hand[i];
    if (cn === CARD_NAME) continue;
    if (frei && !frei.has(i)) continue;
    const cd = cardDB[cn];
    if (!cd || cd.cardType !== 'Spell') continue;
    // Stufen-Regel (16.12.2026): „level-1+“ meint die AKTUELLE Stufe der Handkopie (Castle of the Light Brigade senkt Support-Magic-Spells auf 0 → Senkung wirkungslos).
    const stufe = engine?.aktuelleStufe ? engine.aktuelleStufe(cd, pi, { handIdx: i }) : (cd.level || 0);   // stufe-ok: Rückfall ohne Engine
    if (stufe < 1) continue;
    out.push(i);
  }
  return out;
}

module.exports = {
  inherentAction: true,
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  /**
   * Refuse the cast when no level-1+ Spell exists in hand. Greys the
   * card out in hand UI rather than letting the player play into a
   * fizzle. Engine's spellPlayCondition is the canonical "this Spell
   * is unplayable right now" gate (covers Wisdom-cost / hand-lock /
   * etc. checks elsewhere).
   */
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    const cardDB = engine?._getCardDB?.() || {};
    return eligibleTargetIndices(ps, cardDB, engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      const cardDB = engine._getCardDB();
      let eligibleIndices = eligibleTargetIndices(ps, cardDB, engine, pi);
      if (eligibleIndices.length === 0) {
        // spellPlayCondition should have caught this, but defend if
        // hand state shifted between play-time and resolution.
        gs._spellCancelled = true;
        return;
      }

      // ── Screen-wide arcane burst BEFORE the picker so the player
      // sees the spectacle as the prompt opens. The picker overlays
      // the screen anyway — the burst is rendered behind it on
      // z-index 9700 (prompts run higher), so they layer correctly.
      engine._broadcastEvent('divine_magic_burst');
      await engine._delay(400);
      // Mit dem Auftritt ist die Karte zugesagt: ein Effekt, der sie wirkt, zahlt erst jetzt (Aurora Borealis löscht die beiden anderen Spells) — Handplätze neu lesen.
      eligibleIndices = eligibleTargetIndices(ps, cardDB, engine, pi);
      if (eligibleIndices.length === 0) { gs._spellCancelled = true; return; }

      // ── In-hand pick — the player clicks a Spell directly in their
      // hand row (no gallery). `pickHandCard` is the canonical
      // click-the-card-in-hand prompt; it returns
      // `{ cardName, handIndex }` on confirm or `{ cancelled: true }`
      // on cancel. ──
      const handPick = await engine.promptGeneric(pi, {
        type: 'pickHandCard',
        title: CARD_NAME,
        description: 'Click a level-1+ Spell in your hand to reveal it. Its level is reduced by 3 this turn.',
        eligibleIndices,
        confirmLabel: '✨ Reveal!',
        cancellable: true,
      });

      if (!handPick || handPick.cancelled || !handPick.cardName) {
        gs._spellCancelled = true;
        return;
      }
      const chosenName = handPick.cardName;

      // Reveal to opponent.
      engine._broadcastEvent('card_reveal', { cardName: chosenName, playerIdx: pi });
      const ereignis = await engine.aufdeckEreignis(pi, [chosenName], { zone: 'hand', source: CARD_NAME });   // W85c (Atta, Al 29.10.): aufgedeckt = EIN Ereignis, sofort (in Textreihenfolge); ein Zuhörer (Atta) darf die Karte löschen
      await engine._delay(400);

      // Welle 14 (Q165, Al): Rabatt nur fuer die EINE offenbarte Kopie (Handindex),
      // nicht namensweit. Fehlt der Index (Altclient), bleibt die erste Kopie des Namens.
      if (ereignis?.geloescht?.includes(chosenName)) { engine.sync(); return; }   // Atta hat DIE aufgedeckte Karte gelöscht: eine zweite gleichnamige bleibt unberührt
      let handIdx = Number.isInteger(handPick.handIndex) ? handPick.handIndex : -1;
      if (handIdx < 0 || ps.hand[handIdx] !== chosenName) handIdx = ps.hand.indexOf(chosenName);
      if (handIdx >= 0) {
        if (!ps._handLevelOffsetsTransient) ps._handLevelOffsetsTransient = {};
        if (!ps._handLevelOffsetsExpireTurn) ps._handLevelOffsetsExpireTurn = {};
        ps._handLevelOffsetsTransient[handIdx] = (ps._handLevelOffsetsTransient[handIdx] || 0) - 3;   // addiert sich mit anderen Senkungen derselben Kopie (Magic Modifier), egal in welcher Reihenfolge
        ps._handLevelOffsetsExpireTurn[handIdx] = gs.turn;
      }

      engine.log('divine_gift_magic', {
        player: ps.username,
        spell: chosenName,
        amount: 3,
      });
      engine.sync();
    },
  },
};
