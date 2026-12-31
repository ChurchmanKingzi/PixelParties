// ═══════════════════════════════════════════
//  CARD EFFECT: "Layn, Master of Deri's Relic"
//  Ascended Hero — 800 HP, 100 ATK
//  Starting ability: Fighting 3
//
//  Ascension condition (enforced by base Layn's
//  script + Earth-Shattering Hammer):
//  Play on top of "Layn, Defender of Deri"
//  equipped with "Earth-Shattering Hammer,
//  Relic of Deri". Not cheat-ascendable.
//
//  Hero Effect (once per turn):
//  Choose up to 3 level 1 Creatures with the
//  SAME NAME from the discard pile and place
//  them into the free Support Zones of Heroes
//  you control. Placements may target dead /
//  incapacitated Heroes' zones (the player
//  controls the slot regardless of host state).
//  Summoning Magic is NOT required on the
//  receiving Hero — this is the war hero
//  "rallying her troops", a placement that
//  bypasses school / level / ability gates.
//  Each placed Creature has summoning sickness
//  this turn.
//
//  Implementation
//  ──────────────
//  • Gallery picker (`cardGallery`) shows the
//    DISTINCT Lv1 Creature names in discard with
//    a count badge. The player picks ONE name
//    the system then places `min(in_discard, 3,
//    free_zones)` copies one zone at a time.
//
//  • Zone loop: the first placement is committed
//    (cancellable: false) — the player already
//    confirmed at the gallery. Placements 2+ are
//    cancellable so the player can stop after 1
//    or 2 if they prefer to save copies for a
//    later turn / different rally.
//
//  • Free-zone enumeration includes dead Heroes'
//    columns — `h.hp <= 0` is NOT a filter here,
//    matching the spec's "even in Support Zones
//    of dead or incapacitated Heroes" carve-out;
//    the column of a deleted Hero counts, too (Nr. 117).
//
//  • Manual placement (splice discard → push to
//    supportZones → `_trackCard` → mark
//    `turnPlayed` for summoning sickness → fire
//    `onCardEnterZone`). W25c (N3-13, Al): feuert
//    AUCH `onPlay` der platzierten Kreatur — „place
//    triggert On-Summon".
//
//  • Engine HOPT for hero effects is auto-stamped
//    when `onHeroEffect` returns truthy (see
//    `server.js` `doActivateHeroEffect` line
//    ~L5582). Returning `false` BEFORE the
//    gallery confirms refunds the slot; returning
//    `true` after gallery confirmation commits
//    it regardless of how many placements
//    actually landed (matches the original
//    "fizzle but resolve" convention — once the
//    player picked a Creature name, the rally is
//    spent).
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, sameCardName } = require('./_hooks');
const { spaltenName } = require('./_zonen-ziele-shared');

const CARD_NAME      = 'Layn, Master of Deri\'s Relic';
const TARGET_LEVEL   = 1;
const MAX_PLACEMENTS = 3;

/** True iff the discard pile has at least one Lv1 Creature. */
function hasEligibleCreature(engine, pi, ps, cardDB) {
  return (ps.discardPile || []).some(cn => {
    const cd = cardDB[cn];
    return cd && isSummonablePileCreature(cd) && !engine.getSummonBlockedFor(pi, cn) && engine.kreaturStufeIn(pi, cn, 'discard') === TARGET_LEVEL;
  });
}

/**
 * Collect every free Support Zone slot across the player's Heroes —
 * INCLUDING dead / incapacitated Heroes and the columns of DELETED
 * Heroes („place" braucht keinen Hero, Spielgestalter 25.12.2026, Nr. 117).
 */
function collectFreeZones(engine, pi, cardName) {
  // W16f (H02-25): „Heroes you control" = nach KONTROLLE (Styx 28.9.), nicht nach Spalte: ein an den Gegner abgegebener eigener Held
  // zählt nicht, ein übernommener Gegnerheld (Paraseed …, `kontrollRechte.beschwoeren`) schon. Zonen tragen `owner` = Brettseite.
  // W62a: mit `cardName` (Alice-Teilung) zählt auch die Zone einer GLEICHNAMIGEN Creature (`beschwoerZonenFuer`).
  const out = [];
  for (const z of engine.beschwoerZonenFuer(pi, cardName, { nachKontrolle: true, auchGeloeschte: true, platzAus: 'discard' })) {
    const h = engine.gs.players[z.owner]?.heroes?.[z.heroIdx];
    out.push({
      owner: z.owner,
      ownerIdx: z.owner,
      heroIdx: z.heroIdx,
      slotIdx: z.slotIdx,
      label: `${spaltenName(h, z.heroIdx)} — Slot ${z.slotIdx + 1}${z.shared ? ` (×${z.stackDepth})` : ''}`,
    });
  }
  return out;
}

