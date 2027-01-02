// ═══════════════════════════════════════════
//  CARD EFFECT: "Archibald, the Archmage"
//  Hero (350 HP, 30 ATK)
//  Starting abilities: Wisdom + Wisdom
//
//  Once per turn, when Archibald's controller discards a Normal
//  Spell from their hand, the controller may immediately cast that
//  Spell as an additional Action with Archibald. The Spell's level
//  is temporarily increased by 1 for the duration of this cast.
//  Triggers on ANY discard during the controller's own turn (W16f: gedruckt
//  "during your turn" — ein Abwurf im Gegnerzug löst NICHT aus) —
//  Wisdom cost, Acid Rain delete, Magenta self-mill, Forced Discard,
//  etc. all count.
//
//  Eligibility uses the BOOSTED level: a Lv2 Normal Spell becomes
//  Lv3 for the level-requirement check, so Archibald only triggers
//  if his abilities can clear the boosted spell-school requirement.
//  E.g. with Wisdom 2, a discarded Lv1 Spell (boosted to Lv2) is
//  castable for 2 wisdom-cost discards. A discarded Lv2 Spell
//  (boosted to Lv3) exceeds Wisdom 2's coverage — no trigger.
//
//  Per-turn dupe ban: Archibald can never perform 2 of the same
//  Spell name in 1 game-turn. This applies to BOTH discard-trigger
//  casts and regular-from-hand casts uniformly. Enforced via
//  `canPlayCard` and via the discard hook's eligibility filter.
//
//  Batch-aware prompting (Wisdom-style multi-discard):
//  When the discard event fires inside a forced-discard BATCH (e.g.
//  another spell's Wisdom cost paying 2 cards), Archibald defers his
//  prompt — the eligible Normal Spells are queued, and once the
//  entire batch is paid the player is shown a single gallery (or a
//  yes/no confirm if only one of the batch's discards was eligible)
//  to pick which spell to cast (or decline). Mirrors how the engine
//  resolves multi-eligible chain reactions.
// ═══════════════════════════════════════════

const CARD_NAME       = 'Archibald, the Archmage';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
const HOPT_KEY        = 'archibald-discard-cast';
const CAST_LIST_KEY   = '_archibaldSpellsCastThisTurn';
const QUEUE_KEY       = '_archibaldDiscardQueue';

/**
 * Build the eligibility predicate for a discarded spell. Returns the
 * boosted card data + cost if eligible, or null otherwise.
 *
 * Re-checked at prompt time so that anything that changed during a
 * forced-discard batch (Wisdom level shifting? unlikely but cheap to
 * re-validate) is reflected. Filters: alive + functional hero, not
 * already cast this turn, Normal Spell, level passes with +1 boost.
 */
/**
 * „increase its level by 1 for the duration of this use": ein ZUSCHLAG von +1, der NACH allen Senkungen liegt (wie Celia/Shamanic Curse/Ellie, `_levelZuschlaege`) —
 * nicht „gedruckte Stufe + 1, dann senken" (Stufen-Regel 16.12.2026: Castle & Co. senken zuerst, die Erhöhung hebt sie danach wieder auf).
 * `fn` läuft mit dem Zuschlag; er wird danach wieder entfernt.
 */
function erhoehtUm1(engine, ctx, cardName, fn) {
  const z = { pi: ctx.cardOwner, seite: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx: ctx.cardHeroIdx, amount: 1, filter: (c) => c?.name === cardName };
  if (!engine._levelZuschlaege) engine._levelZuschlaege = [];
  engine._levelZuschlaege.push(z);
  try { return fn(); } finally { engine._levelZuschlaege = engine._levelZuschlaege.filter(x => x !== z); }
}

