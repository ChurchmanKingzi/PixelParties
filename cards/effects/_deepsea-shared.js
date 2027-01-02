// ═══════════════════════════════════════════
//  SHARED: Deepsea archetype helpers
//
//  The Deepsea archetype's signature mechanic
//  is "Bounce-Place": instead of summoning
//  normally (Action + Summoning Magic +
//  casting-hero slot), the player may bounce
//  an own Deepsea Creature that was not
//  summoned this turn back to their hand and
//  "Place" the new Deepsea Creature into the
//  bounced one's Support Zone. The placement
//  path:
//    • costs no Action (→ inherentAction)
//    • bypasses Summoning Magic level reqs
//      (→ canBypassLevelReq engine hook)
//    • may land in ANY Hero's zone, including
//      a dead Hero's zone (→ placement uses
//      the bounced slot directly, ignoring
//      the player's original slot pick)
//    • still fires on-summon effects
//      (→ placeCreature runs onPlay +
//      onCardEnterZone)
//    • still counts toward the card's
//      "1 per turn" summon limit
//
//  When a Deepsea Creature is placed this way,
//  its `onPlay` hook reads ctx._bouncedFrom to
//  see which Creature was bounced (Jack O'
//  Lantern needs the bounced level; Monstrosity
//  copies the bounced Creature's on-summon).
//
//  The bounce step ALSO fires a custom
//  engine-wide hook `onCardsReturnedToHand` so
//  passive listeners (Teppes, Siphem, future
//  cards) can react without each card having
//  to filter onCardLeaveZone → hand.
//
//  Deepsea-specific "archetype override" for
//  Deepsea Spores: when active this turn, the
//  isDeepseaCreature() predicate treats ALL
//  Creatures as Deepsea — so any Creature on
//  the player's side becomes a legal bounce
//  target, and every Creature in hand becomes
//  a Deepsea for summon purposes.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { loadCardEffect } = require('./_loader');
const { isSummonablePileCreature, hasCardType, kreaturZonenZahl } = require('./_hooks');

const DEEPSEA_ARCHETYPE = 'Deepsea';

// ─── Archetype predicate ────────────────────

/**
 * Is this card a Deepsea Creature?
 *
 * Primary rule: the card's `archetype` in cards.json equals "Deepsea".
 *
 * Overrides:
 *   • Deepsea Spores, while active this turn, treats EVERY Creature on the
 *     board (and by extension in hand) as Deepsea.
 *   • Infected Squirrel's own text reads "This Creature on the board also
 *     counts as a Deepsea Creature" — we hard-code the exception here so
 *     any Deepsea effect that reads archetype via this helper picks it up.
 *
 * The `inst` argument is optional and only relevant for on-board checks
 * (e.g. Spores override only applies to Creatures currently on the board).
 */
function isDeepseaCreature(cardName, engine, inst = null) {
  if (!cardName || !engine) return false;
  const cardDB = engine._getCardDB();
  // Auf dem Brett zaehlen die WIRKSAMEN Daten (Tokens unter Potion-Namen, Artifact Creatures,
  // Als Sweep 9.10.); ausserhalb bleibt es beim strikten Kartentyp.
  const onBoard = !!(inst && inst.zone === 'support');
  const cd = (onBoard ? engine.getEffectiveCardData(inst) : null) || cardDB[cardName];
  if (!cd) return false;
  if (onBoard ? !hasCardType(cd, 'Creature') : cd.cardType !== 'Creature') return false;

  // ── BOARD-ONLY-ZUGEHÖRIGKEIT (Als Ruling 1.8.) ───────────────────
  // Karten mit `isDeepseaOnBoard` zählen AUSSCHLIESSLICH als Deepsea,
  // solange sie in einer Support Zone liegen — Infected Squirrel:
  // "This Creature ON THE BOARD also counts as a 'Deepsea' Creature."
  //
  // Diese Prüfung steht bewusst VOR dem Archetyp-Vergleich und
  // ÜBERSTIMMT ihn: cards.json führt Squirrel als archetype "Deepsea"
  // (richtig fürs Deckbau-Filtern und die Kartenansicht — es ist eine
  // Deepsea-Set-Karte), aber die FUNKTIONALE Zugehörigkeit ist laut
  // Text aufs Feld beschränkt. Ohne den Vorrang hätte die Textklausel
  // keine Wirkung: der Archetyp-Vergleich hätte in jeder Zone zuerst
  // gegriffen. Konkret ausgeschlossen sind damit Deepsea Witchs
  // Deck-Suche, Deepsea Bats' Wiederbelebung aus dem Discard und
  // Deepsea Primordiums Grant-Filter auf der Hand.
  //
  // Bounce-Ziel-Prüfungen sind unberührt — die reichen immer eine
  // Support-Instanz herein.
  const boardOnly = loadCardEffect(cardName)?.isDeepseaOnBoard;
  if (boardOnly) return !!(inst && inst.zone === 'support');

  // Direct archetype match.
  if (cd.archetype === DEEPSEA_ARCHETYPE) return true;


  // Deepsea Spores override — "For the rest of the turn, all Creatures on
  // the board are treated as Deepsea Creatures." Applies to Creatures
  // currently on the board. If we're checking an `inst` and Spores is
  // active this turn, the instance qualifies as long as it's actually
  // on the board (support zone).
  const sporesTurn = engine.gs?._deepseaSporesActiveTurn;
  if (sporesTurn != null && sporesTurn === engine.gs.turn) {
    // Spell text is "on the board" — restrict to support-zone creatures.
    if (inst && inst.zone === 'support') return true;
  }

  return false;
}

/**
 * Activate Deepsea Spores' archetype override for this turn. Cleared at
 * turn start automatically (we check `sporesTurn === currentTurn`).
 *
 * Also fires the client-side signature animation: a full-board particle
 * rain (teal, blue, dark-blue, red, dark-red spores) + per-creature
 * ominous red glow with algae/anemone growth.
 */
function activateDeepseaSpores(engine) {
  engine.gs._deepseaSporesActiveTurn = engine.gs.turn;

  // Full-board overlay animation — client listens on this single event
  // and handles the particle rain plus spawns per-creature effects.
  const affectedCreatures = [];
  const cardDB = engine._getCardDB();
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    const cd = cardDB[inst.name];
    if (!cd || cd.cardType !== 'Creature') continue;
    affectedCreatures.push({
      owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
    });
  }
  engine._broadcastEvent('deepsea_spores_activated', {
    creatures: affectedCreatures,
  });
}

// ─── Swap-status cleansing ──────────────────

/**
 * Clear any incapacitation status counters from a freshly tracked
 * swap-in Creature. A creature swapped INTO a slot must never inherit
 * negation / freeze / stun / null / mummified state from the creature
 * that vacated the slot (or from any other source) — `_trackCard`
 * returns a clean instance, so this is purely defensive against any
 * future code path that might leak status across a swap. Called from
 * `tryBouncePlace` (Deepsea bounce-place) and `atomicSwap`
 * (Castle / Shapeshift / similar).
 */
function clearSwapInheritedStatus(inst) {
  if (!inst?.counters) return;
  // engine-direkt-ok: frische Instanz nach dem Tausch — Altlasten der vorigen Amtszeit (kein Effekt auf eine bestehende Kreatur)
  delete inst.counters.negated;
  delete inst.counters.frozen;
  delete inst.counters.stunned;
  delete inst.counters.nulled;   // engine-direkt-ok: (Fortsetzung) frische Instanz nach dem Tausch
  delete inst.counters.bound;
  delete inst.counters.burned;
  // Buffs whose `clearCountersOnExpire` listed these counters are now
  // useless on this fresh instance — strip the buff-bag entirely so
  // the new creature starts with zero pre-existing timed buffs from
  // the bounced creature's tenure. The standard buff system will
  // re-create this bag the first time something legitimately buffs
  // this instance.
  if (inst.counters.buffs) delete inst.counters.buffs;   // engine-direkt-ok: frische Instanz nach dem Zurücknehmen — Altlasten der vorigen Amtszeit
}

// ─── Enumerate bounceable own creatures ─────

/**
 * Find all Deepsea Creatures on `playerIdx`'s side of the board that were
 * NOT summoned this turn. These are the legal bounce targets.
 *
 * Each returned entry: { inst, heroIdx, slotIdx, cardName }
 *
 * @param {object} engine
 * @param {number} playerIdx
 * @param {object} [opts]
 * @param {string} [opts.excludeInstId] - Skip this instance (self-exclude when
 *   deciding if the card being placed qualifies as a bounce target).
 */
function getBounceableDeepseaCreatures(engine, playerIdx, opts = {}) {
  // ★ Spielgestalter 24.12.2026: „Deepsea-Creatures sind komplett Hero-unabhängig — derjenige, der eine gegebene Deepsea-Creature kontrolliert, darf sie austauschen!" Es zählt nur die
  // Kontrolle der KREATUR (auch geliehen oder gestohlen), nie die des Heroes, unter dem sie liegt. `heroOwner` im Eintrag = Brettseite des Platzes. Eigene Seite zuerst.
  const out = [];
  for (const side of [playerIdx, ...engine.gs.players.map((_, i) => i).filter(i => i !== playerIdx)]) {
    const zonen = engine.gs.players[side]?.supportZones || [];
    for (let hi = 0; hi < zonen.length; hi++) {
      for (let si = 0; si < kreaturZonenZahl(zonen[hi]); si++) {
        const inst = _bounceableAt(engine, playerIdx, side, hi, si);
        if (!inst || (opts.excludeInstId && inst.id === opts.excludeInstId)) continue;
        out.push({ inst, heroIdx: hi, slotIdx: si, cardName: inst.name, heroOwner: side });
      }
    }
  }
  return out;
}

/** Bewohner des Platzes (Brettseite `side`, `hi`, `si`), falls er eine tauschbare Deepsea-Kreatur ist, die `pi` kontrolliert — sonst null. */
function _bounceableAt(engine, pi, side, hi, si) {
  const gs = engine.gs;
  const slot = (gs.players[side]?.supportZones?.[hi] || [])[si] || [];
  if (slot.length === 0) return null;
  if (engine.handZugangGesperrt(pi)) return null;   // „cannot … add cards to your hand": keine Rücknahme, also kein Tausch
  // W17a (Al, 19.10.2026): Ersetzen nur in Zonen mit exakt EINER Karte (Alice-Stapel: die Zone wird durch eine Rueckgabe nicht frei).
  if (!engine.zoneFreiNachKostenzahlung(side, hi, si)) return null;
  const inst = engine.kreaturAnBrett(side, hi, si);
  if (!inst || inst.faceDown || inst._deathResolved || engine.kontrolleurVon(inst) !== pi) return null;
  if (!anyName(inst, (n) => isDeepseaCreature(n, engine, inst))) return null;
  // Blackport Soldier #55: „unaffected by your other cards and effects" — das Zurücknehmen durch die eigene Beschwörung ist eine solche Wirkung.
  if (typeof engine._boardGuardsCreatureOwn === 'function' && engine._boardGuardsCreatureOwn(inst, pi, { owner: pi })) return null;
  // "Not summoned this turn" — strictly less than current turn.
  // Ausnahme per KARTEN-VERTRAG (`isDeepseaBounceableSameTurn`,
  // aktuell Infected Squirrel): darf noch in der Beschwörungsrunde
  // gebounct werden, zum Preis des Beschwörungs-Locks (gesetzt in
  // tryBouncePlace).
  if (!loadCardEffect(inst.name)?.isDeepseaBounceableSameTurn
      && (inst.turnPlayed || 0) >= (gs.turn || 0)) return null;
  return inst;
}

/**
 * Convenience: does the player have any bounceable Deepsea Creature?
 * Drives both inherentAction and canBypassLevelReq on Deepsea Creatures.
 */
