// ═══════════════════════════════════════════
//  CARD EFFECT: "Voice in your Head"
//  Spell (Magic Arts Lv0, Normal)
//
//  Restrictions:
//    • Per-hero: only an Ascended Hero may cast.
//    • Hand must be under 8 cards (the spell
//      itself is still in hand during resolve;
//      Supply Chain uses the same off-by-one).
//
//  Effect:
//    Draw cards until the hand reaches 7 (i.e.
//    8 minus the resolving spell). Drawn one at
//    a time with the engine's standard staggered
//    delay (`actionDrawCards`).
//
//  Action economy:
//    `inherentAction: true` — declared statically
//    so the engine's getPlayableActionCards filter
//    (which gates Main-Phase plays on either an
//    inherent action or an additional-action
//    provider) sees Voice as playable in BOTH
//    Main Phases AND post-action Action Phase.
//    The runtime `_spellFreeAction` flag would
//    only refund AFTER the static gate already
//    rejected the play in Main Phase.
//
//  Animation:
//    Thought + lightbulb bubbles drift up from
//    the casting hero (existing `thought_bubbles`
//    play_zone_animation type — same one Brilliant
//    Idea uses).
// ═══════════════════════════════════════════

const { andereHandIndizes } = require('./_hand-resolve');

const HAND_TARGET = 7;
/** So viele Karten zieht Voice jetzt: bis 7 „andere" Handkarten — aus Crestinas Vorrat gespielt zählt sie selbst nicht zur Hand. */
const zuZiehen = (ps) => HAND_TARGET - andereHandIndizes(ps, 'Voice in your Head').length;

function _heroIsAscended(hero, cardDB) {
  if (!hero?.name || hero.hp <= 0) return false;
  return cardDB[hero.name]?.cardType === 'Ascended Hero';
}

function _playerHasAscendedHero(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps) return false;
  const cardDB = engine?._getCardDB ? engine._getCardDB() : null;
  if (!cardDB) return false;
  return engine.heroesControlledBy(pi).some(({ hero }) => _heroIsAscended(hero, cardDB));   // auch ein übernommener
}

const { heldSeite } = require('./_hooks');   // Als Befund 29.9.: Brettseite geliehener Helden
const { drawBlockedFor } = require('./_draw-block-shared');   // D1: Regel von Al
module.exports = {
  // D1 (S03-24, Regel von Al): Zug + Zusatzaktion - der Zug ist der ganze Nutzen (die Zusatzaktion erstattet nur die eigene Aktion):
  // unter Hand-/Zieh-Sperre nicht spielbar (Praezedenz Haste/Supply Chain; Gate unten in `canPlayWithHero`, bewusst OHNE die
  // Loader-Flaggen `blockedBy*Lock`, die die KI auf "immer spielen" stellen wuerden). Tuscan Artist bleibt unveraendert (nicht geprueft).

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'thought_bubbles' }, impactMs: 260,
  },

  // Static declaration — Voice doesn't consume an action in EITHER
  // phase. This is the playability gate the engine consults at UI-fill
  // time (getPlayableActionCards), so without it the spell greys out in
  // Main Phase.
  inherentAction: true,

  // Cheap player-level pre-filter: greys the card out entirely when
  // no Ascended Hero exists or the hand is already at cap.
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (zuZiehen(ps) <= 0) return false;
    return _playerHasAscendedHero(gs, pi, engine);
  },

  // Per-hero gate: only Ascended Heroes can cast Voice. Greys out
  // non-Ascended Heroes from being able to host the spell.
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // W5b-Z4 (Al, Welle 5): auch gegen Tuscan Artist nur dann nicht spielbar, wenn die Zugmenge genau 2 oder 3 betrüge.
    if (drawBlockedFor(engine, pi, zuZiehen(ps))) return false;   // D1 (S03-24): reiner Zug - Hand-/Zieh-Sperre
    if (zuZiehen(ps) <= 0) return false;
    return _heroIsAscended(gs.players[heldSeite(gs, pi, heroIdx)]?.heroes?.[heroIdx], engine._getCardDB());
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = ctx.gameState;
      const pi      = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps      = gs.players[pi];
      if (!ps) return;

      const drawCount = zuZiehen(ps);
      if (drawCount <= 0) {
        // Defensive: spellPlayCondition gates this, but a pre-resolve
        // discard hook could theoretically push the hand to 8+.
        gs._spellCancelled = true;
        return;
      }

      const choice = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Voice in your Head',
        message: `Draw ${drawCount} card${drawCount !== 1 ? 's' : ''} (to 7 in hand).`,
        confirmLabel: `🧠 Listen! (+${drawCount})`,
        confirmClass: 'btn-info',
        cancellable: true,
      });
      if (!choice || choice.cancelled) {
        gs._spellCancelled = true;
        return;
      }

      // Thought bubbles drift up from the casting hero (same emoji set
      // Brilliant Idea uses — already wired into the client renderer).
      engine._broadcastEvent('play_zone_animation', {
        type: 'thought_bubbles', owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1,   // Als Befund 29.9.: Brettseite des Wirkers
      });
      await engine._delay(400);

      const gezogen = await engine.actionDrawCards(pi, drawCount, { bis: HAND_TARGET });

      engine.log('voice_in_your_head', { player: ps.username, drawn: gezogen.length });
      engine.sync();
    },
  },
};
