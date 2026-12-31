// ═══════════════════════════════════════════
//  CARD EFFECT: "Infiltration"
//  Ability — Free activation (Main Phase)
//
//  Lv1: Add the top card of opponent's deck to
//       your hand. Opponent draws 1 card.
//  Lv2: Look at top 3 of opponent's deck, choose
//       1 to add to your hand. Place the other 2
//       at the bottom of their deck in any order.
//       Opponent draws 1 card.
//  Lv3: Same as Lv2, but opponent does NOT draw.
//
//  Standard free-ability HOPT covers shared lock
//  (all Infiltration copies share one name).
// ═══════════════════════════════════════════

const CARD_NAME = 'Infiltration';
const { takeTopFromOpponentDeck, flugDeckZuHand } = require('./_opponent-deck-shared');

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  // BORIS-SPERRE (Klausel 1): nimmt die oberste Karte des Gegnerdecks auf die eigene Hand.
  // Bei wirksamem Boris beim Gegner nicht aktivierbar.
  stealsOpponentCards: true,

  activeIn: ['ability'],
  freeActivation: true,

  /**
   * Gate: opp must have at least 1 card in their deck and our hand
   * must not be locked. Lv2/3 prefer ≥3 in opp's deck but degrade
   * gracefully to whatever they have.
   */
  canFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const hero = gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];   // Styx 28.9.: Brettseite
    if (!hero?.name || hero.hp <= 0) return false;
    const ps = gs.players[pi];
    if (!ps || ps.handLocked) return false;
    const oi = engine.opponentOf(pi);
    // Turn-1 protection: peeking / taking from a shielded opp's deck
    // is blocked. Same rule applies in onFreeActivate as a defensive
    // re-check in case the activation reached the engine despite the
    // greyed-out UI.
    // ★ Spielgestalter-Entscheidung 16.11.2026: ÜBERHOLT — auch gegen den Erste-Runden-Geschuetzten aktivierbar (onFreeActivate: Einsatz verbraucht, Wirkung verpufft).
    if (engine.cpuMeidetErsteRunde(pi)) return false;   // CPU (Spielgestalter-Entscheidung 16.11.2026): der Mensch darf die nutzlose Aktivierung gegen den Erste-Runden-Geschuetzten wählen, die CPU nicht
    const ops = gs.players[oi];
    if (!ops || (ops.mainDeck || []).length === 0) return false;
    return true;
  },

  async onFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    const hero = gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];   // Styx 28.9.: Brettseite
    if (!hero?.name) return false;
    const oi = engine.opponentOf(pi);
    if (gs.firstTurnProtectedPlayer === oi) { engine.log('infiltration_fizzle', { player: ps.username, reason: 'first-turn protection' }); engine.sync(); return true; }   // Spielgestalter-Entscheidung 16.11.2026: verpufft (Einsatz verbraucht)
    const ops = gs.players[oi];
    if (!ops || (ops.mainDeck || []).length === 0) return false;
    // Balloons: Infiltration greift in das Deck des Gegners — der Spieler kann gegen diese Ability geschützt sein (Einsatz verbraucht, Wirkung entfällt).
    if (await engine.spielerBetroffenFenster(oi)) { engine.log('infiltration_fizzle', { player: ps.username, reason: 'player_unaffected' }); engine.sync(); return true; }
    // Boris (Spielgestalter 22.12.2026): kein Zug aus seinem Deck — meist schon an der Aktivierung gesperrt (`stealsOpponentCards`), hier für Wege, die daran vorbeigehen.
    if (engine.borisHidesOpponentSide(pi)) {
      await engine.borisGreiftEin(pi, { art: 'hand', quelle: CARD_NAME });
      engine.log('infiltration_fizzle', { player: ps.username, reason: 'boris' }); engine.sync(); return true;
    }

    if (level >= 2) return _activateLv2or3(engine, gs, pi, oi, ps, ops, level);
    return _activateLv1(engine, gs, pi, oi, ps, ops);
  },
};


// ═══════════════════════════════════════════
//  LEVEL 1: take top card of opp's deck
// ═══════════════════════════════════════════

async function _activateLv1(engine, gs, pi, oi, ps, ops) {
  // ★ v1106: derselbe Weg, den jetzt auch „Love Shot" geht — Flug,
  // Zustand, Herkunftsmarke, einseitiges Aufdecken UND der
  // `onCardTakenFromOpponent`-Hook, an dem Lilly haengt. Der Block
  // stand frueher hier ausgeschrieben; als die zweite Karte ihn
  // brauchte, war eine Kopie die naheliegende und falsche Antwort.
  const out = {};
  const cardName = await takeTopFromOpponentDeck(engine, pi, { source: 'Infiltration', out });
  if (!cardName) return false;
  engine.log('infiltration_take', { player: ps.username, card: cardName, level: 1, _geheim: ['card'] });

  // „If you do, your opponent draws 1 card": nicht, wenn Vampire on Fire die Karte gelöscht hat.
  if (out.genommen !== false) await engine.actionDrawCards(oi, 1);

  engine.sync();
  return true;
}

