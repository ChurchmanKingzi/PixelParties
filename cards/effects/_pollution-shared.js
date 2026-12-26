// ═══════════════════════════════════════════
//  SHARED: Pollution archetype helpers
//
//  Every Pollution-archetype card (and a few
//  outsiders) needs some combination of:
//    • counting free Support Zones (for capping
//      multi-target effects and for placement)
//    • enumerating free Support Zones (for the
//      zone-pick UI when placing tokens)
//    • placing N Pollution Tokens with a full
//      zone-pick loop + onPlay/onCardEnterZone
//      hooks + hand-limit recheck
//    • enumerating / removing Pollution Tokens
//      already on a player's side of the board
//
//  All of this logic used to live inline in
//  pyroblast.js. It now lives here and pyroblast
//  consumes it. New Pollution cards build on top
//  of these primitives — NO duplication.
//
//  When a token is removed from the board (by
//  any path — spell effect, destruction, card
//  leaving zone), we fire a custom hook named
//  'onPollutionTokenRemoved' so downstream cards
//  like Pollution Spewer can react generically.
//
//  ★ REGEL (Entscheidung 177, Spielgestalter 26.12.2026): Legt eine Karte mehr
//  Pollution Tokens, als Zonen frei sind, ist sie NICHT spielbar; „so viele wie
//  möglich" gibt es nicht. Wo die Zahl von einer Wahl abhängt (Pyroblast, Sun
//  Beam, Spontaneous Reappearance, Living Illusion, Reality Crack), steht nur
//  zur Wahl, was sich ganz bezahlen lässt (`tokenPlatzFuer`), und die Karte ist
//  grau, wenn nichts davon übrig bleibt. Reicht der Platz erst beim Auflösen
//  nicht mehr, fizzelt sie (`tokenFizzle`).
// ═══════════════════════════════════════════

const POLLUTION_TOKEN = 'Pollution Token';

/**
 * Count the free Support Zones for a player.
 * A zone is "free" if its sub-array is empty (no card occupying it).
 * Zones of DEFEATED heroes count too: the Pollution cards say "your free Support
 * Zones" and do not restrict them to living Heroes (Als Befund 8.10., Pyroblast
 * mit nur toten Heroes ohne freie Zone). Acid Rain ("one of their Heroes' free
 * Support Zones") bleibt bei den lebenden Heroes: `opts.aliveOnly`.
 * ★ W61a: `opts.excludeHero(heroIdx, seite) → bool` nimmt Helden aus der Zonenliste (Acid Rain ist eine Area: Diver Helmet —
 * „The equipped Hero and all cards in its Support Zones are unaffected by Areas" — Zonen eines Helm-Helden sind nicht wählbar).
 * @param {object} gs - Game state
 * @param {number} playerIdx
 * @returns {number}
 */
/**
 * ★ Spielgestalter 23.12.2026: „your free Support Zones" = die Zonen ALLER Heroes, die der Spieler DAUERHAFT kontrolliert — ein dauerhaft gestohlener eigener Hero fällt weg,
 * ein dauerhaft übernommener gegnerischer kommt dazu. Zeitweilige Übernahmen (Charme, Golden Apple …) ändern in beide Richtungen nichts.
 * Ein Token auf der anderen Brettseite merkt sich, WEN er belastet: `inst.controller` + `counters.crossSideControlled` (`engine.markiereSeitenfremd`); Handlimit, „your side of
 * the board" und „you control" fragen immer `engine.kontrolleurVon(inst)`, nie die Brettseite — auch dann noch, wenn der Hero später wieder den Kontrolleur wechselt.
 */
