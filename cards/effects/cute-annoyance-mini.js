// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Annoyance Mini"
//  Hero — HP 350, ATK 30 (Cute archetype)
//  Starting abilities: Charme + Summoning Magic.
//
//  Active hero effect (HOPT):
//    Discard 1 card. Search your deck for a "Cute"
//    Creature, reveal it, and add it to your hand.
//    You MAY then discard 1 ADDITIONAL card to
//    immediately summon that Creature as an
//    additional Action with this Hero.
//
//  Implementation:
//   • `canActivateHeroEffect` — at least 1 card
//     in hand (cost), not hand-locked, deck has
//     at least one "Cute" Creature.
//   • `onHeroEffect` flow:
//       1. Pay 1 discard via the standard
//          `actionPromptForceDiscard` (self-
//          inflicted; player picks).
//       2. Build gallery of unique "Cute"
//          Creatures still in deck. Player
//          picks one.
//       3. Splice from deck → push to hand.
//          Reveal to opponent via the canonical
//          `deck_search_add` + `deckSearchReveal`
//          modal pair.
//       4. Optional rider: confirm "discard 1
//          more to summon now". On yes, pay a
//          second discard, then summon onto
//          Mini's slot via
//          `summonCreatureWithHooks` with
//          `_summonedAsAdditional: true`.
//          Action-economy consumption is NOT
//          done here — the summon is the rider's
//          point, NOT Mini's main Action.
// ═══════════════════════════════════════════

const { hasCardType, isOwnSideSummonableCreature } = require('./_hooks');
const { isCuteCreatureCard } = require('./_cute-shared');
const { canHeroSummon } = require('./_summon-eligibility');

const CARD_NAME = 'Cute Annoyance Mini';

/**
 * Enumerate unique Cute Creature names still in the player's main
 * deck. Returns `[{ name, count }]` deduped by name so the gallery
 * shows each option once with a stack count badge.
 */
function getCuteCreaturesInDeck(engine, ps) {
  if (!ps?.mainDeck?.length) return [];
  const cardDB = engine._getCardDB();
  const counts = {};
  for (const name of ps.mainDeck) counts[name] = (counts[name] || 0) + 1;
  const out = [];
  for (const [name, count] of Object.entries(counts)) {
    const cd = cardDB[name];
    if (!cd) continue;
    if (!isCuteCreatureCard(cd)) continue;   // Name zaehlt (Al, Welle 9, Q24)
    if (!isOwnSideSummonableCreature(cd, name)) continue;
    out.push({ name, count });
  }
  out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

/**
 * Eligible (heroIdx, slotIdx) pairs on Mini's support zones for the
 * post-tutor summon. Only Mini's slots — the rider summons "with
 * this Hero" per card text. Returns empty when Mini's zones are
 * full or summoning is locked.
 */
function eligibleSummonSlots(engine, pi, miniHeroIdx, creatureCd, feld = pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  // Alle Beschwörungssperren des Beschwörers, auch die namensweiten (Grinning Cat, Greatmaw Remora …)
  if (ps.summonLocked || engine.getSummonBlockedFor(pi, creatureCd.name)) return [];
  // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden —
  // Held, Level-Check und Zonen liegen in der Spalte `feld`.
  const fs = engine.gs.players[feld];
  const hero = fs?.heroes?.[miniHeroIdx];
  if (!hero?.name || hero.hp <= 0) return [];
  // „summon it with this Hero as an additional Action": Mini muss handlungsfähig sein (Bound, Frozen …), darf noch Aktionen ausführen (Overflowing Chalice, Duigno …),
  // gehört gerade `pi` (abgegebener eigener Held fällt heraus) und erfüllt die Stufe.
  if (!canHeroSummon(engine, pi, miniHeroIdx, creatureCd, { alsAktion: true, physOwner: feld })) return [];
  // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): Minis freie Zonen UND — mit
  // Alice-Teilung des Beschwoerers — die Zone einer GLEICHNAMIGEN Creature (`engine.beschwoerZonenFuer`).
  const out = [];
  for (const zz of engine.beschwoerZonenFuer(pi, creatureCd.name, { seite: feld, heroIdx: miniHeroIdx, nurBasis: true, namedHeroesOnly: true })) {
    out.push({ heroIdx: miniHeroIdx, slotIdx: zz.slotIdx, ...(feld !== pi ? { owner: feld } : {}), ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}) });
  }
  return out;
}