function hasBounceableDeepsea(gs, playerIdx) {
  // Reconstruct an engine-shaped context. The two predicates consult
  // gs.players + engine.cardInstances, so we need engine reference.
  // Callers invoke this from predicates given a `gs` + helpers from engine.
  // We take `engine` as an optional extra-arg path; for inherentAction
  // signatures (gs, pi, heroIdx, engine) the engine is passed.
  const engine = arguments[3] || arguments[2]; // tolerant to call shape
  // Fallback: look up engine from gs-embedded reference if available.
  const eng = engine && typeof engine === 'object' && engine.cardInstances
    ? engine
    : null;
  if (!eng) return false;
  return getBounceableDeepseaCreatures(eng, playerIdx).length > 0;
}

/**
 * Bild des Deepsea-Tauschs (Spielgestalter 2.1.2027: die Deepseas sind EIN Organismus, der sich ausbreitet und Gestalten annimmt): die Figur zerfließt zu einem Schleim, aus dem die nächste Gestalt
 * aufsteht (app-fx-156). `phase`: 'ab' (Platz wird leer) · 'halten' (Tausch bezahlt, die neue Gestalt folgt nach dem Reaktionsfenster) · 'auf' (sie landet) · 'tausch' (beides) · 'weg' (sie kommt nicht).
 */
function schleimBild(engine, owner, heroIdx, zoneSlot, phase) {
  engine._broadcastEvent('play_zone_animation', { type: 'deepsea_ooze', owner, heroIdx, zoneSlot, phase });
}

// ─── Return a Support-Zone Creature to its owner's hand ───

/**
 * Remove a Creature CardInstance from its Support Zone and push its name
 * back to the owner's hand. Fires onCardLeaveZone and the custom hook
 * `onCardsReturnedToHand`. The instance is untracked because the hand
 * holds card NAMES, not instances — the next time the card is played or
 * placed, a fresh instance is created.
 *
 * @param {object} [opts] - { animationType } ueberschreibt das Bild
 *   der Ruecknahme (Standard: `deep_sea_bubbles`); `schleim` (true | 'halten') = Deepsea-Effekt: die Figur zerfließt (`schleimBild`); `flugStil` setzt den Client-Flugstil des Rueckflugs.
 * @returns {Promise<{ returned: boolean, aufHand?: boolean }>} `aufHand` = sie kam wirklich auf die Hand (false: gelöscht statt zurückgegeben — Ankhota, Bottomless Sand Hole, Vampire on Fire —
 *   oder ein Token): daran hängt „If you do, …".
 */
async function returnSupportCreatureToHand(engine, inst, sourceName, opts = {}) {
  if (!inst || inst.zone !== 'support' || inst._deathResolved || !engine.cardInstances.includes(inst)) return { returned: false };   // inzwischen vom Brett (ausgetragen oder gerade besiegt, ihre Karte liegt schon im Stapel): kein zweites Mal
  engine.leiheBeenden?.(inst);   // mitten in einem geliehenen Effekt (Singing …): sie geht auf die Hand ihres Kontrolleurs, nicht des Nutzers
  const gs = engine.gs;
  // Styx 28.9.: geliehene Helden der Gegenspalte. Eine ueber einen
  // uebernommenen Helden beschworene Kreatur steht physisch auf
  // `inst.owner`, gehoert aber ihrem Beschwoerer (`crossSideControlled`)
  // — die Hand ist seine, das Brett bleibt `seite`. Ohne Marke wie bisher.
  // W66d: Brettseite über `physicalSide` (Plant Golem: `owner` = Beschwörer, liegt aber auf dem Brett des Gegners = `controller`; `inst.owner` zeigte hier auf
  // das falsche Brett → der Name blieb als Geister-Eintrag in der Support Zone des Gegners stehen).
  const seite = engine.physicalSide(inst);
  // W64c (Al 23.10.2026: „Bounce geht an den AKTUELLEN KONTROLLEUR“): eine Kreatur, die vom Brett auf die Hand zurückgeht, landet in der HAND ihres
  // Kontrolleurs (`kontrolleurVon`) — auch eine gestohlene/übernommene (Charme, Hunting, Dark Gear, Diplomacy …). Die HERKUNFT bleibt: die Karte trägt
  // weiter ihren permanenten Besitzer (Platzmarke, unten `originalOwner`), ihr späterer Austritt aus der Hand (Abwerfen, Löschen, Spielen, Mischen,
  // Mulligan) geht in die STAPEL des Besitzers. `opts.toPlayer` bleibt für Texte mit ausdrücklichem Empfänger („… to YOUR hand" an einen anderen Spieler).
  // (W63c hatte hier „Hand des Besitzers" eingeführt — durch die Entscheidung vom 23.10. zurückgenommen.)
  const ownerIdx = Number.isInteger(opts.toPlayer) ? opts.toPlayer : engine.kontrolleurVon(inst);
  const ps = gs.players[ownerIdx];
  if (!ps) return { returned: false };
  // Hand-Sperre („cannot draw or add cards to your hand"): die Kreatur bleibt stehen — die eine Sicherung für jeden Weg Brett→Hand; das Angebot fragt schon vorher (`handZugangGesperrt`).
  if (!opts.kosten && !opts.isSacrifice && engine.handZugangGesperrt(ownerIdx)) {
    engine.log('bounce_blocked', { card: inst.name, by: sourceName, reason: 'hand lock' });
    return { returned: false };
  }
  const bps = gs.players[seite] || ps;

  const heroIdx = inst.heroIdx;
  const slotIdx = inst.zoneSlot;
  const cardName = inst.name;

  // Bounce animation plays FIRST, even on Cardinal-immune targets —
  // visual feedback that the bounce attempted to hit. The actual
  // board-state change is gated below.
  // v966: Der Ruecknahme-Weg ist laengst nicht mehr nur Deepsea —
  // `opts.animationType` laesst fremde Karten ihr eigenes Bild setzen
  // (Moonlight Butterfly steigt ins Mondlicht statt in Blasen). Ohne
  // Angabe bleibt alles wie bisher.
  // `opts.schleim` (Deepsea-Effekte): statt der Blasen zerfließt die Figur zum Schleim, und zwar erst, wenn sie wirklich geht (unten, vor dem Kartenflug).
  if (!opts.schleim) engine._broadcastEvent('play_zone_animation', {
    type: opts.animationType || 'deep_sea_bubbles', owner: seite, heroIdx, zoneSlot: slotIdx,
  });

  // Cardinal Beast immunity is the engine's absolute "this card cannot
  // be affected by anything" shield — already honoured for damage,
  // destroy, move, buff add/remove, and status application. Bouncing
  // a creature to hand is a board-state change of the same severity,
  // so the shield applies here too. Golden Wings also sets this flag.
  // We play the bounce animation above first (so the player sees the
  // attempt hit and fizzle), then bail BEFORE the actual pile-transfer
  // animation and state mutation. Name-based fallback (shared with the
  // engine's damage-path check) catches summon paths where the
  // counter stamp got skipped.
  const { cardinalNameImmun } = require('./_cardinal-shared');
  // W17b: Golden Wings trägt jetzt `_gwImmune` (nur gegen Quellen anderer Spieler; `opts.sourceOwner`, ohne = geschützt).
  if (inst.counters?._cardinalImmune || engine.kreaturGegnerEffektImmun(inst, opts.sourceOwner) || cardinalNameImmun(engine, inst)) {
    engine.log('cardinal_immune_block', {
      card: inst.name, by: sourceName, action: 'return_to_hand',
    });
    return { returned: false };
  }

  // ★ W71b (Al, 25.10.2026 — Cool Rescuer Monia reagiert auf JEDEN Effekt auf Kreaturen): „Zurück auf die Hand" durch eine Karte (Racket Arrow, Chasing the Legend, Deepsea
  // Encounter, Divine Gift of the Deepsea …) ist ein Effekt auf die Kreatur → Schutzfenster `beforeCreatureAffected` ('move', Feinart 'bounce'), NACH der Immunität, VOR der
  // ersten Änderung. Kein Fenster: das eigene Opfer/Tribut als Kosten (`opts.kosten` / `isSacrifice`, z. B. Dark Deepsea God) und Rückgabe der Kreatur durch ihren eigenen Text
  // (`opts.selbst`, Wendy, Moonlight Butterfly, Creepy Villager). Wird der Effekt negiert, bleibt die Kreatur stehen (`{ returned: false, negated: true }`).
  // B2/E9: Cosmic Malfunction — „moved from your side of the board to anywhere else by an opponent's card or effect" gilt auch fürs Zurücknehmen auf die Hand (Racket Arrow, Bounce Trap, Deepsea-Karten …).
  // Wie im Zerstörungsweg (`actionDestroyCard`) vor dem Schutzfenster darunter; der Helfer prüft Cosmic-Depths-Kreatur, Fremdquelle und Erste-Runden-Schutz selbst. Nicht bei Kosten/Opfer/eigenem Text.
  // Defending the Gate / Cool Birthday Girl Monia („cards in your Support Zones would be affected by an opponent's card"): vor allen Creature-Fenstern, wie in `engine.darfVomBrett`.
  if (typeof opts.sourceOwner === 'number' && !opts.kosten && !opts.isSacrifice && !opts.selbst && await engine.supportKarteGeschuetzt(inst, sourceName, opts.sourceOwner)) return { returned: false, negated: true };
  if (typeof opts.sourceOwner === 'number' && !opts.kosten && !opts.isSacrifice && !opts.selbst
      && await engine._checkCdMovementHandReactions(inst, { name: sourceName, owner: opts.sourceOwner }, 'move')) {
    engine.log('bounce_blocked', { card: inst.name, by: sourceName, reason: 'cosmic-malfunction' });
    return { returned: false, negated: true };
  }
  if (!opts.kosten && !opts.isSacrifice && !opts.selbst && !opts._skipAffectedWindow) {
    const _erlaubt = await engine.kreaturBetroffen(inst, 'move', { name: sourceName || '', ...(typeof opts.sourceOwner === 'number' ? { owner: opts.sourceOwner } : {}) },
      { sourceOwner: opts.sourceOwner, detail: 'bounce' });
    if (!_erlaubt) {
      engine.log('bounce_blocked', { card: inst.name, by: sourceName, reason: 'creature protection' });
      return { returned: false, negated: true };
    }
  }

  // Pile-transfer animation needs the SOURCE slot coordinates (to anchor
  // the flying card on the creature's current Support Zone) and the
  // DESTINATION index (the hand slot it's about to occupy — end of hand
  // after the push below). Client queries DOM via these locators.
  const toHandIdx = (ps.hand || []).length;
  // Ankhota / Bottomless Sand Hole: „deleted instead" — die Karte fliegt in den GELÖSCHT-Stapel ihres Besitzers (`handZugangSync` bucht sie dort ein), nicht auf die Hand.
  // Vampire on Fire: das Tor VOR dem Flug fragen (die Kreatur steht noch an ihrem Platz); ersetzt, fliegt sie in den Gelöscht-Stapel (Entscheidung gilt für den späteren `handZugangFenster`).
  if (opts.schleim) schleimBild(engine, seite, heroIdx, slotIdx, opts.schleim === true ? 'ab' : opts.schleim);
  const _vampir = !engine.ankhotaLoeschtVomBrett(inst) && !engine.isTokenCard?.(inst) && await engine.zugangVorab(ownerIdx, cardName, { inst, source: sourceName });
  if (_vampir || engine.ankhotaLoeschtVomBrett(inst)) {
    const _bes = engine.kartenBesitzerVon(inst);
    engine._broadcastEvent('play_pile_transfer', {
      owner: _bes, cardName, from: 'support', to: 'deleted',
      ...(seite !== _bes ? { fromOwner: seite, toOwner: _bes } : {}),
      fromHeroIdx: heroIdx, fromSlotIdx: slotIdx,
      ...(opts.flugStil ? { flightStyle: opts.flugStil } : {}),
    });
  } else
  engine._broadcastEvent('play_pile_transfer', {
    owner: ownerIdx, cardName, from: 'support', to: 'hand',
    ...(seite !== ownerIdx ? { fromOwner: seite, toOwner: ownerIdx } : {}),   // Styx 28.9.
    fromHeroIdx: heroIdx, fromSlotIdx: slotIdx,
    toHandIdx,
    ...(opts.flugStil ? { flightStyle: opts.flugStil } : {}),   // Bounce Trap: Flugstil 'schleuder'
  });

  // Remove name from support slot.
  engine.zoneEntnehmen(bps, heroIdx, slotIdx, cardName);   // Engine-direkt: Zonenbuchung über die Engine
  if (typeof engine._zaehleTribut === 'function') engine._zaehleTribut();   // Drowned Remains: Rückgabe als Beschwörungskosten

  // Add to hand.
  if (!ps.hand) ps.hand = [];
  const istToken = engine.tokenAbgang(inst);
  if (!istToken) {   // W5a: Token verschwindet (echte Karte darunter wird gelöscht), kommt nie auf die Hand
    const _besitzer = engine.kartenBesitzerVon(inst);
    // Welle 12: Handindex-Sperren (Lawn Gnome) wandern mit · W64c: bleibt Eigentum des Besitzers (Platzmarke), auch wenn der Kontrolleur nicht der Besitzer ist
    await engine.handZugangFenster(ps, cardName, { vonInst: inst, source: sourceName, quelleSeite: opts.sourceOwner, ...(_vampir ? { flugVorab: true } : {}), ...(_besitzer !== ownerIdx ? { originalOwner: _besitzer } : {}) });
  }

  const aufHand = !istToken && !inst._ankhotaGeloescht;

  engine.log('deepsea_return_to_hand', {
    player: ps.username, card: cardName, by: sourceName,
    heroIdx, slotIdx,
  });

  // Fire the standard leave-zone hook so listeners (Slime Rancher,
  // creature-count watchers, etc.) see it.
  await engine.runHooks('onCardLeaveZone', {
    card: inst, leavingCard: inst, fromZone: 'support',
    fromOwner: seite, fromHeroIdx: heroIdx, fromZoneSlot: slotIdx,   // Styx 28.9.
    toZone: 'hand', toOwner: ownerIdx,
    ...(typeof opts.sourceOwner === 'number' ? { source: { name: sourceName, owner: opts.sourceOwner }, sourceOwner: opts.sourceOwner } : {}),   // Verursacher (`entferntVon`: Shroomasaur, Bluff)
    _skipReactionCheck: true,
  });

  // ★ Welle 10 (Al, R3 / A02-deepsea-16): „1 or more cards" ist EIN Ereignis. Gibt ein Effekt mehrere Kreaturen auf einmal zurück
  // (Dark Deepsea God), sammelt der Aufrufer sie über `opts.batch` und feuert den Hook EINMAL mit `fireReturnedBatch`.
  if (Array.isArray(opts.batch)) {
    opts.batch.push({ ownerIdx, cardName, inst, heroIdx, slotIdx, seite, returnedBy: opts.sourceOwner });
    engine.sync();
    await engine._delay(250);
    return { returned: true, aufHand };
  }

  // Custom hook fired specifically for "cards returned to hand from board"
  // events. Teppes draws a card per firing (up to 5/turn); Siphem adds a
  // Deepsea Counter. The hook is ANY string — engine accepts whatever we
  // fire via runHooks, so no engine edit is required.
  await engine.runHooks('onCardsReturnedToHand', {
    ownerIdx, returnedCards: [cardName], returnedInsts: [inst],
    // Parallel arrays of origin coords — needed by listeners like
    // Blood Moon under the Sea that filter on "returned from THIS
    // hero's support zones". `inst.heroIdx` is still authoritative
    // here (this function never resets the inst before firing the
    // hook), but the explicit field keeps callsites uniform with the
    // bounce-place / deepsea-swap paths where the inst IS reset first.
    fromHeroIdxs: [heroIdx], fromZoneSlots: [slotIdx],
    ...(seite !== ownerIdx ? { fromOwners: [seite] } : {}),   // Styx 28.9.
    ...(typeof opts.sourceOwner === 'number' ? { returnedBy: opts.sourceOwner } : {}),   // WER zurückgibt (Siphem: „whenever YOU return"); fehlt das Feld, war es der Hand-Besitzer selbst
    by: sourceName, _skipReactionCheck: true,
  });

  // Untrack the instance — hand uses names only. `zone` mitnehmen: wer das Objekt noch als Ziel hält (die Attack, zu der Racket Arrow gespielt wurde), darf es nicht mehr auf dem Brett wähnen.
  engine._untrackCard(inst.id);
  inst.zone = 'hand';

  engine.sync();
  await engine._delay(250);
  return { returned: true, aufHand };
}