function tokenHelden(gs, playerIdx, opts = {}) {
  const engine = gs?._engineRef;
  const alle = engine?.heroesControlledBy
    ? engine.heroesControlledBy(playerIdx, { permanentOnly: true })
    : (gs.players[playerIdx]?.heroes || []).map((hero, heroIdx) => ({ physOwner: playerIdx, heroIdx, hero })).filter(h => h.hero?.name);
  return alle
    .filter(({ physOwner, heroIdx, hero }) => !(opts.aliveOnly && hero.hp <= 0)
      && !(opts.excludeHero && opts.excludeHero(heroIdx, physOwner))
      // 18.12.2026 (Tri Ad/Tri Fecta: „Cards cannot be placed into this Hero's Support Zones"): gesperrte Spalten sind kein freier Platz, sonst löschte die reaktive Sperre den Token.
      && !engine?.isSupportZoneLocked?.(physOwner, heroIdx, { cardName: POLLUTION_TOKEN, via: 'place' }))
    .sort((a, b) => (a.physOwner === playerIdx ? 0 : 1) - (b.physOwner === playerIdx ? 0 : 1));
}

function countFreeZones(gs, playerIdx, opts = {}) {
  return getFreeZones(gs, playerIdx, opts).length;
}

/**
 * Quick boolean — does this player have at least one free Support Zone?
 * Use in spellPlayCondition to pre-validate token-placing spells.
 */
function hasFreeZone(gs, playerIdx, opts = {}) {
  return countFreeZones(gs, playerIdx, opts) > 0;
}

/**
 * Enumerate all free Support Zone descriptors for a player (own column first, row-major).
 * Used by promptZonePick to render the zone-picker UI. `owner` = Brettseite, nur gesetzt, wenn ≠ `playerIdx`.
 *
 * @param {object} gs - Game state
 * @param {number} playerIdx
 * @returns {Array<{ owner?: number, heroIdx: number, slotIdx: number, label: string }>}
 */
function getFreeZones(gs, playerIdx, opts = {}) {
  const zones = [];
  for (const { physOwner, heroIdx: hi, hero } of tokenHelden(gs, playerIdx, opts)) {
    for (let si = 0; si < require('./_hooks').grundZonen(gs.players[physOwner], hi); si++) {
      const slot = (gs.players[physOwner].supportZones?.[hi] || [])[si] || [];
      if (slot.length === 0) {
        zones.push({ ...(physOwner !== playerIdx ? { owner: physOwner } : {}), heroIdx: hi, slotIdx: si, label: `${hero.name} — Slot ${si + 1}` });
      }
    }
  }
  return zones;
}

/** Passen `n` Pollution Tokens in die freien Zonen des Spielers? `belegt`: Plätze, die dieselbe Karte vorher noch füllt (Living Illusion: die Creature). */
function tokenPlatzFuer(gs, playerIdx, n, belegt = []) {
  if (!(n > 0)) return true;
  return getFreeZones(gs, playerIdx).filter(z => !belegt.some(b => gleicherPlatz(z, b, playerIdx))).length >= n;
}

/** Beim Auflösen reicht der Platz nicht mehr: die ganze Karte fizzelt sichtbar (gespielt, ohne Wirkung). */
async function tokenFizzle(engine, playerIdx, cardName) {
  engine.log('pollution_no_room', { player: engine.gs.players[playerIdx]?.username, card: cardName });
  await engine.zeigeFizzle(cardName, { playerIdx, grund: 'no_free_zones' });
}

/** Derselbe Platz? (`owner` fehlt = Seite des Spielers) */
const gleicherPlatz = (a, b, pi) => a.heroIdx === b.heroIdx && a.slotIdx === b.slotIdx && (a.owner ?? pi) === (b.owner ?? pi);

/** Räumt eine Karte auf diesem Platz eine Zone für einen Token des Spielers frei? (Sun Beam) */
function istTokenPlatz(gs, playerIdx, seite, heroIdx, slotIdx) {
  return slotIdx >= 0 && slotIdx < require('./_hooks').grundZonen(gs.players[seite], heroIdx) && tokenHelden(gs, playerIdx).some(h => h.physOwner === seite && h.heroIdx === heroIdx);
}

