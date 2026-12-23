// ═══════════════════════════════════════════
//  CARD EFFECT: "Archer of Teocuilatl"
//  Creature (Normal), Lv1, 50 HP, Summoning Magic
//
//  "You may sacrifice a Creature you control that was
//   not summoned this turn to summon this Creature as
//   an additional Action. When this Creature is
//   summoned, gain 4 Gold. Whenever a Doom Counter is
//   placed onto a 'Doom Clock' during your turn, you
//   may choose a target and deal 50 damage to it."
//
//  Als Ruling (5.8.): der Zaehler-Trigger hat
//  BEWUSST KEIN Once-per-turn — mehrere Salven pro
//  Zug sind gewollt. Er loest bei JEDEM Counter aus,
//  auf welche Uhr auch immer.
// ═══════════════════════════════════════════

const T = require('./_teocuilatl-shared');

const CARD_NAME = 'Archer of Teocuilatl';
const GOLD_GAIN = 4;
const DAMAGE = 50;

/** KOSTEN (inhärent, freier Platz): ein Opfer, nicht in diesem Zug beschworen. `true` = bezahlt. */
async function zahleOpfer(ctx) {
  const engine = ctx._engine;
  const turn = engine.gs.turn;
  const paid = await engine.resolveSacrificeCost(ctx, {
    minCount: 1, maxCount: 1,
    title: `${CARD_NAME} — Sacrifice`,
    description: 'Sacrifice 1 of your Creatures (not summoned this turn) to summon Archer of Teocuilatl as an additional Action.',
    confirmLabel: '🗡️ Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,
    filter: (c) => c.inst.turnPlayed !== turn,
  });
  return !!paid;
}

