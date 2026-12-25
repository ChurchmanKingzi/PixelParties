// ═══════════════════════════════════════════
//  CARD EFFECT: "Warrior of Teocuilatl"
//  Creature (Normal), Lv1, 60 HP, Summoning Magic
//
//  "You may sacrifice a Creature you control that was
//   not summoned this turn to summon this Creature as
//   an additional Action. Whenever a Creature either
//   player controls would be affected by a card or
//   effect, you may remove 1 Doom Counter from a
//   'Doom Clock' to negate all effects that card or
//   effect would have on that Creature."
//
//  Als Ruling (5.8.): darf auch EIGENE Effekte
//  negieren — "either player controls" ist woertlich
//  gemeint. Selber Scope wie Cool Rescuer Monia, nur
//  mit den Countern als Zusatzvoraussetzung: bei 0
//  Countern kann der Effekt gar nicht triggern.
// ═══════════════════════════════════════════

const T = require('./_teocuilatl-shared');
const D = require('./_doom-clock-shared');

const CARD_NAME = 'Warrior of Teocuilatl';


/**
 * Auftritt beim Negieren (Als Vorgabe 5.8., Muster Cool Rescuer Monia):
 * die Creature DASHT zum geschuetzten Ziel, und ihr Kartenbild wird
 * eingeblendet — dasselbe Signal wie bei Reaktionen.
 */
async function auftritt(engine, ctx, zielInst) {
  const src = ctx.card;
  if (!src) return;
  engine._broadcastEvent('play_card_showcase', {
    cardName: CARD_NAME, owner: ctx.cardOwner, durationMs: 1200,
  });
  if (zielInst) {
    const seite = zielInst.stolenBy != null
      ? zielInst.owner
      : (zielInst.controller ?? zielInst.owner);
    engine._broadcastEvent('play_ram_animation', {
      sourceOwner: src.owner, sourceHeroIdx: src.heroIdx,
      sourceZoneSlot: src.zoneSlot,
      targetOwner: seite, targetHeroIdx: zielInst.heroIdx,
      targetZoneSlot: zielInst.zoneSlot,
      cardName: CARD_NAME, duration: 600,
      trailType: 'fire_stars',
    });
    await engine._delay(450);
  }
}

