// ═══════════════════════════════════════════
//  CARD EFFECT: "Mass Multiplication"
//  Spell (Magic Arts Lv1, Normal)
//  Pollution archetype.
//
//  Place 1 Pollution Token into your free Support
//  Zone to play this card.
//  Delete a card from your hand OR your discard pile
//  and add up to 3 copies of it from your deck to
//  your hand.
//
//  Als Ruling (Al 26.10.): die Zahl der Kopien wählt der Spieler (0 bis höchstens 3, soweit im Deck) — nicht automatisch das Maximum.
//
//  The chosen card is sent to the Deleted pile
//  (permanent) — it's not recoverable afterwards.
//
//  Gating:
//    • Card must have at least 1 copy in the deck
//      (otherwise it can't be multiplied). Cards
//      without any copies left in the deck are
//      filtered out of the gallery, and the spell
//      grays out in hand when no hand/discard card
//      has any deck copies.
//    • Counts as an "add from deck to hand" effect,
//      so it's blocked by hand-lock (the engine's
//      blockedByHandLock flag handles this) and
//      fires the ON_CARD_ADDED_TO_HAND hook for
//      every copy pulled — staggered one-by-one
//      with the standard deck-search animation so
//      each arrival is individually visible.
// ═══════════════════════════════════════════

const { placePollutionTokens, hasFreeZone, payTokenCost, kostenSchonBezahlt } = require('./_pollution-shared');
const { HOOKS, baseCardName, gleichnamige } = require('./_hooks');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { andereHandIndizes, wirkendeHandkopie, handIndicesWithoutResolving, abortHandResolve } = require('./_hand-resolve');
const { ablageNamen, ablagePlatz } = require('./_future-tech-shared');   // Ablage unter den Namen, die ihre Karten gerade tragen (umbenannte Prototypes)

const MAX_COPIES = 3;

/**
 * Build a count map (name → copies) of the caster's main deck. Used by both
 * spellPlayCondition (gray out when nothing multipliable) and onPlay (gallery
 * filter + copy limit).
 */
function deckCountMap(ps) {
  const map = {};
  for (const n of (ps?.mainDeck || [])) map[baseCardName(n)] = (map[baseCardName(n)] || 0) + 1;   // [B]/[W] sind Kopien derselben Karte
  return map;
}

