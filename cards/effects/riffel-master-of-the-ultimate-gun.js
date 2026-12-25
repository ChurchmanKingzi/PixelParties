// ═══════════════════════════════════════════
//  CARD EFFECT: "Riffel, Master of the Ultimate Gun"
//  Ascended Hero — 700 HP / 90 ATK — Ascension bonus: Fighting 3
//
//  "You must play this Hero from your hand on top of a 'Future Tech
//   Gunslinger Riffel' you control that is equipped with 'Ancient Tech
//   Infinite Energy Core' and 'Future Tech Gun'. You may once per turn
//   choose a card from your deck, reveal it and add it to your hand.
//   Then, send as many copies of that card from your deck to the
//   discard pile as possible."
//
//  Aufstieg: Bedingung in `_riffel-shared.js` (Basisheld pflegt die
//  Bereitschaft), Bonus wie Arthor ueber `performAscensionBonus`.
//
//  Heldeneffekt (kein Aktionsverbrauch): Galerie ueber ALLE Deckkarten
//  (je Name ein Eintrag, stabile `source` fuers CPU-Tutor-Lernen) →
//  `actionAddCardFromDeckToHand` (zeigt die Karte dem Gegner, feuert
//  den Tutor-Hook, respektiert die Handsperre) → jede weitere Kopie
//  des Namens per `actionMillCards(targetCardNames)` in die Ablage
//  (selbst zugefuegt, Mill-Animation, Rettungs-/Umleitungs-Wege).
//  Genau das fuettert Future Tech Gun (+40 je Kopie in der Ablage).
// ═══════════════════════════════════════════

const { gleichnamige } = require('./_hooks');
const { ASCEND_TARGET, riffelAscensionMet } = require('./_riffel-shared');
const { searchBlocked } = require('./_search-shared');

const CARD_NAME = ASCEND_TARGET;

function deckNames(ps) {
  return [...new Set(ps.mainDeck || [])].sort();
}

/** Kopien je Name im Deck — steht als Zahl auf jeder Galeriekarte (Al 30.8.). */
function copiesInDeck(ps, name) {
  return gleichnamige(ps.mainDeck, name).length;
}

module.exports = {
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  activeIn: ['hero'],
  heroEffect: true,

  // Als Vorgabe 29.9.: `heroOwner` = Brettseite eines geliehenen Helden.
  ascensionCondition(gs, pi, heroIdx, engine, heroOwner) {
    return riffelAscensionMet(engine, heroOwner ?? pi, heroIdx, null);
  },

  async onAscensionBonus(engine, pi, heroIdx, heroOwner) {
    await engine.performAscensionBonus(pi, heroIdx, ['Fighting'], heroOwner);
  },

  supportYield() {
    return { drawsPerTurn: 1 };
  },

  canActivateHeroEffect(ctx) {
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    if (!ps || ps.handLocked) return false;
    if (searchBlocked(ctx._engine, ctx.cardOwner)) return false;   // Such-Template ②: Schritt 1 ist die Suche → unter der Sperre nicht anbieten
    return (ps.mainDeck || []).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps || ps.handLocked || searchBlocked(engine, pi)) return false;
    const names = deckNames(ps);
    if (names.length === 0) return false;

    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      searchToHand: true, searchPile: 'deck',   // v1121
      // `count` → das kleine „×N"-Badge, das auch Loyal Shepherd, Raise the
      // Minions & Co. in ihren Galerien zeigen (Al 30.8.: nicht die grosse
      // Layn-Variante).
      cards: names.map(name => ({ name, source: 'deck', count: copiesInDeck(ps, name) })),
      title: CARD_NAME,
      source: CARD_NAME,
      description: 'Choose a card from your deck. It is revealed and added to your hand; every other copy of it in your deck goes to the discard pile. The number shows how many copies are in your deck.',
      confirmLabel: '🔫 Take it!',
      cancellable: true,
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;
    const gewaehlt = picked.cardName;
    if (!ps.mainDeck.includes(gewaehlt)) return false;

    await engine.effectSourceGlow(pi, CARD_NAME);
    const suche = { source: CARD_NAME };
    const ok = await engine.actionAddCardFromDeckToHand(pi, gewaehlt, suche);
    if (!ok) return false;
    const name = 'erhalten' in suche ? suche.erhalten : gewaehlt;   // Krates teilt zu: „that card" ist die ERHALTENE (Spielgestalter 24.12.2026); fängt Cybug BEE sie ab, bleibt es bei der gewählten

    const uebrige = name ? gleichnamige(ps.mainDeck, name) : [];   // [B]/[W] sind Kopien derselben Karte
    const rest = uebrige.length;
    if (rest > 0) {
      await engine.actionMillCards(pi, rest, {
        targetCardNames: uebrige, source: CARD_NAME, selfInflicted: true,
      });
    }
    engine.log('riffel_ultimate', { player: ps.username, card: name || gewaehlt, milled: rest });
    engine.shuffleDeck(pi, 'main');
    engine.sync();
    return true;
  },
};
