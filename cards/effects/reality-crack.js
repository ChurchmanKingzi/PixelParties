// ═══════════════════════════════════════════
//  CARD EFFECT: "Reality Crack"
//  Spell (Magic Arts Lv0, Normal)
//  Pollution archetype.
//
//  Send all Areas on the board to the discard pile.
//  Then, choose a level-3-or-lower Area from your
//  hand OR deck and bring it directly into play.
//  Then, place 1 Pollution Token into your free
//  Support Zone for every level the chosen Area
//  is higher than the user's Magic Arts level.
//  This counts as an additional Action. You cannot
//  play another Area for the rest of this turn.
//
//  Zur Wahl stehen nur Areas, deren Tokens alle in freie Support Zones passen; gibt es passende Areas, aber keine davon lässt sich so bezahlen, ist die Karte
//  für diesen Hero nicht spielbar (Entscheidung 177, Spielgestalter 26.12.2026). Ganz ohne passende Area räumt sie weiter nur ab.
//
//  Als Ruling (Al 26.10.): die Area-Wahl nach dem Abräumen ist Pflichtwahl (Galerie nicht abbrechbar), sobald mindestens eine passende Area
//  in Hand oder Deck liegt.
//
//  Als Ruling (Al 27.10.): „You cannot play another Area for the rest of the turn" gilt für JEDEN Weg, auf dem der Nutzer eine Area spielt oder ins Spiel bringt —
//  Handspiel, Zusatzaktionen (Circles-of-Hell-Wiederholung, Third Circle, Learning, Rubin, Taio, Time Distortion, Cleansing of the Land …), Cooldin, Dante, Planet in a Bottle,
//  Orkallion, Spirit of the Barbarian Sword, Doom Prophecy. EINE Frage: `engine.areaSpielGesperrt(pi)` / `areaKarteGesperrt(cd, pi)` (Stempel `ps._cantPlayAreaThisTurn` = Zug).
//  Der Stempel steht VOR dem Abräumen (Abgangs-Effekte der abgeräumten Areas laufen schon unter der Sperre); die EINE Area dieser Karte bringt Reality Crack selbst ins Spiel
//  (kein „play" über die Spielwege — „another" = alle weiteren). Auch ohne passende Area (leere Galerie) steht die Sperre.
// ═══════════════════════════════════════════

const { placePollutionTokens, tokenPlatzFuer, tokenFizzle } = require('./_pollution-shared');
const { heldSeite } = require('./_hooks');
const { isTutorableArea } = require('./_area-shared');

const CARD_NAME = 'Reality Crack';

/**
 * Areas (Level 3 oder niedriger) aus Hand und Deck, die dieser Hero ins Spiel bringen könnte: `{ name, source, count, level, tokens }` (`tokens` = Stufen über seinem Magic-Arts-Level).
 * `vorher`: Frage VOR dem Abräumen (Spielbarkeit), sonst danach. Eignung aus `_area-shared.js`, dieselbe Regel wie bei Planet in a Bottle und Cooldin.
 */