module.exports = {
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  activeIn: ['hero'],
  heroEffect: true,

  // Rough threat — averages ~1 tutor per turn; the rider summon is
  // archetype-dependent and accounted for separately by MCTS.
  supportYield() {
    return { drawsPerTurn: 0 };
  },

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = ctx.players[pi];
    if (!ps) return false;
    if (engine._isSearchBlocked(pi, {}, 'deck')) return false;   // Hand- oder Such-Sperre (Siege, Cats of the Pharaoh): der Abwurf brächte nichts
    if ((ps.hand?.length || 0) < 1 && !engine.discardCostWaived(pi)) return false; // cost requires ≥1 discard (Boris erlässt ihn)
    return getCuteCreaturesInDeck(engine, ps).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const miniHeroIdx = ctx.cardHeroIdx;
    const ps = ctx.players[pi];
    if (!ps) return false;
    // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
    const feld = ctx.cardHeroOwner ?? pi;

    // Beide Abwürfe (Suche + optionaler Zusatz) zählen am Ende zusammen als EIN Vorgang (`onForcedDiscardBatchEnd`: 1 bzw. 2 Karten, Cute Bunny), laufen aber einzeln:
    // jeder ist für sich „exactly 1 card" (Hammer Horse darf ihn ersetzen).
    return await engine.mitAbwurfZaehlung(pi, { source: CARD_NAME }, async () => {

    // ── Step 1: pay the tutor discard ──
    // Eigener Boris: „You may ignore any effects that would force you to discard (including as costs)" — der Effekt läuft dann gratis weiter.
    const gratis = await engine.borisVerzicht(pi, 1, { source: CARD_NAME });
    const abgeworfen = gratis ? [] : await engine.actionPromptForceDiscard(pi, 1, {
      _borisGefragt: true,
      zaehltMit: true,
      title: CARD_NAME,
      source: CARD_NAME,
      selfInflicted: true,
    });
    if (!gratis && !abgeworfen?.length) {
      // Defensive — nothing was discarded (nor replaced by Hammer Horse). Fizzle
      // without tutoring (we don't want a free search if a hook
      // intercepted the discard).
      return false;
    }

    // ── Step 2: gallery of Cute Creatures still in deck ──
    const candidates = getCuteCreaturesInDeck(engine, ps);
    if (candidates.length === 0) return false;
    const gallery = candidates.map(c => ({
      name: c.name, source: 'deck', count: c.count,
    }));
    const pick = await engine.promptGeneric(pi, {
      type: 'cardGallery',
        searchToHand: true,   // v1119: Suche AUF DIE HAND
      cards: gallery,
      title: CARD_NAME,
      description: 'Pick a "Cute" Creature from your deck to add to your hand.',
      cancellable: false, // discard already paid — must commit to a pick
    });
    let chosenName = pick?.cardName;
    if (!chosenName) return false;
    const cardDB = engine._getCardDB();
    if (!cardDB[chosenName]) return false;
    // Krates, the Smartass & Co.: Suche des Gegners umgebaut → Karten bereits verteilt (und aufgedeckt).
    // „that Creature" ist die, die wirklich auf die Hand kam; ohne eine solche (Cybug BEE) entfällt der Beschwörungs-Zusatz.
    const kratesNamen = new Set(candidates.map(c => c.name));
    const suche = { source: CARD_NAME, searchSpec: { label: 'Cute Creature', filter: (cd, n) => kratesNamen.has(n) } };
    let newInst;
    if (await engine.interceptDeckSearch(pi, chosenName, suche)) {
      engine.shuffleDeck?.(pi, 'main');
      const erhalten = engine.sucheErhalten('krates', chosenName, suche);
      engine.log('mini_tutor', { player: ps.username, card: erhalten || chosenName, krates: true });
      engine.sync();
      if (!erhalten) return true;
      chosenName = erhalten;
      newInst = suche.erhaltenInst;
    } else {
    const _taken_deckIdx = await engine.takeFromPile(ps, 'deck', chosenName, { source: CARD_NAME, toHand: true });   // v820: Stapel-Schicht
    if (!_taken_deckIdx) return false;
    newInst = await engine.handZugang(ps, chosenName, { von: 'deck', source: CARD_NAME });
    engine.shuffleDeck?.(pi, 'main');
    engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: pi });
    engine.log('mini_tutor', { player: ps.username, card: chosenName });
    engine.sync();

    // Opponent reveal modal (standard tutor disclosure).
    const oi = engine.opponentOf(pi);
    await engine._delay(300);
    await engine.promptGeneric(oi, {
      type: 'deckSearchReveal',
        searchToHand: true,   // v1119: Suche AUF DIE HAND
      cardName: chosenName,
      searcherName: ps.username,
      title: CARD_NAME,
      cancellable: false,
    });
    }
    const chosenCd = cardDB[chosenName];

    // Control Monitors: 1 Karte aus dem Deck auf die Hand, bezahlt mit 1 Abwurf. Wurde sie geloescht, entfaellt der Beschwoerungs-Zusatz.
    await engine.meldeHandZugangAusStapel(pi, { source: CARD_NAME });
    if (!newInst || !ps.hand.includes(chosenName)) { engine.sync(); return true; }   // `newInst` null: Vampire on Fire hat sie gelöscht (eine ältere Kopie auf der Hand zählt nicht)

    // ── Step 4: optional rider — discard 1 more → summon now ──
    // Skip the prompt entirely if the rider can't actually fire:
    //   • hand has < 1 card to spend (the just-tutored card is the
    //     only one in hand and that IS the summon target — picking
    //     the same card to discard would defeat the rider).
    //   • Mini has no free Support Zone for the summon.
    const hostSlots = eligibleSummonSlots(engine, pi, miniHeroIdx, chosenCd, feld);
    // Hand cards available to spend on the second discard: every
    // hand card EXCEPT the just-tutored copy at the trailing slot.
    const tutoredHandIdx = ps.hand.lastIndexOf(chosenName);
    const spendable = (ps.hand || []).reduce((acc, _, i) => {
      if (i === tutoredHandIdx) return acc;
      return acc + 1;
    }, 0);
    // "You can only control 1 ..." (Phoenix, Familiar): die Beschwoerung wuerde
    // verweigert - den Zusatz nicht anbieten, sonst Abwurfkosten fuer nichts (A04-cute-10).
    if ((spendable < 1 && !engine.discardCostWaived(pi)) || hostSlots.length === 0 || engine.nurEinerSchonKontrolliert(pi, chosenName)
        || engine.handEinsatzGesperrt(pi, chosenName)) {   // Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
      engine.sync();
      return true;
    }

    const wantsRider = await engine.promptGeneric(pi, {
      type: 'confirm',
      title: CARD_NAME,
      message: `Discard 1 more card to immediately summon ${chosenName} on ${gs.players[feld]?.heroes?.[miniHeroIdx]?.name || 'this Hero'} as an additional Action?`,
      showCard: chosenName,
      confirmLabel: '✨ Summon now!',
      cancelLabel: 'No',
      cancellable: true,
    });
    if (!wantsRider) {
      engine.sync();
      return true;
    }

    // Pay the second discard. Restrict eligible indices so the
    // just-tutored card itself can't be picked (otherwise the rider
    // would discard the very Creature it's supposed to summon).
    // Eigener Boris darf auch diese KOSTEN erlassen (vor der Kartenwahl gefragt) — die Beschwörung läuft dann gratis.
    if (!(await engine.borisVerzicht(pi, 1, { source: CARD_NAME }))) {
      const eligible = (ps.hand || []).map((_, i) => i).filter(i => i !== tutoredHandIdx);
      const result = await engine.promptGeneric(pi, {
        type: 'forceDiscard',
        costFor: CARD_NAME,          // ★ v1041: Kosten-Abwurf-Lernkanal
        costKind: 'tutor',
        title: CARD_NAME,
        description: 'Discard 1 card to pay for the additional Summon.',
        instruction: 'Click a card in your hand to discard it.',
        eligibleIndices: eligible,
        cancellable: false,
      });
      const ok = !!result?.cardName && await engine.actionDiscardHandCard(pi, result.cardName, result.handIndex, { source: CARD_NAME });
      if (!ok) {
        engine.sync();
        return true;
      }
    }

    // Find the just-tutored card's CURRENT hand index (the second
    // discard may have shifted it).
    const summonHandIdx = ps.hand.indexOf(chosenName);
    if (summonHandIdx < 0) {
      engine.sync();
      return true;
    }
    // Splice the tutored card out of hand for the summon.
    engine.takeFromPileSync(ps, 'hand', summonHandIdx);
    if (newInst) engine._untrackCard(newInst.id);

    // Pick the slot — auto-resolve when only one is free; otherwise
    // prompt zonePick.
    let slot;
    if (hostSlots.length === 1) {
      slot = hostSlots[0];
    } else {
      const zones = hostSlots.map(h => ({
        heroIdx: h.heroIdx, slotIdx: h.slotIdx,
        ...(h.owner != null ? { owner: h.owner } : {}),   // Kontrolle statt Seite (Styx 28.9.)
        label: `Support ${h.slotIdx + 1}${h.shared ? ` (×${h.stackDepth})` : ''}`,
        ...(h.shared ? { shared: true, stackDepth: h.stackDepth } : {}),   // W63a: geteilte Zone (Alice) vorn, mit Kennzeichen
      }));
      const zp = await engine.promptGeneric(pi, {
        type: 'zonePick',
        zones,
        title: CARD_NAME,
        description: `Place ${chosenName} into which Support Zone?`,
        cancellable: false,
      });
      slot = hostSlots.find(h => h.heroIdx === zp?.heroIdx && h.slotIdx === zp?.slotIdx) || hostSlots[0];
    }

    const placed = await engine.summonCreatureWithHooks(
      chosenName, feld, slot.heroIdx, slot.slotIdx,   // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
      {
        source: CARD_NAME, fromHand: true,
        alsZusatzaktion: true,   // "as an additional Action" ist eine Aktion (A04-cute-24)
        ...(feld !== pi ? { controller: pi } : {}),
        hookExtras: {
          _summonedBy: CARD_NAME,
          _summonedAsAdditional: true,
        },
      },
    );
    if (!placed) {
      // Roll back hand if summon failed.
      if (engine.raeumtNegiert(chosenName)) { engine.sync(); return true; }   // negiert (Off Duty): schon weggelegt
      engine.returnToPile(ps, 'hand', chosenName, summonHandIdx);   // v1394
      engine._trackCard(chosenName, pi, 'hand');
      engine.sync();
      return true;
    }

    // Mini-summon flair — purple hearts pop around the just-placed
    // Creature. Routed through the standard `play_zone_animation`
    // dispatcher so it anchors to the support slot's bounding rect.
    // Fired in PARALLEL with the post-summon hooks — no `_delay`
    // between the broadcast and the action-used hooks below, so the
    // hearts animate while downstream listeners resolve rather
    // than gating them.
    engine._broadcastEvent('play_zone_animation', {
      type: 'mini_hearts',
      owner: feld,
      heroIdx: slot.heroIdx,
      zoneSlot: placed.actualSlot,
    });

    // Mark the additional-action use for any listeners that key
    // off "an additional Action was taken this turn".
    await engine.runHooks('onActionUsed', {
      actionType: 'creature', source: CARD_NAME, playerIdx: pi,
      cardName: chosenName, heroIdx: slot.heroIdx,
      _skipReactionCheck: true,
    });
    await engine.runHooks('onAdditionalActionUsed', {
      actionType: 'creature', source: CARD_NAME, playerIdx: pi,
      cardName: chosenName, heroIdx: slot.heroIdx, heroOwner: feld,
      _skipReactionCheck: true,
    });

    engine.log('mini_summon_rider', {
      player: ps.username, summoned: chosenName,
      heroIdx: slot.heroIdx, zoneSlot: slot.slotIdx,
    });
    engine.sync();
    return true;
    }); // end withDiscardBatch
  },
};
