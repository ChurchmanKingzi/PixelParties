// ═══════════════════════════════════════════
//  CARD EFFECT: "Tanuki Escape"
//  Spell (Support Magic Lv0, Normal)
//  Archetype: Rebelliokai
//
//  Effect:
//    Delete 1 "Rebelliokai Timid Tanuki" from
//    your discard pile to play this card. Shuffle
//    up to as many cards from your hand as you
//    have "Rebelliokai" Creatures with different
//    names in your discard pile back into your
//    deck (max 3). Then, search your deck for up
//    to that many cards with different names from
//    each other and from the cards shuffled back
//    this way (Al, Welle 10, Q40: Text praezisiert,
//    Ausschliessung der zurueckgemischten Namen
//    bleibt), reveal them and add them to your hand.
//    Immediately end your turn afterwards.
//
//  ★ W4b (Al, Welle 4): ÜBERHOLT — die Kosten werden jetzt VOR dem Reaktionsfenster bezahlt (`payActivationCost`, siehe unten)
//  und bleiben bei Ganz-Negierung bezahlt. Der Rest dieses Absatzes beschreibt den alten Ablauf.
//
//  House clarifications (per user spec):
//    • Cost (delete Timid Tanuki) is paid AT THE
//      START of onPlay, BEFORE any selection
//      prompts. Tanuki Escape has no target step —
//      its commitment point is the chain-reaction
//      window. Once chains resolve, onPlay fires
//      and the cost is locked in. If the Spell is
//      negated mid-chain, onPlay never runs and
//      the Tanuki stays in discard.
//    • The deleted Tanuki does NOT count toward
//      the bounce-budget scaling (count happens
//      after the cost is paid).
//
//  Wiring:
//    • `spellPlayCondition` gates on a Timid Tanuki
//      sitting in the controller's discard pile.
//      Spell is Lv0 Support Magic — any Hero with
//      Support Magic 0+ can cast.
//    • Cost lives inside `onPlay` (no
//      `payActivationCost`); paid via
//      `payRebelliokaiCost` which performs the
//      visible discard→deleted flying-card
//      animation before resuming the rest of the
//      effect.
//    • Step 1 — direct in-hand click selection via
//      `handPick` (the Leadership / mulligan UX). The
//      player toggles cards in their actual hand
//      strip; selection is by index so picking two
//      copies of the same card name removes two
//      copies (rule: "up to N cards", not "up to N
//      distinct names"). `actionMulliganCards`
//      performs the canonical hand → deck flight
//      animation and the per-card splice, and
//      shuffles afterward.
//    • Step 2 — `cardGalleryMulti` over the player's
//      deck, with name-distinct collapsing AND a
//      filter excluding any names that were just
//      shuffled back (rule: "with different names
//      from each other and from the cards you
//      shuffled back"). Each pick routes through
//      `actionAddCardFromDeckToHand` which fires
//      ON_CARD_ADDED_TO_HAND + the deck-search
//      reveal modal for the opponent.
//    • Step 3 — unconditional turn-end. The Spell
//      sets `gs._spellEndsTurn = true`; server.js's
//      `doPlaySpell` checks this flag right after
//      `_releaseSpellDepth()` and calls
//      `advanceToPhase(pi, PHASES.END)` from there.
//      Calling advanceToPhase from inside onPlay
//      would short-circuit on the
//      `_spellResolutionDepth > 0` guard (the very
//      mechanism that prevents premature turn-ends
//      while a spell is mid-resolve), so the actual
//      advance has to be deferred to the post-
//      resolution window.
// ═══════════════════════════════════════════

