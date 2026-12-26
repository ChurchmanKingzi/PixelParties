const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  CARD EFFECT: "Chaorc Corpse Cannibal"
//  Creature (Summoning Magic Lv1, 50 HP)
//
//  "You may immediately summon this Creature from your hand as an
//   additional Action when you sacrifice a Creature you control, but
//   if you do, you must summon it into the same Support Zone that
//   Creature occupied. Once per turn, when you sacrifice a Creature,
//   you may draw 1 card."
//
//  Timing note — `onCreatureSacrificed` fires BEFORE the tribute is
//  destroyed, so the tribute's slot is still occupied at that moment.
//  The "summon into the same Support Zone" clause therefore reacts on
//  the POST-destroy `onCreatureDeath` (slot already freed), recognising
//  the sacrifice via the engine's `inst.counters._sacrificedTurn`
//  stamp (set in `resolveSacrificeCost`). The draw clause has no slot
//  dependency, so it rides the normal `onCreatureSacrificed` window
//  while this card is on the board.
// ═══════════════════════════════════════════

const { isOwnSacrifice } = require('./_chaorcs-shared');

const CARD_NAME = 'Chaorc Corpse Cannibal';

/** Handkopie in die Zone der (als) geopferten Kreatur beschwören. `platz` = {seite, heroIdx, zoneSlot}. */
async function inOpferzoneBeschwoeren(ctx, platz, opferName) {
  if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardController ?? ctx.cardOwner;
  const ps = gs.players[pi];
  if (!ps || !engine._rxQuelleFuer(ps, CARD_NAME)) return;

  // The freed slot must be available AND its Hero must actually be
  // able to summon Corpse Cannibal — the SAME gate as a normal summon
  // (alive, not Frozen/Stunned, meets Summoning Magic Lv1, has the
  // free slot). A Hero with too little Summoning Magic shouldn't host
  // it just because a slot opened up under them — and it's specifically
  // THIS slot's Hero that matters, not some other Hero who could
  // summon it. `_canHeroActivateSurprise` is the same full-gate helper
  // Rider Warg's reaction-summon uses.
  const { heroIdx, zoneSlot: slot } = platz;
  if (heroIdx == null || slot == null || slot < 0) return;
  // Kontrolle statt Seite (Styx 28.9.): der frei gewordene Platz liegt
  // auf der PHYSISCHEN Seite der geopferten Kreatur — ueber einen
  // uebernommenen Helden beschworen, ist das die Gegenspalte.
  const feld = (isSeat(gs, platz.seite)) ? platz.seite : pi;
  const fps = gs.players[feld];
  const { canHeroSummon } = require('./_summon-eligibility');
  const heldDarf = () => (feld === pi
    ? (engine._canHeroActivateSurprise(pi, heroIdx, CARD_NAME)
      && canHeroSummon(engine, pi, heroIdx, engine._getCardDB()[CARD_NAME], { physOwner: feld, alsAktion: true }))   // Z6 (A06-34): Beschwoerungs-/Aktionssperre
    : canHeroSummon(engine, pi, heroIdx, engine._getCardDB()[CARD_NAME], { physOwner: feld, alsAktion: true }));
  if (((fps.supportZones?.[heroIdx] || [])[slot] || []).length !== 0) return;
  if (engine.isSwapSlotHeld(feld, heroIdx, slot)) return;   // W4b: Platz gehoert einer Tausch-Beschwoerung (Teocuilatl/Suspicious Monster)
  if (!heldDarf()) return;

  const confirmed = await engine.promptGeneric(pi, {
    type: 'confirm',
    title: CARD_NAME,
    message: `Summon ${CARD_NAME} from your hand as an additional Action into the sacrificed Creature's Support Zone?`,
    showCard: CARD_NAME,
    confirmLabel: '🍖 Summon!',
    cancelLabel: 'No',
    cancellable: true,
  });
  if (!confirmed) return;

  // Re-validate post-prompt (board can shift across the await).
  if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;
  if (((fps.supportZones?.[heroIdx] || [])[slot] || []).length !== 0) {
    await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });   // v1360
    return;
  }
  if (!heldDarf()) { await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'place_refused' }); return; }   // v1360

  // ── Hand→board summon flight + landing shine. ──
  // Broadcast the flight BEFORE mutating state: the client captures
  // the flying card's source rect at its hand slot (still present)
  // and the destination Support slot, and hides the landing slot for
  // ~700ms so the Creature only "appears" once the flight lands
  // (same path the Deepsea bounce-place swap uses).
  const q = engine._rxQuelleFuer(ps, CARD_NAME);
  if (!q) return;
  const handIdx = q.idx;
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: CARD_NAME, from: q.ausVorrat ? 'creation' : 'hand', to: 'support',
    fromHandIdx: handIdx, toHeroIdx: heroIdx, toSlotIdx: slot,
    ...(feld !== pi ? { toOwner: feld } : {}),
  });

  engine.rxNimm(ps, q);
  // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang. Der Client verdeckt den
  // Startplatz der abfliegenden Karte nur, solange die Hand noch so
  // gross ist wie beim Abflug — bleibt der `sync` aus, taucht sie
  // nach dem Flug wieder auf (Als Befund 18.9. zu „Dive Down").
  engine.sync();
  // Untrack the listener's own hand instance so summoning a fresh
  // tracked instance below doesn't leave an orphan in the hand zone
  // (Cute Bunny pattern).
  if (!q.ausVorrat && ctx.card?.zone === 'hand') engine._untrackCard(ctx.card.id);   // (Vorrats-Instanz raeumt `rxNimm` ab)

  // summonCreatureWithHooks places the card and emits the
  // `summon_effect` shine/particles on the destination slot.
  const res = await engine.summonCreatureWithHooks(
    CARD_NAME, feld, heroIdx, slot, { source: CARD_NAME, alsZusatzaktion: true, fromHand: true, festeZone: true, ...(feld !== pi ? { controller: pi } : {}) },
  );
  if (!res?.inst) {
    engine.handZugangSync(ps, CARD_NAME, { von: 'rueckgabe', source: CARD_NAME, ohneInstanz: true }); // placement fizzled — refund
    return;
  }
  engine.log('corpse_cannibal_resummon', {
    player: ps.username, slot: { heroIdx, slot }, replaced: opferName,
  });
  engine.sync();
}

