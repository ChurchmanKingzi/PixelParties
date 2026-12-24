// ═══════════════════════════════════════════
//  CARD EFFECT: "Loyal Rottweiler"
//  Creature (Summoning Magic Lv1) — 50 HP
//  Archetype: Loyals
//
//  You may once per turn sacrifice this Creature
//  to place a "Loyal" Creature from your deck
//  into the same Support Zone it occupied.
//
//  Wiring: standard `creatureEffect` so the
//  engine handles the once-per-turn HOPT. When
//  activated:
//    1. Pick a Loyal from deck via cardGallery.
//    2. Sacrifice Rottweiler — fires
//       ON_CREATURE_SACRIFICED + ON_CREATURE_DEATH
//       per the standard sacrifice pipeline so
//       Hell Fox / Loyal Shepherd / etc. all see
//       the death.
//    3. Place the chosen Loyal into Rottweiler's
//       vacated slot. Standard summoning sickness
//       applies — the placed Loyal can't activate
//       its creatureEffect or react until next
//       turn, same as any other freshly-summoned
//       Creature. Entry hooks (onPlay,
//       onCardEnterZone) still fire so
//       Hountriever / Pinpom-style triggers chain
//       off the placement.
//    4. Reveal the deck-tutored card to the
//       opponent + shuffle.
// ═══════════════════════════════════════════

const {
  getLoyalsInDeck,
} = require('./_loyal-shared');

const CARD_NAME = 'Loyal Rottweiler';

/** Loyals aus dem Deck, die gerade in die Zone des Rottweilers platziert werden dürfen („place“ ist eine Beschwörung: Sperren und eigene Bedingungen gelten). */
function platzierbareLoyals(engine, ps, pi, rw) {
  const seite = engine.physicalSide(rw);
  return getLoyalsInDeck(ps, engine).filter(l => engine.platzierbar(l.name, pi, { seite, heroIdx: rw.heroIdx, quelle: 'deck', abgang: rw }));
}

