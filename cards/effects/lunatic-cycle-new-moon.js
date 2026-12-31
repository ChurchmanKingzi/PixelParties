// ═══════════════════════════════════════════
//  CARD EFFECT: "Lunatic Cycle - New Moon"
//  Artifact (Equipment, Cost 12, Lunatic)
//
//  Equip to a Hero you control (no play
//  precondition — New Moon is the chain's root).
//  While you control a Hero equipped with this,
//  you may ONCE PER TURN discard a card from your
//  hand to search a "Lunatic Cycle" card from
//  your deck, reveal it and add it to your hand.
//  If you do, that card's Cost becomes 4 for the
//  rest of the turn.
//
//  Activated equip effect via the engine's
//  dedicated EQUIP-effect API: `equipEffect: true`
//  + `onEquipEffect` + `canActivateEquipEffect`.
//  The player clicks the New Moon CARD ITSELF in
//  the Support Zone (it highlights via
//  `getActivatableEquips` → `activate_equip_effect`
//  → `doActivateEquipEffect`). Once per turn per
//  instance, auto-enforced by the engine's
//  `equip-effect:<instId>` HOPT (returning `false`
//  rolls it back). Main Phase, free.
//
//  "Cost becomes 4 for the rest of the turn"
//  (Als Befund 26.9.: der Rabatt galt bisher
//  dauerhaft) uses the PER-TURN per-instance
//  reduction field `_handCostReductions` — the
//  same one Play Money uses. The engine's
//  registerHandIndexedField system auto-remaps it
//  through hand splices/reorders so it follows the
//  physical copy, drops the entry the moment the
//  card leaves the hand, and the turn-start
//  cleanup block wipes it at the next turn start.
//  (Vorher: `_handCostReductionsPermanent`, das
//  den Zugwechsel ueberlebt.)
// ═══════════════════════════════════════════

const { isLunaticCycle } = require('./_lunatic-shared');

const CARD_NAME = 'Lunatic Cycle - New Moon';

/** Distinct Lunatic Cycle names currently in `pi`'s deck. */
function deckLunaticCycleNames(engine, pi) {
  const deck = engine.gs.players[pi]?.mainDeck || [];
  const out = [];
  const seen = new Set();
  for (const n of deck) {
    if (seen.has(n) || !isLunaticCycle(n)) continue;
    seen.add(n);
    out.push(n);
  }
  return out;
}

module.exports = {
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  isEquip: true,
  activeIn: ['support'],
  equipEffect: true, // click the equipped card itself to activate

  canEquipToHero() { return true; }, // chain root — always playable

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;
    if (!engine.abwurfKostenTragbar(pi)) return false;   // need a card to discard
    if (engine._isSearchBlocked(pi, {}, 'deck')) return false;   // Hand- oder Such-Sperre (Siege, Cats of the Pharaoh): der Abwurf brächte nichts
    return deckLunaticCycleNames(engine, pi).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;

    const targets = deckLunaticCycleNames(engine, pi);
    if (targets.length === 0) return false;
    if (!engine.abwurfKostenTragbar(pi)) return false;
    const leer = (ps.hand || []).length === 0;   // nichts zum Abwerfen: nur Boris macht den Weg frei

    // ── Step 1: choose a hand card to discard ──
    const eligibleIndices = (ps.hand || []).map((_, i) => i);
    const pick = leer ? { cardName: '' } : await engine.promptGeneric(pi, {
      type: 'pickHandCard',
      title: CARD_NAME,
      description: 'Discard 1 card from your hand to search a "Lunatic Cycle" card.',
      instruction: 'Click a card in your hand to discard it.',
      eligibleIndices,
      cancellable: true,
    });
    if (!pick || pick.cancelled || pick.cardName == null) return false;
    // Flug vom Hand-Slot zur Ablage kommt seit v696 aus dem Helfer.
    const ok = /* v1324: Boris darf auch Abwurf-KOSTEN ignorieren — der Effekt laeuft dann ohne Abwurf */ (await engine.borisVerzicht(pi, 1, { source: CARD_NAME })) || !leer && await engine.actionDiscardHandCard(pi, pick.cardName, pick.handIndex, {
      source: CARD_NAME,
    });
    if (!ok) return false;
    // Commit the discard visually and let the flight land BEFORE the
    // search adds a card. Without the gap, discard (−1) + search (+1)
    // net to a zero hand-size delta in one sync and the own-side
    // draw-animation detector (which keys on "hand grew") never fires —
    // so the searched card would just pop in. Syncing here drops the
    // hand by 1 first, so the subsequent +1 reads as a real draw.
    engine.sync();
    await engine._delay(600);

    // ── Step 2: choose which Lunatic Cycle card to search ──
    const stillThere = deckLunaticCycleNames(engine, pi);
    if (stillThere.length === 0) {
      engine.log('lunatic_new_moon_no_target', { player: ps.username });
      return true; // discard already paid; nothing left to fetch
    }
    let chosen = stillThere[0];
    if (stillThere.length > 1) {
      const gallery = stillThere.map(n => ({ name: n, source: 'deck' }));
      const res = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        costFor: 'Lunatic Cycle - New Moon',   // ★ v1041: Kosten-Abwurf-Lernkanal
        costKind: 'tutor',
        cards: gallery,
        title: CARD_NAME,
        description: 'Search your deck for a "Lunatic Cycle" card to add to your hand.',
        cancellable: false, // the discard is already spent
      });
      if (res && typeof res.cardName === 'string' && stillThere.includes(res.cardName)) {
        chosen = res.cardName;
      }
    }

    // ── Step 3: search → hand (handles splice + reveal + shuffle) ──
    const _out = {};   // W85c: `geloescht` = Atta hat die aufgedeckte Karte gelöscht, sie kam nie auf die Hand
    const searched = await engine.searchDeckForNamedCard(pi, chosen, CARD_NAME, { out: _out });
    if (!searched) {
      engine.log('lunatic_new_moon_search_failed', { player: ps.username, card: chosen });
      return true;
    }

    // Control Monitors: 1 Karte aus dem Deck auf die Hand, bezahlt mit 1 Abwurf. Wurde sie geloescht, entfaellt die Kostensenkung.
    await engine.meldeHandZugangAusStapel(pi, { source: CARD_NAME });

    // ── Step 4: that card's Cost becomes 4 for the rest of the turn ──
    // Per-turn field (wiped at the next turn start) that follows the
    // physical copy through hand mutations via the engine's
    // hand-indexed-field remap.
    const cardDB = engine._getCardDB();
    const erhalten = _out.umgeleitet ? _out.erhalten : chosen;   // Krates: „that card" ist die Karte, die wirklich auf die Hand kam
    const baseCost = cardDB[erhalten]?.cost || 0;
    const reduction = _out.geloescht ? 0 : Math.max(0, baseCost - 4);   // gelöscht: keine Kopie auf der Hand, die verbilligt werden könnte
    if (reduction > 0) {
      const idx = ps.hand.lastIndexOf(erhalten); // the freshly-added copy
      if (idx >= 0) {
        if (!ps._handCostReductions) ps._handCostReductions = {};
        ps._handCostReductions[idx] =
          Math.max(ps._handCostReductions[idx] || 0, reduction);
        (ps._handCostBecomes = ps._handCostBecomes || {})[idx] = 4;   // Rusting Crystal verdoppelt den festgesetzten Preis: 8
      }
    }

    engine.log('lunatic_new_moon_search', { player: ps.username, card: erhalten || chosen, costNow: Math.max(0, baseCost - reduction) });
    engine.sync();
    return true;
  },
};
