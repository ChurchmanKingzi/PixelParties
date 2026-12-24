// ═══════════════════════════════════════════
//  CARD EFFECT: "Shapeshift"
//  Spell (Summoning Magic Lv0, Normal)
//
//  Pick a Creature in the Support Zones of a Hero
//  you control (also a Hero you took control of,
//  see `heldenZonen` in _deepsea-shared.js), then pick a different-named Creature with
//  level ≤ that Creature's from your hand. The
//  two are swapped atomically — bounced creature
//  flies to hand, new creature flies in, new
//  creature's on-summon fires. Same UX /
//  animation as Deepsea Castle's click-to-swap.
//
//  Action economy:
//   • Inherent additional action as long as at
//     least 1 of your Creatures NOT summoned
//     this turn has an eligible replacement.
//   • When used as additional (Action Phase
//     after the main Action, or Main Phase),
//     only not-summoned-this-turn Creatures can
//     be targeted — the card has no "main
//     Action" to spend.
//   • When used with a main Action available
//     (Action Phase, fresh), ANY own Creature
//     is a valid target. If the bounced Creature
//     was NOT summoned this turn the spell
//     declares itself a free action
//     (`gs._spellFreeAction = true`) and the
//     main Action / consumed additional slot is
//     refunded by the server.
// ═══════════════════════════════════════════

// v876: Namensvergleiche ueber den BASISNAMEN (siehe CARD_API).
const { baseCardName } = require('./_hooks');

const {
  ownSupportCreatures,
  eligibleSwapReplacements,
  atomicSwap,
} = require('./_deepsea-shared');

const CARD_NAME = 'Shapeshift';

/** Effective level of a board Creature instance, factoring in active
 *  reducer hooks (Whoolmoth's rebate when every alive own Hero has a
 *  Creature in support, etc.). Read from the inst's controller's side
 *  — that's whose board state contributes the reducers. */
function _instLevel(engine, inst) {
  const cardDB = engine._getCardDB();
  const cd = cardDB[inst.name];
  if (!cd) return 0;
  const owner = inst.controller ?? inst.owner;
  return engine.effectiveCardLevel(cd, owner, { heroIdx: inst.heroIdx, inst });
}

/** Count own creatures on board whose turnPlayed predates the current turn. */
function _hasOldCreatureWithReplacement(engine, pi) {
  const gs = engine.gs;
  const turn = gs.turn || 0;
  const creatures = ownSupportCreatures(engine, pi, { needsLevel: true, waehlt: true, heldenZonen: true, quelle: CARD_NAME, zoneLeerNachRueckgabe: true });
  for (const inst of creatures) {
    if ((inst.turnPlayed || 0) >= turn) continue;
    const lvl = _instLevel(engine, inst);
    if (eligibleSwapReplacements(engine, pi, inst, lvl).length > 0) return true;
  }
  return false;
}

