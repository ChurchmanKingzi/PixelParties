// ═══════════════════════════════════════════
//  CARD EFFECT: "Gigantisaur Ankylos"
//  Creature (Normal, Lv3, Summoning Magic) — Gigantisaurs
//  HP 400
//
//  ① UNIQUENESS — shared archetype rule: only 1
//    Gigantisaur Creature per Hero's Support
//    Zones at a time (via `gigantisaursCanSummon`).
//
//  ② ACTIVE — Once per turn, discard 1 card to
//    choose a target your opponent controls and
//    Stun it for 1 turn.
// ═══════════════════════════════════════════

const { gigantisaursCanSummon } = require('./_gigantisaurs-shared');
const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Gigantisaur Ankylos';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'ankylo_tail_smash' }, impactMs: 260,
  },

  activeIn: ['support'],
  canSummon: gigantisaursCanSummon,

  creatureEffect: true,
  requiresTarget: true,   // Zielwahl-Effekt: Blinded sperrt ihn (siehe _hooks.js / getActivatableCreatures)

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    if (!engine.abwurfKostenTragbar(ctx.cardOwner)) return false;
    if (ctx._infighting) return true;   // Infighting: die Ziele (andere Creatures des Besitzers) prüft die Karte „Infighting" selbst
    // Must have at least one opp-controlled target (Hero or Creature).
    const oi = engine.opponentOf(ctx.cardOwner);
    const ops = engine.gs.players[oi];
    if (!ops) return false;
    // Kontrolle statt Seite (Styx 28.9.)
    if (engine.heroesControlledBy(oi).some(e => e.hero.hp > 0)) return true;
    const cardDB = engine._getCardDB();
    for (const inst of engine.cardInstances) {
      if (inst.zone !== 'support') continue;
      if ((inst.controller ?? inst.owner) !== oi) continue;
      if (inst.faceDown) continue;
      const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
      if (cd && hasCardType(cd, 'Creature')) return true;
    }
    return false;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = engine.gs.players[pi];
    if (!ps) return false;

    // Pay the discard cost FIRST — same pattern as Triceras: keeps a
    // freshly-drawn / freshly-revealed card from being chosen as the
    // pitched card later in the same activation flow.
    // ★ W74c: `zahleAbwurfKosten` — von Boris erlassene Kosten gelten als bezahlt (der Effekt läuft weiter).
    const kosten = await engine.alsAktivierungsZahler(ctx, (zahler) => engine.zahleAbwurfKosten(zahler, 1, {
      costFor: CARD_NAME,          // ★ v1041: Kosten-Abwurf-Lernkanal
      costKind: 'disrupt',
      title: CARD_NAME,
      source: CARD_NAME,
    }));
    if (!kosten.bezahlt) {
      engine.log('ankylos_fizzle', { player: ps.username });
      engine.sync();
      return false;
    }

    // Build opp-controlled target list (Heroes + face-up Creatures).
    const oi = engine.opponentOf(pi);
    const target = await ctx.promptDamageTarget({
      side: 'enemy',
      types: ['hero', 'creature'], dealsDamage: false,   // kein Schaden: Bamboo Shield & Co. werden nicht gefragt
      title: CARD_NAME,
        // Sagt dem CPU-Ziel-Gate, WELCHEN Status diese Abfrage anwendet
        // (Als Auftrag 9.8.). Ohne die Angabe lief das Gate nicht, und
        // die CPU verbrannte Status an Zielen, die Johanna schuetzt.
        appliesStatus: 'stunned',
      description: `Choose a target ${engine.gs.players[oi]?.username || 'your opponent'} controls to Stun for 1 turn.`,
      confirmLabel: '⚡ Stun!',
      confirmClass: 'btn-warning',
      cancellable: false,   // pflichtwahl: die Karte ist schon abgeworfen
    });
    if (!target) {
      engine.log('ankylos_fizzle', { player: ps.username, reason: 'no_target' });
      engine.sync();
      return false;
    }

    const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
    // Giant bone-spiked tail swings down on the target — see the
    // `ankylo_tail_smash` animation in app-board.jsx for the visual.
    // Impact lands ~440ms in (tail arcs down from upper-right, then
    // slams), so wait through the impact frame before stamping the
    // Stun so the status visual lines up with the crunch.
    engine._broadcastEvent('play_zone_animation', {
      type: 'ankylo_tail_smash', owner: target.owner,
      heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
    });
    await engine._delay(520);

    if (target.type === 'hero') {
      await engine.addHeroStatus(target.owner, target.heroIdx, 'stunned', {
        duration: 1, appliedBy: pi,
      });
    } else if (target.cardInstance) {
      const inst = target.cardInstance;
      const applied = await engine.applyCreatureStatus(inst, 'stunned', {
        sourceOwner: pi,
        duration: 1,
        source: 'Gigantisaur Ankylos',
      });
      if (applied) engine.log('status_add', { target: inst.name, status: 'stunned', owner: target.owner });
    }

    engine.log('ankylos_stun', {
      player: ps.username, target: target.cardName,
    });
    engine.sync();
    return true;
  },
};