/**
 * Place N Pollution Tokens into the specified player's free Support Zones.
 *
 * Flow:
 *   1. For each token to place, compute the current free zones (the list
 *      shrinks as tokens are placed).
 *   2. If only one free zone remains, auto-place there.
 *      Otherwise, prompt the player to pick.
 *   3. Summon the Pollution Token via engine.summonCreatureWithHooks()
 *      which handles tracking + onPlay + onCardEnterZone for us.
 *   4. Record the turn the token was placed (so Victorica / similar cards
 *      can filter tokens placed "this turn" vs "earlier").
 *   5. Log 'pollution_placed' for each token and sync + delay between placements.
 *   6. After the loop, run _checkReactiveHandLimits so the owner immediately
 *      faces any forced deletions from newly-tightened hand caps.
 *
 * If the player runs out of free zones mid-placement, the loop stops early
 * (nur Sicherheitsnetz: die Karten prüfen den Platz vorher, siehe Regel oben).
 *
 * @param {object} engine - Engine reference (ctx._engine)
 * @param {number} playerIdx - Who owns the tokens (usually the spell caster)
 * @param {number} count - How many tokens to attempt to place
 * @param {string} sourceName - Source card name for logging (e.g. 'Pyroblast')
 * @param {object} [opts]
 * @param {boolean} [opts.aliveOnly] - only zones of living Heroes (Acid Rain)
 * @param {function} [opts.excludeHero] - (heroIdx, seite) → bool; Zonen dieses Helden sind nicht wählbar (Acid Rain: Diver Helmet, W61a).
 *   Wird bei JEDER Platzierung und nach dem Zonen-Prompt neu ausgewertet (der Helm kann dazwischen kommen/gehen).
 * @param {object} [opts.promptCtx] - ctx for prompting (pass the ctx from the
 *   firing card; required for promptZonePick to route correctly)
 * @returns {Promise<{ placed: number, insts: CardInstance[] }>}
 */
