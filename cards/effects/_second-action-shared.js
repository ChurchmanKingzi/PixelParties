// ═══════════════════════════════════════════
//  SHARED HANDLER: "Second Action" grants
// ═══════════════════════════════════════════
//
//  Used by cards that grant a hero-restricted
//  second Action during the Action Phase
//  (Soul Shard Ba and any future similar card).
//  Encapsulates:
//
//    1. ONSET — hero-restricted additional-
//       action type registration, grant on the
//       granting card's inst, host-Hero badge,
//       optional animation, and a pre-emptive
//       `_preventPhaseAdvance` if the grant
//       lands while we're already at action 1.
//
//    2. PHASE-ADVANCE GATE — `onAnyActionResolved`
//       re-asserts `_preventPhaseAdvance` after
//       action 1 if the grant is still alive,
//       so the engine doesn't kick the player
//       out of Action Phase before the bonus
//       is reachable.
//
//    3. FIZZLE — the player's "second action"
//       slot is universally consumed as soon as
//       it is no longer open
//       (`engine.zweiteAktionOffen`, Spielgestalter
//       14.12.2026: also when the first or second
//       action of the Action Phase was free),
//       regardless of which provider the
//       second action picked (Torchure /
//       Claussss / etc.). Any second-action
//       grant whose `additionalActionAvail` is
//       still alive at that point is wasted —
//       multiple concurrent grants all fizzle
//       together. Mirrors the Claussss /
//       Torchure / Reiza convention.
//
//    4. CLEANUP — `onPhaseEnd` for Action
//       Phase, `onAdditionalActionUsed` (after
//       a consume that drops avail to 0), and
//       `onCardLeaveZone` (self) all clear the
//       host Hero's badge — but ONLY when no
//       OTHER active second-action grant
//       remains for that Hero (so two
//       overlapping grants on the same Hero
//       keep the badge while either is alive).
//
//  USAGE
//  -----
//    const { secondActionGrant, secondActionHooks }
//      = require('./_second-action-shared');
//
//    module.exports = {
//      ...,
//      hooks: {
//        onPlay: async (ctx) => {
//          // per-card gates / setup ...
//          if (!ctx._summonedFromDiscard) return;
//          await secondActionGrant(ctx, {
//            sourceLabel: CARD_NAME,
//            animationType: 'soul_shard_dark_grant',
//          });
//        },
//        ...secondActionHooks,
//      },
//    };
//
//  The card may add per-card hooks alongside
//  `secondActionHooks` — JS object spread keeps
//  the latter's onPlay slot empty, so the
//  card's onPlay runs as written.
// ═══════════════════════════════════════════

const SECOND_ACTION_BUFF_KEY = 'second_action_grant';
const SECOND_ACTION_TYPE_PREFIX = 'second_action:';

/**
 * The grant typeIds on `inst` that are second-action grants. With the
 * multi-grant model a single inst (Lunatic Hawk: tier-4 + tier-5) can
 * carry several grants — these helpers isolate ONLY the second-action
 * ones so lifecycle/cleanup never touches a co-resident non-SA grant.
 * `activeOnly` restricts to grants with avail > 0.
 */
function secondActionTypeIds(engine, inst, activeOnly) {
  const out = [];
  const types = engine?._additionalActionTypes || {};
  const g = inst?.counters?.aaGrants;
  if (g && typeof g === 'object') {
    for (const [tid, v] of Object.entries(g)) {
      if (activeOnly && !(v > 0)) continue;
      if (types[tid]?.isSecondActionGrant) out.push(tid);
    }
    return out;
  }
  // Legacy scalar fallback (pre-migration / externally-stamped inst).
  const tid = inst?.counters?.additionalActionType;
  if (tid && types[tid]?.isSecondActionGrant
      && (!activeOnly || inst.counters.additionalActionAvail > 0)) out.push(tid);
  return out;
}

/**
 * True iff `inst` carries ANY second-action grant (regardless of
 * avail — so post-consume cleanup hooks still recognize it).
 */
function isSecondActionGrant(engine, inst) {
  return secondActionTypeIds(engine, inst, false).length > 0;
}

/**
 * Walk all card instances; return true if any inst (other than
 * `excludeInstId`) belonging to `playerIdx` and hosted on `heroIdx` still
 * carries an active second-action grant. Used to decide whether the
 * host Hero's buff badge can be torn down (only when ALL grants for that
 * Hero are gone).
 */
