// ═══════════════════════════════════════════
//  CARD EFFECT: "Saint Nicolas"
//  Hero — 450 HP, 40 ATK
//  Starting abilities: Adventurousness, Adventurousness
//
//  Two interlocking effects:
//
//  1. POTION REDIRECT (board-wide aura) — while
//     Saint Nicolas is in play AND active (alive,
//     not Frozen/Stunned/Negated), every Potion
//     EITHER player resolves is added to the
//     user's OPPONENT's hand instead of being
//     deleted. Listens on `afterPotionUsed` and
//     flips `placed: true` to suppress the
//     engine's default delete.
//
//  2. ACTION TAX — to perform an Action with
//     Saint Nicolas, the player must mark a
//     Potion to give to their opponent. Three-
//     phase commit through the engine:
//
//       a. `canPerformAction` (sync gate): refuses
//          any action when no Potion is in hand,
//          so the UI greys out hand plays and
//          ability activations under this Hero.
//          See `engine.canHeroPerformAction`.
//
//       b. `payHeroActionCost` (async, pre-action):
//          prompts the player to pick a Potion.
//          Cancelling refuses the action entirely.
//          On pick, the chosen instance gets a
//          `_stNicolasEscrowed` counter and the
//          slot index is exposed via
//          `ps._stNicolasEscrowedHandIdx` so the
//          client can paint a marker. The Potion
//          stays in the player's hand at this
//          point — no transfer yet.
//
//       c. `commitHeroActionCost` transfers the
//          escrowed Potion to opp's hand BEFORE the
//          action resolves (Spielgestalter
//          26.12.2026, like Santa Klaus): once the
//          card is shown to the opponent and can no
//          longer be cancelled, resp. right before a
//          Creature lands. The engine drives this
//          (`_gewirkt-preis-shared.js`); a negated
//          action still pays (ruling 23.12.2026).
//          `refundHeroActionCost` (action cancelled)
//          just clears the escrow marker, leaving
//          the Potion in hand.
//
//  Tactical loop: opp uses a Potion → my Saint
//  Nicolas's aura redirects it to my hand → I
//  spend it as the action-tax on my next Saint
//  Nicolas Action → opp gets it back → opp uses
//  it again, perpetuating the cycle.
// ═══════════════════════════════════════════

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');
const CARD_NAME = 'Saint Nicolas';
const { hasCardType } = require('./_hooks');
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)

/**
 * Styx 28.9.: Held und die Hand, die die Potion stellen muss. Die Engine
 * ruft mit der Brettseite (Aktionsgate, Aktionsliste) oder mit dem
 * Kontrolleur (validateActionPlay bei Uebernahme) — steht an `pi` nicht
 * Nicolas, ist er der geliehene Held der Gegenseite. Die Hand gehoert
 * immer dem Kontrolleur.
 */
function heldUndHand(gs, pi, hi) {
  let hero = gs.players[pi]?.heroes?.[hi];
  if (!hatEffekt(hero, CARD_NAME)) {
    const fremd = (gs.players || []).map(p => p?.heroes?.[hi])
      .find(h => hatEffekt(h, CARD_NAME) && h.charmedBy === pi);
    if (fremd) hero = fremd;
  }
  const ctrl = hero?.charmedBy ?? hero?.permaControlBy ?? pi;
  return { hero, ps: gs.players[ctrl], seite: gs.players.findIndex(p => p?.heroes?.[hi] === hero) };
}

/**
 * ★ W7b (H03-14, Al 14.10.): Kann die Gegenseite die Pflicht-Karte ueberhaupt annehmen? Unter Hand-Sperre oder Such-Sperre
 * ("cannot ... add cards to your hand") des Gegners liefert `actionTransferCardToOppHand` `false` - der „must"-Preis wuerde nie
 * faellig, die Aktion waere gratis. Darum ist sie dann gesperrt (wie Cool Presents). `ps` = Hand des Kontrolleurs.
 */
