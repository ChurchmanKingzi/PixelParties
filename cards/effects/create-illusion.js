// ═══════════════════════════════════════════
//  CARD EFFECT: "Create Illusion"
//  Spell (Magic Arts Lv1, Normal)
//  Counts as an additional Action (inherentAction).
//
//  Choose a level 1/2/3 or lower Creature from
//  your deck (max level = Magic Arts level) and
//  place it into a free Support Zone of the caster.
//  You cannot summon Creatures for the rest of
//  the turn afterwards.
//
//  At the end of your opponent's next turn,
//  the Creature is shuffled back into your deck
//  „from the board", also auch, wenn der Gegner
//  sie inzwischen kontrolliert (Nr. 106),
//  and your opponent may immediately draw as many
//  cards as the Creature's level.
//
//  Return tracking reuses gs._staffIllusions with
//  oppDrawCount set to the creature's level.
//  Visual: same light-blue illusion filter
//  (_illusionSummon) as Staff of Illusions.
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, heldSeite, kreaturZonenZahl } = require('./_hooks');

const CARD_NAME = 'Create Illusion';

/** W62a: liegt in einer Zone dieses Helden schon eine GLEICHNAMIGE Kreatur einer Deck-Karte, die sich die Zone (Alice-Teilung) teilen kann? Grobe Vorpruefung; die Wahl prueft `onPlay`. */
function deckTeiltZone(engine, pi, heroIdx, feld = pi) {
  if (!engine || !require('./_alice-shared').sharingActive(engine.gs, pi)) return false;
  const { canShareInto } = require('./_alice-shared');
  const namen = new Set(engine.gs.players[pi]?.mainDeck || []);
  for (let z = 0; z < kreaturZonenZahl(engine.gs.players[feld]?.supportZones?.[heroIdx]); z++) {
    const nm = ((engine.gs.players[feld]?.supportZones?.[heroIdx] || [])[z] || [])[0];
    if (nm && namen.has(nm) && canShareInto(engine, pi, heroIdx, z, nm, feld)) return true;
  }
  return false;
}

