// ═══════════════════════════════════════════
//  CARD EFFECT: "Bottled Flame"
//  Potion — Alternating discard chain.
//  The player who "takes it" has all their
//  targets Burned permanently.
// ═══════════════════════════════════════════

const { runDiscardChain } = require('./_bottled-shared');

module.exports = {
  isPotion: true,
  // Either side ends up the "taker" — if it's the opponent on turn 1, all the
  // Burn applications on their targets fizzle through the shield; if it's the
  // CPU, we just self-Burn for nothing. Either way the card is wasted.
  firstTurnSafe: false,

  async resolve(engine, pi) {
    const gs = engine.gs;

    // Run the discard chain — opponent goes first
    const takerIdx = await runDiscardChain(engine, pi, 'Bottled Flame');
    // null = die Abwurfkette wurde negiert (Ambush the Scout). Bei
    // diesem Trank IST die Kette der Effekt, also ist die ganze Karte
    // negiert — kein Schaden, kein Status (Als Ruling 5.8.).
    if (takerIdx == null) return;
    const takerPs = gs.players[takerIdx];

    engine.log('bottled_take', { player: takerPs.username, potion: 'Bottled Flame' });

    // „All targets that player controls are Burned": eine Fläche ohne Schaden — wie Smoke Vial öffnet auch dieser Trank vorher die Hand-Reaktionen (Divine Gift of Rain, Barrier of Faith).
    // Kontrolle statt Seite; `owner` = Brettseite.
    const ziele = [];
    for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(takerIdx)) {
      if (hero?.name && hero.hp > 0 && !hero.statuses?.burned) ziele.push({ type: 'hero', owner: physOwner, heroIdx: hi, cardName: hero.name });
    }
    for (const inst of engine.cardInstances) {
      if ((inst.controller ?? inst.owner) !== takerIdx || inst.zone !== 'support' || inst.faceDown) continue;
      if (!engine.istTarget(inst)) continue;
      ziele.push({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, inst });
    }
    if (ziele.length > 0) {
      const sr = await engine.statusHitSurpriseWindow({ name: 'Bottled Flame', owner: pi, heroIdx: -1 }, [], 'other', { ziele });
      if (sr?.effectNegated) { engine.sync(); return true; }
    }

    for (const z of ziele) {
      if (z.type === 'hero') {
        await engine.addHeroStatus(z.owner, z.heroIdx, 'burned', { permanent: true, appliedBy: pi, source: 'Bottled Flame', _skipReactionCheck: true });
      } else {
        if (!(await engine.applyCreatureStatus(z.inst, 'burned', { sourceOwner: pi, source: 'Bottled Flame' }))) continue;
        engine.log('creature_burned', { card: z.inst.name, owner: z.inst.owner, by: 'Bottled Flame' });
      }
      engine._broadcastEvent('play_zone_animation', {
        type: 'flame_strike', owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.type === 'hero' ? -1 : z.slotIdx,
      });
    }

    engine.sync();
    return true;
  },
};