/**
 * ★ Welle 10 (R3): feuert `onCardsReturnedToHand` EINMAL je Hand-Besitzer für die über `returnSupportCreatureToHand(…, { batch })`
 * gesammelten Rückgaben (parallele Herkunfts-Arrays wie im Einzelweg) und entfernt die Instanzen aus der Verfolgung.
 */
async function fireReturnedBatch(engine, batch, sourceName) {
  if (!Array.isArray(batch) || batch.length === 0) return;
  const owners = [...new Set(batch.map(e => e.ownerIdx))];
  for (const ownerIdx of owners) {
    const es = batch.filter(e => e.ownerIdx === ownerIdx);
    const fromOwners = es.map(e => e.seite);
    await engine.runHooks('onCardsReturnedToHand', {
      ownerIdx, returnedCards: es.map(e => e.cardName), returnedInsts: es.map(e => e.inst),
      fromHeroIdxs: es.map(e => e.heroIdx), fromZoneSlots: es.map(e => e.slotIdx),
      ...(fromOwners.some(o => o !== ownerIdx) ? { fromOwners } : {}),
      ...(typeof es[0].returnedBy === 'number' ? { returnedBy: es[0].returnedBy } : {}),
      by: sourceName, _skipReactionCheck: true,
    });
  }
  for (const e of batch) { engine._untrackCard(e.inst.id); e.inst.zone = 'hand'; }
}

// ─── The signature bounce-place flow ────────

/**
 * Called from every Deepsea Creature's `beforeSummon` hook.
 *
 * Decision tree:
 *   • No bounceable Deepsea → return true (normal summon proceeds).
 *   • 1+ bounceable Deepsea → prompt the player to pick one (or cancel).
 *     On cancel: return false with no consumption → server puts card back
 *     in hand (no Action charged because inherentAction was true).
 *     On pick: bounce the chosen Creature to hand, place this Creature
 *     into the bounced slot, mark ps._placementConsumedByCard so the
 *     server's creature-play path skips summonCreature, return false.
 *
 * Important: we stash the bounced Creature's data on
 * `ctx.card.counters._bouncedFromName` / `_bouncedFromLevel` so the
 * card's own onPlay can read it (Jack O' Lantern draws N cards where
 * N is the bounced level; Monstrosity copies the bounced Creature's
 * on-summon effect).
 *
 * @returns {Promise<boolean>} true = proceed with normal summon; false = consumed or cancelled
 */
/** Infected Squirrel: die Sperre gilt, sobald die eingetauschte Creature liegt — ihr eigener Einsatz-Effekt (Deepsea Bats) beschwört nichts mehr (Entscheidung 201, Spielgestalter 26.12.2026). */
function squirrelSperre(engine, pi, by, bouncedName) {
  const ps = engine.gs.players[pi];
  ps.summonLocked = true;
  engine.log('infected_squirrel_lock', { player: ps.username, by, bouncedFrom: bouncedName });
}