module.exports = {
  placesPollutionTokens: true,
  // "Add from deck to hand" effect — respect the hand-lock debuff. Engine's
  // validateActionPlay rejects the cast entirely when this is set and the
  // caster's hand is locked, matching the gray-out state.
  blockedByHandLock: true,
  // Z6 (A01-35): die Kopien kommen aus dem DECK auf die Hand - das ist der ganze Ertrag (Gruppe A, Al 14.9.):
  // unter der Such-Sperre und unter der Stapel-Sperre (Knight of Kings [B]) nicht spielbar.
  blockedBySearchLock: true,
  blockedByPileLock: true,

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (!hasFreeZone(gs, pi)) return false;

    // At least one card the player could pick (hand excluding this spell, or
    // discard pile) must also have ≥1 copy still in the deck.
    const deckCounts = deckCountMap(ps);

    // Hand: we need to eventually be able to pick "some other card" — this
    // spell takes itself out when played, so a second hand card is needed
    // unless the source is in discard.
    // nur DIE gespielte Kopie (und eine Karte, die diese gerade spielt: Time Distortion) fällt heraus, eine zweite ist wählbar
    if (andereHandIndizes(ps, 'Mass Multiplication').some(i => (deckCounts[baseCardName(ps.hand[i])] || 0) > 0)) return true;
    // Quelle „Ablage" nur, solange die Ablage nicht gesperrt ist (Spielgestalter-Entscheidung 18.11.2026, `_pfad-shared.js`; siehe `onPlay`).
    if (engine && ablageAusgangGesperrt(engine, pi)) return false;
    for (const n of ablageNamen(gs, pi)) {
      if ((deckCounts[baseCardName(n)] || 0) > 0) return true;
    }
    return false;
  },

  // ★ W4b (Al, Welle 4): der Token ist Kostenpunkt („… to play this card") und wird VOR dem Reaktionsfenster bezahlt;
  // bei Ganz-Negierung bleibt er liegen. Danach ist die Kartenwahl nicht mehr abbrechbar (die Kosten sind gezahlt).
  async payActivationCost(ctx) {
    await payTokenCost(ctx, 1, 'Mass Multiplication');
  },

  // CPU: bei der Mengenwahl so viele Kopien wie möglich (die Optionen sind aufsteigend sortiert — die letzte ist das Maximum).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'optionPicker' || promptData?.title !== 'Mass Multiplication') return undefined;
    const opts = promptData.options || [];
    return opts.length ? { optionId: opts[opts.length - 1].id } : undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const _vorab = kostenSchonBezahlt(ctx);   // W4b: Token schon vor dem Fenster gelegt?
      if (!ps) return;

      // ── Pay cost: 1 Pollution Token FIRST ── (Normalweg: schon in `payActivationCost` bezahlt; sonst Fallback)
      if (!_vorab) await placePollutionTokens(engine, pi, 1, 'Mass Multiplication', { promptCtx: ctx });

      // ── Build the gallery ──
      // Include a hand/discard card only if it has at least one copy still
      // in the deck — otherwise it can't be multiplied, so offering it would
      // be misleading. Dedupe + annotate with source so deletion is unambiguous.
      const deckCounts = deckCountMap(ps);

      const handCountMap = {};
      for (const name of handIndicesWithoutResolving(ps).map(i => ps.hand[i])) {   // ohne auflösende Karten: diese Kopie und ggf. die, die sie spielt (Time Distortion, Call for Help)
        if ((deckCounts[baseCardName(name)] || 0) === 0) continue; // No deck copies → not multipliable
        handCountMap[name] = (handCountMap[name] || 0) + 1;
      }
      // „Delete a card from your hand or discard pile": zwei Quellen. Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar): unter der Stab-Sperre (Staff of the Teleporter)
      // und Knight of Kings [B] darf nichts die Ablage verlassen — dann gibt es nur noch die Hand als Quelle. (Früher blieb die Karte in der Ablage UND landete im Löschstapel: Verdopplung.)
      const discardCountMap = {};
      if (!ablageAusgangGesperrt(engine, pi)) {
        for (const name of ablageNamen(gs, pi)) {
          if ((deckCounts[baseCardName(name)] || 0) === 0) continue;
          discardCountMap[name] = (discardCountMap[name] || 0) + 1;
        }
      }

      const gallery = [];
      for (const [name, count] of Object.entries(handCountMap)) {
        gallery.push({ name, source: 'hand', count });
      }
      for (const [name, count] of Object.entries(discardCountMap)) {
        gallery.push({ name, source: 'discard', count });
      }
      gallery.sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));

      if (gallery.length === 0) {
        engine.log('mass_multiplication_fizzle', {
          player: ps.username, reason: 'no_source_card',
        });
        return;
      }

      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: 'Mass Multiplication',
        description: 'Delete a card from your hand or discard pile. Up to 3 copies will be pulled from your deck.',
        cancellable: !_vorab,
      });
      if (!picked || picked.cancelled) {
        if (!_vorab) gs._spellCancelled = true;   // Kosten bezahlt: Karte ist verbraucht
        return;
      }

      const chosenName = picked.cardName;
      const chosenSource = picked.source || 'hand';

      // ── Resolve the actual source pile for the chosen card ──
      // Prefer the picked pile, fall back to the other if the card somehow
      // drifted between prompt-open and resolve (extremely unlikely here,
      // since nothing else runs between them, but defensive).
      let actualSource = null;
      if (chosenSource === 'hand' && ps.hand.includes(chosenName)) actualSource = 'hand';
      else if (chosenSource === 'discard' && ablagePlatz(gs, pi, chosenName) >= 0) actualSource = 'discard';
      else if (ps.hand.includes(chosenName)) actualSource = 'hand';
      else if (ablagePlatz(gs, pi, chosenName) >= 0) actualSource = 'discard';
      if (!actualSource) {
        engine.log('mass_multiplication_fizzle', {
          player: ps.username, reason: 'chosen_card_missing',
        });
        return;
      }

      // ── Wie viele Kopien? ──
      // Als Ruling (Al 26.10.): „up to 3 copies" — der Spieler WÄHLT die Zahl (0 bis zum Maximum: höchstens 3, soweit im Deck vorhanden), es wird nicht
      // automatisch das Maximum genommen. Die Wahl liegt VOR den ersten Zustandsänderungen (Karte löschen / Kopien holen); ein Abbruch ist nur im Fallbackweg
      // möglich (Kosten noch nicht bezahlt, `!_vorab`) — sonst ist die Wahl Pflicht (die Kosten sind gezahlt).
      const maxKopien = Math.min(MAX_COPIES, deckCounts[baseCardName(chosenName)] || 0);
      let gewuenscht = maxKopien;
      if (maxKopien > 0) {
        const optionen = [];
        for (let n = 0; n <= maxKopien; n++) {
          optionen.push({ id: `n-${n}`, label: n === 0 ? 'No copies' : `${n} cop${n === 1 ? 'y' : 'ies'}` });
        }
        const anzahlWahl = await engine.promptGeneric(pi, {
          type: 'optionPicker',
          title: 'Mass Multiplication',
          description: `Add how many copies of ${chosenName} from your deck to your hand? (up to ${maxKopien})`,
          options: optionen,
          cancellable: !_vorab,
        });
        if (anzahlWahl?.cancelled && !_vorab) { gs._spellCancelled = true; return; }
        const treffer = String(anzahlWahl?.optionId || '').match(/^n-(\d+)$/);
        if (treffer && Number(treffer[1]) <= maxKopien) gewuenscht = Number(treffer[1]);
      }

      // ══════════════════════════════════════════════════════════════
      //  STAGGERED CLEANUP — visualize each move before the draws start.
      //  Auto-hand-to-pile animations fire only when the hand shrinks
      //  AND the destination pile grows within one sync burst. Doing
      //  Mass Multiplication's move and the source-card move in ONE sync
      //  confuses that detection (the discard pile can net-zero if MM is
      //  added at the same time the chosen source is removed from it),
      //  so we do them in two separate sync+delay steps. The
      //  discard→deleted case can't be auto-detected at all (the system
      //  watches hand→pile, not pile→pile), so that one broadcasts a
      //  custom `play_pile_transfer` event.
      // ══════════════════════════════════════════════════════════════

      // ── Move 1: Mass Multiplication → discard ──
      // Do this manually so it's visibly out before the draws start.
      // Clearing `_resolvingCard` afterwards makes the server's standard
      // post-`onPlay` cleanup no-op on this card (getResolvingHandIndex
      // returns -1 → hand-splice and discard-push branches skipped). The
      // fallback `_untrackCard` in that block is idempotent with ours.
      // Nur die EIGENE Kopie: beim direkten Wirken die auflösende Handkarte, bei einem Zusatz-Guss aus der Hand die vorgemerkte. Aus dem Deck gewirkt (Time Distortion, Call for Help) liegt keine
      // auf der Hand — eine zweite Kopie dort bleibt liegen, und der Merker der äußeren Karte bleibt stehen (sie zählt weiter nicht als Handkarte).
      const { idx: selfIdx, eintrag } = wirkendeHandkopie(ps, ctx.cardName);
      if (selfIdx >= 0) {
        engine.takeFromPileSync(ps, 'hand', selfIdx);
        engine.notePlayedFromHand(pi);
        const besitzerPs = engine.handKartenBesitzerPs(ps, ctx.cardName);   // W3/W5a: Stapel des permanenten Besitzers
        engine.legeInStapel(besitzerPs, 'discard', ctx.cardName);
        gs._spellFruehAbgelegt = { besitzer: gs.players.indexOf(besitzerPs), name: ctx.cardName };   // Inyas Fantasy Buddy ERSETZT diese Ablage-Karte
        engine._untrackCard(ctx.card.id);
        if (eintrag) eintrag.weg = true; else abortHandResolve(ps);
      }
      engine.sync();
      await engine._delay(450); // Let the hand → discard auto-animation play.

      // ── Move 2: Source card → deleted pile ──
      // Hand-sourced: splice from hand and push to deleted — the client's
      // auto-animation picks this up (hand shrank, deleted grew).
      // Discard-sourced: fire the custom pile-to-pile animation first
      // since the client can't infer discard→deleted from state diff.
      let geloeschteKarte = chosenName;
      if (actualSource === 'discard') {
        geloeschteKarte = ps.discardPile[ablagePlatz(gs, pi, chosenName)] || chosenName;   // gedruckter Name
        engine._broadcastEvent('play_pile_transfer', {
          owner: pi, cardName: geloeschteKarte, from: 'discard', to: 'deleted',
        });
        const entnommen = await engine.takeFromPile(ps, 'discard', ablagePlatz(gs, pi, chosenName), { source: 'Mass Multiplication' });   // v820: Stapel-Schicht
        // Gesperrt (z. B. Stab-/Eye-of-Ren-Sperre mitten im Effekt): die Karte bleibt in der Ablage — NICHT zusätzlich in den Löschstapel legen (das verdoppelte sie) und keine Kopien holen.
        if (!entnommen) {
          engine.log('mass_multiplication_fizzle', { player: ps.username, reason: 'discard_locked' });
          engine.sync();
          return;
        }
      } else {
        await engine.deleteFromPile(pi, 'hand', chosenName, { source: 'Mass Multiplication', handIdx: handIndicesWithoutResolving(ps).find(i => ps.hand[i] === chosenName) });   // Stapel des permanenten Besitzers, meldet „deleted from your hand" (Glass of Marbles)
      }
      if (actualSource === 'discard') engine.legeInStapel(ps, 'deleted', geloeschteKarte);

      engine.log('mass_multiplication_delete', {
        player: ps.username, card: geloeschteKarte, from: actualSource,
      });

      engine.sync();
      await engine._delay(450); // Let the source → deleted animation play.

      // ── Pull up to 3 copies from the deck, ONE BY ONE ──
      // Hand-lock might have been applied mid-effect by a reaction chain,
      // so we re-check per-iteration before each add. Matches the engine's
      // own actionDrawCards treatment of handLocked as a hard stop.
      const deck = ps.mainDeck || [];
      const targetCount = Math.min(gewuenscht, deckCounts[baseCardName(chosenName)] || 0);
      let added = 0;
      for (let k = 0; k < targetCount; k++) {
        if (ps.handLocked || engine._isSearchBlocked(pi, {}, 'deck') || !engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) {   // Z6 (A01-35): Such-/Stapel-Sperre
          engine.log('mass_multiplication_handlock', { player: ps.username, remaining: targetCount - k });
          break;
        }
        // Find the next copy in the deck (scan from the end for stable
        // behavior when the same card is duplicated).
        const kopie = gleichnamige(deck, chosenName)[0];   // zuerst dieselbe Fassung, dann die andere ([B]/[W])
        if (!kopie) break;
        if (await engine.suchkarteAbgefangen(pi, kopie)) continue;   // Cybug BEE hat diese Kopie genommen
        const copyIdx = deck.lastIndexOf(kopie);
        if (copyIdx < 0) break;

        if (!engine.takeFromPileSync(ps, 'deck', copyIdx, { source: 'Mass Multiplication', sourceOwner: pi })) break;   // Engine-direkt: Stapel-Schicht
        const inst = await engine.handZugangFenster(ps, kopie, { source: 'Mass Multiplication' });
        if (!inst) continue;   // Vampire on Fire hat sie gelöscht
        engine.noteHandZugangAusStapel(pi, kopie, { pile: 'deck', source: 'Mass Multiplication' });   // W72a: Control Monitors
        added++;

        // Deck-search reveal animation for THIS copy, then yield so each
        // card visibly arrives one after another.
        engine._broadcastEvent('deck_search_add', { cardName: kopie, playerIdx: pi });
        engine.log('card_added_to_hand', {
          card: kopie, player: ps.username, by: 'Mass Multiplication',
        });

        // Fire the generic "card was added to hand from deck" hook per
        // arrival so future tutor-reactive cards can plug in cleanly.
        await engine.runHooks(HOOKS.ON_CARD_ADDED_TO_HAND, {
          playerIdx: pi, card: inst, cardName: kopie, addedCard: inst, addedCardName: kopie,
          source: 'Mass Multiplication', _skipReactionCheck: true,
        });

        engine.sync();
        if (k < targetCount - 1) await engine._delay(500);
      }

      if (added > 0) {
        // Shuffle the deck since we removed specific entries.
        engine.shuffleDeck(pi, 'main');
      }

      engine.log('mass_multiplication', {
        player: ps.username, card: chosenName, copies: added,
      });
      engine.sync();

      // Reveal the chosen card to the opponent (deck-search convention).
      if (added > 0) {
        const oi = engine.opponentOf(pi);
        await engine.promptGeneric(oi, {
          type: 'deckSearchReveal',
          cardName: chosenName,
          searcherName: ps.username,
          title: 'Mass Multiplication',
          cancellable: false,
        });
      }
    },
  },
};
