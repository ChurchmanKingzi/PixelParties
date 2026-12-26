// ═══════════════════════════════════════════
//  CREATURE: "Yolomungandr, Ender of Coolness"
//  Lvl 3, 250 HP.
//
//  On summon: delete every card in your Coolness
//  Stack. Deal 30 × cards-deleted damage to all
//  Heroes your opponent controls OR all Creatures
//  your opponent controls.
//
//  At the end of each of your turns: deal 30 ×
//  (current Stack size) damage to all Heroes your
//  opponent controls OR all Creatures your
//  opponent controls.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Yolomungandr, Ender of Coolness';
const PER_CARD = 30;
// Manifest spectacle timing — same shape as Dark Deepsea God's
// summon (2500 ms total, hit ~midpoint before damage resolves so
// the boss is fully on-screen when the AoE lands).
const MANIFEST_FULL_MS = 2500;
const MANIFEST_HALF_MS = 1250;

module.exports = {
  activeIn: ['support'],

  // CPU: die eigene Schlange trifft die Heroes.
  cpuResponse(engine, kind, promptData) {
    if (kind === 'generic' && promptData?.type === 'optionPicker' && promptData.title === CARD_NAME) return { optionId: 'heroes' };
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'support') return;
      // Only the actual placement firing.
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const stackSize = engine.getCoolnessStackSize(pi);
      const damage = PER_CARD * stackSize;

      // Boss-summon spectacle — full-board cyan/brass manifest of the
      // Yolomungandr.png sprite, paired with the standard hero-style
      // announcement. Wait to the manifest midpoint so the boss is
      // fully on-screen when the Stack-delete + AoE land.
      engine._broadcastEvent('yolomungandr_manifest', { owner: pi });
      engine._broadcastEvent('hero_announcement', { text: `${CARD_NAME} ends it all!` });
      await engine._delay(MANIFEST_HALF_MS);

      // Delete the entire Stack (always; even if empty, no-op).
      if (stackSize > 0) {
        await ctx.deleteCoolnessStack(pi, { source: CARD_NAME });
      }
      // Let the second half of the manifest play out before the AoE
      // resolves — the spectacle reads better when the prompt opens
      // after the sprite has fully landed.
      await engine._delay(MANIFEST_FULL_MS - MANIFEST_HALF_MS);

      if (damage <= 0) return;
      await fireGroupChoice(ctx, damage);
    },

    onTurnEnd: async (ctx) => {
      if (ctx.cardZone !== 'support') return;
      if (ctx.activePlayer !== ctx.cardOwner) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const stackSize = engine.getCoolnessStackSize(pi);
      if (stackSize <= 0) return;

      // Own-side reveal first — the controller sees Yolomungandr's
      // portrait flash so they know which card just triggered the
      // end-of-turn AoE before they're asked to pick the target group.
      const ownSid = engine.gs.players[pi]?.socketId;
      if (ownSid) engine.io?.to(ownSid).emit('card_reveal', { cardName: CARD_NAME, playerIdx: pi });
      await engine._delay(450);

      await fireGroupChoice(ctx, PER_CARD * stackSize, /* postPromptReveal */ true);
    },
  },
};

async function fireGroupChoice(ctx, damage, postPromptReveal = false) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const oppIdx = engine.opponentOf(pi);
  const oppPs = engine.gs.players[oppIdx];
  if (!oppPs) return;

  // „all Heroes … OR all Creatures …": eine Wahl zwischen zwei Effekten — die trifft Gerrymander (Entscheidung 172, Spielgestalter 26.12.2026).
  const wahl = await engine.promptGeneric(pi, {
    type: 'optionPicker',
    title: CARD_NAME,
    description: `Deal ${damage} damage to all Heroes OR all Creatures ${oppPs.username} controls.`,
    options: [
      { id: 'heroes', label: '🔥 Heroes' },
      { id: 'creatures', label: '🔥 Creatures' },
    ],
    cancellable: false,
    gerrymanderEligible: true,
  });
  const target = wahl?.optionId === 'creatures' ? 'creatures' : 'heroes';

  // Opponent + spectator reveal AFTER the controller commits to a
  // target group — keeps the AoE direction a surprise until the
  // player has chosen, then flashes Yolomungandr's portrait on the
  // opponent's screen as the precursor to the damage hitting.
  if (postPromptReveal) {
    const oppSid = oppPs?.socketId;
    if (oppSid && engine.io) engine.io.to(oppSid).emit('card_reveal', { cardName: CARD_NAME, playerIdx: pi });
    if (engine.room?.spectators?.length && engine.io) {
      for (const spec of engine.room.spectators) {
        if (spec.socketId) engine.io.to(spec.socketId).emit('card_reveal', { cardName: CARD_NAME, playerIdx: pi });
      }
    }
    await engine._delay(450);
  }

  // SCHADENSTYP `creature` seit v520 (vorher `destruction_spell`) —
  // dieselbe Fehlzuweisung wie bei Phatnir, samt derselben Folge:
  // Dark Ocean blockt den Schaden jetzt. Von Al so entschieden.
  // ★★ v1185: Flaechenklammer ergaenzt („Interference"). Beide Modi
  // treffen eine ganze Seite in EINEM Schlag. Das Anti-AoE-Fenster
  // (Deepsea Idol) oeffnet der Kreaturen-Batch selbst.
  // ★ v1392: beide Varianten über die EINE Stelle für Mehrfachtreffer.
  const ziele = [];
  if (target === 'heroes') {
    // Kontrolle statt Seite (Styx 28.9.): „all Heroes your opponent CONTROLS".
    for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oppIdx)) {
      if (h?.name && h.hp > 0) ziele.push({ type: 'hero', owner: physOwner, heroIdx: hi });
    }
    for (const inst of engine.heldKreaturenZiele(oppIdx)) ziele.push({ type: 'creature', inst });   // White Sacrificial Bull zählt als Hero
  } else {
    for (const inst of engine.cardInstances) {
      if ((inst.controller ?? inst.owner) === oppIdx && inst.zone === 'support') {   // Kontrolle statt Seite
        const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];   // wirksame Daten (Als Sweep 9.10.)
        if (cd && hasCardType(cd, 'Creature')) ziele.push({ type: 'creature', inst });
      }
    }
  }
  if (ziele.length > 0) {
    await ctx.dealDamageToTargets(ziele, {
      damage, damageType: 'creature', hitDelay: 0, istFlaeche: true,   // Redirecting Aura darf je Treffer fragen; Surprise- und Nach-Ziel-Fenster AN (AoE-Prinzip, Schritt „Reagieren"): die Gruppenwahl ist keine Zielwahl und oeffnet sie nicht selbst
    });
  }
}
