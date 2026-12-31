const { areaTargetId, coolnessSpitzeZiel, supportAbilityZiel } = require('./_targeting-shared');
// ═══════════════════════════════════════════
//  CARD EFFECT: "Tengu Windstorm"
//  Spell (Decay Magic Lv0, Normal). BANNED.
//  Archetype: Rebelliokai
//
//  Effect:
//    Delete 1 "Rebelliokai Terror Tengu" from
//    your discard pile to play this card. Choose
//    any card on the board that is not a Hero and
//    place it on top or bottom its controller's
//    deck. If this is the first Action you perform
//    this turn, this counts as an additional
//    Action.
//
//  ★ W4b (Al, Welle 4): ÜBERHOLT — die Kosten werden jetzt VOR dem Reaktionsfenster bezahlt (`payActivationCost`, siehe unten)
//  und bleiben bei Ganz-Negierung bezahlt; die Zielwahl danach ist nicht mehr abbrechbar. Der Rest dieses Absatzes beschreibt den alten Ablauf.
//
//  House clarifications (per user spec):
//    • Cost (delete Terror Tengu) is paid AFTER
//      the player picks the bounce target, BEFORE
//      the bounce itself resolves. The chain-
//      reaction window is the player's last
//      cancellation point — once a target is
//      locked in, the cost is mandatory. If the
//      Spell is negated mid-chain or there are no
//      legal targets, no cost is paid.
//
//  Wiring:
//    • `spellPlayCondition` gates on a Terror Tengu
//      sitting in the controller's discard pile.
//    • Cost lives inside `onPlay` (no
//      `payActivationCost`); paid via
//      `payRebelliokaiCost` AFTER the target is
//      confirmed and BEFORE the top/bottom prompt
//      and bounce. The placement prompt is not
//      cancellable — by then the player is fully
//      committed.
//    • Board target collection mirrors The Yeeting's
//      `_collectBoardTargets` — picks every non-Hero
//      inst across both players' support / ability /
//      surprise / permanent / area zones, skips
//      immovable ones, and de-dupes ability stacks
//      to the topmost card. This is the canonical
//      "any card on the board that is not a Hero"
//      target set.
//    • `optionPicker` for the top-vs-bottom choice.
//      Top = `mainDeck.unshift(name)` (next card
//      drawn), bottom = `mainDeck.push(name)`. We
//      do NOT shuffle — the rule explicitly says
//      "top or bottom", which only matters if deck
//      order is preserved.
//    • Bounce-to-deck never fires onCreatureDeath
//      (we route through `actionMoveCard`-style
//      manual splice, not `actionDestroyCard`).
//      `onCardLeaveZone` still fires so listeners
//      that track "left support" / "left area"
//      (Big Gwen, Tempeste, etc.) update their
//      state — bouncing IS leaving the zone, just
//      not dying.
//    • Action-refund rider: scans `engine.actionLog`
//      for any prior `spell_played` /
//      `creature_summoned` / `card_played` /
//      `immediate_action` entry from this player on
//      the current turn (mirrors Fire Bolts'
//      first-DM-spell scan, broadened to all action
//      types). If none found, this Tengu Windstorm
//      cast IS the first action of the turn — the
//      refund (`gs._spellFreeAction = true`) makes
//      it count as an additional Action. The
//      `actionLog` scan correctly catches additional
//      / inherent / free-action plays from earlier
//      phases, which the `_actionsPlayedThisPhase`
//      counter doesn't.
//    • `inherentAction(gs, pi, heroIdx, engine)` —
//      the Main-Phase self-provider. When no Action
//      (including additionals / inherents / free
//      plays) has resolved this turn AND the current
//      phase is Main 1 / Main 2, the engine treats
//      the cast as an inherent additional Action (no
//      Action-slot consumed, no provider needed).
//      Action-Phase plays go through the normal
//      Action-slot path; the same refund above
//      handles "first Action of the turn" semantics
//      symmetrically for that phase.
// ═══════════════════════════════════════════

const { inFlightSpellMultiset } = require('./_log-scan-shared.js');

