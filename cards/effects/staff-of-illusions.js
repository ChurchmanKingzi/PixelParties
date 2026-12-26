// ═══════════════════════════════════════════
//  CARD EFFECT: "Staff of Illusions"
//  Artifact (Normal, Cost 10 × creature level)
//
//  Choose a level 3 or lower Creature from
//  your deck or hand and place it into the
//  Support Zone of any Hero you control.
//  Cost = 10 × chosen Creature's level.
//  You cannot summon other Creatures this turn.
//
//  At the end of your opponent's next turn,
//  the Creature is shuffled back into your deck.
//
//  Visual: creature receives the light-blue
//  illusion filter (_illusionSummon counter)
//  identical to Xuanwu's revived creatures.
//
//  Return trigger: tracked via onTurnEnd hook
//  on this card instance while it is in the
//  discard zone (activeIn includes 'discard').
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, kreaturZonenZahl, kreaturPlaetze } = require('./_hooks');
const { spaltenName } = require('./_zonen-ziele-shared');
const { deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME  = 'Staff of Illusions';
const COST_PER_LEVEL = 10;
const MAX_LEVEL  = 3;

/** Platzier-Regel (`engine.platzierbar`, Spielgestalter 22.12.2026): hat ein kontrollierter Held einen Platz, auf dem die eigenen Bedingungen und Pflichtkosten der Creature erfüllt sind? */
function platzFuer(engine, pi, name, quelle) {
  if (!engine?.platzierbar) return true;
  return engine.heroesControlledBy(pi, { auchGeloeschte: true }).some(h => engine.platzierbar(name, pi, { seite: h.physOwner, heroIdx: h.heroIdx, quelle }));
}

/** Galerie der wählbaren Creatures aus Deck und Hand: ein Eintrag je Name UND Quelle („Mehrere Quellen = ein Picker", CARD_API). */
/** Preis für eine Creature der Stufe `level`: 10 je Stufe (Rusting Crystal verdoppelt), Rabatte (Play Money …) einmal auf die Summe. Ohne `handIdx` die billigste Kopie der Hand. */
const preisFuer = (engine, pi, level, handIdx) => (engine ? engine.stufenArtefaktPreis(pi, CARD_NAME, level, handIdx) : COST_PER_LEVEL * level);

function buildCreatureGallery(ps, cardDB, engine, pi) {
  const entries = new Map(); // `Name|Quelle` → {name, source, level}
  const effLvl = (cd, cn, ort) => (engine?.kreaturStufeIn
    ? engine.kreaturStufeIn(pi, cn, ort)
    : (cd.level ?? 0)); // stufe-ok: Kreatur, kein Spell (Kreaturen aus Deck/Hand)

  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): unter Knight of Kings [B] darf nichts das Deck verlassen — die Quelle „Deck" ist dann zu (früher angeboten, die Entnahme scheiterte danach).
  for (const cn of (engine && deckAusgangGesperrt(engine, pi) ? [] : (ps.mainDeck || []))) {
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    const lvl = effLvl(cd, cn, 'deck');
    if (lvl > MAX_LEVEL) continue;
    if (!entries.has(`${cn}|deck`) && platzFuer(engine, pi, cn, 'deck')) entries.set(`${cn}|deck`, { name: cn, source: 'deck', level: lvl });
  }
  for (const cn of (ps.hand || [])) {
    if (engine?.handEinsatzGesperrt?.(pi, cn)) continue;   // Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    const lvl = effLvl(cd, cn, 'hand');
    if (lvl > MAX_LEVEL) continue;
    if (!entries.has(`${cn}|hand`) && platzFuer(engine, pi, cn, 'hand')) entries.set(`${cn}|hand`, { name: cn, source: 'hand', level: lvl });   // `effLvl` nennt die günstigste Kopie der Hand (Rocky Slime senkt genau eine)
  }
  return [...entries.values()].sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));
}

