// ═══════════════════════════════════════════
//  CARD EFFECT: "Cool Cheese"
//  Artifact (Normal) — Cost 4
//
//  Choose an Attack from your deck, reveal it
//  and add it to your hand. Unless you double
//  this Artifact's Cost (i.e. pay the CURRENT
//  Cost again on top of what you already spent),
//  you cannot use Attacks with that name for the
//  rest of this turn.
//
//  „double this Artifact's Cost" (Entscheidung Al):
//  die AKTUELLEN Kosten (nach Kostenaenderungen —
//  Rabatte, Rusting Crystal, Gratis-Spiel …, also
//  `engine.artifactPlayCost`) werden nochmals bezahlt,
//  nicht fest +4. Kosten 0 verdoppelt = 0 mehr:
//  dann entfaellt die Sperre ohne Frage.
//
//  The "can't use this name" tag piggy-backs on
//  the shared `_creationLockedNames` set that
//  Divine Gift of Creation introduced — it's
//  already checked in `validateActionPlay`
//  (_engine.js ~L5282) for Spells, Attacks, and
//  Creatures, and the set is cleared on the
//  owner's turn start. No engine changes.
// ═══════════════════════════════════════════

const { hasCardType, baseCardName } = require('./_hooks');
const { getCardDB: _getCardDB } = require('./_card-db');

const BASE_COST = 4; // gedruckte Kosten — nur der Rueckfall, wenn die Karte nicht aus der Hand kommt (sonst zaehlen die AKTUELLEN Kosten)

