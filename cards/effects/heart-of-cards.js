// ═══════════════════════════════════════════
//  CARD EFFECT: "Heart of Cards"
//  Artifact (Subtyp Normal, Kosten 4, gebannt — implementiert trotzdem)
//
//  „Declare a card name and reveal the top card of your deck. If it is
//   the declared card, add it to your hand and draw 2 cards. Otherwise,
//   delete the revealed card. You can only play 1 \"Heart of Cards\" per
//   turn."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Ein ganz normales Artefakt (Subtyp Normal — die Datenbank sagte
//    faelschlich "Reaction", korrigiert): nur in der EIGENEN Runde
//    spielbar, ueber `canActivate` zusaetzlich auf den aktiven Spieler
//    festgenagelt.
//  • „Declare a card name": `cardNamePicker` ueber alle Karten (ohne
//    Token), abbrechbar — Abbruch heisst „nichts ist passiert". Die
//    Ansage wird dem GEGNER als Kartenbild gestreamt (`card_reveal`,
//    nur an ihn), damit sofort erkennbar ist, was gerade geschieht
//    (Als Vorgabe).
//  • „reveal the top card": die oberste Karte fliegt in die MITTE des
//    Bildschirms und wird dort umgedreht (beide Seiten), danach in die Hand
//    (Treffer) oder den Geloescht-Stapel (`mill_center_reveal`).
//    Treffer = Name-Gleichheit ueber `baseCardName` (die [B]/[W]-Hinweise
//    sind kein Teil des Namens, v875). Treffer → auf die Hand
//    (`actionAddCardFromDeckToHand`), danach 2 Karten ziehen. Sonst wird
//    sie GELOESCHT (`deleteFromPile`).
//  • „1 per turn": Stempel pro Spieler und Zug (`gs.hoptUsed`), gesetzt
//    erst NACH der Ansage — ein Abbruch verbraucht nichts. Spielbar nur
//    mit mindestens einer Karte im Deck.
// ═══════════════════════════════════════════

const { baseCardName } = require('./_hooks');

const CARD_NAME = 'Heart of Cards';
const HOPT_KEY = 'heart-of-cards';
const SCHAU_MS = 1100;   // Deck → Mitte → Umdrehen → Ziel (wie `MILL_CENTER_REVEAL_MS`)

function schonGespielt(gs, pi) {
  return gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn;
}

module.exports = {
  // „Otherwise, delete the revealed card“ bleibt auch unter einer Hand-Sperre eine Wirkung: nicht ausgrauen (der Loader hielte die Karte sonst für eine reine Zieh-Karte).
  blockedByHandLock: false,
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  canActivate(gs, pi, engine) {
    if (gs.activePlayer !== pi) return false;   // nur in der eigenen Runde
    if (schonGespielt(gs, pi)) return false;
    return (gs.players[pi]?.mainDeck || []).length > 0;
  },

  /** CPU: die haeufigste Karte im eigenen Deck ansagen (beste Trefferchance). */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type !== 'cardNamePicker') return undefined;
    const pi = engine?._cpuPlayerIdx;
    const deck = engine?.gs?.players?.[pi]?.mainDeck || [];
    if (deck.length === 0) return undefined;
    const zaehler = new Map();
    for (const n of deck) zaehler.set(n, (zaehler.get(n) || 0) + 1);
    let beste = null;
    for (const [n, k] of zaehler) if (!beste || k > beste.k) beste = { n, k };
    return beste ? { cardName: beste.n } : undefined;
  },

  cpuShouldPlay(engine, pi) {
    return (engine?.gs?.players?.[pi]?.mainDeck || []).length > 0;
  },

  async resolve(engine, pi) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const oi = engine.opponentOf(pi);
    if (!ps || schonGespielt(gs, pi) || (ps.mainDeck || []).length === 0) return { cancelled: true };

    // ① Ansage — abbrechbar, dann ist nichts verbraucht.
    const db = engine._getCardDB();
    const alleNamen = Object.keys(db)
      .filter(n => db[n] && db[n].cardType !== 'Token')
      .sort((a, b) => a.localeCompare(b));
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardNamePicker',
      title: CARD_NAME,
      description: 'Declare a card name. The top card of your deck is revealed — if it is the declared card, add it to your hand and draw 2 cards. Otherwise it is deleted.',
      cardNames: alleNamen,
      cancellable: true,
    });
    if (!wahl || wahl.cancelled || !wahl.cardName) return { cancelled: true };
    const genannt = wahl.cardName;

    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[`${HOPT_KEY}:${pi}`] = gs.turn;

    // ② Die angesagte Karte als BILD an den Gegner streamen.
    engine._broadcastEvent('card_reveal', { cardName: genannt }, { toPlayers: [oi] });
    engine.log('heart_of_cards_declare', { player: ps.username, declared: genannt });
    await engine._delay(1200);

    // ③ Die oberste Karte fliegt vom Deck in die MITTE des Bildschirms, wird
    // dort umgedreht (beide Seiten sehen sie) und fliegt dann weiter: bei
    // Treffer in die HAND, sonst in den GELOESCHT-Stapel (derselbe Ablauf wie
    // Chaos Magic / die Mills mit Mitte-Aufdecken). Der Zustand wird erst
    // nach der Landung umgebucht, damit die Karte nicht doppelt zu sehen ist.
    const oben = ps.mainDeck[0];
    if (oben == null) return true;
    const treffer = baseCardName(oben) === baseCardName(genannt);
    engine.log('heart_of_cards_reveal', { player: ps.username, declared: genannt, revealed: oben, hit: treffer });

    engine._broadcastEvent('mill_center_reveal', {
      owner: pi, cardNames: [oben], dest: treffer ? 'hand' : 'deleted', revealMs: SCHAU_MS,
    });
    await engine._delay(SCHAU_MS);

    if (treffer) {
      // W85c (Atta, Al 29.10.): Treffer = die Karte kommt auf die Hand → das Aufdecken ist ein Ereignis VOR dem Verschieben; löscht Atta sie, kommt sie nie auf die Hand (die 2 Karten
      // werden trotzdem gezogen). Beim Fehlschlag entsorgt der Effekt die Karte selbst — dort greift Atta nicht.
      const _ereignis = await engine.aufdeckEreignis(pi, [oben], { source: CARD_NAME, zone: 'deck' });
      if (!_ereignis.geloescht.includes(oben)) await engine.actionAddCardFromDeckToHand(pi, oben, {
        source: CARD_NAME, reveal: false, _skipFlight: true, _noKrates: true,   // oberste Karte aufgedeckt, keine Suche
      });
      engine.sync();
      await engine.actionDrawCards(pi, 2, { source: CARD_NAME });
    } else if (await engine.takeFromPile(pi, 'deck', 0, { source: CARD_NAME })) {
      engine.legeInStapel(ps, 'deleted', oben, { still: true });
      engine._trackCard(oben, pi, 'deleted');
      engine.log('card_deleted', { player: ps.username, card: oben, from: 'deck', by: CARD_NAME });
      // W16e (F02-09): „deleted from your DECK" ist ein Mill in den Geloescht-Stapel — `onMill` melden (Mystery Box zieht 2),
      // seit 2.12.2026 über den zentralen Weg der Engine (`meldeDeckGeloescht`, wie `deleteFromPile(…, 'deck')`).
      await engine.meldeDeckGeloescht(pi, [oben], { source: CARD_NAME });
    }
    engine.sync();
    return true;
  },
};
