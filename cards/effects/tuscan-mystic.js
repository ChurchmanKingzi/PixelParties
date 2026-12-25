// ═══════════════════════════════════════════
//  CARD EFFECT: "Tuscan Mystic"
//  Creature (Lv2, 100 HP, Summoning Magic)
//
//  "While you control this Creature, your opponent cannot activate
//   Potions.
//   Whenever you would draw a card from your Potion Deck, you may
//   reveal the top 2 cards of your Potion Deck and immediately resolve
//   one of them instead. Delete both revealed cards afterwards."
//
//  ── TEIL 1: DIE POTION-SPERRE ─────────────────────────────────────
//  Rein deklarativ ueber `blocksOpponentPotions`. Die Engine leitet
//  daraus `arePotionsLockedFor(pi)` ab, und die sechs Konsumenten
//  (Spielgate in server.js, drei CPU-Gates, zwei Zustandsversender
//  fuers Ausgrauen) lesen darueber.
//
//  BEWUSST NICHT `ps.potionLocked = true`: das ist ein PER-RUNDE-Flag
//  aus dem `potionLockAfterN`-Vertrag und wird erst beim Rundenwechsel
//  zurueckgesetzt. Stirbt Mystic mitten in der Runde, muss die Sperre
//  SOFORT wegfallen — deshalb abgeleitet statt gespeichert.
//
//  ── TEIL 2: DER AUFDECK-EFFEKT ────────────────────────────────────
//  ALS RULINGS (16.8.):
//   • Opt-in ("you may") — "sofort ausloesen" ist ein echter Nachteil,
//     den die Wahl aus zweien ausgleicht. Deshalb eine Abfrage.
//   • Die gewaehlte Karte wird SOFORT ausgeloest, nicht auf die Hand
//     genommen. Danach werden BEIDE aufgedeckten Karten geloescht.
//   • Laesst sich die gewaehlte Potion nicht ausloesen (Elixir of
//     Recovery ohne legales Ziel), fizzelt sie vollstaendig — und wird
//     trotzdem geloescht.
//   • Bei WENIGER ALS 2 Karten im Potion Deck wird der Effekt gar nicht
//     erst angeboten. Ein leeres Potion Deck sollte ohnehin nie zu
//     einem Zug kommen; die Pruefung faengt es sicherheitshalber ab.
//
//  WARUM DIE POTION HIER DIREKT AUFGELOEST WIRD:
//  Der normale Weg fuer eine Potion MIT Zielwahl geht ueber
//  `gs.potionTargeting` und einen Server-Rueckweg (`doConfirmPotion`).
//  Aus einem Kartenskript heraus ist der nicht erreichbar. Also der
//  gleiche Ablauf eine Ebene tiefer: Ziele vom Skript holen, ueber den
//  Engine-Kanal `promptEffectTarget` waehlen lassen, dann `resolve`
//  mit denselben Argumenten aufrufen, die `doConfirmPotion` uebergibt.
//  Potions ohne Zielwahl bekommen `resolve(engine, pi, [], [])` —
//  exakt wie im zielwahlfreien Serverzweig.
// ═══════════════════════════════════════════


const { loesePotionAus, potionBleibtLiegen } = require('./_potion-shared');
const { deckAusgangGesperrt } = require('./_pfad-shared');
const { spieleOderLoesche, istAnderePotionDeckKarte } = require('./_potion-deck-play-shared');

const CARD_NAME = 'Tuscan Mystic';
const AUFDECKEN = 2;

