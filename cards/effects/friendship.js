// ═══════════════════════════════════════════
//  CARD EFFECT: "Friendship"
//  Ability — Three-level passive effect:
//
//  ALL LEVELS: Grants 1 additional Action per
//  turn for Support Magic Spells. Hero-restricted
//  (only the hero with Friendship can use it).
//
//  LEVEL 1: Can only be used if no Support Spells
//  were used this turn. Using it applies a global
//  "no more Support Spells" debuff for the turn.
//
//  LEVEL 2: No restriction. When this hero uses
//  a Support Spell, draw 1 card (HOPT per hero).
//
//  LEVEL 3: Same as Lv2 but draw 3 cards.
// ═══════════════════════════════════════════

// Doppelschul-Karten gehoeren BEIDEN Schulen an (Als Ruling 16.8.).
// Nie `spellSchool1 === …` vergleichen — siehe Helferkommentar.
const { hasSpellSchool } = require('./_hooks');

const { loadCardEffect } = require('./_loader');

const ADDITIONAL_TYPE_PREFIX = 'friendship_support';

function getTypeId(heroIdx) {
  return `${ADDITIONAL_TYPE_PREFIX}_${heroIdx}`;
}

/**
 * Get the Friendship level for a specific hero.
 * Returns the count of 'Friendship' (+ Performance wildcards) in the ability zones.
 */
function getFriendshipLevel(engine, feld, heroIdx) {
  // 24.10.: echte Ability Zonen UND Support-Stapel (Xal); Friendship irgendwo im Stapel (Performance darüber) zählt.
  const e = engine.abilityStapelEintrag(feld, heroIdx, 'Friendship', { auchWildcard: true });
  return e ? e.namen.length : 0;
}

/** Hat eine Friendship dieses Heroes ihre Zusatzaktion in diesem Zug schon eingesetzt? (Eine Rücknahme gibt sie zurück: dann steht sie wieder bereit.) */
function eigeneVerbraucht(engine, feld, heroIdx) {
  return engine.cardInstances.some(c => c.name === 'Friendship' && c.owner === feld && c.heroIdx === heroIdx
    && c.counters?._fsVerbraucht === engine.gs.turn && !(c.counters.aaGrants?.[c.counters._aaLastConsumed] > 0));
}

/** Hat dieser Hero (Lizbeth) die geliehene Friendship-Zusatzaktion in diesem Zug schon eingesetzt? */
function geliehenVerbraucht(engine, feld, heroIdx) {
  return engine.cardInstances.some(c => c.zone === 'hero' && c.owner === feld && c.heroIdx === heroIdx
    && c.counters?._leihFriendshipZug === engine.gs.turn && !(c.counters.aaGrants?.lizbeth_borrowed_friendship > 0));
}

/** Lv1: „If you do, you cannot use any other Support Magic Spells this turn." */
function sperreNachStufe1(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return;
  ps.supportSpellLocked = true;
  engine.log('support_spell_locked', { player: ps.username, by: 'Friendship' });
}

/**
 * Build the filter function for the additional action.
 * Captures engine + player references for dynamic checks.
 */
