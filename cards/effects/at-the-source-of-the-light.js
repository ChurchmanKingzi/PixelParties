// ═══════════════════════════════════════════
//  CARD EFFECT: „At the Source of the Light"
//  Spell (Normal, Magic Arts Lv 1, PP DRF) — BANNED
//
//  „Declare a card name. Your opponent adds all copies of the declared card from their hand to yours. If they add at least 1 card to your hand with this effect, this counts as an
//   additional Action. You cannot interact with your opponent's hand for the rest of the turn afterwards."
//
//  BAUART (Muster: Pillar of Light + Secret Entrance)
//  ──────────────────────────────────────────────────
//  • Namensansage über `cardNamePicker` (alle Karten außer Tokens; Abbruch → `gs._spellCancelled`). Verglichen wird über den BASISNAMEN (`baseCardName`, v875).
//
//  • ★ DIE ZUSATZAKTION IST BEDINGT, die Bedingung fällt erst WÄHREND der Auflösung (Als Vorgabe 12.9., Mechanismus von Pillar of Light):
//      1. SPIELBARKEIT: nur, solange danach noch eine REGULÄRE Aktion zur Verfügung steht (`regulaereAktionOffen`: Main Phase 1 ohne bisherige Aktion, die offene Aktion der Action Phase
//         oder ein einlösbarer Zweitaktions-Zuschlag, `engine.zweiterAktionsplatzOffen`). Sonst `inherentAction` falsch UND `spellPlayCondition` falsch — die Karte ist ausgegraut.
//      2. AUFLÖSUNG: Kommt mindestens EINE Karte auf die eigene Hand, bleibt es eine Zusatzaktion (die kommende Aktion bleibt unangetastet). Kommt keine, wird die kommende Aktion
//         NACHTRÄGLICH verbraucht (`gs._pendingActionBurn`; der Spielweg führt `burnUpcomingAction` aus, sobald die Auflösung durch ist — `advanceToPhase` weist Wechsel mitten in der
//         Auflösung ab).
//
//  • Das Hinüberholen ist der Diebstahl-Weg der Engine (`actionStealFromHand` mit `preselectedIndices` = ALLE Treffer; wie Secret Entrance/Gather Intel): Erste-Runden-Schutz des Gegners,
//    Hand-Sperre des Wirkers, Ambush-the-Scout-Fenster (`steal`), Flug (`play_hand_steal`), Besitzerwechsel mit Herkunft, `onCardTakenFromOpponent`. „Adds … to yours" ist die Entscheidung
//    der Karte, nicht des Gegners: es gibt keine Gegnerfrage. Boris (`stealsOpponentCards`): wie Gather Intel schaltet er sich mitten in der Auflösung ein und verhindert das Hinüberholen
//    (keine Karte kommt → die Aktion wird verbraucht). Spielbar nur bei nichtleerer (stehlbarer) Gegnerhand, ohne Sperre und ohne Hand-Sperre („cannot add cards to your hand").
//
//  • „You cannot interact with your opponent's hand for the rest of the turn afterwards": gilt NACH jeder Auflösung (auch ohne Treffer), mit denselben Flaggen wie Slow/Spreading Rumor
//    (`oppHandLocked`, `_oppHandInteractionLockedTurn`). Negiert Ambush the Scout das Hinüberholen, nimmt er die mitgelieferte Selbstsperre mit (Spielgestalter-Entscheidung 17.11.2026,
//    `engine.handInteraktionenNegiert()` vor/nach). Die Karte selbst ist unter der Sperre unspielbar (sie fasst die Gegnerhand an).
//
//  • Animation `play_source_light` (`public/app-fx-116.jsx`, `ANIM_MS` = `PP_FX116.TOTAL_MS`): riesige lila Lichtsäule aus der Feldmitte zur Oberkante; die Karten fliegen, wenn die Säule steht.
// ═══════════════════════════════════════════

'use strict';
const { baseCardName } = require('./_hooks');
const { opponentOfGs } = require('./_opp');
const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // ★ 16.12.2026: Sperre der Gegnerhand (Slow & Co.)

const CARD_NAME = 'At the Source of the Light';
const EVENT = 'play_source_light';
const ANIM_MS = 2100;          // spiegelt PP_FX116.TOTAL_MS (app-fx-116.jsx)
const LICHT_VOR_MS = 1000;     // so lange steht die Säule, bevor die Karten fliegen (Flug ≈ 1,1 s: Ende ≈ Ende der Säule)
const AKTIONSPHASE = 3;

/** Steht danach noch eine REGULÄRE Aktion zur Verfügung? (Pillar of Light, `regulaereAktionOffen`) */
function regulaereAktionOffen(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps || !engine) return false;
  if (engine.areActionsBlocked?.(pi)) return false;
  const phase = gs.currentPhase;
  if (phase === 2) return (ps.heroesActedThisTurn || []).length === 0;
  if (phase === AKTIONSPHASE) {
    if ((ps._actionsPlayedThisPhase || 0) === 0) return true;
    return !!engine.zweiterAktionsplatzOffen?.(pi);
  }
  return false;
}