async function tryBouncePlace(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const ps = gs.players[pi];
  const cardName = ctx.cardName;

  // Monstrosity is copying THIS card's "on-summon effect". `tryBouncePlace`
  // is a placement mechanism, not a copyable effect — there's no second
  // physical creature being summoned, so prompting for another bounce
  // target is nonsensical. No-op.
  if (ctx._monstrosityCopy) return true;

  // ★ Der Tausch („You may add a "Deepsea" Creature … to your hand to place this Creature") ist der EIGENE Spielweg der Karte aus der Hand. Beschwört oder platziert sie
  // ein EFFEKT (Garius, Reincarnation, Forceful Revival, Call of the Deepsea, The Cosmic Depths …), kommt sie einfach in dessen Zone: keine Tauschfrage. Die Marken eines
  // gerade laufenden Handspiels (`_requested…Slot`) gehören einer anderen Karte und bleiben unangetastet.
  if (ctx._isNormalSummon !== true) return true;

  // ★ W4b: die Rueckgabe des Bewohners ist schon VOR dem Kettenfenster erfolgt (`payBouncePlace` als `paySummonCost`) —
  // jetzt nur noch landen (oder, ohne Tausch, normal beschwoeren).
  if (ctx._summonKosten) {
    delete ps._requestedBouncePlaceSlot;
    delete ps._requestedNormalSummonSlot;
    return ctx._summonKosten.kind === 'swap' ? await landeNachBounce(ctx, ctx._summonKosten) : true;
  }

  // Capture & clear any explicit occupied-slot bounce request UP-FRONT
  // (the server sets ps._requestedBouncePlaceSlot when the player drops /
  // clicks the hand card directly onto an occupied bounceable slot). When
  // set, the player deliberately targeted an occupied slot — they do NOT
  // want a normal summon. So if the bounce can't be performed below, we
  // ABORT (return false → card stays in hand) rather than falling through
  // to a normal summon, which would relocate the card and — on a full
  // board — fizzle it straight into the discard pile (the reported bug:
  // clicking a bounce target sent the creature to discard).
  const bounceReq = ps._requestedBouncePlaceSlot || null;
  if (ps._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;

  // Player explicitly dropped this Creature into an EMPTY Support Zone
  // (server set `_requestedNormalSummonSlot` in doPlayCreature). They
  // are spending the Action to summon normally, not bounce-swap. Clear
  // the flag and let placeCreature run without prompting for a bounce
  // target.
  //
  // Precedence when BOTH flags are somehow set: the BOUNCE request wins.
  // doPlayCreature sets exactly one flag per play and clears the sibling,
  // so a coexisting normal flag can only be a STALE leftover from a play
  // outside that path — while the bounce request is always freshly set
  // for THIS play. The old "prefer normal-summon" tie-break was exactly
  // Als reported bug: a stale normal flag made an explicit occupied-slot
  // swap fall through to summonCreature, which relocated the creature
  // into a free Support Zone instead of swapping.
  if (ps._requestedNormalSummonSlot) {
    delete ps._requestedNormalSummonSlot;
    if (!bounceReq) return true;
  }

  const bounceable = getBounceableDeepseaCreatures(engine, pi);
  if (bounceable.length === 0) {
    // No bounce target. If the player explicitly aimed at an occupied
    // slot, abort instead of normal-summoning into it. Otherwise this is
    // a plain normal summon (the inherentAction / canBypassLevelReq
    // helpers also return false with no bounceable, so the Action +
    // Summoning Magic were paid normally).
    return bounceReq ? false : true;
  }

  // If the player targeted a specific occupied slot, place into it.
  let chosen = null;
  if (bounceReq) {
    // Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` ist die
    // physische Seite des Zielplatzes (alte Staende ohne Feld: eigene).
    const reqSeite = bounceReq.heroOwner ?? pi;
    chosen = bounceable.find(b => b.heroIdx === bounceReq.heroIdx && b.slotIdx === bounceReq.slotIdx
      && b.heroOwner === reqSeite) || null;
    // If the request no longer matches (creature moved / bounced), fall
    // back to the prompt path below.
  }

  if (!chosen) {
    // Build zone-pick options (one per bounceable Creature).
    // Styx 28.9.: geliehene Helden der Gegenspalte — Held und Platz
    // liegen auf `b.heroOwner`; `owner` nur, wenn es nicht die eigene ist.
    const zones = bounceable.map(b => {
      const hero = gs.players[b.heroOwner]?.heroes?.[b.heroIdx];
      return {
        heroIdx: b.heroIdx,
        slotIdx: b.slotIdx,
        ...(b.heroOwner !== pi ? { owner: b.heroOwner } : {}),
        label: `${hero?.name || 'Hero'} — ${b.cardName} (Slot ${b.slotIdx + 1})`,
      };
    });

    const picked = await ctx.promptZonePick(zones, {
      title: cardName,
      description: `Bounce a Deepsea Creature to place ${cardName} into its Support Zone?`,
      confirmLabel: '🌊 Bounce & Place',
      cancellable: true,
      // Es wird eine KARTE gewaehlt, nicht ein Platz: ein Klick auf den Helden
      // darf nicht stillschweigend dessen linkeste waehlen (s. promptZonePick).
      heroShortcut: false,
    });

    if (!picked) {
      // Player cancelled — card goes back to hand (server does that because
      // we return false and don't set _placementConsumedByCard).
      return false;
    }

    chosen = bounceable.find(b => b.heroIdx === picked.heroIdx && b.slotIdx === picked.slotIdx
      && b.heroOwner === (picked.owner ?? pi));   // Styx 28.9.
    if (!chosen) return false;
  }

  // Capture the bounced Creature's identity BEFORE returning it — some
  // on-summon effects need the bounced data (Jack O' Lantern, Monstrosity).
  const bouncedName = chosen.cardName;
  const bouncedInst = chosen.inst;
  const bouncedHeroIdx = chosen.heroIdx;
  const bouncedSlotIdx = chosen.slotIdx;
  // Styx 28.9.: geliehene Helden der Gegenspalte. `seite` = physische
  // Seite des Platzes (Brett), `ps` bleibt die des Beschwoerers (Hand).
  const seite = chosen.heroOwner ?? pi;
  const fps = gs.players[seite];
  const cardDB = engine._getCardDB();
  const bouncedLevel = engine.kreaturLevelJetzt(bouncedInst);   // aktuelles Level der getauschten Creature

  // Infected Squirrel clause: its card text permits same-turn bouncing
  // in exchange for summon-locking the player for the rest of the
  // turn. Flag the lock now (applied as soon as the incoming Creature
  // has landed, before its on-summon effect: `squirrelSperre`). The flag is consumed by the standard
  // ps.summonLocked gate in the server's creature-play handler.
  const lockSummonsAfter =
    !!loadCardEffect(bouncedName)?.locksSummonsWhenBouncedSameTurn &&
    (bouncedInst.turnPlayed || 0) >= (gs.turn || 0);

  // ════════════════════════════════════════════
  //  ATOMIC STATE MUTATION:
  //  The swap looks instant to the player — the new Creature appears
  //  in the Support Zone and disappears from the hand at the same
  //  moment, while the old Creature simultaneously enters the hand
  //  (animating in from the vacated slot). To achieve that, we do ALL
  //  state changes BEFORE the first engine.sync() and broadcast the
  //  pile-transfer animation in the same batch. Hooks fire after the
  //  sync so their side-effects (Teppes draw, Siphem counter, Blood
  //  Moon retrigger) ship in a second sync once the visual swap has
  //  already landed on-screen.
  // ════════════════════════════════════════════

  // (A) Remove bounced Creature's name from the support slot.
  // Vampire on Fire: das Hand-Zugangs-Tor VOR der ersten Zustandsänderung fragen (die gebouncte Kreatur steht noch sichtbar an ihrem Platz); ein Ersatz gilt für den späteren `handZugangFenster`.
  if (!engine.isTokenCard?.(bouncedInst)) await engine.zugangVorab(pi, bouncedName, { inst: bouncedInst, wirkung: `tausch:${bouncedInst.id}` });
  engine.zoneEntnehmen(fps, bouncedHeroIdx, bouncedSlotIdx, bouncedName);   // Engine-direkt: Zonenbuchung über die Engine

  // (B) Place the new Creature's NAME into the same slot AND track a
  //     fresh CardInstance for it so engine.sync() ships both changes
  //     in one broadcast. Directly mutate state (rather than calling
  //     placeCreature) so we control ordering vs. hand updates.
  engine.zoneEinsetzen(fps, bouncedHeroIdx, bouncedSlotIdx, cardName, { ersetzen: true });
  const newInst = engine._trackCard(cardName, seite, 'support', bouncedHeroIdx, bouncedSlotIdx);
  newInst.counters = newInst.counters || {};
  // Styx 28.9.: geliehene Helden der Gegenspalte — die Kreatur steht
  // beim Gegner, gehoert aber dem Beschwoerer (wie `actionPlaceCreature`
  // mit `heldSeite`).
  if (seite !== pi) engine.markiereSeitenfremd(newInst, pi);
  newInst.counters.isPlacement = 1;
  engine.zaehleBeschwoerung(pi, cardName);   // Welle 10 (Q47): Platzierung zaehlt als Beschwoerung
  newInst.turnPlayed = gs.turn || 0;
  newInst.counters._bouncedFromName = bouncedName;
  newInst.counters._bouncedFromLevel = bouncedLevel;
  // The freshly swapped-in Creature must NEVER inherit any
  // incapacitation status from the bounced Creature (e.g. bouncing a
  // Necromancy-summoned negated Pirate to swap in a fresh Mummy must
  // leave the Mummy fully active). _trackCard returns a clean inst,
  // but we strip these counters explicitly so no future buff-transfer
  // refactor or shared-state accident can leak status across a swap.
  clearSwapInheritedStatus(newInst);

  // (C) Die gespielte Kopie verlässt die Hand JETZT (ihr Platz ist der Startpunkt des Flugs); in einer Sofortaktion hat der Aufrufer sie schon entnommen.
  const newCardFromHandIdx = engine.gespielteCreatureVonDerHand(pi, cardName);

  // (D) Push the bounced Creature's NAME onto the hand.
  if (!ps.hand) ps.hand = [];
  const toHandIdx = ps.hand.length;
  if (!engine.tokenAbgang(bouncedInst)) await engine.handZugangFenster(ps, bouncedName, { von: 'brett', vonInst: bouncedInst, wirkung: `tausch:${bouncedInst.id}`, ...(engine.kartenBesitzerVon(bouncedInst) !== pi ? { originalOwner: engine.kartenBesitzerVon(bouncedInst) } : {}) });   // W64c: Hand des Kontrolleurs, Herkunft (Besitzer) bleibt   // W5a: Token verschwindet (echte Karte darunter wird gelöscht), kommt nie auf die Hand

  // (E) Broadcast BOTH pile-transfer animations BEFORE the first sync
  //     so the client sees the "flying cards" events and the new state
  //     (support updated + hand updated) in one frame. The two cards
  //     visually CROSS — bounced creature flies support→hand at the
  //     same moment the new creature flies hand→support. The landing
  //     hand slot is hidden via `bounceReturnHidden`; the landing
  //     support slot is hidden via `bounceOutgoingHidden`. In the slot
  //     the old shape melts into ooze and the new one rises from it (`schleimBild`).
  // Styx 28.9.: geliehene Helden der Gegenspalte — Hand bleibt `pi`,
  // das Brett ist `seite` (fromOwner/toOwner nur bei fremder Seite).
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: bouncedName, from: 'support', to: 'hand',
    ...(seite !== pi ? { fromOwner: seite, toOwner: pi } : {}),
    fromHeroIdx: bouncedHeroIdx, fromSlotIdx: bouncedSlotIdx,
    toHandIdx,
  });
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName, from: 'hand', to: 'support',
    fromHandIdx: newCardFromHandIdx,
    toHeroIdx: bouncedHeroIdx, toSlotIdx: bouncedSlotIdx,
    ...(seite !== pi ? { fromOwner: pi, toOwner: seite } : {}),
  });
  schleimBild(engine, seite, bouncedHeroIdx, bouncedSlotIdx, 'tausch');
  engine._broadcastEvent('summon_effect', {
    owner: seite, heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlotIdx, cardName,
  });

  // (F) Signal the server before sync so state sent to clients
  //     reflects the atomic swap.
  ps._placementConsumedByCard = cardName;

  engine.log('placement', {
    card: cardName, by: `${cardName} (Bounce-Place)`, from: 'external',
    heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlotIdx,
  });
  engine.log('deepsea_return_to_hand', {
    player: ps.username, card: bouncedName, by: `${cardName} (Bounce-Place)`,
    heroIdx: bouncedHeroIdx, slotIdx: bouncedSlotIdx,
  });

  // (G) Single sync — every state change lands on the client in one
  //     frame. Sequence after this point is hook invocations that may
  //     mutate state further; each hook's own engine.sync() (or ours
  //     at the end) ships those follow-ups.
  engine.sync();

  // ════════════════════════════════════════════
  //  POST-SYNC HOOKS:
  //  Update the bounced instance's zone metadata so onCardLeaveZone
  //  listeners see it as "now in hand" rather than "still in support",
  //  then untrack it (hand uses names, not CardInstances).
  // ════════════════════════════════════════════
  // Erst der Abgang (die Kreatur steht für ihre eigenen „leaves the board"-Effekte noch auf ihrem Platz), dann ist sie auf der Hand.
  await engine.runHooks('onCardLeaveZone', {
    card: bouncedInst, leavingCard: bouncedInst, fromZone: 'support',
    fromOwner: seite, fromHeroIdx: bouncedHeroIdx, fromZoneSlot: bouncedSlotIdx,   // Styx 28.9.
    toZone: 'hand', toOwner: pi,
    source: { name: cardName, owner: pi }, sourceOwner: pi,   // Verursacher (`entferntVon`)
    _skipReactionCheck: true,
  });
  bouncedInst.zone = 'hand';
  bouncedInst.heroIdx = -1;
  bouncedInst.zoneSlot = -1;
  await engine.runHooks('onCardsReturnedToHand', {
    ownerIdx: pi, returnedCards: [bouncedName], returnedInsts: [bouncedInst],
    fromHeroIdxs: [bouncedHeroIdx], fromZoneSlots: [bouncedSlotIdx],
    ...(seite !== pi ? { fromOwners: [seite] } : {}),   // Styx 28.9.
    by: `${cardName} (Bounce-Place)`, _skipReactionCheck: true,
  });
  engine._untrackCard(bouncedInst.id);

  // New Creature's on-summon hooks fire now. Delayed until after the
  // visual swap so animations / damage numbers from the on-summon
  // effect render on top of an already-placed creature. The
  // `_bypassDeadHeroFilter` flag is required when the bounce-place
  // landed in a DEAD Hero's zone — runHooks normally filters out
  // listeners attached to dead heroes (`c.heroIdx`'s hero.hp <= 0),
  // which would swallow the new Creature's own onPlay. Deepsea swap
  // explicitly supports placing into dead-hero zones, so the on-summon
  // effect MUST still fire.
  if (lockSummonsAfter) squirrelSperre(engine, pi, cardName, bouncedName);
  const bouncedHero = gs.players[seite]?.heroes?.[bouncedHeroIdx];   // Styx 28.9.
  const landedOnDeadHero = !bouncedHero?.name || bouncedHero.hp <= 0;
  await engine.runHooks('onPlay', {
    _onlyCard: newInst, playedCard: newInst, cardName,
    zone: 'support', heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlotIdx,
    _skipReactionCheck: true,
    _bypassDeadHeroFilter: landedOnDeadHero,
    // Quellen-Marker für die On-Summon-Trigger-Metrik (der Recorder
    // trennt damit Tausch-Wiedereintritte von normalen Beschwörungen).
    // Rein diagnostisch, keine Regelwirkung.
    _viaBouncePlace: true,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: newInst, toZone: 'support', toHeroIdx: bouncedHeroIdx,
    _bypassDeadHeroFilter: landedOnDeadHero,
  });

  engine.sync();
  return false;
}

// ─── W4b: Tausch-Kosten vor dem Reaktionsfenster ─────────

/**
 * ★ W4b (Al, Welle 4): DIE RUECKGABE DES BEWOHNERS IST DER KOSTENPUNKT des Deepsea-Tausches („You may add a Deepsea Creature …
 * to your hand to place this Creature into the same Support Zone"). Als `paySummonCost` (`tryBouncePlace.paySummonCost`, die
 * Engine findet den Haken an der `beforeSummon`-Funktion) laeuft sie VOR dem Kettenfenster: Wahl des Bewohners, Rueckgabe auf
 * die Hand, `onCardLeaveZone`/`onCardsReturnedToHand`; der frei gewordene Platz bleibt gehalten (`haltePlatzFuerTausch`).
 * Wird die Beschwoerung danach komplett negiert (Off Duty …), landet der urspruengliche Bewohner auf der Hand und die neue
 * Kreatur ist negiert (Al: „das urspruengliche auf der Hand landen und das neue negiert"). `tryBouncePlace` (nach dem Fenster)
 * ruft dann `landeNachBounce`. Rueckgabe: `{ kind: 'none' }` (normale Beschwoerung, kein Tausch), `{ kind: 'swap', … }` oder
 * `false` (abgebrochen / Tausch angefordert, aber unmoeglich: nichts bezahlt, Karte bleibt auf der Hand).
 */
