// ═══════════════════════════════════════════
//  CARD EFFECT: "Black Marketeer"
//  Creature (Summoning Magic Lv0) — 50 HP, kein Angriff
//
//  Drei Klauseln:
//   1. Beim Beschwoeren: bis zu 5 Karten aus der eigenen Ablage ins
//      Deck zurueckmischen, 4 Gold je Karte.
//   2. Einmal je Zug: eine Karte aus der Ablage ins Deck, 4 Gold.
//   3. Nur EINE Beschwoerung je Spieler und Spiel.
//
//  ── ALS VORGABEN (25.8., bindend) ─────────────────────────────
//  · Klausel 3 zaehlt JEDE Beschwoerung von ueberall, auch durch
//    Effekte — nicht nur das regulaere Ausspielen aus der Hand.
//    Ausgenommen ist nur, was gar nicht erst zur Beschwoerung kommt.
//    Vorbild: die Harpyformer, die ihren On-Summon ueber `hooks.onPlay`
//    haengen und damit jede Herkunft erwischen.
//  · Der Riegel gilt JE SPIELER, nicht je Spiel. Beide Seiten duerfen
//    ihren einen Marketeer beschwoeren.
//  · Klausel 1 ist KEINE Kosten, sondern ein durchweg positiver
//    Effekt. Null Karten zu waehlen ist erlaubt, aber schlecht —
//    entsprechend muss die CPU ihn umso hoeher bewerten, je voller die
//    Ablage ist, gedeckelt bei 5.
//  · Klausel 2 nur im EIGENEN Zug, wie bei Haressassin und den anderen
//    aktiven Kreaturen-Effekten.
//
//  ── WARUM DER RIEGEL AUF `gs` LIEGT ───────────────────────────
//  Waehrend der MCTS-Rollouts wird der Spielzustand gesichert und
//  zurueckgerollt. Ein Zaehler ausserhalb von `gs` wuerde von
//  `restore()` NICHT zurueckgedreht — die Suche wuerde den Riegel in
//  einer Planungskopie verbrauchen und er waere im echten Spiel weg.
//  Deshalb steht die Marke unter `gs.players[pi]`, genau wie
//  `_deepseaPerTurnSummoned` beim Rundenlimit der Deepseas.
// ═══════════════════════════════════════════

const CARD_NAME  = 'Black Marketeer';
const GOLD_JE    = 4;
const MAX_PICKS  = 5;

/** Hat dieser Spieler seinen einen Marketeer schon beschworen? */
function schonBeschworen(gs, pi) {
  const ps = gs?.players?.[pi];
  return !!(ps && ps._marketeerSummoned);
}

function markiereBeschworen(ctx) {
  // KOPIERTE On-Summon-Effekte zaehlen NICHT als Beschwoerung dieser
  // Karte — dieselbe Unterscheidung wie beim Deepsea-Rundenlimit:
  // limitiert ist das SUMMONEN, nicht das Ausloesen des Effekts.
  // Monstrosity, die den On-Summon kopiert, hat keinen Marketeer
  // beschworen und darf seinen Riegel nicht verbrauchen.
  if (ctx?._monstrosityCopy) return;
  const ps = ctx?._engine?.gs?.players?.[ctx.cardOwner];
  if (!ps) return;
  ps._marketeerSummoned = true;
}

/**
 * Die eigene Ablage als Galerie - W16d (C01-04): JEDE Karte ist ein eigener Eintrag (kein Entdoppeln), denn „up to 5 cards"
 * zählt Karten, nicht Namen: fünf gleiche Karten sind fünf Wahlen (Muster der Guardian-Beast-Ablagewahl).
 */
function ablageGalerie(ps) {
  return (ps?.discardPile || []).map(n => ({ name: n, source: 'discard' }));
}

