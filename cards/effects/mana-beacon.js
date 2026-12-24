// ═══════════════════════════════════════════
//  CARD EFFECT: "Mana Beacon"
//  Spell (Support Magic Lv0, Normal)
//  Pollution archetype.
//
//  Discard any number of cards from your hand and
//  remove the same number of Pollution Tokens from
//  the board (either side). You may then immediately
//  use a Spell whose effect includes placing Pollution
//  Tokens as an additional Action.
//
//  Two-step interaction:
//    1. The player clicks hand cards to MARK them
//       for discard (the standard `handPick` prompt,
//       capped at the number of Pollution Tokens on
//       the board across both sides). On confirm,
//       every marked card is discarded together.
//    2. The player then clicks that many Pollution
//       Tokens on the board to remove. If they
//       discarded the max possible — one per token
//       on the board — every Token is removed
//       automatically without a click prompt.
//
//  Removed Tokens evaporate visually (pollution
//  evaporate animation fires per token via
//  `_pollution-shared`'s `_removeTokenInstance`,
//  which also untracks the instance so the Token
//  isn't sent to any pile — it's gone from the
//  game entirely).
//
//  Gated by spellPlayCondition: grayed out in
//  hand while there are zero Pollution Tokens on
//  the board.
// ═══════════════════════════════════════════

const {
  countAllPollutionTokens,
  getAllPollutionTokens,
  _removeTokenInstance,
} = require('./_pollution-shared');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Mana Beacon';

