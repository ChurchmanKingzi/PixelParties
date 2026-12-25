// ═══════════════════════════════════════════
//  CARD EFFECT: „Pillar of Light"
//  Spell (Magic Arts Lv 1, PP DD)
//
//  „Declare a card name. Your opponent must search their deck for a
//   card with that name and add it to their hand, if possible. If they
//   find a card with the declared name, this counts as an additional
//   Action and you may draw a card. You can only play 1 \"Pillar of
//   Light\" per turn."
//
//  BAUART
//  ──────
//  • Namensansage ueber `cardNamePicker` — derselbe Waehler wie bei
//    Accusation und Luck, mit der vollen Kartenliste ausser Tokens.
//    Abbruch meldet `gs._spellCancelled` (Fehlerklasse v981).
//
//  • ★ DIE ZUSATZAKTION IST BEDINGT (Als Vorgabe 12.9.) — und zwar in
//    zwei Stufen:
//
//    1. SPIELBARKEIT: Die Karte ist NUR dann eine Zusatzaktion, wenn
//       danach noch eine REGULAERE Aktion zur Verfuegung steht. Sonst
//       gibt `inherentAction` false zurueck — und weil eine Zusatz-
//       aktion ohne kommende Aktion nichts zu verrechnen haette, ist
//       die Karte dann gar nicht spielbar (`spellPlayCondition`).
//       Als „verfuegbar\" zaehlt: die Aktion der Action Phase, solange
//       sie offen ist, und ein EINLOESBARER Zweitaktions-Zuschlag
//       (Zhigao, Torchure, Duigno; `engine.zweiterAktionsplatzOffen`).
//
//    2. AUFLOESUNG: Findet der Gegner die Karte, BLEIBT es eine
//       Zusatzaktion — die kommende Aktion ist unangetastet. Findet er
//       nichts, wird sie NACHTRAEGLICH verbraucht: der Held gilt als
//       gehandelt, der Phasenzaehler steigt, und in der Action Phase
//       geht es weiter.
//
//  • ★ DER VERBRAUCH LAEUFT NACH DER AUFLOESUNG (v1003): `advanceToPhase`
//    weist jeden Wechsel ab, solange `_spellResolutionDepth > 0`. Die
//    Karte setzt darum nur `gs._pendingActionBurn`; der Spielweg ruft
//    danach `engine.burnUpcomingAction`. Das springt aus einer MAIN
//    PHASE 1 zuerst in die Action Phase — dort liegt die Aktion, und
//    der Wechsel faehrt `onPhaseStart`, woran die Zweitaktions-
//    Zuschlaege haengen (Zhigao).
//
//  • ★ WOHIN ES DANACH GEHT, entscheidet `advanceToPhase(pi, 4)` von
//    selbst: der Riegel dort haelt den Spieler in der Action Phase,
//    wenn ein einloesbarer Zweitaktions-Zuschlag offen ist, und laesst
//    ihn sonst in die Main Phase 2. Genau die zwei Faelle, die Al
//    beschreibt — kein eigener Nachbau noetig.
//
//  • „if possible\": findet sich die Karte nicht im Deck, passiert
//    beim Gegner nichts. Gesucht wird mit `baseCardName` (v875), damit
//    Farbvarianten mitzaehlen.
//
//  • „You can only play 1 per turn\": HOPT-Schluessel je Spieler,
//    gesetzt beim Aufloesen, geprueft in `spellPlayCondition`.
// ═══════════════════════════════════════════

const { baseCardName } = require('./_hooks');
const { opponentOfGs } = require('./_opp');
const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // ★ 16.12.2026: Sperre der Gegnerhand (Slow & Co.)
const { ziehFrageLohnt } = require('./_draw-block-shared');

const CARD_NAME = 'Pillar of Light';
const HOPT_KEY = 'pillar-of-light';
const SAEULE_MS = 2100;        // spiegelt PP_FX116.TOTAL_MS (app-fx-116.jsx)
const SAEULE_VOR_MS = 900;     // so lange steht die Säule, bevor die Karte aus dem Gegnerdeck fliegt
const MAIN1 = 2;
const AKTIONSPHASE = 3;
const MAIN2 = 4;

/**
 * Steht ein EINLOESBARER Zweitaktions-Platz offen? ★ Spielgestalter 14.12.2026 („second Action"): EIN Prädikat der Engine
 * (`zweiterAktionsplatzOffen`) — Aktionsfolge der Action Phase (bisher genau die bezahlte Hauptaktion), dazu ein einlösbarer
 * Zuschlag (Zhigao, Duigno, Torchure/Clausss, Karian …), nicht unter Duignos Sperre/Mission. Wird Pillar als diese zweite Aktion
 * gespielt, ist der Platz danach in jedem Fall weg: gefunden → die zweite Aktion war frei und ist damit verschwendet; nicht
 * gefunden → `burnUpcomingAction` bucht sie nachträglich als bezahlt.
 */
