// ═══════════════════════════════════════════
//  CARD EFFECT: "Perilous Journey"
//  Spell (Magic Arts, Lv 2) — Normal.
//
//  "Search your deck for an Ascended Hero, reveal it and add it to
//   your hand. During your next turn, you may Ascend an appropriate
//   Hero to that Ascended Hero, ignoring its Ascension condition, but
//   if you do, Burn all targets you control for the rest of the game.
//   That Burn cannot be healed."
//
//  ── ALS RULINGS (31.8.), BINDEND ──────────────────────────────────
//  ① Der Erlass darf KEINE Bedingungen umgehen, die nicht umgangen
//     werden koennen. Der Riegel sitzt in der ENGINE
//     (`isAscensionConditionUnskippable`, geprueft in Anzeige UND
//     Aufstiegsroute) — dieselbe Wahrheit, die Awakening und Throne
//     Robber lesen. Die SUCHE darf die sechs trotzdem holen: sie sind
//     dann ein reiner Tutor, der Erlass an ihnen ist wirkungslos.
//  ② „that Ascended Hero" = DIESE eine gesuchte Karte, KEINE Kopien.
//     Traeger ist das Handindex-Feld `_handAscensionGrants` (folgt der
//     physischen Kopie durch Splices/Umsortierungen, faellt mit ihr
//     aus der Hand); die Aufstiegsroute verbraucht exakt die
//     gestempelte Kopie und wechselt NIE still auf eine namensgleiche.
//
//  ── ZEITRECHNUNG ─────────────────────────────────────────────────
//  Gewirkt im eigenen Zug N, der Gegner spielt N+1 — „during your
//  next turn" ist Zug N+2, und nur solange `activePlayer` der
//  Besitzer ist. Stempelwert: `gs.turn + 2`.
//
//  ── DER PREIS ────────────────────────────────────────────────────
//  Wird der Erlass eingeloest, ruft die Engine nach vollzogenem
//  Aufstieg `onAscensionGrantUsed` — Dauerbrand (kein `duration`-Feld
//  = laeuft nie ab) mit `unhealable` auf ALLEN eigenen Zielen dieses
//  Moments, den frisch Aufgestiegenen eingeschlossen. Spaeter
//  beschworene Ziele sind NICHT betroffen — „Burn all targets you
//  control" ist eine einmalige Anwendung, „for the rest of the game"
//  beschreibt ihre Dauer. Bewusst KEIN eigener Zweig in der
//  Statusentfernung: `unhealable` ist der bestehende Vertrag, den
//  Cure & Co. zentral respektieren.
//
//  Steht der NORMALWEG offen (Bedingung erfuellt / ascensionReady),
//  nimmt die Engine ihn und der Preis bleibt aus — der Erlass ist
//  letzter Ausweg, niemand brennt freiwillig.
// ═══════════════════════════════════════════

const CARD_NAME = 'Perilous Journey';
const erlassZug = (gs, pi) => gs.turn + (gs.activePlayer === pi ? 2 : 1);   // „your next turn"; siehe Zeitrechnung

/** Alle unterschiedlichen Ascended-Hero-Namen im eigenen Deck. */
function ascendedImDeck(engine, pi) {
  if (require('./_pfad-shared').deckAusgangGesperrt(engine, pi)) return [];   // Knight of Kings [B]
  const deck = engine.gs.players[pi]?.mainDeck || [];
  const cardDB = engine._getCardDB();
  const raus = [];
  const gesehen = new Set();
  for (const n of deck) {
    if (gesehen.has(n)) continue;
    gesehen.add(n);
    if (cardDB[n]?.cardType === 'Ascended Hero') raus.push(n);
  }
  return raus;
}