async function payBouncePlace(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const ps = gs.players[pi];
  const cardName = ctx.cardName;
  if (ctx._monstrosityCopy || ctx._isSwap || ctx._isNormalSummon !== true) return { kind: 'none' };   // Effektbeschwörung: kein Tausch (s. `tryBouncePlace`)

  // Marken bleiben stehen: `tryBouncePlace` raeumt sie nach dem Fenster ab.
  const bounceReq = ps._requestedBouncePlaceSlot || null;
  if (ps._requestedNormalSummonSlot && !bounceReq) return { kind: 'none' };

  const bounceable = getBounceableDeepseaCreatures(engine, pi);
  if (bounceable.length === 0) return bounceReq ? false : { kind: 'none' };

  let chosen = null;
  if (bounceReq) {
    const reqSeite = bounceReq.heroOwner ?? pi;
    chosen = bounceable.find(b => b.heroIdx === bounceReq.heroIdx && b.slotIdx === bounceReq.slotIdx
      && b.heroOwner === reqSeite) || null;
  }
  if (!chosen) {
    const zones = bounceable.map(b => {
      const hero = gs.players[b.heroOwner]?.heroes?.[b.heroIdx];
      return {
        heroIdx: b.heroIdx,
        slotIdx: b.slotIdx,
        ...(b.heroOwner !== pi ? { owner: b.heroOwner } : {}),
        label: `${hero?.name || 'Hero'} — ${b.cardName} (Slot ${b.slotIdx + 1})`,
      };
    });
    const picked = await ctx.promptZonePick(zones, {
      title: cardName,
      description: `Bounce a Deepsea Creature to place ${cardName} into its Support Zone?`,
      confirmLabel: '🌊 Bounce & Place',
      cancellable: true,
      heroShortcut: false,
    });
    if (!picked) return false;
    chosen = bounceable.find(b => b.heroIdx === picked.heroIdx && b.slotIdx === picked.slotIdx
      && b.heroOwner === (picked.owner ?? pi));
    if (!chosen) return false;
  }

  const bouncedName = chosen.cardName;
  const bouncedInst = chosen.inst;
  const heroIdx = chosen.heroIdx;
  const slotIdx = chosen.slotIdx;
  const seite = chosen.heroOwner ?? pi;
  const fps = gs.players[seite];
  const bouncedLevel = engine.kreaturLevelJetzt(bouncedInst);   // aktuelles Level der getauschten Creature
  const lockSummonsAfter =
    !!loadCardEffect(bouncedName)?.locksSummonsWhenBouncedSameTurn &&
    (bouncedInst.turnPlayed || 0) >= (gs.turn || 0);
  engine.haltePlatzFuerTausch(seite, heroIdx, slotIdx);
  engine._zaehleTribut();   // Drowned Remains: „… by sacrificing or returning one or more Creatures to their hand" — der Tausch zahlt mit einer Rückgabe

  // (A) Bewohner aus dem Platz, (D) seinen Namen auf die Hand.
  // Vampire on Fire: das Hand-Zugangs-Tor VOR der ersten Zustandsänderung fragen (die gebouncte Kreatur steht noch sichtbar an ihrem Platz); ein Ersatz gilt für den späteren `handZugangFenster`.
  if (!engine.isTokenCard?.(bouncedInst)) await engine.zugangVorab(pi, bouncedName, { inst: bouncedInst, wirkung: `tausch:${bouncedInst.id}` });
  engine.zoneEntnehmen(fps, heroIdx, slotIdx, bouncedName);   // Engine-direkt: Zonenbuchung über die Engine
  if (!ps.hand) ps.hand = [];
  const toHandIdx = ps.hand.length;
  if (!engine.tokenAbgang(bouncedInst)) await engine.handZugangFenster(ps, bouncedName, { von: 'brett', vonInst: bouncedInst, wirkung: `tausch:${bouncedInst.id}`, ...(engine.kartenBesitzerVon(bouncedInst) !== pi ? { originalOwner: engine.kartenBesitzerVon(bouncedInst) } : {}) });   // W64c: Hand des Kontrolleurs, Herkunft (Besitzer) bleibt   // W5a: Token verschwindet (echte Karte darunter wird gelöscht), kommt nie auf die Hand
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: bouncedName, from: 'support', to: 'hand',
    ...(seite !== pi ? { fromOwner: seite, toOwner: pi } : {}),
    fromHeroIdx: heroIdx, fromSlotIdx: slotIdx,
    toHandIdx,
  });
  schleimBild(engine, seite, heroIdx, slotIdx, 'halten');   // die neue Gestalt steht erst nach dem Reaktionsfenster daraus auf
  engine.log('deepsea_return_to_hand', {
    player: ps.username, card: bouncedName, by: `${cardName} (Bounce-Place)`,
    heroIdx, slotIdx,
  });
  engine.sync();

  // Erst der Abgang (die Kreatur steht für ihre eigenen „leaves the board"-Effekte noch auf ihrem Platz), dann ist sie auf der Hand.
  await engine.runHooks('onCardLeaveZone', {
    card: bouncedInst, leavingCard: bouncedInst, fromZone: 'support',
    fromOwner: seite, fromHeroIdx: heroIdx, fromZoneSlot: slotIdx,
    toZone: 'hand', toOwner: pi,
    source: { name: cardName, owner: pi }, sourceOwner: pi,   // Verursacher (`entferntVon`)
    _skipReactionCheck: true,
  });
  bouncedInst.zone = 'hand';
  bouncedInst.heroIdx = -1;
  bouncedInst.zoneSlot = -1;
  await engine.runHooks('onCardsReturnedToHand', {
    ownerIdx: pi, returnedCards: [bouncedName], returnedInsts: [bouncedInst],
    fromHeroIdxs: [heroIdx], fromZoneSlots: [slotIdx],
    ...(seite !== pi ? { fromOwners: [seite] } : {}),
    by: `${cardName} (Bounce-Place)`, _skipReactionCheck: true,
  });
  engine._untrackCard(bouncedInst.id);
  return { kind: 'swap', heroIdx, slotIdx, seite, bouncedName, bouncedLevel, lockSummonsAfter };
}

/** W4b: Landung der neuen Deepsea-Kreatur nach dem Kettenfenster in den (gehaltenen) Platz des zurueckgegebenen Bewohners. `false` = Abbruch (die Rueckgabe bleibt bezahlt, die Karte bleibt auf der Hand). */
async function landeNachBounce(ctx, data) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const ps = gs.players[pi];
  const cardName = ctx.cardName;
  const { heroIdx, seite, bouncedName, bouncedLevel, lockSummonsAfter } = data;
  const fps = gs.players[seite];
  // Im Fenster belegt worden: das Platzieren entfällt („into the same Support Zone", Spielgestalter 25.12.2026). ★ Al 18.12.2026 (Alice-Teilung): hält der gehaltene Platz
  // nur GLEICHNAMIGE Creatures, ist er Landeplatz — und die Karte stapelt sich dort (`zoneEintragen`).
  const slotIdx = require('./_alice-shared').ausweichPlatz(engine, seite, heroIdx, data.slotIdx, cardName, pi, true);
  if (slotIdx < 0) { schleimBild(engine, seite, heroIdx, data.slotIdx, 'weg'); if (lockSummonsAfter) ps.summonLocked = true; return false; }

  // (B) neue Kreatur in den Platz, frische Instanz.
  engine.zoneEintragen(seite, heroIdx, slotIdx, cardName, pi);
  const newInst = engine._trackCard(cardName, seite, 'support', heroIdx, slotIdx);
  newInst.counters = newInst.counters || {};
  if (seite !== pi) engine.markiereSeitenfremd(newInst, pi);
  newInst.counters.isPlacement = 1;
  engine.zaehleBeschwoerung(pi, cardName);   // Welle 10 (Q47): Platzierung zaehlt als Beschwoerung
  newInst.turnPlayed = gs.turn || 0;
  newInst.counters._bouncedFromName = bouncedName;
  newInst.counters._bouncedFromLevel = bouncedLevel;
  clearSwapInheritedStatus(newInst);

  // (C) Entnahme der gespielten Kopie aus der Hand (die zurueckgegebene Karte liegt am Ende).
  const newCardFromHandIdx = engine.gespielteCreatureVonDerHand(pi, cardName);
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName, from: 'hand', to: 'support',
    fromHandIdx: newCardFromHandIdx,
    toHeroIdx: heroIdx, toSlotIdx: slotIdx,
    ...(seite !== pi ? { fromOwner: pi, toOwner: seite } : {}),
  });
  schleimBild(engine, seite, heroIdx, slotIdx, 'auf');
  engine._broadcastEvent('summon_effect', {
    owner: seite, heroIdx, zoneSlot: slotIdx, cardName,
  });
  ps._placementConsumedByCard = cardName;
  engine.log('placement', {
    card: cardName, by: `${cardName} (Bounce-Place)`, from: 'external',
    heroIdx, zoneSlot: slotIdx,
  });
  engine.sync();

  if (lockSummonsAfter) squirrelSperre(engine, pi, cardName, bouncedName);
  const bouncedHero = gs.players[seite]?.heroes?.[heroIdx];
  const landedOnDeadHero = !bouncedHero?.name || bouncedHero.hp <= 0;
  await engine.runHooks('onPlay', {
    _onlyCard: newInst, playedCard: newInst, cardName,
    zone: 'support', heroIdx, zoneSlot: slotIdx,
    _skipReactionCheck: true,
    _bypassDeadHeroFilter: landedOnDeadHero,
    _viaBouncePlace: true,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: newInst, toZone: 'support', toHeroIdx: heroIdx,
    _bypassDeadHeroFilter: landedOnDeadHero,
  });
  engine.sync();
  return false;   // wie der alte Tausch: Platzierung ist erledigt (`_placementConsumedByCard`), der Server platziert nicht selbst
}

// ─── Deepsea Counters (Siphem) ──────────────

/** Add N Deepsea Counters to a hero (stored directly on the hero object). */
function addDeepseaCounters(hero, n = 1) {
  if (!hero) return;
  hero.deepseaCounters = (hero.deepseaCounters || 0) + n;
}

/** Clear all Deepsea Counters on a hero (used at end of Siphem's turn). */
function clearDeepseaCounters(hero) {
  if (!hero) return;
  delete hero.deepseaCounters;
}

// ─── Inherent / level-bypass drivers ────────
//
// These two helpers are re-exported so each Deepsea Creature module can
// use them as its `inherentAction` and `canBypassLevelReq` values without
// having to duplicate the "is there a bounceable?" check.

function inherentActionIfBounceable(gs, pi, heroIdx, engine, opts) {
  // Deepsea's "free Action" clause is the BOUNCE-PLACE path: replace one
  // of your own bounceable Deepsea Creatures. Plain summons to an empty
  // Support Zone still cost an Action even when the player happens to
  // also have a bounceable Creature on the board. `opts.zoneSlot` is the
  // drop target; an empty slot here means the player is doing a normal
  // summon, not a bounce-place — so this is NOT inherent.
  if (opts && opts.zoneSlot != null) {
    // Styx 28.9.: geliehene Helden der Gegenspalte — die Seite des
    // Zielplatzes, falls der Aufrufer sie mitgibt (sonst die eigene).
    const seite = opts.heroOwner ?? opts.heldSeite ?? opts.charmedOwner ?? pi;
    const slot = (gs.players?.[seite]?.supportZones?.[heroIdx] || [])[opts.zoneSlot] || [];
    if (slot.length === 0) return false;
  }
  return getBounceableDeepseaCreatures(engine, pi).length > 0;
}

