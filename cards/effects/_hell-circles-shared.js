// ═══════════════════════════════════════════
//  GETEILT: Hell Circles (The Second … The Eighth Circle of Hell)
//
//  Gemeinsame Bausteine der Area-Zauber „Circle of Hell":
//
//    loeschenUndSpielen(engine, pi, name, opts)
//                                  Die Klausel „When this card is deleted by an effect and you
//                                  have not played a deleted Area yet this turn, you may
//                                  immediately delete all Areas you control and play this deleted
//                                  Spell as an additional Action."
//    alleEigenenAreasLoeschen(engine, pi, quelle)
//    verlaesstBrett(ctx)           true, wenn DIESE Karte gerade ihre Area-Zone verlaesst; liefert
//                                  { nachZone: 'discard' | 'deleted', source }.
//    cpuBejahen                    cpuResponse: Confirm-Prompts bejahen.
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • „Deleted" greift fuer JEDEN Loeschweg, ob die Karte aus Hand, Deck, Ablage oder vom Brett
//    kommt: die Engine meldet jeden Eintrag in den Geloescht-Stapel (`_geloeschtMeldung`) an das
//    Kartenskript (`onDeletedFromAnywhere`), und zwar als Nach-Ketten-Aktion, sobald das Brett
//    ruhig ist (am Zugbeginn/-ende sofort). „By an effect" ist keine Einschraenkung auf bestimmte
//    Quellen — alles ausser der eigenen Rueckholung der Klausel.
//  • „Have not played a deleted Area yet this turn": `ps._deletedAreaPlayedTurn`. Der Stempel
//    wird gesetzt, sobald es kein Zurueck mehr gibt (nach dem unumkehrbaren Loeschen der Areas, vor
//    dem abbrechbaren Spiel-Dialog) und bei Abbruch des Dialogs wieder aufgehoben. Durch das Loeschen
//    ausgeloeste Angebote anderer Kreise laufen erst danach (Warteschlange) und sehen den Endstand.
//  • „Play as an additional Action": die Karte wird DIREKT aus dem Geloescht-Stapel gewirkt (nie ueber die
//    Hand): ohne moeglichen Wirker entfaellt das Angebot still; nach „Ja" fragt die Engine bei mehreren
//    Wirkern sofort „Which Hero casts …?" (mit Abbrechen — dann bleibt alles unberuehrt, auch die Sperre),
//    bei genau einem wirkt dieser ohne Rueckfrage. Das Wirken laeuft ueber `_castSpellImmediately`
//    (Schulpruefung, Kette, Zusatzaktion) mit einem Wegwerf-Pool statt der Hand.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const HELL_AREA_COMMON = 'delete_play';

/**
 * W84a: sichtbare Rueckmeldung statt stillem Nichts, wenn eine gerade geloeschte Circle ihr Angebot NICHT machen darf, weil die Einmal-pro-Zug-Sperre schon verbraucht ist
 * (not played a deleted Area yet this turn / Third: only once per turn). Zeigt die Karte als FIZZLED (wie jeder Effekt, der nach dem Ausloesen nichts tun kann) mit Logzeile;
 * kein Dialog, kein Warten auf eine Antwort. Nicht bei Loeschungen, die ein anderes Circle-Angebot selbst ausgeloest hat (Kreis A loescht Kreis B) - das waere Rauschen.
 */
async function sperreHinweis(engine, pi, name, grund) {
  if (engine._laufenderEintrag?.folge) return;
  await engine.zeigeFizzle?.(name, { playerIdx: pi, grund, log: true });
}

/** Verlaesst GENAU DIESE Karte gerade ihre Area-Zone? */
function verlaesstBrett(ctx) {
  if (ctx.fromZone !== 'area') return null;
  if (ctx.leavingCard && ctx.leavingCard.id !== ctx.card.id) return null;
  if (ctx.fromOwner !== undefined && ctx.fromOwner !== ctx.cardOwner) return null;
  return { nachZone: ctx.toZone === 'deleted' ? 'deleted' : 'discard', source: ctx.source || null };
}

/** Alle Areas unter `pi`s Kontrolle loeschen (eigene Klausel — ohne Schutzfenster). */
async function alleEigenenAreasLoeschen(engine, pi, quelle) {
  const insts = engine.getAreas(pi).slice();
  for (const inst of insts) {
    await engine.deleteArea(inst, quelle, { skipProtection: true, _skipLimitEnforce: true });
  }
  return insts.length;
}

