// ═══════════════════════════════════════════
//  CARD EFFECT: "Cool Presents"
//  Artifact (Normal, cost 4) — Crystals
//
//  Add any number of cards with DIFFERENT NAMES
//  from your hand to your opponent's hand. The
//  Artifact's cost is multiplied by the number of
//  cards gifted — so 1 card = 4G, 2 = 8G, 3 = 12G,
//  etc. 0 cards is legal (you discard the Artifact
//  for free).
//
//  Picker semantics (targeting framework):
//   • Multi-select via the standard potion-targeting
//     UI — each hand slot (one per distinct name,
//     excluding the resolving Cool Presents) becomes
//     a `type: 'hand'` target.
//   • `alwaysConfirmable: true` so the Confirm
//     button is always live (0 cards → just discards
//     the Artifact). Same pattern Beer uses for
//     "any number of targets, including 0".
//   • `manualGoldCost: true`; `maxTotal` (affordable
//     count) comes from `engine.mengenKosten`,
//     without the script needing to track gold itself.
//   • `engine.mengenKosten` (price per card, discount once on the total) so the Confirm
//     button shows the running total.
//   • Selected cards toggle on re-click (standard
//     `togglePotionTarget` flow); selected slots
//     get the purple `hand-pick-selected` outline
//     instead of grey-dim.
//
//  Cost is paid manually inside `resolve` —
//  `manualGoldCost: true` so the engine skips its
//  default `cost`-deduction step at the play site.
// ═══════════════════════════════════════════
// v875: Namensvergleiche ueber den BASISNAMEN — „[B]"/„[W]" sind
// Kosmetik (siehe CARD_API, „Namen vergleichen").
const { baseCardName } = require('./_hooks');
const { handIndicesWithoutResolving, andereHandIndizes } = require('./_hand-resolve');

const CARD_NAME = 'Cool Presents';

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // ★ 16.12.2026: Sperre der Gegnerhand (Slow & Co.)

