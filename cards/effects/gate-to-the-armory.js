// ═══════════════════════════════════════════
//  CARD EFFECT: "Gate to the Armory"
//  Spell (Magic Arts Lv 1) — Normal.
//
//  Choose an Artifact from your deck or discard
//  pile and add it to your hand. If the Artifact
//  can be equipped to a Hero, you may immediately
//  equip it to the user of this Spell without
//  paying its cost. You may make this Spell count
//  as an additional Action, but if you do,
//  immediately end your turn afterwards.
//
//  ── Action economy ───────────────────────────
//  `inherentAction` is a function — returns FALSE
//  when an Action slot is available so the engine
//  consumes that slot (the player's main turn
//  Action in Action Phase pre-acted, or an external
//  additional-Action source like Coffee / Spider
//  Silk Bridge / etc.). Returns TRUE only when no
//  slot is available (Main Phase with no additional
//  source). In that case the engine treats the play
//  as the inherent grant; onPlay reads the engine's
//  `gs._spellWasInherent` stash (set by server.js's
//  `doPlaySpell` after the slot decision) and ends
//  the turn via `engine.advanceToPhase(pi, 5)` after
//  the resolve completes.
//
//  ── Direct-equip ─────────────────────────────
//  If the picked Artifact is Equipment AND the
//  caster has 1+ free Support Zones AND the
//  Equipment's `canEquipToHero` predicate (if any)
//  passes for the caster AND the card isn't
//  `neverPlayable` (Modnir / Swellpnir — Coolness-
//  Stack-only) AND its "1 per game" is not used up
//  yet, prompt "Equip <name> directly to <user>?".
//  Choosing yes places the Equipment in the caster's
//  first free Support Zone (skipping the gold cost)
//  and fires the onPlay + onCardEnterZone hooks so
//  passive effects (ATK grants, on-equip triggers)
//  compose normally.
// ═══════════════════════════════════════════

const { hasCardType, heroCanBeEquipped } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { mainActionSlotFree } = require('./_of-kings-shared');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

const CARD_NAME = 'Gate to the Armory';

/** Eligible Artifact card names in `pi`'s deck and discard: ein Eintrag je Name UND Quelle („Mehrere Quellen = ein Picker", CARD_API). */
function _getEligibleArtifacts(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const out = [];
  // Z6 (S02-22): die Karte kommt AUF DIE HAND - Hand-/Such-Sperre und Stapel-Sperren (Knight of Kings [B], Stab-Sperre) schliessen
  // die jeweilige Quelle aus; ist keine mehr frei, ist die Karte nicht spielbar (`spellPlayCondition`).
  const deckFrei = !engine._isSearchBlocked(pi, {}, 'deck') && engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi });
  const ablageFrei = !engine._isSearchBlocked(pi, {}, 'discard') && engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi })
    && !engine.isDiscardOutHardLocked(pi);
  // Deck first — entries the picker shows as `source: 'deck'`.
  for (const cardName of (deckFrei ? (ps.mainDeck || []) : [])) {
    if (seen.has(cardName)) continue;
    const cd = cardDB[cardName];
    if (!cd || !hasCardType(cd, 'Artifact')) continue;
    seen.add(cardName);
    out.push({ name: cardName, source: 'deck' });
  }
  // Discard
  seen.clear();
  for (const cardName of (ablageFrei ? (ps.discardPile || []) : [])) {
    if (seen.has(cardName)) continue;
    const cd = cardDB[cardName];
    if (!cd || !hasCardType(cd, 'Artifact')) continue;
    seen.add(cardName);
    out.push({ name: cardName, source: 'discard' });
  }
  out.sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));   // Deck vor Ablage
  return out;
}

/** Darion: der Platz fuer `cardName` beim Nutzer — der Equip-Stapel (Pflicht, braucht keine freie Zone), sonst die erste freie Zone; -1 = keiner. */
function _zielPlatz(engine, seite, heroIdx, cardName) {
  const pflicht = engine.equipPflichtPlatz(seite, heroIdx, cardName);
  if (pflicht >= 0) return pflicht;
  return require('./_moana-shared').anlegePlaetze(engine, seite, heroIdx, cardName)[0] ?? -1;   // mit Tempeste Moana auch Zusatzzonen
}

