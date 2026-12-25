// ═══════════════════════════════════════════
//  CARD EFFECT: "Steam Dwarf Engineer"
//  Creature (Summoning Magic Lv1, archetype
//  "Steam Dwarfs") — 50 HP.
//
//  ① STEAM ENGINE passive (shared): whenever you
//    discard 1+ cards, gain +10 current & max HP
//    per discarded card.
//  ② Once per turn, if this Creature was NOT
//    summoned this turn: sacrifice it to summon
//    any Creature from your deck whose max HP is
//    ≤ this Creature's current HP, into its slot.
//    If that Creature would require additional
//    sacrifices (e.g. Dragon Pilot), those are
//    negated — the Engineer is a complete
//    substitute for any sacrifice cost.
// ═══════════════════════════════════════════

const { attachSteamEngine } = require('./_steam-dwarf-shared');
const { hasCardType, isSummonablePileCreature } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Steam Dwarf Engineer';

/**
 * Darf `name` (Deck) den Platz des geopferten Engineers einnehmen? Nur die weiteren OPFER sind geschenkt („If that Creature would require additional sacrifices, negate those
 * sacrifices"); alle anderen Beschränkungen gelten (Spielgestalter 22.12.2026, `engine.platzierbar`): Sperren, „You can only control 1", Bedingungen ohne Kosten, Helden-Ausrüstung.
 */
function darfErsetzen(engine, pi, inst, name) {
  const script = loadCardEffect(name);
  const seite = engine.physicalSide(inst);
  if (typeof script?.beforeSummon !== 'function') return engine.platzierbar(name, pi, { seite, heroIdx: inst.heroIdx, quelle: 'deck', abgang: inst });
  // Kreatur mit eigenen Beschwörungskosten: ihr `canSummon` fragt nach den Opfern, die hier entfallen — nur die übrigen Riegel prüfen.
  if (script.summonOnlyViaOwnEffect || script.summonOnlyFromHand) return false;   // Ifrit: nie aus dem Deck (A03-futuretech-05)
  return !engine.getSummonBlockedFor(pi, name) && !engine.nurEinerSchonKontrolliert(pi, name, inst) && !engine.zusatzNameSperrt(pi, name)
    && engine.beschwoerHeldBedingungOk(name, seite, inst.heroIdx, pi);
}

