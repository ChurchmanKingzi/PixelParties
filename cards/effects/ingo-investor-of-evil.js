// ═══════════════════════════════════════════
//  CARD EFFECT: "Ingo, Investor of Evil"
//  Hero — 400 HP, 40 ATK — BANNED
//  Starting abilities: Summoning Magic, Wealth
//
//  Whenever a Creature is placed into one of
//  your Heroes' Support Zones, gain 4 Gold.
//
//  Trigger: onCardEnterZone, filtered to
//  Creatures entering this player's own support
//  zones — nach Kontrolle (enteringCard.controller ?? owner)
//  === cardOwner, Styx 28.9.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

module.exports = {
  activeIn: ['hero'],

  // ── SM-Ausbau-Floor gegen Lern-Drift ────────────────────────────────
  // Ingo ist der einzige Held des Decks, der mit Summoning Magic
  // startet — und Greatmaw Remora, der Gratis-Körper-Motor, ist
  // Level 2. Ohne SM 2 sind 4 von 21 Kreaturen unspielbar, und der
  // Weg dorthin führt über Performance (Ska Harpyformer tutort sie).
  // Gemessen (1268 Spiele, Maximallevel über alle Helden):
  //   SM 1 → 0.09 Remora-Plays/Spiel, WR 19.1%
  //   SM 2 → 0.66, WR 23.3%
  //   SM 3 → 0.93, WR 27.2%
  // Das Training lernte trotzdem `Summoning Magic@Ingo≥2` mit −60,
  // drehte den eigenen Freischalter also aktiv ab. Es ist dieselbe
  // Konfundierung wie bei Teppes: Ausbau-Plays korrelieren mit langen
  // Spielen, lange Spiele mit Niederlagen, und die Regression kann
  // Fundament nicht von Verschleppung trennen.
  // Floor als Untergrenze, Lernen bleibt nach oben frei. Level 3 wird
  // NICHT gefloort — keine Kreatur im Deck verlangt es, das darf der
  // Trainer frei bewerten.
  cpuAbilityPriorFloor(abilityName, targetLevel) {
    if (abilityName !== 'Summoning Magic') return null;
    return targetLevel <= 2 ? 80 : null;
  },

  // CPU threat assessment (gold supporter). +4 gold per Creature summoned
  // into own side. Scales with the summon-rate proxy used by Pes'zet/Maya.
  supportYield(ctx) {
    const gs = ctx.engine.gs;
    const ps = gs.players[ctx.pi];
    let count = 0;
    for (const heroZones of (ps?.supportZones || [])) {
      for (const z of (heroZones || [])) if ((z || []).length > 0) count++;
    }
    const avg = count / Math.max(1, gs.turn || 1);
    return { goldPerTurn: 4 * avg };
  },

  hooks: {
    onCardEnterZone: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;

      if (ctx.toZone !== 'support') return;

      // Only trigger for creatures entering this player's own support zones
      const entering = ctx.enteringCard;
      // „one of YOUR Heroes' Support Zones": es zählt, wer den Hero der Zone kontrolliert, nicht wer die Creature kontrolliert.
      if (!entering || engine.zonenHerr(entering) !== pi) return;

      const cd = engine.getEffectiveCardData(entering) || engine._getCardDB()[entering.name];
      if (!cd || !hasCardType(cd, 'Creature')) return;

      // Ingo must be alive — Held ueber seine Brettseite (Styx 28.9.:
      // uebernommen steht er beim Gegner, `cardOwner` ist der Uebernehmer).
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;

      // Coin burst on Ingo's gold display
      engine._broadcastEvent('play_gold_coins', { owner: pi });

      await ctx.gainGold(4);

      engine.log('ingo_gold', {
        player: gs.players[pi].username, creature: entering.name,
      });
      engine.sync();
    },
  },
};