/** Als Befund 29.9.: Heldenseite einer Zusage (`_grantSeite`, sonst `owner`). */
function grantSeite(inst, fallback) {
  return inst?.counters?._grantSeite ?? fallback ?? inst?.owner;
}

function heroHasOtherActiveSecondActionGrant(engine, playerIdx, heroIdx, excludeInstId) {
  if (playerIdx == null || playerIdx < 0) return false;
  for (const inst of engine.cardInstances) {
    if (grantSeite(inst) !== playerIdx) continue;
    if (inst.heroIdx !== heroIdx) continue;
    if (excludeInstId != null && inst.id === excludeInstId) continue;
    if (secondActionTypeIds(engine, inst, true).length === 0) continue;
    return true;
  }
  return false;
}

/**
 * Remove the host Hero's `second_action_grant` badge — but only if no
 * other active second-action grant is still hosted on this Hero. Pass
 * `excludeInstId` for the card whose grant was just expired/leaving so
 * its OWN (still-tracked) grant doesn't keep the badge alive.
 */
function clearBadgeIfNoOtherGrants(engine, playerIdx, heroIdx, excludeInstId) {
  const ps = engine.gs.players[playerIdx];
  const hero = ps?.heroes?.[heroIdx];
  if (!hero?.buffs?.[SECOND_ACTION_BUFF_KEY]) return;
  if (heroHasOtherActiveSecondActionGrant(engine, playerIdx, heroIdx, excludeInstId)) return;
  delete hero.buffs[SECOND_ACTION_BUFF_KEY];   // engine-direkt-ok: Abzeichen der Zusatzaktion (Grant über `registerAdditionalActionType`) — Aufräumen
}

/**
 * Stamp a hero-restricted "second action" grant on `ctx.card`.
 *
 * @param {object} ctx     - Hook context (card, cardOwner, cardHeroIdx, cardHeroOwner, _engine).
 * @param {object} opts
 *   sourceLabel:           Card display name (logged + can be surfaced
 *                          on the additional-action label).
 *   animationType:         Optional animation key broadcast on the host
 *                          Hero zone (`zoneSlot: -1`). Skipped if absent.
 *   allowedCategories:     Optional override of the action-category list
 *                          the grant covers. Defaults to all standard
 *                          play categories.
 *   heroRestricted:        Whether ONLY the host Hero (the one this
 *                          card sits on) may cash in the second Action.
 *                          Defaults to TRUE (Soul Shard Ba's "this
 *                          Hero gets a 2nd Action" semantics). Pass
 *                          FALSE for "you may take a 2nd Action with
 *                          ANY Hero" (Lunatic Hawk tier 5) — the
 *                          engine's `findAdditionalActionForCard`
 *                          drops the per-Hero match when this is false.
 */