async function placePollutionTokens(engine, playerIdx, count, sourceName, opts = {}) {
  const gs = engine.gs;
  const ps = gs.players[playerIdx];
  const placed = [];

  if (!ps || count <= 0) return { placed: 0, insts: [] };

  const promptCtx = opts.promptCtx;

  // If the player will have to fill every free zone anyway (count meets or
  // exceeds the starting number of free zones), skip the zone-pick UI and
  // auto-place each token in the first available slot. No choice would be
  // meaningful — placement order is the only degree of freedom, and forcing
  // N manual picks just to fill every slot is pure busywork.
  const zoneOpts = { aliveOnly: !!opts.aliveOnly, excludeHero: opts.excludeHero };
  const initialFreeCount = getFreeZones(gs, playerIdx, zoneOpts).length;
  const autoFillAll = count >= initialFreeCount;

  for (let t = 0; t < count; t++) {
    const freeZones = getFreeZones(gs, playerIdx, zoneOpts);
    if (freeZones.length === 0) break;

    let chosenZone;
    if (autoFillAll || freeZones.length === 1) {
      chosenZone = freeZones[0];
    } else if (promptCtx?.promptZonePick) {
      const picked = await promptCtx.promptZonePick(freeZones, {
        title: `${sourceName} — Pollution`,
        description: `Place Pollution Token ${t + 1}/${count} into a free Support Zone.`,
        cancellable: false,
      });
      chosenZone = (picked && freeZones.find(z => gleicherPlatz(z, picked, playerIdx))) || freeZones[0];
      // ★ W61a: Zone beim Platzieren erneut prüfen — während des Prompts kann ein Helm kommen (Held ausgenommen) oder die Zone belegt werden.
      if (opts.excludeHero) {
        const jetzt = getFreeZones(gs, playerIdx, zoneOpts);
        if (!jetzt.some(z => gleicherPlatz(z, chosenZone, playerIdx))) {
          if (jetzt.length === 0) break;
          chosenZone = jetzt[0];
        }
      }
    } else {
      // No prompt context — fall back to first free zone. This path is for
      // non-interactive callers (e.g. Area card auto-placements). Callers
      // that want player choice MUST pass opts.promptCtx.
      chosenZone = freeZones[0];
    }

    // Manual placement — we deliberately DO NOT route through
    // safePlaceInSupport / summonCreatureWithHooks because those paths
    // treat cardType === 'Token' as a summon and increment
    // ps._creaturesSummonedThisTurn. Pollution Tokens are placements,
    // NOT summoned Creatures, and must not touch summon bookkeeping.
    const hi = chosenZone.heroIdx;
    const si = chosenZone.slotIdx;
    const seite = chosenZone.owner ?? playerIdx;
    engine.zoneEinsetzen(gs.players[seite], hi, si, POLLUTION_TOKEN, { ersetzen: true });

    const inst = engine._trackCard(POLLUTION_TOKEN, seite, 'support', hi, si);
    engine.markiereSeitenfremd(inst, playerIdx);   // im Zug eines übernommenen Heroes: der Token belastet den, der ihn gelegt hat

    // Record the turn this token was placed. Used by Victorica (and any future
    // card that needs to distinguish "fresh" vs "old" tokens).
    inst.counters.placedOnTurn = gs.turn;

    // Shadowy gooey dark-magic visual on the newly placed token — sells that
    // this is a bad thing to have on your board. Broadcast before onPlay so
    // the animation is running as the token becomes active.
    engine._broadcastEvent('play_zone_animation', {
      type: 'pollution_place', owner: seite, heroIdx: hi, zoneSlot: si,
    });

    // Fire the standard entry-side hooks so the Pollution Token's own onPlay
    // (setting handLimitReduction) and any listening cards see the placement.
    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst,
      cardName: POLLUTION_TOKEN, zone: 'support', heroIdx: hi, zoneSlot: si,
      _skipReactionCheck: true,
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: hi,
      _skipReactionCheck: true,
    });

    placed.push(inst);

    engine.log('pollution_placed', {
      player: ps.username,
      heroIdx: hi,
      zoneSlot: si,
      by: sourceName,
    });
    engine.sync();
    await engine._delay(300);
  }

  // After all placements, enforce the new tighter hand cap on the owner.
  if (placed.length > 0 && typeof engine._checkReactiveHandLimits === 'function') {
    await engine._checkReactiveHandLimits(playerIdx);
  }

  return { placed: placed.length, insts: placed };
}

/**
 * Enumerate all Pollution Tokens a player CONTROLS (Styx 28.9.: Kontrolle
 * statt Brettseite — gestohlene/seitenfremde Tokens zaehlen beim Kontrolleur).
 * Returns CardInstance objects so callers can inspect counters (e.g. filter
 * by placedOnTurn for Victorica).
 *
 * @param {object} engine - Engine reference
 * @param {number} playerIdx
 * @returns {CardInstance[]}
 */
function getPollutionTokens(engine, playerIdx) {
  return engine.cardInstances.filter(inst =>
    inst.name === POLLUTION_TOKEN &&
    (inst.controller ?? inst.owner) === playerIdx &&
    inst.zone === 'support' &&
    !inst.faceDown
  );
}

/**
 * Count Pollution Tokens on a player's side of the board.
 */
function countPollutionTokens(engine, playerIdx) {
  return getPollutionTokens(engine, playerIdx).length;
}

/** Every Pollution Token on the board, both sides, flat array. */
function getAllPollutionTokens(engine) {
  return engine.cardInstances.filter(inst =>
    inst.name === POLLUTION_TOKEN &&
    inst.zone === 'support' &&
    !inst.faceDown
  );
}

/** Count Pollution Tokens across both players' sides. */
function countAllPollutionTokens(engine) {
  return getAllPollutionTokens(engine).length;
}