const { baseCardName, jeNameEinmal } = require('./_hooks');
const {
  countDifferentRebelliokaiInDiscard,
  isRebelliokaiCreature,
  payRebelliokaiCost,
} = require('./_rebelliokai-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { ablagePlatz, zaehleInAblage } = require('./_future-tech-shared');   // auch eine Prototypes, die gerade so heißt, bezahlt die Kosten

const { andereHandIndizes } = require('./_hand-resolve');

const CARD_NAME    = 'Tanuki Escape';
const COST_NAME    = 'Rebelliokai Timid Tanuki';
const MAX_BOUNCE   = 3;

module.exports = {
  // ★ v1119 (Als Liste 15.9.: „VIELE davon haben Search als ihren
  // einzigen Effekt und muessten entsprechend komplett geblockt und gar
  // nicht erst aktivierbar sein").
  //
  // Grund hier: Rueckmischen + Suche; ohne Suche bleibt nur Kosten und Zugende.
  // Unter einer Deck-Such-Sperre bleibt nichts uebrig, was die Karte
  // noch tun koennte — sie wird deshalb schon in der Hand ausgegraut.
  blockedBySearchLock: true,
  leererStapelSperrt: false,   // mischt zuerst Handkarten ins Deck — ein leeres Deck ist danach nicht mehr leer

  // Mischt aus HAND bzw. ABLAGE ins eigene Deck zurueck. Von
  // Distracting Crystal gesperrt und von Hatusbal, the Leader of
  // Tusca mitgelesen. Als Ruling 16.8.: der Krystall deckt NUR
  // Hand und Ablage ab — Brett/Loeschstapel ausdruecklich nicht.
  shufflesFromHandOrDiscardIntoDeck: true,   // Herkunft: Hand

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // Hand-locked debuff blocks the tutor step (and conceptually the
    // whole effect — the deck-search step is core, mulligan-style
    // shuffle-back also implies hand contents). Grey out in hand.
    if (ps.handLocked) return false;
    // Distracting Crystal fuer JEDEN Weg (auch Leih-/Kopierwege wie Skeleton Wizard, Dajan, Tuscan Mystic, die nur diese Bedingung lesen).
    if (engine && require('./_crystals-shared').shuffleIntoDeckBlocked(engine, pi)) return false;
    // „Delete … from your discard pile": unter Knight of Kings [B] nicht zahlbar (A06-08).
    // Ablage-Ausgangssperre (Staff of the Teleporter, nicht bezahlte Eye-of-Ren-Sperre — beide hart): `payRebelliokaiCost` zahlt synchron — die Kosten wären unzahlbar (Spielgestalter-Entscheidung 18.11.2026:
    // ein gesperrter Weg ist nicht wählbar; hier ist es der einzige Weg → Karte nicht spielbar, statt wirkungslos auf der Hand zu bleiben).
    if (engine && ablageAusgangGesperrt(engine, pi)) return false;

    // Keine andere mischbare Handkarte: nichts zu mischen, nichts zu suchen — komplett nutzlos.
    if (engine) {
      const mischbar = new Set(engine.shuffleBackEligibleHandSlots(pi));
      if (!andereHandIndizes(ps, CARD_NAME).some(i => mischbar.has(i))) return false;
    }

    const ds = ps.discardPile || [];
    // Cost: at least 1 Tanuki must be in discard to delete.
    const tanukiCount = zaehleInAblage(gs, pi, COST_NAME);
    if (tanukiCount === 0) return false;

    // Bounce-budget feasibility: after deleting one Tanuki, the
    // remaining discard must still contain at least one differently-
    // named Rebelliokai Creature (so the player can shuffle ≥ 1 card
    // back — the new minSelect-1 floor on the hand-pick prompt).
    //   • 2+ Tanukis in discard ⇒ post-cost still has ≥ 1 (Tanuki
    //     itself), regardless of other Rebelliokai. Spell viable.
    //   • exactly 1 Tanuki ⇒ post-cost loses Tanuki entirely; need at
    //     least one OTHER Rebelliokai Creature in the discard.
    if (tanukiCount >= 2 && ds.includes(COST_NAME)) return true;
    return ds.some(n => n !== COST_NAME && isRebelliokaiCreature(n, engine));
  },

  // ★ W4b (Al, Welle 4): die Kosten („Delete 1 … from your discard pile to play this card") werden VOR dem Reaktionsfenster
  // bezahlt (`payActivationCost`) und bleiben bei Ganz-Negierung bezahlt (Silence, The Master's Plan …). Das ersetzt die
  // frühere Hausregel „Kosten nach der ersten Zielwahl": die Zielwahl läuft unverändert in `onPlay` (gleiche Reihenfolge der
  // Ziele), ist aber NICHT mehr abbrechbar, weil die Karte schon verbraucht ist (CARD_API.md, „Zielende Karten sind immer
  // abbrechbar": Ausnahme nach dem Zusagepunkt). `false` = Kosten nicht zahlbar (Stapel-Sperre, Karte fehlt) → Karte bleibt auf der Hand.
  // Fallback: lief `payActivationCost` nicht (Sofort-Guss von Attacks, anderer Weg), zahlt `onPlay` wie früher selbst.
  async payActivationCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps || ablagePlatz(engine.gs, pi, COST_NAME) < 0) return false;
    if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) return false;
    if (ctx.card) ctx.card._kostenBezahlt = true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const ps     = gs.players[pi];
      if (!ps) return;
      const vorab = !!ctx.card?._kostenBezahlt;   // W4b: Kosten schon vor dem Reaktionsfenster bezahlt?
      if (ctx.card) delete ctx.card._kostenBezahlt;

      // ── Step 0: pay the cost upfront ──
      // No target step exists for Tanuki Escape, so the chain-reaction
      // window IS the cancellation point. By the time onPlay runs, the
      // Spell is committed — pay the cost before any further prompts.
      // Defensive re-check: a parallel reaction during chain resolution
      // could have shifted the discard pile.
      if (!vorab) {
        if (ablagePlatz(gs, pi, COST_NAME) < 0) {
          gs._spellCancelled = true;
          return;
        }
        if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) {
          gs._spellCancelled = true;   // Kosten nicht zahlbar (Stapel-Sperre) → nichts passiert (A06-08)
          return;
        }
      }

      // Snap budget AFTER cost was paid — the deleted Tanuki doesn't
      // count toward its own bounce total.
      const budget = Math.min(
        MAX_BOUNCE,
        countDifferentRebelliokaiInDiscard(ps, engine),
      );

      // ── Step 1: shuffle up to `budget` hand cards back into deck ──
      // Direct in-hand click selection (Leadership / mulligan style).
      // `handPick` lets the player click cards in their actual hand
      // strip rather than fishing through a modal gallery. The Spell
      // is already committed (cost paid above), so the prompt is non-
      // cancellable — the player commits 0..cap picks via Confirm.
      // `actionMulliganCards` performs the canonical hand→deck flight
      // animation + per-card splice + post-mulligan shuffle (potions
      // route to the potion deck automatically; only the main-deck
      // fraction interacts with the tutor step).
      let shuffledNames = [];
      let shuffledPlaetze;
      if (budget > 0 && (ps.hand || []).length > 0) {
        const waehlbar = new Set(engine.shuffleBackEligibleHandSlots(pi));   // ohne die aufloesende Tanuki Escape (Z4, A06-15)
        const eligibleIndices = ps.hand
          .map((_, i) => i)
          .filter(i => waehlbar.has(i));
        const cap = Math.min(budget, eligibleIndices.length);
        // Nur die aufloesende Karte in der Hand: nichts zu mischen (kein Prompt mit leerer Auswahl).
        const handPick = eligibleIndices.length === 0 ? null : await engine.promptGeneric(pi, {
          type:           'handPick',
          title:          CARD_NAME,
          description:    `Click 1 to ${cap} card${cap === 1 ? '' : 's'} in your hand to shuffle back into your deck.`,
          eligibleIndices,
          maxSelect:      cap,
          minSelect:      1,
          confirmLabel:   '🌀 Shuffle Back',
          cancellable:    false,
        });
        if (handPick && Array.isArray(handPick.selectedCards)) {
          // handPick returns [{ handIndex, cardName }, ...]. Sort by
          // descending handIndex so any name-based splices in the
          // mulligan helper still resolve to the right slot if duplicate
          // names exist (peel right-to-left).
          // Z4 (A06-15): nur Plaetze aus der Auswahl (die aufloesende Tanuki Escape ist keine Handkarte).
          const sortiert = handPick.selectedCards.filter(s => eligibleIndices.includes(s.handIndex)).sort((a, b) => b.handIndex - a.handIndex);
          shuffledNames = sortiert.map(s => s.cardName);
          shuffledPlaetze = sortiert.map(s => s.handIndex);
        }
      }

      let zurueckgegangen = 0;
      if (shuffledNames.length > 0) {
        const r = await engine.actionMulliganCards(pi, shuffledNames, shuffledPlaetze);
        zurueckgegangen = r.totalReturned || 0;
        await engine._delay(280);
      }

      // ── Step 2: tutor up to `tutorBudget` differently-named cards ──
      // The rule ties this count to "that many" — i.e. the count actually
      // shuffled back, NOT the original `budget`. If the player chose 0
      // shuffles, they tutor 0 cards (Spell still resolves, cost paid).
      // ★ Als Regel (17.8.): "that many" haengt an dem, was TATSAECHLICH
      // zurueckging — ueber BEIDE Decks, gestohlene Karten also inklusive.
      // Vorher stand hier die AUSWAHL-Menge; sperrt Hatusbal einen Teil,
      // haette sie zu viel getutort.
      const tutorBudget = zurueckgegangen;
      if (tutorBudget > 0) {
        const cardDB = engine._getCardDB();
        const shuffledSet = new Set(shuffledNames.map(baseCardName));
        const counts = {};
        for (const cn of (ps.mainDeck || [])) {
          if (!cardDB[cn]) continue;
          // Exclude names just shuffled back (rule: tutored names must
          // differ from each shuffled-back name as well as from each
          // other — `cardGalleryMulti` handles different-from-each-other
          // implicitly via name-collapsed gallery entries).
          if (shuffledSet.has(baseCardName(cn))) continue;
          counts[cn] = (counts[cn] || 0) + 1;
        }
        const deckGallery = Object.entries(counts)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([name, count]) => ({ name, source: 'deck', count }));

        if (deckGallery.length > 0) {
          const cap = Math.min(tutorBudget, jeNameEinmal(deckGallery, c => c.name).length);
          // Mandatory step — by this point the player has already
          // committed to N shuffle-backs. The tutor count is locked to
          // their earlier choice; they pick from 0 to `cap` Creatures
          // (or none, by confirming an empty selection).
          const pickDeck = await engine.promptGeneric(pi, {
            type:         'cardGalleryMulti',
            cards:        deckGallery,
            selectCount:  cap,
            minSelect:    0,
            distinctNames: true,
            title:        CARD_NAME,
            description:  `Choose up to ${cap} card${cap === 1 ? '' : 's'} with different names from your deck to add to your hand.`,
            confirmLabel: '🦝 Search!',
            cancellable:  false,
          });
          if (pickDeck && Array.isArray(pickDeck.selectedCards)) {
            // W85c (Atta, Al 29.10.): „reveal them" ist EIN Aufdeck-Ereignis VOR dem Verschieben (gleichzeitig aufgedeckt → „exactly 1" gilt für die ganze Wahl).
            const gewaehlt = jeNameEinmal(pickDeck.selectedCards).slice(0, cap).filter(n => (ps.mainDeck || []).includes(n));
            const _ereignis = await engine.aufdeckTutorEreignis(pi, gewaehlt, CARD_NAME);
            for (const name of gewaehlt) {
              if (_ereignis.geloescht.includes(name)) continue;
              await engine.actionAddCardFromDeckToHand(pi, name, {
                source: CARD_NAME,
                _noKrates: true,   // Mehrfach-Tutor: Krates greift nur bei Ein-Karten-Suchen
                reveal: !_ereignis.fensterGezeigt,   // das Fenster lief schon im Ereignis
              });
            }
            engine.shuffleDeck(pi, 'main');
            engine.sync();
          }
        }
      }

      engine.log('tanuki_escape', {
        player:   ps.username,
        shuffled: shuffledNames.length,
        tutored:  tutorBudget,
      });

      // ── Step 3: request a turn-end after resolution. ──
      // We can't call `advanceToPhase` directly here — its guard short-
      // circuits while `_spellResolutionDepth > 0`, which is the entire
      // duration of onPlay. Instead we set a flag the server-side
      // post-resolution path checks (see `doPlaySpell` in server.js,
      // immediately after `_releaseSpellDepth()`). That path advances
      // to PHASES.END once the spell finishes resolving — matching the
      // rule's "Immediately end your turn afterwards".
      gs._spellEndsTurn = true;
      engine.sync();
    },
  },
};
