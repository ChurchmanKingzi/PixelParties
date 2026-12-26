// COST-DISCARD-CHANNEL: n/a — Beschwoerungsbedingung, keine Abwurfkosten (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Guardian Beast Shu" (Rat)
//  Creature (Summoning Magic Lv0, 60 HP).
//  Archetype: Guardian Beasts.
//
//  EFFECT (once/turn): delete a multiple of 4
//    cards from the discard piles → choose a
//    Creature on YOUR side of the board that
//    you still have copies of in your deck
//    and/or discard pile, then pull that many
//    ÷ 4 copies of that Creature from your deck
//    and/or discard pile into your hand.
//    (W16d, A07-09: Text „deck and/or discard
//    pile" – Ablage-Kopien zählen mit; Deck
//    zuerst, dann die eigene Ablage, wie bei
//    den anderen Tutoren.)
//
//  Deletes 4  → 1 copy
//  Deletes 8  → 2 copies
//  Deletes 12 → 3 copies, etc.
//
//  Constraints:
//   • Only on-board own Creatures whose name
//     still appears at least once in the
//     player's deck are eligible targets.
//   • The delete-cost picker caps the multiples-
//     of-4 list at copiesInDeck × 4 — picking
//     more would just waste cards with nothing
//     to pull.
//   • The first pulled copy is streamed to the
//     opponent via the standard `deck_search_add`
//     broadcast + `deckSearchReveal` prompt, so
//     the opponent sees the searched name once
//     (subsequent identical copies don't re-prompt).
// ═══════════════════════════════════════════

const {
  canSummonGuardianBeast,
  inherentActionForFirstSummon,
  promptAndDeleteFromBothDiscards,
  multiplesOfK,
} = require('./_guardian-beasts-shared');
const { loeschbareAblage } = require('./_guardian-beasts-shared');
const { ablageAusgangGesperrt, deckAusgangGesperrt } = require('./_pfad-shared');
const { gleichnamige, sameCardName } = require('./_hooks');
const CARD_NAME = 'Guardian Beast Shu';

/** Kopien der Karte in der eigenen Auswahlmenge (Deck + eigene Ablage, [B]/[W]-Fassungen zählen mit); eine Such- oder Ausgangssperre nimmt ihren Stapel heraus. `deckNamen`/`ablageNamen`: die Karten selbst. */
function kopienZaehlen(engine, pi, name) {
  const ps = engine.gs.players[pi];
  const deckNamen = engine._isSearchBlocked(pi, {}, 'deck') || deckAusgangGesperrt(engine, pi) ? [] : gleichnamige(ps?.mainDeck, name);
  const ablageNamen = engine._isSearchBlocked(pi, {}, 'discard') || ablageAusgangGesperrt(engine, pi) ? [] : gleichnamige(ps?.discardPile, name);
  const deck = deckNamen.length, ablage = ablageNamen.length;
  return { deck, ablage, summe: deck + ablage, deckNamen, ablageNamen };
}

/**
 * Größte sinnvolle Zahlung (Vielfaches von 4) für Kopien von `name`: nach dem Löschen müssen noch „as many copies … as you have deleted multiples of 4" in Deck/Ablage liegen.
 * 0 = auch die kleinste Zahlung (4 Karten) löschte zwangsläufig alle Kopien.
 */
