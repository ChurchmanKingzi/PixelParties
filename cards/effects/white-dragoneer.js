// ═══════════════════════════════════════════
//  CARD EFFECT: "White Dragoneer"
//  Creature (Normal), Lv1, 50 HP, Destruction Magic / Summoning Magic
//  Archetyp "Drago" (Name enthaelt "Drago")
//
//  "You may sacrifice a "Dragonegg" Creature you control to
//   summon this Creature as an additional Action. When this
//   Creature is summoned, you may openly add a "Dragonegg"
//   Creature from your deck to your hand, except a copy of
//   the one you sacrificed. When this Creature is sacrificed
//   to summon a "Drago" Creature, draw a card."
//
//  Baut auf dem Opfer-Summon von Archer of Teocuilatl auf
//  (`_teocuilatl-shared`). Unterschiede:
//   · Tribut ist NUR eine "Dragonegg"-Kreatur — auch ein Ei, das
//     in diesem Zug beschworen wurde (`registerTribute`, `fresh`).
//   · Welches Ei geopfert wurde, wird gemerkt (`ps._whiteDragoneerOpfer`),
//     damit die Deck-Suche beim Beschwoeren keine Kopie davon anbietet.
//     Ohne Opfer (normale Aktion) gibt es keine Einschraenkung.
//   · Wird DIESE Kreatur geopfert, um eine "Drago"-Kreatur zu
//     beschwoeren (das Opfer zahlt gerade deren Beschwoerung), zieht
//     der Kontrolleur eine Karte.
// ═══════════════════════════════════════════

const T = require('./_teocuilatl-shared');
const { isDragoCreatureName } = require('./_drago-shared');
const { isDragoneggInst, isDragoneggCreatureName, DRAGONEGG } = require('./_dragonegg-shared');

const CARD_NAME = 'White Dragoneer';

T.registerTribute(CARD_NAME, { fresh: true, filter: (engine, inst) => isDragoneggInst(engine, inst) });

/** KOSTEN (inhaerent, freier Platz): ein "Dragonegg" als Opfer. Gibt `{ names }` zurueck oder `false`. */
async function zahleOpfer(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  // Vorher merken, welche Eier opferbar waren; danach sind die, die das Feld verlassen haben, das Opfer.
  const vorher = engine._collectSacrificeCandidates(pi, { filter: (c) => isDragoneggInst(engine, c.inst) }).map(c => c.inst);
  const paid = await engine.resolveSacrificeCost(ctx, {
    minCount: 1, maxCount: 1,
    title: `${CARD_NAME} — Sacrifice`,
    description: `Sacrifice 1 "${DRAGONEGG}" Creature you control to summon White Dragoneer as an additional Action.`,
    confirmLabel: '🗡️ Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,
    filter: (c) => isDragoneggInst(engine, c.inst),
  });
  if (!paid) return false;
  const names = vorher.filter(i => i.zone !== 'support').map(i => i.name);
  return { names };
}

function merkeOpfer(engine, pi, names) {
  const ps = engine.gs.players[pi];
  if (ps) ps._whiteDragoneerOpfer = { names: [...(names || [])], turn: engine.gs.turn };
}

