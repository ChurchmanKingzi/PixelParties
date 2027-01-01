// ═══════════════════════════════════════════
//  CARD EFFECT: "Omikron, the Faceless Illusionist"
//  Hero — 400 HP, 40 ATK
//  Starting abilities: Creativity, Magic Arts
//
//  Once per turn: choose ANY Creature in the
//  game (full card DB gallery) and place a copy
//  into one of this Hero's free Support Zones.
//  The copy:
//    • Has _illusionSummon = true (blue filter)
//    • Has current and max HP set to 1
//    • Is negated until the start of your next
//      turn (actionNegateCreature with timed buff,
//      expiresAtTurn = gs.turn + 2 — turn counter ticks per player)
//    • Its OWN on-summon effects are silent (negation is
//      applied BEFORE placement); fremde „Creature placed"-
//      Trigger (Nero Zira, Maya, Pes'zet, …) feuern aber
//      ueber `onCardEnterZone` (Welle 13, Q122, Al: „Ja!")
//
//  ★ Spielgestalter-Entscheidung 16.11.2026: Die von Omikron beschworene Creature ist, einmal beschworen, ECHT — kein Token, keine Kopie ohne Karte
//  (nicht die Marke `counters._spiegelKopie`, die nur die Magic-Mirror-Kopie traegt). Verlaesst sie das Brett (Tod, Zerstoerung, Hand, Ablage, Loeschen,
//  Mass Routing, Hunting, Sas'Za …), geht die Karte physisch in den passenden Stapel ihres Besitzers (des Beschwoerers); der Spieler hat dadurch eine Karte
//  mehr in Rotation. Wie bei Create Illusion / Staff of Illusions / Living Illusion (dort kommt die Karte aus Deck/Hand, hier aus dem Aether).
//
//  Per-name once-per-game gate: each Omikron
//  Hero tracks the names it has already summoned
//  in `hero._omikronSummoned` (a string list).
//  Names already in the list are filtered out of
//  the gallery on subsequent activations and the
//  chosen name is appended on a successful
//  resolution. Tracking is per-Hero (two Omikrons
//  on the same player keep independent lists),
//  matching the "this Hero" wording.
//
//  HOPT enforced by engine (heroEffect: true).
// ═══════════════════════════════════════════

const { hasCardType, isArtifactCreature, isOwnSideSummonableCreature, kreaturPlaetze } = require('./_hooks');

