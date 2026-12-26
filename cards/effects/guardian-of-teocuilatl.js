// ═══════════════════════════════════════════
//  CARD EFFECT: "Guardian of Teocuilatl"
//  Creature (Summoning Magic Lv1, 100 HP)   Archetype: Doom Clock
//
//  "You may sacrifice a Creature you control that was not summoned this
//   turn to summon this Creature as an additional Action. When an Area
//   would be affected by a card or effect, you may sacrifice this
//   Creature from your hand or side of the board to negate all effects
//   that card or effect would have on that Area."
//
//  ── Part 1: summon-by-sacrifice as additional Action ──
//  Als Ruling (Al 26.10.): Special (Opfer, Zusatzaktion) ODER Normal (Aktion, ohne Opfer) — der Spieler wählt, wenn eine reguläre Beschwörung per
//  Action offensteht; sonst bleibt es zwangsweise Special (`_teocuilatl-shared`: `specialErzwungen`/`frageSpecial`, Wahl in `paySummonCost`).
//  The Archer pattern: `inherentAction` is a function gated on an
//  eligible tribute (a Creature NOT summoned this turn, OR a hand
//  substitute like Chosen Sacrifice). While that holds, the engine
//  routes the summon as a free additional Action and `beforeSummon`
//  charges the sacrifice. Cancelling the sacrifice aborts the alt
//  summon (card returns to hand, the Action slot is kept) — the
//  consistent creature-summon behaviour (Archer / Baby Spider).
//
//  ── Part 2: Area protection ──
//  Listens on the engine's `onAreaWouldBeAffected` window (fired before
//  removeArea / removeAllAreas). When one of the CONTROLLER's own Areas
//  would be affected, offer to sacrifice this Guardian — from hand OR
//  the board — to negate the effect on that Area (`ctx.cancel()` aborts
//  the removal). A second Guardian sees the already-cancelled event and
//  stays its hand.
// ═══════════════════════════════════════════

const CARD_NAME = 'Guardian of Teocuilatl';

/** Does `pi` have a tribute for the alt-summon cost — a board Creature
 *  not summoned this turn, or a hand substitute (Chosen Sacrifice)?
 *
 *  Routed through `_collectSacrificeCandidates` (the same collector the
 *  payment path's `resolveSacrificeCost` uses) rather than checking the
 *  board list and `_getHandSacrificeSubstitutes` separately. That kept
 *  the gate and the payment in sync when the substitute rule gained its
 *  "a board Creature must exist" precondition — otherwise this gate
 *  would offer the summon with an empty board and the picker would then
 *  come up empty. */
// ── Sacrifice-Summon: geteiltes Modul ────────────────────────────
// Das Suspicious-Monster-Muster (Drop auf einen BELEGTEN Slot; das
// Opfer raeumt genau den Platz, in den Guardian faellt) liegt jetzt in
// `_teocuilatl-shared.js` und wird von Archer und Warrior of
// Teocuilatl mitbenutzt. Die Funktionen nehmen den Kartennamen als
// letztes Argument; die duennen Huellen hier halten die Aufrufstellen
// unten unveraendert.
const T = require('./_teocuilatl-shared');

const hasTribute          = (engine, pi) => T.hasTribute(engine, pi);
const heroCanSummon       = (engine, pi, hi) => T.heroCanSummon(engine, pi, hi, CARD_NAME);
// Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische Seite.
const findOccupant        = (engine, pi, hi, si, heroOwner = pi) => T.findOccupant(engine, pi, hi, si, CARD_NAME, heroOwner);
const sacrificeableSlots  = (engine, pi) => T.sacrificeableSlots(engine, pi, CARD_NAME);
const sacrificeSummonIntoSlot = (engine, pi, req) => T.sacrificeSummonIntoSlot(engine, pi, req, CARD_NAME);

