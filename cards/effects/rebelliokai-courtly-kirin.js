// ═══════════════════════════════════════════
//  CARD EFFECT: "Rebelliokai Courtly Kirin"
//  Creature / Reaction (Summoning Magic Lv1) — 50 HP
//  Archetype: Rebelliokai. BANNED.
//
//  Self-deletes when sent to discard from
//  outside hand or board.
//
//  Reaction trigger: when the opponent activates
//  the active effect of one of their Heroes,
//  Kirin's controller may immediately summon
//  Kirin from hand as an additional Action by
//  discarding a different "Rebelliokai" Creature
//  from hand. If they do, the opponent's hero
//  effect is negated.
//
//  Wiring:
//    • `isReaction: true` — slots Kirin into the
//      standard chain-reaction window, which the
//      engine opens for every card activation
//      (including hero effects, which the server
//      routes through `executeCardWithChain`
//      with `cardType: 'Hero'`).
//    • `reactionCondition` filters the window to:
//        – the initial chain link is an opp hero
//          effect (cardType=='Hero', owner!=pi)
//        – the controller has at least one
//          Rebelliokai Creature in hand OTHER
//          than Kirin (the "different" cost)
//        – at least one free support slot exists
//          to host the Kirin summon
//    • `skipPostResolveDiscard: true` — engine-
//      side opt-out so the chain resolution
//      doesn't push Kirin to discard after its
//      resolve. Kirin lands on the board via
//      `summonCreatureWithHooks` inside resolve;
//      pushing it to discard on top would
//      duplicate.
//    • Negation: resolve sets the initial chain
//      link's `negated = true` flag, which the
//      chain resolution then honours by skipping
//      the link's resolve and playing the
//      negation visual.
// ═══════════════════════════════════════════

const {
  isRebelliokaiCreature,
  DISCARD_SOURCE_TAG,
} = require('./_rebelliokai-shared');
const { eligibleSummonZones } = require('./_summon-eligibility');

const CARD_NAME = 'Rebelliokai Courtly Kirin';

/**
 * Find unique Rebelliokai Creature names in `pi`'s hand other than
 * Kirin (the "different" cost-eligible pool). Returns an array of
 * { name, count } sorted alphabetically.
 */
function _eligibleCostCards(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const counts = {};
  for (const cn of (ps.hand || [])) {
    if (cn === CARD_NAME) continue;
    if (!isRebelliokaiCreature(cn, engine)) continue;
    counts[cn] = (counts[cn] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Alle Plätze, auf die Kirin jetzt beschworen werden könnte (`_summon-eligibility`: handlungsfähiger Hero unter Kontrolle von `pi` mit passender Stufe, Sperren); mit Alice die geteilte Zone vorn. */
function _freiePlaetze(engine, pi) {
  return eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true, alsAktion: false })
    .filter(z => !engine.reactionAktionGesperrt(pi, z.owner ?? pi, z.heroIdx))   // eine Reaction ist eine Action
    .map(z => ({ owner: z.owner ?? pi, heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.shared ? { shared: true } : {}) }));
}