module.exports = {
  // ★ v1119 (Als Liste 15.9.: „VIELE davon haben Search als ihren
  // einzigen Effekt und muessten entsprechend komplett geblockt und gar
  // nicht erst aktivierbar sein").
  //
  // Grund hier: Suche plus eine EINSCHRAENKUNG — ohne Suche nur der Nachteil.
  // Unter einer Deck-Such-Sperre bleibt nichts uebrig, was die Karte
  // noch tun koennte — sie wird deshalb schon in der Hand ausgegraut.
  blockedBySearchLock: true,

  isTargetingArtifact: true,
  blockedByHandLock: true,

  canActivate(gs, pi) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // Must have at least 1 Attack left in deck
    const cardDB = _getCardDB();
    return (ps.mainDeck || []).some(name => hasCardType(cardDB[name], 'Attack'));
  },

  // No board targets — the Attack pick comes from a deck-gallery prompt
  // during resolve(), same pattern as Magnetic Glove / Cute Cheese.
  getValidTargets: () => [],

  targetingConfig: {
    description: 'Search your deck for an Attack and add it to your hand.',
    confirmLabel: '😎🧀 Search!',
    confirmClass: 'btn-success',
    cancellable: true,
    alwaysConfirmable: true,
  },

  validateSelection: () => true,

  animationType: 'gold_sparkle',

  async resolve(engine, pi) {
    const ps = engine.gs.players[pi];
    if (!ps) return;

    // Step 1: Gallery of all Attacks left in the deck (deduplicated)
    const cardDB = engine._getCardDB();
    const countMap = {};
    for (const cardName of (ps.mainDeck || [])) {
      if (!hasCardType(cardDB[cardName], 'Attack')) continue;
      countMap[cardName] = (countMap[cardName] || 0) + 1;
    }

    const galleryCards = Object.entries(countMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ name, source: 'deck', count }));

    if (galleryCards.length === 0) return;

    const result = await engine.promptGeneric(pi, {
      type: 'cardGallery',
        searchToHand: true,   // v1119: Suche AUF DIE HAND
      cards: galleryCards,
      title: 'Cool Cheese',
      description: 'Choose an Attack to add to your hand.',
      cancellable: false,
    });
    if (!result || !result.cardName) return;

    // Verify the chosen card is still in the deck and is an Attack
    const deckIdx = ps.mainDeck.indexOf(result.cardName);
    if (deckIdx < 0) return;
    if (!hasCardType(cardDB[result.cardName], 'Attack')) return;

    // Step 2: Move the Attack from deck to hand and reveal. Route
    // through the canonical helper so on-card-added-to-hand fires —
    // Cosmic Depths Analyzer / Gatherer count this as a search and
    // gain Change Counters off it like any other tutor.
    const suche = {
      source: 'Cool Cheese',
      // v734: „an Attack".
      searchSpec: { label: 'Attack', filter: (cd) => hasCardType(cd, 'Attack') },
      reveal: true,
    };
    // „that name": die Attack, die wirklich auf die Hand kam (Krates teilt eine andere zu; Cybug BEE/Vampire on Fire: keine — dann gibt es nichts zu sperren und nichts freizukaufen)
    const erhalten = engine.sucheErhalten(await engine.actionAddCardFromDeckToHand(pi, result.cardName, suche), result.cardName, suche);
    if (!erhalten) { engine.sync(); return; }

    // Step 3: Offer the "pay double" option to avoid the lock. Only
    // shown when the player actually has enough Gold to pay extra —
    // otherwise the lock is inevitable.
    let paidExtra = false;
    // W16e (F01-05): die Grundkosten werden vom Server erst NACH `resolve` abgebucht (`doConfirmPotion`/`doUseArtifactEffect`) — „double this
    // Artifact's Cost" ist nur zahlbar, wenn Grundkosten (noch offen) UND die Verdopplung zusammen aufgebracht werden koennen (Kreditrahmen
    // inklusive, `canAffordGold`). Sonst waere die Sperre gratis umgangen: `_payCardCost` klemmt bei 0.
    // Entscheidung Al: verdoppelt werden die AKTUELLEN Kosten (`artifactPlayCost`: Rabatte, Rusting Crystal, Gratis-Spiel), nicht fest +4.
    const { getResolvingHandIndex } = require('./_hand-resolve');
    const aufHand = getResolvingHandIndex(ps);
    // Aus dem Deck gespielt (Legendary Explorer Dajan): der um 10 gesenkte Preis dieses Spiels, ebenfalls noch offen.
    const imDeckSpiel = engine._deckSpielScope?.pi === pi && engine._deckSpielScope.cardName === 'Cool Cheese' ? engine._deckSpielScope.preis : undefined;
    const offeneGrundkosten = aufHand >= 0 ? engine.artifactPlayCost(pi, 'Cool Cheese', aufHand).cost : (imDeckSpiel ?? 0);
    const extraKosten = aufHand >= 0 || imDeckSpiel != null ? offeneGrundkosten : (cardDB['Cool Cheese']?.cost ?? BASE_COST);   // „double": die aktuellen Kosten nochmals
    if (extraKosten <= 0) {
      paidExtra = true;   // Kosten 0 verdoppelt = 0 mehr zu zahlen: die Bedingung ist erfuellt, keine Sperre
    } else if (engine.canAffordGold(pi, offeneGrundkosten + extraKosten, 'Cool Cheese') && !engine.goldSpendBlocked(pi)) {   // G1 (A09-11): Goldsperre
      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Cool Cheese',
        message: `Pay ${extraKosten} more Gold to avoid locking "${erhalten}" for the rest of this turn?`,
        confirmLabel: `💰 Pay ${extraKosten}`,
        cancelLabel: 'Accept the lock',
        cancellable: true,
        gerrymanderEligible: true, // True "you may" — pay extra to skip lock.
      });
      if (confirmed && !confirmed.cancelled) {
        // Kent-Ruling 2.12.2026 (Kredit nur bei Gold >= 0 zu Beginn der Zahlung): Aufpreis und der spaeter gebuchte Grundpreis sind EINE
        // Zahlung — `teilzahlung` oeffnet den Zahlungsanker, damit der Grundpreis gegen denselben Bezug rechnet (sonst stuende er nach
        // dem Aufpreis schon im Minus, bekaeme keinen Kredit und wuerde still auf 0 geklemmt).
        await engine._payCardCost(pi, extraKosten, { cardName: 'Cool Cheese', teilzahlung: offeneGrundkosten > 0 });
        paidExtra = true;
        engine.log('cool_cheese_pay', { player: ps.username, card: erhalten, amount: extraKosten });
      }
    }

    // Step 4: If they didn't pay, lock the Attack name for the turn.
    if (!paidExtra) {
      if (!ps._creationLockedNames) ps._creationLockedNames = new Set();
      ps._creationLockedNames.add(baseCardName(erhalten));   // v876
      engine.sperreAktivierung(pi, erhalten);   // „cannot USE Attacks with that name": auch eine schon verdeckt liegende Surprise (Entscheidung 237, Spielgestalter 26.12.2026)
      engine.log('cool_cheese_lock', { player: ps.username, card: erhalten });
    }
    engine.sync();
  },
};