/** Stehlbare Handplätze des Gegners (ohne eine Karte, die er gerade auflöst). */
function gegnerPlaetze(engine, oi) {
  const ops = engine.gs.players[oi];
  return ops ? engine._handIndizesOhneAufloesende(ops) : [];
}

module.exports = {
  // Trifft nur die Gegnerhand: gegen den durch die Erste-Runden-Immunität Geschützten unspielbar (CPU/Spielbarkeit), Hand-Sperre des Wirkers sperrt die Karte, Boris (nur Gegnerkarten).
  blockedByFirstTurnProtection: true,
  blockedByHandLock: true,
  stealsOpponentCards: true,
  requiresTarget: false,

  // ★ Bedingte Zusatzaktion — s. Kopf, Stufe 1.
  inherentAction: (gs, pi, heroIdx, engine) => regulaereAktionOffen(gs, pi, engine),

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    if (gegnerHandGesperrt(gs, pi)) return false;
    if (engine.handZugangGesperrt?.(pi)) return false;
    if (gegnerPlaetze(engine, engine.opponentOf(pi)).length === 0) return false;   // nutzlos ohne Gegnerhand
    return !!engine.gussOhneEigeneAktion?.() || regulaereAktionOffen(gs, pi, engine);   // Skeleton Wizard & Co. (Spielgestalter 22.12.2026, wie Pillar of Light)
  },

  zusatzaktionNachErgebnis: true,   // negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`)

  // Genannt wird die Karte, die im Gegnerdeck am häufigsten vorkommt — die größte Trefferchance (wie Pillar of Light).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type !== 'cardNamePicker') return undefined;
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
      // Nach einem früheren Slow/Spreading Rumor/dieser Karte in diesem Zug: die Gegnerhand ist tabu.
      if (gegnerHandGesperrt(gs, pi)) { gs._spellCancelled = true; return; }

      const cardDB = engine._getCardDB();
      const alleNamen = Object.keys(cardDB)
        .filter(n => cardDB[n] && cardDB[n].cardType !== 'Token')
        .sort((a, b) => a.localeCompare(b));
      const wahl = await engine.promptGeneric(pi, {
        type: 'cardNamePicker',
        title: CARD_NAME,
        description: `Declare a card name. ${ops.username} adds every copy of it from their hand to yours.`,
        cardNames: alleNamen,
        cancellable: true,
      });
      if (!wahl || wahl.cancelled || !wahl.cardName) { gs._spellCancelled = true; return; }
      const genannt = wahl.cardName;
      const trifft = (n) => baseCardName(n) === baseCardName(genannt);   // v875

      // Hinter der letzten Abbruchstelle: die Karte ist gespielt — dem Gegner jetzt zeigen, dann die Säule.
      if (gs._pendingCardReveal) engine._firePendingCardReveal();
      engine._broadcastEvent(EVENT, { owner: pi, duration: ANIM_MS });
      await engine._delay(LICHT_VOR_MS);

      // ── Hinüberholen ──
      const treffer = gegnerPlaetze(engine, oi).filter(i => trifft(ops.hand[i]));
      const boris = treffer.length > 0 && engine.isBorisBlocked({ stealsOpponentCards: true }, pi);
      if (boris && !ps.handLocked) await engine.borisGreiftEin(pi, { art: 'hand', quelle: CARD_NAME });
      const negiertVorher = engine.handInteraktionenNegiert();
      let hinzu = 0;
      if (treffer.length > 0 && !boris) {
        const res = await engine.actionStealFromHand(pi, {
          count: treffer.length,
          preselectedIndices: treffer,
          title: CARD_NAME,
          sourceName: CARD_NAME,
          alsGabe: true,   // „Your opponent adds …": Mary Crestmas/Letter of Misinformations des Gegners
        });
        hinzu = (res?.stolen || []).length;
      }
      const negiert = engine.handInteraktionenNegiert() > negiertVorher;

      engine.log('source_of_light', {
        player: ps.username, opponent: ops.username, declared: genannt, added: hinzu,
      });

      // ── Zusatzaktion? Treffer → bleibt; sonst wird die kommende Aktion NACHTRÄGLICH verbraucht (Kopf, Stufe 2). ──
      if (hinzu === 0) {
        if (engine.zusatzaktionVerfehlt(pi, ctx.cardHeroIdx)) engine.log('source_of_light_cost', { player: ps.username });   // nicht, wenn ein Effekt den Guss gab (Skeleton Wizard)
      }

      // ── „afterwards": keine Gegnerhand mehr in diesem Zug (Ambush negiert die Sperre mit). ──
      if (!negiert) {
        ps.oppHandLocked = true;
        ps._oppHandInteractionLockedTurn = gs.turn;
        engine.log('source_of_light_lock', { player: ps.username });
      }
      engine.sync();
    },
  },
};
