// ═══════════════════════════════════════════
//  CARD EFFECT: "Taio, Absorber of the Mountain's Heart"
//  Ascended Hero — 600 HP / 120 ATK
//  Ascension bonus (printed): Fighting 3 OR Destruction Magic 3
//  (W71a, Al: ODER, nicht UND - der Spieler waehlt EINE der beiden)
//
//  Ascension condition (enforced by `taio-the-sun-fencer.js`):
//    • Base Taio is "Taio, the Sun Fencer"
//    • The Sun Sword equipped
//    • Has defeated an opp Hero with an Attack or Destruction Magic
//      Spell this game (persistent flag set by Sun Fencer's onHeroKO).
//
//  Effect (once per turn, during your turn):
//    When this Hero performs an Attack or Destruction Magic Spell,
//    it may immediately perform a Destruction Magic Spell or Attack
//    (whichever it didn't use) from your deck or hand as an
//    additional Action.
//
//  Wiring:
//    • Ascension bonus: `performAscensionBonus(['Fighting',
//      'Destruction Magic'])` - die Liste sind ALTERNATIVEN (W71a):
//      "Choose one", nur die gewaehlte Ability wird bis Stufe 3
//      angelegt. Mirrors Arthor Inheritor / every other Ascended Hero
//      that uses the canonical engine helper.
//    • Trigger: `afterSpellResolved` — fires after Spell/Attack
//      resolution (parity with Bartas, Archibald, etc.). Gated to:
//        - own turn (`isMyTurn`),
//        - cast by THIS hero (`casterIdx + heroIdx` match),
//        - cardType Attack OR Spell with Destruction Magic school,
//        - `isSecondCast: false` (defense against re-entry — HOPT
//          already blocks but the flag keeps the intent obvious).
//    • Candidate pool: every Attack / DM Spell of the OPPOSITE type
//      in `mainDeck` + `hand` that this Hero meets the level req
//      for. Dedup BY NAME in the gallery (hand first; deck adds
//      uniques). The cast pulls the chosen name from hand if
//      available, else from deck (and shuffles).
//    • Prompt is cancellable — HOPT is claimed only at the COMMIT of the
//      follow-up (Welle 13, Al Q129: confirmed target choice), so neither
//      a declined gallery nor a cancelled target pick burns the slot.
//    • Resolution: synthesize a hand-zone CardInstance and fire
//      `onPlay` + `afterSpellResolved` exactly like
//      `engine.performImmediateAction`'s Spell/Attack branch.
//      `_immediateActionContext` + `_spellResolutionDepth` are
//      bumped so the cast resolves like a real additional Action
//      (no main-action consumption, end-turn gated). Pushed to
//      discard + untracked at the end.
//    • Wisdom (level-gap) cost is paid via
//      `getWisdomDiscardCost` + `actionPromptForceDiscard` — the
//      same contract Archibald and `performImmediateAction` use,
//      so a Spell that would normally need Wisdom coverage still
//      pays its cost here.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const { handIndicesWithoutResolving } = require('./_hand-resolve');
const CARD_NAME = 'Taio, Absorber of the Mountain\'s Heart';
const HOPT_KEY  = 'taio-mountains-heart-followup';

