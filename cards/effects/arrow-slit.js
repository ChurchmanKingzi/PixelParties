// ═══════════════════════════════════════════
//  CARD EFFECT: "Arrow Slit"
//  Artifact (Reaction, cost 4)
//
//  Play immediately when you activate an "Arrow"
//  Artifact. That Artifact activates a second
//  time immediately after its first activation.
//
//  Implementation — Arrow Slit chains ON TOP of
//  the Arrow link. Chain resolution is LIFO, so
//  Arrow Slit runs BEFORE the Arrow it targets.
//  Arrow Slit's `resolve` hängt dem Pfeil-Glied
//  nur eine Nachaufloesung (`_nachAufloesung`) an;
//  wenn der Pfeil dann auflöst, ruft die Kette sie
//  sofort NACH der ersten Aktivierung auf — net
//  effect: the Arrow's resolve fires twice, aber
//  nur, wenn der Pfeil nicht vorher negiert wird.
//
//  All arrow `resolve`s are idempotent in
//  terms of arming (each call pushes another
//  modifier onto `hero._armedArrows`, so buffs
//  stack — Angelfeather goes +60 → +120, etc.)
//  and resolution-time side effects (Bomb
//  re-prompts for another Creature target,
//  Racket bounces a second Creature, Rainbow
//  draws another 2 cards). Arrow Slit picks the
//  most recent UN-RETRIGGERED Arrow owned by
//  its controller — this keeps two Arrow Slits
//  chained in a row from both targeting the
//  same Arrow (each marks its target with
//  `_retriggeredByArrowSlit`).
//
//  Arrow Slit is NOT flagged `isArrow` (it shoots
//  no arrow), but it IS an „Arrow" Artifact for
//  Archer and Darge (`istPfeilArtefakt`). Magic
//  Topaz (`isArrow`) is none: Slit can't answer it.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { pickLastUntriggeredArrowLink, noteArrowActivated, istPfeilArtefakt, nurPfeileUeberDerAttack } = require('./_arrows-shared');

const CARD_NAME = 'Arrow Slit';

module.exports = {
  isReaction: true,
  canActivate: () => false,

  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (!chainCtx?.chain || chainCtx.chain.length === 0) return false;
    // Need at least one reactable Arrow link owned by pi — the most
    // recent qualifies. Reject if there's nothing to retrigger.
    const target = pickLastUntriggeredArrowLink(pi, chainCtx.chain);
    if (!target) return false;
    // Ensure the chain is still a "live Attack" context — don't let
    // Arrow Slit chain onto a non-Attack chain that happens to contain
    // an Arrow (defensive; shouldn't happen given Arrow's own gate).
    const initial = chainCtx.chain.find(l => l.isInitialCard);
    if (!initial || initial.cardType !== 'Attack' || !nurPfeileUeberDerAttack(chainCtx.chain)) return false;   // darauf liegt eine andere Antwort: der Pfeil ist nicht mehr die oberste Karte
    // Each Arrow Slit retriggers exactly one Arrow at resolve time —
    // so the chain can only support as many Slits as the Arrows pi
    // already played. Reject when every existing Arrow is already
    // spoken for by a previously-chained Slit. The
    // `_retriggeredByArrowSlit` flag is only stamped at resolve time,
    // so during chain build we count Slits-already-chained vs
    // Arrows-available manually here. Negated Slits don't claim any
    // Arrow (their resolve skips), so they don't count against the
    // budget — same exemption their resolution path applies.
    let arrowsAvailable = 0;
    let slitsAlreadyChained = 0;
    for (const link of chainCtx.chain) {
      if (link.isInitialCard) continue;
      if (link.owner !== pi) continue;
      if (link.negated) continue;
      if (link._retriggeredByArrowSlit) continue;
      if (link.cardName === CARD_NAME) {
        slitsAlreadyChained++;
        continue;
      }
      if (istPfeilArtefakt(link.cardName)) arrowsAvailable++;
    }
    if (arrowsAvailable <= slitsAlreadyChained) return false;
    return true;
  },

  resolve: async (engine, pi, _selectedIds, _validTargets, chain, myIdx) => {
    // `myIdx` is Slit's position in the chain. Pass it so the picker
    // scans BACKWARDS from it — picking the Arrow chained immediately
    // before Slit, matching the card text's "when you activate an
    // Arrow Artifact". An Arrow chained ON TOP of Slit (e.g. the
    // player plays Slit first, then another Arrow afterwards) resolves
    // earlier in LIFO order and is NOT what Slit's text targets.
    noteArrowActivated(engine, pi, chain);   // selbst ein „Arrow" Artifact (Bow Sniper Darge, Spielgestalter 24.12.2026)
    const target = pickLastUntriggeredArrowLink(pi, chain, myIdx);
    if (!target) return false;
    const script = loadCardEffect(target.cardName);
    if (typeof script?.resolve !== 'function') return false;

    // Mark so a subsequent Arrow Slit on the same chain targets a
    // DIFFERENT Arrow. Set BEFORE the re-invocation so nested retriggers
    // (unlikely but possible) don't recurse onto the same link.
    target._retriggeredByArrowSlit = true;

    engine.log('arrow_slit_retrigger', {
      player: engine.gs.players[pi]?.username,
      arrow: target.cardName,
    });

    // W16d (A09-09): „activates a second time immediately AFTER its first activation" – die zweite Aktivierung hängt am Pfeil-Glied
    // und läuft erst, wenn dieses Glied wirklich auflöst (`_resolveReactionChain` ruft `_nachAufloesung`). Wird der Pfeil
    // vorher negiert (Misfire unter dem Slit), gibt es weder die erste noch die zweite Aktivierung.
    const vorher = target._nachAufloesung;
    target._nachAufloesung = async () => {
      if (typeof vorher === 'function') await vorher();
      try {
        // Same signature the reaction runner uses (engine, pi, null, null, chain, idx).
        await script.resolve(engine, pi, null, null, chain, null);
      } catch (err) {
        console.error(`[Arrow Slit] re-invoking ${target.cardName}.resolve threw:`, err.message);
      }
    };

    engine.sync();
    return true;
  },
};