const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Omikron, the Faceless Illusionist';

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  canActivateHeroEffect(ctx) {
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    if (ctx.players[pi]?.summonLocked) return false;   // Beschwörungssperre (Create Illusion): es käme keine Illusion aufs Feld
    // Styx 28.9.: Zonen auf Omikrons Brettseite.
    const ps = ctx.players[ctx.cardHeroOwner ?? pi];
    // Spielgestalter-Entscheidung 17.11.2026: Charme Lv3 („It and its Support Zones are unaffected by other cards and effects") — der Kontrolleur darf Omikrons Effekt nicht nutzen
    // (die Illusion landete sonst dauerhaft als fremde Kreatur in der Zone des Besitzers). Die Marke `zonenGeschuetzt` setzt nur Charme Lv3 (`temporaereKontrolle`, `supportZonesLocked`) und
    // sperrt zugleich das Beschwören aus der Hand. Nicht gemeint: Controlled Attack („use that Hero's … active effect as if you controlled it"), Golden Apple, Styx, FTCD, dauerhafte Übernahme.
    if (ctx._engine?.heroZonenGeschuetzt(ctx.cardHeroOwner ?? pi, heroIdx)) return false;
    // Need at least one free support zone on this hero
    if ((ps?.supportZones?.[heroIdx] || []).some(slot => (slot || []).length === 0)) return true;
    // W62a: oder (Alice-Teilung) eine Zone, in der schon Kreaturen GLEICHEN Namens liegen — die Illusion einer gleichnamigen Karte teilt sie.
    const engine = ctx._engine;
    return !!engine && kreaturPlaetze(ps?.supportZones?.[heroIdx]).some(si => {
      const nm = ((ps?.supportZones?.[heroIdx] || [])[si] || [])[0];
      return !!nm && require('./_alice-shared').canShareInto(engine, pi, heroIdx, si, nm, ctx.cardHeroOwner ?? pi);
    });
  },

  async onHeroEffect(ctx) {
    const engine  = ctx._engine;
    const gs      = engine.gs;
    const pi      = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps      = gs.players[pi];
    if (!ps) return false;
    // Styx 28.9.: Omikron und seine Zonen auf der Brettseite `feld`; die
    // Illusion gehoert dem Kontrolleur `pi` (seitenfremd beschworen).
    const feld    = ctx.cardHeroOwner ?? pi;
    const fs      = gs.players[feld];
    const hero    = ctx.attachedHero ?? fs?.heroes?.[heroIdx];
    if (!hero?.name) return false;
    if (engine.heroZonenGeschuetzt(feld, heroIdx)) return false;   // Charme Lv3: s. `canActivateHeroEffect` (Spielgestalter-Entscheidung 17.11.2026)

    const cardDB = engine._getCardDB();
    const { istGebaut } = require('./_loader');

    // ── Per-Hero exclusion set: names this Omikron has already summoned ──
    const usedNames = new Set(hero._omikronSummoned || []);

    // ── Step 1: gallery of implemented creatures (excluding already-used names) ──
    //
    // Platzier-Regel (`engine.platzierbar`, Spielgestalter 22.12.2026): auch
    // eine Kopie muss die eigenen Bedingungen der Creature erfüllen und ihre
    // Pflichtkosten bezahlen, geprüft gegen DIESEN Helden (`heroIdx`).

    const galleryCards = Object.values(cardDB)
      // Artifact Creatures (feste Beschwoerungsbedingungen) und Powder Keg (Gegnerseite) nie: Omikron platziert direkt, die Engine-Riegel greifen nicht.
      .filter(cd => hasCardType(cd, 'Creature') && !isArtifactCreature(cd) && isOwnSideSummonableCreature(cd, cd.name) && !hasCardType(cd, 'Token') && cd.subtype !== 'Token' && istGebaut(cd.name))
      .filter(cd => !usedNames.has(cd.name))
      .filter(cd => engine.platzierbar(cd.name, pi, { seite: feld, heroIdx, quelle: 'omikron' }))
      // W62a: ohne freie Zone nur Namen, deren Zone (Alice-Teilung) die Illusion aufnimmt
      .filter(cd => engine.beschwoerZonenFuer(pi, cd.name, { seite: feld, heroIdx, namedHeroesOnly: true }).length > 0)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(cd => ({ name: cd.name, source: 'omikron' }));

    if (galleryCards.length === 0) return false;

    const picked = await engine.promptGeneric(pi, {
      type:         'cardGallery',
      cards:        galleryCards,
      title:        CARD_NAME,
      description:  'Choose any Creature to summon as an illusion (negated, 1 HP, until your next turn). Each name only once per game.',
      confirmLabel: '✨ Summon Illusion',
      confirmClass: 'btn-info',
      cancellable:  true,
    });

    if (!picked || picked.cancelled || !picked.cardName) return false;

    const chosenName = picked.cardName;
    // Defensive guard against a stale gallery: if something snuck the
    // chosen name into the used-set during the prompt, bail out.
    if (usedNames.has(chosenName)) return false;

    // ── Step 2: find a free slot on this hero ────────────────────────────

    if (!fs.supportZones[heroIdx]) fs.supportZones[heroIdx] = [[], [], []];
    // W62a: freie Zonen, dazu (Alice-Teilung) die Zone einer gleichnamigen Creature
    const zonenFuer = engine.beschwoerZonenFuer(pi, chosenName, { seite: feld, heroIdx, namedHeroesOnly: true });
    const destSlot = await engine.platzAmHeldWaehlen(pi, feld, heroIdx, zonenFuer.map(z => z.slotIdx), chosenName, CARD_NAME);
    if (destSlot < 0) return false;

    // ── Step 3: place the illusion ───────────────────────────────────────

    const kosten = await engine.platzKosten(chosenName, feld, heroIdx, destSlot, pi, CARD_NAME, { quelle: 'omikron' });   // Pflichtkosten der Creature; Abbruch = nichts passiert
    if (!kosten) return false;
    await engine.beschwoerpreisSofort(feld, heroIdx, chosenName);
    engine.zoneEintragen(feld, heroIdx, destSlot, chosenName, pi);
    const inst = engine._trackCard(chosenName, feld, 'support', heroIdx, destSlot);
    if (feld !== pi) engine.markiereSeitenfremd(inst, pi);   // Styx 28.9.
    inst.turnPlayed = gs.turn; // Summoning sickness
    engine.beschwoererSetzen(inst, { seite: feld, heroIdx, place: true });   // sein „place" ist seine Beschwörung (Entscheidung 150)

    // Blue illusion filter
    inst.counters._illusionSummon = true;

    // Force HP to 1 (regardless of base stats)
    inst.counters.maxHp     = 1;   // engine-direkt-ok: Startwerte der frisch platzierten Kopie („its current and max HP become 1")
    inst.counters.currentHp = 1;   // engine-direkt-ok: wie oben

    // Negate until the start of Omikron owner's NEXT turn.
    // `gs.turn` zaehlt pro Spielerwechsel: die naechste eigene Runde ist
    // `turn + 2` (turn + 1 ist die des Gegners — dort greift
    // `expiresForPlayer === pi` nie, die Negation haette ewig gehalten).
    await engine.actionNegateCreature(inst, CARD_NAME, {
      expiresAtTurn:    gs.activePlayer === pi ? gs.turn + 2 : gs.turn + 1,
      expiresForPlayer: pi,
      fristBeginn:      true,   // W68a: „until the start of your next turn"
      buffKey:          'omikron_negated',
      selfInflicted:    true,
      alsPlatzierung:   true,   // gilt auch fuer ein Cardinal Beast („unaffected by all cards and effects"): die Illusion steht negiert da, ihre Immunitaet ist ein negierter Effekt
    });

    // Track summon count
    engine.zaehleBeschwoerung(pi, chosenName);

    // Per-Hero once-per-game: stamp the chosen name onto Omikron's
    // history so subsequent activations of THIS Omikron filter it out.
    if (!Array.isArray(hero._omikronSummoned)) hero._omikronSummoned = [];
    hero._omikronSummoned.push(chosenName);

    if (await engine.eigenLandungNegiert(inst, pi)) return true;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

    // Dauerstempel (Royal Corgi, Blue-Ice Dragon …) setzt ihr eigenes `onPlay` auch negiert; er gilt, sobald die Negation endet. Einsatz-Effekte bleiben stumm.
    if (loadCardEffect(chosenName)?.bypassStatusFilterOnPlay === true) await engine.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: chosenName, zone: 'support', heroIdx, zoneSlot: destSlot, _isPlacement: true, _skipReactionCheck: true });
    engine._broadcastEvent('summon_effect', {
      owner: feld, heroIdx, zoneSlot: destSlot, cardName: chosenName,
    });
    await engine._delay(400);

    engine.log('omikron_illusion', {
      player: ps.username,
      creature: chosenName,
      hero: hero.name,
    });

    // Welle 13 (Q122, Al: „Ja, sollen sie!"): Das Platzieren ist ein Ereignis fuer
    // FREMDE Beobachter (Nero Zira, Maya, Pes'zet, Madame Guillotine, Layn …) —
    // wie bei Create Illusion / Staff of Illusions. Negiert sind nur die EIGENEN
    // Effekte der Illusion (sie ist oben schon negiert, ihre eigenen Hooks bleiben
    // deshalb ueber den zentralen Filter stumm). Platzier-Form wie Staff of Illusions.
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx,
      _bypassDeadHeroFilter: true,
      _isPlacement: true, ...kosten,
    });

    engine.sync();
    return true;
  },
};