module.exports = {
  // ★ Welle 11 (Q66, Al: „Karte schenken“ gegen den Erste-Runden-geschützten Spieler uneinsetzbar): Geben ist der einzige Effekt.
  blockedByFirstTurnProtection: true,
  isTargetingArtifact: true,
  manualGoldCost: true,
  goldPerTarget: true,   // G1 (A09-11): Grundpreis gilt je Uebergabe - unter der Goldsperre nur bei Preis 0 aktivierbar (server.js doUseArtifactEffect)

  /**
   * Optimistic gate — need ≥1 hand card (besides the resolving copy)
   * and a hand that isn't locked. No gold gate: 0 transfers cost 0.
   * The opponent's hand-lock is re-checked at resolve time.
   */
  canActivate(gs, pi, engine) {
    const ps = gs.players?.[pi];
    if (!ps) return false;
    if (ps.handLocked) return false;
    if (gegnerHandGesperrt(gs, pi)) return false;
    // W5b-B6 (Al, Welle 5): Geben ist der EINZIGE Effekt – ist die Gegnerhand gesperrt (Hand-/Such-Sperre:
    // „cannot search or add cards to the hand"), würde er versagen, also ist die Karte gar nicht aktivierbar.
    if (engine && engine._isSearchBlocked(engine.opponentOf(pi), {}, 'deck')) return false;
    // Kein Gold-Tor: "any number" schliesst 0 ein - ohne Uebergabe kostet die Karte nichts (Beer-Prinzip, `alwaysConfirmable`). Wie viele Karten
    // man geben kann, deckelt der Zielwaehler nach Budget (`maxTotal`), die Goldsperre `goldPerTarget` (Preis je Karte > 0) sperrt der Server.
    // Mindestens eine ANDERE Handkarte zum Verschenken (ohne diese Kopie und ohne die Karte, die Cool Presents gerade spielt: Experimentation).
    return andereHandIndizes(ps, CARD_NAME).length >= 1;
  },

  /**
   * One eligible hand-target per DISTINCT NAME in the player's hand,
   * excluding the resolving Cool Presents slot (`handIndex` arg passed
   * by `doUseArtifactEffect`). First occurrence of each name wins —
   * the in-game outcome is identical regardless of which copy is
   * gifted, so the picker stays uncluttered.
   */
  getValidTargets(gs, pi, _engine, handIndex) {
    const ps = gs.players?.[pi];
    if (!ps) return [];
    const seen = new Set();
    const out = [];
    for (const i of handIndicesWithoutResolving(ps)) {   // nie die gerade auflösende Karte (Experimentation spielt Cool Presents)
      if (i === handIndex) continue;
      const name = ps.hand[i];
      if (!name) continue;
      if (seen.has(baseCardName(name))) continue;
      seen.add(baseCardName(name));
      out.push({
        id: `hand-${pi}-${i}`,
        type: 'hand',
        owner: pi,
        handIndex: i,
        cardName: name,
      });
    }
    return out;
  },

  targetingConfig(_gs, pi, cost, engine, handIdx) {
    const kosten = engine ? engine.mengenKosten(pi, CARD_NAME, handIdx) : { dynamicCostPerTarget: cost || 4 };   // Rabatte einmal auf die Summe
    return {
      description: `Give any number of different-named cards from your hand to your opponent. ${kosten.dynamicCostPerTarget} Gold per card${kosten.dynamicCostRabatt ? ` (−${kosten.dynamicCostRabatt} in total)` : ''}.`,
      confirmLabel: '🎁 Give!',
      confirmClass: 'btn-info',
      cancellable: true,
      alwaysConfirmable: true,           // 0 selected is legal — Beer-style
      ...kosten,                         // Confirm button shows running total; maxTotal = affordability cap
      maxPerType: { hand: 99 },
    };
  },

  validateSelection() { return true; },

  /**
   * CPU: welche Karten verschenken? Die CPU-Leitplanke Crystals wählt die
   * Lastkarten (Crystals, Letter of Misinformations mit freiem Diebstahl),
   * so viele das Gold erlaubt — normale Karten verschenkt Cool Presents nie.
   * Ohne aktive Leitplanke: keine Meinung.
   */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const pi = payload?.playerIdx ?? engine._cpuPlayerIdx;
    const Leitplanken = require('./_cpu-leitplanken');
    const LeitplankeKristalle = require('./_leitplanke-kristalle');
    if (!Leitplanken.aktive(engine, pi).some(lp => lp.name === LeitplankeKristalle.name)) return undefined;
    const ziele = (payload.validTargets || []).filter(t => t && t.type === 'hand' && t.owner === pi);
    const budget = payload.config?.maxTotal ?? Math.floor((engine.gs.players[pi]?.gold || 0) / Math.max(1, payload.config?.dynamicCostPerTarget || 4));
    const gew = LeitplankeKristalle.waehleGeschenke(engine, pi, ziele.map(t => ({ schluessel: t.id, name: t.cardName })), { min: 0, max: budget });
    return gew.filter(w => w.wert >= LeitplankeKristalle.TOTE_STUFE).map(w => w.schluessel);
  },

  async resolve(engine, pi, selectedIds, validTargets) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const oi = engine.opponentOf(pi);
    const ops = gs.players[oi];
    if (!ps || !ops) return { cancelled: true };
    if (engine._isSearchBlocked(oi, {}, 'deck')) return { cancelled: true };   // W5b-B6: auch Such-Sperre (kein Verbrauch)

    // 0-selection branch — legal, Artifact still resolves and discards
    // for free, no transfers, no gold spent. Matches "any number" → 0.
    if (!selectedIds || selectedIds.length === 0) {
      engine.log('cool_presents_resolve', {
        player: ps.username, gifted: 0, cost: 0,
      });
      return;
    }

    const targets = selectedIds.map(id => (validTargets || []).find(t => t.id === id))
      .filter(t => t && t.type === 'hand' && t.owner === pi);
    if (targets.length === 0) {
      // Selected IDs don't resolve to hand targets — defensive bail.
      return;
    }

    // Preis wie im Zielwaehler angezeigt: Rabatte einmal auf die Summe.
    const totalCost = engine.stufenArtefaktPreis(pi, CARD_NAME, targets.length, require('./_hand-resolve').getResolvingHandIndex(ps));
    // Bezahlbarkeit inkl. Kreditrahmen (16.8.): ohne den blockiert
    // diese Zeile genau die Zahlung, die der Ziel-Waehler oben
    // bereits erlaubt hat — Als Book-of-Doom-Report.
    if (!engine.canAffordGold(pi, totalCost, CARD_NAME)) {
      // Affordability is auto-capped server-side via manualGoldCost,
      // so this is defense-in-depth — bail without committing.
      return;
    }

    await engine._payCardCost(pi, totalCost, { cardName: CARD_NAME });
    engine._broadcastEvent('gold_change', { owner: pi, amount: -totalCost });

    // Process in DESCENDING handIndex order so the splice from each
    // transfer doesn't shift indices we still need to process. Cool
    // Presents' own slot may shift as gifted cards leave hand — the
    // engine's standard post-resolve cleanup uses `getResolvingHandIndex`
    // (name lookup), so the artifact's discard still lands correctly.
    const sorted = [...targets].sort((a, b) => b.handIndex - a.handIndex);
    // W16d (A08-31): EIN Hand-Interaktionsfenster (Ambush the Scout) für das ganze Geben, wie Live Show – ein Effekt, eine Frage.
    // Wird er negiert, ist der Preis bezahlt und nichts wird verschenkt.
    const platzJetzt = engine.handPlaetzeHalten(pi, sorted.map(t => t.handIndex));
    if (await engine.checkHandInteractionReaction(oi, 'insert',
          { byPi: pi, count: sorted.length, sourceName: CARD_NAME })) {
      engine.log('cool_presents_resolve', { player: ps.username, gifted: 0, cost: totalCost, negated: true });
      engine.sync();
      return;
    }
    await engine.alsEineGabe(async () => {   // alle Karten EIN Vorgang (Mary Crestmas)
      for (const idx of platzJetzt().filter(i => i >= 0).sort((a, b) => b - a)) {   // Stand nach dem Fenster
        const ok = await engine.actionTransferCardToOppHand(pi, idx, {
          source: CARD_NAME,
          windowChecked: true,
        });
        if (!ok) break; // opp.handLocked mid-loop — bail.
        await engine._delay(150);
      }
    });

    engine.log('cool_presents_resolve', {
      player: ps.username,
      gifted: targets.length,
      cost: totalCost,
    });
    engine.sync();
  },
};