const { payRebelliokaiCost } = require('./_rebelliokai-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { ablagePlatz } = require('./_future-tech-shared');   // auch eine Prototypes, die gerade so heißt, bezahlt die Kosten

const CARD_NAME = 'Tengu Windstorm';
const COST_NAME = 'Rebelliokai Terror Tengu';

/**
 * Collect every non-Hero board card across both players. Mirrors
 * `the-yeeting.js`'s `_collectBoardTargets` so the target list is
 * consistent with other "any card on the board" effects (Yeeting,
 * Cosmic Malfunction, etc.). Skips immovable cards and dedupes
 * ability stacks to their top entry.
 */
function _collectBoardTargets(gs, engine, pi) {
  const targets = [];
  const seen = new Set();
  for (const inst of engine.cardInstances) {
    if (inst.zone === 'hand' || inst.zone === 'discard'
        || inst.zone === 'deleted' || inst.zone === 'hero'
        || inst.zone === 'deck') continue;
    if (inst.counters?.immovable || engine.isOmniImmune?.(inst, pi)) continue;   // auch „unaffected by all cards and effects" (Cardinal Beasts)
    if (seen.has(inst.id)) continue;
    seen.add(inst.id);

    if (inst.zone === 'support') {
      if (engine.zaehltAlsHeld && engine.zaehltAlsHeld(inst)) continue;   // W79 (White Sacrificial Bull): zählt auch als Hero → kein „Nicht-Held"-Ziel
      if (engine.puppetVerwaist(inst)) continue;   // Puppet eines besiegten Heroes (Entscheidung 154)
      const sa = supportAbilityZiel(engine, inst);   // 25.10.: Ability in einer Support Zone = Ability-Stapel (ein Ziel, oberste Kopie)
      if (sa !== undefined) { if (sa) targets.push(sa); continue; }
      const seite = engine.physicalSide(inst);   // Brettseite, nicht Besitzer (Crimson Web am Hero des Angreifers)
      targets.push({
        id:       `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`,
        type:     'equip',
        owner:    seite,
        heroIdx:  inst.heroIdx,
        slotIdx:  inst.zoneSlot,
        cardName: inst.name,
        _cardInstance: inst,
      });
    } else if (inst.zone === 'ability') {
      // Only target the top card of each ability stack — same rule as
      // The Yeeting (deeper-stack abilities can't be picked because
      // their slot's visible card is the top one).
      const slot = gs.players[inst.owner]?.abilityZones?.[inst.heroIdx]?.[inst.zoneSlot] || [];
      if (slot.length > 0 && slot[slot.length - 1] !== inst.name) continue;
      // Ein Stapel gleichnamiger Karten (Ability Lv 2/3) hat mehrere Instanzen im selben Platz: EIN Ziel je Stapel (eindeutige ID), und zwar die letzte (= oberste) Kopie — wie `supportAbilitySpitze`.
      const _abId = `ability-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`;
      const _abErst = targets.find(x => x.id === _abId);
      if (_abErst) { _abErst._cardInstance = inst; continue; }
      targets.push({
        id:       _abId,
        type:     'ability',
        owner:    inst.owner,
        heroIdx:  inst.heroIdx,
        slotIdx:  inst.zoneSlot,
        cardName: inst.name,
        _cardInstance: inst,
      });
    } else if (inst.zone === 'permanent') {
      targets.push({
        id:       `perm-${inst.owner}-${inst.counters?.permId || inst.id}`,
        type:     'perm',
        owner:    inst.owner,
        heroIdx:  -1,
        cardName: inst.name,
        _cardInstance: inst,
      });
    } else if (inst.zone === 'area') {
      // ★ v1054: JEDE Area der Zone ist ihr eigenes Ziel. Der frühere
      // Filter auf den obersten Eintrag stammt aus der Zeit, als eine
      // Seite nur eine Area halten konnte — seit „Spatial Crevice"
      // machte er die unteren unauswählbar, und die Wahl landete
      // stumm auf der obersten. Die ID trägt den Stapelplatz.
      const areaArr = gs.areaZones?.[inst.owner] || [];
      const stapelPlatz = areaArr.indexOf(inst.name);
      if (stapelPlatz < 0 || engine.areaUnentfernbar(inst)) continue;
      targets.push({
        id:       areaTargetId(inst.owner, stapelPlatz),
        type:     'area',
        owner:    inst.owner,
        heroIdx:  -1,
        cardName: inst.name,
        _cardInstance: inst,
      });
    } else if (inst.zone === 'surprise') {
      // W17a (Al, 19.10.2026: any card on the board that is not a Hero - auch verdeckte Surprises): Client-ID einer Surprise-Zone wie _targeting-shared (v706); die alte equip-…-surprise-ID war unklickbar.
      targets.push({
        id:       `surprise-${inst.owner}-${inst.heroIdx}`,
        type:     'surprise',
        owner:    inst.owner,
        heroIdx:  inst.heroIdx,
        cardName: inst.name,
        _cardInstance: inst,
      });
    } else if (inst.zone === 'coolnessStack') {
      // W19a (Al, 19.10.2026): „any card on the board that is not a Hero" bietet auch die oberste Karte der Coolness Stacks an.
      const spitze = coolnessSpitzeZiel(engine, inst);
      if (spitze) targets.push(spitze);
    }
  }
  return require('./_equip-stack-shared').gruppiereZiele(targets);   // Darion: ein Ziel je Stapelplatz, die Rueckfrage nennt nur die zulaessigen Karten
}

/**
 * Move a non-Hero board card to the controller's deck (top or bottom).
 * Does NOT fire onCreatureDeath — bouncing is not death. Fires
 * onCardLeaveZone so per-card "I left the support zone" listeners
 * (Big Gwen and similar) still reset their state.
 *
 * Why not route through `actionMoveCard`? Because that helper has no
 * `to: deck` branch — it would either drop the card or treat it as a
 * move-to-discard. Manual splice + push is simpler and preserves the
 * deck top/bottom semantics the rule depends on.
 */
async function _bounceToDeck(engine, inst, position /* 'top' | 'bottom' */, sourceName, opts = {}) {   // `opts.flightStyle` (Standard 'windstorm'; `null` = Standardflug) / `opts.delayMs` (Standard 1200) — Expedition nutzt den Baustein
  const gs = engine.gs;
  if (inst.counters?._skulltop) return false;   // Skulltop Castle: markierte Karten können nicht ins Deck gemischt werden
  if (inst.zone === 'support' && !engine.cardInstances.includes(inst)) return false;   // inzwischen vom Brett (Träger im Zielfenster gefallen): kein zweites Mal
  // „Unaffected by all cards and effects" (Cardinal Beasts, Golden Wings gegen den Gegner): bleibt liegen, wie bei `actionMoveCard`.
  if (inst.zone === 'support' && engine.isOmniImmune?.(inst, opts.sourceOwner)) {
    engine.log('cardinal_immune_block', { card: inst.name, by: sourceName, action: 'return_to_deck' });
    return false;
  }
  // ORIGINAL owner — not the current controller. A charmed/stolen
  // card must return to the player who originally owned it (Charme
  // Lv3 / Deepsea Succubus / similar control-flip effects mutate
  // `inst.owner` to the new controller, but `inst.originalOwner`
  // never changes). The death pipeline already routes returning
  // cards back to `originalOwner`'s pile via the same convention.
  const owner = inst.originalOwner != null ? inst.originalOwner : inst.owner;
  const ownerPs = gs.players[owner];
  if (!ownerPs) return false;
  // W19a (Al, 19.10.2026): oberste Karte eines Coolness Stacks -> Stack abbauen (`actionPopCoolnessStackTo(…, 'board')`: Array +
  // Instanz), Karte oben/unten ins Deck des Besitzers; kein Flug (der Client kennt keinen Stack->Deck-Flug).
  if (inst.zone === 'coolnessStack') {
    const stack = gs.players[inst.owner]?.coolnessStack || [];
    if (stack.length === 0 || stack[stack.length - 1] !== inst.name) return false;
    const popped = await engine.actionPopCoolnessStackTo(inst.owner, 'board');
    if (!popped) return false;
    await engine.runHooks('onCardLeaveZone', {
      card: popped.inst, cardName: popped.cardName, leavingCardName: popped.cardName,
      fromZone: 'coolnessStack', fromOwner: inst.owner, toOwner: owner, toZone: 'deck',
      _skipReactionCheck: true,
    });
    engine.insDeckZurueck(ownerPs, popped.cardName, { oben: position === 'top', still: true });   // Logzeile folgt
    engine.log('tengu_windstorm_bounce', { player: ownerPs.username, card: popped.cardName, from: 'coolnessStack', position, by: sourceName });
    engine.sync();
    return true;
  }
  // 25.10.2026 (Xal-Runde 4): eine Ability (Ability Zone, oder oberste Kopie in einer Support Zone) wird von der Leafagami Snake gehalten — sie bleibt liegen,
  // der Kontrolleur der Schlange zieht (der Effekt gilt als aufgelöst, wie bei Noble Mummy Guards).
  if (await engine.abilityEntfernungVerhindert(inst, 'deck', { source: { name: sourceName, owner: opts.sourceOwner } })) {
    engine.sync();
    return true;
  }
  // Sparrows Trank-Kopie (wird gelöscht) und Zweis geborgte Ability (die echte Karte geht ins Deck ihres Besitzers).
  if (inst._sparrowTrank || inst.counters?.zweiLeihe) return engine.sparrowKopieLoeschen(inst, { ziel: 'deck', oben: position === 'top', source: sourceName, sourceOwner: opts.sourceOwner });
  const fromZone = inst.zone;
  const fromHeroIdx = inst.heroIdx;
  const fromZoneSlot = inst.zoneSlot;
  const istToken = engine.isTokenCard(inst);   // Z5 (A06-23)
  // Spirit of the Shattered Trident: „moved from the board to anywhere except your hand" gilt auch fürs Deck. Bezahlt → die Karte geht auf die Hand statt ins Deck; abgelehnt → `onCardLeaveZone` fragt nicht noch einmal.
  if (fromZone === 'support' && !istToken) {
    await engine._abgangErsatzFenster(inst, { fromZone, fromOwner: engine.physicalSide(inst), fromHeroIdx, fromZoneSlot, toZone: 'deck', toOwner: owner, source: sourceName ? { name: sourceName, owner: opts.sourceOwner } : null, sourceOwner: opts.sourceOwner });
    if (inst._returnToHand && !inst._returnToHandBesitzer) {
      await engine.actionMoveCard(inst, 'hand', -1, -1, { source: { name: sourceName, owner: opts.sourceOwner }, sourceOwner: opts.sourceOwner });
      delete inst._returnToHand; engine._ersatzFensterEnde(inst);
      engine.sync();
      return true;
    }
  }
  // ★ 16.12.2026 (Homecoming): auch dieser Sonderweg verlässt das Brett — das Hand-Fenster „Kreatur verlässt das Brett" öffnet VOR dem Flug. Wird die Karte heimgeholt, fliegt sie auf ihren Handplatz
  // und landet in der Hand des Besitzers statt im Deck.
  if (fromZone === 'support') {
    await engine._checkCreatureLeftBoardHandReactions(inst, { fromZone: 'support', fromOwner: engine.physicalSide(inst), fromHeroIdx, fromZoneSlot, toZone: 'deck', source: sourceName ? { name: sourceName, owner: opts.sourceOwner } : null, sourceOwner: opts.sourceOwner });
  }
  const heim = !!(inst._heimkehrFlug && inst._returnToHand && inst._returnToHandBesitzer && !istToken);

  // Visual flight from the source zone to the deck. Uses the standard
  // play_pile_transfer envelope (now with `to: 'deck'` mapping to the
  // owner's deck rect — see app-board.jsx `elementFor` switch).
  // `flightStyle: 'windstorm'` swaps in the chaotic keyframe: 1200 ms
  // of multi-waypoint zigzag with swinging rotation, finishing with
  // multiple full spins as the card is swept into the deck. Cyan/white
  // glow replaces the standard violet to read as wind sheen.
  //
  // The locator extras (`fromHeroIdx` / `fromSlotIdx` / `fromPermId`)
  // depend on the source zone — `elementFor`'s ability/surprise/perm
  // branches each need a different combination, so we collect them
  // here based on `fromZone`. Without these, `elementFor` returns null
  // for ability / surprise / permanent sources and the whole anim
  // bails at the `if (!srcEl || !tgtEl) return;` guard.
  // Flight needs to differentiate visual source (where the card
  // physically sits — the CURRENT controller's zone) from the
  // destination (the ORIGINAL owner's deck). For non-charmed cards
  // these are the same; for a charmed/stolen card they differ —
  // without the split, the deck flight would try to land on the
  // wrong side.
  // Ankhota / Bottomless Sand Hole: „Delete all Creatures that are moved from the board to anywhere else" — dieser Sonderweg umgeht den zentralen Move; vor dem Enttracken auswerten
  // (Ankhota selbst zählt mit) und schon für den FLUG: die Karte fliegt in den Gelöscht-Stapel, nicht ins Deck.
  const ankhotaVorab = fromZone === 'support' && engine.ankhotaLoeschtVomBrett(inst);
  const flightPayload = {
    fromOwner:   inst.owner,
    toOwner:     owner,
    cardName:    inst.name,
    from:        fromZone,
    to:          heim ? 'hand' : (istToken || ankhotaVorab) ? 'deleted' : engine.heimDeck(inst.name, ownerPs),
    ...(heim ? { toHandIdx: ownerPs.hand.length, finalHandSize: ownerPs.hand.length + 1 } : {}),
    ...(opts.flightSfx ? { sfx: opts.flightSfx } : {}), ...(opts.landSfx ? { landSfx: opts.landSfx } : {}),   // Expedition: Abflug-/Landeklang je Creature
    ...(heim ? { flightStyle: 'heimkehr' } : (opts.flightStyle === undefined ? 'windstorm' : opts.flightStyle) ? { flightStyle: opts.flightStyle === undefined ? 'windstorm' : opts.flightStyle } : {}),
  };
  if (fromZone === 'support' || fromZone === 'ability') {
    flightPayload.fromHeroIdx = fromHeroIdx;
    flightPayload.fromSlotIdx = fromZoneSlot;
  } else if (fromZone === 'surprise') {
    flightPayload.fromHeroIdx = fromHeroIdx;
  } else if (fromZone === 'permanent') {
    flightPayload.fromPermId = inst.counters?.permId || inst.id;
  }
  // Areas use the area-zone selector keyed only on owner — no extras
  // needed (matches the area branch in elementFor).
  engine._broadcastEvent('play_pile_transfer', flightPayload);

  // Suppress the support-zone HP-diff floater (the client interprets
  // "creature disappeared from slot" as lethal damage by default — same
  // signal `actionMoveCard` fires for non-death support→hand bounces).
  if (fromZone === 'support') {
    // Suppress on the CURRENT-controller side — that's where the
    // creature physically sits (the source zone of the flight),
    // independent of which deck it routes back to.
    engine._broadcastEvent('creature_zone_move', {
      owner: inst.owner, heroIdx: fromHeroIdx, zoneSlot: fromZoneSlot,
    });
  }

  await engine.runHooks('onCardLeaveZone', {
    card: inst, leavingCard: inst,
    fromZone, fromHeroIdx,
    fromZoneSlot: fromZoneSlot ?? -1,
    // `fromOwner` is the side the card LEAVES — that's where it
    // physically sits, i.e. the current controller. Listeners that
    // gate on "did MY zone lose a card?" key off this side.
    fromOwner: inst.owner,
    toOwner: owner,
    toZone: 'deck',
    ...(typeof opts.sourceOwner === 'number' ? { source: { name: sourceName, owner: opts.sourceOwner }, sourceOwner: opts.sourceOwner } : {}),   // Verursacher (`entferntVon`: Shroomasaur, Bluff)
    _skipReactionCheck: true,
  });

  // Remove from origin zone. Mirrors `actionMoveCard`'s state step but
  // routes the destination to the deck rather than discard / hand.
  engine._removeCardFromState(inst);
  engine._untrackCard(inst.id);

  if (heim) {
    delete inst._returnToHand; delete inst._returnToHandBesitzer; delete inst._heimkehrFlug;
    engine.returnToPile(owner, 'hand', inst.name);   // Stapel-Schicht (kein direktes Push)
    engine._trackCard(inst.name, owner, 'hand');
    engine.log('card_added_to_hand', { player: ownerPs.username, card: inst.name, by: 'Homecoming' });
    if (fromZone === 'support') engine._rueckgabeNachUmleitung(owner, { inst, seite: engine.physicalSide(inst), heroIdx: fromHeroIdx, slot: fromZoneSlot, zone: 'support' }, 'Homecoming');
  } else if (istToken) {
    // W5a (A06-23, Al 14.10.2026): ein Token ist ein legales Ziel, verschwindet aber vollstaendig (kommt nie ins Deck);
    // eine echte Karte darunter (Biomancy-/Boulder-Token) wird gelöscht.
    engine.tokenAbgang(inst);
  } else if (!engine.ankhotaLoeschtSonderweg(inst, owner, { source: sourceName, vorab: ankhotaVorab })) {   // Ankhota: gelöscht statt oben/unten ins Deck
    engine.insDeckZurueck(ownerPs, inst.name, { oben: position === 'top', still: true });   // Potions (Elixir of Immortality …) ins Potion Deck (Entscheidung 262)
  }

  engine.log('tengu_windstorm_bounce', {
    player:   ownerPs.username,
    card:     inst.name,
    from:     fromZone,
    position,
    by:       sourceName,
  });
  // Hold long enough for the windstorm animation (1200 ms client-side)
  // to finish before the next phase advances. The sync below ticks the
  // deck count up; clamping the wait roughly to anim length keeps the
  // visual order coherent (card mid-flight → deck count increments → done).
  await engine._delay(opts.delayMs ?? 1200);
  engine.sync();
  return true;
}

/**
 * True when this player has not had any Action play resolved yet this
 * turn — including additional / inherent / free-action plays. Scans
 * the engine's actionLog for entries whose type is one of the always-
 * an-Action play categories (`spell_played` / `creature_summoned` /
 * `card_played` / `immediate_action`) PLUS effect-activation entries
 * (`ability_activated` / `creature_effect_activated` /
 * `hero_effect_activated`) that were tagged with `actionCost: true`
 * by the server. The discriminator matters because the same log type
 * is shared by free and action-cost paths (e.g. Inventing logs
 * `ability_activated` as a free activation; Adventurousness logs the
 * same type but with `actionCost: true`). Without it, Inventing /
 * Cooldin / Magenta etc. would falsely mark "an Action was used"
 * even though no Action slot was spent. Conversely, missing
 * action-cost log types here is what let Champion's effect not count
 * as an Action — fixed by including them with the discriminator.
 *
 * Must be called BEFORE any promptGeneric fires — the pending-play-
 * log for THIS Tengu Windstorm cast hasn't been written yet at top-
 * of-onPlay, so the scan correctly excludes the current play.
 */
function isFirstActionThisTurn(engine, playerIdx) {
  if ((engine.gs?.players?.[playerIdx]?._actionsPlayedThisTurn || 0) > 0) return false;   // auch negierte Aktionen und Beschwörungen per Effekt, die im Log anders heißen
  // Always-an-Action types — playing a card from hand of these
  // categories ALWAYS consumes the Action resource (or an additional-
  // action provider, which is still "performing an Action").
  const ALWAYS_ACTION_TYPES = new Set([
    'spell_played', 'creature_summoned', 'card_played', 'immediate_action',
  ]);
  // Effect-activation types where the same log key is shared between
  // free and action-cost paths — only the `actionCost: true` variant
  // counts as a slot-consuming Action.
  const ACTION_COST_GATED_TYPES = new Set([
    'ability_activated',
    'creature_effect_activated',
    'hero_effect_activated',
  ]);
  const currentTurn = engine.gs.turn;
  const playerName = engine.gs.players[playerIdx]?.username;
  // IN-FLIGHT-SCHUTZ (siehe _log-scan-shared.js): Bei LIVE-CPU-Plays
  // feuert Tengus EIGENER spell_played-Eintrag via
  // maybeFireCpuRevealEarly vor onPlay — der Scan sah sich selbst und
  // der Action-Refund-Rider feuerte für die CPU nie. Rückwärts-Scan +
  // Multiset: was noch auf dem Resolving-Spell-Stack liegt, zählt
  // nicht als "hat diese Runde schon eine Aktion verbraucht".
  const inFlight = inFlightSpellMultiset(engine);
  const entries = engine.actionLog;
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i];
    if (entry.turn !== currentTurn) continue;
    if (entry.player !== playerName) continue;
    // Gespielte Artifacts und Potions (`card_played` vom Server) sind keine Actions.
    if (entry.type === 'card_played' && ['Artifact', 'Potion'].includes(engine._getCardDB()[entry.card]?.cardType)) continue;
    if (ALWAYS_ACTION_TYPES.has(entry.type)) {
      if ((entry.type === 'spell_played' || entry.type === 'immediate_action')
          && inFlight[entry.card] > 0) { inFlight[entry.card]--; continue; }
      return false;
    }
    if (ACTION_COST_GATED_TYPES.has(entry.type) && entry.actionCost === true) return false;
  }
  return true;
}

