// ═══════════════════════════════════════════
//  CARD EFFECT: "Planet in a Bottle"
//  Potion (Normal) — No cost, no school, no level.
//
//  Choose a level 3 or lower Area from your deck,
//  hand or discard pile and bring it directly
//  into play.
//
//  Gated by the "one Area per player" rule —
//  cannot be activated while the player already
//  controls an Area. There is no replace option:
//  the existing Area is NOT sent to the discard.
//
//  Flow (mirrors monster-in-a-bottle.js for the
//  bottle frame + reality-crack.js for the Area
//  fetch-and-place):
//    1. Build gallery of eligible Areas across
//       hand / deck / discard.
//    2. Player picks one.
//    3. Remove from source (shuffle if deck).
//    4. Track as a fresh CardInstance in 'hand'
//       zone so the Area's own onPlay self-
//       placement hook runs normally.
//    5. Fall back to engine.placeArea if the
//       Area script has no self-placement hook.
//    6. If sourced from deck, reveal to opponent
//       via the standard deckSearchReveal flow.
// ═══════════════════════════════════════════

// ───────────────────────────────────────────────────────────────────
//  HELPERS — der EIGNUNGSFILTER liegt seit 28.8. gemeinsam in
//  `_area-shared.js` (Planet, Reality Crack, Cooldin teilen ihn).
//  Das Holen und Platzieren selbst (`buildAreaGallery`,
//  `bringAreaIntoPlay`) bleibt kartenlokal: Planet zieht aus DREI
//  Stapeln inklusive Ablage, Reality Crack nur aus zweien und raeumt
//  vorher das Brett. Diese Ablaeufe zusammenzulegen waere eine
//  Scheinvereinheitlichung.
// ───────────────────────────────────────────────────────────────────

const { isTutorableArea } = require('./_area-shared');
const { ablageAusgangGesperrt, deckAusgangGesperrt } = require('./_pfad-shared');

/**
 * Waehlbare Area — Regel und Begruendung stehen in `_area-shared.js`,
 * gemeinsam mit Reality Crack und Cooldin. Vorher hatte jede der drei
 * Karten ihren eigenen Filter, obwohl alle drei wortgleich
 * "a level 3 or lower Area" sagen.
 */
function isEligibleArea(cd, engine, pi, opts = {}) {
  return isTutorableArea(cd, engine, pi, opts);
}

/**
 * Player kann keine weitere Area legen → Planet in a Bottle ist gesperrt. W16f (M02-21): die EINE Stelle der Engine
 * (`canPlaceAnotherArea`: Limit 1, mit Spatial Crevice 3 VERSCHIEDENE Areas) statt eines harten "irgendeine Area liegt".
 */
function playerControlsArea(gs, pi, engine) {
  if (engine && typeof engine.canPlaceAnotherArea === 'function') return !engine.canPlaceAnotherArea(pi);
  return (gs.areaZones?.[pi] || []).length > 0;
}

/**
 * Build the eligible-Area gallery from hand + deck + discard, deduplicated
 * by (name, source) so the same name from multiple piles gets one entry
 * per pile. Ordered by level then name, matching Reality Crack's sort.
 */
function buildAreaGallery(ps, cardDB, engine, pi) {
  const gallery = [];
  const seen = new Set();

  const checkSrc = (list, source) => {
    for (const { name, ort } of list) {
      const key = name + ':' + source;
      if (seen.has(key)) continue;
      const cd = cardDB[name];
      // Stufen-Regel: „level 3 or lower" liest die AKTUELLE Stufe DIESER Fundstelle (Hand: Kopie `i` mit Ethan/Kristall/Handrabatt; Deck/Ablage: Stapel-Stufe).
      if (!isEligibleArea(cd, engine, pi, { pileSide: source, ...ort })) continue;
      if (engine?.canPlaceAnotherArea && !engine.canPlaceAnotherArea(pi, name)) continue;   // W16f: dieselbe Area liegt schon (Crevice: nur VERSCHIEDENE)
      seen.add(key);
      // Stufen-Regel (16.12.2026): AKTUELLE Stufe je Fundort (Hand: diese Kopie; Deck/Ablage: Stapel-Stufe, ohne Mana-Absorbing-Zuschlag der Hand).
      const lvl = engine?.aktuelleStufe
        ? (source === 'hand' ? engine.effectiveCardLevel(cd, pi, ort) : engine.aktuelleStufe(cd, pi, { pileSide: source }))
        : (cd.level || 0);   // stufe-ok: Rückfall ohne Engine (nur Testaufrufe)
      gallery.push({ name, source, level: lvl });
    }
  };

  const stapel = (liste) => (liste || []).map(name => ({ name }));
  checkSrc(engine ? engine.handUndVorratPlaetze(pi) : stapel(ps.hand), 'hand');   // ohne Karten unter der Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): „from your deck, hand or discard pile" — Deck unter Knight of Kings [B] und Ablage unter der
  // Stab-Sperre (Staff of the Teleporter) / Knight of Kings [B] sind als Quelle zu (früher angeboten, die Entnahme scheiterte danach und der Trank war verbraucht).
  if (!(engine && deckAusgangGesperrt(engine, pi)))    checkSrc(stapel(ps.mainDeck), 'deck');
  if (!(engine && ablageAusgangGesperrt(engine, pi)))  checkSrc(stapel(ps.discardPile), 'discard');

  gallery.sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name)); // stufe-ok: Galerie-Eintrag trägt schon die aktuelle Stufe
  return gallery;
}