module.exports = {
  // ★ Spielgestalter 14.12.2026: die Special/Normal-Wahl bleibt auch als erste Aktion der Action Phase (`T.frageSpecial`) — „Special" spart die Hauptaktion.
  freiwilligeZusatzaktion: true,
  activeIn: ['hand', 'support'],
  requiresTarget: true,

  // Als Ruling (Al 26.10.): „Ja, natürlich nur, wenn reguläre Beschwörung via Action verfügbar ist" — Special (Opfer, Zusatzaktion) ODER Normal (Aktion, ohne Opfer):
  // wahr nur dort, wo Special der EINZIGE Weg ist (Main Phase / keine freie Aktion); sonst wählt der Spieler in `paySummonCost` (Muster Blue-Ice Dragon).
  inherentAction(gs, pi, heroIdx, engine) {
    return T.specialErzwungen(engine, pi, heroIdx, CARD_NAME, engine ? T.hasTribute(engine, pi) : false);
  },
  // ★ v1167: Die Ersetzung KOSTET ein Opfer — das ist eine Handlung des
  // Helden. Ein eingefrorener, betaeubter oder negierter Held darf sie
  // deshalb NICHT ausfuehren (der Zonen-Bypass allein waere sonst ein
  // Freibrief, siehe `heroParalyzed` in der Engine).
  requiresActiveCaster: true,

  // Styx 28.9.: geliehene Helden der Gegenspalte — der Bypass fragt nur
  // nach eigenen Helden (`heroIdx` der eigenen Spalte), also nur eigene Plaetze.
  canBypassFreeZoneRequirement(gs, pi, heroIdx, cardData, engine) {
    return T.sacrificeableSlots(engine, pi, CARD_NAME).some(s => s.heroIdx === heroIdx && s.owner === pi);
  },
  // Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische Seite.
  canPlaceOnOccupiedSlot(gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) {
    return !!T.findOccupant(engine, pi, heroIdx, slotIdx, CARD_NAME, heroOwner);
  },
  getBouncePlacementTargets(gs, pi, engine) {
    return T.bounceTargets(engine, pi, CARD_NAME);
  },

  // ★ W4b (Al, Welle 4): das Opfer ist KOSTE der Beschwörung und wird VOR dem Reaktionsfenster bezahlt (`paySummonCost`,
  // Engine `_payCreatureSummonCost`); wird die Beschwörung danach komplett negiert (Off Duty …), bleibt es bezahlt.
  // Tausch (Wurf auf einen belegten Platz): `T.paySacrificeSwap` opfert den Bewohner und hält den Platz, `beforeSummon`
  // setzt die neue Kreatur danach hinein (`T.placeAfterSacrificeSwap`). Ohne `paySummonCost`-Lauf (Effekt-Beschwörung o. ä.)
  // zahlt `beforeSummon` wie früher selbst (`ctx._summonKosten` fehlt).
  async paySummonCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (ps?._requestedBouncePlaceSlot) {   // Marke bleibt gesetzt: `beforeSummon` räumt sie ab
      const d = await T.paySacrificeSwap(engine, pi, ps._requestedBouncePlaceSlot, CARD_NAME);
      return d ? { kind: 'swap', special: true, ...d } : false;   // der Tausch geht nur per Opfer = Special
    }
    if (ctx._alsZusatzaktion) return { kind: 'none' };   // fremder Effekt beschwört „as an additional Action" (Ushabti …): kein eigenes Opfer
    // Special/Normal-Wahl (Als Ruling Al 26.10.): nur im Spieler-Weg, mit Opfer-Möglichkeit UND freier regulärer Beschwörung; sonst zwangsweise Special (`inherentAction`).
    let special = !!ctx.isInherentAction;
    if (!special && ctx._isNormalSummon === true && T.hasTribute(engine, pi)) {
      special = await T.frageSpecial(engine, pi, CARD_NAME, '🗡️ Special (sacrifice a Creature, free Action)', null, ctx.heroIdx);
    }
    if (!special) return { kind: 'none' };
    return (await zahleOpfer(ctx)) ? { kind: 'sac', special: true } : false;
  },

  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    // W4b: Kosten schon vor dem Reaktionsfenster bezahlt → nur noch landen.
    const pre = ctx._summonKosten;
    if (pre) {
      if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;
      if (ps?._requestedNormalSummonSlot) delete ps._requestedNormalSummonSlot;
      const gelandet = pre.kind === 'swap' ? await T.placeAfterSacrificeSwap(engine, pi, pre, CARD_NAME) : true;
      // Special bei schon eingezogener Aktion: server.js erstattet sie (Muster Blue-Ice Dragon).
      if (gelandet && pre.special && !ctx.isInherentAction && T.specialAlsZusatzaktion(engine, pi, ctx.heroIdx, CARD_NAME)) engine.gs._summonModeUpgradedToInherent = pi;
      return gelandet;
    }
    if (ps?._requestedBouncePlaceSlot) {
      const req = ps._requestedBouncePlaceSlot;
      delete ps._requestedBouncePlaceSlot;
      return await T.sacrificeSummonIntoSlot(engine, pi, req, CARD_NAME);
    }
    if (ps?._requestedNormalSummonSlot) delete ps._requestedNormalSummonSlot;
    if (!ctx.isInherentAction) return true;

    return await zahleOpfer(ctx);
  },

  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  /** „When this Creature is summoned, gain 4 Gold" — eigener Eintritt (`onCardEnterZone`) und Soul Shard Sah, der den Effekt als seinen eigenen auslöst. */
  async onSummonEffekt(engine, pi) {
    // Ueber `actionGainGold` statt roh (Fix 16.8., vom Gold-Prueflauf
    // gefunden). „gain 4 Gold" ist ein GEWINN, und genau 4 ist die
    // Schwelle der Monkee-Ausloeser („When you gain 4 or more Gold
    // through an effect" — Nimble/Resilient Monkee). Der rohe Zuschlag
    // war fuer die unsichtbar, ebenso fuer Golden Arrows Gold-Sperre
    // und das Gold-Trap-Ueberraschungsfenster.
    await engine.actionGainGold(pi, GOLD_GAIN);
    engine.log('archer_teocuilatl_gold', {
      player: engine.gs.players[pi]?.username, amount: GOLD_GAIN,
    });
    engine.sync();
  },

  hooks: {
    // Eigene Beschwoerung erkennen: Muster von Sandy Blob — der Hook
    // feuert fuer JEDE Karte, die eine Zone betritt.
    onCardEnterZone: async (ctx) => {
      const entering = ctx.enteringCard;
      if (!entering || entering.id !== ctx.card?.id) return;
      if (ctx.toZone !== 'support') return;
      if (ctx._isMove) return;
      await module.exports.onSummonEffekt(ctx._engine, ctx.cardOwner);
    },

    /**
     * Jeder Doom Counter im EIGENEN Zug bietet einen Schuss an.
     * Kein Once-per-turn (Als Ruling) — bewusst so.
     */
    onDoomCounterPlaced: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      // NUR vom BRETT aus. `activeIn` schliesst die Hand mit ein, also
      // feuerte auch eine Handkopie mit — jeder Counter loeste dadurch
      // einen Trigger zu viel aus (Als Befund 5.8.).
      if (ctx.card?.zone !== 'support') return;
      if (engine.gs.activePlayer !== pi) return;      // "during your turn"

      const ziel = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'creature',
        baseDamage: DAMAGE,
        title: CARD_NAME,
        description: `A Doom Counter was placed — deal ${DAMAGE} damage to a target?`,
        confirmLabel: `🏹 ${DAMAGE} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: true,
        // Der Schuss ist ein ausgeloester Kreatureneffekt, oft MITTEN in einem Zauber, der den Doom Counter legt (Burning Finger …):
        // ein abgelehnter Schuss darf keine Zauber-Abbruchmarke setzen — sonst ging der Zauber auf die Hand zurueck und die Aktion blieb frei.
        noSpellCancel: true,
      });
      if (!ziel) return;

      if (ziel.type === 'hero') {
        const held = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
        if (held && held.hp > 0) await ctx.dealDamage(held, DAMAGE, 'creature');
      } else if (ziel.cardInstance) {
        await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx },
          ziel.cardInstance, DAMAGE, 'creature',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      engine.sync();
    },
  },
};