module.exports = {
  jeSpellEinmal: 'Destruction Magic',   // Chaos Magic und der Destruction Spell, zu dem sie wurde, sind EIN Spell (Engine `_wurdeZu`)
  activeIn: ['hero'],

  // Als Vorgabe 29.9.: `heroOwner` = Brettseite eines geliehenen Helden.
  async onAscensionBonus(engine, pi, heroIdx, heroOwner) {
    await engine.performAscensionBonus(pi, heroIdx, ['Fighting', 'Destruction Magic'], heroOwner);
  },

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterAttackPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      if (ctx.isSecondCast) return;          // defense against trigger recursion
      if (ctx._engine.gs._taioNachguss) return;   // W13 (Q129): HOPT wird erst beim Commit gestempelt – bis dahin sperrt dieser Merker die Verschachtelung
      if (!ctx.isMyTurn) return;
      if (ctx.casterIdx !== ctx.cardOwner) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: Wirker = dieser Held (Brettseite + Index). Als Vorgabe
      // 29.9.: ein uebernommener Taio wirkt den Nachguss auf seiner
      // Brettseite (`feld`), Hand/Deck/Ablage beim Kontrolleur.
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;

      const spellData = ctx.spellCardData;
      if (!spellData) return;
      const justCast = _classifyCast(spellData);
      if (!justCast) return;                 // not an Attack or DM Spell

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;

      // Don't fire if the HOPT is already spent — but don't CLAIM
      // it yet (we only burn the slot on accept, not on decline).
      const hoptStorageKey = `${HOPT_KEY}:${pi}`;
      if (gs.hoptUsed?.[hoptStorageKey] === gs.turn) return;

      // Build the candidate list — opposite type, from deck + hand,
      // playable by this Hero (level + school via heroMeetsLevelReq).
      const targetType = justCast === 'Attack' ? 'DMSpell' : 'Attack';
      const candidates = _collectCandidates(engine, pi, heroIdx, targetType, feld);
      if (candidates.length === 0) return;

      const galleryCards = candidates.map(c => ({
        name: c.name, source: c.source,
      }));

      const result = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: galleryCards,
        title: CARD_NAME,
        description: `${hero.name} just performed ${justCast === 'Attack' ? 'an Attack' : 'a Destruction Magic Spell'}! `
          + `You may pick ${targetType === 'Attack' ? 'an Attack' : 'a Destruction Magic Spell'} `
          + 'from your deck or hand to perform as an additional Action.',
        cancelLabel: 'Skip',
        cancellable: true,
      });

      if (!result || result.cancelled || !result.cardName) return;

      // Resolve the pick: der gewählte Eintrag (Name + Quelle); nennt die Antwort keine Quelle, Hand vor Deck.
      const pickedName = result.cardName;
      const picked = candidates.find(c => c.name === pickedName && c.source === result.source)
                  || candidates.find(c => c.name === pickedName && c.source === 'hand')
                  || candidates.find(c => c.name === pickedName);
      if (!picked) return;

      // ★ Welle 13 (Al, Q129): die Galerie-Wahl ist NICHT der Zusagepunkt. Die Karte bleibt in Hand/Deck und der Einmal-pro-Zug-Stempel bleibt
      // frei, bis die Zielwahl des Nachgusses bestätigt ist; erst dann wird bewegt und gestempelt (`_castAsAdditionalAction`). Abbruch kostet nichts.
      await _castAsAdditionalAction(engine, pi, heroIdx, picked, feld);
    },
  },
};

// ═══════════════════════════════════════════
//  Helpers
// ═══════════════════════════════════════════

/** Returns 'Attack' | 'DMSpell' | null. */
function _classifyCast(cd) {
  if (!cd) return null;
  if (cd.cardType === 'Attack') return 'Attack';
  if (cd.cardType === 'Spell') {
    if (cd.spellSchool1 === 'Destruction Magic' || cd.spellSchool2 === 'Destruction Magic') {
      return 'DMSpell';
    }
  }
  return null;
}

/**
 * Test whether `cd` matches the requested follow-up `kind`.
 * 'Attack'   → cardType === 'Attack'
 * 'DMSpell'  → cardType === 'Spell' and either spellSchool is
 *              Destruction Magic.
 */
function _matchesKind(cd, kind) {
  if (!cd) return false;
  if (kind === 'Attack') return cd.cardType === 'Attack';
  return cd.cardType === 'Spell'
      && (cd.spellSchool1 === 'Destruction Magic' || cd.spellSchool2 === 'Destruction Magic');
}

/**
 * Build the deck+hand candidate list of opposite-type plays. Hand
 * entries first; gleicher Name in Hand und Deck = zwei Einträge
 * („Mehrere Quellen = ein Picker", CARD_API); each entry is `{ name, source: 'hand' | 'deck' }`. Filter by
 * `heroMeetsLevelReq` so the player doesn't see un-castable picks.
 */