module.exports = {
  activeIn: ['support'],

  // ── Teil 1 ── Engine-Vertrag, ausgewertet in `arePotionsLockedFor`.
  blocksOpponentPotions: true,

  hooks: {
    // ── Teil 2 ── `beforeDrawBatch` ist das Fenster VOR dem Zug: der
    // Kartentext sagt "instead", der reguläre Zug darf also gar nicht
    // erst stattfinden. `deckType: 'potion'` grenzt es ab.
    beforeDrawBatch: async (ctx) => {
      if (ctx.deckType !== 'potion') return;
      const pi = ctx.cardOwner;
      if (ctx.playerIdx !== pi) return;          // nur eigene Zuege
      if (!(ctx.amount > 0)) return;

      const engine = ctx._engine;
      const ps = engine.gs.players[pi];

      // W16d (A09-14): „Whenever you would draw A card" – der Effekt ersetzt genau EINEN Zug (wie Philosopher's Stone).
      // Zieht ein Effekt mehrere Karten, wird je Zug erneut gefragt; lehnt der Spieler ab (oder geht es nicht mehr),
      // werden die übrigen Karten normal gezogen.
      let verbleibend = ctx.amount;
      while (verbleibend > 0) {
      // ★ SIND MEINE POTIONS UEBERHAUPT AKTIVIERBAR? (Als Befund 17.8.)
      // Der Effekt loest eine Potion SOFORT aus — das ist eine
      // Aktivierung. Ist die gesperrt, waere das Angebot eine Falle:
      // beide Karten wuerden geloescht, ohne dass etwas passiert.
      //
      // Der Fall, den Al gefunden hat: BEIDE Spieler kontrollieren einen
      // Mystic. Meiner sperrt die Potions des Gegners, seiner sperrt
      // meine — also darf mein eigener Effekt nicht angeboten werden.
      // Dieselbe Abfrage faengt auch `potionLockAfterN` mit ab: wer
      // diese Runde schon sein Potion-Limit erreicht hat, darf ueber
      // Mystic keine weitere nachschieben.
      // Andere Karten im Potion Deck (Kerthwack) sperrt das nicht.
      if (engine.arePotionsLockedFor(pi) && !(ps?.potionDeck || []).some(n => istAnderePotionDeckKarte(engine, n))) break;

      const deck = ps?.potionDeck || [];
      // Weniger als 2 Karten ⇒ gar nicht anbieten (Als Ruling).
      if (deck.length < AUFDECKEN || deckAusgangGesperrt(engine, pi)) break;   // Knight of Kings [B]: die zwei Karten dürften das Potion Deck nicht verlassen (ziehen geht)

      const oben = deck.slice(0, AUFDECKEN);

      const willIch = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Reveal the top ${AUFDECKEN} cards of your Potion Deck and immediately `
          + `resolve one of them instead of drawing? Both revealed cards are deleted afterwards.`,
        showCard: CARD_NAME,
        confirmLabel: '🔮 Reveal!',
        cancelLabel: 'Just draw',
        cancellable: true,
      });
      if (!willIch) break;

      // Aufdecken — beide Karten sind ab jetzt offen.
      engine._broadcastEvent('card_reveal', { cardName: oben[0], playerIdx: pi });
      engine._broadcastEvent('card_reveal', { cardName: oben[1], playerIdx: pi });

      const wahl = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: oben.map(name => ({ name, source: 'revealed' })),
        title: CARD_NAME,
        description: 'Choose 1 to resolve immediately. Both are deleted afterwards.',
        cancellable: false,
      });
      const gewaehlt = (wahl && typeof wahl.cardName === 'string' && oben.includes(wahl.cardName))
        ? wahl.cardName
        : oben[0];

      // Beide Karten VERLASSEN das Potion Deck, bevor irgendetwas
      // aufloest — sonst koennte der Effekt der gewaehlten Potion sie
      // selbst noch einmal ziehen.
      // Eine Nicht-Potion (Kerthwack) bleibt bis zum Spielen oben liegen: sie wird wie aus der Hand gespielt, mit Kosten (Spielgestalter 23.12.2026).
      const andere = istAnderePotionDeckKarte(engine, gewaehlt);
      const rest = [...oben];
      if (andere) rest.splice(rest.indexOf(gewaehlt), 1);
      for (const n of rest) engine.takeFromPileSync(ps, 'potionDeck', ps.potionDeck.indexOf(n), { source: CARD_NAME });   // Engine-direkt: Stapel-Schicht
      engine.sync();

      let hatGewirkt = false;
      try {
        hatGewirkt = andere ? await spieleOderLoesche(engine, pi, gewaehlt, { source: CARD_NAME, danachLoeschen: true })
          : await loesePotionAus(engine, pi, gewaehlt, { herkunft: 'potionDeck' });   // Animationen der Potion beginnen am Trankstapel
      } catch (err) {
        // Fizzeln ist ein zulaessiger Ausgang (Als Ruling) — aber es
        // soll nicht still bleiben.
        console.warn(`[${CARD_NAME}] "${gewaehlt}" konnte nicht aufloesen: ${err.message}`);
        hatGewirkt = false;
      }

      // Beide geloescht — auch die aufgeloeste, auch eine gefizzelte.
      // ★ v1279: AUSSER einer Potion, die sich selbst aufs Brett gelegt
      // hat (Elixir of Immortality → Permanent) — sie liegt dort und darf
      // nicht als Geisterkarte in der Loesch-Ablage doppelt auftauchen.
      const bleibt = !andere && potionBleibtLiegen(hatGewirkt) ? gewaehlt : null;
      if (!ps.deletedPile) ps.deletedPile = [];
      for (const name of rest) {
        if (name === bleibt) continue;
        engine._broadcastEvent('play_pile_transfer', {
          owner: pi, cardName: name, from: 'potionDeck', to: 'deleted',
        });
        engine.legeInStapel(ps, 'deleted', name, { still: true });
      }

      engine.log('tuscan_mystic_reveal', {
        card: CARD_NAME, player: ps.username,
        revealed: oben, resolved: gewaehlt, fizzled: !hatGewirkt,
      });

      // Dieser Zug entfaellt — "instead". Die uebrigen Zuege laufen weiter.
      verbleibend--;
      engine.sync();
      }
      if (verbleibend !== ctx.amount) ctx.setAmount(verbleibend);
    },
  },
};