/** „Once per turn, when you sacrifice a Creature, you may draw 1 card." */
async function ziehenAnbieten(ctx, pi) {
  if (ctx.card.zone !== 'support') return;
  const engine = ctx._engine;
  const gs = engine.gs;
  if (!require('./_draw-block-shared').ziehFrageLohnt(engine, pi, 1)) return;
  if (!engine.claimHOPT(`corpse_cannibal_draw:${ctx.card.id}`, pi)) return;

  const ps = gs.players[pi];
  const ok = await engine.promptGeneric(pi, {
    type: 'confirm',
    title: CARD_NAME,
    message: 'Draw 1 card?',
    showCard: CARD_NAME,
    confirmLabel: '🃏 Draw!',
    cancelLabel: 'No',
    cancellable: true,
  });
  if (!ok) {
    // Refund the HOPT — declining keeps it usable on a later
    // sacrifice this turn.
    if (gs.hoptUsed) delete gs.hoptUsed[`corpse_cannibal_draw:${ctx.card.id}:${pi}`];
    return;
  }
  await engine.actionDrawCards(pi, 1);
  engine.log('corpse_cannibal_draw', { player: ps.username });
  engine.sync();
}

module.exports = {
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // Gratis-Summon + Gratis-Draw bei Opfern; Opfer-Trigger können außerhalb des Plans feuern (Karten-Hooks, Gegner-Interaktion).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    // ── Draw clause — board copy, once per turn per instance. ──
    onCreatureSacrificed: async (ctx) => {
      // „treated as having been sacrificed" (Rider Warg): die Kreatur ist schon weg, es folgt kein `onCreatureDeath` mit Opfer-Stempel.
      if (ctx._treatedAsSacrifice && ctx.cardZone !== 'support') {
        if (!isOwnSacrifice(ctx, ctx.cardController ?? ctx.cardOwner) || !ctx.opferPlatz) return;
        await inOpferzoneBeschwoeren(ctx, ctx.opferPlatz, ctx.creature?.name);
        return;
      }
      if (ctx.cardZone !== 'support') return;
      const engine = ctx._engine;
      const pi = ctx.cardController ?? ctx.cardOwner;
      if (!isOwnSacrifice(ctx, pi)) return;
      await engine.nachOpfer(ctx.creature, () => ziehenAnbieten(ctx, pi));   // erst wenn das Opfer wirklich weg ist — ein gerettetes löst nichts aus
    },

    // ── Same-slot resummon — hand copy, reacts after the destroy. ──
    onCreatureDeath: async (ctx) => {
      if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardController ?? ctx.cardOwner;
      const death = ctx.creature;
      if (!death?.instId || death._alsGeopfertVon != null) return;   // Rider Warg: das Fenster kam schon über `onCreatureSacrificed`

      // Was this death a SACRIFICE of one of MY Creatures this turn?
      const inst = engine.cardInstances.find(c => c.id === death.instId);
      if (!inst) return;
      if (inst.counters?._sacrificedTurn !== gs.turn) return;
      if ((inst.controller ?? inst.owner) !== pi) return;

      await inOpferzoneBeschwoeren(ctx, { seite: inst.owner, heroIdx: death.heroIdx, zoneSlot: death.zoneSlot }, death.name);
    },
  },

  cpuMeta: {
    onDeathBenefit: 6,
    // Profits from your sacrifices — draws a card once per turn when you
    // sacrifice your own Creature — so the CPU should value sacrifices
    // happening more highly while it's on the board.
    chainSource: {
      isArmed: (engine, inst) =>
        engine.gs.hoptUsed?.[`corpse_cannibal_draw:${inst.id}:${inst.controller ?? inst.owner}`] !== engine.gs.turn,
      triggersOn: (engine, tributeInst, sourceInst) =>
        tributeInst.id !== sourceInst.id
        && (tributeInst.controller ?? tributeInst.owner) === (sourceInst.controller ?? sourceInst.owner),
      valuePerTrigger: 15,
    },
  },
};
