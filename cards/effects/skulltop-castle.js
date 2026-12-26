'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Skulltop Castle"
//  Spell (Area, Magic Arts Lv1) — PP MBS1
//
//  „Both players may once per turn choose a card from their opponent's discard pile and add it to their hand. Cards added this way cannot be shuffled into the deck and are deleted the next time
//   they would be sent to the discard pile."
//
//  ── Aktivieren (Area-Effekt, wie Slippery Ice / Light Brigade Conference) ───────────
//  `areaEffect: true`: im EIGENEN Zug (Main Phase) klickt der Spieler die Area an; die Engine sperrt „einmal pro Zug, Spieler und Area-Karte" (`area-effect:<Name>:<pi>:<Instanz>`), auch wenn die Area bei dem anderen liegt.
//  Galerie mit den Karten aus der Ablage jedes Gegners (`opponentsOf`); die gewählte Karte kommt per `addCardFromDiscardToHand` auf die Hand (Hand-Sperre/Such-Sperre: kein Angebot; abgebrochen kostet nichts).
//  Die Karte bleibt Eigentum ihres Besitzers (`originalOwner`): sie geht beim Ablegen dorthin — wird aber, wenn sie MARKIERT ist, stattdessen GELÖSCHT.
//
//  ── Markierung (Engine, Marke je Handkopie: `_skulltopHand`) ───────────────────────────────
//  • Die Marke folgt der physischen Karte durch Hand-Splices und reist beim Spielen aufs Brett (`inst.counters._skulltop`); die Area selbst muss dafür nicht mehr liegen.
//  • „Deleted the next time they would be sent to the discard pile": Abwerfen/Spielen aus der Hand (Herkunftsweg `_consumeHandCardOrigin`/`_handCardPileOwner` → Ablage-Wächter), Zerstören, Besiegen,
//    Heldentod-Aufräumen (`_skulltopLoeschmarke`, `_redirectToDeleted`) — jeweils Gelöscht-Stapel des BESITZERS.
//  • „Cannot be shuffled into the deck": Hand-Plätze mit Marke zählen nicht als mischbar (`shuffleBackEligibleHandSlots/Cards`, `returnHandCardToDeck`), Brettkarten mit Marke nicht für `bounceToDeck`.
//
//  ── Bild ───────────────────────────────────────────────────────────────
//  Die Karte fliegt aus dem Ablagestapel des Gegners auf ihren Handplatz, begleitet von blauen Mana-/Arkan-Partikeln (Flugstil `arkan`, public/app-board.jsx). Hintergrund der Area: `SkulltopCastleOverlay`
//  (app-areas.jsx): weißes Märchenschloss auf einem riesigen, verschneiten T-Rex-Schädel in einer Eislandschaft.
// ═══════════════════════════════════════════

const CARD_NAME = 'Skulltop Castle';
const FLUG_MS = 900;   // Flugzeit der Karte (Handplatz erreicht), bevor die Aktivierung endet

/** Karten aus den Ablagen aller Gegner: je Name ein Eintrag (erster Gegner, der ihn hält). */
function kandidaten(engine, pi) {
  const out = new Map();
  if (engine.borisHidesOpponentSide(pi)) return [];   // Boris des Gegners: keine seiner Karten auf meine Hand (wie Xiong, Herbithorn Demon)
  for (const oi of engine.opponentsOf(pi)) {
    const ps = engine.gs.players[oi];
    for (const name of (ps?.discardPile || [])) {
      if (!out.has(name)) out.set(name, { name, von: oi, anzahl: 0 });
      if (out.get(name).von === oi) out.get(name).anzahl++;
    }
  }
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
}
const moeglich = (engine, pi) => !engine.handZugangGesperrt(pi) && !engine._isSearchBlocked(pi, { stapelBesitzer: engine.opponentOf(pi) }, 'discard') && kandidaten(engine, pi).length > 0;

module.exports = {
  // 'hand' für das Selbstlegen; 'area' für die Aktivierung
  activeIn: ['hand', 'area'],
  areaEffect: true,
  cpuSkipProactive: true,   // beidseitig nutzbar, ohne Wertrechnung: die CPU spielt die Karte nicht von sich aus (nutzt aber eine liegende)

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },
  },

  canActivateAreaEffect(ctx) {
    const engine = ctx._engine;
    const activator = ctx._activator ?? engine.gs.activePlayer;
    return activator != null && activator >= 0 && moeglich(engine, activator);
  },

  async onAreaEffect(ctx) {
    const engine = ctx._engine;
    const activator = ctx._activator ?? engine.gs.activePlayer;
    if (activator == null || activator < 0 || !moeglich(engine, activator)) return false;
    const liste = kandidaten(engine, activator);
    const wahl = await engine.promptGeneric(activator, {
      type: 'cardGallery',
      searchToHand: true, searchPile: 'discard',   // Hand-Suche kennzeichnen (Such-Sperre / Hand-Sperre)
      cards: liste.map(k => ({ name: k.name, source: 'discard', count: k.anzahl, pileSide: 'opp' })),
      stapelFrei: true,   // Stapel des Gegners bzw. keine Bewegung: Knight of Kings [B] sperrt das nicht
      title: CARD_NAME,
      description: "Choose a card from your opponent's discard pile and add it to your hand. It cannot be shuffled into the deck and is deleted the next time it would be sent to the discard pile.",
      confirmLabel: 'Take it',
      cancellable: true,
    });
    if (!wahl || wahl.cancelled || !wahl.cardName) return false;   // abgebrochen: nichts verbraucht
    const k = kandidaten(engine, activator).find(x => x.name === wahl.cardName);
    if (!k) return false;
    const ps = engine.gs.players[activator];
    // Flug vom Ablagestapel des Gegners auf den Handplatz, mit blauen Arkan-Partikeln; der Zustand folgt sofort (die Hand rückt schon während des Flugs auf)
    const toHandIdx = (ps.hand || []).length;
    engine._broadcastEvent('play_pile_transfer', {
      fromOwner: k.von, toOwner: activator, owner: activator, cardName: k.name, from: 'discard', to: 'hand',
      toHandIdx, finalHandSize: toHandIdx + 1, flightStyle: 'arkan',
    });
    const out = {};
    const inst = await engine.addCardFromDiscardToHand(activator, k.name, k.von, { source: CARD_NAME, out });
    if (out.geloescht) { engine.sync(); return true; }   // Vampire on Fire: der Effekt ist genutzt, die Karte gelöscht
    if (!inst) return false;
    engine.skulltopMarkieren(activator, ps.hand.lastIndexOf(k.name));
    engine.log('skulltop_castle', { player: ps.username, card: k.name, from: engine.gs.players[k.von]?.username });
    engine.sync();
    await engine._delay(FLUG_MS);
    return true;
  },

  /** CPU: die wertvollste Karte (Level + Preis) aus der gegnerischen Ablage. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.type !== 'cardGallery' || payload?.title !== CARD_NAME) return undefined;
    const db = engine._getCardDB();
    let best = null, bw = -1;
    for (const c of (payload.cards || [])) {
      const cd = db[c.name]; const w = (cd ? engine.originalStufe(cd) : 0) * 10 + (cd?.cost || 0) + (cd?.cardType === 'Creature' ? 3 : 0);
      if (w > bw) { bw = w; best = c.name; }
    }
    return best ? { cardName: best } : undefined;
  },
};
