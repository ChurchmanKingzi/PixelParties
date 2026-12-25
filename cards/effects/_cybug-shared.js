// ═══════════════════════════════════════════
//  SHARED HELPER: Cybug archetype
//
//  The "Cybug" Surprises (Cybug CENTIPEDE, Cybug BEE, …) all share
//  the same two operations:
//    1. PAY: delete 1 named "fuel" card (Wheels / Magnetic Glove)
//       from the controller's hand OR deck. Liegt in beiden eine Kopie,
//       wählt der Spieler; nach dem Deck wird gemischt.
//    2. RECOVER on death: pull a single copy of that same fuel card
//       from the controller's discard pile back into their hand.
//
//  Both ops emit zone-anchored `play_pile_transfer` flights so the
//  client's diff animator picks the correct rect (the project's
//  "Removing a chosen board card to a pile" rule, extended to
//  hand→deleted and discard→hand pile flights).
//
//  Der Treibstoff sind AKTIVIERUNGSKOSTEN: `paySurpriseCost` bezahlt ihn
//  vor jedem Gegenfenster (Boots of Hermes …); wird die Surprise negiert,
//  bleibt er gelöscht (Spielgestalter 22.12.2026).
//
//  Centralizing here means a future Cybug Surprise just imports
//  `deleteCybugFuel` + `recoverCybugFuel` rather than re-duplicating
//  the hand/deck preference order or the animation broadcast.
// ═══════════════════════════════════════════

const { ZONES } = require('./_hooks');
const { ablagePlatz } = require('./_future-tech-shared');

/**
 * Delete 1 copy of `fuelCardName` from `pi`'s hand or deck. Used as the
 * activation cost for Cybug Surprises. „from your hand or deck": der
 * Spieler wählt, wenn beides geht (die CPU nimmt die Handkarte).
 *
 * Returns true when a copy was found + deleted, false when the
 * controller had no copy in either zone (caller should refuse the
 * activation — the `surpriseBefore*Trigger` already checks for
 * availability, so this only fires defensively in race conditions).
 *
 * Animations:
 *   • hand → deleted: zone-anchored flight with `fromHandIdx`.
 *   • deck → deleted: generic pile flight (deck rect is owner-
 *     scoped, no slot disambiguation needed). Deck is shuffled
 *     after the splice — the opp shouldn't be able to infer the
 *     post-search ordering.
 */
async function deleteCybugFuel(engine, pi, fuelCardName, cybugName = 'Cybug') {
  const ps = engine.gs.players[pi];
  if (!ps) return false;

  const handIdx = (ps.hand || []).indexOf(fuelCardName);
  const imDeck = (ps.mainDeck || []).includes(fuelCardName) && !require('./_pfad-shared').deckAusgangGesperrt(engine, pi);
  let quelle = handIdx >= 0 ? 'hand' : 'deck';
  if (handIdx >= 0 && imDeck && !engine.isCpuPlayer(pi)) {
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery', title: cybugName, showCard: cybugName,
      cards: [{ name: fuelCardName, source: 'deck' }, { name: fuelCardName, source: 'hand' }],
      description: `Delete 1 "${fuelCardName}" from your hand or deck.`,
      confirmLabel: '🗑️ Delete!', confirmClass: 'btn-danger', cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
    });
    if (wahl?.source === 'deck') quelle = 'deck';
  }
  if (quelle === 'hand') {
    // Engine-direkt (2.12.2026): `deleteFromPile` — Flug ab dem Handplatz, Löschstapel des permanenten Besitzers (W63c) UND das
    // Rettungsfenster „deleted from anywhere" (Cute Hydra), das der Eigenbau übersprang.
    if (!(await engine.deleteFromPile(pi, 'hand', fuelCardName, { handIdx, source: 'Cybug', sourceOwner: pi }))) return false;
    // Untrack the hand inst so its tracked id doesn't leak into a
    // future state read. Find any matching hand inst for `pi` —
    // engine guarantees one inst per hand slot, so the first match
    // is the just-spliced one (the engine's splice interceptor
    // syncs inst order with hand-array order).
    const inst = engine.entnommeneHandinstanz(pi, fuelCardName);
    if (inst) engine._untrackCard(inst.id);
    engine.log('cybug_fuel_delete', {
      player: ps.username, card: fuelCardName, from: 'hand',
    });
    engine.sync();
    await engine._delay(300);
    return true;
  }

  // Deck.
  // Engine-direkt: `deleteFromPile` (Entnahme-Sperren, Rettungsfenster, Flug Deck → Gelöscht, Log).
  if (await engine.deleteFromPile(pi, 'deck', fuelCardName, { source: 'Cybug', sourceOwner: pi })) {
    engine.log('cybug_fuel_delete', {
      player: ps.username, card: fuelCardName, from: 'deck',
    });
    engine.shuffleDeck(pi, 'main');
    engine.sync();
    await engine._delay(300);
    return true;
  }

  return false;
}