// ★ Spielgestalter 14.12.2026 („Nur Effekte, die ausdrücklich 'place' sagen, gelten NICHT als verbrauchte Action"): der Tauschplatz ist ein PLACE, keine Aktion —
// kein Eintrag in der Aktionsfolge (verschwendet die zweite Aktion nicht), keine Mission-Ladung, keine Duigno-/Mission-Sperre, nimmt nicht die Hauptaktion
// (`engine.inherentIstPlatzieren`, `doPlayCreature`).
inherentActionIfBounceable.platzieren = true;

function canBypassLevelReqIfBounceable(gs, pi, heroIdx, cardData, engine) {
  if (engine?._leererPlatz) return false;   // Ziel ist eine leere Zone: eine gewöhnliche Beschwörung, kein Tausch
  return getBounceableDeepseaCreatures(engine, pi).length > 0;
}
// Die Ausnahme gilt nur auf dem Platz eines Bewohners („into the same Support Zone"); in eine leere Zone beschwört wie immer nur ein handlungsfähiger Hero mit der Stufe (`engine._nurTauschplatz`).
canBypassLevelReqIfBounceable.nurTauschplatz = true;

/**
 * Free-zone bypass: a Deepsea Creature should be listed as playable on
 * ANY of your own Heroes whenever at least one bounceable Deepsea exists,
 * even if every Support Zone on that Hero is occupied (because the place-
 * ment slot is dictated by the bounced Creature, not by the Hero chosen
 * in the drag). Consulted from engine.getHeroPlayableCards.
 */
function canBypassFreeZoneIfBounceable(gs, pi, heroIdx, cardData, engine) {
  if (engine?._leererPlatz) return false;
  return getBounceableDeepseaCreatures(engine, pi).length > 0;
}

/**
 * Direct drop gate: when the drag target is an occupied Support slot,
 * the server consults this predicate to decide whether the drop is a
 * legal "swap onto this Creature" gesture. A slot qualifies iff the
 * current occupant IS a bounceable Deepsea Creature for this player.
 */
function canPlaceOnOccupiedSlotIfBounceable(gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) {
  if (!engine) return false;
  // `heroOwner` = physische Seite des Zielplatzes (Kontrolle der KREATUR genügt).
  // "Not summoned this turn" / Infected-Squirrel-Ausnahme / Kontrolle —
  // alles in `_bounceableAt` (dieselbe Pruefung wie die Aufzaehlung).
  return !!_bounceableAt(engine, pi, heroOwner, heroIdx, slotIdx);
}
canPlaceOnOccupiedSlotIfBounceable.heldenUnabhaengig = true;   // `validateActionPlay`: weder Kontrolle noch Stufe des Heroes dieses Platzes zählt

/**
 * Client highlight data: return the list of occupied Support slots on
 * the player's side that qualify as direct bounce-place drop targets.
 * The server serializes this into gameState.bouncePlacementTargets per
 * hand card so the client can light up the Bats-slot (or whichever)
 * when the player starts dragging a Deepsea Creature.
 */
function getBouncePlacementTargetsList(gs, pi, engine) {
  if (!engine) return [];
  // Styx 28.9.: geliehene Helden der Gegenspalte — `owner` (physische
  // Seite) nur, wenn es nicht die eigene ist.
  return getBounceableDeepseaCreatures(engine, pi)
    .map(c => ({ heroIdx: c.heroIdx, slotIdx: c.slotIdx,
      ...(c.heroOwner !== pi ? { owner: c.heroOwner } : {}) }));
}

// ─── Per-turn summon limit ──────────────────
//
// Every Deepsea Creature text ends with "You can only summon 1 X per turn."
// Track per-player which names were placed/summoned this turn via a Set on
// the player state. The helper below plugs into both `canSummon` (pre-play
// gate) and is called from `onPlay` to mark a successful summon.

function canSummonPerTurnLimit(ctx, cardName) {
  const ps = ctx._engine?.gs?.players?.[ctx.cardOwner];
  if (!ps) return true;
  const set = ps._deepseaPerTurnSummoned;
  if (set && set.has(cardName)) return false;
  // Negiert gelegte Kopien (Deepsea Bats, Necromancy …) stempeln nicht über `onPlay` — der Eintritt zählt (Engine-Vertrag `playLimitKey`).
  return !ctx._engine._eintrittsLimitErreicht?.(cardName, ctx.cardOwner);
}

function markSummonedPerTurnLimit(ctx, cardName) {
  // KOPIERTE On-Summon-Effekte zählen NICHT als Beschwörung dieser
  // Karte. Als Bugreport: Monstrosity bounced ein Primordium, um dessen
  // On-Summon zu kopieren — dabei lief Primordiums onPlay-Hook durch
  // und verbrannte sein "nur 1 pro Zug"-Limit, obwohl überhaupt kein
  // Primordium beschworen wurde (der Kartentext limitiert das
  // SUMMONEN, nicht das Auslösen des Effekts). Beschworen wurde
  // Monstrosity — die markiert sich selbst korrekt, bevor sie in ihren
  // Copy-Zweig abbiegt. Generisch für alle Deepseas mit Rundenlimit
  // (Bats, Horror Clown, Jack-o'-Lantern, Mummy, Monstrosity,
  // Primordium …), da alle über diesen Helfer markieren.
  if (ctx?._monstrosityCopy) return;
  const ps = ctx._engine?.gs?.players?.[ctx.cardOwner];
  if (!ps) return;
  if (!ps._deepseaPerTurnSummoned) ps._deepseaPerTurnSummoned = new Set();
  ps._deepseaPerTurnSummoned.add(cardName);
}

/** Clear the per-turn summon set — called from a generic onTurnStart hook. */
function resetPerTurnSummons(ps) {
  if (ps && ps._deepseaPerTurnSummoned) ps._deepseaPerTurnSummoned.clear();
}

// ─── On-summon dispatch helper ──────────────
//
// Most Deepsea Creatures have "may" on-summon effects — the controller
// chooses whether to activate. We funnel that "do you want to activate X?"
// prompt through one helper so the UI language stays consistent. Returns
// true when the controller confirms; false/null on cancel.

/**
 * @param {object} [opts] ★ v1121: `{ searchToHand: true, searchPile }`
 *   markiert das Angebot als Such-Frage — unter einer Such-Sperre wird
 *   es dann gar nicht erst gestellt.
 */
async function promptOptionalOnSummon(ctx, title, message, opts = {}) {
  const ja = !!(await ctx.promptConfirmEffect({ title, message, ...opts }));
  // Welle 11 (Al, R4: „Nur ein wirklich feuernder Effekt löst Sandy Blob aus!"): ein abgelehntes „you may" ist kein feuernder Effekt.
  // (Nicht bei der Monstrosity-Kopie: ihr Bounce hat schon gewirkt.)
  if (!ja && !ctx._monstrosityCopy) await ctx._engine.summonEffektFizzelt(ctx.card, title, { stumm: true });
  return ja;
}

// ─── Generic creature atomic swap ────────────
//
// Castle and Shapeshift both implement a two-step swap — pick an own
// Creature on the board, pick a different-named Creature in hand with
// level ≤ bounced creature's level, then perform the bounce + place in
// one atomic state mutation so the client shows the two cards crossing
// mid-flight. Factored out of deepsea-castle.js so future cards can
// reuse the exact animation + hook sequence.

/** All own Creatures in support zones (any archetype, any turn-played).
 *  `opts.needsLevel`: der Aufrufer rechnet mit der STUFE der Creature (Deepsea
 *  Castle, Shapeshift: „level <= that Creature's") — Artifact Creatures haben
 *  keine (Als Ruling 9.10.) und bleiben dann draussen.
 *  `opts.heldenZonen` (Shapeshift, Deepsea Castle, „a Creature in one of your Heroes' Support Zones"; Spielgestalter 22.12.2026): es zählt, wessen HELD die Zone hält — auch ein
 *  übernommener Gegnerheld samt der Kreaturen, die dort stehen; nicht: die Zonen eines abgetretenen eigenen oder eines fremden Helden und die von Charme Lv3
 *  („its Support Zones are unaffected", `heroZonenGeschuetzt`). Fremde Kreaturen darin nur, wenn mein Effekt sie treffen und auf meine Hand legen darf (Boris).
 *  `opts.waehlt` (Shapeshift: „Choose a Creature …"): Thicket („cannot be chosen") schließt sie aus. Deepsea Castle („add a Creature … to their hand"), die Deepsea-Tausche und Slippery Ice/Skates
 *  sagen nicht „choose" — dort zählt Thicket nicht (Spielgestalter 24.12.2026). */
function ownSupportCreatures(engine, pi, opts = {}) {
  const { hasCardType, isArtifactCreature } = require('./_hooks');
  const cardDB = engine._getCardDB();
  const out = [];
  if (opts.heldenZonen && engine.handZugangGesperrt(pi)) return out;   // Shapeshift, Deepsea Castle nehmen auf die Hand zurück: unter einer Hand-Sperre geht das nicht
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst._deathResolved) continue;   // besiegt: hängt nur bis zum Ende ihrer Todes-Zuhörer noch an der Zone (Call of the Deepsea)
    if (inst.faceDown) continue;
    if (opts.waehlt && inst.counters?.untargetable_all && !engine.nieUnzielbar(inst)) continue;
    if (opts.heldenZonen) {
      const seite = engine.physicalSide(inst);
      if (engine.kontrolleurVonHeld(seite, inst.heroIdx) !== pi || engine.heroZonenGeschuetzt(seite, inst.heroIdx)) continue;
      if (engine.kartenBesitzerVon(inst) !== pi && engine.isBorisBlocked({ stealsOpponentCards: true }, pi)) continue;
      if (inst.stolenBy != null || engine.kontrolleurVon(inst) !== pi) {
        if (engine.kreaturGeschuetztVor({ name: opts.quelle || '', owner: pi }, inst, 'move', { gerichtet: true, nurSicher: true }).geschuetzt) continue;
      }
    } else if ((inst.controller ?? inst.owner) !== pi) continue;
    const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (opts.needsLevel && isArtifactCreature(cd)) continue;
    // Blackport Soldier #55: „unaffected by your other cards and effects" — auch das Zurücknehmen durch Deepsea Castle/Shapeshift.
    if (opts.quelle && engine._boardGuardsCreatureOwn(inst, pi, { owner: pi, name: opts.quelle })) continue;
    if (opts.quelle && engine.isOmniImmune?.(inst, pi)) continue;   // „unaffected by all cards and effects" (Cardinal Beasts): auch kein Tausch durch die eigene Karte
    // W20b (Al, 20.10.2026: Opfer-Zonen-Regel für jede Beschwörung/Platzierung, die über das Entfernen EINER Karte eine Zone freimacht):
    // `zoneLeerNachRueckgabe` = nur Kreaturen, deren Rückgabe ihre Zone ganz leert (kein Alice-Stapel; `atomicSwap` überschriebe sonst den Mitbewohner).
    if (opts.zoneLeerNachRueckgabe && !engine.zoneFreiNachKostenzahlung(engine.physicalSide(inst), inst.heroIdx, inst.zoneSlot, inst)) continue;
    // W21a (Al, 20.10.2026): Tausch (Platzieren) in die Zone eines DAUERHAFT abgegebenen eigenen Helden gibt es nicht (temporaer weiter).
    if (!engine.zonenRechtAmHeld(pi, engine.physicalSide(inst), inst.heroIdx)) continue;
    out.push(inst);
  }
  return out;
}

/**
 * Führt `fn` aus, während `inst` für Opfer- und Tributwahlen schon als Abgang zählt (`engine.kreaturImAbgang`): die Kreatur, die ein Effekt gerade aus ihrer Zone nimmt
 * (Shapeshift, Deepsea Castle, Deepsea Encounter …), kann nicht zugleich das Opfer für ihren Ersatz sein.
 */
function mitAbgang(engine, inst, fn) {
  if (!inst) return fn();
  const alt = engine._opferInZahlungIds;
  const zurueck = () => { engine._opferInZahlungIds = alt; };
  engine._opferInZahlungIds = new Set([...(alt || []), inst.id]);
  let res;
  try { res = fn(); } catch (err) { zurueck(); throw err; }
  if (res && typeof res.then === 'function') return res.finally(zurueck);
  zurueck();
  return res;
}

