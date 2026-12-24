// ═══════════════════════════════════════════
//  CARD EFFECT: "Staff of the Teleporter"
//  Artifact (Normal, Cost 4)
//
//  Shuffle any number of cards from your hand
//  into your deck and draw the same number of
//  cards. If you shuffle your entire hand, draw
//  that number +1 instead. You cannot draw
//  cards or move any cards out of your discard
//  pile for the rest of the turn.
//
//  Picker: in-hand click-to-mark via the
//  `handPick` prompt — same UX Leadership uses.
//  `eligibleIndices` excludes the resolving
//  staff's own slot so the player can't include
//  it in the shuffle (the server's post-resolve
//  splice routes it to discard cleanly).
//
//  Sequencing:
//    1. handPick prompt with minSelect: 0
//       (true "any number"), max = number of
//       eligible hand cards, cancellable.
//       Cancellation refunds the gold cost via
//       the standard `{ cancelled: true }` path.
//    2. actionMulliganCards routes the picked
//       cards back to their original owners'
//       decks (potions → potionDeck, others →
//       mainDeck, stolen cards → opponent's
//       deck) and shuffles. Returns potionCount
//       so we can split the redraw between
//       pools the same way Leadership does.
//    3. Draw `count` (or `count + 1` if the
//       full non-staff hand was committed)
//       BEFORE setting `handLocked` — the
//       engine's actionDrawCards short-circuit
//       on `handLocked` would otherwise eat
//       this staff's own draws.
//    4. Apply handLocked + _discardLockedTurn.
//       Engine helpers (actionRecycleCards /
//       addCardFromDiscardToHand /
//       actionPlaceCreature{source:'discard'})
//       enforce the discard-out lock.
// ═══════════════════════════════════════════

const CARD_NAME = 'Staff of the Teleporter';

