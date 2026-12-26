// ═══════════════════════════════════════════
//  CARD EFFECT: "Hive's Crown"
//  Artifact (Normal, Cost 4, Sparkfly)
//
//  Sacrifice a "Sparkfly" Creature you control (NOT "Sparkfly Queen")
//  to play this card. Choose a "Sparkfly Queen" from your hand and
//  place it into the same Support Zone as the sacrificed Creature.
//  If the Creature you sacrificed wasn't summoned this turn, you may
//  summon a "Sparkfly Queen" from your deck instead.
//
//  Whichever non-Queen Sparkfly is sacrificed permanently grants its
//  "When sacrificed to summon Sparkfly Queen, it gains this effect:"
//  rider to the placed Queen — wired through `grantInheritedAbility`
//  in `_sparkfly-shared.js`.
//
//  Source semantics for the Queen pull:
//    • Hand is always eligible if a Queen is in hand.
//    • Deck is eligible only if a Queen is in deck AND the
//      sacrificed creature wasn't summoned this turn.
//    • If both are eligible, the player picks via an option modal.
//    • If only one is eligible, that source is used implicitly.
// ═══════════════════════════════════════════

const { HOOKS } = require('./_hooks');
const { deckAusgangGesperrt } = require('./_pfad-shared');
const {
  QUEEN_NAME,
  findControlledQueen,
  findSacrificeCandidates,
  grantInheritedAbility,
} = require('./_sparkfly-shared');

const CARD_NAME = "Hive's Crown";

/**
 * Per-candidate Queen-source eligibility.
 * Hand is always available when there's a Queen in hand. Deck is
 * available only when there's a Queen in deck AND the candidate
 * creature wasn't summoned this turn.
 */
function queenSourcesFor(gs, ps, candidateInst, engine) {
  // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): „from your hand“ = Hand + Crestinas Vorrat.
  const pi = gs?.players?.indexOf(ps);
  const inHand = (ps?.hand || []).includes(QUEEN_NAME)
    || (!!engine && pi >= 0 && engine.isCreationZoneUsable(pi) && (ps?.creationZone || []).includes(QUEEN_NAME));
  const inDeck = (ps?.mainDeck || []).includes(QUEEN_NAME);
  const wasSummonedThisTurn = candidateInst?.turnPlayed === (gs.turn || 0);
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, ist nur einer frei, wird er automatisch genommen — `_pfad-shared.js`): unter Knight of Kings [B] darf nichts das Deck
  // verlassen; der Weg „aus dem Deck" ist dann zu (früher wurde er angeboten, das Opfer gebracht und die Queen blieb im Deck: `deck_locked`).
  const deckGesperrt = !!engine && pi >= 0 && deckAusgangGesperrt(engine, pi);
  return {
    hand: inHand,
    deck: inDeck && !wasSummonedThisTurn && !deckGesperrt,
  };
}

/**
 * KOSTEN: den gewählten Sparkfly opfern. `false` = nichts bezahlt (Auswahl ungültig / keine Queen-Quelle).
 * Sonst `{ sacHeroIdx, sacZoneSlot, sacName, turnPlayed, fizzle }` für `resolve`; `fizzle: true` = das Opfer wurde gerettet
 * oder der Platz ist belegt (Karte gespielt, ohne Wirkung). Eine Stelle für `payArtifactCost` und den Fallback in `resolve`.
 */