function _gegnerKannAnnehmen(engine, gs, ps) {
  const ctrl = (gs.players || []).indexOf(ps);
  if (ctrl >= 0 && gegnerHandGesperrt(gs, ctrl)) return false;   // Spielgestalter 16.12.: Sperre der Gegnerhand (Slow, At the Source of the Light ...) - Nicolas kann nicht agieren, wie ohne Potion
  if (ctrl < 0 || !engine?._isSearchBlocked) return true;
  return !engine._isSearchBlocked(engine.opponentOf(ctrl), {}, 'deck');
}

/**
 * Hand indices of Potion-type cards in `ps`'s hand. Used by both the
 * `canPerformAction` gate (zero-length → block Actions) and the
 * pay-cost picker (one entry → auto-mark, multiple → prompt).
 */
function _potionIndicesInHand(ps, cardDB, engine, nurFreie = false) {
  const out = [];
  for (let i = 0; i < (ps.hand || []).length; i++) {
    const cd = cardDB[ps.hand[i]];
    if (cd?.cardType === 'Potion' && !engine?._istAufloesendeHandkarte?.(ps, i)) out.push(i);   // die gerade gespielte Potion (Monster in a Bottle) ist keine Handkarte mehr
  }
  // Seine Reactions, die noch unaufgelöst in der Kette liegen, zahlen jede ihre Potion beim Auflösen: so viele sind schon vergeben.
  const gs = engine?.gs, sitz = gs ? gs.players.indexOf(ps) : -1;
  const vergeben = sitz < 0 || !engine.offeneReactions ? 0
    : engine.offeneReactions((l, seite) => l.owner === sitz && (l.cardType !== 'Creature' || l.preisOffen) && hatEffekt(gs.players[seite]?.heroes?.[l.casterHeroIdx], CARD_NAME) && !engine._isHeroEffectSilenced(seite, l.casterHeroIdx)).length;
  // Schon versprochene Potions (Aktion in einer Aktion: Coffee, Learning …) zählen nicht noch einmal.
  for (let e = ps._stNicolasEscrow; e; e = e.vorher) {
    const j = out.indexOf(e.handIdx) >= 0 && ps.hand[e.handIdx] === e.cardName ? out.indexOf(e.handIdx) : out.findIndex(i => ps.hand[i] === e.cardName);
    if (j >= 0) out.splice(j, 1);
  }
  return nurFreie && vergeben > 0 ? out.slice(0, Math.max(0, out.length - vergeben)) : out;
}

/**
 * Hero active check — Saint Nicolas only enforces its rules while it
 * can actually act. Frozen / Stunned / Negated / dead Hero short-
 * circuits both the aura and the action tax.
 */
function _heroActive(engine, inst) {
  const hero = engine.gs?.players?.[inst.owner]?.heroes?.[inst.heroIdx];
  return !!hero?.name && hero.hp > 0 && !engine._isHeroEffectSilenced(inst.owner, inst.heroIdx);   // auch Mummy Token, Piggyfied Hero
}

/**
 * Resolve the cardInstance for the currently escrowed Potion. Robust
 * to hand reshuffling between pay and commit: looks up by `instId`
 * first, then falls back to the stored cardName + handIdx.
 */
function _findEscrowedInst(engine, ps) {
  const esc = ps?._stNicolasEscrow;
  if (!esc) return null;
  if (esc.instId) {
    const byId = engine.cardInstances.find(c => c.id === esc.instId);
    if (byId && byId.zone === 'hand') return byId;
  }
  if (esc.cardName) {
    const byName = engine.cardInstances.find(c =>
      c.zone === 'hand' && c.owner === esc.ownerPi && c.name === esc.cardName,
    );
    if (byName) return byName;
  }
  return null;
}

function _clearEscrow(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return;
  const inst = _findEscrowedInst(engine, ps);
  if (inst?.counters) delete inst.counters._stNicolasEscrowed;
  _einsZurueck(ps);
}

/**
 * Skill Test: Wer bekommt die benutzte Potion? Der Gegner, den sie getroffen hat (Ziel bzw. Fokus dieser Karte); sonst wählt der Benutzer (Spielgestalter 1.1.2027).
 * Im Duell immer der eine Gegner.
 */