function _collectCandidates(engine, pi, heroIdx, kind, feld = pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  // Spielgestalter-Entscheidung 18.11.2026 (Aktionssperre sperrt "as an additional Action"): die Hand-Seite filtert `getHeroEligibleActionCards` schon, die Deck-Seite unten nicht — unter der
  // Aktionssperre (Overflowing Chalice, Kents Negativ-Gold-Sperre: `areActionsBlocked`) gibt es gar keine Kandidaten.
  if (engine.areActionsBlocked(pi)) return [];
  const cardDB = engine._getCardDB();
  const out = [];
  const seen = new Set();

  // Hand candidates — delegate to the canonical action-eligibility
  // helper. `getHeroEligibleActionCards` already runs the full gate
  // set (heroMeetsLevelReq + spellPlayCondition + Wisdom hand-cost +
  // Reaction-subtype gate + oncePerGame + per-hero action lock /
  // action limit), so we just intersect its hand-pool with the kind
  // filter. This is what fixes Flame Avalanche etc. from appearing
  // when their `spellPlayCondition` would refuse the cast.
  const handEligible = engine.getHeroEligibleActionCards(pi, heroIdx, feld) || [];
  for (const name of handEligible) {
    if (seen.has(`${name}|hand`)) continue;
    const cd = cardDB[name];
    if (!_matchesKind(cd, kind)) continue;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): dieselben Tore wie ein Effekt-Guss (`kannSofortWirken`): Frost/Betäubung, Duigno/Mission („as an additional Action"),
    // Rioting Village, Nasty Prank, Divine Gift of Creation, Thalia … — ohne Hand, Stufe und Wisdom (die prüft dieser Sammler selbst).
    if (!engine.kannSofortWirken(pi, heroIdx, name, feld, { alsZusatzaktion: true, ausHand: true })) continue;
    seen.add(`${name}|hand`);
    out.push({ name, source: 'hand' });
  }

  // Deck candidates — `getHeroEligibleActionCards` only walks hand,
  // so for the deck pool we replicate the same per-card gates
  // manually. Order mirrors the helper's checks so future additions
  // to the eligibility contract stay easy to backport here.
  if (require('./_pfad-shared').deckAusgangGesperrt(engine, pi)) return out;   // Knight of Kings [B]: nur die Hand
  for (const name of [...(ps.mainDeck || [])].sort((a, b) => a.localeCompare(b))) {   // nie in Deckreihenfolge zeigen (nach einem Abbruch wird nicht gemischt)
    if (seen.has(`${name}|deck`)) continue;
    const cd = cardDB[name];
    if (!cd) continue;
    if (!_matchesKind(cd, kind)) continue;
    if (engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) continue;   // Als Ruling (Al 27.10.): Reality Crack („cannot play another Area") / Shipwrecked — die Hand-Seite filtert `getHeroEligibleActionCards`, das Deck hier; Als Fix (Al 27.10.): auch ohne Platz/als Dublette nicht
    const script = loadCardEffect(name);
    // Reaction subtype is not proactively castable unless opted in.
    const unterarten = (cd.subtype || '').toLowerCase().split('/').map(t => t.trim());
    if (unterarten.includes('reaction') && !script?.proactivePlay) continue;
    // Surprises und Karten, die aus der Hand nichts bewirken, sind keine Aktion (wie Friedhelm).
    if (unterarten.includes('surprise') || script?.neverPlayable || typeof script?.canPlayFromHandIdx === 'function') continue;
    if (typeof script?.canPlayWithHero === 'function') {
      try { if (!script.canPlayWithHero(engine.gs, pi, heroIdx, cd, engine)) continue; } catch { /* kaputtes Tor sperrt nicht */ }
    }
    // Als Vorgabe 29.9.: Stufe am Helden (`feld`), Ermaessigungen beim Kontrolleur.
    // Die Karte liegt im DECK: weder der Rabatt einer gleichnamigen Handkopie noch Mana Absorbing Crystal („Spells in your hand") gelten für sie.
    if (!engine.heroMeetsLevelReq(feld, heroIdx, cd, { pileSide: 'deck', ...(feld !== pi ? { levelSourcePi: pi } : {}) })) continue;
    if (cd.cardType === 'Spell') {
      // Wisdom-cost affordability. For a deck card the cast doesn't
      // remove a slot from hand the way a hand-played Spell does,
      // so the full hand counts toward paying the cost.
      const wisdomCost = engine.getWisdomDiscardCost(feld, heroIdx, cd, undefined, feld !== pi ? pi : undefined, { pileSide: 'deck' });
      if (wisdomCost > 0 && (ps.hand || []).length < wisdomCost) continue;
    }
    if (script?.oncePerGame) {
      const opgKey = script.oncePerGameKey || name;
      if (ps._oncePerGameUsed?.has(opgKey)) continue;
    }
    if (!engine.spielbedingungErfuellt(script, pi, true)) continue;
    if (!engine.kannSofortWirken(pi, heroIdx, name, feld, { alsZusatzaktion: true })) continue;   // ★ 14.12.2026: s. o. — vorher fehlten hier alle Karten-/Spielersperren (Creation, Rioting Village, Silence …)
    seen.add(`${name}|deck`);
    out.push({ name, source: 'deck' });
  }
  return out;
}