function areaKandidaten(engine, pi, seite, heroIdx, vorher) {
  const ps = engine.gs.players[pi], cardDB = engine._getCardDB();
  if (!ps || engine.spielerIstVonAreasAusgenommen(pi)) return [];   // W82 (Shipwrecked): der Ausgenommene darf keine Area ins Spiel bringen
  // Als Fix (Al 27.10.): bleibt nach dem Abraeumen eine Area liegen (Gigalopolis, unentfernbar), ist dort kein Platz.
  const platz = (n) => (vorher ? engine.areaPlatzNachAbraeumen(pi, n) : engine.canPlaceAnotherArea(pi, n));
  const magicArts = engine.heroSchoolLevel('Magic Arts', seite, heroIdx);   // W4a: harte Negierung -> Stufe 0
  const ausHand = {}, ausDeck = {};
  engine.handUndVorratPlaetze(pi).forEach(({ name: n, ort }) => {   // ohne Karten unter der Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
    if (n === CARD_NAME) return;
    if (isTutorableArea(cardDB[n], engine, pi, { pileSide: 'hand', ...ort }) && platz(n)) ausHand[n] = (ausHand[n] || 0) + 1;   // Stufen-Regel: aktuelle HAND-Stufe dieser Kopie
  });
  for (const n of (require('./_pfad-shared').deckAusgangGesperrt(engine, pi) ? [] : ps.mainDeck || [])) {   // Knight of Kings [B]
    if (isTutorableArea(cardDB[n], engine, pi) && platz(n)) ausDeck[n] = (ausDeck[n] || 0) + 1;
  }
  return ['hand', 'deck'].flatMap(source => Object.entries(source === 'hand' ? ausHand : ausDeck).map(([name, count]) => {
    const k = source === 'hand' ? engine.handOderVorratKopie(pi, name, { maxStufe: 3 }) : null;
    const opts = source === 'deck' ? { pileSide: 'deck' } : k ? engine.kopieOrt(k.idx, k.ausVorrat) : {};   // die Kopie mit der niedrigsten Stufe
    return { name, source, count, level: engine.effectiveCardLevel(cardDB[name], pi, opts), tokens: Math.max(0, engine.effectiveCardLevel(cardDB[name], pi, { ...opts, heroIdx }) - magicArts) };   // Stufen-Regel 16.12.: aktuelle Stufe (Castle of the Light Brigade & Co.)
  })).sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name));   // stufe-ok: Galerie-Eintrag trägt schon die aktuelle Stufe
}

/** Nur was sich ganz bezahlen lässt. */
const bezahlbar = (engine, pi, liste) => liste.filter(k => tokenPlatzFuer(engine.gs, pi, k.tokens));

