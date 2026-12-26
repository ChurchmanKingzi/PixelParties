// ═══════════════════════════════════════════
//  CARD EFFECT: "Bad Birthday Girl Cecilia"
//  Hero (400 HP / 80 ATK, Charme + Wealth)
//
//  „You may once per turn choose any card on your opponent's side of the
//   board that is not a Hero. Your opponent must declare a number of Gold
//   less than or equal to their current Gold. You may pay your opponent that
//   amount to add the chosen card to your hand OR steal that amount of Gold
//   from your opponent. Immediately end your turn afterwards. If your
//   opponent has no Gold, you cannot activate this effect."
//                                           (Fassung Spielgestalter 19.12.2026)
//
//  Ablauf (Heldeneffekt OHNE Aktionskosten, Einmal-pro-Zug = Engine-HOPT)
//  ───────────────────────────────────────────────────────────────────
//  ① Gate (`canActivateHeroEffect`): der Gegner hat mindestens 1 Gold UND auf
//    seiner Seite liegt eine Nicht-Helden-Karte (alles, was `collectNonHero-
//    BoardTargets` kennt: Kreaturen, Ausrüstung, Abilities, Surprises, Areas,
//    Permanents). Erstrundenschutz des Gegners sperrt (Gold-Diebstahl und
//    Kartenzugriff wären wirkungslos).
//  ② Zielwahl der Karte (abbrechbar, noch nichts verbraucht).
//  ③ DER GEGNER NENNT eine Zahl von 0 bis zu seinem aktuellen Gold (Regler;
//    die Zahl ist BINDEND — sie ist, was Cecilia zahlen bzw. stehlen darf).
//  ④ Cecilias Spieler WÄHLT: „Pay N Gold → Karte auf die Hand"
//    (`stealBoardCardToHand`, mit allen Schutzfenstern der Engine: Gate,
//    Cardinal-Immunität, Leafagami …; nur wählbar, wenn er N zahlen kann UND
//    die Hand nicht gesperrt ist) ODER „Steal N Gold" (`actionStealGold`).
//    Ab der genannten Zahl gibt es kein Zurück mehr (Spielgestalter 22.12.2026).
//  ⑤ „Immediately end your turn afterwards": Zugende als KARTENEFFEKT
//    (`turnEndSource`, Tuscan Prisoner hält es auf). Der Server hält während
//    eines Heldeneffekts `_heroEffectInProgress` gesetzt, das die End Phase
//    blockiert — Muster Cooldin: den Eintrag vor `advanceToPhase` löschen.
//
//  Boris verbietet nur, SEINE Karten auf die Hand zu nehmen: für sie entfällt das
//  Kaufen, das Goldstehlen bleibt (Spielgestalter 25.12.2026) — deshalb kein
//  `stealsOpponentCards`, das die ganze Aktivierung sperrte.
//  CPU: `heroEffectEndsTurn` (erst in Main Phase 2); `cpuResponse` beantwortet
//  beide Fragen (Zahl nennen, Karte oder Gold).
// ═══════════════════════════════════════════

const { istVerdecktFuer } = require('./_targeting-shared');
const { collectNonHeroBoardTargets, stealBoardCardToHand } = require('./_sparkfly-shared');

const CARD_NAME = 'Bad Birthday Girl Cecilia';
const OPTIONEN_MAX = 400;   // Obergrenze der Knopfliste hinter dem Regler (Rückfall für Renderer ohne Regler)

/** Nicht-Helden-Karten auf der Seite des Gegners (Brettseite, nicht Besitzer). */
function gegnerZiele(engine, pi) {
  const oi = engine.opponentOf(pi);
  return collectNonHeroBoardTargets(engine.gs, engine).filter(t => (t.owner ?? t._cardInstance?.owner) === oi);
}