function buildFilter(engine, pi, heroIdx0, feld = pi) {
  return (cardData, fctx) => {
    if (!cardData || cardData.cardType !== 'Spell' || !hasSpellSchool(cardData, 'Support Magic')) return false;
    // ★ Der Anbieter kann den Helden gewechselt haben: Compulsory Body Swap tauscht die Abilities samt Instanzen, die Zusage traegt aber noch den
    // Typ (und diesen Filter) des ALTEN Helden — dann hiess es „kein Geber passt zur Karte". Geprueft wird der Held, an dem die Anbieter-Instanz JETZT
    // liegt (`fctx.heroIdx`, vom Engine-Aufruf mitgegeben; ohne Kontext der beim Registrieren gemerkte).
    const heroIdx = fctx && fctx.heroIdx != null && fctx.heroIdx >= 0 ? fctx.heroIdx : heroIdx0;

    const ps = engine.gs.players[pi];
    if (!ps) return false;
    // Styx 28.9.: Held und Ability-Zonen liegen auf der Brettseite (`feld`),
    // die Zauber-Sperren gehoeren dem Kontrolleur (`pi`).
    const hps = engine.gs.players[feld] || ps;

    // Lv1 restriction: no Support Spells used yet this turn
    const level = getFriendshipLevel(engine, feld, heroIdx);
    // Lizbeth: eigene und geliehene Friendship teilen eine Aktivierung, Vorrang hat die höhere Stufe.
    if ((engine.leihStufen(feld, heroIdx, 'Friendship').geliehen[0]?.stufe || 0) > level || geliehenVerbraucht(engine, feld, heroIdx)) return false;
    if (level <= 1) {
      if (ps.supportSpellUsedThisTurn || ps.supportSpellLocked) return false;
    }

    // Global lock check
    if (ps.supportSpellLocked) return false;

    // Check if this hero can cast the spell (spell school level requirements)
    // Stufen-Regel (16.12.2026): die AKTUELLE Stufe des Spells (Castle of the Light Brigade senkt Support-Magic-Spells; Stufe 0 braucht keine Heldenprüfung).
    const spellLevel = engine.aktuelleStufeFuerFilter(cardData, { ...fctx, playerIdx: pi, heroIdx });   // je Handkopie (fctx.handIdx), sonst niedrigste Kopie
    if (spellLevel > 0) {
      const hero = hps.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return false;
      if (hero.statuses?.negated || hero.statuses?.frozen || hero.statuses?.stunned) return false;
      if (!engine.heroMeetsLevelReq(feld, heroIdx, cardData, { levelSourcePi: pi })) return false;
    }

    return true;
  };
}

/**
 * Register the additional action type and grant the action.
 */
function setupAdditionalAction(engine, pi, heroIdx, feld = pi) {
  const ps = engine.gs.players[feld];   // Styx 28.9.: Brettseite des Helden
  if (!ps) return;
  const level = getFriendshipLevel(engine, feld, heroIdx);
  if (level <= 0) return;

  const typeId = getTypeId(heroIdx);
  engine.registerAdditionalActionType(typeId, {
    label: 'Friendship',
    allowedCategories: ['spell'],
    heroRestricted: true,
    // Al 27.10.: ein Support Spell setzt STANDARDMÄSSIG die Friendship-Zusatzaktion ein (sonst verfiele sie ungenutzt) und lässt die normale Aktion frei.
    // Al 29.10.: NICHT bei einer Karte, die inhärent eine Zusatzaktion ist (z. B. Overheal Shock mit Support Magic Lv 2) — sie kostet ohnehin keine Aktion;
    // dann bleibt Friendships Zusatzaktion unberührt und der Rider (Ziehen ab Lv 2) feuert nicht (Entscheidung in server.js `doPlaySpell`: `matchedPrefersAddl`).
    preferOverMainAction: true,
    onConsume: (e, spieler, inst) => { inst.counters._fsVerbraucht = e.gs.turn; },
    filter: buildFilter(engine, pi, heroIdx, feld),
  });

  // Find the Friendship card instance for this hero to grant the action
  const friendshipInst = engine.cardInstances.find(c =>
    c.owner === feld && engine.istWirksameAbility(c) && c.heroIdx === heroIdx && c.name === 'Friendship'
  );
  if (friendshipInst) {
    friendshipInst.counters._fsZug = engine.gs.turn;   // in diesem Zug schon gewährt (`nachSpielerwechsel`)
    // Zusagen mit dem Typ eines frueheren Helden (Compulsory Body Swap hat die Kopie umgehaengt) fallen weg — sonst gaebe die Kopie am neuen Helden
    // zwei Zusatzaktionen je Zug (alter + neuer Typ).
    for (const c of engine.cardInstances) {
      if (c.owner !== feld || c.name !== 'Friendship' || c.heroIdx !== heroIdx || !c.counters?.aaGrants) continue;
      let geloescht = false;
      for (const k of Object.keys(c.counters.aaGrants)) {
        if (k.startsWith(ADDITIONAL_TYPE_PREFIX + '_') && k !== typeId) { delete c.counters.aaGrants[k]; geloescht = true; }
      }
      if (geloescht) engine._syncAAMirror(c);
    }
    engine.grantAdditionalAction(friendshipInst, typeId);
  }
}

