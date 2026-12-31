// ═══════════════════════════════════════════
//  CARD EFFECT: "Ancestral Ruins"
//  Spell (Magic Arts Lv2, Area) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "If the user is "Balta, the Ancestral Student" or "Balta, the Ancestral Master", using this Spell counts as an
//  additional Action. Whenever a player draws a level 2 or higher Spell, except through this effect, they may
//  permanently reveal that Spell in their hand to draw an additional card."
//
//  Gilt für beide Spieler und jeden Zug vom Deck. Ein schon offener Spell (zweite Ruins, `revealOnEnterHand`) kann
//  nicht noch einmal aufgedeckt werden (Spielgestalter 31.12.2026). Hintergrund: `app-areas.jsx`.
// ═══════════════════════════════════════════

const { heldSeite, hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Ancestral Ruins';
const BALTAS = ['Balta, the Ancestral Student', 'Balta, the Ancestral Master'];
const AB_STUFE = 2;

module.exports = {
  spellVisual: { impact: { type: 'gold_sparkle' }, impactMs: 260 },
  activeIn: ['hand', 'area'],

  inherentAction: (gs, pi, heroIdx) => BALTAS.includes(gs.players[heldSeite(gs, pi, heroIdx)]?.heroes?.[heroIdx]?.name),

  cpuResponse(engine, art, daten) {
    if (art !== 'generic' || daten?.type !== 'confirm') return undefined;
    return { confirmed: true };
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      engine._broadcastEvent('play_ancestral_fx', { type: 'ruins', from: { owner: ctx.cardHeroOwner, heroIdx: ctx.cardHeroIdx, zoneSlot: -1 }, to: [] });
      await engine._delay(700);
      await engine.placeArea(ctx.cardOwner, ctx.card);
    },

    onDraw: async (ctx) => {
      if (ctx.cardZone !== 'area' || ctx._drawSource === CARD_NAME) return;
      const engine = ctx._engine, pi = ctx.playerIdx, name = ctx.drawnCardName;
      const ps = engine.gs.players[pi];
      const cd = engine._getCardDB()[name];
      if (!ps || !cd || !hasCardType(cd, 'Spell') || engine.aktuelleStufe(cd, pi, { handIdx: ps.hand.lastIndexOf(name) }) < AB_STUFE) return;
      const script = loadCardEffect(name);
      if (script?.revealOnEnterHand || script?.revealAlwaysInHand) return;
      if (ps.handLocked || ps.drawLocked || !ps.mainDeck?.length || engine.spielerIstVonAreasAusgenommen(pi)) return;
      // Die gezogene Kopie liegt zuletzt in der Hand.
      const idx = ps.hand.lastIndexOf(name);
      if (idx < 0 || ps._permanentlyRevealedHandIndices?.[idx]) return;
      const ja = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: name, cancellable: true,
        message: `Permanently reveal ${name} to draw an additional card?`, confirmLabel: '📜 Reveal & draw', cancelLabel: 'No',
      });
      if (!ja || ja.cancelled) return;
      const i = ps.hand.lastIndexOf(name);
      if (i < 0 || ps._permanentlyRevealedHandIndices?.[i]) return;
      (ps._permanentlyRevealedHandIndices || (ps._permanentlyRevealedHandIndices = {}))[i] = true;
      if (ctx.drawnCard?.counters) ctx.drawnCard.counters._permanentlyRevealed = true;
      engine.log('ancestral_reveal', { player: ps.username, card: name });
      engine._broadcastEvent('play_ancestral_fx', { type: 'reveal', from: null, to: [], pl: pi });
      engine.sync();
      await engine._delay(350);
      await engine.actionDrawCards(pi, 1, { source: CARD_NAME });
    },
  },
};
