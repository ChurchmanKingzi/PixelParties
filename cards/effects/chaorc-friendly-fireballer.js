// ═══════════════════════════════════════════
//  CARD EFFECT: "Chaorc Friendly Fireballer"
//  Creature (Summoning Magic Lv1, 50 HP)
//
//  Two pieces:
//
//   1. Passive (in Support Zone): "Whenever you sacrifice a Creature
//      you control, EXCEPT with this Creature's effect, you may openly
//      add a 'Fireball' Spell from deck or discard pile to your hand."
//      The except-clause prevents the active mode (which spends a
//      Fireball) from immediately refilling it — we skip when the
//      sacrifice's source is a Friendly Fireballer effect.
//
//   2. Active (creatureEffect): "You may once per turn sacrifice a
//      Creature you control that was not summoned this turn to have
//      this Creature perform a 'Fireball' Spell from your hand as an
//      additional Action, ignoring its level, but if you do, DELETE
//      that 'Fireball' Spell."
//      Als Ruling (Al 26.10.): erst das Fireball-Ziel wählen und bestätigen, DANN Opfer und Fireball gemeinsam committen (Opfer bezahlt, Fireball
//      gelöscht); Abbruch irgendwo davor verbraucht nichts (`nachZielwahl` an Fireballs `promptMultiTarget`).
//      The sub-cast uses the canonical `runHooks('onPlay')` path
//      (Timeless King Zi / Chaos Magic), which bypasses
//      `validateActionPlay` → level & school requirements ignored.
//      The performed Fireball goes to the DELETED pile, not the
//      discard pile — that closes the tutor⇄perform recursion loop,
//      since the passive can only pull a Fireball back from deck or
//      discard. Disposal follows the engine's hand→deleted contract:
//      `_handCardPileOwner` routing for stolen copies, a
//      `beforeDelete` rescue gate, a zone-anchored flight whose pile
//      push is deferred until the flight lands, and an `onDelete`
//      hook fire for pile-resident listeners.
// ═══════════════════════════════════════════

const { chaorcSacrificeFilter, chaorcFreshSacCandidates, isOwnSacrifice } = require('./_chaorcs-shared');

const CARD_NAME = 'Chaorc Friendly Fireballer';
const FIREBALL = 'Fireball';

/** Available "Fireball" copies in the controller's deck + discard. */
function fireballSources(engine, pi) {
  const ps = engine.gs.players[pi];
  const out = [];
  // Z6 (A06-09): nur Stapel, aus denen die Karte AUF DIE HAND darf - Stapel-Sperre (Knight of Kings [B]), Stab-Sperre
  // und Such-/Hand-Sperre schliessen ihn aus (sonst bote das Angebot eine Karte an, die nicht kommt).
  const frei = (pile) => engine.pileOutAllowed(pi, pile, { sourceOwner: pi })
    && !engine._isSearchBlocked(pi, {}, pile)
    && !(pile === 'discard' && engine.isDiscardOutHardLocked(pi));
  if ((ps?.mainDeck || []).includes(FIREBALL) && frei('deck')) out.push('deck');
  if ((ps?.discardPile || []).includes(FIREBALL) && frei('discard')) out.push('discard');
  return out;
}

// ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): „ignoring its level" erlässt nur die Stufe — die Sperren des Fireballs selbst (Divine Gift of Creation, Rioting Village,
// Silence, Trial of Coolness …) und Duigno/Mission („as an additional Action") gelten wie beim Handspiel. Die Kreatur wirkt, nicht der Held (`kreatur`).
function fireballErlaubt(engine, pi, inst) {
  if (!inst) return true;
  return engine.effektGussErlaubt(pi, inst.heroIdx, FIREBALL, { heroOwner: engine.physicalSide(inst), kreatur: true, alsZusatzaktion: true });
}