/** Kann `pi` gerade Karten aus der Ablage ins Deck mischen? Distracting Crystal auf der Hand und Ablage-Sperren (Staff of Uncontrollable Destruction, Knight of Kings [B]) verhindern es. */
function kannMischen(engine, pi) {
  return (engine?.gs?.players?.[pi]?.discardPile || []).length > 0
    && !engine.shuffleBackIntoOwnDeckBlocked(pi, { fromHandOrDiscard: true })
    && !require('./_pfad-shared').ablageAusgangGesperrt(engine, pi);
}

/** Gemeinsamer Ablauf: Karten waehlen, mischen, Gold gutschreiben. */
async function recycleUndGold(ctx, maxPicks, titelZusatz) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const ps = engine.gs.players[pi];
  const galerie = ablageGalerie(ps);
  if (!galerie.length) return 0;

  const wahl = await ctx.promptCardGalleryMulti(galerie, {
    title: CARD_NAME,
    description: titelZusatz,
    selectCount: Math.min(maxPicks, galerie.length),
    minSelect: 1,
    cancellable: true,
    menuSource: CARD_NAME,
  });
  const gewaehlt = (wahl?.selectedCards || []).slice(0, maxPicks);   // W16d: nie mehr als erlaubt, auch wenn mehr zurückkommen
  if (!gewaehlt.length) return 0;

  const recycelt = await engine.actionRecycleCards(pi, gewaehlt, {
    source: CARD_NAME,
    shuffle: true,
  });
  const anzahl = (recycelt || []).length;
  if (!anzahl) return 0;

  await ctx.gainGold(GOLD_JE * anzahl);
  engine.log('black_marketeer_recycle', {
    player: ps.username, cards: recycelt, count: anzahl, gold: GOLD_JE * anzahl,
  });
  engine.sync();
  return anzahl;
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT (Off Duty …), landet sie nie — „only summon 1 per game" ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ gs, pi }) => { if (gs.players[pi]) gs.players[pi]._marketeerSummoned = true; },

  // Mischt aus der Ablage ins eigene Deck zurueck. Distracting Crystal
  // sperrt genau das, und Hatusbal liest es mit — ohne diese Marke
  // waere die Karte fuer beide unsichtbar.
  shufflesFromHandOrDiscardIntoDeck: true,
  shufflesIntoDeckIf: (gs, pi) => (gs.players[pi]?.discardPile || []).length > 0,   // No Retreat!: leere Ablage = es gibt nichts zu mischen

  activeIn: ['support'],
  creatureEffect: true,

  /**
   * Klausel 3, Vorderseite: die Karte steht gar nicht erst zur
   * Beschwoerung, wenn dieser Spieler seinen Marketeer schon hatte.
   * Client-Ausgrauen und CPU lesen beide hierueber, damit die CPU nie
   * mehr Beschwoerungen bekommt als ein Mensch.
   */
  canSummon(ctx) {
    return !schonBeschworen(ctx?._engine?.gs, ctx?.cardOwner);
  },

  /**
   * W16d (C01-03): Klausel 3 auch am Beschwörungstor (Muster Crum/Albrecht): Effekte, die die Karte aus Ablage/Deck beschwören
   * (Forceful Revival, Necromancy …), laufen durch `beforeSummon` und werden abgewiesen, ohne `canSummon` zu fragen.
   */
  async beforeSummon(ctx) {
    return !schonBeschworen(ctx?._engine?.gs, ctx?.cardOwner);
  },

  /**
   * W16d (C01-03): dieselbe Klausel für Platzierungen durch Effekte (Forceful Revival …) – Vorgabe 25.8.: „zählt JEDE Beschwoerung
   * von ueberall, auch durch Effekte" (Welle 10, Q47: „place" ist eine Subform von „summon"). `actionPlaceCreature` fragt
   * `_eintrittsLimitErreicht` vor jeder Entnahme.
   */
  eintrittsLimitErreicht(engine, pi) {
    return schonBeschworen(engine?.gs, pi);
  },

  /** Klausel 3 stempelt der Eintritt aufs Brett selbst: auch wenn der Einsatz-Effekt unterdrückt ist (The Creepy Clown of Heaven), war es die eine Beschwörung. */
  beimEintritt(engine, pi) {
    const ps = engine?.gs?.players?.[pi];
    if (ps) ps._marketeerSummoned = true;
  },

  /**
   * Klausel 2: einmal je Zug eine Karte recyceln.
   * Die Einmal-je-Zug-Sperre setzt die ENGINE selbst
   * (`hoptUsed['creature-effect:<id>']`), sobald wir `true`
   * zurueckgeben — ein eigener Zaehler waere eine zweite Wahrheit.
   * Abbruch liefert `false` und kostet damit nichts.
   */
  canActivateCreatureEffect(ctx) {
    return kannMischen(ctx?._engine, ctx?.cardOwner);
  },

  async onCreatureEffect(ctx) {
    const anzahl = await recycleUndGold(ctx, 1,
      `Shuffle 1 card from your discard pile back into your deck and gain ${GOLD_JE} Gold.`);
    return anzahl > 0;
  },

  /** „You can only summon 1 per game" gilt auch, wenn Jungle Moat den Einsatz-Effekt auf den Tod verschiebt. */
  beimEinsatzImmer: (engine, inst) => markiereBeschworen({ _engine: engine, cardOwner: inst.controller ?? inst.owner }),

  hooks: {
    /**
     * Klausel 1 + 3, Rueckseite. `onPlay` ist der On-Summon-Vertrag und
     * feuert bei JEDER Herkunft — Hand, Wiederbelebung, Effekt —, genau
     * wie bei den Harpyformern. Wird die Beschwoerung negiert, laeuft
     * der Hook gar nicht erst, und der Riegel bleibt frei.
     */
    onPlay: async (ctx) => {
      markiereBeschworen(ctx);

      const engine = ctx._engine;
      // W11/R4: wirkt nicht → Blob stumm
      // Al, Welle 10 (Q54): Distracting Crystal auf der Hand sperrt auch den
      // Einsatz-Effekt (Ablage ins Deck) — nicht angeboten, die Beschwoerung gilt.
      // Ebenso leere Ablage und Ablage-Sperren.
      if (!kannMischen(engine, ctx.cardOwner)) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4

      const _recycelt = await recycleUndGold(ctx, MAX_PICKS,
        `Shuffle up to ${MAX_PICKS} cards from your discard pile back into your deck `
        + `and gain ${GOLD_JE} Gold each.`);
      if (!_recycelt) await engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: nichts gewählt/recycelt → Blob stumm
    },
  },

  /**
   * CPU-Bewertung (Als Vorgabe: 》umso wertvoller, je mehr Karten im
   * Discard, capping out at 5《).
   *
   * ★ EINSCHRAENKUNG, ehrlich benannt: der vorhandene Vertrag
   * `cpuMeta.handValueAsGoldGain` wird in `estimateHandCardValueFor`
   * als ZAHL gelesen (`typeof goldGain === 'number'`) — er kann den
   * Ablagestand also nicht mitlesen. Der Wert unten ist deshalb eine
   * bewusste Schaetzung fuer die mittlere Partie: drei verwertbare
   * Karten in der Ablage, also 12 Gold.
   *
   * Der Zahlenwert ist nicht wirkungslos: er laeuft durch
   * `computeGoldDemand` und wird gegen den aktuellen Goldbedarf
   * verrechnet — bei gesaettigtem Gold faellt er auf ein Fuenftel, bei
   * Knappheit zaehlt er doppelt. Die Karte wird also situativ bewertet,
   * nur eben nicht nach der Ablage.
   *
   * Fuer die volle Vorgabe muesste `handValueAsGoldGain` auch eine
   * FUNKTION (engine, pi) annehmen duerfen — so wie `cpuMeta.alwaysCommit`
   * es bereits tut. Das ist eine Aenderung an `_cpu.js` und damit am
   * SPIELVERHALTEN aller Decks; mitten im laufenden Sammellauf waeren
   * die Wellen danach nicht mehr vergleichbar. Deshalb erst danach.
   */
  cpuMeta: {
    handValueAsGoldGain: 12,
  },
};