/** KOSTEN (inhärent, freier Platz): ein Opfer, nicht in diesem Zug beschworen. `true` = bezahlt. */
async function zahleOpfer(ctx) {
  const engine = ctx._engine;
  const turn = engine.gs.turn;
  const paid = await engine.resolveSacrificeCost(ctx, {
    minCount: 1, maxCount: 1,
    title: `${CARD_NAME} — Sacrifice`,
    description: 'Sacrifice 1 of your Creatures (not summoned this turn) to summon Warrior of Teocuilatl as an additional Action.',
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

  /**
   * CPU-Vorabpruefung (W83a, Al 27.10.2026: "Ja, das ist gut."; Vertrag `cpuSchuetzt`, gelesen von `engine.kreaturGeschuetztVor`): dieser Warrior negiert die Wirkung auf JEDE Kreatur
   * beider Seiten ("a Creature either player controls"), solange mindestens EIN Doom Counter auf einer Doom Clock liegt (konservativ: jede Kreatur kostet einen Counter, in einer
   * Flaechenkarte waere der Schutz auf die Zahl der Counter begrenzt — das sieht die Vorabpruefung je Kreatur nicht; die Heuristik rechnet ihn ohnehin nur WEICH, anteilig).
   * Gilt nicht, wenn der Warrior ruht (gefroren/betaeubt/negiert), der Wirker sein eigener Kontrolleur ist (die CPU negiert nie den eigenen Effekt) (Nr. 92: auch unnegierbarer Schaden wird aufgehalten).
   */
  cpuSchuetzt(engine, traeger, _ziel, e) {
    if (!traeger || traeger.zone !== 'support' || traeger.faceDown) return false;
    const ktrl = traeger.controller ?? traeger.owner;
    if (ktrl === e?.quelleOwner) return false;
    return D.clocksWithCounters(engine).length > 0;
  },

  hooks: {
    /**
     * Schutzschirm fuer eine Creature — beliebiger Seite.
     * Voraussetzung ist ein entfernbarer Doom Counter; ohne den
     * triggert der Effekt gar nicht (Als Ruling).
     */
    /**
     * SCHADEN an Creatures. Zweiter, getrennter Weg (Muster Cool
     * Rescuer Monia): `beforeCreatureAffected` deckt nur NICHT-Schaden
     * ab — Gift, Status, Verschieben. Kreatur-Schaden laeuft ueber den
     * Stapel-Hook, und genau deshalb liess sich Warrior nicht gegen
     * Basketskull aktivieren (Als Befund 5.8.).
     */
    beforeCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      if (ctx.card?.zone !== 'support') return;
      const entries = (ctx.entries || []).filter(e => !e.cancelled && e.amount > 0 && e.inst && !e._immuneCreature);   // nimmt ohnehin keinen Schaden (Wowkyrie, The Egg of God, Cardinal Beasts …); „negate all effects" hält auch unnegierbaren Schaden auf (Nr. 92)
      if (entries.length === 0) return;

      const uhren = D.clocksWithCounters(engine);
      if (uhren.length === 0) return;

      // "a Creature EITHER PLAYER controls" — beide Seiten, auch die
      // eigene (Als Ruling). Je Eintrag einzeln fragen, damit man
      // gezielt eine Creature schuetzen kann.
      for (const e of entries) {
        const frisch = D.clocksWithCounters(engine);
        if (frisch.length === 0) return;
        const name = e.inst?.name || 'a Creature';
        const ja = await engine.promptGeneric(pi, {
          type: 'confirm', gerrymanderEligible: true,
          title: CARD_NAME,
          message: `Remove 1 Doom Counter to negate the damage and all other effects on ${name}?`,
          confirmLabel: '🛡️ Negate!',
          cancelLabel: 'Let it through',
          cancellable: true,
        });
        if (!ja) continue;
        const uhr = await D.pickClock(engine, pi, frisch, {
          title: CARD_NAME,
          message: 'Remove 1 counter from which Doom Clock?',
          cancellable: true,
        });
        if (!uhr) continue;
        if (D.removeCounters(engine, uhr, 1) !== 1) continue;
        if (await engine._passivAusloesungNegiert(CARD_NAME, pi, ctx.card.heroIdx, { quelle: e.source, sourceOwner: e.sourceOwner, negiert: 'schaden' })) continue;   // „may … to negate": kettbar (Unguarded Gate)
        await auftritt(engine, ctx, e.inst);
        e.cancelled = true;
        engine.log('warrior_teocuilatl_negate', {
          player: engine.gs.players[pi]?.username, creature: name, kind: 'damage',
        });
      }
      engine.sync();
    },

    beforeCreatureAffected: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      if (ctx.card?.zone !== 'support') return;
      if (ctx.cancelled) return;
      if (ctx.isSacrifice) return;         // ein Opfer (Kosten) ist kein Effekt, der sich negieren lässt — wie Elusive Hind, Cool Rescuer Monia

      const uhren = D.clocksWithCounters(engine);
      if (uhren.length === 0) return;      // keine Counter -> kein Trigger

      const betroffen = ctx.creature?.name || 'a Creature';
      const ja = await engine.promptGeneric(pi, {
        type: 'confirm', gerrymanderEligible: true,
        title: CARD_NAME,
        message: `Remove 1 Doom Counter to negate all effects on ${betroffen}?`,
        confirmLabel: '🛡️ Negate!',
        cancelLabel: 'Let it through',
        cancellable: true,
      });
      if (!ja) return;

      const uhr = await D.pickClock(engine, pi, uhren, {
        title: CARD_NAME,
        message: 'Remove 1 counter from which Doom Clock?',
        cancellable: true,
      });
      if (!uhr) return;
      if (D.removeCounters(engine, uhr, 1) !== 1) return;
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, ctx.card.heroIdx, { quelle: ctx.source, sourceOwner: ctx.sourceOwner, negiert: 'effekt' })) { engine.sync(); return; }

      await auftritt(engine, ctx, ctx.creature);
      ctx.cancelled = true;
      engine.log('warrior_teocuilatl_negate', {
        player: engine.gs.players[pi]?.username,
        creature: betroffen,
      });
      engine.sync();
    },
  },
};
