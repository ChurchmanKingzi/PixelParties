// ═══════════════════════════════════════════
//  GETEILTER KERN: Archetyp „Priests" (Priest of Luna, Priest of Tempeste)
//
//  Beide Karten teilen zwei Bausteine:
//   1. ZUSATZBESCHWOERUNG: „You may shuffle 5 Creatures with different names from
//      your discard pile back into your deck to summon this Creature as an
//      additional Action." → Archer-/Doctor-Fester-Muster: `inherentAction` (nur
//      wenn bezahlbar UND der Weg ueber die normale Aktion nicht offen ist) +
//      `beforeSummon` (Kosten, Abbruch laesst die Karte in der Hand).
//      ★ Spielgestalter 14.12.2026: als erste Aktion der Action Phase bietet
//      `beforeSummon` den Zusatzweg an (wie Archer) — „Ja" mischt 5 zurueck und die
//      Hauptaktion bleibt frei, „Nein" = die Hauptaktion zahlt, nichts wird gemischt.
//   2. KOSTEN DER PASSIVEN: „shuffle 2 Creatures with different names from your
//      discard pile back into your deck" — beide ueber `waehleUndMischen`.
// ═══════════════════════════════════════════

const { isPileCreature, sameCardName, jeNameEinmal } = require('./_hooks');   // gemischt, nicht beschworen: auch Artifact und Surprise Creatures zahlen
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

/** Creatures der Ablage, entdoppelt nach Namen (Galerie-Form). */
function ablageKreaturen(engine, pi, ausser = []) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  const zaehler = new Map();
  for (const n of (ps?.discardPile || [])) {
    if (ausser.some(a => sameCardName(a, n))) continue;   // Queen of Kings [B] und [W] sind EIN Name
    const cd = db[n];
    if (!isPileCreature(cd)) continue;
    zaehler.set(n, (zaehler.get(n) || 0) + 1);
  }
  return [...zaehler.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, count]) => ({ name, source: 'discard', count }));
}