module.exports = {
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'knife_sacrifice' }, impactMs: 260,
  },

  activeIn: ['support'],
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    // Kontrolle statt Seite (Styx 28.9.): „your deck" = Kontrolleur.
    const ps     = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    // W20b (Al, 20.10.2026: Opfer-Zonen-Regel gilt für jede Opfer-Beschwörung): der Loyal kommt in die Zone des Rottweilers - nur wenn dessen Opferung sie leert (kein Alice-Stapel).
    const rw = ctx.card;
    if (rw && !engine.zoneFreiNachKostenzahlung(engine.physicalSide(rw), rw.heroIdx, rw.zoneSlot, rw)) return false;
    // No deck Loyals → can't tutor anything → bail before paying the cost.
    return rw ? platzierbareLoyals(engine, ps, ctx.cardOwner, rw).length > 0 : getLoyalsInDeck(ps, engine).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs     = engine.gs;
    // Kontrolle statt Seite (Styx 28.9.): „your deck" = Kontrolleur; der
    // Platz liegt auf der Brettseite der Kreatur (`feld`).
    const pi     = ctx.cardOwner;
    const ps     = gs.players[pi];
    if (!ps) return false;
    const feld   = engine.physicalSide(ctx.card);

    const ownHeroIdx  = ctx.cardHeroIdx;
    const ownZoneSlot = ctx.card.zoneSlot;

    // ── Step 1: enumerate deck Loyals ──
    const deckLoyals = platzierbareLoyals(engine, ps, pi, ctx.card);
    if (deckLoyals.length === 0) return false;

    const gallery = deckLoyals.map(l => ({
      name: l.name, source: 'deck', count: l.count,
    }));

    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: gallery,
      title: CARD_NAME,
      description: 'Sacrifice Rottweiler to place a Loyal Creature from your deck into its slot.',
      cancellable: true,
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;
    const loyalName = picked.cardName;
    if (!deckLoyals.some(l => l.name === loyalName)) return false;

    // Verify the deck still has it (defensive — nothing should've
    // touched the deck mid-prompt, but cheap to check).
    const deckIdx = ps.mainDeck.indexOf(loyalName);
    if (deckIdx < 0) return false;

    // ── Step 2: sacrifice Rottweiler ──
    // Fire the dedicated sacrifice hook before the death so
    // ON_CREATURE_SACRIFICED listeners can react with the live
    // instance, mirroring resolveSacrificeCost's contract.
    const sacrificed = ctx.card;
    const _seite = feld;   // v1360: Seite des Platzes
    await engine.runHooks('onCreatureSacrificed', {
      creature: sacrificed,
      cardName: sacrificed.name,
      owner: sacrificed.owner,
      heroIdx: sacrificed.heroIdx,
      zoneSlot: sacrificed.zoneSlot,
      source: { name: CARD_NAME, owner: pi, heroIdx: ownHeroIdx },
      _skipReactionCheck: true,
    });

    // Knife-plunge animation on Rottweiler's slot, same FX shared
    // with Sacrifice to Divinity.
    engine._broadcastEvent('play_zone_animation', {
      type: 'knife_sacrifice',
      owner: feld, heroIdx: ownHeroIdx, zoneSlot: ownZoneSlot,
    });
    await engine._delay(550);

    // Route through actionDestroyCard so ON_CREATURE_DEATH fires AND
    // discard-pile routing (originalOwner-aware) is correct. The
    // Cardinal-Beast guard inside actionDestroyCard doesn't bother us
    // — Rottweiler isn't a Cardinal Beast.
    await engine.actionDestroyCard(
      { name: CARD_NAME, owner: pi, heroIdx: ownHeroIdx },
      sacrificed,
      { einaescherung: true },   // Opfer: verbrennt (Client: app-fx-66)
    );

    // ★ v1360 (Audit „same Support Zone"): Opfer gerettet oder Platz von
    // einem Todes-Listener gefuellt → sichtbar fizzeln. Vorher sprang
    // `safePlaceInSupport` in einen ANDEREN Platz — gegen den Kartentext.
    if (sacrificed.zone === 'support' || engine.supportSlotBelegt(_seite, ownHeroIdx, ownZoneSlot)) {
      engine.log('loyal_rottweiler_fizzle', { player: ps.username, reason: 'zone_taken' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });   // v1360
      return true;
    }
    // ── Step 3: pull the Loyal from deck and place into the
    // vacated slot ──
    const stillDeckIdx = ps.mainDeck.indexOf(loyalName);
    if (stillDeckIdx < 0) {
      // Pulled out from under us by some other effect — fizzle.
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'no_target' });   // v1360
      return true;
    }
    if (!(await engine.deckEntnahme(ps,  stillDeckIdx, { source: 'Loyal Rottweiler' }))) {   // v820: Stapel-Schicht
      // Deck locked — fizzle.
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'deck_locked' });   // v1360
      return true;
    }

    // The slot SHOULD be empty now (sacrifice cleared it) — if some
    // other effect snuck a creature in there mid-await, fall back to
    // the first free slot of the same hero. safePlaceInSupport's
    // built-in relocator handles this.
    // Kontrolle statt Seite (Styx 28.9.): Feldseite + Kontrolleur.
    const placeResult = engine.safePlaceInSupport(loyalName, feld, ownHeroIdx, ownZoneSlot,
      feld !== pi ? { controller: pi } : {});
    if (!placeResult) {
      // No free zone left at all — return the card to deck top so it
      // isn't silently lost.
      engine.returnToPile(ps, 'deck', loyalName, stillDeckIdx);   // v820: Stapel-Schicht
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'place_refused' });   // v1360
      return true;
    }
    const { inst: placedInst, actualSlot } = placeResult;

    // The placed Loyal arrives with standard summoning sickness —
    // `safePlaceInSupport` → `_trackCard` already stamps `turnPlayed
    // = gs.turn`, which is the same convention every other "summon
    // from deck" card uses (Khet, Ka, Cosmic Manipulation, …). The
    // Loyal's `creatureEffect` (HOPT) and any "fresh creature" gates
    // wait until next turn just like a hand-summoned Loyal would.

    // Reveal + shuffle, standard tutor etiquette.
    engine.shuffleDeck(pi, 'main');
    engine._broadcastEvent('deck_search_add', { cardName: loyalName, playerIdx: pi });

    if (await engine.eigenLandungNegiert(placedInst, pi, { mitOpfer: true })) return true;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

    // Entry hooks — fire onPlay + onCardEnterZone so Hountriever et al.
    // pick up the placement. onCardEnterZone bewusst OHNE `_skipReactionCheck`:
    // Platzieren ist eine Beschwörung und öffnet das On-Summon-Fenster
    // (Demonic Invasion, Old Couple …) — siehe CARD_API „Place ist Beschwörung".
    await engine.runHooks('onPlay', {
      _onlyCard: placedInst, playedCard: placedInst, cardName: loyalName,
      zone: 'support', heroIdx: ownHeroIdx, zoneSlot: actualSlot,
      _skipReactionCheck: true, ...engine.deckHookExtras({ _tributePaid: true }),   // v1393; durch ein Opfer beschworen (Rubin — Spielgestalter 23.12.2026)
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: placedInst, toZone: 'support', toHeroIdx: ownHeroIdx, ...engine.deckHookExtras({ _tributePaid: true }),
    });

    // Reveal modal to opponent (standard deck-search etiquette).
    await engine._delay(300);
    const oi = engine.opponentOf(pi);
    await engine.promptGeneric(oi, {
      type: 'deckSearchReveal',
      cardName: loyalName,
      searcherName: ps.username,
      title: CARD_NAME,
      cancellable: false,
    });

    engine.log('loyal_rottweiler_swap', {
      player: ps.username, placed: loyalName,
      heroIdx: ownHeroIdx, zoneSlot: actualSlot,
    });
    engine.sync();
    return true;
  },
};