module.exports = {
  // ★ Spielgestalter 14.12.2026: die Special/Normal-Wahl bleibt auch als erste Aktion der Action Phase (`T.frageSpecial`) — „Special" spart die Hauptaktion.
  freiwilligeZusatzaktion: true,
  activeIn: ['hand', 'support'],
  requiresTarget: true,

  // Special (Ei opfern, Zusatzaktion) ODER Normal (Aktion, ohne Opfer) — wahr nur dort, wo Special der einzige Weg ist.
  inherentAction(gs, pi, heroIdx, engine) {
    return T.specialErzwungen(engine, pi, heroIdx, CARD_NAME, engine ? T.hasTribute(engine, pi, CARD_NAME) : false);
  },
  requiresActiveCaster: true,

  canBypassFreeZoneRequirement(gs, pi, heroIdx, cardData, engine) {
    return T.sacrificeableSlots(engine, pi, CARD_NAME).some(s => s.heroIdx === heroIdx && s.owner === pi);
  },
  canPlaceOnOccupiedSlot(gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) {
    return !!T.findOccupant(engine, pi, heroIdx, slotIdx, CARD_NAME, heroOwner);
  },
  getBouncePlacementTargets(gs, pi, engine) {
    return T.bounceTargets(engine, pi, CARD_NAME);
  },

  // Das Opfer ist KOSTE der Beschwoerung und wird VOR dem Reaktionsfenster bezahlt (siehe Archer of Teocuilatl).
  async paySummonCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (ps) delete ps._whiteDragoneerOpfer;   // alte Marke eines abgebrochenen Versuchs
    if (ps?._requestedBouncePlaceSlot) {
      const d = await T.paySacrificeSwap(engine, pi, ps._requestedBouncePlaceSlot, CARD_NAME);
      if (!d) return false;
      merkeOpfer(engine, pi, [d.occName]);
      return { kind: 'swap', special: true, ...d };
    }
    if (ctx._alsZusatzaktion) return { kind: 'none' };
    let special = !!ctx.isInherentAction;
    if (!special && ctx._isNormalSummon === true && T.hasTribute(engine, pi, CARD_NAME)) {
      special = await T.frageSpecial(engine, pi, CARD_NAME, `🗡️ Special (sacrifice a "${DRAGONEGG}", free Action)`, null, ctx.heroIdx);
    }
    if (!special) return { kind: 'none' };
    const r = await zahleOpfer(ctx);
    if (!r) return false;
    merkeOpfer(engine, pi, r.names);
    return { kind: 'sac', special: true };
  },

  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    const pre = ctx._summonKosten;
    if (pre) {
      if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;
      if (ps?._requestedNormalSummonSlot) delete ps._requestedNormalSummonSlot;
      const gelandet = pre.kind === 'swap' ? await T.placeAfterSacrificeSwap(engine, pi, pre, CARD_NAME) : true;
      if (gelandet && pre.special && !ctx.isInherentAction && T.specialAlsZusatzaktion(engine, pi, ctx.heroIdx, CARD_NAME)) engine.gs._summonModeUpgradedToInherent = pi;
      return gelandet;
    }
    if (ps) delete ps._whiteDragoneerOpfer;
    if (ps?._requestedBouncePlaceSlot) {
      const req = ps._requestedBouncePlaceSlot;
      delete ps._requestedBouncePlaceSlot;
      const occ = T.findOccupant(engine, pi, req.heroIdx, req.slotIdx, CARD_NAME, req.heroOwner);
      const name = occ?.name;
      const ok = await T.sacrificeSummonIntoSlot(engine, pi, req, CARD_NAME);
      if (ok && name) merkeOpfer(engine, pi, [name]);
      return ok;
    }
    if (ps?._requestedNormalSummonSlot) delete ps._requestedNormalSummonSlot;
    if (!ctx.isInherentAction) return true;
    const r = await zahleOpfer(ctx);
    if (!r) return false;
    merkeOpfer(engine, pi, r.names);
    return true;
  },

  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    /** Beschwoerungseffekt: ein "Dragonegg" aus dem Deck holen — keine Kopie des geopferten Eis. */
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card?.id) return;   // nur beim eigenen Summon
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;
      const opfer = ps._whiteDragoneerOpfer;
      delete ps._whiteDragoneerOpfer;
      const ausgenommen = new Set((opfer && opfer.turn === engine.gs.turn) ? opfer.names : []);

      if (ps.handLocked || engine._isSearchBlocked(pi, {}, 'deck')) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });

      const counts = {};
      for (const name of (ps.mainDeck || [])) {
        if (!isDragoneggCreatureName(engine, name)) continue;
        if (ausgenommen.has(name)) continue;
        counts[name] = (counts[name] || 0) + 1;
      }
      const gallery = Object.entries(counts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'deck', count }));
      if (gallery.length === 0) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });

      const pick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: CARD_NAME,
        description: `Add one "${DRAGONEGG}" Creature from your deck to your hand${ausgenommen.size ? ' (not a copy of the one you sacrificed)' : ''}. It is revealed to your opponent.`,
        cancellable: true,
        gerrymanderEligible: true,
      });
      if (!pick || pick.cancelled || !pick.cardName) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });
      if (!isDragoneggCreatureName(engine, pick.cardName) || ausgenommen.has(pick.cardName)) return;
      await engine.searchDeckForNamedCard(pi, pick.cardName, CARD_NAME);
    },

    /** Wird DIESE Kreatur geopfert, um eine "Drago"-Kreatur zu beschwoeren: eine Karte ziehen. */
    onCreatureSacrificed: async (ctx) => {
      if (!ctx.creature || ctx.creature.id !== ctx.card?.id) return;   // nur das eigene Opfer
      if (ctx.card.zone !== 'support') return;                          // nur vom Brett (Hand-Kopien zaehlen nicht)
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      if (!isDragoCreatureName(engine, engine._beforeSummonInFlight?.cardName)) return;   // „to summon a "Drago" Creature": gerade wird DEREN Beschwoerung bezahlt — nicht jedes Opfer fuer eine Drago-Karte (Green Dragoneers Schaden)
      // Es zieht, wer den Dragoneer im Moment des Opferns kontrolliert — auch wenn der Gegner ihn opfert (Spielgestalter 22.12.2026).
      await engine.nachOpfer(ctx.creature, async () => {   // ein gerettetes Opfer löst nichts aus
        await engine.actionDrawCards(pi, 1);
        engine.sync();
      });
    },
  },
};