function evaluateEligibility(engine, ps, hero, ctx, cardName) {
  if (!cardName) return null;
  const cardDB = engine._getCardDB();
  const cd = cardDB[cardName];
  if (!cd || cd.cardType !== 'Spell') return null;
  if ((cd.subtype || '').toLowerCase() !== 'normal') return null;

  if (!hero?.name || hero.hp <= 0) return null;
  if (frostStumm(engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return null;

  const cast = hero[CAST_LIST_KEY] || [];
  if (cast.includes(cardName)) return null;

  const boostedCd = cd;   // der Zuschlag (+1) wird NACH den Senkungen aufgeschlagen (`erhoehtUm1`), die Karte selbst bleibt unverändert
  const boostedLevel = (cd.level || 0) + 1;   // stufe-ok: Rohwert der Heldenüberschreibung (`levelOverrideCards`); Castle & Co. senken ihn danach in effectiveCardLevel/heroMeetsLevelReq, die Abwurf-Kopie zählt als aktuelle Stufe +1
  // Styx 28.9.: Stufe/Wisdom am Helden der Brettseite, Hand beim Kontrolleur.
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  // Stufen-Regel (16.12.2026): der Spell liegt in der ABLAGE (`pileSide: 'discard'`) — Ethan („Spells in den Händen, nur solange sie in der Hand sind") senkt ihn nicht, Castle schon.
  if (!erhoehtUm1(engine, ctx, cardName, () => engine.heroMeetsLevelReq(feld, ctx.cardHeroIdx, boostedCd,
    { pileSide: 'discard', ...(feld !== ctx.cardOwner ? { levelSourcePi: ctx.cardOwner } : {}) }))) return null;

  // Wisdom affordability gate. If the cast can ONLY clear the level
  // requirement via a Wisdom discard cost (which is the normal case
  // for Archibald — Wisdom is his only school), the player must
  // actually have enough cards in hand to pay it. Unlike a regular
  // hand-played spell, the discarded spell is ALREADY in the
  // discard pile here, so the full hand counts (no `-1` for the
  // "spell leaves hand on cast" adjustment that the regular spell-
  // play candidate filter uses). 0 cards in hand → no wisdom can
  // be paid → the cast is illegal.
  const wisdomCost = erhoehtUm1(engine, ctx, cardName, () => engine.getWisdomDiscardCost(feld, ctx.cardHeroIdx, boostedCd, undefined, undefined, { pileSide: 'discard' }));
  if (wisdomCost > 0 && ps.hand.length < wisdomCost) return null;

  // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): die Tore des Spells selbst wie bei jedem Effekt-Guss (`kannSofortWirken`, ohne Hand/Stufe/Wisdom — die regelt
  // Archibald oben): Einmal pro Spiel (Divine Gift), `spellPlayCondition`, Divine Gift of Creation, Silence, Thalia, Friendship, Nulled/Silenced, Duigno/Mission („as an additional Action") …
  // `zugUnabhaengig`: „during your turn" prüft der Hook (`gs.activePlayer`); die Ablage kann auch außerhalb der Main/Action Phase passieren.
  if (!engine.kannSofortWirken(ctx.cardOwner, ctx.cardHeroIdx, cardName, feld, { alsZusatzaktion: true, zugUnabhaengig: true })) return null;

  // Anzeige: gedruckte Stufe +1, danach alle Modulationen (Castle & Co.) — die Stufe, mit der der Spell tatsächlich gewirkt wird.
  const angezeigteStufe = erhoehtUm1(engine, ctx, cardName, () => engine.effectiveCardLevel(boostedCd, feld, { heroIdx: ctx.cardHeroIdx, pileSide: 'discard' }));
  return { cd, boostedCd, boostedLevel, angezeigteStufe, wisdomCost };
}

/**
 * Cast a chosen spell with Archibald as the host hero. Pays Wisdom
 * cost (if any) for the boosted level, applies the level override
 * during the cast, fires onPlay + afterSpellResolved exactly the way
 * `performImmediateAction` does, and cleans up. The original copy of
 * the spell is left in the discard pile (it was already discarded by
 * the triggering source — pushing it again would duplicate).
 */
async function castSpellAsArchibald(engine, ctx, hero, cardName, evalResult) {
  const gs = engine.gs;
  const { cd, boostedCd, boostedLevel } = evalResult;

  // Track the spell BEFORE casting so a nested discard re-trigger
  // (Wisdom cost during the cast) sees the dupe ban and skips.
  if (!hero[CAST_LIST_KEY]) hero[CAST_LIST_KEY] = [];
  let eingetragen = false;   // W13 (Q129): bei Abbruch wieder austragen
  if (!hero[CAST_LIST_KEY].includes(cardName)) { hero[CAST_LIST_KEY].push(cardName); eingetragen = true; }

  // ── Wisdom cost on the BOOSTED level ──
  // Archibald's only school is Wisdom, so almost every cast carries
  // a wisdom cost equal to the gap. Pay it BEFORE running onPlay so
  // it lands deterministically — same contract as the regular
  // doPlaySpell flow ("Wisdom is always paid even if the spell is
  // negated, interrupted, or fizzles").

  // Temporary per-card level override so any nested level check
  // mid-cast sees the boosted value.
  const _zuschlag = { pi: ctx.cardOwner, seite: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx: ctx.cardHeroIdx, amount: 1, filter: (c) => c?.name === cardName };
  if (!engine._levelZuschlaege) engine._levelZuschlaege = [];
  engine._levelZuschlaege.push(_zuschlag);

  // Synthesize a cast-context instance. The original copy is
  // already in the discard pile — DO NOT push another copy when the
  // cast resolves.
  const synthInst = engine._trackCard(cardName, ctx.cardOwner, 'hand', ctx.cardHeroIdx, -1);
  // Styx 28.9.: Wirt ist Archibald auf seiner Brettseite (wie der Server bei Uebernahme).
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  if (feld !== ctx.cardOwner) synthInst.heroOwner = feld;
  const rahmen = engine.innererGuss(ctx.cardOwner, cardName, { heroIdx: ctx.cardHeroIdx, heroOwner: feld, stufe: { pileSide: 'discard' } });   // Nachbereitung wie bei jedem Guss (Calm Diatribe, „end your turn", Negation …)
  gs._immediateActionContext = true;
  gs._archibaldCasting = true;
  engine.ablageVerdecken(ctx.cardOwner, cardName);   // die gewirkte Karte zählt und wählt sich nicht selbst (Meditation mischte sich sonst ins Deck und lag zugleich im Löschstapel)
  gs._spellResolutionDepth = (gs._spellResolutionDepth || 0) + 1;
  // ★ v1476 (Als Vorgabe 28.9.: „ändere das bei Archibald unbedingt
  // auch!"): dasselbe Muster wie v1469 in `_castSpellImmediately`. Der
  // Abwurf, der Archibald ausloest, kann MITTEN in einem anderen Zauber
  // passieren (Wisdom-Kosten, Abwurf-Effekte). Bisher schrieb der
  // Nachguss dann in das Schadensprotokoll des aeusseren Zaubers:
  // `afterSpellResolved` des Nachgusses sah auch dessen Ziele (Bartas'
  // „hits exactly 1 target" stieg aus), und der aeussere Zauber sah die
  // Ziele des Nachgusses. Jetzt hat der Nachguss sein EIGENES Protokoll;
  // das aeussere wird danach unveraendert wiederhergestellt.
  const _aeussererLog = gs._spellDamageLog;
  gs._spellDamageLog = engine.neuesZielprotokoll(cardName);
  // v1339: der Guss aus der Ablage wird dem Gegner gezeigt (Engine-Helfer).
  const _auftritt = engine.gussAuftrittBeginnen(cardName, ctx.cardOwner);
  const _cancelVorher = gs._spellCancelled;
  gs._spellCancelled = false;   // W13 (Q129): eigener Abbruchmerker für diesen Guss
  let abgebrochen = false;
  let kettenNegiert = false, limitBleibt = false, geloescht = false;
  // Schulstufe des Wirkers von SEINER Brettseite lesen (übernommener Archibald, `effectiveSchoolLevelForCaster`).
  const _wirkerVorher = gs._wirkerSeite;
  gs._wirkerSeite = { pi: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: feld };
  // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung dieses Nachgusses JETZT (vor Kette und Wirkung); ein Abbruch gibt sie zurück.
  const _ladung = engine.zusatzaktionVorbuchen(ctx.cardOwner);
  // ★ v1323 (Tester-Befund 23.9.): Wisdom zahlt Archibald NACH dem Guss, nur ein Spell, der selbst eine Handkarte spielen lässt, zahlt vorher; ein abgebrochener Guss kostet nichts.
  // Die Hoehe richtet sich nach dem GEHOBENEN Level: der Zuschlag `_zuschlag` gilt hier schon, also nicht noch einmal `erhoehtUm1`.
  let wisdomCost = engine.getWisdomDiscardCost(feld, ctx.cardHeroIdx, boostedCd, undefined, undefined, { pileSide: 'discard' });   // Stufen-Regel: Karte kommt aus der Ablage (Ethan wirkt nicht)

  try {
    // ★ Spielgestalter-Entscheidung 17.11.2026 („performs/uses" = „plays", `engine.performKettenfenster`): der Nachguss öffnet dasselbe Kettenfenster wie ein normal gespielter Spell (Silence, Ghostly
    // Warning, … — die Karte kommt aus der Ablage, nicht aus der Hand: kein Master's Plan). Negiert: der Rumpf läuft nie; der Nachguss zählt als gespielt, keine Wisdom-Kosten (Ghostly Warning/Lunar
    // Eclipse: die Karte wird aus der Ablage gelöscht).
    const _bezahlt = await engine.zahleAktivierungskosten(synthInst);   // Cold Coffin, Eraser Beam …: Kosten vor dem Kettenfenster
    if (!_bezahlt) gs._spellCancelled = true;
    const _pk = !_bezahlt ? {} : await engine.performKettenfenster({ cardName, pi: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: feld, ausHand: false });
    if (_pk.negated) {
      kettenNegiert = true;
      gs._spellNegatedByEffect = true;
      geloescht = !!_pk.negatedToDeleted;
    }
    // Befund 30.11.: der Nachguss liegt während seiner Auflösung als gespielte Karte Archibalds im Auflösungsstapel (wie `_castSpellImmediately`) — sonst sah Cheering Rabbit
    // („first Attack or Spell") ihn nie als Spell dieses Helden (+50 fehlten bzw. hingen am zufällig gleichnamigen äußeren Zauber, `engine.laufenderWurf`).
    if (!kettenNegiert && _bezahlt) {
      engine._pushResolvingPlay(cardName, { seite: feld, heroIdx: ctx.cardHeroIdx });
      try {
        wisdomCost = await engine.mitOffenerWisdom(ctx.cardOwner, wisdomCost, () => engine.runHooks('onPlay', {
          _onlyCard: synthInst, playedCard: synthInst,
          cardName, zone: 'hand',
          heroIdx: ctx.cardHeroIdx,
          _skipReactionCheck: true,
        }));
      } finally { engine._popResolvingPlay(); }
    }

    abgebrochen = !!gs._spellCancelled && !gs._spellNegatedByEffect;
    if (!gs._spellNegatedByEffect && !abgebrochen) {
      const uniqueTargets = [];
      const seen = new Set();
      for (const t of (gs._spellDamageLog || [])) {
        if (!seen.has(t.id)) { seen.add(t.id); uniqueTargets.push(t); }
      }
      await engine.runHooks('afterSpellResolved', {
        spellName: cardName, spellCardData: cd,
        heroIdx: ctx.cardHeroIdx, heroOwner: feld, casterIdx: ctx.cardOwner,
        damageTargets: uniqueTargets,
        isSecondCast: false,
        _skipReactionCheck: true,
      });
      await engine._meldeAusfuehrung(cardName, cd, ctx.cardOwner, feld, ctx.cardHeroIdx);   // Nasty Prank: „performs an Attack or Spell"
    }
    limitBleibt = !!_pk.kette?.negatedLimitBleibt;
    if (!abgebrochen) await rahmen.negiertMelden({ kette: _pk });
  } catch (err) {
    console.error(`[Archibald] cast of "${cardName}" threw:`, err.message);
  } finally {
    engine.ablageAufdecken(ctx.cardOwner, cardName);
    // Der Spell hat sich aufs Brett gelegt (Divine Gift) oder selbst gelöscht: dann liegt er nicht mehr in der Ablage. In der Kette negiert + „delete it" (Ghostly Warning): in den Löschstapel.
    // Regelfolge, keine Entnahme durch einen Effekt → Sperren umgangen.
    if (rahmen.ende({ abgebrochen }).aufsBrett || geloescht) {
      const weg = engine.takeFromPileSync(ctx.cardOwner, 'discard', cardName, { last: true, _bypassPileLock: true, _bypassDiscardLock: true, source: CARD_NAME });
      if (weg && geloescht) engine.legeInStapel(ctx.cardOwner, 'deleted', cardName);
    }
    if (_wirkerVorher === undefined) delete gs._wirkerSeite; else gs._wirkerSeite = _wirkerVorher;
    gs._spellResolutionDepth = Math.max(0, (gs._spellResolutionDepth || 1) - 1);
    delete gs._archibaldCasting;
    // v1476: aeusseres Protokoll zurueck (auch bei Fehler/Abbruch).
    if (_aeussererLog === undefined) delete gs._spellDamageLog;
    else gs._spellDamageLog = _aeussererLog;
    engine._levelZuschlaege = (engine._levelZuschlaege || []).filter(x => x !== _zuschlag);
    if (synthInst.zone === 'hand') rahmen.austragen(synthInst);   // eine Area ist diese Instanz selbst: sie gehört dem Brett
    engine.gussAuftrittBeenden(_auftritt, { abgebrochen: abgebrochen || !!gs._spellCancelled });
    gs._spellCancelled = _cancelVorher;
  }

  // ★ Welle 13 (Al, Q129 – allgemeine Regel für „automatische" Zusatzaktionen): Abbruch der Zielwahl → nichts konsumiert. Die Karte lag und liegt in der
  // Ablage; der Einmal-pro-Zug-Stempel (vom Aufrufer, `resolveTrigger`) und der Eintrag in der Doppelt-Sperre dieses Zuges werden frei, keine Wisdom-Kosten.
  if (abgebrochen) {
    engine.zusatzaktionErstatten(_ladung);   // 14.12.2026: die vorgebuchte Mission-Ladung zurück
    if (eingetragen) hero[CAST_LIST_KEY] = (hero[CAST_LIST_KEY] || []).filter(n => n !== cardName);
    engine.log('archibald_cast_cancelled', { player: gs.players[ctx.cardOwner]?.username, spell: cardName });
    engine.sync();
    return { abgebrochen: true };
  }

  // W36a (Al, 22.10.2026): der Nachguss ist ein gespielter Spell und zaehlt wie jeder (`spellsPlayedThisTurn`; auch ganz negiert, nur ein Abbruch zaehlt nicht).
  await engine.zaehleAlsArt('spell', { pi: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: feld, name: cardName, karte: true });
  // ★ 14.12.2026: Einmal pro Spiel (Divine Gift)/Thalia verbraucht und „as an additional Action" als Aktion gemeldet (Madame Guillotine, Bleeding) — fehlte bisher.
  if (!limitBleibt) engine.effektGussVerbuchen(ctx.cardOwner, cardName);
  await engine.meldeGussAlsAktion(ctx.cardOwner, ctx.cardHeroIdx, cardName, { ...(feld !== ctx.cardOwner ? { heroOwner: feld } : {}), ladung: _ladung });

  if (wisdomCost > 0 && !gs.result && !gs._spellCancelled && !kettenNegiert) {
    gs._archibaldCasting = true;
    try {
      await engine.actionPromptForceDiscard(ctx.cardOwner, wisdomCost, {
        title: 'Wisdom Cost', source: 'Wisdom', selfInflicted: true,
      });
    } finally {
      delete gs._archibaldCasting;
    }
  }
  engine.log('archibald_cast', {
    player: gs.players[ctx.cardOwner]?.username,
    spell: cardName,
    boostedLevel,
  });
  engine.sync();
  await rahmen.folgen();
}

/**
 * Process a candidate list of discarded spells: re-validate each,
 * claim HOPT, prompt the player (single confirm if one eligible,
 * card gallery if 2+), and cast the chosen spell.
 *
 * Used by both the single-discard path (length 1) and the batch path
 * (length N from the queue). When length > 1, the gallery includes
 * a "Don't cast" cancel option.
 */
async function resolveTrigger(ctx, candidateNames) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const ps = gs.players[ctx.cardOwner];
  if (!ps) return;
  const hero = ctx.attachedHero;
  if (!hero) return;

  // Re-entry guard — Archibald's own cast machinery sets this flag
  // around the wisdom-cost discards it triggers, so any Normal Spell
  // discarded as part of THAT can't kick off another resolveTrigger.
  if (gs._archibaldCasting) return;

  // Spielgestalter-Entscheidung 17.11.2026 (G-01): "as an additional Action" ist eine Aktion — unter der Aktionssperre (Overflowing Chalice, Kents Negativ-Gold-Sperre: `areActionsBlocked`) nicht wirkbar.
  if (engine.areActionsBlocked(ctx.cardOwner)) return;

  // Filter to currently-eligible spells (re-evaluate at prompt time).
  // Dedupe by name — a player who discards two copies of the same
  // Normal Spell still gets only one gallery entry (and once cast,
  // the dupe ban naturally blocks the second).
  const seen = new Set();
  const eligible = [];
  for (const name of candidateNames) {
    if (seen.has(name)) continue;
    const ev = evaluateEligibility(engine, ps, hero, ctx, name);
    if (!ev) continue;
    seen.add(name);
    eligible.push({ name, ev });
  }
  if (eligible.length === 0) return;

  // Reserve once-per-turn slot up front so a recursive trigger fired
  // by the cast itself can't double-fire. Refunded on decline.
  if (!engine.claimHOPT(HOPT_KEY, ctx.cardOwner)) return;

  let picked = null;
  if (eligible.length === 1) {
    // Single-target — yes/no confirm prompt.
    const { name, ev } = eligible[0];
    const confirmed = await engine.promptSpellAuswahl(ctx.cardOwner, {   // W48a: Zeitfenster der Spell-Auswahl (keine Surprise aktivierbar)
      type: 'confirm',
      title: CARD_NAME,
      message: `${name} was just discarded — cast it as an additional Action with ${hero.name}? (Level becomes ${ev.angezeigteStufe}.)`,
      showCard: name,
      confirmLabel: '✨ Cast!',
      cancelLabel: 'No',
      cancellable: true,
    });
    if (confirmed) picked = eligible[0];
  } else {
    // Multi-target — gallery prompt with cancel, mirroring the
    // chain-reaction multi-pick UI (engine `_promptReactionsForChain`).
    const cards = eligible.map(({ name, ev }) => ({
      name, source: 'discard',
      // boostedLevel is informational — the gallery's badge formatter
      // ignores unknown keys but cost / level / count are honoured.
      level: ev.angezeigteStufe,
    }));
    const result = await engine.promptSpellAuswahl(ctx.cardOwner, {   // W48a: Zeitfenster der Spell-Auswahl
      type: 'cardGallery',
      stapelFrei: true,   // der Spell bleibt in der Ablage: Ablage-Sperren gelten nicht
      cards,
      title: CARD_NAME,
      description: `${eligible.length} discarded Normal Spells are eligible — pick one to cast as an additional Action with ${hero.name} (level becomes +1), or decline.`,
      cancelLabel: "Don't cast",
      cancellable: true,
    });
    if (result && !result.cancelled && result.cardName) {
      picked = eligible.find(e => e.name === result.cardName);
    }
  }

  if (!picked) {
    // Refund the HOPT — we never actually used the trigger.
    if (gs.hoptUsed) delete gs.hoptUsed[`${HOPT_KEY}:${ctx.cardOwner}`];
    return;
  }

  const res = await castSpellAsArchibald(engine, ctx, hero, picked.name, picked.ev);
  if (res?.abgebrochen && gs.hoptUsed) delete gs.hoptUsed[`${HOPT_KEY}:${ctx.cardOwner}`];   // W13 (Q129): Abbruch der Zielwahl gibt den Stempel zurück
}

module.exports = {
  activeIn: ['hero'],

  /**
   * Block regular-play of any Spell whose name Archibald has already
   * performed this turn (either via the discard trigger or via a
   * previous normal cast).
   */
  canPlayCard(gs, pi, heroIdx, cardData /*, engine */) {
    let hero = gs.players[pi]?.heroes?.[heroIdx];
    // Styx 28.9.: teils ruft die Engine mit dem Kontrolleur — dann ist
    // Archibald der geliehene Held der Gegenseite mit demselben Index.
    if (!hatEffekt(hero, CARD_NAME)) {
      const fremd = (gs.players || []).map(p => p?.heroes?.[heroIdx])
        .find(h => hatEffekt(h, CARD_NAME) && h.charmedBy === pi);
      if (fremd) hero = fremd;
    }
    if (!hero) return true;
    if (cardData?.cardType !== 'Spell') return true;
    const cast = hero[CAST_LIST_KEY] || [];
    return !cast.includes(cardData.name);
  },

  hooks: {
    /** Reset per-turn cast list at every turn boundary. */
    onTurnStart: (ctx) => {
      const hero = ctx.attachedHero;
      if (hero) hero[CAST_LIST_KEY] = [];
    },

    /**
     * Bookkeeping for the dupe ban. Records every Spell Archibald
     * himself just resolved — discard-trigger casts ALSO populate
     * this list pre-emptively (see castSpellAsArchibald) so a nested
     * trigger inside the same resolution can't double-fire.
     */
    afterSpellResolved: (ctx) => {
      if (ctx.casterIdx !== ctx.cardOwner) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: Brettseite des Wirkers muss Archibalds sein.
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      const sd = ctx.spellCardData;
      if (!sd || sd.cardType !== 'Spell') return;
      const hero = ctx.attachedHero;
      if (!hero) return;
      if (!hero[CAST_LIST_KEY]) hero[CAST_LIST_KEY] = [];
      if (!hero[CAST_LIST_KEY].includes(ctx.spellName)) {
        hero[CAST_LIST_KEY].push(ctx.spellName);
      }
    },

    /** Spielgestalter 22.12.2026 („can never perform 2 of the same Spell"): auch ein negierter oder fizzelnder Zauber WURDE gewirkt und sperrt seinen Namen. */
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),

    /**
     * THE per-card trigger. Either resolves immediately (single-
     * discard contexts like Magenta's mill, Cool Repair's recover,
     * or any non-batched discard) or queues for the batch-end hook
     * below if a forced-discard batch is in flight.
     */
    onDiscard: async (ctx) => {
      if (!ctx._fromHand) return;
      if (ctx.playerIdx !== ctx.cardOwner) return;
      const cardName = ctx.discardedCardName || ctx.cardName;
      if (!cardName) return;

      const engine = ctx._engine;
      const gs = engine.gs;

      // W16f (H01-01): gedruckt „during your turn" — ein Abwurf im Zug des Gegners löst nicht aus.
      if (gs.activePlayer !== ctx.cardOwner) return;

      // Re-entry guard — same one castSpellAsArchibald uses.
      if (gs._archibaldCasting) return;

      // Inside a forced-discard batch: defer. The batch-end hook
      // (onForcedDiscardBatchEnd) will sweep the queue and prompt
      // ONCE for whichever spells turn out to be eligible.
      // Die Engine ruft die `onDiscard` eines Sammelabwurfs erst NACH dem Ende der Klammer auf (`_sofortModus: 'ohne'`), Klick-Schleifen zählen in `_abwurfZaehlung`.
      if ((gs._batchDiscardDepth || 0) > 0 || gs._abwurfZaehlung || ctx._sofortModus === 'ohne') {
        if (!ctx.card.counters[QUEUE_KEY]) ctx.card.counters[QUEUE_KEY] = [];
        ctx.card.counters[QUEUE_KEY].push(cardName);
        return;
      }

      // Single-discard path — process this one card's eligibility now.
      await resolveTrigger(ctx, [cardName]);
    },

    /**
     * Fired by the engine after the OUTERMOST forced-discard batch
     * finishes. We sweep whatever this Archibald instance queued
     * during the batch and prompt with a gallery if 2+ eligible,
     * confirm if 1, nothing if 0.
     */
    onForcedDiscardBatchEnd: async (ctx) => {
      const queue = ctx.card.counters?.[QUEUE_KEY];
      if (!queue || queue.length === 0) return;
      // Drain the queue regardless of outcome so a future batch
      // can't accidentally consume stale entries.
      delete ctx.card.counters[QUEUE_KEY];
      await resolveTrigger(ctx, queue);
    },
  },
};