/**
 * Resolve the chosen card as an additional Action with Taio.
 * Mirrors `performImmediateAction`'s Spell/Attack branch.
 *
 * ★ Welle 13 (Al, Q129) — ALLGEMEINE REGEL für „automatische" Zusatzaktionen: „Bricht man die Zielwahl ab, soll die Karte gar nicht erst
 * konsumiert werden. Bis man die committed hat, verbleibt sie einfach in Hand/Deck, erst danach wird sie bewegt. Und once per turn/game wird
 * natürlich auch erst dann konsumiert." Hier:
 *   • HAND: die Karte bleibt in der Hand (`engine.innererGuss`: zählt dabei nicht zur Hand), bis der Guss aufgelöst ist.
 *   • DECK: die Karte bleibt im Deck, bis der COMMIT feuert (erste bestätigte Abfrage des Gusses bzw. sein Ende ohne Abfrage – derselbe
 *     Zusagepunkt wie der Kartenauftritt, `_zusageAuftrittVormerken`); dann Entnahme, Mischen, Auftritt für den Gegner.
 *   • Der Einmal-pro-Zug-Stempel wird im selben Commit gesetzt. Abbruch (`gs._spellCancelled`) lässt alles unberührt: Karte in Hand/Deck,
 *     Stempel frei, keine Wisdom-Kosten. Ein Abbruch NACH dem Commit (mehrstufige Wahl) gibt Karte und Stempel zurück.
 */
