// ═══════════════════════════════════════════
const { hasCardType } = require('./_hooks');
const { isTutorableArea } = require('./_area-shared');
const { deckAusgangGesperrt } = require('./_pfad-shared');
//  CARD EFFECT: "Cooldin, King of Coolness"
//  Hero — Activated effect, once per turn.
//
//  Choose a level 3 or lower Area (Spell OR Attack)
//  from your HAND or DECK and play it as an additional
//  Action, regardless of its level. Immediately end
//  your turn afterwards.
//
//  Flow:
//    1. Build the eligible pool — all Area-subtype
//       Spells AND Area Attacks (e.g. Blood Rock) with
//       level ≤ 3 in hand and deck.
//    2. Gallery prompt: player picks one (with source
//       badge so "from deck" is clear).
//    3. If the pick came from the deck, splice it out
//       and shuffle the deck (search-from-deck ritual).
//    4. Drive the Area play directly: reaction chain
//       window → onPlay → placeArea. The level gate is
//       bypassed because we call executeCardWithChain /
//       runHooks directly rather than going through
//       validateActionPlay, which is where the school
//       / level check lives.
//    5. On successful play (or negation — the hero
//       effect was "used"), immediately end the turn
//       via advanceToPhase(..., END).
//    6. Cancelled before step 3 → return false so the
//       hero-effect HOPT is NOT consumed (Cooldin can
//       try again later if they wanted to back out).
//
//  Animation: `cooldin_terraform` — a reality-warping
//  terraforming wave sweeps the entire battlefield as
//  Cooldin reshapes the world. Fires once before the
//  Area descends. The standard `area_descend` animation
//  still plays on top.
// ═══════════════════════════════════════════

const CARD_NAME = 'Cooldin, King of Coolness';

/**
 * Spielgestalter 24.12.2026: „Solange Cooldin warum auch immer keine Actions nutzen darf, ist sein Effekt nicht nutzbar" (die Area ist „an additional Action"): jede Aktionssperre des Spielers
 * oder des Heroes (Kent, Overflowing Chalice, Backpack, Divine Gift of Skill, Plant Golem, Bound, Kombo …) und jede Sperre der Zusatzaktionen (Duigno, Mission ohne Ladung).
 * Ausgegraut über `canActivateHeroEffect`, der Server lehnt damit ab.
 */
function keineAction(engine, pi, seite, heroIdx) {
  return engine.heldAktionGesperrt(pi, seite, heroIdx) || !engine.canHeroPerformAction(seite, heroIdx) || engine.zusatzaktionGesperrt(pi);
}

/** Collect eligible Areas (lv ≤ 3) from a source array. Preserves duplicates. */
function collectAreasFromSource(names, cardDB, source, engine, pi, heroIdx, seite = pi) {
  const out = [];
  const ps = engine.gs.players[pi];
  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const cd = cardDB[name];
    // Eignung kommt aus `_area-shared.js` — dieselbe Regel wie bei
    // Planet in a Bottle und Reality Crack. Cooldin hatte sie als
    // Erster fast richtig (Spell + Attack), aber ohne Creature und ohne
    // den Level-Riegel.
    // Stufen-Regel: „level 3 or lower" = AKTUELLE Stufe an der Fundstelle (Hand: Kopie `i` mit Ethan/Kristall/Handrabatt — Plaetze hinter der Hand sind Crestinas Vorrat, dort ohne Kopie;
    // Deck: Stapel-Stufe).
    const handLen = (engine.gs.players[pi]?.hand || []).length;
    if (!isTutorableArea(cd, engine, pi, source === 'hand' ? { pileSide: 'hand', handIdx: i < handLen ? i : null } : { pileSide: 'deck' })) continue;
    // Karten- und Spielersperren wie bei jedem Effekt-Guss: Trial of … („cannot play other Attacks or Spells"), „cannot use any Spells" (Berserk, Null Zone …: dann nur Areas, die keine Spells
    // sind, Spielgestalter 23.12.2026), Namenssperren; dazu „the only Spell you play this turn" (Eraser Beam, Silence).
    if (engine.effektGussKartenSperre(pi, heroIdx, name, { heroOwner: seite })) continue;
    if (hasCardType(cd, 'Spell') && ps?._spellLockTurn === engine.gs.turn && ps._silenceBonusSpell !== engine.gs.turn) continue;
    if (!engine.canPlaceAnotherArea(pi, name)) continue;   // W16c (A04-21): Limit/Dopplung wie der normale Area-Spielweg
    out.push({ name, source, sourceIdx: i });
  }
  return out;
}