/**
 * Darf ein Effekt `name` JETZT in die Zone von `abgang` legen („… place a Creature … into the same Support Zone": Shapeshift, Deepsea Castle, Deepsea Encounter, Divine Gift of
 * the Deepsea, Garius)? Eine Stelle für Angebot, Spielbarkeit und Sicherung: Beschwörungssperren, „You can only control 1" (`abgang` selbst zählt nicht mehr) und die eigenen
 * Bedingungen/Kosten der Karte (`canSummon`; `abgang` ist kein Opfer mehr, siehe `mitAbgang`).
 * `ort` = { seite, heroIdx } der Zone, wenn auch deren Held-Bedingungen gelten sollen (Garius); `ausDeck: true`, wenn der Ersatz aus dem Deck kommt (Ifrit: nur aus der Hand).
 * `_festeZone` sagt Karten mit eigenem Platzierungsweg (Dark Deepsea God, 500 Piranhas, Plant Golem …), dass die Zone feststeht (CARD_API „Feste Zone").
 */
function ersatzErlaubt(engine, pi, name, abgang = null, ort = null) {
  return engine.platzierbar(name, pi, { seite: ort?.seite ?? pi, heroIdx: ort?.heroIdx ?? -1, quelle: ort?.ausDeck ? 'deck' : 'hand', abgang });
}

/**
 * Different-named Creatures in hand with level ≤ maxLevel. Also filters out
 * Creatures whose `canSummon` gate rejects the current state — this is what
 * prevents Shapeshift / Castle from letting a tribute-summon Creature
 * (Dragon Pilot, Dark Deepsea God, etc.) appear as a swap target when the
 * player couldn't actually pay its cost. `bouncedInst`: die Kreatur, die getauscht wird.
 */
function eligibleSwapReplacements(engine, pi, bouncedInst, maxLevel) {
  const excludeName = bouncedInst?.name;
  const { hasCardType, sameCardName } = require('./_hooks');
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const out = [];
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): erst die Hand (je Handindex), dann Crestinas Vorrat.
  const swapKopien = engine.handUndVorratListe(pi);
  const swapHandLaenge = (ps.hand || []).length;
  for (let i = 0; i < swapKopien.length; i++) {
    const n = swapKopien[i];
    if (seen.has(n)) continue;
    if (sameCardName(n, excludeName || '')) continue;   // Pawn of Kings [W]/[B]: derselbe Name
    const cd = cardDB[n];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    // Effective level — per-slot offsets + active `reduceCardLevel`
    // hooks (Whoolmoth, etc.) flow through here.
    const lvl = engine.effectiveCardLevel(cd, pi, i < swapHandLaenge ? { handIdx: i } : {});
    if (lvl > maxLevel) continue;
    // Sperren (Z6: auch Teil-Sperren wie Greatmaw Remora, Grinning Cat), „only 1", Kosten/Bedingungen der Karte.
    if (!ersatzErlaubt(engine, pi, n, bouncedInst, bouncedInst ? { seite: engine.physicalSide(bouncedInst), heroIdx: bouncedInst.heroIdx } : null)) continue;
    seen.add(n);
    out.push({ name: n, source: 'hand', cost: lvl });
  }
  return out;
}

/**
 * Handplätze (und Plätze in Crestinas Vorrat), deren Kopie als Ersatz taugt: `replacements` nennt nur Namen, gleichnamige Kopien können verschiedene Stufen haben (Rocky Slime senkt genau eine).
 * @returns {{hand:number[], vorrat:number[]}}
 */
function swapPlaetze(engine, pi, replacements, maxLevel) {
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  const namen = new Set(replacements.map(r => r.name));
  const taugt = (n, opts) => namen.has(n) && engine.effectiveCardLevel(cardDB[n], pi, opts) <= maxLevel;
  return {
    hand: (ps?.hand || []).map((n, i) => (taugt(n, { handIdx: i }) ? i : -1)).filter(i => i >= 0),
    vorrat: engine.isCreationZoneUsable(pi) ? (ps.creationZone || []).map((n, i) => (taugt(n, {}) ? i : -1)).filter(i => i >= 0) : [],
  };
}

/** Die im Handwähler (`pickHandCard`) gewählte Kopie: `{ name, kopie }` für `atomicSwap`, `null` = keine zulässige Wahl. */
function gewaehlteKopie(engine, pi, rpick, plaetze) {
  const ps = engine.gs.players[pi];
  if (!rpick || rpick.cancelled) return null;
  if (rpick.fromCreation) {
    return plaetze.vorrat.includes(rpick.handIndex) && ps.creationZone[rpick.handIndex] ? { name: ps.creationZone[rpick.handIndex], kopie: { ausVorrat: true } } : null;
  }
  const idx = plaetze.hand.includes(rpick.handIndex) && (!rpick.cardName || ps.hand[rpick.handIndex] === rpick.cardName)
    ? rpick.handIndex : plaetze.hand.find(i => ps.hand[i] === rpick.cardName);
  return idx == null ? null : { name: ps.hand[idx], kopie: { inst: engine._findHandInstanceAt(pi, idx) } };
}

/** Quelle der gewählten Kopie JETZT (Kosten können die Hand verschoben haben); ohne Angabe wie immer `_rxQuelleFuer`. */
function kopieQuelle(engine, pi, name, kopie) {
  const ps = engine.gs.players[pi];
  if (kopie?.ausVorrat) { const vi = (ps.creationZone || []).indexOf(name); if (vi >= 0) return { liste: ps.creationZone, ausVorrat: true, idx: vi }; }
  if (kopie?.inst) { const hi = engine.handPlatzVon(pi, name, kopie.inst); if (hi >= 0) return { liste: ps.hand, ausVorrat: false, idx: hi }; }
  return engine._rxQuelleFuer(ps, name);
}

/**
 * Atomic creature swap. Mirrors the Deepsea bounce-place gesture:
 * bounced creature flies support → hand, new creature flies hand →
 * support in a single engine.sync() so the cards visually cross.
 *
 * The caller has already validated the pick; this function doesn't
 * re-check level / name gates.
 *
 * `kopie` (aus `gewaehlteKopie`): genau diese Hand- bzw. Vorratskopie wird eingetauscht.
 *
 * `null` = nicht getauscht, nichts bezahlt (gesperrt oder Kosten der neuen Creature abgebrochen). `{ negiert: true }` = die Rücknahme wurde negiert, es bleibt alles stehen.
 * `{ platzierungNegiert: true }` = die alte Creature ist auf der Hand, die neue wurde negiert (Off Duty).
 * @returns {Promise<{newInst:object, bouncedLevel:number}|null>}
 */