module.exports = {
  effektBrauchtStapel: 'discard',   // Knight of Kings [B]: nichts verlässt die Ablage → ausgegraut
  activeIn: ['hero'],
  heroEffect: true,

  // Als Vorgabe 29.9.: `heroOwner` = Brettseite eines geliehenen Helden.
  async onAscensionBonus(engine, pi, heroIdx, heroOwner) {
    await engine.performAscensionBonus(pi, heroIdx, ['Fighting'], heroOwner);
  },

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi     = ctx.cardOwner;
    const ps     = engine.gs.players[pi];
    if (!ps) return false;
    const cardDB = engine._getCardDB();
    if (!hasEligibleCreature(engine, pi, ps, cardDB)) return false;
    // W62a: je Karte — die Zone einer gleichnamigen Creature zaehlt mit Alice-Teilung mit.
    return [...new Set(ps.discardPile)].some(cn => {
      const cd = cardDB[cn];
      return cd && isSummonablePileCreature(cd) && !engine.getSummonBlockedFor(pi, cn) && engine.kreaturStufeIn(pi, cn, 'discard') === TARGET_LEVEL && collectFreeZones(engine, pi, cn).length > 0;
    });
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs     = engine.gs;
    const pi     = ctx.cardOwner;
    const ps     = gs.players[pi];
    if (!ps) return false;
    const laynSeite = ctx.cardHeroOwner ?? pi;

    const cardDB = engine._getCardDB();

    // ── Step 1: build the gallery of Lv1 Creature names in discard ─────────
    // Dedupe by name; show each with its count so the player can see at a
    // glance how many copies a rally would cap at (max 3 regardless).
    const counts = {};
    for (const cn of (ps.discardPile || [])) {
      if (!engine.darfAusAblageAufsFeld(cn) || engine.getSummonBlockedFor(pi, cn)) continue;   // v1389
      const cd = cardDB[cn];
      if (!cd || !isSummonablePileCreature(cd) || engine.kreaturStufeIn(pi, cn, 'discard') !== TARGET_LEVEL) continue;
      if (!counts[cn] && collectFreeZones(engine, pi, cn).length === 0) continue;
      counts[cn] = (counts[cn] || 0) + 1;
    }
    const galleryCards = Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ name, source: 'discard', count }));

    if (galleryCards.length === 0) return false;

    const namePick = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: galleryCards,
      title: CARD_NAME,
      description: `Choose a level 1 Creature. Up to ${MAX_PLACEMENTS} copies from your discard pile will be placed onto free Support Zones of your Heroes (including KO'd ones).`,
      confirmLabel: '⚔️ Rally!',
      confirmClass: 'btn-success',
      cancellable: true,
      // Loud count badge — the per-name copy count is the load-bearing
      // number for this picker (it caps the rally at min(count, 3)), so
      // the renderer switches to the larger gold badge instead of the
      // default 10px corner pill. Read by the cardGallery renderer in
      // `app-board.jsx` (~L25363).
      emphasizeCount: true,
    });

    if (!namePick || namePick.cancelled || !namePick.cardName) return false;

    const chosenName = namePick.cardName;
    // „with the same name": [B]/[W] gehört nicht zum Namen — nach den Kopien der gewählten Karte kommt die andere Variante dran.
    const gleiche   = Object.keys(counts).filter(n => sameCardName(n, chosenName)).sort((x, y) => Number(y === chosenName) - Number(x === chosenName));
    const cap       = Math.min(MAX_PLACEMENTS, gleiche.reduce((n, g) => n + counts[g], 0));

    // ── Step 2: loop placements one zone at a time, up to `cap` ─────────────
    let placedCount = 0;
    while (placedCount < cap) {
      const kopie = gleiche.find(n => ps.discardPile.includes(n));
      if (!kopie) break;
      const freeZones = collectFreeZones(engine, pi, kopie);
      if (freeZones.length === 0) break;

      const zonePick = await ctx.promptZonePick(freeZones, {
        title: CARD_NAME,
        description: placedCount === 0
          ? `Place ${kopie} (1 of up to ${cap}).`
          : `Place another ${kopie}? (${placedCount + 1} of up to ${cap})`,
        confirmLabel: '📍 Place',
        // First placement is committed — player confirmed at the gallery.
        // Subsequent placements are optional ("up to 3"); player may stop
        // after 1 or 2 by cancelling. Override the default `← Back` label
        // since cancelling doesn't return to a previous step — it ENDS
        // the rally early with the placements already made.
        cancellable: placedCount > 0,
        cancelLabel: '✓ Done',
      });
      if (!zonePick) break;

      const destHeroIdx = zonePick.heroIdx;
      const destSlot    = zonePick.slotIdx;
      // Brettseite der Zone: nur aus der Liste der freien Zonen (nie geraten); fehlt `owner` im Pick, gilt die einzige passende Zone.
      const zonenZiel = freeZones.find(z => z.heroIdx === destHeroIdx && z.slotIdx === destSlot
        && (zonePick.owner == null || z.owner === zonePick.owner))
        || freeZones.find(z => z.heroIdx === destHeroIdx && z.slotIdx === destSlot);
      if (!zonenZiel) break;
      const seite = zonenZiel.owner;

      const kosten = await engine.platzKosten(kopie, seite, destHeroIdx, destSlot, pi, CARD_NAME, { quelle: 'discard' });   // Platzier-Regel: Pflichtkosten der Creature VOR der Entnahme; Abbruch = nichts verändert
      if (!kosten) { if (placedCount === 0) return false; break; }
      await engine.beschwoerpreisSofort(laynSeite, ctx.cardHeroIdx, kopie);
      // v1389: Entnahme über die EINE Ablage-Stelle (Sperre, Lethe).
      const ab = await engine.ablageEntnahme(pi, pi, kopie, { source: CARD_NAME });
      if (!ab) break;

      engine.zoneEintragen(seite, destHeroIdx, destSlot, kopie, pi);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben

      const inst = engine._trackCard(kopie, seite, 'support', destHeroIdx, destSlot);
      if (seite !== pi) engine.markiereSeitenfremd(inst, pi);   // W16f: Kreatur in der Zone eines übernommenen Helden gehört dem Kontrolleur
      inst.turnPlayed = gs.turn; // Summoning sickness — placed this turn
      engine.beschwoererSetzen(inst, { seite: laynSeite, heroIdx: ctx.cardHeroIdx, place: true });   // sein „place" ist seine Beschwörung (Entscheidung 150)
      const ablageExtras = { ...kosten, ...engine.ablageLandung(inst, ab, 'place') };   // Lethe, SC, Signal

      engine.zaehleBeschwoerung(pi, kopie);
      if (await engine.eigenLandungNegiert(inst, pi)) { placedCount++; continue; }   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

      engine._broadcastEvent('summon_effect', {
        owner: seite, heroIdx: destHeroIdx, zoneSlot: destSlot, cardName: kopie,
      });
      await engine._delay(400);

      // W25c (N3-13, Al: „place triggert On-Summon"): die platzierte Kreatur loest ihre eigenen Einsatz-Effekte aus
      // (Beagle-Gold, Hell-Fox-Suche ...); der fruehere Vertrag „onPlay wird bewusst NICHT gefeuert" ist aufgehoben.
      await engine.runHooks('onPlay', {
        _onlyCard: inst, playedCard: inst, cardName: kopie, zone: 'support', heroIdx: destHeroIdx, zoneSlot: destSlot,
        _skipReactionCheck: true, _bypassDeadHeroFilter: true, _isPlacement: true, ...ablageExtras,
      });
      // Fire enter-zone hooks so passive listeners (Ingo, Maya, Layn's own
      // aura, archetype-counters, etc.) react to the placement.
      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: destHeroIdx, ...ablageExtras,
      });

      placedCount++;
    }

    if (placedCount > 0) {
      engine.log('layn_ascended_rally', {
        player: ps.username,
        creature: chosenName,
        placed: placedCount,
      });
    }

    engine.sync();
    // HOPT is committed once the player confirmed at the gallery — even
    // if zone-pick cancels short or zones somehow disappear mid-loop.
    return true;
  },
};