/**
 * Drive the Area play pipeline for a pre-chosen card. Replicates the
 * essential parts of the server's play_spell handler — reaction chain
 * window + onPlay + placement cleanup — without the level/school gate
 * (which is the whole point of this effect).
 */
async function playCooldinArea(engine, pi, heroIdx, cardName, fromDeck, seite = pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];

  // Step A: Source handling. If the Area was picked from the deck, pull
  // it out and drop it onto the end of the hand, then shuffle the deck
  // (search-from-deck convention). Pull AFTER we've committed, so a
  // cancelled prompt earlier doesn't leak. Routed through the canonical
  // helper (Stapel-Sperren, Mischen, Log). `reveal: false` skips the
  // reveal modal — the Area is about to land on the board anyway, so
  // the modal would just delay the play with no extra disclosure.
  // „choose … from your hand or deck and PLAY it": nichts kommt auf die
  // Hand — `ohneHandZugang` lässt alle Zuhörer von „from their deck to
  // their hand" aus (Cybug BEE, Krates, Future Tech Gear, Skeleton
  // Demon, Analyzer/Gatherer, Vampire on Fire, Control Monitors).
  //
  // `_bypassHandLock`: Cooldin tutors the Area deck→hand→board as ONE
  // motion — the hand is only a 1-tick staging step (spliced + played on
  // the very next lines). The generic hand-lock exists to stop draws /
  // hand-additions the player KEEPS; it must not block Cooldin's
  // terraform, whose text is "activate a lv≤3 Area Attack/Spell from
  // your hand or DECK". Same bypass precedent as Kassaran's draw clause.
  // Without it, a player that hand-locked itself earlier in the turn
  // (Kazena, etc.) could no longer use Cooldin (the CPU "Blood Rock
  // does nothing" bug).
  if (fromDeck) {
    if (ps.mainDeck.indexOf(cardName) < 0) return false;
    const ok = await engine.actionAddCardFromDeckToHand(pi, cardName, {
      source: 'Cooldin, King of Coolness',
      reveal: false,
      shuffle: true,
      _bypassHandLock: true,
      ohneHandZugang: true,   // Zwischenschritt Deck → Hand → Brett in einem Zug, kein „add to hand"
    });
    if (!ok) return false;
  }

  let handIndex = ps.hand.lastIndexOf(cardName);
  let vorratQ = null;   // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): Hand + Vorrat.
  if (handIndex < 0 && !fromDeck) {
    const q = engine._rxQuelleFuer(ps, cardName);
    if (q && q.ausVorrat) { vorratQ = q; handIndex = q.idx; }
  }
  if (handIndex < 0) return false;
  const areaNehmen = () => {
    if (vorratQ) return engine.rxNimm(ps, vorratQ);
    if (ps.hand[handIndex] !== cardName) handIndex = ps.hand.lastIndexOf(cardName);   // die Kette kann die Hand verschoben haben
    return handIndex >= 0 ? engine.takeFromPileSync(ps, 'hand', handIndex) : null;
  };

  // Real card type — Area Attacks (Blood Rock) must chain as 'Attack'
  // so reaction cards that gate on Spell-vs-Attack and the chain UI
  // read correctly. (Placement still works either way: every Area's
  // onPlay routes through placeArea, which sets _spellPlacedOnBoard.)
  const _cd = engine._getCardDB()[cardName];
  const areaCardType = _cd?.cardType === 'Attack' ? 'Attack' : 'Spell';

  // Step B: Reaction chain. Gives the opponent a window to negate (The
  // Master's Plan, Anti Magic Shield, etc.). If negated, the Area is
  // discarded — Cooldin's hero effect still counts as "used".
  // „Pay any amount of Gold when you play this card" (Pyramid of Schemers): Aktivierungskosten vor der Kette, wie beim normalen Ausspielen (Pflichtwahl — die Wahl der Area war der Commit).
  const inst = engine._trackCard(cardName, pi, 'hand', heroIdx, -1);
  const rahmen = engine.innererGuss(pi, cardName, { heroIdx, heroOwner: seite, aufHand: true, ausVorrat: !!vorratQ });   // Verbleib und Handplatz gehören der Area, nicht einer äußeren Karte (geschenkte Action)
  await engine.zahleAktivierungskosten(inst, { pflicht: true });

  const chainResult = await engine.executeCardWithChain({
    cardName, owner: pi, heroIdx, cardType: areaCardType, goldCost: 0,
    // v1323: aus dem DECK gespielt ist kein Spiel „from their hand" —
    // The Master's Plan darf dann nicht negieren.
    fromBoard: !!fromDeck,
    stufeEgal: true,   // „regardless of its level": Shamanic Curse/Celia können sie nicht zu hoch machen
  });
  // ★ v1328: gefizzelt (Cooldin waehrend der Kette handlungsunfaehig) —
  // derselbe Ausgang wie eine Negation; die Logzeile schreibt die Engine.
  if (chainResult.negated || chainResult.fizzled) {
    rahmen.ende();
    areaNehmen();
    rahmen.austragen(inst);
    engine.legeInStapel(vorratQ ? ps : engine.handKartenBesitzerPs(ps, cardName), chainResult.negatedToDeleted ? 'deleted' : 'discard', cardName);   // W3/W5a: Stapel des permanenten Besitzers; Ghostly Warning/Lunar Eclipse: gelöscht
    if (chainResult.negated) {
      engine.log('cooldin_area_negated', { player: ps.username, card: cardName });
      await engine.meldeAktionVerhindert({ actionType: areaCardType.toLowerCase(), playerIdx: pi, heroIdx, heroOwner: seite, cardName, isAdditional: true });
    }
    return true;
  }

  // Step C: Splice from hand (die Instanz fuer `onPlay` steht seit der Kostenzahlung).
  //
  // Play-Marker für den Trainings-Recorder (Als Befund: "The First
  // Circle of Hell wird nur in 12.4% der Spiele gespielt"). Cooldin
  // spielt die Area per direktem hand.splice, was den CARD_MOVED-Hook
  // umgeht, auf dem die Zonen-Erfassung des Recorders sitzt — gemessen
  // wurde die Area in 439 von 532 Spielen geholt (446 Picks durch
  // Cooldin), aber nur in 66 als Play erfasst. `asPlay: 'sole'` zählt
  // typunabhängig, hier nötig, weil Areas als Spell-Kartentyp geführt
  // werden und die einfache Fenster-Regel Spells überspringt.
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName, from: vorratQ ? 'creation' : 'hand', to: 'area',
    asPlay: 'sole', fromHandIdx: handIndex,
  });
  areaNehmen();
  { const _hk = (fromDeck || vorratQ) ? pi : engine._consumeHandCardOrigin(pi, cardName); if (_hk !== pi) inst.originalOwner = _hk; }   // W63c: gestohlene Handkarte — die Area gehoert ihrem Besitzer
  // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang — sonst taucht die
  // abgeflogene Karte nach dem Flug wieder in der Hand auf (Als
  // Befund 18.9. zu „Dive Down").
  engine.sync();

  // _immediateActionContext lets downstream hooks know this was driven
  // by a hero effect rather than a normal action, mirroring what
  // performImmediateAction does. Some cards (e.g. Bartas second-cast
  // tracking) look at this flag.
  gs._immediateActionContext = true;

  let verbleib;
  try {
    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst,
      cardName, zone: 'hand', heroIdx,
      _skipReactionCheck: true,
    });
  } finally { verbleib = rahmen.ende(); }

  // Step D: did the Area actually land on the board?
  //
  // We must NOT rely solely on `gs._spellPlacedOnBoard`: `placeArea`
  // only sets that flag when `ps._resolvingCard` is unset OR equals
  // the area's name. Cooldin sub-plays the Area via a hero effect
  // (doActivateHeroEffect never sets `_resolvingCard`), so when some
  // unrelated `_resolvingCard` is lingering the flag is never set even
  // though `placeArea` DID move the card to the Area zone — Cooldin
  // would then wrongly discard a successfully-placed Area (Blood Rock
  // "vanishing", for human AND CPU). The authoritative signal is the
  // instance itself: `placeArea` sets `inst.zone='area'` and pushes
  // the name into `gs.areaZones[pi]`. Treat EITHER as "placed".
  const placedOnBoard = verbleib.aufsBrett
    || inst.zone === 'area' || !!inst._areaGelegt
    || (gs.areaZones?.[pi] || []).includes(cardName);
  if (!placedOnBoard) {
    engine.legeInStapel(engine.gs.players[engine.kartenBesitzerVon(inst)] || ps, 'discard', cardName);   // W63c: Ablage des permanenten Besitzers
    rahmen.austragen(inst);
    engine.log('cooldin_area_fizzle', { player: ps.username, card: cardName });
  }
  delete gs._spellCancelled;
  await engine.meldeGussAlsAktion(pi, heroIdx, cardName, { heroOwner: seite });   // „play it as an additional Action"

  return true;
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,
  // Zug-BEENDENDER Effekt ("Immediately end your turn afterwards"):
  // Darf von der CPU NICHT in Main Phase 1 gefeuert werden — das
  // verschenkt Action Phase + Main Phase 2 komplett (Als Fund). Der
  // Hero-Effekt-Pass sperrt Effekte mit diesem Flag in MP1; in MP2
  // ist das Zugende gratis (danach kommt nur noch tryAscend).
  heroEffectEndsTurn: true,

  // CPU threat assessment: plays an extra Area per activation (≈1 card of
  // value). Doesn't cost a card from hand but ends the turn early — the
  // trade-off isn't modeled here, just the raw tempo.
  supportYield() {
    return { drawsPerTurn: 1 };
  },

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;
    if (keineAction(engine, pi, ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx)) return false;
    // Can only cast an Area if the caster's own Area zone is empty
    // (generic Area rule, enforced by validateActionPlay). We enforce it
    // here too so Cooldin's button grays out when the zone is occupied.
    // W16c (A04-21): Limit statt "Zone leer": mit Spatial Crevice (bis zu 3 verschiedene Areas) ist noch Platz.
    if (!engine.canPlaceAnotherArea(pi)) return false;
    // Reality Crack's turn-long area lock (und W82 Shipwrecked: „you cannot … play Areas") also blocks Cooldin — Als Ruling (Al 27.10.): EINE Frage `areaSpielGesperrt`.
    if (engine.areaSpielGesperrt(pi)) return false;

    const cardDB = engine._getCardDB();
    const fromHand = collectAreasFromSource(engine.handUndVorratListe(pi), cardDB, 'hand', engine, pi, ctx.cardHeroIdx, ctx.cardHeroOwner ?? pi);
    if (fromHand.length > 0) return true;
    // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): unter Knight of Kings [B] darf nichts das Deck verlassen — die Quelle „Deck" ist dann zu (früher angeboten, die Entnahme scheiterte danach).
    const fromDeck = deckAusgangGesperrt(engine, pi) ? [] : collectAreasFromSource(ps.mainDeck || [], cardDB, 'deck', engine, pi, ctx.cardHeroIdx, ctx.cardHeroOwner ?? pi);
    return fromDeck.length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;
    if (keineAction(engine, pi, ctx.cardHeroOwner ?? pi, heroIdx)) return false;   // zweite Absicherung (Sperre nach dem Angebot gesetzt): Einmal-Stempel bleibt frei (siehe `canActivateHeroEffect`)

    const cardDB = engine._getCardDB();
    const fromHand = collectAreasFromSource(engine.handUndVorratListe(pi), cardDB, 'hand', engine, pi, ctx.cardHeroIdx, ctx.cardHeroOwner ?? pi);
    const fromDeck = deckAusgangGesperrt(engine, pi) ? [] : collectAreasFromSource(ps.mainDeck || [], cardDB, 'deck', engine, pi, ctx.cardHeroIdx, ctx.cardHeroOwner ?? pi);   // Knight of Kings [B]: Quelle Deck zu
    fromDeck.sort((a, b) => a.name.localeCompare(b.name));   // nie in Deckreihenfolge zeigen (nach einem Abbruch wird nicht gemischt)
    const all = [...fromHand, ...fromDeck];
    if (all.length === 0) return false;

    // Build the gallery. Each row distinguishes source so the player
    // sees which Areas are public (hand) vs. searched (deck). We don't
    // dedupe by name — multiple copies in the deck are legitimately
    // different draws once chosen.
    const galleryCards = all.map(entry => ({
      name: entry.name,
      source: entry.source, // 'hand' or 'deck'
    }));

    const result = await engine.promptGeneric(pi, {
      type: 'cardGallery',   // keine Hand-Suche (`searchToHand`): die Area geht ins Spiel — Siege und Hand-Sperren verbieten das nicht
      cards: galleryCards,
      title: CARD_NAME,
      description: 'Choose a level 3 or lower Area from your hand or deck to reshape the world. Your turn ends afterwards.',
      confirmLabel: '🌍 Terraform!',
      cancellable: true,
    });

    if (!result || result.cancelled || !result.cardName) {
      // Cancelled before commitment — don't consume HOPT.
      return false;
    }

    const picked = all.find(a => a.name === result.cardName && a.source === result.source)
      || all.find(a => a.name === result.cardName);
    if (!picked) return false;

    // Cooldin's resolution is a deliberate, bounded ~2.4s sequence
    // (terraform wave 1200ms + Area chain ~950ms + onPlay/placeArea).
    // On the CPU's own turn that wall-clock can push past the live-
    // turn deadline; the runHooks deadline check would then throw
    // mid-placeArea and Cooldin would discard the Area instead of
    // placing it (Blood Rock vanishing). Grant the budget back — the
    // turn ends immediately after this anyway.
    engine.extendCpuTurnDeadline?.(8000);

    // ── Battlefield-wide terraforming wave — Cooldin reshapes reality ──
    engine._broadcastEvent('cooldin_terraform', {
      owner: pi, heroIdx, cardName: picked.name,
    });
    await engine._delay(1200);

    // ── Play the Area ──
    const played = await playCooldinArea(engine, pi, heroIdx, picked.name, picked.source === 'deck', ctx.cardHeroOwner ?? pi);

    // ── End the turn, win or lose the reaction chain ──
    // advanceToPhase validates that MAIN1/ACTION/MAIN2 → END is a legal
    // transition and runs the END phase (status expiry, switchTurn, etc.).
    // If the game has already ended (e.g. negated effect killed a hero),
    // gs.result is set and advance is a no-op.
    //
    // CRITICAL: clear our own `_heroEffectInProgress` slot BEFORE
    // advancing into END. The server's doActivateHeroEffect set
    // `gs._heroEffectInProgress[`${pi}:${heroIdx}`] = true` before
    // invoking us and only clears it in its own `finally` (i.e. AFTER
    // we return). The END phase calls `_waitForPromptsToClear`, which
    // polls `_isMidPromptOrEffect` — and that helper treats ANY truthy
    // entry in `_heroEffectInProgress` as "still mid-effect". Without
    // clearing here, the END phase would spin for the full 10-minute
    // MAX_ITER waiting for Cooldin's own in-progress slot to clear,
    // which only happens AFTER advanceToPhase returns. Classic
    // deadlock — observed as the game freezing for ~10 minutes after
    // ANY Cooldin Area play, with any deck. Clearing here is safe:
    // the server's finally still runs (delete is idempotent), and no
    // further Cooldin-side work depends on the flag.
    if (gs._heroEffectInProgress) {
      delete gs._heroEffectInProgress[`${pi}:${heroIdx}`];
    }

    if (!gs.result) {
      const currentPhase = gs.currentPhase;
      // Sicherheitsgurt gegen Zombie-Ausführung: Wenn dieser Effekt vom
      // Hardcap verlassen wurde und erst JETZT (Züge später) hier
      // ankommt, gehört das Zugende nicht mehr uns — advanceToPhase in
      // einen fremden Zug kollabiert die Turn-Loop (no-result). Nur
      // beenden, wenn wir noch im eigenen Zug sind UND keine Karten-
      // Deadline abgelaufen ist (abgelaufene Deadline = wir sind der
      // verlassene Kontext, siehe _runWithCardHardcap).
      // Guard NUR im Live-Pfad: In Sims gibt es keinen Hardcap-Wrap und
      // eine abgelaufene Karten-Deadline ist dort der reguläre
      // Sim-Selbst-Cancel — den Effektausgang zu verändern würde die
      // Rollout-Bewertung verfälschen. Feldname: gs.activePlayer.
      const cardDl = engine._cpuCardDeadline;
      const isZombie = !engine._inMctsSim && typeof cardDl === 'number' && Date.now() >= cardDl;
      const stillOurTurn = gs.activePlayer == null || gs.activePlayer === pi;
      if (isZombie || !stillOurTurn) {
        console.warn(`[Cooldin] Zugende übersprungen — ${isZombie ? 'verlassener Hardcap-Kontext' : 'nicht mehr am Zug'} (Zug ${gs.turn}, activePlayer ${gs.activePlayer}, pi ${pi})`);
      } else if (currentPhase === 2 || currentPhase === 3 || currentPhase === 4) {
        await engine.advanceToPhase(pi, 5);
      }
    }

    engine.log('cooldin_terraform', {
      player: ps.username, card: picked.name, source: picked.source,
    });

    // Return true to consume HOPT regardless of play outcome — Cooldin's
    // effect "fired" the moment the player confirmed the pick.
    return played !== false;
  },
};