/**
 * Pull 1 copy of `fuelCardName` from `pi`'s discard pile into their
 * hand. Used by Cybug Surprises' on-death recovery clause.
 *
 * Silent no-op when the discard pile has no matching copy (the
 * fuel card was deleted earlier in the chain, or never made it
 * to discard) — no false-positive logs or broken animations.
 *
 * Honours hand-lock: if the controller can't be tutored, returns
 * false so callers can decide whether to log it. The Cybug
 * Surprises don't currently observe the failure (the recovery is
 * a "best effort" rider — losing it to a hand lock is the price
 * of being locked).
 */
async function recoverCybugFuel(engine, pi, fuelCardName, sourceName) {
  const ps = engine.gs.players[pi];
  if (!ps || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return false;   // The Eye of Ren, Stäbe, Knight of Kings [B]: nichts verlässt die Ablage
  if (ps.handLocked) return false;
  const idx = ablagePlatz(engine.gs, pi, fuelCardName);   // auch eine Prototypes, die gerade so heißt — auf die Hand geht die gedruckte Karte
  if (idx < 0) return false;
  const karte = ps.discardPile[idx];

  // BOTH `toHandIdx` AND `finalHandSize` are required for the
  // client's hand-landing projection. The renderer falls back to the
  // hand container's centre when `toHandIdx` is missing — the card
  // would visually land at the middle of the row instead of at its
  // actual new slot. Card pushes to the end of hand, so the landing
  // index is `ps.hand.length` BEFORE the push.
  const toHandIdx = (ps.hand?.length || 0);
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: karte,
    from: 'discard', to: 'hand',
    toHandIdx,
    finalHandSize: toHandIdx + 1,
  });
  if (!(await engine.takeFromPile(ps, 'discard', idx, { source: 'Cybug', toHand: true }))) return;   // v820: Stapel-Schicht
  if (!ps.hand) ps.hand = [];
  await engine.handZugang(ps, karte, { von: 'ablage' });
  engine.log('cybug_recover', {
    player: ps.username, card: karte, by: sourceName,
  });
  engine.sync();
  return true;
}

/**
 * Does player `pi` have at least one copy of `fuelCardName` in hand
 * or deck? Used by the `surpriseBefore*Trigger` gates so a Cybug
 * Surprise with no payable cost doesn't even prompt.
 */
function hasCybugFuel(engine, pi, fuelCardName) {
  const ps = engine.gs.players[pi];
  if (!ps) return false;
  if ((ps.hand || []).includes(fuelCardName)) return true;
  // Knight of Kings [B]: „cannot move cards from their deck … to anywhere else" — aus dem Deck ist dann nicht zu zahlen, die Surprise bleibt verdeckt liegen.
  return (ps.mainDeck || []).includes(fuelCardName) && !require('./_pfad-shared').deckAusgangGesperrt(engine, pi);
}

/**
 * `paySurpriseCost` einer Cybug-Surprise: bezahlt `fuelCardName`. `wirkbar(ctx, sourceInfo)` prüft vorher, ob der Effekt überhaupt noch greifen kann (Lage hat sich
 * verändert, erzwungene Aktivierung ohne Auslöser) — dann kostet er nichts und entfällt.
 */
function cybugKosten(fuelCardName, wirkbar) {
  return async function paySurpriseCost(ctx, sourceInfo) {
    if (!wirkbar(ctx, sourceInfo)) return false;
    return deleteCybugFuel(ctx._engine, ctx.cardOwner, fuelCardName, ctx.cardName);
  };
}

module.exports = {
  cybugKosten,
  recoverCybugFuel,
  hasCybugFuel,
};