module.exports = {
  // ★ Spielgestalter 14.12.2026: die Wahl „Zusatzaktion (Zugende) / normale Aktion" bleibt auch als erste Aktion der Action Phase (`onPlay`).
  freiwilligeZusatzaktion: true,
  // CPU: in der Action Phase als NORMALE Aktion spielbar (Als Auftrag 5.10.) — die
  // Frage „Zusatzaktion (Zugende) oder normale Aktion?" beantwortet `cpuResponse` mit
  // der normalen Aktion; ohne diese Marke übersprang `_cpu.js` die Karte dort.
  cpuMeta: { optionalInherent: true },

  // Ob sie als Zusatzaktion zählt, entscheidet erst eine Wahl beim Auflösen: vorher negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachWahl: true,
  /**
   * Inherent gate — returns FALSE when an Action slot is available
   * (so the engine consumes that slot and the turn keeps going).
   * Returns TRUE only when no slot is available (Main Phase, no
   * additional source) — the inherent grant kicks in and onPlay
   * forces an end-turn. Frozen / Stunned / Negated Heroes are gated
   * by the engine's universal validateActionPlay path before this
   * runs, so we don't re-check them here.
   */
  inherentAction: (gs, pi, heroIdx, engine) => {
    if (!engine) return true; // optimistic fallback
    const ps = gs.players[pi];
    if (!ps) return true;
    const isActionPhase = gs.currentPhase === 3;
    const heroActed = (ps.heroesActedThisTurn || []).includes(heroIdx);

    // External additional-Action source matches this Spell → engine
    // consumes that source (no end-turn).
    if (engine.findAdditionalActionForCard(pi, CARD_NAME, heroIdx)) return false;

    // v818 (Als Ruling 6.9., Frage 7): auch bei FREIEM Haupt-Slot ist
    // die Karte inhaerent — der Spieler bekommt in `onPlay` die WAHL
    // „Zusatzaktion (Zugende) oder normale Aktion?". Bisher entschied
    // die Engine stumm fuer die normale Aktion. Ein „Nein" stempelt
    // `gs._spellForcesActionConsume` (Curse-Vertrag), womit der Server
    // die Hauptaktion doch verbraucht.
    void isActionPhase; void heroActed;
    return true;
  },

  /**
   * Playable iff the player has at least one Artifact in deck OR
   * discard. The direct-equip clause is optional — the Spell still
   * resolves with just the tutor portion.
   */
  /** CPU: bei freiem Haupt-Slot die normale Aktion nehmen (kein Zugende). */
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'confirm' && payload?.title === CARD_NAME
        && /additional Action\?/.test(payload?.message || '')) return false;
    return undefined;
  },

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return _getEligibleArtifacts(engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      if (!ps) { gs._spellCancelled = true; return; }

      // Cache the engine's inherent-mode signal IMMEDIATELY. The
      // server's doPlaySpell stashes `gs._spellWasInherent` right
      // after deciding whether to consume a main / additional slot;
      // any sub-cast or follow-on play we trigger from here on out
      // could overwrite it (each cast computes its own), so snapshot
      // now and read the local at the end of resolve.
      // ★ Sofort-Guss (`gs._immediateActionContext`: Learning, Time Distortion, Chaos Diamond … wirken den Zauber als SEINE Zusatzaktion): `_castSpellImmediately`
      // setzt den Stempel nicht neu, `_spellWasInherent` stammt dann vom AEUSSEREN Spiel (z. B. Detection) und gilt nicht fuer diesen Guss. Die Zusatzaktion ist
      // hier schon da — keine Rueckfrage „Zugende oder normale Aktion?", die Hauptaktion bleibt frei und der Zug endet nicht (Konvention wie Frost Breaker,
      // Divine Gift of Death, Spreading Rumor).
      let wasInherent = engine.zahltEigeneZusatzaktion(pi, CARD_NAME);   // von außen freigestellt (Silence, Mission …): keine Frage, kein Zugende

      // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
      // der Action Phase nimmt das Spiel die Hauptaktion („Hauptaktion zuerst", `_spellWasInherent` falsch). Die Wahl bleibt: „Additional Action" =
      // Zusatzaktion, der Zug endet danach (`_spellFreeAction`, `freiwilligeZusatzaktion`); „Normal Action" = Hauptaktion, kein Zugende.
      // Bezahlt eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage.
      const hauptFall = !wasInherent && !gs._immediateActionContext
        && ZusatzaktionKosten.hauptaktionsFall(engine, pi, heroIdx, CARD_NAME);
      let freiGewaehlt = false;

      // ── v818: Wahl bei freiem Haupt-Slot (Als Ruling 6.9.) ──
      if (hauptFall || (wasInherent && mainActionSlotFree(engine, pi, heroIdx))) {
        const asAdditional = engine._confirmSaidYes(await engine.promptGeneric(pi, {
          type: 'confirm',
          title: CARD_NAME,
          message: 'Play Gate to the Armory as an additional Action? If you do, your turn ends after it resolves. Otherwise it uses this Hero\'s normal Action.',
          showCard: CARD_NAME,
          confirmLabel: '⚡ Additional Action (turn ends)',
          cancelLabel: '⚔️ Normal Action',
          cancellable: true,
          // Wahl der Aktionsart: kein Gerrymander, gleich grosse Knoepfe (Als Vorgabe 5.10.)
          gerrymanderEligible: false,
          equalButtons: true,
          // CPU-Lernkanal (Schlüssel `Gate to the Armory#Zusatzaktion`): der Preis ist das Zugende.
          ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: CARD_NAME, art: 'nachteil', was: 'zugende' }),
        }));
        if (hauptFall) {
          if (asAdditional) { wasInherent = true; freiGewaehlt = true; }   // Zugende wie auf dem inhärenten Weg
        } else if (!asAdditional) {
          gs._spellForcesActionConsume = true;
          wasInherent = false;
        }
      }

      // ── Pick an Artifact ──
      const eligible = _getEligibleArtifacts(engine, pi);
      if (eligible.length === 0) { gs._spellCancelled = true; return; }

      const picked = await ctx.promptCardGallery(eligible, {
        title: CARD_NAME,
        description: 'Choose an Artifact from your deck or discard pile to add to your hand.',
        confirmLabel: '🗝️ Take!',
        confirmClass: 'btn-success',
        cancellable: true,
        // Z6 (S02-22): Hand-Suche kennzeichnen (Such-Template). Die Liste enthaelt nur freie Quellen; gibt es Deck-Eintraege, gilt 'deck', sonst 'discard'.
        searchToHand: true, searchPile: eligible.some(e => e.source === 'deck') ? 'deck' : 'discard',
      });
      if (!picked || !picked.cardName) { gs._spellCancelled = true; return; }
      // Re-resolve the source entry since the picker echoes only the
      // card name back. Prefer deck if both piles contain a copy.
      const pickedEntry = eligible.find(e => e.name === picked.cardName && e.source === picked.source) || eligible.find(e => e.name === picked.cardName);
      if (!pickedEntry) { gs._spellCancelled = true; return; }

      // Krates, the Smartass & Co. bauen die Suche um (nur der DECK-Zweig): die Karten sind dann schon verteilt. „the Artifact" ist das, das wirklich auf die Hand kam — es darf von dort
      // direkt ausgerüstet werden; hat Cybug BEE es genommen, gibt es nichts mehr auszurüsten.
      const suche = { source: CARD_NAME, searchSpec: { label: 'Artifact', filter: (cd) => hasCardType(cd, 'Artifact') } };
      const kratesUmgebaut = pickedEntry.source === 'deck' && await engine.interceptDeckSearch(pi, picked.cardName, suche);
      if (kratesUmgebaut) {
        engine.shuffleDeck(pi);
        engine.log('gate_to_armory_tutor', { player: ps.username, card: picked.cardName, source: 'deck', krates: true });
        engine.sync();
      }
      const pickedName = kratesUmgebaut ? engine.sucheErhalten('krates', picked.cardName, suche) : picked.cardName;

      // ── Direct-equip clause — JETZT VOR dem Weg auf die Hand ──
      // (Als Vorgabe 26.9.) Die Frage haengt nur an Karte und Held, nicht
      // an der Hand. Wird direkt ausgeruestet, fliegt die Karte gar nicht
      // erst vom Deck in die Hand und wieder heraus: ueber dem Zielplatz
      // oeffnet sich ein goldenes Portal (Kartenbild), die Karte tritt
      // daraus hervor und faellt in die Support Zone. Spielerisch
      // aendert sich nichts — der Handweg loeste keinen Hook aus
      // (`handZugangSync` feuert kein ON_CARD_ADDED_TO_HAND).
      const cardDB = engine._getCardDB();
      const pickedData = cardDB[pickedName];
      const isEquipment = !!(pickedData
        && hasCardType(pickedData, 'Artifact')
        && (pickedData.subtype || '').toLowerCase() === 'equipment');

      // Als Vorgabe 29.9.: wirkt ein uebernommener Held, ist „der Nutzer"
      // SEIN Platz auf der Brettseite `userSeite` (nicht der gleich
      // indizierte eigene Held).
      const userSeite = ctx.cardHeroOwner ?? pi;
      const ups = gs.players[userSeite] || ps;
      const userHero = (heroIdx >= 0) ? ups.heroes?.[heroIdx] : null;
      const canOfferEquip = (() => {
        if (!isEquipment) return false;
        if (!userHero?.name || engine.wirkerBesiegt(userHero)) return false;
        // Frozen / charmed Heroes can't accept new gear (matches the
        // server's standard equip gate in `doPlayArtifact`).
        // Als Vorgabe 29.9.: bezaubert sperrt nur ohne Recht `ausruesten`.
        if (userSeite !== pi ? !engine.darfFremdAusruesten(pi, userSeite, heroIdx) : !heroCanBeEquipped(userHero)) return false;
        // Free slot required to host the Equipment.
        if (_zielPlatz(engine, userSeite, heroIdx, pickedName) < 0) return false;   // Darion: der Equip-Stapel nimmt auch ohne freie Zone auf

        const equipScript = loadCardEffect(pickedName);
        // Stack-only Equips (Modnir, Swellpnir) carry `neverPlayable`
        // — they refuse hand-play and the spec rule "the Artifact CAN
        // be equipped to a Hero" excludes them.
        if (equipScript?.neverPlayable) return false;
        // Per-card preconditions (Lunatic Cycle chain ordering,
        // Lifeforce Howitzer's HP threshold, …) gate via
        // `canEquipToHero(gs, pi, heroIdx, engine)`.
        if (typeof equipScript?.canEquipToHero === 'function') {
          try {
            if (!equipScript.canEquipToHero(gs, userSeite, heroIdx, engine)) return false;
          } catch { return false; }
        }
        // „You can only play 1 … per game" (Smug Coin): ANLEGEN gilt als „play" (Spielgestalter 25.12.2026) — verbraucht kommt die Karte nur auf die Hand.
        if (engine.anlegenGesperrt(pi, pickedName)) return false;
        return true;
      })();

      let direkt = false;
      if (canOfferEquip) {
        direkt = !!(await ctx.promptConfirmEffect({
          title: CARD_NAME,
          message: `Equip ${pickedName} directly to ${userHero.name}?`,
          confirmLabel: '⚔️ Equip!',
          cancelLabel: 'No',
        }));
      }

      // ★ W15a (Al, R3 und Regel W14a Q5): das Direkt-Ausrüsten ist ein Effekt auf den Nutzer — Resistance fängt ihn ab; die Karte geht dann auf die Hand (Tutor-Teil bleibt).
      if (direkt && await engine.heroNonDamageEffectBlocked(userSeite, heroIdx, 'equip', { sourceOwner: pi, source: CARD_NAME })) direkt = false;

      const ausHand = kratesUmgebaut && direkt && _zielPlatz(engine, userSeite, heroIdx, pickedName) >= 0 ? ps.hand.lastIndexOf(pickedName) : -1;   // die von Krates zugeteilte Karte liegt schon auf der Hand
      if (!kratesUmgebaut || ausHand >= 0) {
      if (ausHand >= 0) {
        engine.takeFromPileSync(ps, 'hand', ausHand);
        if (suche.erhaltenInst) engine._untrackCard(suche.erhaltenInst.id);
      } else {
      // Remove the chosen copy from its source pile.
      // Z6 (S02-22): ueber die Stapel-Schicht (Stapel-/Stab-/Eye-/Such-Sperre) statt eigenem Splice.
      // (Ziel ist die HAND, keine Creature aufs Feld - der Name des Stapels steht in einer Variable, nicht als Literal.)
      const _quellStapel = pickedEntry.source === 'deck' ? 'deck' : 'discard';
      if (!(await engine.takeFromPile(ps, _quellStapel, pickedName, { source: CARD_NAME, toHand: true }))) { gs._spellCancelled = true; return; }

      // Reshuffle the deck after a deck-tutor (standard convention so
      // the opponent doesn't gain free knowledge of the deck order).
      if (pickedEntry.source === 'deck') {
        engine.shuffleDeck(pi);
      }

      engine.log('gate_to_armory_tutor', {
        player: ps.username, card: pickedName, source: pickedEntry.source,
      });
      } // !ausHand

      const freeSlot = !direkt ? -1 : engine.equipPflichtPlatz(userSeite, heroIdx, pickedName) >= 0 ? _zielPlatz(engine, userSeite, heroIdx, pickedName)
        : await engine.platzAmHeldWaehlen(pi, userSeite, heroIdx, require('./_moana-shared').anlegePlaetze(engine, userSeite, heroIdx, pickedName), pickedName, CARD_NAME);
      let placed = null;
      if (direkt && freeSlot >= 0) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'ruestkammer_tor', owner: userSeite, heroIdx, zoneSlot: freeSlot,
          cardName: pickedName, duration: 2050,
        });
        engine.sync();
        await engine._delay(1500);
        // Place in the caster's free Support Zone. Gold cost is skipped
        // per card text ("without paying its cost"). `safePlaceInSupport`
        // returns the new CardInstance; the caller (us) fires onPlay +
        // onCardEnterZone as per the API contract.
        placed = engine.safePlaceInSupport(pickedName, userSeite, heroIdx, freeSlot);
        if (placed?.inst && userSeite !== pi) placed.inst.originalOwner = pi;
        if (placed?.inst) engine.einmalProSpielStempeln(pi, pickedName);
      }

      if (placed?.inst) {
        engine.sync();
        await engine.runHooks('onPlay', {
          _onlyCard: placed.inst, playedCard: placed.inst,
          cardName: pickedName, zone: 'support', heroIdx,
          zoneSlot: placed.actualSlot,
          _skipReactionCheck: true,
        });
        await engine.runHooks('onCardEnterZone', {
          enteringCard: placed.inst, toZone: 'support',
          toHeroIdx: heroIdx, _skipReactionCheck: true,
          _anhaengselAnleger: pi,   // W49a: das Direkt-Ausruesten ist „equips a card into a Hero's Support Zone" — oeffnet das Equip-Fenster (Afflicted Pests, LOCUST)
        });

        // Koperniko & Co. zählen die Deck-Suche auch, wenn die Karte die Hand nie berührt (auf die Hand bucht `handZugang` sie selbst).
        if (pickedEntry.source === 'deck' && ausHand < 0) engine.noteDeckTutor(pi, pickedName, CARD_NAME, suche.searchSpec);
        engine.log('gate_to_armory_equip', {
          player: ps.username, equip: pickedName, hero: userHero.name,
        });
        engine.sync();
        await engine._delay(350);
      } else {
        // Auf die Hand (keine Ausruestung gewaehlt — oder der Platz war
        // im letzten Moment doch weg).
        await engine.handZugang(ps, pickedName, { von: pickedEntry.source === 'deck' ? 'deck' : 'ablage', source: CARD_NAME, searchSpec: suche.searchSpec });
        engine._broadcastEvent('card_reveal', { cardName: pickedName, playerIdx: pi });
        engine.sync();
        await engine._delay(450);
      }
      } // !kratesUmgebaut || ausHand

      // ── End-turn clause ──
      // Only when this play actually used the inherent grant (no main
      // slot, no additional source consumed). The server's
      // doPlaySpell stamps `gs._spellWasInherent` to exactly that.
      //
      // The advance is DEFERRED via `queuePostChainAction` because
      // `engine.advanceToPhase` early-returns false while
      // `gs._spellResolutionDepth > 0` (set by `doPlaySpell` BEFORE
      // onPlay and released only after this resolve returns). Calling
      // it inline from inside onPlay would no-op silently — the turn
      // would never end. The engine drains the queue from the
      // `doPlaySpell` socket handler's `.finally`
      // (`room.engine._runPostChainActions()`), at which point the
      // depth counter is back to 0 and the phase transition can fire.
      // Same pattern Lunar Eclipse uses for its post-chain
      // replacement-Action prompt.
      if (freiGewaehlt) gs._spellFreeAction = true;   // server.js: Zusatzaktion, die Hauptaktion bleibt (bis zum Zugende) frei
      if (wasInherent) {
        engine.log('gate_to_armory_end_turn', { player: ps.username });
        const zugDerKarte = gs.turn;
        engine.queuePostChainAction(async () => {
          if (gs.result) return; // game already over
          if (gs.turn !== zugDerKarte || gs.activePlayer !== pi) return;   // veraltet: gilt nur dem Zug, in dem Gate gespielt wurde
          const cur = gs.currentPhase;
          if (cur >= 2 && cur <= 4) {
            await engine.advanceToPhase(pi, 5);
          }
        });
      }

      engine.sync();
    },
  },
};