module.exports = {
  placesPollutionTokens: true,
  inherentAction: true,
  cpuMeta: { scalesWithSchool: 'Magic Arts' },

  spellPlayCondition(gs, pi) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // Per card text: the _cantPlayAreaThisTurn flag blocks another Reality
    // Crack (or any Area cast) for the rest of the turn. We'd need the turn
    // value recorded to know the lock is stale; since the flag is cleared
    // at end-of-turn externally, a simple truthy check suffices.
    if (ps._cantPlayAreaThisTurn === gs.turn) return false;
    return true;
  },

  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    const liste = areaKandidaten(engine, pi, heldSeite(gs, pi, heroIdx), heroIdx, true);
    return liste.length === 0 || bezahlbar(engine, pi, liste).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const userHeroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) return;

      const wirkerSeite = ctx.cardHeroOwner ?? pi;   // Brettseite des Wirkers (übernommener Hero)
      const hero = gs.players[wirkerSeite]?.heroes?.[userHeroIdx];
      if (!hero?.name || hero.hp <= 0) {
        gs._spellCancelled = true;
        return;
      }

      const vorab = areaKandidaten(engine, pi, wirkerSeite, userHeroIdx, true);
      if (vorab.length > 0 && bezahlbar(engine, pi, vorab).length === 0) { gs._spellFreeAction = true; await tokenFizzle(engine, pi, CARD_NAME); return; }   // im Kettenfenster ist der Platz weggefallen

      // Als Ruling (Al 27.10.): die Sperre gilt ab hier (Karte ist gespielt, kein Abbruch mehr) — VOR dem Abräumen, damit auch Abgangs-Effekte der abgeräumten
      // Areas (Circles of Hell …) keine weitere Area spielen können. Die Area dieser Karte kommt unten über `runHooks('onPlay')` ins Spiel, nicht über einen Spielweg.
      const sperreVor = ps._cantPlayAreaThisTurn, negiertVor = engine.zerstoerungenNegiert;
      ps._cantPlayAreaThisTurn = gs.turn;

      // ── Step 1: wipe all Areas currently on the board ──
      const wipedCount = await engine.removeAllAreas(-2, 'Reality Crack', { sourceOwner: pi });
      if (engine.zerstoerungenNegiert > negiertVor) { ps._cantPlayAreaThisTurn = sperreVor; engine.sync(); return; }   // Enhanced Guard Dog: die ganze Karte ist negiert, auch die Sperre
      engine.log('reality_crack_wipe', {
        player: ps.username, wiped: wipedCount,
      });

      // ── Step 2: gather eligible Lv≤3 Area spells from hand + deck (nur solche, deren Tokens alle Platz haben) ──
      // (Die Sperre für weitere Area-Plays steht schon oben, vor dem Abräumen.)
      const gallery = bezahlbar(engine, pi, areaKandidaten(engine, pi, wirkerSeite, userHeroIdx, false));

      // Even with no eligible Area, the spell still consumes (wiped all areas)
      if (gallery.length === 0) {
        gs._spellFreeAction = true;
        engine.log('reality_crack', {
          player: ps.username, wiped: wipedCount,
          broughtIn: null, tokensPlaced: 0,
        });
        engine.sync();
        return;
      }

      // ── Step 3: pick the Area ──
      // Als Ruling (Al 26.10.): „Pflichtwahl" — die Areas sind schon abgeräumt (Schritt 1), der Text sagt „choose": gibt es mindestens eine passende Area,
      // ist die Galerie NICHT abbrechbar (kein Ablehnen der neuen Area). Ohne passende Area gibt es gar keine Frage (s. o.).
      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery.map(({ tokens, ...k }) => k),
        title: 'Reality Crack',
        description: 'Choose a level 3 or lower Area from your hand or deck to bring into play.',
        cancellable: false,
      });
      if (!picked || picked.cancelled || !picked.cardName) {
        // Sicherheitsnetz (der Client kann nicht abbrechen; CPU/Zeitüberschreitung ohne Antwort): die Areas sind weg, die Zusatzaktion bleibt.
        gs._spellFreeAction = true;
        engine.sync();
        return;
      }

      const chosenName = picked.cardName;
      const chosenSource = picked.source || 'hand';
      // Stufen-Regel 16.12.: „für jede Stufe, die die Area über dem Magic-Arts-Level liegt" = AKTUELLE Stufe der Area, gelesen BEVOR sie ihren Platz verlässt.
      const quelle = chosenSource === 'hand' ? engine.handOderVorratKopie(pi, chosenName, { maxStufe: 3 }) : null;
      const excess = gallery.find(k => k.name === chosenName && k.source === chosenSource)?.tokens || 0;

      // ── Step 4: remove the chosen Area from its source pile ──
      let found = false;
      if (chosenSource === 'hand') {
        if (quelle) { engine.rxNimm(ps, quelle); found = true; }
      }
      if (!found) {
        const _taken_idx = await engine.takeFromPile(ps, 'deck', chosenName, { source: 'reality-crack' });   // v820: Stapel-Schicht
        if (_taken_idx) {
          found = true; engine.shuffleDeck(pi, 'main');
        }
      }
      if (!found) {
        // Extremely edge-case — card disappeared between gallery build and
        // selection. Fizzle gracefully.
        gs._spellFreeAction = true;
        engine.sync();
        return;
      }

      // If from deck, reveal it like other deck-search spells
      if (chosenSource === 'deck') {
        engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: pi });
      }

      // ── Step 5: create an instance, route it through placeArea ──
      const newInst = engine.wirkInstanzNachEntnahme(pi, chosenName, quelle, userHeroIdx);
      await engine.areaInsSpielBringen(pi, newInst, userHeroIdx);

      // ── Step 6: Pollution Tokens (1 je Stufe über dem Magic-Arts-Level des Nutzers) ──
      let tokensPlaced = 0;
      if (excess > 0) {
        const result = await placePollutionTokens(engine, pi, excess, 'Reality Crack', {
          promptCtx: ctx,
        });
        tokensPlaced = result.placed;
      }

      // ── Step 7: additional Action ──
      gs._spellFreeAction = true;

      engine.log('reality_crack', {
        player: ps.username,
        wiped: wipedCount,
        broughtIn: chosenName,
        excess,
        tokensPlaced,
      });
      engine.sync();

      // Reveal chosen area to opponent if from deck
      if (chosenSource === 'deck') {
        const oi = engine.opponentOf(pi);
        await engine.promptGeneric(oi, {
          type: 'deckSearchReveal',
          cardName: chosenName,
          searcherName: ps.username,
          title: 'Reality Crack',
          cancellable: false,
        });
      }
    },
  },
};
