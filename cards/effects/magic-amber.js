// COST-DISCARD-CHANNEL: n/a fuer den Haupteffekt — dort wirft der GEGNER ab.
//   Die eigenen Kosten („eine Karte abwerfen, um das Juwel zu behalten")
//   sitzen im geteilten Helfer `_magic-gem-shared.js` (v1041).
// ═══════════════════════════════════════════
//  CARD EFFECT: "Magic Amber"
//  Artifact (Normal, Cost 2)
//
//  Your opponent chooses a card from their hand
//  and discards it.
//  You may discard a card from your hand to keep
//  this card in your hand. Once per turn.
// ═══════════════════════════════════════════

const { canPlayMagicGem, maybeKeepGemInHand, stempelGem } = require('./_magic-gem-shared');
const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // Slow, Spreading Rumor, At the Source of the Light

const CARD_NAME = 'Magic Amber';

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { stempelGem(engine, pi, CARD_NAME); },

  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten/Einmal-Stempel; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // CPU: alwaysCommit — Sofort-Handdisruption (Gegner discardet) — der Immediate-Score gewichtet Gegner-Handverlust nicht, das Gate lehnte 100% ab.
  // planArtifactPlay filtert Bezahlbarkeit bereits; entspricht der
  // dokumentierten Artifact-Politik "played as soon as affordable".
  cpuMeta: { alwaysCommit: true },
  activeIn: ['hand'],

  canActivate(gs, pi) {
    if (!canPlayMagicGem(gs, pi, CARD_NAME) || gegnerHandGesperrt(gs, pi)) return false;
    // Even with an empty opp hand, Amber's keep-in-hand recycle is still
    // valuable, so don't gate on opp hand size — the discard step just
    // fizzles harmlessly via actionPromptForceDiscard's empty-hand guard.
    return true;
  },

  resolve: async (engine, pi) => {
    const oi = engine.opponentOf(pi);

    // Main effect: opponent picks a card from THEIR hand to discard.
    await engine.actionPromptForceDiscard(oi, 1, {
      title: CARD_NAME,
      source: CARD_NAME,
      description: 'Your opponent played Magic Amber. Choose a card to discard.',
    });

    return await maybeKeepGemInHand(engine, pi, CARD_NAME);
  },
};