/**
 * Remove N Pollution Tokens from a player's side.
 *
 * Behaviour:
 *   • If the player has fewer tokens than requested, all tokens are removed
 *     and the actual count is returned.
 *   • If `opts.promptCtx` is supplied and the player has more tokens than
 *     requested, they're prompted to pick which ones via promptZonePick.
 *     Without a prompt context, tokens are removed in instance order
 *     (oldest first).
 *   • `opts.filter(inst) → bool` can restrict the pool (e.g. Victorica:
 *     only tokens placed before this turn).
 *   • Each removed token fires the standard onCardLeaveZone hook plus a
 *     custom 'onPollutionTokenRemoved' hook so reactive cards like
 *     Pollution Spewer can respond.
 *
 * @param {object} engine - Engine reference
 * @param {number} playerIdx - Whose tokens to remove
 * @param {number} count - How many to remove (will cap at actual available)
 * @param {string} sourceName - Source card name for logging
 * @param {object} [opts]
 * @param {object} [opts.promptCtx] - ctx for prompting the owner
 * @param {function} [opts.filter] - (inst) → bool to restrict removable tokens
 * @returns {Promise<{ removed: number, insts: CardInstance[] }>}
 */
async function removePollutionTokens(engine, playerIdx, count, sourceName, opts = {}) {
  const gs = engine.gs;
  const ps = gs.players[playerIdx];
  if (!ps || count <= 0) return { removed: 0, insts: [] };

  let pool = getPollutionTokens(engine, playerIdx);
  if (opts.filter) pool = pool.filter(opts.filter);
  if (pool.length === 0) return { removed: 0, insts: [] };

  const toRemoveCount = Math.min(count, pool.length);
  let removalList;

  if (toRemoveCount >= pool.length) {
    // Removing all of them — no choice needed
    removalList = pool.slice();
  } else if (opts.promptCtx?.promptZonePick) {
    // Prompt the owner to pick which tokens to remove.
    // Zone-pick returns { heroIdx, slotIdx } but we may need multiple —
    // so we loop one at a time, narrowing the pool each pick.
    removalList = [];
    const remaining = pool.slice();
    for (let i = 0; i < toRemoveCount; i++) {
      // Styx 28.9.: Zone mit physischer Seite (`owner`), falls ein
      // kontrollierter Token auf der Gegenseite liegt.
      const zones = remaining.map(inst => {
        const seite = engine.physicalSide(inst);
        const hero = gs.players[seite]?.heroes?.[inst.heroIdx];
        return {
          ...(seite !== playerIdx ? { owner: seite } : {}),
          heroIdx: inst.heroIdx,
          slotIdx: inst.zoneSlot,
          label: `${hero?.name || 'Hero'} — Slot ${inst.zoneSlot + 1}`,
        };
      });
      const picked = await opts.promptCtx.promptZonePick(zones, {
        title: `${sourceName} — Remove Pollution`,
        description: `Pick Pollution Token ${i + 1}/${toRemoveCount} to remove.`,
        cancellable: false,
        // Es wird eine KARTE gewaehlt, nicht ein Platz: ein Klick auf den Helden
        // darf nicht stillschweigend dessen linkeste waehlen (s. promptZonePick).
        heroShortcut: false,
      });
      const pickedInstIdx = picked
        ? remaining.findIndex(inst => inst.heroIdx === picked.heroIdx && inst.zoneSlot === picked.slotIdx
            && engine.physicalSide(inst) === (picked.owner ?? playerIdx))
        : 0;
      const chosen = remaining[Math.max(0, pickedInstIdx)];
      removalList.push(chosen);
      remaining.splice(remaining.indexOf(chosen), 1);
    }
  } else {
    // Non-interactive: take oldest-first (matches CardInstance creation order).
    removalList = pool.slice(0, toRemoveCount);
  }

  // Actually remove each token from the board.
  for (const inst of removalList) {
    await _removeTokenInstance(engine, inst, sourceName);
  }

  return { removed: removalList.length, insts: removalList };
}

/**
 * Internal: strip a Pollution Token instance from the board and fire hooks.
 * Consolidates the removal logic so Sun Beam / Goldify / Mana Beacon /
 * Victorica / Pollution Piranha all go through exactly one path.
 *
 * Callers normally use removePollutionTokens(), which handles counts, filtering and
 * prompting; exported only for Mana Beacon (it picks tokens of BOTH players itself).
 */