/** Gibt es `n` Creatures mit verschiedenen Namen in der Ablage? */
function kannBezahlen(engine, pi, n) {
  if (require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return false;   // Knight of Kings [B]
  // Z6 (A09-06, A08-09): das Zurueckmischen ist die Kostenzahlung - Hatusbal (gegnerischer Held) und Distracting Crystal (auf der
  // eigenen Hand; Ablage-Herkunft) sperren es, dann ist die Zahlung nicht moeglich.
  if (engine.shuffleBackIntoOwnDeckBlocked?.(pi, { fromHandOrDiscard: true })) return false;
  return jeNameEinmal(ablageKreaturen(engine, pi), k => k.name).length >= n;
}

/**
 * `n` Creatures mit verschiedenen Namen aus der Ablage waehlen (abbrechbar, nichts wird
 * vor dem Ende bewegt) — gibt die Namen zurueck oder null bei Abbruch.
 */
async function waehleKosten(engine, pi, n, titel) {
  const gewaehlt = [];
  while (gewaehlt.length < n) {
    const karten = ablageKreaturen(engine, pi, gewaehlt);
    if (karten.length === 0) return null;
    const w = await engine.promptGeneric(pi, {
      type: 'cardGallery', cards: karten, title: titel, source: titel,
      description: `Choose ${n} Creatures with different names from your discard pile to shuffle back into your deck (${gewaehlt.length + 1}/${n}).`,
      confirmLabel: '🔀 Shuffle back', confirmClass: 'btn-info',
      cancellable: true,
    });
    if (!w || w.cancelled || !w.cardName || !karten.some(k => k.name === w.cardName)) return null;
    gewaehlt.push(w.cardName);
  }
  return gewaehlt;
}

/** Die gewaehlten Creatures ins Deck mischen (Kosten bezahlen). true bei Erfolg. */
async function mischeZurueck(engine, pi, namen, titel) {
  if (engine.shuffleBackIntoOwnDeckBlocked?.(pi, { fromHandOrDiscard: true })) return false;   // Z6 (A09-06, A08-09)
  if (!(await engine._discardOutAllowed(pi, { source: titel }))) return false;
  const bewegt = await engine.actionRecycleCards(pi, namen, { source: titel });
  return bewegt.length === namen.length;
}

/**
 * Vertrag der Zusatzbeschwoerung: Heldenaktion offen? Dann bleibt der normale Summon (die Aktion), sonst
 * (Main Phase oder Aktion schon verbraucht) ist der Zusatzweg die einzige Moeglichkeit.
 */
function zusatzWegGilt(gs, pi) {
  const ps = gs.players[pi];
  if (!ps) return false;
  if (gs.currentPhase !== 3) return true;                       // Main Phase: nur als Zusatzaktion moeglich
  return (ps.heroesActedThisTurn?.length || 0) > 0;             // Action Phase: erst nach der ersten Aktion
}

/**
 * Bausteine fuer ein Priester-Skript: `inherentAction` + `beforeSummon`.
 */
function zusatzBeschwoerung(CARD_NAME) {
  return {
    // W5b-Z1b (Al, Welle 5): No Retreat! erkennt die Zusatzbeschwörung (Kosten = Zurückmischen), BEVOR `beforeSummon` zahlt.
    mischenIstKosten: true,
    shufflesIntoDeckIf(gs, pi, engine, link) {
      // Spielgestalter 23.12.2026: auch die ausgelösten Effekte der Priests („you may shuffle 2 Creatures … to …").
      return !!link && ((link.isInherentAction && link.cardType === 'Creature') || link.cardType === 'TriggeredEffect');
    },
    inherentAction(gs, pi, heroIdx, engine) {
      if (!engine) return false;
      if (!zusatzWegGilt(gs, pi)) return false;
      return kannBezahlen(engine, pi, 5);
    },
    // ★ Spielgestalter 14.12.2026: der Zusatzweg wird auch als erste Aktion der Action Phase angeboten (`beforeSummon`).
    freiwilligeZusatzaktion: true,
    async beforeSummon(ctx) {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
      // der Action Phase nimmt die Beschwörung die Hauptaktion („Hauptaktion zuerst", `ctx.isInherentAction` ist dann falsch). Ist der Weg bezahlbar,
      // fragt der Priester trotzdem (Muster Archer): „Ja" mischt 5 Creatures zurück und die Hauptaktion bleibt frei (`freiwilligeZusatzaktion`),
      // „Nein" = normale Beschwörung mit der Hauptaktion, nichts wird gemischt. Bezahlt eine Gewährung/Bonusaktion oder sperrt Duigno
      // Zusatzaktionen: keine Frage.
      let alsZusatz = false;
      if (!ctx.isInherentAction) {
        if (ctx._isNormalSummon !== true || !kannBezahlen(engine, pi, 5)) return true;
        if (!ZusatzaktionKosten.hauptaktionsFall(engine, pi, ctx.cardHeroIdx, CARD_NAME)) return true;
        const ja = await ZusatzaktionKosten.anbieten(engine, pi, ctx.cardHeroIdx, {
          karte: CARD_NAME,
          message: `Shuffle 5 Creatures with different names from your discard pile back into your deck to summon ${CARD_NAME} as an additional Action? Otherwise it uses this Hero's Action.`,
          confirmLabel: '🔀 Shuffle 5 back (additional Action)',
          kosten: { art: 'karten', quelle: 'ablage', anzahl: 5 },
        });
        if (!ja) return true;              // Normal: die Hauptaktion ist schon verbucht
        alsZusatz = true;
      }
      const namen = await waehleKosten(engine, pi, 5, CARD_NAME);
      if (!namen) return false;                                  // Abbruch: Karte bleibt in der Hand
      if (!(await mischeZurueck(engine, pi, namen, CARD_NAME))) return false;
      engine.log('priest_summon_cost', { player: engine.gs.players[pi]?.username, card: CARD_NAME, shuffled: namen });
      if (alsZusatz) engine.gs._summonModeUpgradedToInherent = pi;   // server.js gibt die Hauptaktion zurück
      return true;
    },
  };
}

module.exports = { ablageKreaturen, kannBezahlen, waehleKosten, mischeZurueck, zusatzWegGilt, zusatzBeschwoerung };
