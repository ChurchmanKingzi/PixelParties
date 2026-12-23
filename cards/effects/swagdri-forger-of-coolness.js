// ═══════════════════════════════════════════
//  CREATURE: "Swagdri, Forger of Coolness"
//  When this Creature is the top of your Coolness
//  Stack, you may summon it as an inherent
//  additional Action from there.
//
//  Once per turn, if the top of your Coolness
//  Stack is an Artifact, you may immediately play
//  it without paying its Cost as if it were part
//  of your hand. If you do, delete the Artifact
//  if it would be sent to the discard pile.
// ═══════════════════════════════════════════

const CARD_NAME = 'Swagdri, Forger of Coolness';
const HOPT_KEY  = 'swagdriPlayedArtifactThisTurn';

const hipdall = require('./hipdall-protector-of-coolness');
const summonFromStack = hipdall._summonFromStack;
const { spielweg, spieleKostenlos } = require('./_free-artifact-shared');

/** Die oberste Karte des Stacks, wie aus der Hand gespielt, aber gratis; Ablage → Gelöscht (`_free-artifact-shared.js`). */
const STACK_SPIEL = { stapel: 'coolnessStack', source: CARD_NAME, loescheAblage: true };

module.exports = {
  activeIn: ['support', 'coolnessStack'],
  summonableFromCoolnessStack: true,
  // Creatures with active effects use `creatureEffect`, not the
  // Ability `actionCost` flag.
  creatureEffect: true,

  async resolveFromCoolnessStack(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (engine.getCoolnessStackTop(pi) !== CARD_NAME) return { aborted: true, reason: 'not_top' };
    return summonFromStack(engine, pi, CARD_NAME);
  },

  /**
   * Activated effect (1/turn): if the top of the Stack is an Artifact,
   * play it for free as if from hand. The Artifact is deleted (instead
   * of discarded) when it would normally hit the discard pile.
   */
  canActivateCreatureEffect(ctx) {
    // Soft once-per-turn (per Swagdri instance).
    if (!ctx._borrowedUse && ctx.card?.counters?.[HOPT_KEY] === ctx._engine.gs.turn) return false;   // W12 (Q5): geliehene Verwendung ignoriert den Stempel
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const top = engine.getCoolnessStackTop(pi);
    if (!top) return false;
    // Nur die Kosten entfallen: alle Spielbedingungen und Limits des Artifacts gelten wie aus der Hand.
    return !!spielweg(engine, pi, top, STACK_SPIEL);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (!ctx._borrowedUse && ctx.card?.counters?.[HOPT_KEY] === engine.gs.turn) return false;
    const top = engine.getCoolnessStackTop(pi);
    if (!top) return false;
    if (!ctx.card.counters) ctx.card.counters = {};
    if (!ctx._borrowedUse) ctx.card.counters[HOPT_KEY] = engine.gs.turn;   // W13 (Al, Rueckfrage 9): geliehen = Stempel bleibt (und Abbruch loescht keinen fremden Stempel)
    if (await spieleKostenlos(engine, pi, top, STACK_SPIEL)) return;
    // ★ Z7 (A04-05): Abbruch/Fehlschlag verbraucht die Einmal-Nutzung NICHT (Regel 23.9), auch ein Abbruch in der eigenen Auswahl des Artifacts (die Karte liegt dann wieder
    // oben auf dem Stack) — der Zählerstempel geht zurück, und `false` hält auch die Engine-Rundensperre offen (ein blankes `return;` gilt dort als Erfolg).
    if (!ctx._borrowedUse) delete ctx.card.counters[HOPT_KEY];
    return false;
  },
};