async function empfaenger(engine, pi) {
  const gs = engine.gs;
  if (!gs.skillTest) return engine.opponentOf(pi);
  const nimmt = (s) => !gs.players[s]?.handLocked;
  const getroffen = gs._stAntwort ? gs._stAntwort.wahl?.[pi] : gs.stFocus?.[pi];
  if (Number.isInteger(getroffen) && require('./_opp').sitzLebt(gs, getroffen)) return getroffen;
  let sitz = null;
  await engine.mitGewaehltemGegner(pi, CARD_NAME, 'Choose the opponent who adds the used Potion to their hand.', nimmt, () => { sitz = engine.opponentOf(pi); });
  return sitz;
}

/** Oberste Marke abnehmen; die der äußeren Aktion (`vorher`) gilt weiter. */
function _einsZurueck(ps) {
  const vorher = ps._stNicolasEscrow?.vorher;
  if (vorher) ps._stNicolasEscrow = vorher; else delete ps._stNicolasEscrow;
}

module.exports = {
  activeIn: ['hero'],
  // Zuletzt: er ersetzt nur das LÖSCHEN („instead of being deleted") — wer die Potion vorher nehmen darf (Sparrow, Biomancy), wird immer erst gefragt, egal wer links steht.
  hookPriority: { afterPotionUsed: -100 },
  potionsToOpponentHand: true,   // Fahne fuer `engine._potionAuraAktiv` (Gegnerhand-Sperre: keine Traenke, solange die Aura steht)

  /**
   * Gate hand plays. Spell / Attack / Creature plays under Saint
   * Nicolas require ≥1 Potion in hand. Abilities are free-attach
   * (no Action consumed on the play itself). Artifacts / Potions /
   * Hero cards fall through.
   *
   * If Saint Nicolas is currently silenced (negated/frozen/stunned)
   * his rule doesn't project — the player acts normally without the
   * Potion requirement, same as if he weren't on the board.
   */
  canPlayCard(gs, pi, hi, cd, engine, herkunft) {
    if (!cd) return true;
    // ★ Spielgestalter 14.12.2026: „place" ist keine Action dieses Helden (Deepsea-Tauschplatz, 500 Piranhas) — keine Potion-Steuer, keine Sperre
    // (`herkunft.platzieren` aus `engine.validateActionPlay`; die Steuer selbst überspringt server.js `doPlayCreature`).
    if (herkunft?.platzieren) return true;
    // Eine Surprise zu aktivieren ist keine Action (Spielgestalter 31.12.2026): keine Potion nötig, keine fällig.
    if (herkunft && !herkunft.fromHand && hasCardType(cd, 'Surprise')) return true;
    const t = cd.cardType;
    if (t !== 'Spell' && t !== 'Attack' && t !== 'Creature') return true;
    const { hero, ps, seite } = heldUndHand(gs, pi, hi);
    if (!hero || engine._isHeroEffectSilenced(seite, hi)) return true;
    if (!ps) return true;
    if (!_gegnerKannAnnehmen(engine, gs, ps)) return false;   // W7b (H03-14)
    const db = engine._getCardDB();
    return _potionIndicesInHand(ps, db, engine, true).length > 0;
  },

  /**
   * Generic Action gate (consulted by `engine.canHeroPerformAction`).
   * Refuses every action-slot-consuming play / activation when no
   * Potion is in hand — the player literally cannot pay the tax.
   * Silenced (negated/frozen/stunned) Saint Nicolas exempts the
   * rule, matching `canPlayCard` above.
   */
  canPerformAction(gs, pi, hi, engine) {
    const { hero, ps, seite } = heldUndHand(gs, pi, hi);
    if (!hero || engine._isHeroEffectSilenced(seite, hi)) return true;
    if (!ps) return true;
    if (!_gegnerKannAnnehmen(engine, gs, ps)) return false;   // W7b (H03-14)
    const db = engine._getCardDB();
    return _potionIndicesInHand(ps, db, engine, true).length > 0;
  },

  /**
   * Phase a — pre-action cost prompt. Fires from doPlaySpell /
   * doPlayCreature / doActivateAbility BEFORE the action begins
   * resolving. Player picks a Potion to commit; the pick is escrowed
   * (marked in hand) but not yet transferred.
   *
   * Returns false on player cancel → engine refuses the action.
   * Returns 'gemerkt' (true when nothing is owed) → the engine calls
   * commitHeroActionCost before the action resolves, or
   * refundHeroActionCost if it is cancelled first.
   */
  async payHeroActionCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (!_heroActive(engine, ctx.card)) return true; // inactive — skip cost
    const ps = engine.gs.players[pi];
    if (!ps) return true;
    const cardDB = engine._getCardDB();
    // Stale escrow from an earlier turn — wipe it. One of THIS turn belongs
    // to the outer action still resolving (`vorher`) and stays committed.
    while (ps._stNicolasEscrow && ps._stNicolasEscrow.turn !== engine.gs.turn) _clearEscrow(engine, pi);
    const indices = _potionIndicesInHand(ps, cardDB, engine);
    if (indices.length === 0) return false; // shouldn't reach here past canPerformAction

    let chosenIdx;
    if (indices.length === 1) {
      chosenIdx = indices[0];
    } else {
      const result = await engine.promptGeneric(pi, {
        type: 'pickHandCard',
        giftToOpponent: true,   // CPU-Leitplanke Crystals: Lastkarten zuerst verschenken
        title: CARD_NAME,
        description: 'Choose a Potion to give to your opponent. Your Action will resolve once you confirm.',
        eligibleIndices: indices,
        // Stronger visual cue than the standard purple-dashed picker
        // outline — Saint Nicolas's pick is mandatory and ties the
        // action's success to it, so the eligible Potions glow and
        // pulse to draw the eye. Client reads the flag in app-board.
        highlightStyle: 'urgent',
        cancellable: !ctx.pflicht,   // `pflicht`: die Action ist schon geschehen (Beschwörung per Effekt), nur noch die Wahl der Potion
        cancelLabel: 'Cancel Action',
      });
      if (!result || result.cancelled || result.handIndex == null) return false;
      chosenIdx = result.handIndex;
    }

    // Stamp the escrow. Inst id makes the marker robust to hand
    // reshuffling between pay and commit (a sibling card discarding,
    // a draw filling the gap, etc.). Name + handIdx are fallbacks for
    // the rare case where the inst gets untracked mid-flight.
    const cardName = ps.hand[chosenIdx];
    const inst = engine.cardInstances.find(c =>
      c.zone === 'hand' && c.owner === pi && c.name === cardName,
    );
    if (!inst) return false;
    if (!inst.counters) inst.counters = {};
    inst.counters._stNicolasEscrowed = true;
    ps._stNicolasEscrow = {
      instId: inst.id,
      cardName,
      handIdx: chosenIdx,
      ownerPi: pi,
      turn: engine.gs.turn,
      vorher: ps._stNicolasEscrow || null,
    };
    engine.sync();
    return 'gemerkt';   // etwas versprochen: die Engine uebergibt es vor der Wirkung (`true` = nichts zu zahlen)
  },

  /**
   * Phase c — transfer the escrowed Potion to opp's hand. Called once
   * the action is committed and BEFORE it resolves; its steps and
   * animations wait until the Potion has arrived.
   */
  async commitHeroActionCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps?._stNicolasEscrow) return;

    const esc = ps._stNicolasEscrow;
    const inst = _findEscrowedInst(engine, ps);
    if (inst?.counters) delete inst.counters._stNicolasEscrowed;

    // Find the current hand index by name (may have shifted if a
    // sibling card resolved before this commit fires).
    let handIdx = ps.hand.indexOf(esc.cardName);
    // If multiple copies, prefer the inst's tracked position via the
    // rank-by-name walk the splice interceptor maintains. Fallback to
    // the first occurrence above.
    if (inst && handIdx >= 0) {
      let rank = 0, seen = 0;
      for (const c of engine.cardInstances) {
        if (c.zone !== 'hand') continue;
        if (c.owner !== pi) continue;
        if (c.name !== esc.cardName) continue;
        if (c.id === inst.id) { rank = seen; break; }
        seen++;
      }
      // Walk hand for the Nth occurrence
      let count = 0;
      for (let i = 0; i < ps.hand.length; i++) {
        if (ps.hand[i] === esc.cardName) {
          if (count === rank) { handIdx = i; break; }
          count++;
        }
      }
    }

    _einsZurueck(ps);
    if (handIdx < 0) {
      engine.sync();
      return;
    }
    await engine.mitGegner(pi, CARD_NAME, 'Choose the opponent who adds your Potion to their hand.', null, () => engine.actionTransferCardToOppHand(pi, handIdx, { source: CARD_NAME }));
    engine.log('saint_nicolas_tax_paid', {
      player: ps.username, potion: esc.cardName, _geheim: ['potion'],
    });
  },

  /**
   * Phase c-fail — action cancelled. Clear the escrow so
   * the marked Potion stays in hand unaffected.
   */
  async refundHeroActionCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    _clearEscrow(engine, pi);
    engine.sync();
  },

  hooks: {
    /**
     * Board-wide Potion redirect. Whenever ANY player resolves a
     * Potion, route it to the user's opponent's hand instead of the
     * deleted pile. Sets `ctx.placed = true` to suppress the engine's
     * default delete. A ctx flag (`_stNicolasHandled`) dedupes across
     * multiple Saint Nicolases on the board.
     */
    afterPotionUsed: async (ctx) => {
      if (ctx.placed) return;
      if (ctx._stNicolasHandled) return;
      const engine = ctx._engine;
      // Boulder in a Bottle liegt schon als Fels auf dem Brett; sein eigenes `afterPotionUsed` setzt `placed` erst nach uns (wie bei Biomancy).
      if (ctx.potionName === 'Boulder in a Bottle' && engine.gs._boulderSelbstPlatziert != null
          && engine.cardInstances.some(c => c.id === engine.gs._boulderSelbstPlatziert && c.zone === 'support')) return;
      const inst = ctx.card;
      if (!inst || !_heroActive(engine, inst)) return;

      const userPi = ctx.potionOwner;
      if (userPi == null || userPi < 0) return;
      const tgtPi = await empfaenger(engine, userPi);
      const tgtPs = engine.gs.players[tgtPi];
      if (!tgtPs) return;
      if (tgtPs.handLocked) return;

      const ausStapel = !!ctx._reaktion || !!ctx.imStapel || ctx.fromHandIndex === -1;   // Sparrow/Biomancy haben sie für ihre Frage schon sichtbar abgelegt, als Reaktion gespielt bzw. selbst-räumend (Elixir of Quickness): die Potion liegt schon im Gelöscht-Stapel
      const handIdx = tgtPs.hand.length;
      await engine.handZugangFenster(tgtPs, ctx.potionName, { source: CARD_NAME, ohneInstanz: true, originalOwner: ctx.pileOwner ?? userPi });   // Vampire on Fire löscht sie in den Stapel ihres Besitzers
      try { engine._autoRevealOnEnterHand?.(tgtPi, handIdx, ctx.potionName); } catch {}
      try {
        const fresh = engine._trackCard?.(ctx.potionName, tgtPi, 'hand');
        if (fresh) fresh.originalOwner = ctx.pileOwner ?? userPi;   // gestohlene Potion bleibt die ihres ursprünglichen Besitzers
      } catch {}

      try {
        engine._broadcastEvent('play_pile_transfer', {
          fromOwner: ausStapel ? (ctx.pileOwner ?? userPi) : userPi, toOwner: tgtPi,
          cardName: ctx.potionName,
          from: ausStapel ? 'deleted' : 'hand', to: 'hand',
          fromHandIdx: ctx.fromHandIndex,
          toHandIdx: handIdx,
        });
      } catch {}

      if (typeof ctx.setFlag === 'function') {
        ctx.setFlag('placed', true);
        ctx.setFlag('_stNicolasHandled', true);
      } else {
        ctx.placed = true;
        ctx._stNicolasHandled = true;
      }

      engine.log('saint_nicolas_potion_redirect', {
        potion: ctx.potionName,
        from: engine.gs.players[userPi]?.username,
        to: tgtPs.username,
      });
    },
  },
};
