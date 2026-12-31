// ═══════════════════════════════════════════
//  CARD EFFECT: "Skeleton Necromancer"
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  You may once per turn discard a card to choose a "Skeleton" Creature,
//  except "Skeleton Necromancer", from your discard pile and place it
//  into the free Support Zone of any Hero you control.
//
//  Spielgestalter 31.12.2026: der Abwurf kommt zuerst, die abgeworfene
//  Karte steht mit zur Wahl. Ohne Skeleton in der Ablage ist der Effekt
//  nutzbar, wenn man ein platzierbares abwirft — das kommt dann.
// ═══════════════════════════════════════════

const {
  isSkeletonCreature,
  findSkeletonsInDiscard,
} = require('./_skeleton-shared');

const { ablageAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Skeleton Necromancer';

/** Freie Zonen „of any Hero you control" — Kontrolle statt Seite (Styx 28.9.);
 *  jede Zone traegt `owner` (physische Seite). */
function zielZonen(engine, pi, cardName) {
  // W62a: mit Alice-Teilung zaehlt auch die Zone einer GLEICHNAMIGEN Creature (`beschwoerZonenFuer`, je Karte).
  return engine.beschwoerZonenFuer(pi, cardName, { nachKontrolle: true, auchGeloeschte: true, source: CARD_NAME, platzAus: 'discard' });
}

/** Handplätze der Skeletons, die nach dem Abwurf platzierbar wären: „discard a card to choose …" — der Abwurf kommt zuerst, auch die abgeworfene Karte steht zur Wahl. */
function skeletonsAufDerHand(engine, pi) {
  const ps = engine.gs.players[pi];
  return engine._handIndizesOhneAufloesende(ps).filter((i) => {
    const n = ps.hand[i], besitzer = engine._handOriginAt(ps, i) ?? pi;
    return n !== CARD_NAME && isSkeletonCreature(n, engine) && besitzer === pi
      && engine.stapelEntscheid(pi, 'discard', n).pile === 'discard' && zielZonen(engine, pi, n).length > 0;
  });
}

/** Discard-pile Skeletons, excluding self-name. */
function eligibleTutorTargets(ps, engine) {
  return findSkeletonsInDiscard(ps, engine).filter(c => c.name !== CARD_NAME);
}

module.exports = {
  effektBrauchtStapel: 'discard',   // Knight of Kings [B]: nichts verlässt die Ablage → ausgegraut
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'necromancy_summon' }, impactMs: 260,
  },

  activeIn: ['support'],
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;
    // Must have a card to discard, an eligible Skeleton in discard,
    // and a free Support Zone on some living Hero.
    if (!engine.abwurfKostenTragbar(pi)) return false;
    // Kontrolle statt Seite (Styx 28.9.); W62a: Zone je Karte.
    // Ohne Ziel in der Ablage geht es mit einem Skeleton auf der Hand: es wird abgeworfen und dann platziert (Spielgestalter 31.12.2026).
    return eligibleTutorTargets(ps, engine).some(c => zielZonen(engine, pi, c.name).length > 0)
      || (!ablageAusgangGesperrt(engine, pi) && skeletonsAufDerHand(engine, pi).length > 0);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;

    // Schritt 1: die Kosten. Der Text nennt den Abwurf zuerst — danach steht auch die abgeworfene Karte zur Wahl. Liegt noch kein Ziel in der Ablage, muss sie selbst eines sein.
    const wahl = () => eligibleTutorTargets(ps, engine).filter(c => zielZonen(engine, pi, c.name).length > 0);
    const vorher = wahl();
    const nurSkeletons = vorher.length === 0;
    if (nurSkeletons && skeletonsAufDerHand(engine, pi).length === 0) return false;
    const kosten = await engine.zahleAbwurfKosten(pi, 1, {
      costFor: CARD_NAME,          // ★ v1041: Kosten-Abwurf-Lernkanal
      title: CARD_NAME, source: CARD_NAME, cancellable: true,
      description: nurSkeletons ? 'Discard a "Skeleton" Creature from your hand to place it.' : 'Discard 1 card to place a "Skeleton" Creature from your discard pile.',
      ...(nurSkeletons ? { eligibleIndices: () => skeletonsAufDerHand(engine, pi), _borisGefragt: true } : {}),   // ohne Abwurf gäbe es kein Ziel: kein Verzicht (Boris)
    });
    if (!kosten.bezahlt) return false;

    // Schritt 2: das Skeleton (bezahlt ist: kein Abbruch mehr; ein einziges Ziel braucht keine Frage).
    const candidates = wahl();
    if (candidates.length === 0) { await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'no_target' }); return true; }
    let chosenName = candidates[0].name;
    if (candidates.length > 1) {
      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: candidates.map(c => ({ name: c.name, source: 'discard', count: c.count })),
        title: CARD_NAME,
        description: 'Choose a "Skeleton" Creature from your discard pile to place.',
        cancellable: false,
      });
      if (candidates.some(c => c.name === picked?.cardName)) chosenName = picked.cardName;
    }

    // Schritt 3: die Zone.
    const zones = zielZonen(engine, pi, chosenName);   // Kontrolle statt Seite (Styx 28.9.)
    let chosenZone = zones[0];
    if (zones.length > 1) {
      const zonePick = await ctx.promptZonePick(zones, {
        title: CARD_NAME,
        description: `Place ${chosenName} into a free Support Zone.`,
        cancellable: false,
      });
      if (zonePick) chosenZone = zones.find(z => z.owner === (zonePick.owner ?? pi) && z.heroIdx === zonePick.heroIdx && z.slotIdx === zonePick.slotIdx) || zones[0];
    }

    // Reuse the Necromancy Ability's signature dark-magic skull burst
    // on the destination zone — same visual language as the Ability's
    // discard-pile revive, since this Creature performs essentially
    // the same effect. Played on the chosen Support Zone so the
    // animation lands where the Skeleton arrives.
    engine._broadcastEvent('play_zone_animation', {
      type: 'necromancy_summon', owner: chosenZone.owner,
      heroIdx: chosenZone.heroIdx, zoneSlot: chosenZone.slotIdx,
    });
    await engine._delay(800);

    // Step 4: pull the chosen Skeleton from discard. Race-safe: another
    // effect could have removed it during the discard prompt.
    const discardIdx = ps.discardPile.indexOf(chosenName);
    if (discardIdx < 0) {
      engine.log('skeleton_necromancer_fizzle', {
        player: ps.username, reason: 'gone_from_discard',
      });
      engine.sync();
      return true; // cost was paid; activation counts.
    }
    // Step 5 (v1389): Platzieren aus der Ablage über die EINE Stelle
    // (summonFromDiscard → actionPlaceCreature 'discard': Sperre, Lethe,
    // Flug, Signal `_summonedFromDiscard` für Skullmael/Soul Shards).
    // Früher: eigene Entnahme + Sentinel `source: 'deck'` + Rückbuchung.
    const placeRes = await engine.summonFromDiscard(pi, pi, discardIdx, chosenZone.heroIdx, chosenZone.slotIdx, {
      mode: 'place', source: CARD_NAME,
      heldSeite: chosenZone.owner,   // Kontrolle statt Seite (Styx 28.9.)
      placeOpts: { countAsSummon: true, animationType: 'summon', fireHooks: true },
    });
    if (!placeRes?.inst) {
      engine.sync();
      return true; // Kosten bezahlt, Aktivierung zählt; Karte bleibt in der Ablage.
    }

    engine.log('skeleton_necromancer', {
      player: ps.username, placed: chosenName,
      heroIdx: chosenZone.heroIdx, zoneSlot: chosenZone.slotIdx,
    });
    engine.sync();
    return true;
  },
};