module.exports = attachSteamEngine({
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  creatureEffect: true,

  /**
   * Activation gates:
   *   - alive in support zone
   *   - NOT negated
   *   - NOT summoned this turn (self-sacrifice needs a not-fresh Creature)
   *   - deck contains at least one Creature with maxHp ≤ self.currentHp
   */
  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const inst = ctx.card;
    if (!inst || inst.zone !== 'support') return false;
    if (inst.counters?.negated || inst.counters?.nulled) return false;
    if (inst.turnPlayed === (gs.turn || 0)) return false;
    // W20b (Al, 20.10.2026: Opfer-Zonen-Regel gilt für jede Opfer-Beschwörung): das neue Wesen kommt in die Zone des Engineers - nur wenn dessen Opferung sie leert (kein Alice-Stapel).
    if (!engine.zoneFreiNachKostenzahlung(engine.physicalSide(inst), inst.heroIdx, inst.zoneSlot, inst)) return false;

    const cd = engine._getCardDB()[inst.name];
    const curHp = inst.counters?.currentHp ?? cd?.hp ?? 0;
    if (curHp <= 0) return false;

    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps?.mainDeck?.length) return false;

    const cardDB = engine._getCardDB();
    for (const deckCard of ps.mainDeck) {
      const dcd = cardDB[deckCard];
      if (!dcd) continue;
      if (!isSummonablePileCreature(dcd, dcd.name)) continue;
      if (!darfErsetzen(engine, pi, inst, deckCard)) continue;
      const dMax = dcd.hp || 0;
      if (dMax > 0 && dMax <= curHp) return true;
    }
    return false;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const inst = ctx.card;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const zoneSlot = inst.zoneSlot;
    const ps = gs.players[pi];
    if (!ps) return false;

    const cd = engine._getCardDB()[inst.name];
    const curHp = inst.counters?.currentHp ?? cd?.hp ?? 0;

    // Build gallery of eligible creatures from deck
    const cardDB = engine._getCardDB();
    const countMap = {};
    for (const deckCard of (ps.mainDeck || [])) {
      const dcd = cardDB[deckCard];
      if (!dcd) continue;
      if (!isSummonablePileCreature(dcd, dcd.name)) continue;
      if (!darfErsetzen(engine, pi, inst, deckCard)) continue;
      const dMax = dcd.hp || 0;
      if (dMax <= 0 || dMax > curHp) continue;
      countMap[deckCard] = (countMap[deckCard] || 0) + 1;
    }
    const galleryCards = Object.entries(countMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ name, source: 'deck', count }));
    if (galleryCards.length === 0) return false;

    const result = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: galleryCards,
      title: CARD_NAME,
      description: `Sacrifice this Creature to summon any Creature from your deck with max HP of ${curHp} or lower (this Creature's current HP). Additional sacrifice costs are negated.`,
      confirmClass: 'btn-info',
      cancellable: true,
    });
    if (!result || result.cancelled || !result.cardName) return false;

    // Puff (W64b: erst NACH der Wahl — als Vorschau vor der abbrechbaren Galerie sah der Gegner die Aktivierung auch bei Abbruch)
    engine._broadcastEvent('play_zone_animation', {
      type: 'steam_puff',
      owner: inst.owner, heroIdx, zoneSlot,
    });
    await engine._delay(200);

    // Verify still in deck (the player's own prompt may have shown
    // stale data in edge cases — mill, other effects).
    const deckIdx = ps.mainDeck.indexOf(result.cardName);
    if (deckIdx < 0) return false;

    const summonedName = result.cardName;

    // Opfer (Kosten): öffnet die Opfer-Auslöser; wird es verhindert oder gerettet, ist nichts bezahlt → es kommt keine Creature, der Einsatz ist verbraucht.
    if (!(await engine.opfereKreatur(inst, { name: CARD_NAME, owner: pi, heroIdx }, { animation: false }))) {
      engine.log('steam_engineer_fizzle', { player: ps.username, card: summonedName, reason: 'not_sacrificed' });
      return true;
    }
    // „into ITS Support Zone": hat ein Opfer-Auslöser sie gefüllt, kommt keine Creature — nie in eine andere Zone (Spielgestalter 25.12.2026).
    const seite = ctx.cardHeroOwner ?? pi;
    const zoneWeg = async () => {
      engine.log('steam_engineer_fizzle', { player: ps.username, card: summonedName, reason: 'zone_taken' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return true;
    };
    if (engine.supportSlotBelegt(seite, heroIdx, zoneSlot) && !require('./_alice-shared').canShareInto(engine, pi, heroIdx, zoneSlot, summonedName, seite)) return zoneWeg();
    // Opfer-Auslöser können das Deck verändert haben (Ziehen, Suchen) — die Entnahme prüft es selbst.
    if (!(await engine.deckEntnahme(ps, summonedName, { source: CARD_NAME, shuffle: true }))) return true;   // v820: Stapel-Schicht
    await engine._delay(200);

    // Summon the chosen Creature into the freed slot. `skipBeforeSummon`
    // bypasses any sacrifice cost the Creature would normally require —
    // Engineer's own life IS the cost, so Dragon Pilot (and any future
    // sacrifice-requiring Creature) shouldn't also demand its own tribute
    // when arriving via this path. The `_steamEngineerSummon` hookExtra
    // is kept as an ambient flag for any card script that wants to
    // inspect "was I summoned by Engineer?" during onPlay.
    const placeResult = await engine.summonCreatureWithHooks(
      summonedName, seite, heroIdx, zoneSlot,
      {
        ...(seite !== pi ? { controller: pi } : {}),
        source: CARD_NAME,
        skipBeforeSummon: true,
        isPlacement: true, festeZone: true,
        hookExtras: {
          _tributePaid: true,   // durch ein Opfer beschworen (Rubin, Drowned Remains), wie Loyal Rottweiler und Hockey Genie
          _steamEngineerSummon: true,
          ...(loadCardEffect(summonedName)?.playOnOppSideOnly ? { _festeZone: true } : {}),   // „into its Support Zone": Plant Golem & Co. ziehen nicht weiter
          _summonedBy: CARD_NAME,
          ...engine.deckHookExtras(),
        },
      },
    );

    if (!placeResult) {
      engine.returnToPile(ps, 'deck', summonedName);
      return zoneWeg(); // still consumed our effect & our life
    }

    // Broadcast the deck search so the opponent sees what was pulled
    engine._broadcastEvent('deck_search_add', {
      cardName: summonedName, playerIdx: pi,
    });

    // Summon-effect highlight (same visual the normal play flow uses)
    engine._broadcastEvent('summon_effect', {
      owner: seite, heroIdx, zoneSlot: placeResult.actualSlot,
      cardName: summonedName,
    });

    engine.log('steam_engineer_summon', {
      player: ps.username,
      sacrificed: CARD_NAME,
      summoned: summonedName,
      hp: curHp,
    });
    engine.sync();
    return true;
  },
});