/** True if ANY own creature has an eligible replacement (no turn filter). */
function _hasAnySwappable(engine, pi) {
  const creatures = ownSupportCreatures(engine, pi, { needsLevel: true, waehlt: true, heldenZonen: true, quelle: CARD_NAME, zoneLeerNachRueckgabe: true });
  for (const inst of creatures) {
    const lvl = _instLevel(engine, inst);
    if (eligibleSwapReplacements(engine, pi, inst, lvl).length > 0) return true;
  }
  return false;
}

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine); spielbar, wenn es einen legalen eigenen Kandidaten gibt. Hier: „Choose a Creature in one of your Heroes' Support Zones".
  requiresTarget: true,

  // Ob sie als Zusatzaktion zählt, entscheidet erst eine Wahl beim Auflösen: vorher negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachWahl: true,
  // Inherent additional action is granted specifically when a not-
  // summoned-this-turn target with a valid replacement exists. The
  // engine consults this to decide whether the card can be played
  // without spending the turn's Action. Summon-locked players (e.g.
  // after an Infected Squirrel self-bounce) can't use this at all —
  // Shapeshift places a new Creature on the board.
  inherentAction: (gs, pi, heroIdx, engine) => {
    if (!engine) return false;
    if (gs.players[pi]?.summonLocked) return false;
    return _hasOldCreatureWithReplacement(engine, pi);
  },

  spellPlayCondition: (gs, pi, engine) => {
    if (gs.players[pi]?.summonLocked) return false;
    if (!engine) return true;
    return _hasAnySwappable(engine, pi);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }
      // Summon-lock catch-all. canActivate / spellPlayCondition should
      // already block this, but we re-check here since the server's
      // spell pipeline can reach onPlay via routes that didn't call
      // those predicates (surprise flips, chained reactions, etc.).
      if (ps.summonLocked) { gs._spellCancelled = true; return; }
      const cardDB = engine._getCardDB();

      // "Played as an additional action" heuristic: either not in the
      // Action Phase at all (Main Phase casts never spend an Action to
      // begin with, so there's no main-Action slot in play) OR the
      // main Action has already been consumed earlier in the Action
      // Phase. In either case the card fills only the additional-action
      // slot and is bound by the not-summoned-this-turn restriction.
      const isActionPhase = gs.currentPhase === 3;
      const actionAlreadyUsed = isActionPhase && (ps.heroesActedThisTurn?.length || 0) > 0;
      const asAdditional = !isActionPhase || actionAlreadyUsed;

      // Build the pickable-creature list — filtered by the additional-
      // action restriction when applicable.
      const turn = gs.turn || 0;
      const allOwn = ownSupportCreatures(engine, pi, { needsLevel: true, waehlt: true, heldenZonen: true, quelle: CARD_NAME, zoneLeerNachRueckgabe: true });
      const creatures = asAdditional
        ? allOwn.filter(inst => (inst.turnPlayed || 0) < turn)
        : allOwn;
      // Only offer creatures that actually have at least one valid
      // replacement — otherwise the hand-pick prompt would dead-end.
      const pickable = creatures.filter(inst => {
        const lvl = _instLevel(engine, inst);
        return eligibleSwapReplacements(engine, pi, inst, lvl).length > 0;
      });
      if (pickable.length === 0) { gs._spellCancelled = true; return; }

      // ── Step 1: pick which own Creature to bounce ─────────────────
      const zones = pickable.map(inst => {
        const seite = engine.physicalSide(inst);   // Held/Slot gibt es auf beiden Brettern
        const hero = gs.players[seite]?.heroes?.[inst.heroIdx];
        const lvl = _instLevel(engine, inst);
        return {
          owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          label: `${hero?.name || 'Hero'} — ${inst.name} (Lv${lvl}, Slot ${inst.zoneSlot + 1})`,
        };
      });
      const picked = await ctx.promptZonePick(zones, {
        title: CARD_NAME,
        description: asAdditional
          ? 'Pick one of your Creatures NOT summoned this turn to swap OUT.'
          : 'Pick one of your own Creatures to swap OUT.',
        cancellable: true,
        // Es wird eine KARTE gewaehlt, nicht ein Platz: ein Klick auf den Helden
        // darf nicht stillschweigend dessen linkeste waehlen (s. promptZonePick).
        heroShortcut: false,
      });
      if (!picked) { gs._spellCancelled = true; return; }
      const chosenInst = pickable.find(i =>
        i.heroIdx === picked.heroIdx && i.zoneSlot === picked.slotIdx
        && (picked.owner ?? engine.physicalSide(i)) === engine.physicalSide(i)
      );
      if (!chosenInst) { gs._spellCancelled = true; return; }
      const chosenName = chosenInst.name;
      const chosenLevel = _instLevel(engine, chosenInst);
      const bouncedWasThisTurn = (chosenInst.turnPlayed || 0) >= turn;

      // ── Step 2: pick the replacement in hand via pickHandCard ─────
      const replacements = eligibleSwapReplacements(engine, pi, chosenInst, chosenLevel);
      if (replacements.length === 0) { gs._spellCancelled = true; return; }
      const eligibleNames = new Set(replacements.map(r => r.name));
      const eligibleIndices = [];
      for (let i = 0; i < (ps.hand || []).length; i++) {
        if (eligibleNames.has(ps.hand[i])) eligibleIndices.push(i);
      }
      // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): auch Plaetze in Crestinas Vorrat (`creationEligibleIndices`).
      const vorratIndices = [];
      if (engine.isCreationZoneUsable(pi)) {
        (ps.creationZone || []).forEach((n, i) => { if (eligibleNames.has(n)) vorratIndices.push(i); });
      }
      const rpick = await engine.promptGeneric(pi, {
        type: 'pickHandCard',
        title: `${CARD_NAME} — Swap In`,
        description: `Pick a different-named Creature with level ${chosenLevel} or lower to take ${chosenName}'s place.`,
        instruction: 'Click a highlighted card in your hand.',
        eligibleIndices,
        creationEligibleIndices: vorratIndices,
        cancellable: true,
      });
      if (!rpick || rpick.cancelled) { gs._spellCancelled = true; return; }
      if (rpick.fromCreation && !vorratIndices.includes(rpick.handIndex)) { gs._spellCancelled = true; return; }
      const newName = rpick.cardName;
      if (!newName) { gs._spellCancelled = true; return; }
      // Read the replacement's effective level from its hand index when
      // available (so per-slot offsets like Rocky Slime count). Falls
      // back to a pi-scoped read otherwise.
      const newHandIdx = rpick.fromCreation ? -1 : (ps.hand || []).indexOf(newName);
      const newLevel = engine.effectiveCardLevel(
        cardDB[newName], pi,
        newHandIdx >= 0 ? { handIdx: newHandIdx } : {},
      );
      if (newLevel > chosenLevel || baseCardName(newName) === baseCardName(chosenName)) {   // v876
        gs._spellCancelled = true; return;
      }

      // ── Step 3: atomic swap ───────────────────────────────────────
      // atomicSwap calls the replacement Creature's beforeSummon hook.
      // On abort (tribute/sacrifice prompt cancelled) it returns null
      // and we bail out of Shapeshift without logging a swap.
      const swap = await atomicSwap(engine, pi, chosenInst, newName, CARD_NAME);
      if (!swap) { gs._spellCancelled = true; return; }
      if (swap.negiert) { engine.sync(); return; }   // Cool Rescuer Monia & Co.: Spell ist benutzt, getauscht wird nicht
      if (!swap.platzierungNegiert) engine.log('shapeshift_swap', {   // Off Duty: zurückgenommen, aber nichts platziert
        player: ps.username, bounced: chosenName, placed: newName,
        bouncedLevel: chosenLevel, placedLevel: newLevel,
      });

      // Free-action refund: swapping a Creature NOT summoned this turn
      // doesn't consume the main Action / additional slot. The server
      // reads _spellFreeAction after the spell resolves and refunds the
      // consumed slot.
      if (!bouncedWasThisTurn) {
        gs._spellFreeAction = true;
      }
      engine.sync();
    },
  },
};