module.exports = {
  activeIn: ['ability'],
  eigeneStufe: getFriendshipLevel, eigeneVerbraucht, sperreNachStufe1,   // für Lizbeths geliehene Friendship
  /** Friendship-Stufe hinter der gerade verbrauchten Zusatzaktion (server.js `doPlaySpell`: Lv1 sperrt weitere Support Magic Spells). */
  friendshipStufeDerZusatzaktion: (engine, inst) => (inst?.counters?._aaLastConsumed?.startsWith(ADDITIONAL_TYPE_PREFIX) ? getFriendshipLevel(engine, inst.owner, inst.heroIdx) : 0),
  // `castTriggersDraw`: Diese Ability zieht Karten, wenn IHR Held einen
  // passenden Spell (Schule unten) über die Zusatz-Aktion einsetzt —
  // Lv2: 1 Karte, Lv3: 3 Karten. Konsumiert vom Caster-Draw-Kontext in
  // _cpu.js (pickHeroForActionCard): Bei gefährlich kleinem Deck werden
  // Caster OHNE diesen Rider bevorzugt — der Spell wird weiter gespielt,
  // nur eben vom Helden, bei dem kein Draw feuert (Als Kontext-Regel).
  cpuMeta: { castTriggersDraw: { school: 'Support Magic', drawsAtLevel: { 2: 1, 3: 3 } } },
  // Lizbeth/Smugbeth: auto-mirror disabled. Friendship's setup uses
  // `getFriendshipLevel(ps, heroIdx)` and `setupAdditionalAction(...)`
  // keyed on the borrower's own (Lizbeth's) heroIdx where Friendship
  // doesn't actually live, so the level/draw resolves to 0. Phase 3
  // punch list.
  disableLizbethMirror: true,
  // Buchfuehrung beim Abgang der EIGENEN Karte (Uebergabe der Zusatzaktion, s. `onCardLeaveZone`) laeuft in jedem Heldenzustand.
  bypassStatusFilterOnLeave: true,

  /** Die Ability ist mitten im Zug zu einem anderen Spieler gewechselt (Compulsory Body Swap): ist er am Zug, gewährt sie ihm ihre Zusatzaktion — höchstens einmal je Zug und Karte. */
  nachSpielerwechsel(engine, inst) {
    const feld = inst.owner;
    const pi = engine.heroSideOf(feld, engine.gs.players[feld]?.heroes?.[inst.heroIdx]);
    if (engine.gs.activePlayer !== pi) return;
    if (engine.cardInstances.some(c => c.name === 'Friendship' && c.owner === feld && c.heroIdx === inst.heroIdx && c.counters?._fsZug === engine.gs.turn)) return;
    setupAdditionalAction(engine, pi, inst.heroIdx, feld);
  },

  /**
   * Der Hero ist erst mitten im Zug nutzbar geworden (aufgetaut, wiederbelebt, übernommen): `onTurnStart` lief für ihn nicht. Bei jedem `sync` nachgeholt, höchstens einmal je Zug
   * und Hero (`_fsZug`, `nachSpielerwechsel`).
   */
  nachgewaehren(engine) {
    const gs = engine.gs;
    if (!(gs.currentPhase >= 2) || !(gs.activePlayer >= 0)) return;
    for (const inst of engine.cardInstances) {
      if (inst.name !== 'Friendship' || inst.counters?._fsZug === gs.turn || inst.faceDown || !engine.istWirksameAbility(inst)) continue;
      const hero = gs.players[inst.owner]?.heroes?.[inst.heroIdx];
      if (!hero?.name || hero.hp <= 0 || engine._isHeroAbilityPassiveSilenced(inst.owner, inst.heroIdx)) continue;
      module.exports.nachSpielerwechsel(engine, inst);
    }
  },

  hooks: {
    /**
     * ★ Abgang einer Kopie: Die Zusatzaktion haengt an EINER Instanz je Held (der ersten Friendship-Karte, `setupAdditionalAction`). Wirft ein Effekt
     * eine Kopie ab (Weird Doll, Fire Bomb, Magic Amethyst … nehmen die Instanz nach Namen, also die ERSTE statt der obersten), kann das genau diese
     * Instanz sein, obwohl Friendship (Lv3→2, 2→1) noch am Helden liegt — die Zusatzaktion verfiel samt Instanz. Sie wandert, mit dem Stand dieses
     * Zuges (schon eingesetzt = 0), auf eine verbleibende Kopie desselben Helden. Liegt keine mehr da, erlischt sie mit der Karte (auch an der
     * Ablage-Instanz, die `sendBoardCardToDiscard` in `cardInstances` zurueckliess: sie gab sonst weiter eine Zusatzaktion).
     */
    onCardLeaveZone: async (ctx) => {
      const inst = ctx.card;
      if (ctx.fromZone !== 'ability' && !(ctx.fromZone === 'support' && ctx._engine.istAbilityImSupport(inst))) return;   // auch ein Stapel in einer Support Zone (Xal, Xalibur)
      const weg = ctx.leavingCard || ctx._onlyCard;
      if (!inst || !weg || weg.id !== inst.id) return;   // nur die abgehende Karte selbst
      const grants = inst.counters?.aaGrants;
      if (!grants) return;
      const typen = Object.keys(grants).filter(k => k.startsWith(ADDITIONAL_TYPE_PREFIX + '_'));
      if (typen.length === 0) return;
      const engine = ctx._engine;
      const rest = engine.cardInstances.find(c =>
        c.id !== inst.id && c.name === 'Friendship' && c.owner === inst.owner && c.heroIdx === inst.heroIdx
        && engine.istWirksameAbility(c));
      if (rest && !rest.counters.aaGrants) rest.counters.aaGrants = {};
      for (const k of typen) {
        if (rest) {
          rest.counters.aaGrants[k] = grants[k];
          rest.counters._fsVerbraucht = inst.counters._fsVerbraucht; rest.counters._aaLastConsumed = inst.counters._aaLastConsumed;
        }
        delete grants[k];   // die abgegangene Instanz bleibt in `cardInstances` (Zone Ablage) — sie darf keine Zusatzaktion mehr geben
      }
      if (rest) engine._syncAAMirror(rest);
      engine._syncAAMirror(inst);
    },

    /**
     * On play: register and grant the additional action.
     */
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      setupAdditionalAction(engine, pi, heroIdx, ctx.cardHeroOwner ?? pi);
      engine.sync();
    },

    /**
     * On turn start: re-register and re-grant.
     */
    onTurnStart: async (ctx) => {
      if (!ctx.isMyTurn) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      setupAdditionalAction(engine, pi, heroIdx, ctx.cardHeroOwner ?? pi);
    },

    /**
     * After a spell resolves: Lv2/3 draw rider.
     *
     * The draw is now tied DIRECTLY to the additional-action grant —
     * fires only when the spell was just played AS Friendship's
     * additional action. Spells normally cast from the same hero
     * (regular Action / Main-phase plays) get no draw, and the per-
     * turn cap is enforced naturally by the additional action's
     * own `additionalActionAvail` token (granted once per turn,
     * consumed exactly once → draw at most once per turn). No
     * separate HOPT needed.
     *
     * Mandatory and silent: `engine.actionDrawCards` doesn't prompt,
     * so the player can't decline.
     */
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      // Styx 28.9.: Held und Zonen auf der Brettseite, gezogen wird vom Kontrolleur.
      const feld = ctx.cardHeroOwner ?? pi;
      const hps = gs.players[feld];

      // Gate on "was THIS spell played as Friendship's additional
      // action on THIS Hero?". server.js's spell-play path stamps
      // `ctx.viaAdditionalProvider` with the consumed provider inst
      // (or null when the play was a normal action). We require the
      // provider to be a Friendship card belonging to the same
      // (player, hero) pair as the listener — if Friendship-A's
      // additional action fired Heal on Hero-A and Friendship-B is
      // also on the board, only Friendship-A draws.
      //
      // Stack-instance gate (`provider.id !== ctx.card.id`): at Lv2/3
      // multiple Friendship copies are stacked in the same ability
      // slot — every copy is a separate cardInstance and runHooks
      // dispatches `afterSpellResolved` to ALL of them. Without this
      // ID match, each stacked Friendship would draw its full quota
      // (Lv3 → 3 listeners × 3 cards = 9 instead of 3). Only the
      // single instance whose additionalActionAvail token was
      // consumed draws.
      const provider = ctx.viaAdditionalProvider;
      if (!provider || provider.name !== 'Friendship') return;
      if (provider.owner !== feld || provider.heroIdx !== heroIdx) return;
      if (provider.id !== ctx.card?.id) return;

      // Sanity: the spell must still be a Support Magic Spell. The
      // additional-action filter already enforces this at play time,
      // but defensive: a future change to the filter shouldn't silently
      // start drawing on Trick / Destruction Magic.
      const spellData = ctx.spellCardData;
      if (!spellData || !hasSpellSchool(spellData, 'Support Magic')) return;

      const level = getFriendshipLevel(engine, feld, heroIdx);
      if (level < 2) return; // Lv1 grants the action but no draw

      const drawCount = level >= 3 ? 3 : 1;

      // Thalia, the Fun Fairy: while alive and not silenced on the same
      // side, "You do not draw cards through the effect of Friendship."
      // Skips the whole sparkle+draw rider — the additional action and
      // level reduction still work, only the draw is negated.
      const thaliaScript = loadCardEffect('Thalia, the Fun Fairy');
      if (thaliaScript?.hasActiveThaliaOnSide?.(engine, pi)) {
        engine.log('friendship_draw_negated', {
          player: ps.username,
          hero: hps.heroes[heroIdx]?.name,
          by: 'Thalia, the Fun Fairy',
        });
        return;
      }

      // Play sparkle animation on Friendship's ability zone
      const fe = engine.abilityStapelEintrag(feld, heroIdx, 'Friendship', { auchWildcard: true });
      if (fe) {
        engine._broadcastEvent('ability_activated', {
          owner: feld, heroIdx, zoneIdx: fe.slot, zoneKind: fe.art, abilityName: 'Friendship',
        });
      }
      await engine._delay(300);

      // Draw cards
      await engine.actionDrawCards(pi, drawCount);

      engine.log('friendship_draw', { player: ps.username, hero: hps.heroes[heroIdx]?.name, cards: drawCount, level });
    },

    /**
     * ★ Spielgestalter-Entscheidung 17.11.2026 (FRI-03): „use a Support Magic Spell as an additional Action with this Hero, then draw X cards" — die Zusatzaktion ist mit dem Einsatz
     * des Spells VERBRAUCHT. Wird der Spell negiert (nach der Zielwahl: MOE Shield, Storm Ring …), trifft die Negation nur den Spell: `afterSpellResolved` feuert dann nie, also feuert
     * dasselbe Ziehen (Lv2: 1, Lv3: 3) hier trotzdem. Der Geber (`viaAdditionalProvider`) kommt nur aus dem Weg „negiert nach der Zielwahl"; die Negation der GANZEN Karte in der Kette
     * (Silence, The Master's Plan …) meldet `zusatzaktionNachKettennegation` (unten, server.js `doPlaySpell`) — dort gibt es keinen `afterSpellPrevented` mit Geber.
     */
    afterSpellPrevented: async (ctx) => module.exports.hooks.afterSpellResolved(ctx),
  },

  /**
   * ★ Spielgestalter-Entscheidung 18.11.2026: „ja, Friendship zieht auch nach Negation". Wird der als Friendship-Zusatzaktion gespielte Support Spell IN DER KETTE ganz negiert (Silence,
   * The Master's Plan, Rusty Touch … — `executeCardWithChain` negiert die Karte, ihr Rumpf läuft nie), ist die Zusatzaktion trotzdem VERBRAUCHT (M1: der Beginn der Aktivierung verbraucht;
   * Friendships eigenes Once-per-turn gilt als genutzt) und der Spieler zieht trotzdem (Lv2: 1, Lv3: 3) — die Negation trifft nur den Spell, nicht Friendship. Lv1 setzt wie beim
   * aufgelösten Spell die Sperre „keine weiteren Support Magic Spells in diesem Zug" (server.js setzt sie nur im Pfad ohne Kettennegation).
   * Aufruf: server.js `doPlaySpell` im Zweig `chainResult.negated` anstelle von `restoreAdditionalAction` (Geber ohne diese Funktion bekommen die Zusatzaktion weiter zurück).
   * @param {object} provider  die verbrauchte Friendship-Instanz (`consumedInst`)
   * @param {{spellName:string, spellCardData:object}} info
   */
  async zusatzaktionNachKettennegation(engine, provider, info) {
    if (!provider || provider.name !== 'Friendship') return;
    const ctx = engine._createContext(provider, {
      spellName: info.spellName, spellCardData: info.spellCardData, viaAdditionalProvider: provider,
    });
    const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
    if (getFriendshipLevel(engine, feld, ctx.cardHeroIdx) === 1 && hasSpellSchool(info.spellCardData, 'Support Magic')) {
      sperreNachStufe1(engine, ctx.cardOwner);
    }
    await module.exports.hooks.afterSpellResolved(ctx);   // Lv2/Lv3: Thalia-Prüfung, Funkeln, Ziehen — derselbe Pfad wie beim aufgelösten Spell
  },
};