/** Alle lebenden Helden, die `pi` gerade führt (auch übernommene; `owner` = Brettseite) und die `name` als Zusatzaktion wirken koennen (als Ziel-Eintraege fuer
 *  `promptEffectTarget`). Reine Probe: die Karte liegt nur fuer die Dauer der Abfrage hinten in der Hand
 *  (kein Zustandsversand, keine Instanz). */
function moeglicheWirker(engine, pi, name) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): „as an additional Action" — Duigno/Mission sperren sie (`getHeroEligibleActionCards` prüft das nicht).
  if (engine.zusatzaktionGesperrt(pi)) return [];
  const alteLaenge = ps.hand.length;
  ps.hand[alteLaenge] = name;   // engine-direkt-ok: reine Probe (Wirkerliste), im finally sofort zurückgesetzt, kein Versand
  const out = [];
  try {
    for (const { physOwner: seite, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
      if (h.hp <= 0) continue;
      if (engine.isHeroIncapacitated(seite, hi)) continue;   // ★ 14.12.2026: ein eingefrorener/betäubter/gebundener Held führt keine Aktion aus (die Liste unten prüft das nicht)
      if (engine.getHeroEligibleActionCards(pi, hi, seite !== pi ? seite : null, { ohneAreaKapazitaet: true }).includes(name)) {   // Als Fix (Al 27.10.): die Circles loeschen ihre Areas erst NACH der Wirkerwahl — kein Fassungsvermoegen-Tor davor
        out.push({ id: `hero-${seite}-${hi}`, type: 'hero', owner: seite, heroIdx: hi, cardName: h.name });
      }
    }
  } finally {
    ps.hand.length = alteLaenge;   // engine-direkt-ok: Rücksetzen der Probe
  }
  return out;
}

/** „Which Hero casts …?" unter `wirker` (aus `moeglicheWirker`); bei einem keine Frage. null = abgebrochen. */
async function wirkerWaehlen(engine, pi, name, wirker, { cancellable }) {
  if (wirker.length <= 1) return wirker[0] || null;
  const pick = await engine.promptEffectTarget(pi, wirker, {
    title: name,
    description: `Which Hero casts ${name}?${cancellable ? ' (Cancel leaves it in the deleted pile.)' : ''}`,
    confirmLabel: '🔥 Cast!',
    confirmClass: 'btn-danger',
    cancellable,   // pflichtwahl: ohne Abbruch nur, wo die Karte schon aufgedeckt ist (The Third Circle of Hell)
    exclusiveTypes: true,
    maxPerType: { hero: 1 },
    maxTotal: 1, anwenderWahl: true,
  });
  if (!pick || pick.length === 0) return cancellable ? null : wirker[0];
  return wirker.find(w => w.id === pick[0]) || wirker[0];
}

/**
 * `name` mit `held` als Zusatzaktion wirken, ohne dass die Karte je auf die Hand kommt (ein Wegwerf-Pool ersetzt sie): kein Handzugang, den Skeleton Demon & Co. saehen. Der Aufrufer hat sie
 * schon aus ihrem Stapel genommen. `vonStapel`: von dort fliegt die Area ins Feld; `pool` ([name]): liegt die Karte nach einem gescheiterten Guss noch darin, ist sie nirgendwo angekommen. true = gespielt (auch negiert).
 */
async function ohneHandWirken(engine, pi, name, held, { by, vonStapel, pool = [name] }) {
  let res = null;
  engine._areaFromPile = vonStapel;
  try {
    res = await engine._castSpellImmediately(pi, held.heroIdx, name, {
      fromZone: 'hand', pool, poolIndex: 0, by, alsZusatzaktion: true, eigenerPreis: true, ...(held.owner !== pi ? { heroOwner: held.owner } : {}),
    });
  } catch (err) {
    console.error(`[${by}] Wirken ohne Hand (${name}):`, err.message);
  } finally { delete engine._areaFromPile; }
  return !!res && !res.cancelled;
}

/** Karte still (ohne „wenn geloescht"-Meldung) aus dem Geloescht-Stapel nehmen. */
async function ausGeloeschtEntnehmen(engine, pi, name, quelle) {
  engine._geloeschtStumm = (engine._geloeschtStumm || 0) + 1;
  try { return !!(await engine.takeFromPile(pi, 'deleted', name, { source: quelle })); }
  finally { engine._geloeschtStumm--; }
}

/** Nicht gewirkte Karte still zurueck in den Geloescht-Stapel. */
function inGeloeschtZurueck(engine, pi, name) {
  const ps = engine.gs.players[pi];
  engine._geloeschtStumm = (engine._geloeschtStumm || 0) + 1;
  try {
    engine.legeInStapel(pi, 'deleted', name, { still: true });   // stumm (`_geloeschtStumm`): die Karte war nie weg
  } finally { engine._geloeschtStumm--; }
  engine.sync();
}