async function zahleOpfer(engine, pi, selectedIds, validTargets) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return false;

  const sel = (validTargets || []).find(t => t.id === (selectedIds || [])[0]);
  let sacInst = sel?._cardInstance;
  // The targeting flow sometimes hands back targets without
  // _cardInstance attached if the artifact reopens after a cancel —
  // re-resolve from coordinates as a safety net.
  if (!sacInst && sel) {
    sacInst = engine.zielKreatur(sel);
  }
  if (!sacInst) return false;

  // Re-validate Queen sources against live state — the player could
  // have lost their hand Queen between targeting and resolve via a
  // chained reaction.
  const sources = queenSourcesFor(gs, ps, sacInst, engine);
  if (!sources.hand && !sources.deck) {
    engine.log('hives_crown_fizzle', {
      player: ps.username,
      reason: 'no_queen_source',
    });
    return false;
  }

  // Reveal Hive's Crown to both sides now that the player has committed.
  engine.commitAppearance();
  await engine._delay(300);

  // ── Sacrifice the chosen Sparkfly creature. ──
  const sacHeroIdx  = sacInst.heroIdx;
  const sacZoneSlot = sacInst.zoneSlot;
  const sacSeite    = engine.physicalSide(sacInst);   // „into the same Support Zone as the sacrificed Creature": Brettseite des Opfers (übernommener Hero)
  const sacName     = sacInst.name;
  const turnPlayed  = sacInst.turnPlayed;
  const gabeRuht    = engine.isCardPassiveDormant(sacInst);   // „When this Creature is sacrificed …": negiert, gefroren oder betäubt gibt sie der Queen nichts weiter

  engine._broadcastEvent('play_zone_animation', {
    type: 'knife_sacrifice',
    owner: sacInst.owner,
    heroIdx: sacInst.heroIdx,
    zoneSlot: sacInst.zoneSlot,
  });
  await engine._delay(500);

  await engine.runHooks(HOOKS.ON_CREATURE_SACRIFICED, {
    creature: sacInst,
    cardName: sacInst.name,
    owner: sacInst.owner,
    heroIdx: sacInst.heroIdx,
    zoneSlot: sacInst.zoneSlot,
    source: { name: CARD_NAME, owner: pi, heroIdx: sacInst.heroIdx },
    _skipReactionCheck: true,
  });
  await engine.actionDestroyCard(
    { name: CARD_NAME, owner: pi, heroIdx: sacInst.heroIdx },
    sacInst,
    { isSacrifice: true, einaescherung: true },   // Opfer: verbrennt (Client: app-fx-66)
  );

  // ★ v1360 (Audit „same Support Zone"): ab hier ist das Opfer BEZAHLT.
  // Geht danach etwas schief, bleibt Hive's Crown gespielt (keine
  // Rueckgabe per `cancelled`) und fizzelt sichtbar. Zuerst: blieb das
  // Opfer liegen (gerettet) oder hat ein Todes-Listener den Platz gefuellt?
  const fizzle = sacInst.zone === 'support' || engine.supportSlotBelegt(sacSeite, sacHeroIdx, sacZoneSlot);
  return { sacSeite, sacHeroIdx, sacZoneSlot, sacName, turnPlayed, gabeRuht, fizzle };
}