module.exports = {
  isTargetingArtifact: true,
  manualGoldCost: true,
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral (Auftritts-Puffer); `engine.commitAppearance()` markiert die Stelle, ab der es keinen Abbruch mehr gibt.
  activeIn: ['support', 'ability', 'hero', 'hand', 'discard'],

  canActivate(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    const cardDB = {}; // placeholder — real check below
    // X-Kosten (10 je Stufe): Stufe 0 kostet 0. Die Hand graut die Karte deshalb nicht am Grundpreis 10 aus (`selfPricedArtifacts`,
    // server.js) - ob sie spielbar ist, entscheidet allein dieses Tor mit den echten Kosten.
    // G1 (A09-11, Als Antwort): unter der Goldsperre ("cannot spend Gold") sind nur Gesamtkosten 0 erlaubt, also nur Stufe-0-Kreaturen
    // (Kartentext: Kosten = 10 x Stufe). Die "mindestens 10 Gold"-Regel unten ist KEINE Kartentext-Bedingung, nur die Vorpruefung
    // fuer Stufe >= 1 - sie sperrt die Karte unter der Goldsperre daher nicht mehr ganz, sondern laesst nur noch Stufe 0 zu.
    // W4a (F03-13, Al: "Wenn die Kosten fuer lv 0 0 sind, ja."): Auch OHNE Goldsperre ist die Karte unter 10 Gold spielbar,
    // sobald eine waehlbare Kreatur effektiv Stufe 0 hat (Gesamtkosten 0). Kosten > 0 bleiben an Gold gebunden.
    // Preis je Stufe und Bezahlbarkeit über den Preisweg der Engine (Rabatte, Aufschläge, Kents Kredit, Goldsperre).
    if (engine && !buildCreatureGallery(ps, engine._getCardDB(), engine, pi).some(e => engine.canAffordGold(pi, preisFuer(engine, pi, e.level), CARD_NAME))) return false; // stufe-ok: Kreatur, kein Spell
    // ★ W22a (Al, 20.10.2026, „Hero you control": „Nur der aktuelle Kontrolleur, inklusive eines temporaeren Kontrolleurs"): Helden, die `pi` kontrolliert
    // (nicht der abgegebene eigene Held, dafuer der uebernommene der Gegenspalte).
    const hasFreeZone = engine && engine.heroesControlledBy ? engine.heroesControlledBy(pi).some(({ physOwner, heroIdx: hi, hero: h }) =>
      h?.name &&   // auch gefallene Helden, wie die Zonenwahl unten (Spielgestalter 22.12.2026: „place“ braucht keinen lebenden Helden)
      !engine.isSupportZoneLocked(physOwner, hi, { via: 'place' }) &&   // Tri Fecta & Co. nehmen nichts auf
      (gs.players[physOwner]?.supportZones?.[hi] || []).some(slot => (slot || []).length === 0),
    ) : (ps.heroes || []).some((h, hi) =>
      h?.name &&
      (ps.supportZones?.[hi] || []).some(slot => (slot || []).length === 0),
    );
    if (hasFreeZone) return true;
    // W62a: oder (Alice-Teilung) die Zone einer GLEICHNAMIGEN Creature fuer eine Karte aus Hand/Deck (grobe Vorpruefung; die Wahl prueft `resolve`)
    if (!engine || !engine.heroesControlledBy) return false;
    const { canShareInto } = require('./_alice-shared');
    const namen = new Set([...(ps.hand || []), ...(ps.mainDeck || [])]);
    return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx: hi, hero: h }) => h?.name && kreaturPlaetze(gs.players[physOwner]?.supportZones?.[hi]).some(z => {
      const nm = ((gs.players[physOwner]?.supportZones?.[hi] || [])[z] || [])[0];
      return !!nm && namen.has(nm) && canShareInto(engine, pi, hi, z, nm, physOwner);
    }));
  },

  async resolve(engine, pi) {
    const gs  = engine.gs;
    const ps  = gs.players[pi];
    const cardDB = engine._getCardDB();
    const oppIdx = engine.opponentOf(pi);   // (unten: Rückkehr am Ende SEINES nächsten Zugs)

    // (W64b: der Auftritt wird NICHT mehr hier gezeigt — die Galerie unten ist abbrechbar; er kommt mit `engine.commitAppearance()` hinter der letzten Wahl.)

    // ── Step 1: pick a Creature from deck or hand ────────────────────────

    let gallery = buildCreatureGallery(ps, cardDB, engine, pi);
    // G1 (A09-11): Goldsperre - nur Auswahlen mit Gesamtkosten 0 (Stufe 0) sind waehlbar
    const platz = require('./_hand-resolve').getResolvingHandIndex(ps);
    const { dynamicCostPerTarget: je, dynamicCostRabatt: rabatt } = engine.mengenKosten(pi, CARD_NAME, platz);   // samt Legendary Explorer Dajan
    gallery = gallery.filter(e => engine.canAffordGold(pi, preisFuer(engine, pi, e.level, platz), CARD_NAME)); // stufe-ok: Kreatur, kein Spell (Kreaturen aus Deck/Hand)
    if (gallery.length === 0) return { cancelled: true };

    const creaturePick = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: gallery,
      title: CARD_NAME,
      description: `Choose a level ${MAX_LEVEL} or lower Creature (cost: ${je} × its level${rabatt ? ` − ${rabatt}` : ''}).`,
      confirmLabel: '✨ Summon as Illusion!',
      confirmClass: 'btn-info',
      cancellable: true,
    });
    if (!creaturePick || creaturePick.cancelled || !creaturePick.cardName) return { cancelled: true };

    const chosenName = creaturePick.cardName;
    const chosenCd   = cardDB[chosenName];
    // Effective level — matches what the gallery shows the player (a
    // rebated Whoolmoth presented as Lv0 should also cost 0 gold).
    const quelle     = (gallery.find(e => e.name === chosenName && e.source === creaturePick.source) || gallery.find(e => e.name === chosenName))?.source || 'hand';
    const level      = chosenCd ? engine.kreaturStufeIn(pi, chosenName, quelle) : 0;
    const goldCost   = preisFuer(engine, pi, level, platz);

    // Verify the player can afford it
    if (!engine.canAffordGold(pi, goldCost, CARD_NAME)) return { cancelled: true };   // G1 (A09-11): Goldsperre

    // ── Step 2: pick a free support zone ────────────────────────────────
    // Place can target ANY of the player's Heroes' Support Zones —
    // including dead, Frozen, Stunned, Bound, negated etc. — per the
    // universal "place" rule. Only fully-empty Hero slots (no name)
    // are skipped because there's no Support Zone to occupy.
    //
    // Platzier-Regel (`engine.platzierbar`): die eigenen Bedingungen und
    // Pflichtkosten der Creature gelten je Held.
    // ★ W22a (Al, 20.10.2026, „Hero you control": „Nur der aktuelle Kontrolleur, inklusive eines temporaeren Kontrolleurs"): die Zonen der Helden, die `pi`
    // KONTROLLIERT (`heroesControlledBy`): ein abgegebener eigener Held (dauerhaft oder temporaer) wird dem Besitzer nicht angeboten, ein uebernommener Held der
    // Gegenspalte seinem Kontrolleur (Zone traegt `owner` = Brettseite; die Illusion steht dann seitenfremd, kontrolliert von `pi`).
    let freeZones = [];
    for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi, { auchGeloeschte: true })) {   // „place“: auch die Spalte eines gelöschten Heroes (Nr. 117)
      if (!engine.platzierbar(chosenName, pi, { seite: physOwner, heroIdx: hi, quelle })) continue;
      for (let si = 0; si < kreaturZonenZahl(gs.players[physOwner]?.supportZones?.[hi]); si++) {
        if ((gs.players[physOwner]?.supportZones?.[hi]?.[si] || []).length === 0) {
          freeZones.push({
            heroIdx: hi, slotIdx: si, owner: physOwner,
            label: `${spaltenName(h, hi)} — Slot ${si + 1}`,
          });
        }
      }
    }
    // ★ W62a: + (Alice-Teilung) die Zone einer GLEICHNAMIGEN Creature (W63a: geteilte Zone zuerst, dann die freien; `beschwoerZonenFuer`).
    for (const z of engine.beschwoerZonenFuer(pi, chosenName, { nachKontrolle: true, auchGeloeschte: true })) {
      if (!z.shared) continue;
      if (!engine.platzierbar(chosenName, pi, { seite: z.owner, heroIdx: z.heroIdx, quelle })) continue;
      freeZones.push({ heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner, shared: true, label: z.label });
    }
    freeZones = require('./_alice-shared').geteiltZuerst(freeZones);   // W63a (Al, 22.10.2026): erst die geteilte Zone, DANN die erste leere
    if (freeZones.length === 0) return { cancelled: true };

    let destHeroIdx, destSlot, destSeite = pi;
    if (freeZones.length === 1) {
      destHeroIdx = freeZones[0].heroIdx;
      destSlot    = freeZones[0].slotIdx;
      destSeite   = freeZones[0].owner;
    } else {
      // eigener Kontext statt „erste Staff-Instanz": gratis gespielt (Swagdri, Sky Archeologist) gibt es keine, und eine andere Kopie könnte jemand anderem gehören
      const ctx   = engine._createContext({ name: CARD_NAME, owner: pi, controller: pi, zone: 'none', heroIdx: -1, zoneSlot: -1, counters: {} }, {});
      const zonePick = await ctx.promptZonePick(freeZones, {
        title: CARD_NAME,
        description: `Choose where to place the illusion of ${chosenName}.`,
        confirmLabel: '📍 Place here',
        cancellable: true,   // vor dem Auftritt: Abbruch lässt die Karte auf der Hand
      });
      if (!zonePick) return { cancelled: true };
      const zone = freeZones.find(z => z.heroIdx === zonePick.heroIdx && z.slotIdx === zonePick.slotIdx && z.owner === (zonePick.owner ?? pi))
        || (zonePick.owner == null ? freeZones.find(z => z.heroIdx === zonePick.heroIdx && z.slotIdx === zonePick.slotIdx) : null);
      if (!zone) return { cancelled: true };
      destHeroIdx = zone.heroIdx;
      destSlot    = zone.slotIdx;
      destSeite   = zone.owner;
    }

    // ── Step 3: remove from source, deduct gold, place ──────────────────
    const kosten = await engine.platzKosten(chosenName, destSeite, destHeroIdx, destSlot, pi, CARD_NAME, { quelle });   // Platzier-Regel: Pflichtkosten der Creature VOR der Entnahme; Abbruch = nichts verändert
    if (!kosten) return { cancelled: true };
    // W64b: Kreatur und Zone gewählt, alles bezahlt — ab hier gibt es keinen Abbruch mehr: der Auftritt kommt VOR dem Platzieren.
    engine.commitAppearance();
    await engine._delay(100);

    // Remove from deck or hand
    const _taken_deckIdx = quelle === 'deck' ? await engine.deckEntnahme(ps,  chosenName, { source: CARD_NAME, shuffle: true }) : null;   // v820: Stapel-Schicht
    if (!_taken_deckIdx) {
      const q = engine._rxQuelleFuer(ps, chosenName);
      if (q && !q.ausVorrat) engine.takeFromPileSync(ps, 'hand', q.idx);
    }

    // Deduct gold
    await engine._payCardCost(pi, goldCost, { cardName: CARD_NAME });

    // Place in support zone
    const dps = gs.players[destSeite];   // W22a: Brettseite der Zone (uebernommener Held der Gegenspalte)
    engine.zoneEintragen(destSeite, destHeroIdx, destSlot, chosenName, pi);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben

    const inst     = engine._trackCard(chosenName, destSeite, 'support', destHeroIdx, destSlot);
    if (destSeite !== pi) engine.markiereSeitenfremd(inst, pi);
    inst.turnPlayed = gs.turn;

    // Light-blue illusion visual filter (same as Xuanwu revived creatures)
    inst.counters._illusionSummon = true;

    engine.zaehleBeschwoerung(pi, chosenName);
    if (await engine.eigenLandungNegiert(inst, pi, { fromHand: !_taken_deckIdx })) {   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)
      ps.summonLocked = true;
      engine.sync();
      return {};
    }

    engine._broadcastEvent('summon_effect', {
      owner: destSeite, heroIdx: destHeroIdx, zoneSlot: destSlot, cardName: chosenName,
    });
    await engine._delay(400);

    engine.log('staff_illusion_place', {
      player: ps.username, creature: chosenName, goldCost,
      hero: dps.heroes[destHeroIdx]?.name,
    });

    ps.summonLocked = true;   // „You cannot summon …" gilt, sobald sie liegt: ihr Einsatz-Effekt (Deepsea Bats, Cloudy Slime …) beschwört nichts mehr (wie Old Couple, Entscheidung 201)

    // W25c (N3-13, Al: „place triggert On-Summon"): die platzierte Kreatur loest ihre eigenen Einsatz-Effekte aus.
    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst, cardName: chosenName, zone: 'support', heroIdx: destHeroIdx, zoneSlot: destSlot,
      _skipReactionCheck: true, _bypassDeadHeroFilter: true, _isPlacement: true,
      ...kosten, ...(_taken_deckIdx ? engine.deckLandung(inst, _taken_deckIdx) : {}),
    });
    // Fire enter-zone hooks (Ingo, Maya, Layn, etc.). Placement onto
    // any Hero (alive / dead / Frozen / Stunned / negated / Bound) is
    // legal per the universal "place" rule, and the placed Creature's
    // own on-summon hooks must still fire — `_isPlacement: true`
    // declares the placement-style summon and the dead-hero filter
    // is bypassed unconditionally for placements.
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: destHeroIdx,
      _bypassDeadHeroFilter: true,
      _isPlacement: true,
      ...kosten, ...(_taken_deckIdx ? engine.deckLandung(inst, _taken_deckIdx) : {}),   // v1393
    });

    // ── Step 4: tag this Staff instance to return the creature later ─────
    // Find this Staff's card instance (now in discard after resolution)
    // We'll store tracking on gs._staffIllusions for the onTurnEnd hook
    if (!gs._staffIllusions) gs._staffIllusions = [];
    gs._staffIllusions.push({
      instId:         inst.id,
      owner:          pi,
      opponent:       oppIdx,       // Return triggers at end of THEIR next turn
      creatureName:   chosenName,
      heroIdx:        destHeroIdx,
      slotIdx:        destSlot,
      oppTurnPending: true,         // Waiting for opponent's turn to start
      turn:           gs.turn || 0, // v1364: die Engine gibt zurueck (`_illusionenZurueck`)
      quelle:         CARD_NAME,
    });

    engine.sync();
    return {};
  },

  // ★ v1364: die Rueckkehr erledigt die Engine (`_illusionenZurueck`,
  // switchTurn) — fuer Staff of Illusions UND Create Illusion, unabhaengig
  // davon, ob eine Staff-Instanz irgendwo lauscht.
};