module.exports = {
  reactionHelden: _freiePlaetze,   // wer ihn beschwören könnte: wird er negiert, wählt der Spieler unter ihnen
  selfDeleteOnExternalDiscard: true,
  // Kirin is a Reaction Creature — `isReaction` opens the chain-
  // reaction window for it, and the engine's hand-eligibility scan
  // (validateActionPlay) blocks proactive plays for Reaction-subtype
  // cards. The Reaction-subtype gate doesn't need a script-level
  // opt-out; we just don't define `proactivePlay`.
  isReaction: true,
  // Engine opt-out so the chain resolution doesn't push Kirin to
  // discard after its resolve — Kirin summons itself onto the board
  // inside resolve, and a parallel discard push would duplicate it.
  skipPostResolveDiscard: true,
  // While in hand, Kirin's reactionCondition is consulted by the
  // chain window — the engine reads activeIn at hook-firing time
  // for any reactive listener.
  activeIn: ['hand'],

  cpuMeta: {
    // Hard counter to opp hero-effect plays — closest analog is a
    // chain-negation reaction Spell (Anti Magic Shield, etc.) plus
    // a body on the board. Big swing piece.
    onDeathBenefit: 0,
    // Generic Rebelliokai aggregate-scorer hook — per-card valuation
    // when this card sits in hand (counted by `rebelScoreFor`). Kirin
    // is the only Rebelliokai with reserve-value; others omit this
    // field and contribute 0.
    rebelliokaiHandReserveValue: 15,
  },

  /**
   * Reaction window gate.
   *
   *   chainCtx.chain[0] is the initial activated card (the opp's
   *   hero effect we want to negate). Subsequent reactions chain
   *   on top — Kirin is allowed to add as long as the INITIAL link
   *   is still the opp hero effect. (If a previous reaction already
   *   negated it, the engine still lets Kirin chain — Kirin's
   *   "negate" is a no-op for an already-negated link, and the
   *   trigger is "when opp activates", not "when opp's effect is
   *   currently still active".)
   */
  reactionCondition(gs, pi, engine, chainCtx) {
    if (!chainCtx?.chain || chainCtx.chain.length === 0) return false;
    const initial = chainCtx.chain[0];
    if (!initial) return false;
    // Initial activator must be an opp hero effect.
    if (initial.cardType !== 'Hero') return false;
    if (initial.owner === pi) return false;
    // Kirin's controller must have a Rebelliokai Creature OTHER
    // than Kirin in hand to pay the discard cost.
    if (_eligibleCostCards(engine, pi).length === 0) return false;
    // And a free support slot for Kirin's body.
    if (_freiePlaetze(engine, pi).length === 0) return false;
    return true;
  },

  /** Kosten („by discarding a different "Rebelliokai" Creature from your hand"): Wahl beim Aktivieren, abbrechbar → keine Reaktion. Bei nur einer Möglichkeit ohne Frage. */
  async reactionKostenWahl(engine, pi) {
    const eligible = _eligibleCostCards(engine, pi);
    if (eligible.length === 0) return null;
    if (eligible.length === 1) return { name: eligible[0].name };
    const picked = await engine.promptGeneric(pi, {
      type:        'cardGallery',
      cards:       eligible.map(e => ({ name: e.name, source: 'hand', count: e.count })),
      title:       CARD_NAME,
      description: 'Discard a different "Rebelliokai" Creature from your hand to summon Courtly Kirin and negate the opponent\'s effect.',
      confirmLabel: '🦄 Pay & Negate!',
      cancellable: true,
    });
    return picked?.cardName && eligible.some(e => e.name === picked.cardName) ? { name: picked.cardName } : null;
  },

  /** Bezahlt vor dem Reaktionsfenster auf Kirin: wird sie negiert, bleibt die Karte abgeworfen. ★ W74c: Boris darf den Abwurf ignorieren. */
  async reactionKostenZahlen(engine, pi, wahl) {
    if (await engine.borisVerzicht(pi, 1, { source: CARD_NAME })) return;
    await engine.actionDiscardHandCard(pi, wahl.name, null, { source: DISCARD_SOURCE_TAG });   // Quellmarke des Archetyps (Kind Kitsune, Backup Bakus)
  },

  /**
   * Auflösung (LIFO, vor dem gegnerischen Heldeneffekt): Kirin beschwören (`summonCreatureWithHooks`) und das Startglied der Kette negieren.
   */
  async resolve(engine, pi, _selectedIds, _validTargets, chain /*, myIdx */) {
    const ps = engine.gs.players[pi];
    if (!ps) return false;

    // Bezahlt ist schon (`reactionKostenZahlen`, vor dem Fenster auf Kirin selbst). Kann Kirin jetzt nicht mehr landen, geht sie in die Ablage.
    const fallbackDiscard = () => {
      engine.legeInStapel(engine.handKartenBesitzerPs(ps, CARD_NAME), 'discard', CARD_NAME);   // W64c: Ablage des permanenten Besitzers (gestohlene Handkarte)
    };

    // Find a free support slot for Kirin's body.
    // Die Zone wird gewählt wie bei jeder Reaction-Creature (Spielgestalter 1.1.2027); vorher nahm Kirin still die erste freie.
    const frei = _freiePlaetze(engine, pi);
    let dest = frei[0] || null;
    if (frei.length > 1) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'zonePick', title: CARD_NAME, description: `Summon ${CARD_NAME} into which Support Zone?`, zones: frei, cancellable: false, heroShortcut: false,
      });
      dest = frei.find(z => z.heroIdx === wahl?.heroIdx && z.slotIdx === wahl?.slotIdx && z.owner === (wahl?.owner ?? pi)) || frei[0];
    }
    if (!dest) {
      // No slot left — cost was paid but Kirin can't land. Failsafe
      // discard for Kirin so it doesn't vanish.
      fallbackDiscard();
      return false;
    }

    engine._broadcastEvent('card_reveal', {
      cardName:  CARD_NAME,
      playerIdx: pi,
    });
    await engine._delay(600);

    // Summon Kirin via the canonical helper — onPlay /
    // onCardEnterZone fire normally so any "when summoned" hooks
    // chain properly.
    const summonResult = await engine.summonCreatureWithHooks(
      CARD_NAME, dest.owner, dest.heroIdx, dest.slotIdx,
      { source: `${CARD_NAME} reaction`, controller: pi, summonWindow: false, alsReaction: true },   // Glied der Kette: ihr Fenster lief schon;   // Kontrolle statt Seite (Styx 28.9.): Feldseite + Kontrolleur
    );
    if (!summonResult) {
      fallbackDiscard();
      return false;
    }

    // Negate the initial chain link (the opp hero effect that
    // triggered Kirin). The chain resolution will detect the
    // `negated` flag on its next iteration and skip the resolve.
    const initial = chain && chain[0];
    if (initial && initial.cardType === 'Hero' && initial.owner !== pi) {
      initial.negated = true;
    }

    engine.log('rebelliokai_courtly_kirin', {
      player:    ps.username,
      negated:   initial?.cardName || null,
      heroIdx:   dest.heroIdx,
      slotIdx:   dest.slotIdx,
    });
    engine.sync();
    return true;
  },
};