module.exports = {
  bounceToDeck: _bounceToDeck,   // Expedition: Brett → Deck (Token verschwinden, Ankhota, Leave-Hooks)
  /** CPU: das Ziel, von dem der Gegner laut Ertragsbuch am meisten hat (`_ertragsbuch.js`: Creature, Ability, Attachment, Area …; Spielgestalter 28.12.2026). */
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic') return payload?.type === 'optionPicker' && (payload.options || []).some(o => o.id === 'bottom') ? { optionId: 'bottom' } : undefined;   // oben zöge der Gegner sie gleich wieder
    if (kind !== 'effectTarget') return undefined;
    const b = require('./_ertragsbuch').bestesZiel(engine, engine._cpuPlayerIdx, payload?.validTargets);
    return b ? [b.t.id] : undefined;
  },
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  /**
   * Dynamic `inherentAction` — Main Phase plays self-provide as an
   * additional Action when no Action (incl. additionals / inherents /
   * free) has been performed this turn yet. Mirrors Fire Bolts' DM3
   * self-provider pattern: the engine queries `inherentAction` during
   * play-eligibility checks, so returning true in Main Phase lets
   * the card be cast outside the Action Phase without a separate
   * additional-action provider.
   *
   * Action-Phase plays return false here — they take the normal
   * Action-slot path, with the `_spellFreeAction` rider in onPlay
   * refunding the slot when this is the player's first action.
   */
  inherentAction(gs, playerIdx, heroIdx, engine) {
    const isMainPhase = gs.currentPhase === 2 || gs.currentPhase === 4;
    if (!isMainPhase) return false;
    if (engine) return isFirstActionThisTurn(engine, playerIdx);
    // Fallback: assume eligible when engine isn't supplied (rare —
    // the play-eligibility path always passes the engine through).
    return true;
  },

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    // „Delete … from your discard pile": unter Knight of Kings [B] nicht zahlbar (A06-08).
    // Ablage-Ausgangssperre (Staff of the Teleporter, nicht bezahlte Eye-of-Ren-Sperre — beide hart): `payRebelliokaiCost` zahlt synchron — die Kosten wären unzahlbar (Spielgestalter-Entscheidung 18.11.2026:
    // ein gesperrter Weg ist nicht wählbar; hier ist es der einzige Weg → Karte nicht spielbar, statt wirkungslos auf der Hand zu bleiben).
    if (engine && ablageAusgangGesperrt(engine, pi)) return false;
    if (engine && _collectBoardTargets(gs, engine, pi).length === 0) return false;   // kein Ziel
    return ablagePlatz(gs, pi, COST_NAME) >= 0;
  },

  // ★ W4b (Al, Welle 4): die Kosten („Delete 1 … from your discard pile to play this card") werden VOR dem Reaktionsfenster
  // bezahlt (`payActivationCost`) und bleiben bei Ganz-Negierung bezahlt (Silence, The Master's Plan …). Das ersetzt die
  // frühere Hausregel „Kosten nach der ersten Zielwahl": die Zielwahl läuft unverändert in `onPlay` (gleiche Reihenfolge der
  // Ziele), ist aber NICHT mehr abbrechbar, weil die Karte schon verbraucht ist (CARD_API.md, „Zielende Karten sind immer
  // abbrechbar": Ausnahme nach dem Zusagepunkt). `false` = Kosten nicht zahlbar oder kein legales Ziel → nichts bezahlt,
  // Karte bleibt auf der Hand. Fallback: lief `payActivationCost` nicht (anderer Spielweg), zahlt `onPlay` wie früher selbst.
  async payActivationCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps || ablagePlatz(engine.gs, pi, COST_NAME) < 0) return false;
    // Ohne legales Ziel wird nichts bezahlt (wie bisher: „no legal targets → no cost paid").
    if (_collectBoardTargets(engine.gs, engine, pi).length === 0) {
      engine.log('tengu_windstorm_fizzle', { player: ps.username, reason: 'no_targets' });
      return false;
    }
    if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) return false;
    if (ctx.card) ctx.card._kostenBezahlt = true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const ps     = gs.players[pi];
      if (!ps) return;
      const vorab = !!ctx.card?._kostenBezahlt;   // W4b: Kosten schon vor dem Reaktionsfenster bezahlt?
      if (ctx.card) delete ctx.card._kostenBezahlt;
      const abbruch = () => { if (!vorab) gs._spellCancelled = true; };   // Kosten bezahlt: Karte ist verbraucht

      // Snap "first Action this turn" BEFORE any prompt fires (otherwise
      // the pending-play-log for this Spell flushes on the first prompt
      // and the actionLog scan would see Tengu Windstorm itself).
      // Uses the broader cross-turn scan instead of
      // `_actionsPlayedThisPhase` so that prior Main-Phase additional
      // / inherent plays correctly disqualify the refund.
      const isFirstAction = isFirstActionThisTurn(engine, pi);

      // ── Step 1: pick the bounce target (commitment point) ──
      // Cancellable here — if the player backs out before confirming,
      // the cost has not yet been paid and Terror Tengu stays in
      // discard.
      const boardTargets = _collectBoardTargets(gs, engine, pi);
      if (boardTargets.length === 0) {
        // Nothing to bounce. The Spell has not committed yet (no target
        // selected, so the cost path was never reached) — refund the
        // Action via _spellCancelled so the cost ALSO stays unpaid.
        // (W4b: nach dem Fenster verschwundene Ziele — Kosten bezahlt, Karte verbraucht.)
        abbruch();
        engine.log('tengu_windstorm_fizzle', {
          player: ps.username, reason: 'no_targets',
        });
        return;
      }

      const cardPick = await engine.promptEffectTarget(pi, boardTargets, {
        maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
        title:        CARD_NAME,
        description:  'Choose any card on the board that is not a Hero.',
        confirmLabel: '🌪️ Banish to deck!',
        confirmClass: 'btn-info',
        cancellable:  !vorab,   // W4b: Kosten schon gezahlt → nicht mehr abbrechbar
        exclusiveTypes: true,
        maxPerType:   { hero: 1, equip: 1, ability: 1, perm: 1, area: 1, surprise: 1, coolnessStackTop: 1 },
      });

      if (!cardPick || cardPick.length === 0) {
        // Cancelled BEFORE cost is paid — refund the Action and leave
        // Terror Tengu in the discard pile.
        abbruch();
        return;
      }

      const sel = boardTargets.find(t => t.id === cardPick[0]);
      const targetInst = sel?._cardInstance;
      if (!targetInst) {
        abbruch();
        return;
      }

      // Re-validate the inst is still on-board (a parallel reaction
      // could have cleared it during the prompt — defensive bail).
      if (targetInst.zone === 'hand' || targetInst.zone === 'discard'
          || targetInst.zone === 'deleted' || targetInst.zone === 'hero'
          || targetInst.zone === 'deck') {
        abbruch();
        return;
      }
      if (targetInst.counters?.immovable || engine.isOmniImmune?.(targetInst, pi)) {
        // Immovable target — refund (no cost paid yet).
        abbruch();
        engine.log('tengu_windstorm_blocked', {
          card: targetInst.name, reason: 'immovable',
        });
        return;
      }

      // ── Step 2: pay the cost (commits the player) ──
      // Now that a valid target is locked in, delete Terror Tengu from
      // discard. Defensive re-check guards against a parallel reaction
      // having moved Tengu during the target prompt.
      if (!vorab) {
        if (ablagePlatz(gs, pi, COST_NAME) < 0) {
          gs._spellCancelled = true;
          return;
        }
        if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) {
          gs._spellCancelled = true;   // Kosten nicht zahlbar (Stapel-Sperre) → nichts passiert (A06-08)
          return;
        }
      }

      // ── Area-Schutzfenster (Pawn of Kings [B], Guardian of Teocuilatl, Wowhalla) ──
      // Eine Area verlaesst das Brett hier ueber `_bounceToDeck` am Engine-Tor
      // vorbei; die Kosten sind gezahlt, der Effekt verpufft (A06-06).
      if (targetInst.zone === 'area') {
        const negated = await engine.tryAreaProtection(targetInst, { name: CARD_NAME, owner: pi }, pi);
        if (negated) {
          engine.log('tengu_windstorm_area_protected', { player: ps.username, area: targetInst.name });
          engine.sync();
          return;
        }
      }

      // ── Cosmic Malfunction (B2/E9): „moved from your side of the board to anywhere else by an opponent's card or effect" gilt auch für das Deck.
      // Wie beim Area-Schutz oben: die Kosten sind gezahlt, der Effekt verpufft. Der Helfer meldet nur Fremdeffekte gegen Cosmic-Depths-Kreaturen (eigene Karten: kein Fenster).
      if (targetInst.zone === 'support' && await engine._checkCdMovementHandReactions(targetInst, { name: CARD_NAME, owner: pi }, 'move')) {
        engine.log('tengu_windstorm_cd_negated', { player: ps.username, card: targetInst.name });
        engine.sync();
        return;
      }

      // ── Step 3: top or bottom of original owner's deck ──
      // `inst.originalOwner` survives charm/steal flips; `inst.owner`
      // gets reflowed to the current controller. The card goes back
      // to whoever originally owned it.
      const tgtOwner = targetInst.originalOwner != null ? targetInst.originalOwner : targetInst.owner;
      const tgtName  = targetInst.name;
      const ownerLabel = tgtOwner === pi ? 'your' : "the opponent's";
      const placement = await engine.promptGeneric(pi, {
        type:        'optionPicker',
        title:       CARD_NAME,
        description: `Place ${tgtName} on top or bottom of ${ownerLabel} deck?`,
        options: [
          { id: 'top',    label: '⬆️ Top of deck',    description: 'Will be the next card drawn.' },
          { id: 'bottom', label: '⬇️ Bottom of deck', description: 'Goes to the very bottom.' },
        ],
        cancellable: false,
      });
      const position = (placement?.optionId === 'bottom') ? 'bottom' : 'top';

      // ── Step 4: bounce ──
      await _bounceToDeck(engine, targetInst, position, CARD_NAME, { sourceOwner: pi });

      engine.log('tengu_windstorm', {
        player:    ps.username,
        target:    tgtName,
        owner:     gs.players[tgtOwner]?.username || tgtOwner,
        position,
        firstAction: isFirstAction,
      });

      // ── Step 5: action-refund rider ──
      if (isFirstAction) {
        gs._spellFreeAction = true;
      }
      engine.sync();
    },
  },
};