module.exports = {
  // „from your deck, HAND or discard pile“: unter Knight of Kings [B] bleibt die Hand (`buildAreaGallery` lässt gesperrte Stapel weg) — keine pauschale Stapel-Sperre des Loaders.
  blockedByPileLock: false,
  isPotion: true,
  blockedByPileLock: false,   // holt die Area auch von der HAND; Deck und Ablage fallen unter der Stapel-Sperre schon in `buildAreaGallery` weg

  // Defer the card reveal until AFTER the player has picked an Area,
  // matching Monster in a Bottle. The opponent sees "Planet in a Bottle"
  // and the chosen Area in the same beat.
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral; `commitAppearance()` unten = nach allen Wahlen.

  canActivate(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;

    // Hard gate: one Area per player. No replace option — if the player
    // already controls an Area, Planet in a Bottle is grayed out.
    if (playerControlsArea(gs, pi, engine)) return false;
    // Als Ruling (Al 27.10.): Reality Crack („You cannot play another Area for the rest of the turn") sperrt auch „bring directly into play" — der Trank ist dann ausgegraut.
    // Shipwrecked sperrt ihn nicht (`direkt`, CARD_API W82).
    if (engine?.areaSpielGesperrt?.(pi, { direkt: true })) return false;
    if (engine?.spielerIstVonAreasAusgenommen?.(pi)) return false;   // W82 (Shipwrecked): keine Area ins Spiel bringen (Tranke ausgegraut)

    const cardDB = engine ? engine._getCardDB() : null;
    if (!cardDB) return true; // Fallback: let resolve() re-check.

    return buildAreaGallery(ps, cardDB, engine, pi).length > 0;
  },

  async resolve(engine, pi) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // Re-check the one-Area gate: game state can change between canActivate
    // and resolve (reaction chains, etc.).
    if (playerControlsArea(gs, pi, engine)) return { cancelled: true };
    if (engine.areaSpielGesperrt(pi, { direkt: true })) return { cancelled: true };   // Als Ruling (Al 27.10.): Reality-Crack-Sperre (s. `canActivate`)
    if (engine.spielerIstVonAreasAusgenommen(pi)) return { cancelled: true };   // W82 (Shipwrecked): Server-Pruefung

    const cardDB = engine._getCardDB();
    const gallery = buildAreaGallery(ps, cardDB, engine, pi);
    if (gallery.length === 0) return { cancelled: true };

    // ── Step 1: Player picks an Area ──
    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: gallery,
      title: 'Planet in a Bottle',
      description: 'Choose a level 3 or lower Area from your deck, hand or discard pile.',
      cancellable: true,
    });
    if (!picked || picked.cancelled || !picked.cardName) {
      return { cancelled: true };
    }

    const chosenName   = picked.cardName;
    const chosenEntry  = gallery.find(g => g.name === chosenName && g.source === picked.source)
                     ?? gallery.find(g => g.name === chosenName);
    if (!chosenEntry) return { cancelled: true };
    const chosenSource = chosenEntry.source;

    // ── Step 2: All decisions made — reveal the potion card to opponent NOW (W64b: zentral, auch für Zuschauer) ──
    const oi = engine.opponentOf(pi);
    engine.commitAppearance();
    await engine._delay(100);

    // ── Step 3: Remove the chosen Area from its source pile ──
    let found = false, quelle = null;
    if (chosenSource === 'hand') {
      quelle = engine.handOderVorratKopie(pi, chosenName, { maxStufe: 3 });
      if (quelle) { engine.rxNimm(ps, quelle); found = true; }
    } else if (chosenSource === 'deck') {
      const _taken_idx = await engine.takeFromPile(ps, 'deck', chosenName, { source: 'planet-in-a-bottle' });   // v820: Stapel-Schicht
      if (_taken_idx) {
        const idx = _taken_idx.idx;
        found = true;
        engine.shuffleDeck(pi, 'main');
      }
    } else if (chosenSource === 'discard') {
      const _taken_idx = await engine.takeFromPile(ps, 'discard', chosenName, { source: 'planet-in-a-bottle' });   // v820: Stapel-Schicht
      if (_taken_idx) {
        found = true;
      }
    }
    if (!found) {
      // Extremely edge-case — card disappeared between gallery build and
      // selection. Fizzle gracefully like Reality Crack does.
      return { cancelled: true };
    }

    // ── Step 4: Deck-search reveal (broadcast only) — if from deck ──
    if (chosenSource === 'deck') {
      engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: pi });
    }

    // ── Step 5: Create an instance and bring the Area into play ──
    //
    // Track the card in 'hand' zone first — the Area's own onPlay hook
    // (e.g. acid-rain.js) gates on cardZone === 'hand' and playedCard.id
    // matching ctx.card.id to self-place itself. This mirrors Reality
    // Crack's approach for max compatibility with every existing Area.
    const newInst = engine.wirkInstanzNachEntnahme(pi, chosenName, quelle);

    await engine.areaInsSpielBringen(pi, newInst);

    engine.log('planet_in_a_bottle', {
      player: ps.username,
      area: chosenName,
      source: chosenSource,
    });

    // ── Step 6: Opponent-side deck-search reveal modal — if from deck ──
    if (chosenSource === 'deck') {
      await engine.promptGeneric(oi, {
        type: 'deckSearchReveal',
        cardName: chosenName,
        searcherName: ps.username,
        title: 'Planet in a Bottle',
        cancellable: false,
      });
    }

    engine.sync();
    return true;
  },
};