module.exports = {
  isTargetingArtifact: true,
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral (`commitAppearance()`).

  /**
   * CPU helpers — Hive's Crown surfaces two prompts:
   *   • 'target' — pick which Sparkfly to sacrifice. Prefer Architect
   *     (its gift = draw to opp's hand size, generally strong) >
   *     Worker (steal-on-summon-already-fired) > Attendant (its gift
   *     duplicates the live aura). Within ties, prefer the creature
   *     with the LOWEST current HP so we don't trash a near-full unit.
   *   • 'generic' optionPicker (hand-vs-deck) — prefer DECK if available
   *     (drawing the Queen out of the deck thins it; the hand Queen
   *     remains tutorable). Default brain picks first option ('hand'),
   *     which is fine but not optimal.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind === 'target') {
      const { validTargets, config } = promptData || {};
      if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
      // Only intercept when the targeting belongs to Hive's Crown.
      if (!config?.description || !config.description.includes('"Sparkfly"')) return undefined;
      const PRIORITY = {
        'Sparkfly Architect': 3,
        'Sparkfly Worker':    2,
        'Sparkfly Attendant': 1,
      };
      let best = null;
      let bestScore = -Infinity;
      for (const t of validTargets) {
        const score = (PRIORITY[t.cardName] || 0) * 1000
          + (1000 - engine.creatureCurrentHp(t._cardInstance));   // Z5: unversehrt = gedruckte HP
        if (score > bestScore) { bestScore = score; best = t; }
      }
      return best ? [best.id] : undefined;
    }
    if (kind === 'generic' && promptData?.type === 'optionPicker'
        && promptData.title === CARD_NAME) {
      const options = promptData.options || [];
      const deckOpt = options.find(o => o.id === 'deck');
      if (deckOpt) return { optionId: 'deck' };
      return undefined;
    }
    return undefined;
  },

  canActivate(gs, pi) {
    return this.getValidTargets(gs, pi, gs._engineRef || null).length > 0;
  },

  /**
   * Targeting picks the sacrifice. Filter to candidates that can supply
   * a Queen from at least one viable pile under the current rules.
   *
   * `getValidTargets` is invoked by both the artifact targeting flow
   * (engine handle present) and the canActivate gate (engine handle
   * may be null on some call sites). When engine is null we can't
   * inspect live `cardInstances` for `turnPlayed`, so we fall back to
   * a permissive check (treat every candidate as "summoned this turn"
   * → only the hand path). The targeting flow will run with the engine
   * present and produce the precise list.
   */
  getValidTargets(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return [];
    if (!engine) {
      // Permissive fallback: as long as a Queen is in hand and there's
      // some non-Queen Sparkfly on the board, declare playable.
      const queenInHand = (ps.hand || []).includes(QUEEN_NAME);
      if (!queenInHand) return [];
      // Block when a Queen is already on board.
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        for (let zi = 0; zi < (ps.supportZones?.[hi] || []).length; zi++) {
          if (((ps.supportZones[hi] || [])[zi] || [])[0] === QUEEN_NAME) return [];
        }
      }
      const candNames = ['Sparkfly Architect', 'Sparkfly Attendant', 'Sparkfly Worker'];
      const out = [];
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        for (let zi = 0; zi < (ps.supportZones?.[hi] || []).length; zi++) {
          const slot = (ps.supportZones[hi] || [])[zi] || [];
          if (slot.length === 0) continue;
          if (!candNames.includes(slot[0])) continue;
          out.push({
            id: `equip-${pi}-${hi}-${zi}`,
            type: 'equip',
            owner: pi, heroIdx: hi, slotIdx: zi,
            cardName: slot[0],
          });
        }
      }
      return out;
    }

    if (findControlledQueen(engine, pi)) return [];
    if (engine.getSummonBlockedFor(pi, QUEEN_NAME)) return [];   // „You cannot summon Creatures for the rest of the turn" (Create Illusion …)

    const queenInHand = engine.handUndVorratListe(pi).includes(QUEEN_NAME);
    const queenInDeck = (ps.mainDeck || []).includes(QUEEN_NAME);
    if (!queenInHand && !queenInDeck) return [];

    const candidates = findSacrificeCandidates(engine, pi);
    const out = [];
    for (const inst of candidates) {
      // W20b (Al, 20.10.2026: Opfer-Zonen-Regel gilt für jede Opfer-Beschwörung): die Queen kommt in die Zone des Opfers - nur Zonen, die das EINE Opfer leert (kein Alice-Stapel).
      if (!engine.zoneFreiNachKostenzahlung(engine.physicalSide(inst), inst.heroIdx, inst.zoneSlot, inst)) continue;
      const sources = queenSourcesFor(gs, ps, inst, engine);
      if (!sources.hand && !sources.deck) continue;
      const seite = engine.physicalSide(inst);
      out.push({
        id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`,
        type: 'equip',
        owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst,
      });
    }
    return out;
  },

  targetingConfig: {
    description: 'Sacrifice a "Sparkfly" Creature (not "Sparkfly Queen") to summon "Sparkfly Queen" in its Support Zone.',
    confirmLabel: '👑 Crown!',
    confirmClass: 'btn-warning',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { equip: 1 },
    // Sacrifice flavor — repaints eligible Sparkflies with the red
    // sacrifice glow. This artifact's targeting flow doesn't route
    // through engine.resolveSacrificeCost (which auto-applies the
    // flag), so it's set explicitly here.
    redSelect: true,
  },

  validateSelection(selectedIds) {
    return selectedIds.length === 1;
  },

  animationType: 'none',

  // ★ W4b (Al, Welle 4): das OPFER ist der KOSTENPUNKT („Sacrifice a Sparkfly … to play this card") und läuft VOR dem
  // Reaktionsfenster (`payArtifactCost`, Engine `_payArtifactCost`); wird das Artefakt danach komplett negiert (Rusty
  // Touch, Silence …), bleibt der Sparkfly geopfert und es kommt keine Queen. `resolve` holt danach nur noch die Queen
  // (Quellenwahl, Ziehen, Platzieren). `false` = nichts bezahlt (Karte bleibt auf der Hand).
  payArtifactCost: async (engine, pi, selectedIds, validTargets) => zahleOpfer(engine, pi, selectedIds, validTargets),

  resolve: async (engine, pi, selectedIds, validTargets, kosten) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // Normalweg: das Opfer ist schon vor dem Fenster erbracht (`kosten`); sonst (Fallback) jetzt.
    const k = kosten || await zahleOpfer(engine, pi, selectedIds, validTargets);
    if (!k) return { cancelled: true };
    const { sacSeite, sacHeroIdx, sacZoneSlot, sacName } = k;

    // Ab hier ist das Opfer BEZAHLT. Gerettet (Barrier of Undying) oder Platz belegt → Hive's Crown bleibt gespielt und fizzelt sichtbar.
    if (k.fizzle) {
      engine.log('hives_crown_fizzle', { player: ps.username, reason: 'zone_taken' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return true;
    }

    // Quellen frisch gegen den Live-Stand pruefen (die Queen kann im Fenster die Hand verlassen haben).
    const sources = queenSourcesFor(gs, ps, { turnPlayed: k.turnPlayed }, engine);

    // ── Step 1: pick the Queen source (hand vs deck). ──
    // EIN Picker mit Herkunfts-Label (CARD_API „Mehrere Quellen = ein Picker"): sind beide Quellen möglich, zeigt die Galerie die Queen zweimal — HAND und DECK; mit nur
    // einer Quelle gibt es nichts zu wählen (kein Dialog).
    let queenSource;
    if (sources.hand && sources.deck) {
      const choice = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: [{ name: QUEEN_NAME, source: 'hand' }, { name: QUEEN_NAME, source: 'deck' }],
        title: CARD_NAME,
        description: 'Bring "Sparkfly Queen" from your hand or from your deck?',
        confirmLabel: '👑 Crown!',
        cancellable: false,
      });
      queenSource = choice?.source === 'deck' ? 'deck' : 'hand';
    } else if (sources.hand || sources.deck) {
      queenSource = sources.hand ? 'hand' : 'deck';
    } else {
      engine.log('hives_crown_fizzle', { player: ps.username, reason: 'no_queen_source' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'queen_left_hand' });
      return true;
    }

    // Beschwörungssperre seit der Zahlung (Reaktion im Fenster): verpufft, BEVOR die Queen Hand bzw. Deck verlässt.
    if (engine.getSummonBlockedFor(pi, QUEEN_NAME)) {
      engine.log('hives_crown_fizzle', { player: ps.username, reason: 'summon_locked' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'placement_failed' });
      return true;
    }

    // ── Step 3: pull the Queen from the chosen pile. ──
    if (queenSource === 'hand') {
      const queenQuelle = engine._rxQuelleFuer(ps, QUEEN_NAME);   // Hand oder Crestinas Vorrat
      if (!queenQuelle) {
        engine.log('hives_crown_fizzle', { player: ps.username, reason: 'queen_left_hand' });
        await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'queen_left_hand' });   // v1360
        return true;
      }
      engine.rxNimm(ps, queenQuelle);
      // Untrack the matching hand instance so the support track is clean
      // (mirrors divine-gift-of-the-deepsea's hand-pull pattern). Vorratskarten raeumt `rxNimm` selbst ab.
      if (!queenQuelle.ausVorrat) {
        const handInst = engine.entnommeneHandinstanz(pi, QUEEN_NAME);
        if (handInst) engine._untrackCard(handInst.id);
      }
    } else {
      const deckIdx = (ps.mainDeck || []).indexOf(QUEEN_NAME);
      if (deckIdx < 0) {
        engine.log('hives_crown_fizzle', { player: ps.username, reason: 'queen_left_deck' });
        await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'queen_left_deck' });   // v1360
        return true;
      }
      if (!(await engine.deckEntnahme(ps,  deckIdx, { source: 'Hive\'s Crown' }))) {   // v820: Stapel-Schicht
        engine.log('hives_crown_fizzle', { player: ps.username, reason: 'deck_locked' });
        await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'deck_locked' });   // v1360
        return true;
      }
      // Reveal to opponent — standard deck-search reveal etiquette.
      const oi = engine.opponentOf(pi);
      engine._broadcastEvent('card_reveal', { cardName: QUEEN_NAME });
      await engine.promptGeneric(oi, {
        type: 'deckSearchReveal',
        cardName: QUEEN_NAME,
        searcherName: ps.username,
        title: CARD_NAME,
        cancellable: false,
      });
      engine.shuffleDeck(pi, 'main');
    }

    // ── Step 4: place the Queen in the freshly-vacated slot. ──
    // `source: 'deck'` is a sentinel that bypasses actionPlaceCreature's
    // hand/discard splice branches — both piles have already been
    // serviced above, so we just want the placement + tracking + hooks.
    // Stamping `gs._hivesCrownActive = true` while the placement fires
    // its onPlay/onCardEnterZone hooks tells the Queen's `canSummon`
    // gate to allow this otherwise-blocked summon.
    gs._hivesCrownActive = true;
    let placeRes, negiert = false;
    try {
      placeRes = await engine.actionPlaceCreature(QUEEN_NAME, pi, sacHeroIdx, sacZoneSlot, {
        source: 'deck',
        ...(sacSeite !== pi ? { heldSeite: sacSeite } : {}),
        heldenUnabhaengig: true,   // die Zone steht durch das Opfer fest, gleich wer den Hero führt
        sourceName: CARD_NAME,
        ohneBedingung: true,   // „You cannot summon this Creature, except by the effect of ‚Hive's Crown'": genau dieser Weg
        countAsSummon: true,
        animationType: 'summon',
        fireHooks: true,
        hookExtras: engine.deckHookExtras({ _tributePaid: true }),   // v1393; Beschwörung durch ein Opfer (Rubin, Drowned Remains — Spielgestalter 23.12.2026)
        beiNegation: () => { negiert = true; },   // Off Duty: die Karte liegt dann schon an ihrem Ziel
      });
    } finally {
      delete gs._hivesCrownActive;
    }
    if (!placeRes?.inst) {
      // Kam sie nicht aufs Feld, geht sie dorthin zurück, wo sie herkam (vorher verschwand sie aus dem Spiel).
      if (!negiert) {
        if (queenSource === 'hand') engine.handZugangSync(pi, QUEEN_NAME, { von: 'rueckgabe' });
        else engine.legeInStapel(ps, 'deck', QUEEN_NAME, { mischen: true });
      }
      engine.log('hives_crown_fizzle', { player: ps.username, reason: 'placement_failed' });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'placement_failed' });   // v1360
      return true;
    }

    // ── Step 5: stamp the inherited gift on the Queen. ──
    if (!k.gabeRuht) grantInheritedAbility(placeRes.inst, sacName);

    engine.log('hives_crown_summon', {
      player: ps.username,
      sacrificed: sacName,
      queenFrom: queenSource,
      heroIdx: sacHeroIdx,
      zoneSlot: sacZoneSlot,
    });
    engine.sync();
    return true;
  },
};
