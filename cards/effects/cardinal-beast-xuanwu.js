// ═══════════════════════════════════════════
//  CARD EFFECT: "Cardinal Beast Xuanwu"
//  Creature (Lv5, 500HP) — Immune to opponent.
//  Once per turn: Revive a lv3 or lower Creature
//  from discard with 1HP into a free Support Zone.
// ═══════════════════════════════════════════

const { _checkCardinalWin, _setCardinalImmune } = require('./_cardinal-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

/** Zonen, in die `name` aus der Ablage platziert werden darf: freie, mit Alice-Teilung auch die einer GLEICHNAMIGEN Creature (die zuerst); Platzier-Regel über `platzAus`. */
function zonenFuer(engine, pi, name) {
  return engine.beschwoerZonenFuer(pi, name, { platzAus: 'discard' });
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  bypassStatusFilterOnPlay: 'aura',   // The Creepy Clown of Heaven: „unaffected by all cards and effects" gilt schon beim Eintritt
  creatureEffect: true,

  // Always commit the active. See cardinal-beast-zhuque.js for full
  // rationale — Cardinal Beast actives are always worth firing when
  // available, and the +3 commit threshold can underweight them.
  cpuMeta: { alwaysCommit: true },

  hooks: {
    onPlay: async (ctx) => { _setCardinalImmune(ctx); },
    onCardEnterZone: async (ctx) => {
      if (ctx.enteringCard?.name?.startsWith('Cardinal Beast')) await _checkCardinalWin(ctx);
    },
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;   // „your discard pile" = Kontrolleur
    const ps = gs.players[pi];
    if (!ps || ablageAusgangGesperrt(engine, pi)) return false;   // Staff of the Teleporter, Knight of Kings [B]

    const cardDB = engine._getCardDB();

    // Must have 1+ lv3-or-lower Creature in discard (effective level
    // so Whoolmoth-style reducers / Phatnir's Cool-Stack rebate count;
    // `pileSide: 'discard'` picks up Lethe's per-pile +1 stamps too).
    const eligibleNames = [...new Set((ps.discardPile || []).filter(cn => {
      if (!engine.darfAusAblageAufsFeld(cn)) return false;   // v1389
      const cd = cardDB[cn];
      return cd && cd.cardType === 'Creature'
          && engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' }) <= 3
          && zonenFuer(engine, pi, cn).length > 0;
    }))];
    return eligibleNames.length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;   // „your discard pile" = Kontrolleur
    const ps = gs.players[pi];
    if (!ps || ablageAusgangGesperrt(engine, pi)) return false;   // Staff of the Teleporter, Knight of Kings [B]

    const cardDB = engine._getCardDB();

    // Build gallery of eligible creatures from discard
    const seen = new Set();
    const galleryCards = [];
    for (const cn of (ps.discardPile || [])) {
      if (!engine.darfAusAblageAufsFeld(cn)) continue;   // v1389: Gigantisaur, Ifrit
      if (seen.has(cn)) continue;
      const cd = cardDB[cn];
      if (!cd || cd.cardType !== 'Creature') continue;
      if (engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' }) > 3) continue;
      if (zonenFuer(engine, pi, cn).length === 0) continue;
      seen.add(cn);
      galleryCards.push({ name: cn, source: 'discard' });
    }
    galleryCards.sort((a, b) => a.name.localeCompare(b.name));
    if (galleryCards.length === 0) return false;

    // Pick a creature
    const result = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: galleryCards,
      title: 'Cardinal Beast Xuanwu',
      description: 'Choose a Lv3 or lower Creature from your discard pile to revive with 1 HP.',
      cancellable: true,
    });
    if (!result || result.cancelled || !result.cardName) return false;
    const chosenName = result.cardName;

    // Remove from discard
    const discardIdx = ps.discardPile.indexOf(chosenName);
    if (discardIdx < 0) return false;

    // Pick a free Support Zone (geteilte Zone per Alice zuerst, W63a)
    const freeZones = zonenFuer(engine, pi, chosenName);
    if (freeZones.length === 0) return false;

    let destHeroIdx, destSlot;
    if (freeZones.length === 1) {
      destHeroIdx = freeZones[0].heroIdx;
      destSlot = freeZones[0].slotIdx;
    } else {
      const zoneResult = await engine.promptGeneric(pi, {
        type: 'zonePick',
        title: 'Cardinal Beast Xuanwu',
        description: `Place ${chosenName} in which zone?`,
        zones: freeZones,
        cancellable: true,
      });
      if (!zoneResult || zoneResult.cancelled) return false;
      destHeroIdx = zoneResult.heroIdx;
      destSlot = zoneResult.slotIdx;
    }
    if (destHeroIdx == null || destSlot == null) return false;

    // Place the creature
    const kosten = await engine.platzKosten(chosenName, pi, destHeroIdx, destSlot, pi, 'Cardinal Beast Xuanwu', { quelle: 'discard' });   // Platzier-Regel: Pflichtkosten der Creature VOR der Entnahme; Abbruch = nichts verändert
    if (!kosten) return false;
    // v1389: Entnahme über die EINE Ablage-Stelle (Sperre, Lethe).
    const ab = await engine.ablageEntnahme(pi, pi, chosenName, { source: 'Cardinal Beast Xuanwu' });
    if (!ab) return false;
    engine.zoneEintragen(pi, destHeroIdx, destSlot, chosenName, pi);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben
    const inst = engine._trackCard(chosenName, pi, 'support', destHeroIdx, destSlot);
    inst.turnPlayed = gs.turn; // Summoning sickness
    // Set HP to 1
    inst.counters.currentHp = 1;   // engine-direkt-ok: Startwerte der frisch platzierten Kreatur („its current and max HP become 1")
    inst.counters.maxHp = 1;   // engine-direkt-ok: wie oben
    inst.counters._xuanwuRevived = true; // Visual indicator (blue tint)
    const ablageExtras = { ...kosten, ...engine.ablageLandung(inst, ab, 'place') };   // Lethe, SC, Signal

    // Track creature summon
    engine.zaehleBeschwoerung(pi, chosenName);   // Welle 10 (Q47): zentraler Zaehler, jede Platzierung zaehlt
    if (await engine.eigenLandungNegiert(inst, pi)) return true;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

    engine._broadcastEvent('summon_effect', { owner: pi, heroIdx: destHeroIdx, zoneSlot: destSlot, cardName: chosenName });
    engine.log('xuanwu_revive', { player: ps.username, card: chosenName, hp: 1 });

    // W25c (N3-13, Al: „place triggert On-Summon"): die platzierte Kreatur loest ihre eigenen Einsatz-Effekte aus.
    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst, cardName: chosenName, zone: 'support', heroIdx: destHeroIdx, zoneSlot: destSlot,
      _skipReactionCheck: true, _bypassDeadHeroFilter: true, _isPlacement: true, ...ablageExtras,
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: destHeroIdx, ...ablageExtras,
    });
    // W16d (A07-06): „its current and max HP become 1" ist der LETZTE Schritt – Eintritts-Hooks, die HP addieren
    // (Pangaia +200 auf Lv3+) dürfen die Setzung nicht überlagern.
    if (inst.zone === 'support' && inst.counters) {
      inst.counters.currentHp = 1;   // engine-direkt-ok: Startwerte nach den Eintritts-Hooks (W16d)
      inst.counters.maxHp = 1;   // engine-direkt-ok: wie oben
    }

    engine.sync();
    return true;
  },
};