module.exports = {
  // ★ v1070 (Als Ruling 14.9.): die Suche ist der GANZE Ertrag
  // dieser Karte (Search your deck for an Ascended Hero … add it to your hand.)
  // — unter der Such-Sperre waere sie wirkungslos und ist deshalb gar nicht
  // erst spielbar. Handgesetzt: die Autoerkennung laesst sie durch,
  // weil daneben noch eine Kosten-/Nachteilszeile steht bzw. weil sie
  // ueber `takeFromPile` statt ueber die erkannten Helfer geht.
  blockedBySearchLock: true,
  /** Spielbar nur mit mindestens einem Ascended Hero im Deck. */
  spellPlayCondition(gs, pi, engine) {
    return ascendedImDeck(engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const kandidaten = ascendedImDeck(engine, pi);
      if (kandidaten.length === 0) { gs._spellCancelled = true; return; }

      // ── ① Suche ──────────────────────────────────────────────────
      let gewaehlt = kandidaten[0];
      if (kandidaten.length > 1) {
        const res = await engine.promptGeneric(pi, {
          type: 'cardGallery',
        searchToHand: true,   // v1118: Suche AUF DIE HAND
          cards: kandidaten.map(n => ({ name: n, source: 'deck' })),
          title: CARD_NAME,
          description: 'Search your deck for an Ascended Hero to reveal and add to your hand.',
          confirmLabel: '🧭 Search!',
          cancellable: true,
        });
        if (!res || res.cancelled) { gs._spellCancelled = true; return; }
        if (typeof res.cardName === 'string' && kandidaten.includes(res.cardName)) {
          gewaehlt = res.cardName;
        }
      }

      // Aufdecken + Splice + Mischen + Handzugang — der Standardweg.
      // Die gesuchte Karte fliegt von Flammen umgeben in die Hand (Als
      // Vorgabe 26.9.) — der Preis der Reise, die Verbrennung, kuendigt
      // sich an.
      const out = {};
      const geholt = await engine.searchDeckForNamedCard(pi, gewaehlt, CARD_NAME, { flugStil: 'flammen', out });
      if (!geholt) {
        engine.log('perilous_journey_search_failed', { player: ps.username, card: gewaehlt });
        engine.sync();
        return;
      }

      // ── ② Stempel auf GENAU DIESE Kopie ──────────────────────────
      // `lastIndexOf`: die frisch zugefuegte Kopie liegt hinten. Der
      // Eintrag wandert mit ihr durch jede Handbewegung und faellt
      // mit ihr aus der Hand — Kopien desselben Namens bleiben leer
      // (Als Ruling ②).
      // Hat Krates die Suche umgebaut, gilt er für die Karte, die wirklich auf die Hand kam („that Ascended Hero") — gelöscht oder umgeleitet: für keine.
      const erhalten = out.umgeleitet ? out.erhalten : (out.geloescht ? null : gewaehlt);
      const idx = erhalten ? ps.hand.lastIndexOf(erhalten) : -1;
      if (idx >= 0) {
        if (!ps._handAscensionGrants) ps._handAscensionGrants = {};
        ps._handAscensionGrants[idx] = {
          turn: erlassZug(gs, pi),
          byCard: CARD_NAME,
        };
      }

      engine.log('perilous_journey', {
        player: ps.username, card: erhalten || gewaehlt,
        grantOnTurn: erlassZug(gs, pi),
      });
      engine.sync();
    },
  },

  /**
   * Der Preis — von der Engine gerufen, NACHDEM der Erlass-Aufstieg
   * vollzogen ist: Dauerbrand auf allem, was der Spieler in diesem
   * Moment kontrolliert.
   */
  async onAscensionGrantUsed(engine, pi) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return;

    let gebrannt = 0;
    // Helden (lebende — ein Besiegter traegt keine Statusse mehr).
    // Kontrolle statt Seite (Styx 28.9.)
    for (const { hero } of engine.heroesControlledBy(pi)) {
      if (!hero?.name || hero.hp <= 0) continue;
      const ok = await engine.actionAddStatus(hero, 'burned', {
        source: CARD_NAME,
        appliedBy: pi,   // Engine-direkt 1.12.2026: Quellen-Seite (ein per Golden Apple übernommener Held ist „unaffected by your other cards")
        unhealable: true,   // „That Burn cannot be healed."
        // KEIN duration-Feld: laeuft nie ab („for the rest of the game").
      });
      if (ok) gebrannt++;
    }
    // Kreaturen, die der Spieler kontrolliert — Kontrolle statt Seite
    // (Styx 28.9.): auch seitenfremd beschworene, keine gestohlenen.
    for (const inst of engine.cardInstances) {
      if ((inst.controller ?? inst.owner) !== pi || inst.zone !== 'support' || inst.faceDown) continue;
      const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
      if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // auch Artifact/Creatures und Tokens
      // W25a (N5-09-Klasse): `opts.unhealable` setzt `burnedUnhealable` VOR dem Reaktionsfenster des Status (Kanonischer Weg, siehe Cold Coffin):
      // die zentrale Statusentfernung prueft `<key>Unhealable` am Zaehler.
      if (inst.counters.burned && !inst.counters.burnedUnhealable) {   // brennt schon: der liegende Burn wird unheilbar (wie bei Heroes)
        if (engine.isOmniImmune(inst, CARD_NAME, { sourceOwner: pi }) || !(await engine.kreaturBetroffen(inst, 'status', CARD_NAME, { sourceOwner: pi, statusName: 'burned' }))) continue;
        inst.counters.burnedUnhealable = true;   // engine-direkt-ok: Marke am liegenden Burn NACH den Toren
        gebrannt++;
        continue;
      }
      const ok = await engine.applyCreatureStatus(inst, 'burned', {
        sourceOwner: pi, source: CARD_NAME, unhealable: true,
      });
      if (ok) gebrannt++;
    }

    engine.log('perilous_journey_price', {
      player: ps.username, burned: gebrannt,
    });
    engine.sync();
  },

  /** CPU: bevorzugt eine Form, die zu einem kontrollierten Helden
   *  passt (nur die kann der Erlass je einloesen); darunter die mit
   *  den meisten gedruckten HP. Sonst schlicht die dickste. */
  cpuResponse(engine, promptKind, promptData) {
    if (promptKind === 'generic'
        && promptData?.type === 'cardGallery'
        && promptData.title === CARD_NAME) {
      const namen = (promptData.cards || []).map(c => c?.name || c?.cardName).filter(Boolean);
      if (namen.length === 0) return null;
      const pi = typeof promptData.ownerIdx === 'number' ? promptData.ownerIdx : engine._cpuPlayerIdx;
      const cardDB = engine._getCardDB();
      const helden = engine.gs.players?.[pi]?.heroes || [];
      const passt = n => helden.some(h => h?.name && h.hp > 0
        && h.name !== n && engine.getAscendedFormsFor(h.name).includes(n));
      const hp = n => cardDB[n]?.hp || 0;
      const sortiert = namen.slice().sort((a, b) =>
        (passt(b) - passt(a)) || (hp(b) - hp(a)));
      return { cardName: sortiert[0], name: sortiert[0] };
    }
    return undefined;
  },
};
