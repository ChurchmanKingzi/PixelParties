// ═══════════════════════════════════════════
//  CARD EFFECT: "Beato, the Eternal Butterfly"
//  Ascended Hero — This Hero can use any Spell
//  or Creature, regardless of level or school.
//
//  Ascension Bonus: Add up to 2 different
//  Spells/Creatures from your deck to your hand.
//
//  Does NOT block End Phase skip on Ascension
//  (default behavior).
// ═══════════════════════════════════════════

const SPELL_SCHOOL_ABILITY_NAMES = new Set([
  'Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic', 'Summoning Magic',
]);

const { hasCardType, isPileCreature } = require('./_hooks');
const { hatEffekt } = require('./_gained-effects-shared');

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  // Ascended Beato can cast any Spell of any school at any level. For CPU
  // hero-ranking purposes she's treated as if every spell school were
  // stacked to level 9 — so she's the top pick for any Spell candidate
  // regardless of her ability-zone contents.
  virtualSpellSchoolLevel: 9,

  // CPU attach-ability filter: never attach a Spell-School ability to her.
  // She already effectively has all of them at max, so another copy is
  // wasted; the ability is more useful on a different hero.
  rejectsAbility(abilityName, _cardData) {
    return SPELL_SCHOOL_ABILITY_NAMES.has(abilityName);
  },

  // Passive setup in onGameStart must fire even if this hero starts
  // frozen / stunned / negated (e.g. a puzzle where she begins
  // Ascended AND incapacitated). Without this, her bypassLevelReq
  // field would never get set and would remain missing even after
  // the status is cleansed — because nothing else re-asserts it.
  // bypassLevelReq is a plain field on the hero object, so once set
  // it persists through subsequent freeze/thaw cycles without
  // further intervention.
  bypassStatusFilter: true,

  /**
   * Called by performAscension after the hero identity is swapped.
   * Sets up the new hero's passive effects on the hero object.
   */
  onAscendSetup(gs, pi, heroIdx, _engine) {
    const hero = gs.players[pi]?.heroes?.[heroIdx];
    if (!hero) return;
    // Full level + school bypass for Spells and Creatures
    hero.bypassLevelReq = { maxLevel: 99, types: ['Spell', 'Creature'] };
  },

  /**
   * Ascension Bonus: pick up to 2 different Spells/Creatures from deck.
   */
  async onAscensionBonus(engine, pi, heroIdx) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return;

    // Hand-locked controllers can't search any cards into their hand
    // this turn — the bonus fizzles VISIBLY rather than half-resolving (Spielgestalter 22.12.2026: sichtbar fizzeln).
    if (await engine.aufstiegsBonusHandGesperrt(pi, 'Beato, the Eternal Butterfly', 'beato_ascension_handlocked')) return;

    const cardDB = engine._getCardDB();

    // Build deduplicated gallery of Spells/Creatures in deck
    const seen = new Set();
    const galleryCards = [];
    for (const cardName of (ps.mainDeck || [])) {
      if (seen.has(cardName)) continue;
      const cd = cardDB[cardName];
      if (!cd) continue;
      if (!hasCardType(cd, 'Spell') && !isPileCreature(cd)) continue;   // Deck-Suche: Artifact Creatures zaehlen als Creature (Als Ruling 9.10.)
      seen.add(cardName);
      galleryCards.push({ name: cardName, source: 'deck' });
    }
    galleryCards.sort((a, b) => a.name.localeCompare(b.name));

    if (galleryCards.length === 0) return;

    // Prompt: pick up to 2 different cards
    const maxPicks = Math.min(2, galleryCards.length);
    const result = await engine.promptGeneric(pi, {
      type: 'cardGalleryMulti',
      searchToHand: true, searchPile: 'deck',   // v1121
      cards: galleryCards,
      selectCount: maxPicks,
      minSelect: 0,   // „up to 2"
      title: 'Ascension Bonus — Eternal Butterfly',
      description: `Choose up to ${maxPicks} different Spell${maxPicks > 1 ? 's' : ''}/Creature${maxPicks > 1 ? 's' : ''} from your deck to add to your hand.`,
      confirmLabel: '🦋 Claim!',
      confirmClass: 'btn-success',
      cancellable: false,
    });

    if (!result || !result.selectedCards || result.selectedCards.length === 0) return;

    // „different": jeder Name höchstens einmal und nur Angebotenes — die Antwort kommt vom Client.
    const chosen = [...new Set(result.selectedCards)].filter(n => seen.has(n)).slice(0, maxPicks);
    if (chosen.length === 0) return;

    // Move chosen cards from deck to hand. Route each through the
    // canonical helper so ON_CARD_ADDED_TO_HAND fires per add (Cosmic
    // Depths Analyzer / Gatherer key off this hook for any opp search
    // effect). `reveal: false` defers disclosure to the multi-card
    // revealSearchedCards call below so opp sees a single reveal
    // sequence instead of one per card.
    for (const name of chosen) {
      if (ps.mainDeck.indexOf(name) < 0) continue;
      await engine.actionAddCardFromDeckToHand(pi, name, {
        source: 'Eternal Butterfly Ascension',
        _noKrates: true,   // Mehrfach-Tutor: Krates greift nur bei Ein-Karten-Suchen
        reveal: false,
      });
    }

    // Shuffle deck after searching
    engine.shuffleDeck(pi);

    // Reveal chosen cards to opponent one by one (opponent confirms each)
    await engine.revealSearchedCards(pi, chosen, 'Eternal Butterfly Ascension', { ohneFlug: true });   // Flug + Log kamen schon vom Hinzufuegen
  },

  hooks: {
    /** Der Effekt geht (Initiation Ritual: die angelegte Karte verlässt den Träger; Abstieg von dieser Form): die Level-Freiheit mit ihm. Bleibt die Witch, gilt wieder ihre kleinere. */
    onIdentityLost: (ctx) => {
      const hero = ctx.gameState.players[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (!hero) return;
      if (hatEffekt(hero, 'Beato, the Butterfly Witch')) hero.bypassLevelReq = { maxLevel: 1, types: ['Spell', 'Creature'] };
      else delete hero.bypassLevelReq;
    },

    /**
     * If Eternal Butterfly enters play via a non-ascension method (e.g. game
     * start in testing), still set up her passive.
     */
    onGameStart: (ctx) => {
      const ps = ctx.gameState.players[ctx.cardOriginalOwner];
      const hero = ps?.heroes?.[ctx.cardHeroIdx];
      if (!hero) return;
      hero.bypassLevelReq = { maxLevel: 99, types: ['Spell', 'Creature'] };
    },

    /**
     * ★ Wiederbelebung (Als Befund 10.10., Triumphant Return): ein Held, der TOT ins Spiel kommt (Puzzle-Aufbau mit 0 HP), bekommt
     * `onGameStart` nie — der Tote-Helden-Filter lässt den Haken nicht durch —, und damit nie sein Passiv. Wurde Beato dann
     * wiederbelebt, konnte sie keinen einzigen Zauber wirken („any Spell or Creature, regardless of level or school" galt nicht),
     * und Triumphant Return fand für sie keine Aktion. Das Passiv hier nachholen; mehrfaches Setzen schadet nicht.
     */
    onHeroRevive: (ctx) => {
      const hero = ctx.hero;
      if (!hatEffekt(hero, 'Beato, the Eternal Butterfly')) return;
      hero.bypassLevelReq = { maxLevel: 99, types: ['Spell', 'Creature'] };
    },
  },
};