async function secondActionGrant(ctx, opts = {}) {
  const { sourceLabel, animationType, allowedCategories } = opts;
  const heroRestricted = opts.heroRestricted !== false;
  const engine = ctx._engine;
  const gs = engine.gs;
  const inst = ctx.card;
  if (!inst) return false;
  const pi = ctx.cardOwner;
  const ps = gs.players[pi];
  if (!ps) return false;
  const heroIdx = ctx.cardHeroIdx;
  // Kontrolle statt Seite (Styx 28.9.): Wirt ist der Held der Spalte, in
  // der die Karte liegt (seitenfremd beschworen → Gegenseite).
  const hostHero = gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];
  if (!hostHero?.name) return false;

  // Per-instance type id keeps multiple concurrent grants independent —
  // each card's grant is its own provider entry in `cardInstances`, with
  // its own `additionalActionAvail` counter.
  const typeId = `${SECOND_ACTION_TYPE_PREFIX}${inst.id}`;
  // Idempotent: if THIS inst's second-action grant is already live
  // (unconsumed), don't re-register / re-animate / re-log. Lets
  // callers re-invoke freely (e.g. Lunatic Hawk's onTurnStart) without
  // a mirror-based guard, and without clobbering a co-resident grant.
  if (inst.counters?.aaGrants?.[typeId] > 0) {
    // W5a (Al 14.10.2026, Slippery Fridge: Boni wandern mit der Ausruestung): wurde die Karte auf einen anderen Helden
    // verschoben (`onPlay` wird dort erneut gefeuert), muss das Abzeichen am NEUEN Wirt stehen — der alte hat es beim Austritt verloren.
    hostHero.buffs = hostHero.buffs || {};
    if (!hostHero.buffs[SECOND_ACTION_BUFF_KEY]) hostHero.buffs[SECOND_ACTION_BUFF_KEY] = { appliedTurn: gs.turn };   // engine-direkt-ok: Abzeichen (Anzeige) der Zusatzaktion
    return true;
  }
  engine.registerAdditionalActionType(typeId, {
    label: hostHero.name,
    allowedCategories: allowedCategories
      || ['creature', 'spell', 'attack', 'ability_activation', 'hero_effect_activation'],
    heroRestricted,
    isSecondActionGrant: true,
    // v983: strengere Spielart — der Zuschlag darf nur die zweite
    // Aktion des ZUGES sein (Duigno). Ohne die Flagge bleibt es bei
    // „zweite Aktion dieser Action Phase".
    ...(opts.secondActionOfTurn ? { secondActionOfTurn: true } : {}),
    sourceLabel: sourceLabel || inst.name,
  });
  engine.grantAdditionalAction(inst, typeId);

  hostHero.buffs = hostHero.buffs || {};
  hostHero.buffs[SECOND_ACTION_BUFF_KEY] = { appliedTurn: gs.turn };   // engine-direkt-ok: Abzeichen (Anzeige); der Grant läuft über `registerAdditionalActionType`

  if (animationType) {
    engine._broadcastEvent('play_zone_animation', {
      type: animationType,
      owner: ctx.cardHeroOwner,
      heroIdx, zoneSlot: -1,
    });
  }

  // If the grant lands while the player is already at action 1 of the
  // Action Phase (e.g. the granting card was activated as a free
  // ability mid-phase), the engine's post-action auto-advance check
  // would otherwise kick them out before the bonus is reachable. The
  // shared `onAnyActionResolved` hook below re-asserts this every action 1
  // for the rest of the phase.
  // ★ Spielgestalter 14.12.2026: nur, wenn die zweite Aktion wirklich offen ist (`engine.zweiteAktionOffen`: bisher genau die bezahlte Hauptaktion).
  if (engine.zweiteAktionOffen(pi)) {
    gs._preventPhaseAdvance = true;
  }

  engine.log('second_action_granted', {
    player: ps.username,
    source: sourceLabel || inst.name,
    hero: hostHero.name,
    heroIdx,
  });
  engine.sync();
  return true;
}

/**
 * Hooks object handling the entire lifecycle of a second-action grant.
 * Cards spread this into their own `hooks`. Each handler early-returns
 * for any card instance whose grant isn't flagged
 * `isSecondActionGrant: true`, so cards that DON'T grant a second
 * action are unaffected even if they share the spread pattern (the
 * `additionalActionType` namespace is broader than just second-action
 * grants).
 */