module.exports = {
  // R02-10: mischt Handkarten ins Deck — Erkennung fuer „No Retreat!" und
  // Distracting Crystal.
  shufflesFromHandOrDiscardIntoDeck: true,

  // Hand-lock greys-out: when the controller is hand-locked, the staff's
  // own draws would silently fizzle and the player would be 4 gold poorer
  // for nothing. Tagging this opts into the standard 🚫-and-dim treatment
  // (server.js builds `handLockBlockedCards`, app-board.jsx renders the
  // overlay). The loader's auto-tagger missed it because the header
  // comment mentions `actionPlaceCreature` — a NON_DRAW substring match.
  // D1 (Antwort von Al): Mischeffekt (Mischen ist eigenstaendig) - unter Zieh-/Hand-Sperre BLEIBT der Stab aktivierbar, nur der Nachzug
  // entfaellt. Das fruehere `blockedByHandLock` ist deshalb ausdruecklich AUS (`false` schlaegt den Auto-Tagger des Loaders).
  blockedByHandLock: false,
  // KI: wie bisher "immer spielen" (frueher ueber das Flag), aber nicht unter der Sperre, wo der Nachzug entfaellt.
  cpuMeta: { alwaysCommit: (engine, pi) => !(engine.gs.players[pi]?.handLocked || engine.gs.players[pi]?.drawLocked) },

  canActivate(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // Distracting Crystal fuer JEDEN Weg (auch Leih-/Kopierwege wie Skeleton Wizard, Dajan, Tuscan Mystic, die nur diese Bedingung lesen).
    if (engine && require('./_crystals-shared').shuffleIntoDeckBlocked(engine, pi)) return false;
    return true;
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // ── Locate the resolving staff copy in hand (server's
    //    getResolvingHandIndex bookkeeping). _resolvingCard.nth is the
    //    1-based index of the activating copy.
    const resolvingNth = ps._resolvingCard?.nth || 1;
    let nameCount = 0, staffIdx = -1;
    for (let i = 0; i < ps.hand.length && !ps._resolvingCard?.fromCreation; i++) {   // aus Crestinas Vorrat gespielt: jede Handkarte ist eine andere
      if (ps.hand[i] === CARD_NAME) {
        nameCount++;
        if (nameCount === resolvingNth) { staffIdx = i; break; }
      }
    }

    // ── Eligible indices: every hand slot EXCEPT the resolving staff
    //    itself. Empty hand (or hand of just the staff) → no shuffle
    //    options, but the player can still confirm with 0 picks (which
    //    triggers the "shuffled the entire hand = 0 cards = +1 bonus"
    //    edge of the rules text — a free draw for 4 gold + lock).
    const eligibleIndices = [];
    for (let i = 0; i < ps.hand.length; i++) {
      if (i === staffIdx) continue;
      eligibleIndices.push(i);
    }

    // Warnungsprinzip (D1): unter Hand-/Zieh-Sperre bleibt der Stab aktivierbar, nur das Nachziehen entfaellt — der Hinweis sagt es vorher.
    const ziehGesperrt = require('./_draw-block-shared').drawBlockedFor(engine, pi);
    const result = await engine.promptGeneric(pi, {
      type: 'handPick',
      title: CARD_NAME,
      description: 'Click cards in your hand to mark them. They will be shuffled into your deck and you will draw the same number — +1 if you commit your entire hand.'
        + (ziehGesperrt ? ' You cannot draw cards right now, so nothing will replace the shuffled cards.' : ''),
      eligibleIndices,
      maxSelect: eligibleIndices.length,
      minSelect: 0,
      confirmLabel: '🌀 Teleport!',
      cancellable: true,
    });

    if (!result || result.cancelled) return { cancelled: true };

    // selectedCards is `[{ handIndex, cardName }, ...]` per the
    // handPick prompt contract. Defensive validation: drop any entries
    // that don't reference an eligible slot (a desynced client could
    // send phantom indices).
    const eligibleSet = new Set(eligibleIndices);
    let selected = (result.selectedCards || [])
      .filter(s => Number.isInteger(s?.handIndex) && eligibleSet.has(s.handIndex));

    // Welle 12 (Q92, Al): Item-Lock-Kosten (falls vorgemerkt) NACH dem Commit (bestätigte Handwahl), VOR dem Zurückmischen. Die Kostenlöschung
    // verschiebt die Handindizes: die gewählten Karten werden per Name neu zugeordnet (traf die Kostenwahl eine gewählte Karte, fällt sie weg),
    // die wählbaren Plätze neu gebildet.
    if (engine.gs._itemLockOffen?.pi === pi) {
      const gemerkt = selected.map(s => ps.hand[s.handIndex]);
      await engine.itemLockFordern(pi);
      eligibleIndices.length = 0;
      for (let i = 0; i < ps.hand.length; i++) if (!engine._istAufloesendeHandkarte(ps, i, false)) eligibleIndices.push(i);
      const benutzt = new Set();
      selected = gemerkt.map(n => {
        const i = ps.hand.findIndex((c, j) => c === n && !benutzt.has(j) && !engine._istAufloesendeHandkarte(ps, j, false));
        if (i >= 0) benutzt.add(i);
        return i >= 0 ? { handIndex: i, cardName: n } : null;
      }).filter(Boolean);
    }

    const count = selected.length;
    // Spielgestalter-Entscheidung 17.11.2026: liegt ausser dem Stab nichts auf der Hand, gelten 0 Karten als GANZE Hand — wer dann ohne Wahl
    // bestaetigt, zieht 1 Karte (+1-Bonus). Frueher verlangte die Pruefung `eligibleIndices.length > 0`, der Bonus entfiel bei leerer Rest-Hand.
    const isAllHand = count === eligibleIndices.length;

    // Sort by descending hand index — actionMulliganCards iterates by
    // name and re-resolves the index each iteration, so technically
    // ordering only matters for log readability. Match Leadership's
    // convention.
    const selectedSorted = [...selected].sort((a, b) => b.handIndex - a.handIndex);
    const cardNamesToReturn = selectedSorted.map(s => s.cardName);

    let potionCount = 0;
    let totalReturned = 0;
    // „You cannot draw cards … for the rest of the turn": die Sperre gilt schon, während die Karten zurückgemischt werden (Spielgestalter 22.12.2026) — Zieh-Boni aufs Zurückmischen
    // (Hatusbal) fallen aus. Nur das eigene Nachziehen des Stabs liegt noch davor.
    const vorherGesperrt = ps.drawLocked;
    ps.drawLocked = true;
    if (cardNamesToReturn.length > 0) {
      const mulliganResult = await engine.actionMulliganCards(pi, cardNamesToReturn, selectedSorted.map(s => s.handIndex));
      potionCount = mulliganResult.potionCount || 0;
      totalReturned = mulliganResult.totalReturned || 0;
    }

    ps.drawLocked = vorherGesperrt;

    // Bonus +1 always lands on the main-deck pool (same as Leadership
    // Lv3's bonus draw — there's no rules basis for routing it
    // specifically to the potion deck).
    const bonusDraw = isAllHand ? 1 : 0;
    // ★ Als Regel (17.8.): "the same number" meint ALLE
    // zurueckgemischten Karten — auch gestohlene, die ins
    // GEGNER-Deck gingen. `totalReturned` zaehlt beide Decks;
    // die frueher benutzte Auswahlmenge haette bei einem
    // fehlgeschlagenen Rueckweg zu viel gezogen.
    const mainToDraw = (totalReturned - potionCount) + bonusDraw;

    // Potions in / potions out (wie Leadership): der Potion-Anteil kommt ueber den normalen Ziehweg (Sperren, Mystic/Stone, onDraw),
    // Tuscan Artist sieht die Gesamtzahl.
    await engine.actionDrawMainAndPotion(pi, mainToDraw, potionCount, { source: CARD_NAME });

    // Locks land AFTER our own draws complete.
    // W16e (F03-18, Al Welle 3: "Staebe sperren nur das Ziehen"): reiner Zieh-Lock wie The Sacred Jewel (Suchen/Hinzufuegen bleibt erlaubt);
    // das Verbot, Karten aus der Ablage zu bewegen, traegt `_discardLockedTurn` (+ die Stab-Marke `_discardLockHard`).
    ps.drawLocked = true;
    ps._discardLockedTurn = gs.turn;
    ps._discardLockHard = gs.turn;   // Marke "Stab-Sperre" (nur Meditation unterscheidet sie von der Sperre des Eye of Ren; beide sind hart, `isDiscardOutHardLocked`)

    engine.log('staff_of_the_teleporter', {
      player: ps.username,
      shuffled: count,
      drawn: mainToDraw + potionCount,
      bonus: bonusDraw,
    });
    engine.sync();
    return true;
  },
};