/** KOSTEN (inhärent, freier Platz): ein Opfer, nicht in diesem Zug beschworen. `true` = bezahlt. */
async function zahleOpfer(ctx) {
  const engine = ctx._engine;
  const turn = engine.gs.turn;
  const paid = await engine.resolveSacrificeCost(ctx, {
    minCount: 1,
    maxCount: 1,
    title: `${CARD_NAME} — Sacrifice`,
    description: 'Sacrifice 1 of your Creatures (not summoned this turn) to summon Guardian of Teocuilatl as an additional Action.',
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

  // Part 1 — alt summon available while a tribute exists.
  // Als Ruling (Al 26.10.): „Ja, natürlich nur, wenn reguläre Beschwörung via Action verfügbar ist" — Special (Opfer, Zusatzaktion) ODER Normal (Aktion, ohne Opfer):
  // wahr nur dort, wo Special der EINZIGE Weg ist (Main Phase / keine freie Aktion); sonst wählt der Spieler in `paySummonCost` (Muster Blue-Ice Dragon).
  inherentAction(gs, pi, heroIdx, engine) {
    return T.specialErzwungen(engine, pi, heroIdx, CARD_NAME, engine ? hasTribute(engine, pi) : false);
  },

  // ── Full-board sacrifice-summon hooks (Suspicious Monster pattern) ──
  // Playable on a full-zoned Hero while THAT Hero owns a sacrificeable
  // Creature — the destination slot is the sacrificed Creature's own, so
  // the sacrifice frees exactly the room Guardian needs.
  // ★ v1167: Die Ersetzung KOSTET ein Opfer — das ist eine Handlung des
  // Helden. Ein eingefrorener, betaeubter oder negierter Held darf sie
  // deshalb NICHT ausfuehren (der Zonen-Bypass allein waere sonst ein
  // Freibrief, siehe `heroParalyzed` in der Engine).
  requiresActiveCaster: true,

  canBypassFreeZoneRequirement(gs, pi, heroIdx, cardData, engine) {
    // Styx 28.9.: geliehene Helden der Gegenspalte — nur eigene Plaetze
    // (der Bypass wird nur fuer Helden der eigenen Spalte gefragt).
    return sacrificeableSlots(engine, pi).some(s => s.heroIdx === heroIdx && s.owner === pi);
  },
  // Legal drop onto an occupied slot iff its occupant is sacrificeable.
  // Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische Seite.
  canPlaceOnOccupiedSlot(gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) {
    return !!findOccupant(engine, pi, heroIdx, slotIdx, heroOwner);
  },
  // Client highlight for the draggable drop targets.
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

    // Drop onto an occupied slot → full-board sacrifice-summon: sacrifice
    // that slot's Creature and install Guardian into the freed slot. This
    // is the additional-Action mode and the ONLY way to summon Guardian
    // while every Support Zone is full. The helper handles placement, hand
    // removal, and the flight; returning its result (true) tells the
    // server the placement is already consumed.
    if (ps?._requestedBouncePlaceSlot) {
      const req = ps._requestedBouncePlaceSlot;
      delete ps._requestedBouncePlaceSlot;
      return await sacrificeSummonIntoSlot(engine, pi, req);
    }
    // A free-slot drop is handled by the normal placement path below — the
    // intent flag is consumed so it can't leak into a later play.
    if (ps?._requestedNormalSummonSlot) delete ps._requestedNormalSummonSlot;

    // Standard (non-inherent) summon — no cost (effect placements etc.).
    if (!ctx.isInherentAction) return true;

    // Free-slot additional-Action summon: pick any tribute (a board
    // Creature not summoned this turn, OR a hand substitute like Chosen
    // Sacrifice); the engine then places Guardian into the chosen slot.
    return await zahleOpfer(ctx);
  },

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // onAreaWouldBeAffected-Confirm (Gegner-Aktion, plan-los).
  // Ohne Intercept declined der Brain-Default cancellable Confirms in
  // plan-losen Kontexten und der Effekt verpufft still. Der generic-
  // Dispatch lädt dieses Skript nur für Prompts mit dem eigenen
  // Kartentitel — Pauschal-Confirm ist damit korrekt gescopet.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    // Welle 9: nur für die EIGENE Area pauschal opfern; eine gegnerische Area schützt die CPU nicht (kein Plan dafür).
    if (promptData?.type === 'confirm') return { confirmed: promptData.cpuEigeneArea !== false };
    return undefined;
  },

  hooks: {
    // Part 2 — protect the controller's Areas.
    onAreaWouldBeAffected: async (ctx) => {
      if (ctx.cancelled) return; // already negated by another Guardian
      const engine = ctx._engine;
      const pi = ctx.cardController ?? ctx.cardOwner;
      // ★ Welle 9 (Al, 15.10.2026, A01-pollution-10): Der Text sagt „an Area“, nicht „your Area“ — der Guardian darf JEDE
      // Area schützen, auch eine gegnerische. Der Besitzer des Guardians (Kontrolleur) entscheidet, `pi` ist er.
      const eigene = ctx.affectedOwner === pi;

      const ok = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `${ctx.source || 'An effect'} would affect ${eigene ? 'your' : "your opponent's"} "${ctx.areaName}" Area. Sacrifice ${CARD_NAME} to negate it?`,
        showCard: CARD_NAME,
        cpuEigeneArea: eigene,
        confirmLabel: '🛡️ Sacrifice & Protect!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!ok) return;
      // Re-check it hasn't been protected during the prompt.
      if (ctx.cancelled) return;

      await T.sacrificeSelf(engine, ctx.card, pi);
      // Ausgelöste Negation: der Gegner darf antworten (Unguarded Gate); das Opfer ist der Preis und bleibt bezahlt.
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, ctx.card.heroIdx, { quelle: { name: ctx.source, owner: ctx.sourceOwner }, sourceOwner: ctx.sourceOwner, negiert: 'effekt' })) return;
      ctx.cancel(); // negate the effect on the Area
      engine.log('teocuilatl_protect', {
        player: engine.gs.players[pi]?.username, area: ctx.areaName, from: ctx.source,
      });
      engine.sync();
    },
  },

  cpuMeta: {
    onDeathBenefit: 6,
  },
};
