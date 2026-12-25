'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "The Root of all Presents"  (W77d)
//  Creature (Normal, Lv3, 150 HP, Summoning Magic) — Set PP CRESTMAS
//
//  „You may once per turn add any number of cards from your hand to your opponent's hand to draw the same number of cards."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Aktiver Creature-Effekt (einmal pro Zug, Engine-Sperre je Instanz; `creatureEffect`). „You may": die Wahl ist abbrechbar, ein Abbruch verbraucht den Effekt nicht. „any number": EINE
//    `handPick`-Auswahl aus der ganzen eigenen Hand, mindestens eine Karte (0 Karten wäre eine leere Aktivierung — dafür bricht man ab).
//  • Spielbar nur, wenn es etwas zu tun gibt: der Spieler hat mindestens eine Handkarte, die Gegnerhand ist nicht tabu (Erstrunden-Schutz, Spreading Rumor „cannot interact with your opponent's hand").
//    Als Ruling (Al 26.10.): auch unter einer Hand-/Suchsperre des Gegners (er kann keine Karten auf die Hand nehmen) ist die Aktivierung unmöglich — ausgegraut, die Einmal-Nutzung bleibt unverbraucht.
//  • Das Verschenken ist eine Hand-Interaktion der Kategorie `insert` (Reaktionsfenster, Ambush the Scout): EIN Fenster für das ganze Geben; negiert → nichts geschieht, die Aktivierung ist verbraucht.
//    Jede Karte wandert über `actionTransferCardToOppHand` (Hook `onCardTransferredToOppHand`, Herkunft bleibt beim Besitzer) — von hinten nach vorn (stabile Indizes), einzeln fliegend.
//  • „to draw the same number of cards": Gezogen wird erst NACH dem Geben, so viele Karten, wie tatsächlich übergeben wurden (`actionDrawCards`, also mit Ziehsperren und Deck-Ende wie jeder Effekt-Zug).
//
//  ── Bild und Klang ─────────────────────────────────────────────────────
//  Flugstil `lichterkette` (Client, Pixelart): jede verschenkte Karte fliegt mit einem grünen Draht und 34 bunt blinkenden Lichtbirnchen am Kartenrand zur Gegnerhand, dahinter fallen bunte Lichtpixel.
// ═══════════════════════════════════════════

const CARD_NAME = 'The Root of all Presents';
const ABSTAND_MS = 320;      // zwischen den Flügen der verschenkten Karten

function moeglich(engine, pi) {
  const gs = engine.gs;
  const oi = engine.opponentOf(pi);
  const ps = gs.players[pi], ops = gs.players[oi];
  if (!ps || !ops) return false;
  if ((ps.hand || []).length === 0) return false;
  // (Erstrunden-Schutz: Spielgestalter-Entscheidung 16.11.2026 — aktivierbar, verpufft in `onCreatureEffect`.)
  if (engine.cpuMeidetErsteRunde(pi)) return false;   // CPU (Spielgestalter-Entscheidung 16.11.2026): der Mensch darf die nutzlose Aktivierung gegen den Erste-Runden-Geschuetzten wählen, die CPU nicht
  if (ps._oppHandInteractionLockedTurn === gs.turn) return false;          // Spreading Rumor
  // Als Ruling (Al 26.10.): „Ja, unspielbar machen" — kann der GEGNER keine Karten auf die Hand nehmen (Hand-Sperre `handLocked`, Such-Sperre `searchLocked`/Siege …),
  // ist die Aktivierung nicht möglich: ausgegraut, nichts verbraucht (dieselbe Prüfung wie `actionTransferCardToOppHand`).
  if (engine._isSearchBlocked(oi, {}, 'deck')) return false;
  return true;
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  activeIn: ['support'],
  creatureEffect: true,   // OHNE dieses Kennzeichen listet der Server die Creature nicht als aktivierbar
  hooks: {},
  blockedByHandLock: true,

  canActivateCreatureEffect(ctx) {
    return moeglich(ctx._engine, ctx.cardOwner);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const oi = engine.opponentOf(pi);
    const ps = gs.players[pi], ops = gs.players[oi];
    if (!ps || !ops || !moeglich(engine, pi)) return false;
    if (gs.firstTurnProtectedPlayer === oi) { engine.log('root_of_all_presents_fizzle', { player: ps.username, reason: 'first-turn protection' }); engine.sync(); return true; }   // Spielgestalter-Entscheidung 16.11.2026: verpufft (Einsatz verbraucht)

    const alle = (ps.hand || []).map((_, i) => i);
    const wahl = await engine.promptGeneric(pi, {
      type: 'handPick',
      giftToOpponent: true,   // CPU-Leitplanke Crystals: Lastkarten zuerst verschenken
      title: CARD_NAME,
      description: `Choose any number of cards from your hand to give to ${ops.username}. You then draw that many cards.`,
      eligibleIndices: alle,
      highlightStyle: 'strong',
      minSelect: 1,
      maxSelect: alle.length,
      confirmLabel: '🎁 Give!',
      cancellable: true,
    });
    if (!wahl || wahl.cancelled) return false;
    const roh = Array.isArray(wahl.selectedCards) ? wahl.selectedCards : [];
    const gewaehlt = [...new Set(roh.map(s => s?.handIndex).filter(i => Number.isInteger(i) && alle.includes(i)))];
    if (gewaehlt.length === 0) return false;

    let gegeben = 0;
    const platzJetzt = engine.handPlaetzeHalten(pi, gewaehlt);
    if (!(await engine.checkHandInteractionReaction(oi, 'insert', { byPi: pi, count: gewaehlt.length, sourceName: CARD_NAME }))) {
      await engine.alsEineGabe(async () => {   // alle Karten EIN Vorgang (Mary Crestmas)
        for (const idx of platzJetzt().filter(i => i >= 0).sort((a, b) => b - a)) {   // Stand nach dem Fenster
          if (await engine.actionTransferCardToOppHand(pi, idx, {
            source: CARD_NAME, windowChecked: true, finalHandSize: (ops.hand || []).length + 1, flightStyle: 'lichterkette', flightSfx: 'draw',
          })) gegeben++;
          if (gegeben < gewaehlt.length) await engine._delay(ABSTAND_MS);
        }
      });
    }
    let gezogen = 0;
    if (gegeben > 0) {
      const karten = await engine.actionDrawCardsAnimated(pi, gegeben, { source: CARD_NAME });
      gezogen = Array.isArray(karten) ? karten.length : 0;
    }
    engine.log('root_of_all_presents', { player: ps.username, opponent: ops.username, gave: gegeben, drew: gezogen });
    engine.sync();
    return true;
  },

  /** CPU: verschenkt nur Lastkarten freiwillig (CPU-Leitplanke Crystals: Crystals / Letter of Misinformations auf der Hand) —
   *  ein Tausch normaler Karten wäre nur ein Nachteil (der Gegner bekommt Karten). Welche Karten, wählt die Leitplanke (`giftToOpponent`). */
  cpuMeta: {
    shouldActivateNow: (engine, pi) => {
      const Leitplanken = require('./_cpu-leitplanken');
      const LeitplankeKristalle = require('./_leitplanke-kristalle');
      return Leitplanken.aktive(engine, pi).some(lp => lp.name === LeitplankeKristalle.name)
        && LeitplankeKristalle.hatLastGeschenk(engine, pi);
    },
  },
};