/** Zugende als Karteneffekt (s. Kopf ⑤). */
async function zugBeenden(engine, pi, heroIdx) {
  const gs = engine.gs;
  if (gs._heroEffectInProgress) delete gs._heroEffectInProgress[`${pi}:${heroIdx}`];
  if (gs.result) return;
  if (gs.activePlayer != null && gs.activePlayer !== pi) return;
  if (gs.currentPhase === 2 || gs.currentPhase === 3 || gs.currentPhase === 4) {
    await engine.advanceToPhase(pi, 5, { turnEndSource: { name: CARD_NAME, owner: pi } });
  }
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,
  requiresTarget: true, blindedEigeneZiele: false,   // wählt nur beim Gegner: Blinded nicht aktivierbar
  heroEffectEndsTurn: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const oi = engine.opponentOf(pi);
    const ops = gs.players[oi];
    if (!ops || (ops.gold || 0) <= 0) return false;                 // „If your opponent has no Gold, you cannot activate this effect."
    if (gs.firstTurnProtectedPlayer === oi) return false;
    return gegnerZiele(engine, pi).length > 0;
  },

  onHeroEffect: async (ctx) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    const oi = engine.opponentOf(pi);
    const ops = gs.players[oi];
    if (!ps || !ops || (ops.gold || 0) <= 0) return false;
    if (gs.firstTurnProtectedPlayer === oi) return false;

    // ② Karte wählen (abbrechbar).
    const ziele = gegnerZiele(engine, pi);
    if (ziele.length === 0) return false;
    const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
      maxTotal: 1,
      title: CARD_NAME, source: CARD_NAME,
      description: "Choose any card on your opponent's side of the board that is not a Hero.",
      confirmLabel: 'Choose!', confirmClass: 'btn-success',
      cancellable: true,
      exclusiveTypes: true,
      maxPerType: { equip: 1, ability: 1, perm: 1, area: 1, surprise: 1, coolnessStackTop: 1 },
    });
    if (!gewaehlt || gewaehlt.length === 0) return false;
    const ziel = ziele.find(t => t.id === gewaehlt[0]);
    const inst = ziel?._cardInstance;
    if (!inst) return false;
    const kartenName = ziel.cardName || inst.name;
    const anzeigeName = istVerdecktFuer(engine, inst, pi) ? 'the face-down card' : kartenName;   // eine verdeckte Karte bleibt bis zum Kauf unbekannt

    // ③ Der Gegner nennt eine Zahl (bindend).
    const gold0 = Math.max(0, ops.gold || 0);
    if (gold0 <= 0) return false;
    const optionen = [];
    for (let n = 0; n <= Math.min(gold0, OPTIONEN_MAX); n++) optionen.push({ id: String(n), label: `${n} Gold` });
    const nennung = await engine.promptGeneric(oi, {
      type: 'optionPicker',
      title: CARD_NAME, source: CARD_NAME, showCard: CARD_NAME,
      _ceciliaPhase: 'declare',
      description: `${ps.username} chose "${kartenName}" on your side. Declare a number of Gold (0–${gold0}). ${ps.username} may pay you that amount to add the card to their hand, or steal that amount of Gold from you.`,
      renderAs: 'slider', sliderMin: 0, sliderMax: gold0, sliderDefault: 0, sliderUnit: ' Gold',
      confirmLabel: 'Declare!', cancellable: false,
      options: optionen,
    });
    const N = Math.max(0, Math.min(Math.max(0, ops.gold || 0), parseInt(nennung?.optionId, 10) || 0));   // nach der Frage neu klemmen

    // ④ Cecilias Spieler wählt: zahlen & Karte nehmen ODER Gold stehlen.
    const borisSperrt = engine.kartenBesitzerVon(inst) === oi && engine.isBorisBlocked({ stealsOpponentCards: true }, pi);
    if (borisSperrt) await engine.borisGreiftEin(pi, { art: 'hand', quelle: CARD_NAME });
    const kannZahlen = !borisSperrt && (N === 0 || (engine.canAffordGold(pi, N, CARD_NAME) && !engine.goldSpendBlocked(pi))) && !engine.handZugangGesperrt?.(pi);
    const optionen2 = [];
    if (kannZahlen) optionen2.push({ id: 'take', label: N > 0 ? `Pay ${N} Gold — add ${anzeigeName} to your hand` : `Add ${anzeigeName} to your hand`, description: N > 0 ? `${ops.username} receives ${N} Gold.` : 'Your opponent declared 0 Gold.' });
    if (N > 0) optionen2.push({ id: 'steal', label: `Steal ${N} Gold`, description: `${ops.username} loses ${N} Gold, you gain it.` });
    let wahl = optionen2.length === 1 ? optionen2[0].id : null;
    if (optionen2.length > 1) {
      const antwort = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: CARD_NAME, source: CARD_NAME, showCard: CARD_NAME,
        _ceciliaPhase: 'choose', _ceciliaN: N,
        description: `${ops.username} declared ${N} Gold.`,
        options: optionen2, cancellable: false, gerrymanderEligible: true,
      });
      wahl = optionen2.some(o => o.id === antwort?.optionId) ? antwort.optionId : optionen2[0].id;   // nicht abbrechbar
    }

    // HOPT VOR dem Zugende stempeln (s. Kopf ⑤).
    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[engine.heroHoptKey(CARD_NAME, pi)] = gs.turn;

    if (wahl === 'take') {
      if (N > 0) {
        engine._broadcastEvent('gold_steal_burst', { fromPlayer: pi, toPlayer: oi, amount: N });
        const bezahlt = await engine.actionSpendGold(pi, N, { cardName: CARD_NAME });
        if (bezahlt) await engine.actionGainGold(oi, N);
        engine.log('cecilia_pay', { player: ps.username, to: ops.username, amount: N, card: kartenName, paid: !!bezahlt });
        if (!bezahlt) { engine.sync(); await zugBeenden(engine, pi, heroIdx); return true; }
      }
      const ok = await stealBoardCardToHand(engine, pi, inst, CARD_NAME);
      engine.log('cecilia_take', { player: ps.username, card: kartenName, ok: !!ok });
    } else if (wahl === 'steal') {
      const r = await engine.actionStealGold(pi, N, { sourceName: CARD_NAME });
      engine.log('cecilia_steal', { player: ps.username, from: ops.username, amount: N, stolen: r?.stolen || 0 });
    }
    engine.sync();

    // ⑤ Sofort das Zugende.
    await zugBeenden(engine, pi, heroIdx);
    return true;
  },

  // CPU: als Gegner eine Zahl nennen; als Cecilia Karte oder Gold wählen.
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'optionPicker') {
      if (payload._ceciliaPhase === 'declare') {
        // Vorsichtig: etwa ein Drittel des Golds (mindestens 1, wenn vorhanden) — hoch genug, dass Zahlen weh tut, niedrig genug, dass Stehlen nicht alles nimmt.
        const max = Number.isFinite(payload.sliderMax) ? payload.sliderMax : 0;
        return { optionId: String(Math.min(max, Math.max(max > 0 ? 1 : 0, Math.floor(max / 3)))) };
      }
      if (payload._ceciliaPhase === 'choose') {
        const ids = (payload.options || []).map(o => o.id);
        // Eine Karte ist rund 4–6 Gold wert: bei kleiner Zahl die Karte, bei großer das Gold.
        if (ids.includes('take') && (payload._ceciliaN || 0) <= 4) return { optionId: 'take' };
        return { optionId: ids.includes('steal') ? 'steal' : ids[0] };
      }
    }
    if (kind === 'effectTarget') {
      // Erste wählbare Karte; Kreaturen mit den meisten HP bevorzugt.
      const t = (payload?.validTargets || []).filter(x => !x.ineligible);
      if (!t.length) return undefined;
      const wert = (x) => { const i = x._cardInstance || x.cardInstance; return i?.counters?.maxHp ?? i?.counters?.currentHp ?? 0; };
      t.sort((a, b) => wert(b) - wert(a));
      return [t[0].id];
    }
    return undefined;
  },
};