/** „Whenever you sacrifice a Creature you control …, you may openly add a "Fireball" Spell from your deck or discard pile to your hand." */
async function fireballHolen(ctx, pi) {
  if (ctx.card.zone !== 'support') return;
  const engine = ctx._engine;
  const gs = engine.gs;
  const ps = gs.players[pi];
  const sources = fireballSources(engine, pi);
  if (sources.length === 0) return;

  // EIN Picker für alle Quellen (CARD_API „Mehrere Quellen = ein Picker"): je Pile, das eine „Fireball" hält, ein Eintrag mit seinem Herkunfts-Label (DECK / DISCARD) —
  // die Wahl der Karte ist die Wahl der Quelle. Die Galerie ist zugleich das Opt-in (Abbrechen = nicht hinzufügen), kein getrenntes Bestätigen.
  const pick = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    cards: sources.map(s => ({ name: FIREBALL, source: s })),
    title: CARD_NAME,
    description: 'Openly add a "Fireball" to your hand from your deck or discard pile?',
    confirmLabel: '🔥 Add!',
    cancellable: true,
    // Such-Template (`_search-shared.js`): Hand-Suche kennzeichnen. `fireballSources` hat jeden Stapel einzeln auf Such-/Stapel-Sperren geprüft — die Einträge sind also schon frei;
    // `searchPile` nennt bei zwei Quellen das Deck, bei einer diese eine.
    searchToHand: true, searchPile: sources.length === 1 ? sources[0] : 'deck',
  });
  if (!pick || pick.cancelled || !pick.cardName) return;
  const from = sources.includes(pick.source) ? pick.source : sources[0];   // fehlt `source` (Automat): die erste Quelle (Deck vor Ablage)

  const pile = from === 'deck' ? ps.mainDeck : ps.discardPile;
  const idx = (pile || []).indexOf(FIREBALL);
  if (idx < 0) return;

  if (from === 'deck') {
    // Krates, the Smartass & Co.: Suche des Gegners umgebaut → Karten bereits verteilt
    // („a Fireball" ist namensgebunden: es gibt nur diese eine Karte).
    if (await engine.interceptDeckSearch(pi, FIREBALL, {
      source: CARD_NAME, searchSpec: { label: FIREBALL, filter: (cd, n) => n === FIREBALL },
    })) {
      engine.shuffleDeck(pi);
      engine.log('friendly_fireballer_tutor', { player: ps.username, from, krates: true });
      engine.sync();
      return;
    }
    // Deck search reveal — the card flies in from the deck pile.
    if (!(await engine.takeFromPile(ps, 'deck', FIREBALL, { source: CARD_NAME, toHand: true }))) return;   // Z6 (A06-09): Stapel-Schicht statt Splice
    await engine.handZugang(ps, FIREBALL, { von: 'deck', source: CARD_NAME });   // meldet `onCardAddedToHand`
    engine.shuffleDeck(pi);
    engine._broadcastEvent('deck_search_add', { cardName: FIREBALL, playerIdx: pi });
  } else {
    // From the DISCARD pile — fly the card in from there, not the
    // deck. Broadcast BEFORE the splice so the client pins the
    // flight's source rect to the discard pile and projects the
    // landing hand slot (Cybug fuel-recovery pattern).
    const toHandIdx = ps.hand.length;
    engine._broadcastEvent('play_pile_transfer', {
      owner: pi, cardName: FIREBALL,
      from: 'discard', to: 'hand',
      toHandIdx, finalHandSize: toHandIdx + 1,
    });
    if (!(await engine.takeFromPile(ps, 'discard', FIREBALL, { source: CARD_NAME, toHand: true }))) return;   // Z6 (A06-09): Stab-/Eye-/Stapel-Sperre
    await engine.handZugang(ps, FIREBALL, { von: 'ablage', source: CARD_NAME });   // meldet „added from your discard pile"
  }
  engine.log('friendly_fireballer_tutor', { player: ps.username, from });
  engine.sync();
  await engine._delay(300);
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;
    // Need a Fireball in hand to perform, and a legal Chaorc sacrifice.
    if (!engine.handUndVorratListe(pi).includes(FIREBALL)) return false;
    if (!fireballErlaubt(engine, pi, ctx.card)) return false;
    return chaorcFreshSacCandidates(engine, pi, ctx.card.id).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;
    if (!ps || !engine.handUndVorratListe(pi).includes(FIREBALL)) return false;
    if (!fireballErlaubt(engine, pi, ctx.card)) return false;

    // ★ Als Ruling (Al 26.10.): „Ja, zuerst Ziel wählen, Commit soll Opfer und Feuerball gleichzeitig committen." — erst Fireball-Ziel(e) wählen und bestätigen
    // (abbrechbar), DANN das Opfer bezahlen (`nachZielwahl`, Fireballs `promptMultiTarget`) und den Fireball wirken/löschen. Ein Abbruch irgendwo davor
    // (Zielwahl oder Opferwahl) verbraucht nichts: kein Opfer, der Fireball bleibt auf der Hand, die Einmal-Sperre bleibt frei.
    // Reuse the existing tracked hand instance (hand cards are tracked).
    // Crucially, KEEP the Fireball in hand (don't splice it yet) so it
    // stays visible while the player picks targets — it only flies to
    // the discard pile once it actually resolves (below). Splicing it
    // up-front made the card vanish the instant the effect activated.
    const _quelle = engine._rxQuelleFuer(ps, FIREBALL);   // dieselbe Kopie, die danach die Hand verlässt (eigene ↔ gestohlene)
    let subInst = _quelle && !_quelle.ausVorrat ? engine._findHandInstanceAt(pi, _quelle.idx) : null;
    const subNeu = !subInst;
    if (!subInst) subInst = engine._trackCard(FIREBALL, pi, 'hand', -1, -1);

    // Stamp THIS Creature's board position onto the sub-instance for the
    // cast so Fireball originates its projectiles from the Fireballer
    // itself: it reads the source Hero column from `ctx.cardHeroIdx`
    // (= instance heroIdx) and the source slot from `ctx.card.zoneSlot`.
    // A hand instance carries heroIdx/zoneSlot -1 (no on-board origin),
    // so the projectiles wouldn't fly. Wird die Ausführung abgebrochen, stellt der
    // Abbruchzweig die alten Werte wieder her (die Handkarte bleibt unverändert).
    const alteLage = { heroIdx: subInst.heroIdx, zoneSlot: subInst.zoneSlot };
    subInst.heroIdx = heroIdx;
    subInst.zoneSlot = ctx.card.zoneSlot;

    // ── Kosten nach der bestätigten Zielwahl: das Opfer (not summoned this turn; Cannon Fodder exception via the shared filter). ──
    let bezahlt = false;
    let kettenNegiert = false;   // der performte Fireball wurde in der Kette negiert (Silence …)
    const nachZielwahl = async () => {
      const paid = await engine.resolveSacrificeCost(ctx, {
        minCount: 1,
        maxCount: 1,
        title: `${CARD_NAME} — Sacrifice`,
        description: 'Sacrifice 1 of your Creatures (not summoned this turn) to perform a Fireball, ignoring its level. The Fireball is deleted afterwards.',
        confirmLabel: '🗡️ Sacrifice!',
        confirmClass: 'btn-danger',
        cancellable: true,
        filter: chaorcSacrificeFilter(engine),
      });
      if (!paid) return false;                 // Abbruch der Opferwahl: nichts bezahlt
      bezahlt = true;
      // ★ Spielgestalter-Entscheidung 17.11.2026 („performs" = „plays", `engine.performKettenfenster`): der performte Fireball öffnet dasselbe Kettenfenster wie ein normal gespielter (Silence, The Master's
      // Plan [aus der Hand], …) — NACH der bezahlten Wahl (Opfer), vor seiner Wirkung. Wirker ist die KREATUR (`trotzStatus`). Negiert: der Fireball wirkt nicht (die Rückgabe `false` beendet die Zielwahl
      // ohne Ziele), das Opfer bleibt bezahlt und der Fireball wird wie sonst gelöscht („if you do, delete that Fireball").
      const _pk = await engine.performKettenfenster({ cardName: FIREBALL, pi, heroIdx, heroOwner: pi, ausHand: true, trotzStatus: true, kreaturWirkt: true });
      if (_pk.negated) { kettenNegiert = true; return false; }
      // A Fireball could in theory have left the hand during the
      // sacrifice's reaction window — dann ist das Opfer bezahlt, der Fireball aber nicht mehr zu wirken.
      return engine.handUndVorratListe(pi).includes(FIREBALL);
    };

    // ── Perform the Fireball from hand, ignoring its level. ──
    const rahmen = engine.innererGuss(pi, FIREBALL, { aufHand: true, ausVorrat: !!_quelle?.ausVorrat, platz: _quelle?.ausVorrat ? null : _quelle?.idx ?? null });   // Wirker ist die Creature (kein `heroIdx`)
    const protokollZurueck = engine.eigenesZielprotokoll(FIREBALL);
    delete gs._spellCancelled;
    const cardDB = engine._getCardDB();
    // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung des performten Fireballs JETZT; nicht gemeldet (Abbruch) → zurück.
    const _ladung = engine.zusatzaktionVorbuchen(pi);
    try {
      await engine.runHooks('onPlay', {
        _onlyCard: subInst, playedCard: subInst,
        cardName: FIREBALL, zone: 'hand', heroIdx,
        _skipReactionCheck: true,
        // Kein `_forcePerform` mehr: bis zur Bestätigung (und der Opferwahl) ist die Zielwahl abbrechbar.
        _nachZielwahl: nachZielwahl,
      });
      if (bezahlt && engine.handUndVorratListe(pi).includes(FIREBALL)) {
        const uniqueTargets = [];
        const seenIds = new Set();
        for (const t of (gs._spellDamageLog || [])) {
          if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
        }
        if (!kettenNegiert && !gs._spellNegatedByEffect) await engine.runHooks('afterSpellResolved', {
          spellName: FIREBALL, spellCardData: cardDB[FIREBALL],
          heroIdx: -1, casterIdx: pi, damageTargets: uniqueTargets,   // die CREATURE wirkt ihn: kein „when this Hero uses a Spell"
          isSecondCast: false, _skipReactionCheck: true,
        });
        // v1364: „as an additional Action" — als ausgefuehrte Aktion melden (auch der in der Kette negierte Fireball ist gespielt).
        if (!gs._spellCancelled || kettenNegiert) {
          await engine.zaehleAlsArt('spell', { pi, heroIdx: -1, name: FIREBALL, karte: true });   // W36a (Al): der Fireball zaehlt als gespielter Spell
          await engine.meldeGussAlsAktion(pi, heroIdx, FIREBALL, { kreatur: ctx.card, ladung: _ladung });   // die CREATURE wirkt ihn, keine Action ihres Heroes
        }
      }
    } catch (err) {
      console.error(`[${CARD_NAME}] sub-Fireball error:`, err?.message || err);
    }
    const { aufsBrett: placedOnBoard, platz: _platz } = rahmen.ende();
    engine.zusatzaktionErstatten(_ladung);   // nicht gemeldet: die Mission-Ladung zurück (No-op nach der Meldung)
    if (!bezahlt) {
      // Abbruch (Zielwahl oder Opferwahl) bzw. kein Ziel: NICHTS verbraucht — Fireball bleibt auf der Hand, kein Opfer, Einmal-Sperre bleibt frei (`return false`).
      subInst.heroIdx = alteLage.heroIdx;
      subInst.zoneSlot = alteLage.zoneSlot;
      if (subNeu) engine._untrackCard(subInst.id);
      protokollZurueck();
      delete gs._spellCancelled;
      engine.sync();
      return false;
    }
    // Der Fireball verschwand während des Opfer-Fensters aus der Hand: Opfer bezahlt, nichts mehr zu wirken.
    if (!engine.handUndVorratListe(pi).includes(FIREBALL)) {
      protokollZurueck(); delete gs._spellCancelled;
      engine.sync();
      return true;
    }
    protokollZurueck();
    delete gs._spellCancelled;

    // The Fireball is forced (no opt-out once the sacrifice is paid), so
    // after the perform it always leaves the hand — and per the card
    // text it is DELETED, not discarded.
    // (Fireball never places itself on the board, but guard anyway.)
    if (!placedOnBoard) {
      // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): der Fireball kann aus der Hand ODER dem Vorrat kommen.
      const fireQuelle = _platz >= 0 ? { liste: ps.hand, ausVorrat: false, idx: _platz } : engine._rxQuelleFuer(ps, FIREBALL);
      const finalHandIdx = fireQuelle ? fireQuelle.idx : -1;
      if (finalHandIdx >= 0) {
        // Stolen copies land in their ORIGINAL owner's deleted pile —
        // the engine's hand→pile routing contract. Resolved BEFORE the
        // splice / re-home, since the helper looks up a hand instance.
        const pileOwner = fireQuelle.ausVorrat ? pi : engine._handCardPileOwner(pi, FIREBALL, finalHandIdx);
        const pilePs = gs.players[pileOwner] || ps;

        // Splice first, then the rescue gate — the engine's own delete
        // paths (actionPromptForceDiscard, enforceHandLimit) do it in
        // this order: the card leaves the hand either way (it WAS
        // performed), a rescue only cancels the deleted-pile landing.
        if (fireQuelle.ausVorrat) engine._rxAbgang(ps, fireQuelle); else engine.takeFromPileSync(ps, 'hand', finalHandIdx);   // Vorrat: die Vorrats-Instanz wird abgeraeumt, die Unter-Instanz `subInst` bleibt
        if (pileOwner !== pi) engine._nimmFremdAbgang(pi, FIREBALL);
        engine.notePlayedFromHand(pi);   // „the second card you play from your hand" (Ancestral)

        const rescued = await engine._tryBeforeDelete(FIREBALL, pi, {
          fromZone: 'hand', fromInstance: subInst, source: CARD_NAME,
        });

        if (rescued) {
          // A rescuer (Cute Hydra & co.) claimed the card and made its
          // own arrangements — no pile push, no flight, no onDelete.
          engine._untrackCard(subInst.id);
          engine.log('delete_rescued', {
            player: ps.username, card: FIREBALL, source: CARD_NAME,
          });
        } else {
          // Broadcast BEFORE any sync so the client still finds the
          // hand slot and pins the flight's source rect to it.
          engine._broadcastEvent('play_pile_transfer', {
            owner: pi, cardName: FIREBALL,
            from: fireQuelle.ausVorrat ? 'creation' : 'hand', to: 'deleted', fromHandIdx: finalHandIdx,
            ...(pileOwner !== pi ? { fromOwner: pi, toOwner: pileOwner } : {}),
          });
          // Re-home the instance instead of untracking it: cards that
          // listen from the deleted pile (`activeIn: ['deleted']`)
          // need a tracked inst there. Clear the board coordinates we
          // stamped on above for the projectile origin, or the card
          // lingers as a board-anchored deleted inst.
          subInst.zone = 'deleted';
          subInst.owner = pileOwner;
          subInst.heroIdx = -1;
          subInst.zoneSlot = -1;
          // Hand shrinks now (flight overlay takes over), pile push is
          // DEFERRED until the flight lands — there is no client-side
          // "hide pile card until it arrives" for pile destinations, so
          // an immediate push pops the card into the deleted pile at
          // flight START (same rationale as the engine's
          // `routeNegatedInitialCard`).
          engine.sync();
          await engine._delay(650);
          engine.legeInStapel(pilePs, 'deleted', FIREBALL, { still: true });
          engine.log('card_deleted', {
            player: ps.username, card: FIREBALL, source: CARD_NAME,
          });
          await engine.runHooks('onDelete', {
            playerIdx: pi, card: subInst, cardName: FIREBALL,
            discardedCardName: FIREBALL, discardedInstId: subInst.id,
            _fromHand: true, _skipReactionCheck: true,
          });
        }
      }
    }
    engine.log('friendly_fireballer_perform', { player: ps.username });
    engine.sync();
    return true;
  },

  hooks: {
    onCreatureSacrificed: async (ctx) => {
      // Passive tutor — board only.
      if (ctx.cardZone !== 'support') return;
      const engine = ctx._engine;
      const pi = ctx.cardController ?? ctx.cardOwner;
      if (!isOwnSacrifice(ctx, pi)) return;
      // "except with this Creature's effect" — a sacrifice paid by a
      // Friendly Fireballer's own active effect doesn't refill a
      // Fireball (anti-loop). Other sources (Calamitusk, Pyre Grill
      // Master, another Chaorc) all qualify.
      if (ctx.source?.name === CARD_NAME && (ctx.source.instId == null || ctx.source.instId === ctx.card.id)) return;   // eine zweite Kopie darf reagieren
      await engine.nachOpfer(ctx.creature, () => fireballHolen(ctx, pi));   // erst wenn das Opfer wirklich weg ist — ein gerettetes löst nichts aus
    },
  },

  cpuMeta: {
    onDeathBenefit: 6,
    // Profits from your sacrifices — adds a "Fireball" to hand whenever
    // you sacrifice your own Creature — so the CPU should value
    // sacrifices happening more highly while it's on the board.
    chainSource: {
      isArmed: (engine, inst) => inst.zone === 'support',
      triggersOn: (engine, tributeInst, sourceInst) =>
        tributeInst.id !== sourceInst.id
        && (tributeInst.controller ?? tributeInst.owner) === (sourceInst.controller ?? sourceInst.owner),
      valuePerTrigger: 15,
    },
  },
};