function maxZahlung(engine, pi, name, total) {
  const { deck, ablage } = kopienZaehlen(engine, pi, name);
  let max = 0;
  for (let d = 4; d <= total; d += 4) if (deck + Math.min(ablage, total - d) >= d / 4) max = d;
  return max;
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  creatureEffect: true,

  canSummon: canSummonGuardianBeast,
  inherentAction: (gs, pi) => inherentActionForFirstSummon(gs, pi),

  kopienZaehlen,   // Infighting (`infighting.js`): Kopien eines Namens in Deck + Ablage eines Spielers

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // ★ INFIGHTING (`ctx._infighting`): der Infighting-Spieler sucht in SEINEM Deck/seiner Ablage nach Kopien der gewaehlten Creature (des Kontrolleurs), zahlt die Loeschkosten, die Kopien
    // kommen auf SEINE Hand; Shu selbst ist kein Ziel. Ohne passende Karten in Deck und Ablage des Infighting-Spielers ist Shu dann nicht einsetzbar.
    const inf = ctx._infighting || null;
    const sucher = inf ? inf.waehler : pi;
    // Z6 (A07-23): die Kopien kommen aus Deck/Ablage auf die Hand - sind beide Stapel gesperrt (Hand-/Such-Sperre), waeren nur die Kosten weg.
    if (engine._isSearchBlocked(sucher, {}, 'deck') && engine._isSearchBlocked(sucher, {}, 'discard')) return false;
    const total = loeschbareAblage(ctx);
    if (total < 4) return false;
    // Need at least one own on-board creature whose name still appears
    // in our deck — otherwise there's nothing to search up. Token
    // instances naturally fall out of this filter (their name typically
    // isn't deck-listed), which is the desired behaviour.
    return engine.cardInstances.some(c =>
      c.controller === pi && c.zone === 'support' && !c.faceDown
      && !(inf && c.id === ctx.card?.id)
      && maxZahlung(engine, sucher, c.name, total) > 0
      && engine.isChoosableAsCreature(c, engine.getEffectiveCardData(c)));   // A07-08: nur Kreaturen
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;                              // Kontrolleur der Creature (deren Name gesucht wird)
    const inf = ctx._infighting || null;                   // Infighting: der Infighting-Spieler ist der Sucher (Deck, Ablage, Hand, Loeschkosten)
    const sucher = inf ? inf.waehler : pi;
    const ps = engine.gs.players[sucher];
    if (!ps) return false;
    if (engine._isSearchBlocked(sucher, {}, 'deck') && engine._isSearchBlocked(sucher, {}, 'discard')) return false;   // Z6 (A07-23)
    const total = loeschbareAblage(ctx);
    if (total < 4) return false;

    // Surface ALL own on-board Creatures so the player can see what
    // their options are, but mark Creatures with zero remaining deck
    // copies as `ineligible` so the picker dims them and rejects
    // clicks. Counting copies up-front so we know per-target how many
    // copies remain (also drives the per-target delete-cost cap below).
    const deckCounts = new Map();   // Kopien in Deck + eigener Ablage (A07-09)
    for (const c of engine.cardInstances) {
      if (c.controller === pi && c.zone === 'support' && !deckCounts.has(c.name)) deckCounts.set(c.name, kopienZaehlen(engine, sucher, c.name).summe);
    }
    // „Creature": Ausrüstung/Anhängsel in der Support-Zone zählen nicht (A07-08).
    const ownCreatures = engine.cardInstances.filter(c =>
      c.controller === pi && c.zone === 'support' && !c.faceDown
      && !(inf && c.id === ctx.card?.id)
      && engine.isChoosableAsCreature(c, engine.getEffectiveCardData(c)));
    if (ownCreatures.length === 0) return false;
    // Need at least one Creature WITH deck copies — otherwise everything
    // would be grayed out and the prompt has no valid pick.
    if (!ownCreatures.some(c => maxZahlung(engine, sucher, c.name, total) > 0)) return false;
    const targets = ownCreatures.map(c => ({
      id: `equip-${pi}-${c.heroIdx}-${c.zoneSlot}`, type: 'equip',
      owner: pi, heroIdx: c.heroIdx, slotIdx: c.zoneSlot,
      cardName: c.name, cardInstance: c,
      ineligible: maxZahlung(engine, sucher, c.name, total) <= 0,
    }));
    const pickedIds = await engine.promptEffectTarget(pi, targets, {
      title: CARD_NAME,
      description: 'Choose a Creature you control (must still have copies in your deck and/or discard pile). Copies will be pulled by name (1 per 4 cards deleted).',
      confirmLabel: '🐀 Search',
      cancellable: true,
      maxTotal: 1, minSelect: 1,
      exclusiveTypes: false,
    });
    if (!pickedIds || pickedIds.length === 0) return false;
    const pickedTarget = targets.find(t => t.id === pickedIds[0]);
    if (!pickedTarget) return false;
    const targetName = pickedTarget.cardName;
    const copiesInDeck = deckCounts.get(targetName) || 0;
    if (copiesInDeck <= 0) return false;

    // Cap the delete-cost picker so the player can't waste cards on
    // copies that don't exist (or that the payment itself would delete).
    const maxDelete = maxZahlung(engine, sucher, targetName, total);
    const validCounts = multiplesOfK(4, maxDelete);
    if (validCounts.length === 0) return false;
    const deleted = await promptAndDeleteFromBothDiscards(ctx, {
      validCounts,
      title: CARD_NAME,
      description: `Pick a multiple of 4 cards (up to ${maxDelete}) from the discard piles to delete. You'll pull that many ÷ 4 copies of "${targetName}" from your deck and/or discard pile. (${copiesInDeck} cop${copiesInDeck === 1 ? 'y' : 'ies'} left in deck/discard pile.)`,
      sourceName: CARD_NAME,
      cancellable: true,
      // Nur eine Zahlung, nach der noch genug Kopien übrig sind (Neu-Abfrage sonst).
      validatePicks: (picks) => {
        const vor = kopienZaehlen(engine, sucher, targetName);
        const weg = picks.filter(p => p.owner === sucher && sameCardName(p.cardName, targetName)).length;
        return vor.deck + Math.max(0, vor.ablage - weg) >= picks.length / 4;
      },
      validateHinweis: ` (That selection would delete the copies of "${targetName}" you want to add - choose again.)`,
      ...(inf ? { waehler: sucher } : {}),   // Infighting: der Infighting-Spieler waehlt und zahlt die Loeschkosten
    });
    if (!deleted || deleted.length === 0 || deleted.length % 4 !== 0) return false;
    // Die Kosten können Ablage-Kopien mitgelöscht haben: nach dem Löschen neu zählen.
    const nachLoeschen = kopienZaehlen(engine, sucher, targetName);
    const copies = Math.min(Math.floor(deleted.length / 4), nachLoeschen.summe);

    // Gibt es mehr Kopien, als Shu holt, und sind sie nicht alle gleich (Stapel, [B]/[W]-Fassung), wählt der Spieler (CARD_API „Mehrere Quellen = ein Picker"). Sonst steht es fest.
    const kopien = [...nachLoeschen.deckNamen.map(name => ({ name, source: 'deck' })), ...nachLoeschen.ablageNamen.map(name => ({ name, source: 'discard' }))];
    let gewaehlt = kopien.slice(0, copies);
    if (copies > 0 && copies < kopien.length && new Set(kopien.map(k => `${k.source}:${k.name}`)).size > 1) {
      const wahl = await engine.promptGeneric(sucher, {
        type: 'cardGalleryMulti', cards: kopien, selectCount: copies, minSelect: copies, cancellable: false,
        title: CARD_NAME, confirmLabel: '🐀 Search',
        description: `Choose ${copies} cop${copies === 1 ? 'y' : 'ies'} of "${targetName}" from your deck and/or discard pile.`,
      });
      const plaetze = [...new Set(Array.isArray(wahl?.selectedIndices) ? wahl.selectedIndices : [])].filter(i => kopien[i]);
      if (plaetze.length === copies) gewaehlt = plaetze.map(i => kopien[i]);
    }
    const deckKarten = gewaehlt.filter(k => k.source === 'deck').map(k => k.name);

    // The FIRST pull from the deck routes through the canonical helper so it
    // streams the deck-search animation AND fires ON_CARD_ADDED_TO_HAND
    // (Cosmic Depths Analyzer / Gatherer counter listener). Subsequent pulls
    // happen silently — the per-effect counter rule means Analyzer should
    // gain only 1 counter for this single Shu activation regardless of copy count.
    let pulled = 0;
    let ausDeck = 0;
    const gezeigt = new Set();   // je Fassung eine Aufdeckung
    for (const name of deckKarten) {
      if (ausDeck === 0) {
        ausDeck++;
        gezeigt.add(name);
        const ok = await engine.actionAddCardFromDeckToHand(sucher, name, {
          source: CARD_NAME,
          reveal: false, // explicit deckSearchReveal at the bottom
          searchSpec: { label: `copy of ${targetName}`, filter: (cd, n) => sameCardName(n, targetName) },
        });
        if (!ok) {   // von Cybug BEE abgefangen: die übrigen Kopien kommen trotzdem
          if ((ps.mainDeck || []).filter(n => n === name).length >= nachLoeschen.deckNamen.filter(n => n === name).length) { ausDeck--; break; }
          continue;
        }
      } else {
        if (await engine.suchkarteAbgefangen(sucher, name)) { ausDeck++; continue; }   // Cybug BEE
        const _taken_deckIdx = await engine.takeFromPile(ps, 'deck', name, { source: CARD_NAME, toHand: true });   // v820: Stapel-Schicht
        if (!_taken_deckIdx) break;
        await engine.handZugang(ps, name, { von: 'deck', source: CARD_NAME });   // v1395: jetzt MIT Hand-Instanz (fehlte)
        ausDeck++;
        gezeigt.add(name);
      }
      pulled++;
    }
    // Die übrigen Kopien kommen aus der eigenen Ablage (A07-09).
    for (const { name } of gewaehlt.filter(k => k.source === 'discard')) {
      if (!(await engine.addFromPileToHand(sucher, 'discard', name, { source: CARD_NAME }))) break;
      pulled++;
    }
    if (ausDeck > 0) engine.shuffleDeck(sucher, 'main');

    engine.log('guardian_beast_shu_search', {
      player: ps.username, target: targetName, copies, pulled, deleted: deleted.length,
    });
    engine.sync();

    // Show the searched name to the opponent (mirrors Angry Cheese,
    // Brilliant Idea, Argos, etc.). One reveal per activation regardless
    // of how many copies were pulled — they all share the same name.
    if (ausDeck > 0) await engine._delay(500);
    for (const name of gezeigt) {
      const oi = engine.opponentOf(sucher);
      await engine.promptGeneric(oi, {
        type: 'deckSearchReveal',
        searchToHand: true, searchPile: 'deck',   // v1121
        cardName: name,
        searcherName: ps.username,
        title: CARD_NAME,
        cancellable: false,
      });
    }
    return true;
  },
};