/**
 * Die gemeinsame Klausel (2.–8. Kreis). `opts.verbotenWennQuelleSelbst` ist unbenutzt; die Karten
 * unterscheiden sich im Wortlaut („by an effect" / „by another card's effect"), nicht im Ablauf.
 *
 * Ablauf: ohne moeglichen Wirker kein Angebot → Ja/Nein → bei mehreren Wirkern DIREKTE Wirker-Wahl
 * (mit Abbrechen, noch vor jeder Aenderung am Brett), bei einem Wirker sofort → alle eigenen Areas
 * loeschen → Karte direkt aus dem Geloescht-Stapel wirken (NICHT ueber die Hand).
 */
async function loeschenUndSpielen(engine, pi, name, opts = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return false;
  if (ps._deletedAreaPlayedTurn === gs.turn) { await sperreHinweis(engine, pi, name, 'deleted_area_already_played_this_turn'); return false; }
  if (!(ps.deletedPile || []).includes(name)) return false;          // inzwischen weg (z. B. zurueckgeholt)
  let wirker = moeglicheWirker(engine, pi, name);
  if (wirker.length === 0) return false;                             // kein Wirker → Angebot entfaellt still
  // Als Fix (Al 27.10.): haelt eine UNENTFERNBARE eigene Area (Gigalopolis) die Zone auch nach dem Loeschen besetzt, kann der Sofort-Guss (Area-Fassungsvermoegen) den Kreis nicht legen — dann gar nicht erst
  // anbieten (sonst waeren die anderen Areas schon geloescht und der Replay scheiterte). Ohne unentfernbare Area ist nach dem Loeschen immer Platz.
  if (!engine.areaPlatzNachAbraeumen(pi, name)) return false;

  await engine.showTriggeredEffect?.(name, { playerIdx: pi });
  const antwort = await engine.promptSpellAuswahl(pi, {   // W48a: Zeitfenster der Spell-Auswahl (keine Surprise aktivierbar)
    type: 'confirm',
    title: name,
    message: `"${name}" was deleted! Delete all Areas you control and play it as an additional Action?`,
    showCard: name,
    confirmLabel: '🔥 Play it!',
    cancelLabel: 'No',
    cancellable: true,
    gerrymanderEligible: true,
  });
  if (!engine._confirmSaidYes(antwort)) return false;

  // Wirker-Wahl (mit Abbrechen) — VOR dem unumkehrbaren Loeschen der Areas.
  wirker = moeglicheWirker(engine, pi, name);                        // das Brett kann sich waehrend der Abfrage geaendert haben
  if (wirker.length === 0 || !(ps.deletedPile || []).includes(name)) return false;
  const held = await wirkerWaehlen(engine, pi, name, wirker, { cancellable: true });
  if (!held) return false;                                           // Abbruch: nichts geschieht, keine Sperre

  const sperreVorher = ps._deletedAreaPlayedTurn;
  await alleEigenenAreasLoeschen(engine, pi, name);

  if (!(ps.deletedPile || []).includes(name)) return false;
  if (!(await ausGeloeschtEntnehmen(engine, pi, name, name))) return false;
  ps._deletedAreaPlayedTurn = gs.turn;   // ab hier gibt es kein Zurueck mehr (die Areas sind weg)

  // Die Karte wird direkt aus dem Geloescht-Stapel gewirkt.
  const pool = [name];
  const gewirkt = await ohneHandWirken(engine, pi, name, held, { by: name, vonStapel: 'deleted', pool });
  if (!gewirkt) {
    // Der Guss kam nicht zustande (Abbruch in der Karte, Fehler): Karte zurueck, Sperre wieder auf.
    // `pool` = die eine entnommene Kopie; nach dem Namen im Stapel gefragt, ginge sie neben einer zweiten Kopie verloren.
    if (pool.length && !engine.getAreas(pi).some(i => i.name === name)) inGeloeschtZurueck(engine, pi, name);
    ps._deletedAreaPlayedTurn = sperreVorher;
  }
  engine.log('hell_circle_replayed', { player: ps.username, card: name, played: gewirkt, hero: held.cardName });
  engine.sync();
  return gewirkt;
}

const cpuBejahen = {
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
};

module.exports = {
  HELL_AREA_COMMON, verlaesstBrett, alleEigenenAreasLoeschen, sperreHinweis,
  loeschenUndSpielen, moeglicheWirker, wirkerWaehlen, ohneHandWirken, ausGeloeschtEntnehmen, inGeloeschtZurueck, cpuBejahen, hasCardType,
};