async function _castAsAdditionalAction(engine, pi, heroIdx, picked, feld = pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const cardDB = engine._getCardDB();
  const cardName = picked.name;
  const cardData = cardDB[cardName];
  if (!cardData) return;

  const fromDeck = picked.source !== 'hand';
  // Quelle prüfen, ohne etwas zu bewegen.
  let vorratHandel = null, platz = -1;
  if (!fromDeck) {
    const q = engine.handOderVorratKopie(pi, cardName, { heroIdx });   // die Handkopie mit der niedrigsten Stufe, sonst Crestinas Vorrat
    if (!q) return;                                              // raced — bail
    if (q.ausVorrat) { vorratHandel = engine.vorratStillInDieHand(pi, cardName); if (!vorratHandel) return; }   // für die Dauer des Gusses still am Ende der Hand (wie Learning)
    platz = q.ausVorrat ? ps.hand.length - 1 : q.idx;
  } else {
    if (ps.mainDeck.indexOf(cardName) < 0) return;               // raced — bail
    if (!engine.pileOutAllowed(pi, 'deck', { source: CARD_NAME })) return;   // Stapel-Sperre (Knight of Kings [B] …)
  }

  // COMMIT: Stempel + (Deck) Entnahme, Mischen, Auftritt. Synchron und idempotent – feuert am Zusagepunkt.
  let committed = false, deckGenommen = false, deckIdx = -1;
  const commit = () => {
    if (committed) return;
    committed = true;
    engine.claimHOPT(HOPT_KEY, pi);
    if (fromDeck) {
      // Entnahme jetzt, gemischt wird erst nach einem aufgelösten Guss (ein späterer Abbruch stellt das Deck exakt wieder her).
      const g = engine.takeFromPileSync(pi, 'deck', cardName, { source: CARD_NAME });
      if (g) {
        deckGenommen = true; deckIdx = g.idx;
        engine._broadcastEvent('deck_search_add', { cardName, playerIdx: pi, castOnly: true });
      }
    }
  };
  const zusage = engine._zusageAuftrittVormerken(commit, pi);

  const inst = engine._trackCard(cardName, pi, 'hand', heroIdx, -1);
  if (!fromDeck) inst.originalOwner = engine._handOriginAt(ps, platz) ?? pi;   // gestohlene Karte: Area und Anhängsel bleiben Karten ihres Besitzers
  inst._spielInstanz = true;   // neben der Handinstanz (`istSpielInstanz`)
  const stufe = fromDeck ? { pileSide: 'deck' } : vorratHandel ? {} : { handIdx: platz };
  if (feld !== pi) inst.heroOwner = feld;   // Als Vorgabe 29.9.: Wirker auf der Brettseite
  // Wirker-Seite fuer Stufenabfragen (wie doPlaySpell).
  const _wirkerVorher = gs._wirkerSeite;
  gs._wirkerSeite = { pi, heroIdx, heroOwner: feld };

  let verbleib;
  gs._taioNachguss = true;
  const rahmen = engine.innererGuss(pi, cardName, { heroIdx, heroOwner: feld, aufHand: !fromDeck, platz: fromDeck ? null : platz, stufe });   // eigene, nicht negierte Karte mit eigenem Verbleib — nicht die auslösende Attack
  gs._immediateActionContext = true;
  const _cancelVorher = gs._spellCancelled;
  gs._spellCancelled = false;
  // ★ v1476: eigenes Schadensprotokoll fuer den Nachguss (wie v1469 in
  // `_castSpellImmediately`) — sonst saehe `afterSpellResolved` auch die
  // Ziele des aeusseren Zaubers (Bartas' „exactly 1 target“) und umgekehrt.
  const _aeussererLog = gs._spellDamageLog;
  gs._spellDamageLog = engine.neuesZielprotokoll(cardName);
  gs._spellResolutionDepth = (gs._spellResolutionDepth || 0) + 1;
  // v1339: dem Gegner zeigen wie beim normalen Spielen – beim Menschen erst am Zusagepunkt (ein Abbruch verrät nichts).
  const _auftritt = engine.gussAuftrittBeginnen(cardName, pi);
  let abgebrochen = false;
  // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung dieses Nachgusses JETZT (vor Kette und Wirkung); ein Abbruch gibt sie zurück.
  const _ladung = engine.zusatzaktionVorbuchen(pi);

  let kettenNegiert = false, kettenGeloescht = false;
  let wisdomCost = cardData.cardType === 'Spell' ? engine.getWisdomDiscardCost(feld, heroIdx, cardData, stufe.handIdx, feld !== pi ? pi : undefined, fromDeck ? stufe : undefined) : 0;   // Höhe steht beim Wirken fest, bezahlt wird nach dem Guss
  try {
    const _onPlay = async () => { wisdomCost = await engine.mitOffenerWisdom(pi, wisdomCost, () => engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst, cardName,
      zone: 'hand', heroIdx, _skipReactionCheck: true,
    })); };
    // ★ Spielgestalter-Entscheidung 17.11.2026 („performs" = „plays", `engine.performKettenfenster`): der Nachguss öffnet dasselbe Kettenfenster wie ein normal gespielter Spell/eine Attack (Silence,
    // Ghostly Warning, … — aus der Hand auch Master's Plan/Lunar Eclipse, aus dem Deck nicht). Negiert: der Rumpf läuft nie, der Nachguss zählt als gespielt, die Karte geht in die Ablage (Ghostly
    // Warning/Lunar Eclipse: Löschstapel), keine Wisdom-Kosten.
    const _bezahlt = await engine.zahleAktivierungskosten(inst);   // Eraser Beam …: Kosten vor dem Kettenfenster
    if (!_bezahlt) gs._spellCancelled = true;
    const _pfeilGuss = engine.pfeilGuss({ cardName, pi, heroIdx, heroOwner: feld });
    const _pk = !_bezahlt ? {} : await engine.performKettenfenster({ cardName, pi, heroIdx, heroOwner: feld, ausHand: !fromDeck, pfeileNachZielwahl: _pfeilGuss.nachZiel });
    if (_pk.negated) { kettenNegiert = true; kettenGeloescht = !!_pk.negatedToDeleted; gs._spellNegatedByEffect = true; }
    if (kettenNegiert || !_bezahlt) { /* in der Kette negiert bzw. Kostenwahl abgebrochen: der Rumpf läuft nie */ }
    else {
      engine._pushResolvingPlay(cardName, { seite: feld, heroIdx });   // der laufende Wurf (Pfeil-Fenster nach der Zielwahl), wie Love Shot
      try { await _pfeilGuss.rumpf(_onPlay); } finally { engine._popResolvingPlay(); }
    }
    if (cardData.cardType === 'Attack') await require('./_arrows-shared').clearArmedArrows(engine, pi);   // Pfeile aus diesem Kettenfenster gelten nur für diesen Nachguss

    abgebrochen = !!gs._spellCancelled && !gs._spellNegatedByEffect;
    if (!abgebrochen && !gs._spellNegatedByEffect) {
      const uniqueTargets = [];
      const seenIds = new Set();
      for (const t of (gs._spellDamageLog || [])) {
        if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
      }
      await engine.runHooks('afterSpellResolved', {
        spellName: cardName, spellCardData: cardData,
        heroIdx, casterIdx: pi, heroOwner: feld,
        damageTargets: uniqueTargets,
        // Mark as second-cast so this card's own trigger ignores
        // it — belt-and-suspenders alongside the HOPT.
        isSecondCast: true,
        _skipReactionCheck: true,
      });
      await engine._meldeAusfuehrung(cardName, cardData, pi, feld, heroIdx);   // Nasty Prank (performs an Attack or Spell)
    }
    // v1364: „as an additional Action" — als ausgefuehrte Aktion melden.
    // W36a (Al, 22.10.2026): der Nachguss ist eine GESPIELTE Attack bzw. ein gespielter Spell — er zaehlt wie jede gespielte Karte (Attack-Zaehler W35a, Spell-Zaehler W36a).
    if (!abgebrochen && (cardData.cardType === 'Attack' || cardData.cardType === 'Spell')) {
      await engine.zaehleAlsArt(cardData.cardType === 'Attack' ? 'attack' : 'spell', { pi, heroIdx, heroOwner: feld, name: cardName, karte: true });
    }
    if (!abgebrochen) await rahmen.negiertMelden({ kette: _pk, ausHand: !fromDeck });
    if (!abgebrochen && !_pk.kette?.negatedLimitBleibt) engine.effektGussVerbuchen(pi, cardName);   // ★ 14.12.2026: Einmal pro Spiel (Divine Gift) und Thalia verbraucht
    if (!abgebrochen) { commit(); await engine.meldeGussAlsAktion(pi, heroIdx, cardName, { ...(feld !== pi ? { heroOwner: feld } : {}), ladung: _ladung }); }
  } finally {
    verbleib = rahmen.ende({ abgebrochen });
    engine.zusatzaktionErstatten(_ladung);   // nicht gemeldet (Abbruch, Fehler): die Mission-Ladung zurück
    if (_wirkerVorher === undefined) delete gs._wirkerSeite; else gs._wirkerSeite = _wirkerVorher;
    // v1476: aeusseres Protokoll zurueck (auch bei Fehler/Abbruch).
    if (_aeussererLog === undefined) delete gs._spellDamageLog;
    else gs._spellDamageLog = _aeussererLog;
    gs._spellResolutionDepth = Math.max(0, (gs._spellResolutionDepth || 1) - 1);
    delete gs._taioNachguss;
    gs._spellCancelled = _cancelVorher;
    if (abgebrochen) engine._zusageAuftrittVerwerfen(zusage); else engine._feuereZusageAuftritte(zusage);
    engine.gussAuftrittBeenden(_auftritt, { abgebrochen });
  }

  if (abgebrochen) {
    // Abbruch: nichts ist passiert. Vor dem Commit liegt die Karte unberührt in Hand/Deck; nach dem Commit (mehrstufige Wahl) zurück + Stempel frei.
    if (committed) {
      if (gs.hoptUsed) delete gs.hoptUsed[`${HOPT_KEY}:${pi}`];
      if (deckGenommen) engine.returnToPile(pi, 'deck', cardName, deckIdx);
    }
    vorratHandel?.zurueck();
    engine._untrackCard(inst.id);
    engine.log('taio_mountains_heart_cancelled', { player: ps.username, card: cardName, source: picked.source });
    engine.sync();
    return;
  }

  // Aufgeloest (oder ganz negiert): die Karte wandert jetzt in die Ablage.
  // Als Fix (Al 27.10.): legt sich eine AREA (Blood Rock …) aus dem Nachguss selbst aufs Brett, hat ihre Instanz die Hand verlassen (`zone` ≠ 'hand'); `placeArea` stempelt `_spellPlacedOnBoard` nur fuer die
  // gerade AUFLOESENDE Karte (hier der aeussere Zauber). Sie gehoert dann dem Brett: nicht zusaetzlich in die Ablage (Dublette) und die Instanz nicht austragen (Geisterkarte: Name in `areaZones` ohne Instanz).
  const selbstPlatziert = inst.zone !== 'hand';
  // Ein Attachment (Alliance) legt eine EIGENE Instanz an und meldet sich über `verbleib.aufsBrett`; Rocket Fist kehrt auf die Hand zurück (Vampire on Fire löscht sie stattdessen).
  const aufsBrett = selbstPlatziert || verbleib.aufsBrett;
  const rueck = verbleib.zurueck && !aufsBrett && !kettenNegiert ? await engine.spielkarteKehrtZurueck(pi, cardName, { ohneMeldung: fromDeck }) : null;
  if (rueck === 'geloescht') kettenGeloescht = true;
  if (fromDeck && deckGenommen) engine.shuffleDeck(pi, 'main');   // Suche aus dem Deck: nach dem Guss mischen
  if (!fromDeck && !verbleib.weg && rueck !== 'hand') {
    const idx = verbleib.platz >= 0 ? verbleib.platz : handIndicesWithoutResolving(ps).find(i => ps.hand[i] === cardName) ?? -1;
    if (idx >= 0) {
      engine.notePlayedFromHand(pi);   // „card you play from your hand" (Ancestral)
      if (!aufsBrett) engine._pileFlight?.(pi, cardName, 'hand', kettenGeloescht ? 'deleted' : 'discard', { fromHandIdx: idx });
      engine.takeFromPileSync(ps, 'hand', idx);
    }
  }
  if (rueck === 'hand') {
    if (fromDeck) await engine.handZugang(pi, cardName, { source: cardName, ohneZugangsFenster: true });   // aus der Hand gewirkt liegt sie noch dort
  } else if (!aufsBrett && !verbleib.weg) {
    const _zielPs = fromDeck ? ps : engine.handKartenBesitzerPs(ps, cardName);   // W63c: Ablage des permanenten Besitzers (gestohlene Handkarte)
    if (kettenGeloescht) engine.legeInStapel(_zielPs, 'deleted', cardName);   // in der Kette negiert + „delete it" (Ghostly Warning/Lunar Eclipse)
    else engine.legeInStapel(_zielPs, 'discard', cardName);
  }
  // ★ v1323 (Tester-Befund 23.9.): Wisdom NACH dem Guss — der Zauber
  // liegt dann schon in der Ablage (kein Selbst-Abwurf), und ein Abbruch
  // kostet nichts.
  if (cardData.cardType === 'Spell' && !gs.result && !kettenNegiert) {   // in der Kette negiert: keine Wisdom-Kosten (wie in `doPlaySpell`)
    if (wisdomCost > 0) {
      await engine.actionPromptForceDiscard(pi, wisdomCost, {
        title: 'Wisdom Cost', source: 'Wisdom', selfInflicted: true,
      });
    }
  }
  if (selbstPlatziert && !fromDeck) engine._consumeHandCardOrigin(pi, cardName);   // liegt als Area auf dem Brett: Herkunftsbuch der Handkarte abschließen
  if (!selbstPlatziert) rahmen.austragen(inst);
  engine.log('taio_mountains_heart_followup', {
    player: ps.username, card: cardName, source: picked.source,
  });
  engine.sync();
}