function zweiteAktionOffen(engine, pi) {
  return engine.zweiterAktionsplatzOffen(pi);
}

/**
 * ★ Steht danach noch eine REGULAERE Aktion zur Verfuegung?
 * Main Phase 1: die Action Phase kommt noch, sofern in diesem Zug noch
 * nicht gehandelt wurde. Action Phase: die eigene Aktion, solange sie
 * offen ist — oder ein Zweitaktions-Zuschlag. Main Phase 2: nichts mehr.
 */
function regulaereAktionOffen(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps || !engine) return false;
  if (engine.areActionsBlocked?.(pi)) return false;
  const phase = gs.currentPhase;
  if (phase === 2) return (ps.heroesActedThisTurn || []).length === 0;
  if (phase === AKTIONSPHASE) {
    if ((ps._actionsPlayedThisPhase || 0) === 0) return true;
    return zweiteAktionOffen(engine, pi);
  }
  return false;
}

module.exports = {
  // ★ FIZZELT die Karte (Wirker beim Auflösen handlungsunfähig, v1328) oder wird sie NEGIERT (Kette), war sie GESPIELT → Stempel (Engine: `_noteFizzledPlay`;
  // Spielgestalter-Entscheidung 16.11.2026: ein Einmal-Limit ist mit dem Beginn der Aktivierung verbraucht).
  onFizzledPlay: ({ engine, gs, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  // Trifft nur die Gegnerseite (Zwangssuche): in der ersten Runde spielbar, aber der Geschützte sucht nicht (`ersterZugGeschuetzt` in `onPlay`).
  blockedByFirstTurnProtection: true,
  requiresTarget: false,

  // ★ Bedingte Zusatzaktion — s. Kopf, Stufe 1.
  inherentAction: (gs, pi, heroIdx, engine) => regulaereAktionOffen(gs, pi, engine),

  // Ohne kommende Aktion gaebe es nichts zu verrechnen: dann ist die
  // Karte gar nicht spielbar. Dazu die Einmal-je-Zug-Grenze.
  spellPlayCondition: (gs, pi, engine) => {
    if (gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) return false;
    if (gegnerHandGesperrt(gs, pi)) return false;   // Gegnerhand gesperrt: der Gegner müsste eine Karte auf SEINE Hand nehmen
    // Ein Effekt, der den Guss selbst zur Zusatzaktion macht (Skeleton Wizard), braucht keine eigene offene Aktion — auch in Main Phase 2 (Spielgestalter 22.12.2026).
    return !!engine?.gussOhneEigeneAktion?.() || regulaereAktionOffen(gs, pi, engine);
  },

  // Zusatzaktion erst durch das Ergebnis: negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachErgebnis: true,

  // Abbrechbare Prompts bricht die Engine fuer die CPU pauschal ab
  // (Befund v828). Genannt wird die Karte, die im Gegnerdeck am
  // haeufigsten vorkommt — die groesste Trefferchance.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'cardNamePicker') {
      const gs = engine?.gs;
      const cpuIdx = gs?.players?.findIndex(p => p?.isCPU);
      const oi = opponentOfGs(gs, cpuIdx);
      const deck = gs?.players?.[oi]?.mainDeck || [];
      if (deck.length === 0) return undefined;
      const zaehler = new Map();
      for (const n of deck) zaehler.set(n, (zaehler.get(n) || 0) + 1);
      let beste = null;
      for (const [n, k] of zaehler) if (!beste || k > beste.k) beste = { n, k };
      return beste ? { cardName: beste.n } : undefined;
    }
    if (promptData.type === 'confirm') return { confirmed: true };   // Karte ziehen
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      const ops = gs.players[oi];
      if (!ps || !ops) { gs._spellCancelled = true; return; }
      if (gegnerHandGesperrt(gs, pi)) { gs._spellCancelled = true; return; }

      const cardDB = engine._getCardDB();
      const alleNamen = Object.keys(cardDB)
        .filter(n => cardDB[n] && cardDB[n].cardType !== 'Token')
        .sort((a, b) => a.localeCompare(b));

      const wahl = await engine.promptGeneric(pi, {
        type: 'cardNamePicker',
        title: CARD_NAME,
        description: `Declare a card name. ${ops.username} must search their deck for it and add it to their hand.`,
        cardNames: alleNamen,
        cancellable: true,
      });
      if (!wahl || wahl.cancelled || !wahl.cardName) { gs._spellCancelled = true; return; }
      const genannt = wahl.cardName;

      // Einmal je Zug — ab hier hat die Karte aufgeloest.
      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[`${HOPT_KEY}:${pi}`] = gs.turn;

      // ★ Animation (16.12.2026): dieselbe Lichtsäule wie At the Source of the Light (`play_source_light`, app-fx-116, schlankere Fassung `variant: 'pillar'`) steht, bevor der Gegner sucht.
      if (gs._pendingCardReveal) engine._firePendingCardReveal();
      engine._broadcastEvent('play_source_light', { owner: pi, variant: 'pillar', duration: SAEULE_MS });
      await engine._delay(SAEULE_VOR_MS);

      // ── Der Gegner sucht ────────────────────────────────────────
      const trifft = (n) => baseCardName(n) === baseCardName(genannt);   // v875
      // Erste-Runden-Immunität: der Geschützte muss nicht suchen (Zwangssuche) — wie „nicht gefunden".
      const idx = engine.ersterZugGeschuetzt(oi, pi) ? -1 : (ops.mainDeck || []).findIndex(trifft);
      // W16g (S03-11): „if possible“ / „if they find a card“ — verweigert `takeFromPile` die Entnahme (Siege, Knight of Kings [B], Such-/Hand-
      // sperren), hat der Gegner nichts GEFUNDEN: keine Zieh-Frage, die Aktion wird wie bei „nicht gefunden“ verbraucht.
      let gefunden = idx >= 0;

      // Ambush the Scout (Spielgestalter 24.12.2026): „add it to their hand" legt dem Gegner eine Karte auf die Hand und greift damit in sie ein (Kategorie `insert`). Negiert: nichts gesucht,
      // keine Zieh-Frage, die Aktion ist verbraucht (wie „nicht gefunden").
      if (gefunden && await engine.checkHandInteractionReaction(oi, 'insert', { byPi: pi, count: 1, sourceName: CARD_NAME })) gefunden = false;

      if (gefunden) {
        const name = ops.mainDeck[idx];
        engine._broadcastEvent('card_reveal', { cardName: name });
        if (await engine.suchkarteAbgefangen(oi, name)) {
          // Cybug BEE des Wirkers: die gefundene Karte kommt auf SEINE Hand; gefunden ist sie trotzdem.
          engine.sync();
        } else if (await engine.takeFromPile(ops, 'deck', name, { source: CARD_NAME, shuffle: true, toHand: true })) {
          engine._broadcastEvent('deck_search_add', { cardName: name, playerIdx: oi });
          await engine.handZugang(ops, name, { von: 'deck', source: CARD_NAME });
          engine.sync();
          await engine._delay(500);
        } else {
          gefunden = false;
        }
      }

      engine.log('pillar_of_light', {
        player: ps.username, opponent: ops.username,
        declared: genannt, found: gefunden ? 1 : 0,
      });

      if (gefunden) {
        // ── Treffer: bleibt eine Zusatzaktion, dazu der Zug ────────
        if (!ziehFrageLohnt(engine, pi, 1)) { engine.sync(); return; }   // es gäbe nichts zu ziehen: keine Frage
        const ja = await engine.promptGeneric(pi, {
          type: 'confirm',
          title: CARD_NAME,
          message: 'Draw a card?',
          showCard: CARD_NAME,
          confirmLabel: '🃏 Draw',
          cancelLabel: 'No',
          cancellable: true,
        });
        const bestaetigt = typeof engine._confirmSaidYes === 'function'
          ? engine._confirmSaidYes(ja) : !!(ja && !ja.cancelled);
        if (bestaetigt) await engine.actionDrawCards(pi, 1, { source: CARD_NAME });
        engine.sync();
        return;
      }

      // ── Fehlschlag: die kommende Aktion wird NACHTRAEGLICH ──────
      // verbraucht. Der Spielweg hat die Karte als Zusatzaktion
      // behandelt (kein Zaehler, kein Phasenwechsel) — das wird hier
      // nachgeholt.
      // ★ NICHT HIER WECHSELN (v1003, Als Befund 12.9.): `advanceToPhase`
      // weist jeden Phasenwechsel ab, solange `_spellResolutionDepth > 0`
      // — und der laeuft waehrend dieses Hooks. Der Zauber hinterlaesst
      // deshalb nur die Marke; der Spielweg fuehrt sie aus, sobald die
      // Aufloesung durch ist (`burnUpcomingAction`: erst in die Action
      // Phase, dort die Aktion verbrauchen, dann weiter — wobei der
      // Riegel in `advanceToPhase` entscheidet, ob ein einloesbarer
      // Zweitaktions-Zuschlag den Spieler dort haelt).
      // Über einen Effekt gewirkt (Skeleton Wizard …) kostet sie nie eine echte Action (`zusatzaktionVerfehlt`).
      if (engine.zusatzaktionVerfehlt(pi, ctx.cardHeroIdx)) engine.log('pillar_of_light_cost', { player: ps.username });
      engine.sync();
    },
  },
};