async function _removeTokenInstance(engine, inst, sourceName) {
  if (!inst) return;
  const gs = engine.gs;
  const seite = engine.physicalSide(inst);        // Brettseite: wo der Token liegt
  const spieler = engine.kontrolleurVon(inst);    // wen er belastet
  const ps = gs.players[seite];
  if (!ps) return;

  const heroIdx = inst.heroIdx;
  const zoneSlot = inst.zoneSlot;

  // Evaporation VFX — play BEFORE the state mutation so the animation
  // has a concrete slot to anchor onto. The frontend handler pulls the
  // slot's rect when the event arrives.
  engine._broadcastEvent('play_zone_animation', {
    type: 'pollution_evaporate',
    owner: seite, heroIdx, zoneSlot,
  });

  // Pull from the board-state array
  engine.zoneEntnehmen(ps, heroIdx, zoneSlot, POLLUTION_TOKEN);

  // Pollution Tokens are removed from the game entirely — they do NOT go
  // to the Deleted pile, the discard pile, or anywhere else. Untrack the
  // instance so nothing else sees it (hooks, counters, etc.).
  engine._untrackCard(inst.id);

  engine.log('pollution_removed', {
    player: gs.players[spieler]?.username,
    heroIdx,
    zoneSlot,
    by: sourceName,
  });

  // Standard card-leaves-zone hook (so any generic listener fires).
  await engine.runHooks('onCardLeaveZone', {
    card: inst,
    fromZone: 'support',
    fromOwner: seite,
    fromHeroIdx: heroIdx,
    fromZoneSlot: zoneSlot,
    _skipReactionCheck: true,
  });

  // Custom Pollution-specific hook — lets Pollution Spewer (and future cards)
  // react to token removal without having to filter every onCardLeaveZone.
  await engine.runHooks('onPollutionTokenRemoved', {
    removedInst: inst,
    ownerIdx: spieler,
    heroIdx,
    zoneSlot,
    by: sourceName,
    _skipReactionCheck: true,
  });

  engine.sync();
  await engine._delay(200);
}

/**
 * ★ W4b (Al, Welle 4): Token-Kosten „Place N Pollution Tokens … to use this Spell / to play this card" sind Kosten und
 * werden VOR dem Reaktionsfenster bezahlt (`payActivationCost`) — wird der Zauber danach komplett negiert, bleiben die
 * Token liegen. Der Zauber merkt sich das an der Instanz (`ctx.card._kostenBezahlt`, dieselbe Instanz wie im `onPlay`);
 * lief `payActivationCost` nicht (Sofort-Guss, Spiegelkopie, anderer Weg), zahlt `onPlay` wie früher selbst.
 * `payTokenCost(ctx, n, name)` = der Haken; `kostenSchonBezahlt(ctx)` = im `onPlay` abfragen (verbraucht die Marke).
 */
async function payTokenCost(ctx, count, sourceName) {
  await placePollutionTokens(ctx._engine, ctx.cardOwner, count, sourceName, { promptCtx: ctx });
  if (ctx.card) ctx.card._kostenBezahlt = true;
}
function kostenSchonBezahlt(ctx) {
  const v = !!ctx.card?._kostenBezahlt;
  if (ctx.card) delete ctx.card._kostenBezahlt;
  return v;
}

module.exports = {
  POLLUTION_TOKEN,
  payTokenCost,
  kostenSchonBezahlt,
  countFreeZones,
  hasFreeZone,
  getFreeZones,
  tokenPlatzFuer,
  tokenFizzle,
  placePollutionTokens,
  getPollutionTokens,
  countPollutionTokens,
  getAllPollutionTokens,
  countAllPollutionTokens,
  removePollutionTokens,
  istTokenPlatz,
  gleicherPlatz,
  _removeTokenInstance,
};