/** Spell, dessen Effekt Pollution Tokens legt. */
function legtTokens(engine, name) {
  return engine._getCardDB()[name]?.cardType === 'Spell' && !!loadCardEffect(name)?.placesPollutionTokens;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'pollution_evaporate' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (!engine) return true;
    // „Discard any number of cards" schließt 0 ein (Spielgestalter 23.12.2026): auch ohne Token oder ohne Abwurfkarte spielbar, solange die Karte etwas bewirken kann —
    // Karten gegen Tokens tauschen oder danach einen Pollution-Spell wirken.
    if ((ps.hand || []).length >= 2 && countAllPollutionTokens(engine) > 0) return true;
    return (ps.hand || []).some(n => n !== CARD_NAME && legtTokens(engine, n));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) return;

      const totalTokens = countAllPollutionTokens(engine);

      // Eligible hand cards = everything except the spell itself (still in
      // hand during resolution). Track by hand INDEX so duplicate names
      // don't collapse into one pick.
      const eligibleIndices = [];
      for (let i = 0; i < ps.hand.length; i++) {
        if (i === ps.hand.indexOf(ctx.cardName) && ps.hand[i] === ctx.cardName) {
          // Skip the first occurrence of Mana Beacon itself — the resolving copy.
          continue;
        }
        eligibleIndices.push(i);
      }

      const maxExchange = Math.min(eligibleIndices.length, totalTokens);

      // ── Step 1: handPick — click hand cards to MARK for discard ──
      // Uses the same in-hand click UI as Wheels / Horn / Shard of Chaos:
      // player marks 0…maxExchange cards, then presses the confirm button.
      const pickResult = maxExchange === 0 ? { selectedCards: [] } : await engine.promptGeneric(pi, {
        type: 'handPick',
        title: CARD_NAME,
        description: `Mark up to ${maxExchange} card${maxExchange === 1 ? '' : 's'} to discard. You'll then remove that many Pollution Tokens from the board.`,
        eligibleIndices,
        maxSelect: maxExchange,
        minSelect: 0,
        confirmLabel: '📡 Discard',
        cancellable: true,
      });
      if (!pickResult || pickResult.cancelled) {
        gs._spellCancelled = true;
        return;
      }

      const selected = pickResult.selectedCards || [];

      // Commit discards — sort by hand index descending so the splices don't
      // shift later indices mid-loop.
      const sortedDescend = [...selected].sort((a, b) => b.handIndex - a.handIndex);
      // ★ W74c: Boris darf den Abwurf (Kosten, „any number") ignorieren — einmal nach der Wahl, vor dem ersten Abwurf. „Remove the same number of Pollution
      // Tokens" hängt an den tatsächlich abgeworfenen Karten: bei Verzicht 0 Tokens.
      const borisVerzicht = await engine.borisVerzicht(pi, selected.length, { source: CARD_NAME, skipVoidsEffect: true });
      // „Discard any number of cards … " = EIN Abwurfvorgang: in einer Abwurf-Klammer, damit „2 or more cards at the same time"-Karten
      // (Cute Bunny: Ziehen bzw. Beschwörung aus der Hand) den Stapel als EINEN Vorgang sehen (`onForcedDiscardBatchEnd`).
      await engine.withDiscardBatch(pi, { source: CARD_NAME }, async () => {
        for (const { handIndex, cardName } of (borisVerzicht ? [] : sortedDescend)) {
          if (handIndex < 0 || handIndex >= ps.hand.length) continue;
          const actualName = ps.hand[handIndex];
          if (actualName !== cardName) {
            // Name drifted between prompt and commit — be conservative and skip.
            continue;
          }
          // v1394: Abwurf über die zentrale Funktion.
          await engine.actionDiscardHandCard(pi, actualName, handIndex, { source: 'Mana Beacon', _noGlow: true });
        }
      });
      const discardedCount = borisVerzicht ? 0 : selected.length;
      engine.sync();
      await engine._delay(250);

      // ── Step 2: remove `discardedCount` Pollution Tokens ──
      // If the player discarded the maximum — one card per token on the
      // board — every Token is removed automatically, no click prompt.
      // Otherwise, the player clicks which tokens to remove.
      const allTokens = getAllPollutionTokens(engine);

      let removalList = [];
      if (discardedCount === 0) {
        removalList = [];   // W74c: Boris hat den Abwurf ignoriert — 0 Karten abgeworfen, 0 Tokens entfernt
      } else if (discardedCount >= allTokens.length) {
        // All of them — auto-select the entire pool.
        removalList = allTokens.slice();
      } else {
        // Click-to-target N tokens. Build the target list with the standard
        // equip-style IDs so the board highlights / click-toggles each
        // token slot normally.
        const targets = allTokens.map(inst => ({
          id: `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
          type: 'equip', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          cardName: inst.name, cardInstance: inst,
        }));

        const selectedIds = await engine.promptEffectTarget(pi, targets, {
          title: `${CARD_NAME} — Remove Pollution`,
          description: `Click ${discardedCount} Pollution Token${discardedCount === 1 ? '' : 's'} to evaporate.`,
          confirmLabel: '☁️ Evaporate!',
          confirmClass: 'btn-info',
          cancellable: false,
          maxTotal: discardedCount,
          minRequired: discardedCount,
        });
        removalList = (selectedIds || [])
          .map(id => targets.find(t => t.id === id)?.cardInstance)
          .filter(Boolean);
      }

      // Actually evaporate them (broadcasts pollution_evaporate per token,
      // untracks instance, clears board slot — no pile routing).
      for (const inst of removalList) {
        await _removeTokenInstance(engine, inst, CARD_NAME);
      }

      engine.sync();
      await engine._delay(300);

      // ── Step 3: offer an immediate Pollution-placing Spell ──
      // Unchanged from the previous implementation — register a one-shot
      // additional-action type keyed to `placesPollutionTokens: true`.
      const cardDB = engine._getCardDB();
      const typeId = 'mana_beacon_placer';
      engine.registerAdditionalActionType(typeId, {
        label: 'Play a Pollution Spell',
        allowedCategories: ['spell'],
        filter: (cardData) => {
          if (!cardData) return false;
          if (cardData.cardType !== 'Spell') return false;
          const script = loadCardEffect(cardData.name);
          return !!script?.placesPollutionTokens;
        },
      });
      engine.grantAdditionalAction(ctx.card, typeId);

      const eligibleHandSpells = (ps.hand || []).filter(n => {
        const cd = cardDB[n];
        if (!cd || cd.cardType !== 'Spell' || engine.isHandPlayLocked(pi, n)) return false;
        const script = loadCardEffect(n);
        return !!script?.placesPollutionTokens;
      });

      if (eligibleHandSpells.length === 0) {
        engine.expireAdditionalAction(ctx.card);
        engine.log('mana_beacon', {
          player: ps.username, discarded: discardedCount,
          removed: removalList.length, cast: false, reason: 'no_eligible_spell',
        });
        return;
      }

      const actionResult = await engine.performImmediateAction(pi, heroIdx, {
        title: CARD_NAME,
        description: 'You may immediately play a Pollution-placing Spell.',
        allowedCardTypes: ['Spell'],
        cardNameFilter: (n) => !!loadCardEffect(n)?.placesPollutionTokens,
        skipAbilities: true,
        heroOwner: ctx.cardHeroOwner ?? pi,   // übernommener Nutzer: seine Brettseite, nicht der eigene Hero am gleichen Platz
      });
      engine.expireAdditionalAction(ctx.card);

      engine.log('mana_beacon', {
        player: ps.username,
        discarded: discardedCount,
        removed: removalList.length,
        cast: !!actionResult?.played,
        castCard: actionResult?.cardName || null,
      });
      engine.sync();
    },
  },
};