async function atomicSwap(engine, pi, bouncedInst, newCardName, sourceName, kopie = null) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return null;
  // Player-wide summon lock blocks ANY path that adds a new Creature to
  // the board, including atomic swaps from Castle / Shapeshift /
  // bounce-place. The caller's canActivate / spellPlayCondition should
  // already reject under lock; this is a defense-in-depth catch.
  if (engine.getSummonBlockedFor(pi, newCardName)) {
    engine.log('swap_blocked', {
      card: newCardName, by: sourceName || 'Swap', reason: 'summonLocked',
    });
    return null;
  }
  // Z6 (A02-24): Teil-Sperre (Remora „except Greatmaw", Grinning Cat) ebenso; dazu „only 1" und unbezahlbare Bedingungen.
  if (!ersatzErlaubt(engine, pi, newCardName, bouncedInst, { seite: engine.physicalSide(bouncedInst), heroIdx: bouncedInst.heroIdx })) {
    engine.log('swap_blocked', {
      card: newCardName, by: sourceName || 'Swap', reason: 'summonBlocked',
    });
    return null;
  }
  const cardDB = engine._getCardDB();
  const bouncedName = bouncedInst.name;
  const bouncedLevel = engine.kreaturLevelJetzt(bouncedInst);   // aktuelles Level der getauschten Creature
  const bouncedHeroIdx = bouncedInst.heroIdx;
  const bouncedSlotIdx = bouncedInst.zoneSlot;
  // Styx 28.9.: geliehene Helden der Gegenspalte. `ownSupportCreatures`
  // liefert auch Kreaturen, die `pi` auf der Gegenspalte kontrolliert —
  // Brett = `seite` (physisch), Hand/Kosten = `pi`.
  const seite = engine.physicalSide(bouncedInst);
  const fps = gs.players[seite] || ps;

  // Pre-placement gate: run the incoming Creature's `beforeSummon` hook
  // so sacrifice / tribute costs (Dragon Pilot, Dark Deepsea God, etc.)
  // are paid BEFORE the swap commits. Returning false aborts the swap
  // (the player cancelled the cost prompt).
  //
  // ★ Spielgestalter 22.12.2026: „Die eingetauschte Creature soll … immer in exakt derselben Support Zone landen, in der die weggetauschte Creature war." `_festeZone`
  // sagt das Karten, die sich sonst selbst legen (Dark Deepsea God, 500 Piranhas): sie zahlen nur, gelegt wird unten. Die getauschte Creature ist kein Opfer (`mitAbgang`).
  if (typeof engine._runBeforeSummon === 'function') {
    const ok = await mitAbgang(engine, bouncedInst, () => engine.ohneEigeneHandkarte(pi, newCardName, () => engine._runBeforeSummon(newCardName, pi, bouncedHeroIdx,
      { _isSwap: true, _festeZone: true, ...(seite !== pi ? { heldSeite: seite } : {}) })));   // Styx 28.9.
    if (!ok) {
      engine.log('swap_blocked', {
        card: newCardName, by: sourceName || 'Swap', reason: 'beforeSummon',
      });
      return null;
    }
  }

  // „Would be affected by a card or effect" (Cool Rescuer Monia & Co.): wird die Rücknahme negiert, findet der ganze Tausch nicht statt — die Karte ist aber benutzt.
  if (!(await engine.kreaturBetroffen(bouncedInst, 'move', { name: sourceName || '', owner: pi }, { sourceOwner: pi, detail: 'bounce' }))) {
    engine.log('swap_blocked', { card: newCardName, by: sourceName || 'Swap', reason: 'creature protection' });
    return { negiert: true };
  }

  // Off Duty & Co.: auch dieser Tausch ist eine Platzierung und damit eine Beschwörung (wie `actionPlaceCreature`). Die Rückgabe steht im Text vor dem Platzieren und bleibt:
  // die alte Creature geht auf die Hand, die neue ist negiert (W4b: „das ursprüngliche auf der Hand landen und das neue negiert").
  if (!engine._inMctsSim && engine._placementReactorHeld(pi)) {
    const aeussereKette = engine._inReactionCheck;
    let kette;
    try {
      kette = await engine.executeCardWithChain({ cardName: newCardName, owner: pi, cardType: 'Creature', goldCost: 0, resolve: null, isPlacement: true, mitOpfer: !engine.isTokenCard?.(bouncedInst) });   // Drowned Remains: „… by returning one or more Creatures to their hand"
    } finally { engine._inReactionCheck = aeussereKette; }
    if (bouncedInst.zone !== 'support') return { negiert: true };
    if (kette?.negated) {
      const q = kopieQuelle(engine, pi, newCardName, kopie);
      await returnSupportCreatureToHand(engine, bouncedInst, sourceName, { toPlayer: pi, sourceOwner: pi, kosten: true });   // Schutzfenster lief oben schon
      if (q) await engine._negatedPlacementRoute(newCardName, pi, 'hand', q.ausVorrat ? { _ausVorrat: true } : {}, kette);
      return { platzierungNegiert: true, bouncedLevel };
    }
  }

  // (A) Remove bounced creature name from its support slot.
  // Vampire on Fire: das Hand-Zugangs-Tor VOR der ersten Zustandsänderung fragen (die gebouncte Kreatur steht noch sichtbar an ihrem Platz); ein Ersatz gilt für den späteren `handZugangFenster`.
  if (!engine.isTokenCard?.(bouncedInst)) await engine.zugangVorab(pi, bouncedName, { inst: bouncedInst, wirkung: `tausch:${bouncedInst.id}` });
  engine.zoneEntnehmen(fps, bouncedHeroIdx, bouncedSlotIdx, bouncedName);   // Engine-direkt: Zonenbuchung über die Engine

  // (B) Place new creature name + track a fresh instance.
  engine.zoneEinsetzen(fps, bouncedHeroIdx, bouncedSlotIdx, newCardName, { ersetzen: true });
  const newInst = engine._trackCard(newCardName, seite, 'support', bouncedHeroIdx, bouncedSlotIdx);
  newInst.counters = newInst.counters || {};
  if (seite !== pi) engine.markiereSeitenfremd(newInst, pi);   // Styx 28.9.: steht beim Gegner, gehoert `pi`
  newInst.counters.isPlacement = 1;
  engine.zaehleBeschwoerung(pi, newCardName);   // Welle 10 (Q47): Platzierung zaehlt als Beschwoerung
  newInst.turnPlayed = gs.turn || 0;
  // See clearSwapInheritedStatus's docstring — the swapped-in Creature
  // does not inherit negation/freeze/stun/null from its predecessor.
  clearSwapInheritedStatus(newInst);

  // (C) Splice the replacement from hand. Capture its hand index
  //     BEFORE splicing so the hand→support flying-card animation
  //     anchors at the card's original hand slot.
  const newCardQuelle = kopieQuelle(engine, pi, newCardName, kopie);   // Hand oder Crestinas Vorrat
  const newCardFromHandIdx = newCardQuelle ? newCardQuelle.idx : -1;
  if (newCardQuelle) engine.rxNimm(ps, newCardQuelle);
  const handInst = newCardQuelle && !newCardQuelle.ausVorrat ? engine.entnommeneHandinstanz(pi, newCardName) : null;
  if (Number.isInteger(handInst?.originalOwner)) newInst.originalOwner = handInst.originalOwner;   // gestohlene Handkarte: sie gehört weiter ihrem permanenten Besitzer (Ablage)

  // (D) Push the bounced creature to hand.
  if (!ps.hand) ps.hand = [];
  const toHandIdx = ps.hand.length;
  if (!engine.tokenAbgang(bouncedInst)) await engine.handZugangFenster(ps, bouncedName, { von: 'brett', vonInst: bouncedInst, wirkung: `tausch:${bouncedInst.id}`, ...(engine.kartenBesitzerVon(bouncedInst) !== pi ? { originalOwner: engine.kartenBesitzerVon(bouncedInst) } : {}) });   // W64c: Hand des Kontrolleurs, Herkunft (Besitzer) bleibt   // W5a: Token verschwindet (echte Karte darunter wird gelöscht), kommt nie auf die Hand

  // (E) Broadcast BOTH pile-transfers so the two creatures visually
  //     cross mid-flight — bounced support→hand, new hand→support.
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: bouncedName, from: 'support', to: 'hand',
    ...(seite !== pi ? { fromOwner: seite, toOwner: pi } : {}),   // Styx 28.9.
    fromHeroIdx: bouncedHeroIdx, fromSlotIdx: bouncedSlotIdx,
    toHandIdx,
  });
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: newCardName, from: newCardQuelle?.ausVorrat ? 'creation' : 'hand', to: 'support',
    fromHandIdx: newCardFromHandIdx,
    toHeroIdx: bouncedHeroIdx, toSlotIdx: bouncedSlotIdx,
    ...(seite !== pi ? { fromOwner: pi, toOwner: seite } : {}),   // Styx 28.9.
  });
  // Deepsea gegen Deepsea (Deepsea Castle, Shapeshift): dieselbe Verwandlung wie beim Tausch aus der Hand; sonst die Blasen.
  const beideDeepsea = [bouncedName, newCardName].every(n => engine._getCardDB()[n]?.archetype === DEEPSEA_ARCHETYPE);
  if (beideDeepsea) schleimBild(engine, seite, bouncedHeroIdx, bouncedSlotIdx, 'tausch');
  else engine._broadcastEvent('play_zone_animation', {
    type: 'deep_sea_bubbles', owner: seite, heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlotIdx,
  });
  engine._broadcastEvent('summon_effect', {
    owner: seite, heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlotIdx, cardName: newCardName,
  });

  engine.log('placement', {
    card: newCardName, by: sourceName, from: 'hand',
    heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlotIdx,
  });
  engine.log('deepsea_return_to_hand', {
    player: ps.username, card: bouncedName, by: sourceName,
    heroIdx: bouncedHeroIdx, slotIdx: bouncedSlotIdx,
  });

  // (F) Single sync — client sees the atomic swap in one frame.
  engine.sync();

  // (G) Post-sync hooks. Update the bounced inst's zone fields so
  // onCardLeaveZone listeners see it as "now in hand".
  // Erst der Abgang (die Kreatur steht für ihre eigenen „leaves the board"-Effekte noch auf ihrem Platz), dann ist sie auf der Hand.
  await engine.runHooks('onCardLeaveZone', {
    card: bouncedInst, leavingCard: bouncedInst, fromZone: 'support',
    fromOwner: seite, fromHeroIdx: bouncedHeroIdx, fromZoneSlot: bouncedSlotIdx,   // Styx 28.9.
    toZone: 'hand', toOwner: pi,
    source: { name: sourceName, owner: pi }, sourceOwner: pi,   // Verursacher (`entferntVon`)
    _skipReactionCheck: true,
  });
  bouncedInst.zone = 'hand';
  bouncedInst.heroIdx = -1;
  bouncedInst.zoneSlot = -1;
  await engine.runHooks('onCardsReturnedToHand', {
    ownerIdx: pi, returnedCards: [bouncedName], returnedInsts: [bouncedInst],
    fromHeroIdxs: [bouncedHeroIdx], fromZoneSlots: [bouncedSlotIdx],
    ...(seite !== pi ? { fromOwners: [seite] } : {}),   // Styx 28.9.
    by: sourceName, _skipReactionCheck: true,
  });
  engine._untrackCard(bouncedInst.id);

  // Bypass the runHooks dead-hero filter when the swap landed in a dead
  // Hero's zone (same rationale as tryBouncePlace above) — Deepsea swap
  // explicitly supports dead-hero destinations and the new Creature's
  // on-summon must still fire.
  const bouncedHero2 = gs.players[seite]?.heroes?.[bouncedHeroIdx];   // Styx 28.9.
  const landedOnDeadHero2 = !bouncedHero2?.name || bouncedHero2.hp <= 0;
  await engine.runHooks('onPlay', {
    _onlyCard: newInst, playedCard: newInst, cardName: newCardName,
    zone: 'support', heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlotIdx,
    _skipReactionCheck: true,
    _bypassDeadHeroFilter: landedOnDeadHero2,
    _viaBouncePlace: true,
    _festeZone: true,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: newInst, toZone: 'support', toHeroIdx: bouncedHeroIdx,
    _bypassDeadHeroFilter: landedOnDeadHero2,
  });
  engine.sync();
  return { newInst, bouncedLevel };
}

// ─── Exported Blood Moon under the Sea re-trigger ───────
//
// Blood Moon equipment re-fires the on-summon of creatures placed in OTHER
// support zones of its equipped hero, once per turn. The equipment exports
// this helper so the triggering creature calls in. Shared here so any
// future equipment with "re-trigger on-summon" semantics can reuse it.

async function reTriggerOnSummon(engine, enteringInst) {
  if (!enteringInst) return;
  const cardDB = engine._getCardDB();
  const cd = cardDB[enteringInst.name];
  if (!cd) return;
  const { loadCardEffect } = require('./_loader');
  const script = loadCardEffect(enteringInst.name);
  if (!script?.hooks?.onPlay) return;
  // Build a fresh hookCtx limited to this instance so only its own onPlay
  // fires (other listening cards don't re-trigger).
  await engine.runHooks('onPlay', {
    _onlyCard: enteringInst, playedCard: enteringInst,
    cardName: enteringInst.name, zone: enteringInst.zone,
    heroIdx: enteringInst.heroIdx, zoneSlot: enteringInst.zoneSlot,
    _skipReactionCheck: true,
    _isBloodMoonRetrigger: true,
  });
}

/**
 * Mulligan-Beratung der Deepsea-Linie (Als Auftrag, Zündungs-Cluster):
 * 41% der Spiele bouncen nie und stehen bei 9% WR — ihre Signatur sind
 * Starthände OHNE billigen Zünder (überrepräsentiert: DGotG 1.56×,
 * Sandy Blob 1.23×; unterrepräsentiert: Primordium 0.80×, Bats 0.82×).
 * Der generische Mulligan zählt nur Spielbarkeit und die
 * startHandValues nur Einzelkarten — die KOMPOSITION "kein früher
 * Deepsea-Body" sehen beide nicht (DGotG steht dort mit +4.9 positiv,
 * weil es in laufenden Motoren stark ist).
 *
 * Zünder := Kreatur der Bounce-Linie (trägt den Platzierungs-Vertrag)
 * mit Level ≤ 1 — in Zug 1-2 ohne Vorarbeit beschwörbar und sofort
 * Bounce-Ziel für alles Weitere. 'mulligan' wenn keiner da ist, sonst
 * null (die generische Regel darf schlechte Hände MIT Zünder weiter
 * wegwerfen; 'keep' wäre hier zu stark).
 */
function deepseaIgnitionMulliganAdvice(engine, pi, hand) {
  try {
    const cardDB = engine._getCardDB();
    const handListe = hand || [];
    for (let hIdx = 0; hIdx < handListe.length; hIdx++) {
      const cardName = handListe[hIdx];
      const cd = cardDB[cardName];
      if (!cd || !String(cd.cardType || '').includes('Creature')) continue;
      if (engine.aktuelleStufe(cd, pi, { handIdx: hIdx }) > 1) continue;   // Stufen-Regel: aktuelle Stufe der Handkopie
      let sc = null;
      try { sc = require('./_loader').loadCardEffect(cardName); } catch { continue; }
      if (sc && (typeof sc.getBouncePlacementTargets === 'function'
        || typeof sc.canPlaceOnOccupiedSlot === 'function')) {
        return null;   // Zünder vorhanden → generische Regel entscheidet
      }
    }
    return 'mulligan';
  } catch { return null; }
}

/**
 * Prior-Floor für den Summoning-Magic-Ausbau der Deepsea-Helden (Als
 * Hebel a): "Lege früh SM, bis Stufe 2 steht" ist Design-Wissen des
 * Decks — die Lv2-Kerne (Witch/Werewolf/Monstrosity) hängen daran und
 * der Swap-Bypass ersetzt den Ausbau nur, wenn schon ein Board liegt.
 * Stufe 1 und 2 bekommen einen kräftigen Floor, Stufe 3 bleibt dem
 * Lernen überlassen (dort war das Signal zuletzt sogar positiv).
 */
function deepseaAbilityPriorFloor(abilityName, targetLevel) {
  if (abilityName !== 'Summoning Magic') return null;
  if (targetLevel <= 2) return 80;
  return null;
}

// W4b: die Engine sucht `paySummonCost` auch an der `beforeSummon`-Funktion (alle Deepsea-Kreaturen teilen `tryBouncePlace`).
tryBouncePlace.paySummonCost = payBouncePlace;

module.exports = {
  deepseaIgnitionMulliganAdvice,
  deepseaAbilityPriorFloor,
  DEEPSEA_ARCHETYPE,
  isDeepseaCreature,
  activateDeepseaSpores,
  getBounceableDeepseaCreatures,
  hasBounceableDeepsea,
  returnSupportCreatureToHand,
  schleimBild,
  fireReturnedBatch,
  tryBouncePlace,
  addDeepseaCounters,
  clearDeepseaCounters,
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
  ownSupportCreatures,
  eligibleSwapReplacements,
  ersatzErlaubt,
  mitAbgang,
  atomicSwap,
  swapPlaetze,
  gewaehlteKopie,
  resetPerTurnSummons,
  promptOptionalOnSummon,
  reTriggerOnSummon,
};