// ═══════════════════════════════════════════
//  LEVEL 2 / 3: peek top 3, pick 1, bottom the others
// ═══════════════════════════════════════════

async function _activateLv2or3(engine, gs, pi, oi, ps, ops, level) {
  const peekCount = Math.min(3, ops.mainDeck.length);
  if (peekCount === 0) return false;
  // Top of deck is `mainDeck[0]` (shift() pulls the top), so the
  // peeked slice is in top-first order.
  const peeked = ops.mainDeck.slice(0, peekCount);

  // Gallery picker. Cancellable: false — by activating Infiltration
  // the player has already committed to taking one of the peeked
  // cards. The free-ability HOPT only stamps if we return truthy,
  // so a stuck prompt would still refund — but conceptually no
  // backout once you've seen the cards.
  const choice = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    cards: peeked.map(name => ({ name, source: 'deck' })),
    stapelFrei: true,   // Stapel des Gegners bzw. keine Bewegung: Knight of Kings [B] sperrt das nicht
    title: CARD_NAME,
    description: `Choose 1 card from the top ${peekCount} of ${ops.username}'s deck. The rest go to the bottom of their deck.`,
    confirmLabel: '🎯 Take',
    confirmClass: 'btn-info',
    cancellable: false, _privat: true,   // der Bestohlene sieht seine obersten Karten nicht
  });
  if (!choice?.cardName) return false;
  const pickedName = choice.cardName;
  const pickedIdx = peeked.indexOf(pickedName);
  if (pickedIdx < 0) return false;

  // Broadcast the picked card's flight from opp's deck → our hand
  // FIRST — same rationale as Lv1. Without it, any chained Lilly
  // draw lumps with the steal under the diff-detector and both
  // cards animate from our deck.
  flugDeckZuHand(engine, pi, {
    fromOwner: oi, toOwner: pi, cardName: pickedName, from: 'deck', to: 'hand',
    // Target slot the new card will land in — see Lv1 for the same
    // rationale (broadcast precedes the push, so the slot at this
    // index doesn't exist yet; the resolver projects "right of last
    // slot").
    toHandIdx: ps.hand.length,
  });
  await engine._delay(700);

  // Strip the peekCount cards off the top, then re-bottom the un-picked ones.
  if ((await engine.takeTop(ops, peekCount, { source: CARD_NAME })).length !== peekCount) return;   // v820: Stapel-Schicht
  // „in any order": bleiben 2+ Karten uebrig, ordnet der Spieler sie in EINEM Scry-Dialog (`promptDeckReorder`); die
  // erste Karte liegt am dichtesten am Rest des Decks. Die Karten sind dem Gegner unbekannt — Fluege nur fuer den Spieler.
  const uebrig = peeked.filter((_, i) => i !== pickedIdx);
  const { top: unten } = await engine.promptDeckReorder(pi, oi, uebrig, {
    title: CARD_NAME,
    description: `Drag the remaining ${uebrig.length} cards into the order you want to place them at the BOTTOM of ${ops.username}'s deck. Position 1 sits closest to the rest of their deck.`,
  });
  engine.legeInStapel(ops, 'deck', unten, { still: true });   // unten anlegen, in der gewählten Reihenfolge

  // Add the picked card to our hand.
  const genommen = await engine.handZugang(ps, pickedName, { von: 'fremdesDeck', source: CARD_NAME });   // v1396: aus dem GEGNERISCHEN Deck — keine Suche, nicht „from your deck“ (Als Ruling 25.9.)
  if (genommen) engine._tagHandCardOrigin(pi, pickedName, oi);   // v693: kehrt zum Besitzer zurueck
  engine.log('infiltration_take', { player: ps.username, card: pickedName, level, _geheim: ['card'] });

  // Reveal to OUR side only — same rationale as Lv1.
  const mySid = ps.socketId;
  if (mySid && engine.io) engine.io.to(mySid).emit('card_reveal', { cardName: pickedName });

  // Fire the steal hook so Lilly et al. can react.
  if (genommen) await engine.runHooks('onCardTakenFromOpponent', {   // null: Vampire on Fire hat sie gelöscht
    takerPi: pi, fromZone: 'deck', cardName: pickedName,
  });

  // Lv2 cost: opp draws 1. Lv3: free.
  if (level === 2 && genommen) {   // „If you do"
    await engine.actionDrawCards(oi, 1);
  }

  engine.sync();
  return true;
}