/** Hat das Deck eine Creature, die dieser Held jetzt als Illusion legen könnte (Stufe, Beschwörungssperre, Platzier-Regel)? Dieselben Fragen wie die Galerie in `onPlay`. */
function deckHatIllusion(engine, pi, heroIdx, feld = pi) {
  if (!engine) return true;
  const cardDB = engine._getCardDB();
  const maxLevel = Math.max(1, Math.min(engine.effectiveSchoolLevelForCaster('Magic Arts', pi, heroIdx, feld), 3));
  return [...new Set(engine.gs.players[pi]?.mainDeck || [])].some(cn => {
    const cd = cardDB[cn];
    return !!cd && isSummonablePileCreature(cd) && engine.kreaturStufeIn(pi, cn, 'deck') <= maxLevel
      && engine.platzierbar(cn, pi, { seite: feld, heroIdx, quelle: 'deck' });
  });
}

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus Deck/Ablage kommt nichts → unspielbar statt wirkungslos
  // ★ W14b (Q162, Al: „Ja, soll er ablehnen können"): die Ja/Nein-Frage „your opponent MAY draw …" (Engine `_illusionenZurueck`) geht an den GEGNER.
  // CPU: annehmen, ausser ein Deck-Out droht (weniger Karten im Deck als zu ziehen). Titel der Frage = Kartenname.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'confirm' || !promptData.illusionDraw) return undefined;
    const { count, deckSize } = promptData.illusionDraw;
    return { confirmed: deckSize >= count };
  },
  inherentAction: true,
  cpuMeta: { scalesWithSchool: 'Magic Arts' },

  /** W16g (S01-15): der Nutzer selbst braucht eine freie Support Zone („a free Support Zone of the user“). */
  canPlayWithHero(gs, pi, heroIdx, cd, engine) {
    // Spielgestalter 22.12.2026: „of the user" gilt auch für einen geliehenen Wirker — SEINE Zonen auf seiner Brettseite (die Creature beherrscht der Spieler des Zaubers).
    const feld = heldSeite(gs, pi, heroIdx);
    if (!deckHatIllusion(engine, pi, heroIdx, feld)) return false;
    return (gs.players[feld]?.supportZones?.[heroIdx] || []).some(slot => (slot || []).length === 0)
      || deckTeiltZone(engine, pi, heroIdx, feld);   // W62a: oder (Alice-Teilung) eine Deck-Kreatur teilt eine Zone dieses Helden
  },

  /** Irgendein beherrschter Held (auch ein geliehener) hat eine freie bzw. geteilte Zone; der gewählte Wirker prüft sich in `canPlayWithHero`. */
  spellPlayCondition(gs, playerIdx, engine) {
    if (!gs.players[playerIdx]) return false;
    const seiten = engine
      ? engine.heroesControlledBy(playerIdx).map(h => ({ seite: h.physOwner, hi: h.heroIdx, hero: h.hero }))
      : (gs.players[playerIdx].heroes || []).map((hero, hi) => ({ seite: playerIdx, hi, hero }));
    return seiten.some(({ seite, hi, hero }) => hero?.name && hero.hp > 0
      && ((gs.players[seite].supportZones?.[hi] || []).some(slot => (slot || []).length === 0) || deckTeiltZone(engine, playerIdx, hi, seite))   // W62a: frei oder geteilt
      && deckHatIllusion(engine, playerIdx, hi, seite));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps      = gs.players[pi];
      const oppIdx  = engine.opponentOf(pi);
      if (!ps) return;

      const cardDB = engine._getCardDB();

      // Max level = Magic Arts level on this hero
      // W16g (S01-20): `effectiveSchoolLevelForCaster` zaehlt auch Xals Support-Zonen-Stapel und „as if“-Stufen.
      const magicArtsLevel = engine.effectiveSchoolLevelForCaster(
        'Magic Arts', pi, heroIdx, ctx.cardHeroOwner ?? pi,   // Als Befund 29.9.: Zonen des Wirkers auf seiner Brettseite; W4a: harte Negierung -> Stufe 0
      );
      const maxLevel = Math.max(1, Math.min(magicArtsLevel, 3));

      // Build deduplicated gallery from deck. Filter by EFFECTIVE level
      // — Whoolmoth-style `reduceCardLevel` hooks and any future
      // reducer that fires from the board side can push a printed Lv5
      // Creature down to ≤ maxLevel, and the cap should respect that.
      // `kreaturStufeIn` liest die Deckkopie samt dauerhafter Stufenmarke (Rocky Slime).
      // Brettseite des Wirkers: bei einem geliehenen Helden die des Gegners. Die Creature landet dort, beherrscht (und besessen) vom Spieler des Zaubers (`markiereSeitenfremd`).
      const feld = Number.isInteger(heroIdx) && heroIdx >= 0 ? (ctx.cardHeroOwner ?? pi) : pi;
      const fps = gs.players[feld];
      const wirte = Number.isInteger(heroIdx) && heroIdx >= 0 ? [heroIdx] : (ps.heroes || []).map((h, hi) => hi).filter(hi => ps.heroes[hi]?.name);
      const seen = new Set();
      const galleryCards = [];
      for (const cn of (ps.mainDeck || [])) {
        if (seen.has(cn)) continue;
        const cd = cardDB[cn];
        if (!cd || !isSummonablePileCreature(cd)) continue;
        if (engine.kreaturStufeIn(pi, cn, 'deck') > maxLevel) continue;
        if (!wirte.some(hi => engine.platzierbar(cn, pi, { seite: feld, heroIdx: hi, quelle: 'deck' }))) continue;   // Platzier-Regel (`engine.platzierbar`): Beschränkungen und Pflichtkosten der Creature gelten
        seen.add(cn);
        galleryCards.push({ name: cn, source: 'deck' });
      }
      galleryCards.sort((a, b) => a.name.localeCompare(b.name));

      if (galleryCards.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      // ── Step 1: pick a Creature ──────────────────────────────────────

      const creaturePick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: galleryCards,
        title: CARD_NAME,
        description: `Choose a level ${maxLevel} or lower Creature from your deck.`,
        confirmLabel: '✨ Create Illusion!',
        confirmClass: 'btn-info',
        cancellable: true,
      });

      if (!creaturePick || creaturePick.cancelled || !creaturePick.cardName) {
        gs._spellCancelled = true;
        return;
      }

      const chosenName = creaturePick.cardName;
      const chosenCd   = cardDB[chosenName];
      // Effective level — matches what the gallery cap allowed AND what
      // the opp will draw on return ("draw cards equal to the Creature's
      // level"). A rebated Whoolmoth (Lv 0) yields 0 opp draws.
      const level      = chosenCd ? engine.kreaturStufeIn(pi, chosenName, 'deck') : 0;

      // ── Step 2: pick a free support zone ────────────────────────────
      //
      // Platzier-Regel (Spielgestalter 22.12.2026, `engine.platzierbar`): die
      // eigenen Bedingungen und Pflichtkosten der Creature gelten je Held.

      let freeZones = [];
      // W16g (S01-15): „a free Support Zone of THE USER“ — nur die Zonen des wirkenden Helden (wie Create Secret Room:
      // „the user's Surprise Zone“) — auch bei einem geliehenen Wirker (Spielgestalter 22.12.2026), dann auf dessen Brettseite `feld`.
      const nurNutzer = Number.isInteger(heroIdx) && heroIdx >= 0;
      for (let hi = 0; hi < (fps.heroes || []).length; hi++) {
        if (nurNutzer && hi !== heroIdx) continue;
        const h = fps.heroes[hi];
        if (!h?.name || h.hp <= 0) continue;
        if (!engine.platzierbar(chosenName, pi, { seite: feld, heroIdx: hi, quelle: 'deck' })) continue;
        for (let si = 0; si < kreaturZonenZahl(fps.supportZones?.[hi]); si++) {
          if ((fps.supportZones?.[hi]?.[si] || []).length === 0) {
            freeZones.push({ owner: feld, heroIdx: hi, slotIdx: si, label: `${h.name} — Slot ${si + 1}` });
          }
        }
      }
      // ★ W62a: + (Alice-Teilung) die Zone einer GLEICHNAMIGEN Creature (W63a: geteilte Zone zuerst, dann die freien). Spielbar bleibt der Zauber nur mit freier
      // Zone (`canPlayWithHero`/`spellPlayCondition`: die Creature steht erst nach der Deck-Wahl fest).
      for (const z of engine.beschwoerZonenFuer(pi, chosenName, { seite: feld, livingHeroesOnly: true })) {
        if (!z.shared) continue;
        if (nurNutzer && z.heroIdx !== heroIdx) continue;
        if (!engine.platzierbar(chosenName, pi, { seite: feld, heroIdx: z.heroIdx, quelle: 'deck' })) continue;
        freeZones.push({ owner: feld, heroIdx: z.heroIdx, slotIdx: z.slotIdx, shared: true, label: z.label });
      }

      freeZones = require('./_alice-shared').geteiltZuerst(freeZones);   // W63a (Al, 22.10.2026): erst die geteilte Zone, DANN die erste leere
      if (freeZones.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      let destHeroIdx, destSlot;
      if (freeZones.length === 1) {
        destHeroIdx = freeZones[0].heroIdx;
        destSlot    = freeZones[0].slotIdx;
      } else {
        const zonePick = await ctx.promptZonePick(freeZones, {
          title: CARD_NAME,
          description: `Choose where to place the illusion of ${chosenName}.`,
          cancellable: true,   // W16g (S01-25): vor dem Verbrauch (Deck-Entnahme) abbrechbar -> Karte bleibt auf der Hand
        });
        if (!zonePick) { gs._spellCancelled = true; return; }
        destHeroIdx = zonePick.heroIdx;
        destSlot    = zonePick.slotIdx;
      }

      // ── Step 3: remove from deck, reveal, place ──────────────────────

      const kosten = await engine.platzKosten(chosenName, feld, destHeroIdx, destSlot, pi, CARD_NAME, { quelle: 'deck' });   // Platzier-Regel: Pflichtkosten der Creature VOR der Entnahme; Abbruch = nichts verändert
      if (!kosten) { gs._spellCancelled = true; return; }
      await engine.beschwoerpreisSofort(feld, destHeroIdx, chosenName);   // Santa Klaus: der Nutzer beschwört sie selbst
      const _taken_deckIdx = await engine.deckEntnahme(ps,  chosenName, { source: CARD_NAME });   // v820: Stapel-Schicht
      if (!_taken_deckIdx) { gs._spellCancelled = true; return; };

      // Reveal to opponent
      await engine.revealSearchedCards(pi, [chosenName], CARD_NAME);
      engine.shuffleDeck(pi);

      engine.zoneEintragen(feld, destHeroIdx, destSlot, chosenName, pi);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben

      const inst     = engine._trackCard(chosenName, feld, 'support', destHeroIdx, destSlot);
      if (feld !== pi) engine.markiereSeitenfremd(inst, pi);
      inst.turnPlayed = gs.turn; // Summoning sickness

      engine.beschwoererSetzen(inst, { seite: feld, heroIdx: destHeroIdx, place: true });   // sein „place" ist seine Beschwörung (Entscheidung 150)

      // Light-blue illusion visual filter
      inst.counters._illusionSummon = true;

      engine.zaehleBeschwoerung(pi, chosenName);
      if (await engine.eigenLandungNegiert(inst, pi)) { ps.summonLocked = true; engine.sync(); return; }   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

      engine._broadcastEvent('summon_effect', {
        owner: feld, heroIdx: destHeroIdx, zoneSlot: destSlot, cardName: chosenName,
      });
      await engine._delay(400);

      engine.log('create_illusion_place', {
        player: ps.username, creature: chosenName, level,
        hero: fps.heroes[destHeroIdx]?.name,
      });

      ps.summonLocked = true;   // „You cannot summon …" gilt, sobald sie liegt: ihr Einsatz-Effekt (Deepsea Bats, Cloudy Slime …) beschwört nichts mehr (wie Old Couple, Entscheidung 201)

      // W25c (N3-13, Al: „place triggert On-Summon"): die platzierte Kreatur loest ihre eigenen Einsatz-Effekte aus (wie bei jeder Platzierung).
      await engine.runHooks('onPlay', {
        _onlyCard: inst, playedCard: inst, cardName: chosenName, zone: 'support', heroIdx: destHeroIdx, zoneSlot: destSlot,
        _skipReactionCheck: true, _bypassDeadHeroFilter: true, _isPlacement: true,
        ...kosten, ...engine.deckLandung(inst, _taken_deckIdx),
      });
      // Fire enter-zone hooks (Ingo, Maya, Layn, Summoning Circle, etc.)
      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: destHeroIdx, ...kosten, ...engine.deckLandung(inst, _taken_deckIdx),   // v1393
      });

      // ── Step 4: register return trigger (end of opponent's next turn) ──

      if (!gs._staffIllusions) gs._staffIllusions = [];
      gs._staffIllusions.push({
        instId:         inst.id,
        owner:          pi,
        opponent:       oppIdx,
        creatureName:   chosenName,
        heroIdx:        destHeroIdx,
        slotIdx:        destSlot,
        oppTurnPending: true,
        oppDrawCount:   level, // Zieh-Angebot des Gegners; gezogen wird das Level, das die Creature bei der Rückkehr hat
        turn:           gs.turn || 0,        // v1364: faellig am Ende des naechsten Gegnerzugs
        quelle:         CARD_NAME,
      });

      engine.sync();
    },
  },
};