const secondActionHooks = {
  // ★ Spielgestalter 14.12.2026 („second Action"): Halten und Verpuffen laufen jetzt in `onAnyActionResolved` (unten) — der Haken feuert für JEDE Aktion, auch
  // inhärente, freie und Sofort-Zusatzaktionen, und die Engine hat die Aktion dort schon in die Aktionsfolge eingetragen. `onActionUsed` bleibt als leerer
  // Haken stehen, damit Karten, die ihn ausdrücklich weiterreichen (Reiza, Calm Diatribe), nichts ändern müssen.
  onActionUsed: async () => {},

  onAnyActionResolved: async (ctx) => {
    if (ctx.playerIdx !== ctx.cardOwner) return;
    const engine = ctx._engine;
    const inst = ctx.card;
    if (!isSecondActionGrant(engine, inst)) return;
    const gs = engine.gs;
    const ps = gs.players[ctx.cardOwner];
    if (!ps) return;
    if (gs.currentPhase !== 3) return;   // PHASES.ACTION — die Zählung gilt nur in der Action Phase
    // Skill Test: jeder Hero hat seine eigene Action Phase — eine Aktion eines ANDEREN Helden berührt die Gewährung
    // dieses Wirts weder (Aktion 1 → Phase offen halten) noch lässt sie sie verfallen.
    if (gs.skillTest && ctx.heroIdx != null && inst.heroIdx != null && inst.heroIdx !== ctx.heroIdx) return;

    const saActive = secondActionTypeIds(engine, inst, true);
    if (saActive.length === 0) return;

    // Bisher genau die bezahlte Hauptaktion → die zweite Aktion ist offen: den Spieler in der Action Phase halten.
    if (engine.zweiteAktionOffen(ctx.cardOwner)) {
      gs._preventPhaseAdvance = true;
      return;
    }

    // Sonst ist der Platz dieser Action Phase weg — benutzt (über einen anderen Weg/Anbieter) oder verschwendet (die erste oder zweite Aktion war frei).
    // Verpuffen — aber NUR die Zweitaktions-Zuschläge; ein gleichzeitiger anderer Zuschlag derselben Instanz (Hawk Stufe 4) bleibt.
    if (!engine.zweiteAktionVerbraucht(ctx.cardOwner)) return;
    const config = engine._additionalActionTypes?.[saActive[0]];
    for (const tid of saActive) engine.expireAdditionalActionType(inst, tid);
    const feld = grantSeite(inst, ctx.cardHeroOwner ?? ctx.cardOwner);   // Styx 28.9.: Wirt auf der Brettseite
    clearBadgeIfNoOtherGrants(engine, feld, inst.heroIdx);
    engine.log('second_action_fizzle', {
      player: ps.username,
      source: config?.sourceLabel || inst.name,
      hero: gs.players[feld]?.heroes?.[inst.heroIdx]?.name,
    });
    engine.sync();
  },

  onAdditionalActionUsed: async (ctx) => {
    const engine = ctx._engine;
    const inst = ctx.card;
    if (!isSecondActionGrant(engine, inst)) return;
    // Still a live second-action grant on this inst → not yet drained.
    if (secondActionTypeIds(engine, inst, true).length > 0) return;
    clearBadgeIfNoOtherGrants(engine, grantSeite(inst), inst.heroIdx);
    engine.sync();
  },

  onPhaseEnd: async (ctx) => {
    if (ctx.phaseIndex !== 3) return; // PHASES.ACTION
    const engine = ctx._engine;
    const inst = ctx.card;
    if (!isSecondActionGrant(engine, inst)) return;
    // Expire only the SECOND-ACTION grant(s); a co-resident non-SA
    // grant (Hawk tier-4) survives the Action-Phase teardown.
    for (const tid of secondActionTypeIds(engine, inst, true)) {
      engine.expireAdditionalActionType(inst, tid);
    }
    clearBadgeIfNoOtherGrants(engine, grantSeite(inst), inst.heroIdx);
    engine.sync();
  },

  onCardLeaveZone: async (ctx) => {
    if (ctx.leavingCard?.id !== ctx.card.id) return;
    const engine = ctx._engine;
    if (!isSecondActionGrant(engine, ctx.card)) return;
    // N3-05 (W24): „While you control this Creature, you may perform a second Action …" — verlaesst der Anbieter das Brett
    // (Zerstoerung, Rueckkehr auf die Hand, Loeschen …), verfaellt der noch offene Zuschlag; `engine._zusatzAnbieterVon` prueft die Zone
    // der toten Instanz in der Ablage nicht. Nur der Zweitaktions-Zuschlag (ein gleichzeitiger anderer Zuschlag, Hawk Stufe 4, bleibt), und nur
    // beim Abgang vom Brett (nicht beim Zonenwechsel `support` → `support`).
    if (ctx.fromZone === 'support' && ctx.toZone !== 'support') {
      for (const tid of secondActionTypeIds(engine, ctx.card, true)) engine.expireAdditionalActionType(ctx.card, tid);
    }
    // Exclude self from the "any other grant?" check — Ba is leaving,
    // its own grant doesn't count toward keeping the badge alive.
    clearBadgeIfNoOtherGrants(engine, grantSeite(ctx.card), ctx.card.heroIdx, ctx.card.id);
    engine.sync();
  },
};

module.exports = {
  clearBadgeIfNoOtherGrants,
  secondActionGrant,
  secondActionHooks,
  isSecondActionGrant,
  SECOND_ACTION_BUFF_KEY,
};
