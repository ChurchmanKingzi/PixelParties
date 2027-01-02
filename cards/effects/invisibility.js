// ═══════════════════════════════════════════
//  CARD EFFECT: "Invisibility"
//  Spell (Magic Arts Lv 1, Attachment).
//
//  "Attach this card to a Hero you control. That
//   Hero cannot be chosen by Attacks, Spells or
//   Creature effects by your opponent. If the
//   Hero chooses a target your opponent controls
//   with an Attack or Spell, deals damage to 1 or
//   more targets your opponent controls, or if
//   you control no other Heroes that can be
//   chosen by Attacks or Spells, send this card
//   to your discard pile."
//
//  Implementation
//  ──────────────
//  • Same Attachment shape as Curse / Gathering
//    Storm — the Spell self-places into a free
//    Support Zone of the chosen own Hero. Per-
//    target stamp lives on `hero.statuses.invisible`
//    (new status — registered alongside the
//    existing `untargetable` in the engine's
//    hero-targeting filter so the pool is SHARED:
//    if every hero on a side carries any
//    combination of `invisible` + `untargetable`,
//    the protection collapses and all are
//    choosable).
//  • Anti Magic gate at cast time (Lv 1 Spell).
//  • Als Ruling (Al 26.10.): auch ein Zauber, der als
//    ANHÄNGSEL an einen gegnerischen Helden gelegt wird
//    (Curse, Polymorph, Overheal Shock …), zählt als
//    „chooses a target your opponent controls with a
//    Spell" — wirkt der unsichtbare Held ihn, endet
//    Invisibility. `pickAttachmentHost` trägt den
//    gewählten Wirt ins Zielprotokoll des Zaubers
//    (`gs._spellDamageLog`) ein, Trigger (2) liest es.
//    Zauber eines ANDEREN eigenen Helden lassen sie liegen.
//  • Self-discard triggers:
//      (1) `onAttackDeclare` — Invisibility-Hero
//          attacks any opp target.
//      (2) `afterSpellResolved` — Invisibility-
//          Hero's Spell damaged any opp target
//          (the engine's damage log filled by the
//          standard pickers).
//      (3) `afterDamage` / `afterCreatureDamageBatch`
//          — any damage from Invisibility-Hero
//          landed on an opp Hero / Creature.
//          Covers paths the spell-log doesn't
//          (Attack damage routed through
//          `actionDealDamage` directly, hero-
//          effect damage, etc.).
//      (4) `onTurnStart` / `onTurnEnd` / `onHeroKO`
//          — periodic "no other choosable hero
//          on my side" check. Mirrors the
//          engine's pool-filter logic exactly: a
//          hero is "choosable by opp" iff the
//          filter would keep it (non-tagged when
//          others are non-tagged; all heroes
//          choosable when all are tagged).
//  • On `onCardLeaveZone` (self-discard OR
//    external destroy — Fire Bomb, Defending the
//    Gate cleanup, etc.), clear the host hero's
//    `invisible` status, but ONLY when this was
//    the last Invisibility on that hero (multi-
//    attach safe).
// ═══════════════════════════════════════════

const { attachmentHostsFor, attachToHero } = require('./_attachment-shared');
const { isCreatureSource } = require('./_hooks');
const CARD_NAME = 'Invisibility';

/** Free Support Zone slot index on `heroIdx` of `ps`, or -1. */
function findFreeSlot(ps, heroIdx) {
  const sz = ps.supportZones?.[heroIdx] || [];
  for (let si = 0; si < require('./_hooks').grundZonen(ps, heroIdx); si++) {
    if (((sz[si] || []).length) === 0) return si;
  }
  return -1;
}

/** Mirror of the engine's pool-filter logic — true iff at least one
 *  OTHER hero on the same side would be "choosable by opp" right now.
 *
 *  Filter shape (matches `_engine.js#promptDamageTarget` block):
 *    • A hero is "tagged" if it carries `invisible` OR `untargetable`.
 *    • If any hero on the side is non-tagged: only non-tagged are
 *      choosable. Other-non-tagged → choosable.
 *    • If every hero on the side is tagged: filter collapses, all are
 *      choosable. Other-tagged-other → also choosable.
 *
 *  Excludes the Invisibility-Hero itself ("OTHER heroes" in card
 *  text) and dead heroes.
 */
function _hasChoosableOtherHero(engine, pi, invisibilityHeroIdx, seite) {
  // Kontrolle statt Seite (Styx 28.9.): „Heroes you control" — der
  // Invisibility-Held selbst steht auf der Brettseite `seite` (übernommener Träger: nicht die des Kontrolleurs).
  const living = [];
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (h.hp <= 0) continue;
    living.push({ selbst: physOwner === seite && hi === invisibilityHeroIdx, h });
  }
  // Jack nach einem Hero-Kill: von gar nichts wählbar.
  const unwaehlbar = (h) => (h._targetBlockers || []).some(b => b.alle && (b.untilTurn == null || engine.gs.turn <= b.untilTurn));
  const nonTagged = living.filter(({ h }) =>
    !h.statuses?.untargetable && !h.statuses?.invisible && !unwaehlbar(h));
  if (nonTagged.length === 0) {
    // All-tagged → pool collapses → every living hero is choosable.
    return living.some(({ selbst, h }) => !selbst && !unwaehlbar(h));
  }
  return nonTagged.some(({ selbst }) => !selbst);
}

/** Kontrolle statt Seite (Styx 28.9.): Seite eines Zieleintrags. Helden
 *  (Eintrag oder rohe Referenz) zaehlen fuer ihren Kontrolleur,
 *  Kreaturen behalten `owner`. */
function _zielSeite(engine, t) {
  if (!t) return -1;
  const players = engine.gs.players || [];
  for (let p = 0; p < players.length; p++) {
    const heroes = players[p]?.heroes || [];
    const held = (t.type === 'hero' && t.owner === p) ? heroes[t.heroIdx]
      : (heroes.includes(t) ? t : null);
    if (held) return engine.heroSideOf(p, held);
  }
  return t.owner;
}

module.exports = {
  trefferEffekt: true,   // auch der verzögerte Schlag von Expedition (`meldeNurTreffer`, Entscheidung 139)
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'gold_sparkle' }, impactMs: 260 },

  requiresTarget: true,
  // ^ Tagged for Blinded gating (the Spell prompts for a target Hero).
  activeIn: ['hand', 'support'],

  /**
   * Playable iff:
   *   • At least one own Hero has a free Support Zone slot (to host
   *     the attachment), AND
   *   • At least one OTHER own living Hero exists (otherwise trigger
   *     (4) would fire on the same tick as the cast — pointless to
   *     play).
   */
  spellPlayCondition(gs, pi, engine) {
    // Eigene Regel bleibt: mindestens ZWEI lebende Helden (die Karte
    // braucht einen anderen Helden, der gewaehlt werden kann) plus ein
    // freier Platz — Letzteres ueber den geteilten Sammler.
    // Kontrolle statt Seite (Styx 28.9.)
    const living = engine
      ? engine.heroesControlledBy(pi).filter(e => e.hero.hp > 0).length
      : (gs.players[pi]?.heroes || []).filter(h => h?.name && h.hp > 0).length;
    return living >= 2 && attachmentHostsFor(gs, pi, engine).length > 0;
  },
  attachmentHosts(gs, pi, engine) { return attachmentHostsFor(gs, pi, engine); },

  /**
   * Umhaengen (Inheritance Ceremony, 12.10.): die Unsichtbarkeit liegt jetzt an einem anderen Helden — das Flag dort setzen (am alten hat es `onCardLeaveZone` genommen,
   * sofern keine zweite Kopie dort liegt).
   */
  async attachmentMovedToHost(engine, inst, { toOwner, toHeroIdx }) {
    const hero = engine.gs.players[toOwner]?.heroes?.[toHeroIdx];
    if (!hero?.name) return;
    if (!hero.statuses) hero.statuses = {};
    hero.statuses.invisible = true;   // engine-direkt-ok: Spiegel des Anhängsels am neuen Wirt (Umhängen prüft `canAttach…`)
    engine._broadcastEvent('play_zone_animation', { type: 'gold_sparkle', owner: toOwner, heroIdx: toHeroIdx, zoneSlot: -1 });
    engine.sync();
  },

  hooks: {
    onPlay: async (ctx) => {
      // Self-cast gate.
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const casterHeroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      // ── Pick host Hero ──
      // Build target list — every own living Hero with at least one
      // free Support slot. Honour the drag-drop hint
      // (`gs._attachmentZoneSlot`) when the player dropped on a
      // specific free slot of the caster Hero.
      // v650: Anlegen ueber den geteilten Vorgang (eigene Helden).
      const res = await attachToHero(ctx, CARD_NAME, {
        preferCaster: true,
        description: 'Choose a Hero you control to attach Invisibility to.',
        confirmLabel: '👻 Attach!', skipEnterHook: true,
      });
      if (!res) return;
      const destHero = res.host.heroIdx, destSlot = res.host.slotIdx, inst = res.inst;
      const destSeite = res.host.owner;   // Brettseite (Als Vorgabe 29.9.: auch ein uebernommener Held)
      const destHeroObj = gs.players[destSeite]?.heroes?.[destHero];
      if (!destHeroObj.statuses) destHeroObj.statuses = {};
      destHeroObj.statuses.invisible = true;   // engine-direkt-ok: Spiegel des Anhängsels — Anlegen über `attachToHero` (Tore: Anti Magic, Kontroll-Schutz)

      engine._broadcastEvent('play_zone_animation', {
        type: 'gold_sparkle', owner: destSeite, heroIdx: destHero, zoneSlot: -1,
      });
      await engine._delay(400);

      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: destHero,
        _skipReactionCheck: true, _anhaengselAnleger: pi,
      });

      engine.log('invisibility_attached', {
        player: ps.username, hero: destHeroObj.name,
      });
      engine.sync();
    },

    /**
     * Self-discard trigger (1): Invisibility-Hero attacks any opp
     * target. `onAttackDeclare` fires after target pick, before
     * damage — captures the "chooses with an Attack" event even when
     * the Attack gets fully negated by a reaction afterwards.
     */
    onAttackDeclare: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      const src = ctx.source;
      if (src?.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
      if (!ctx._engine.quelleIstHeld(src, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;

      const oppIdx = ctx._engine.opponentOf(ctx.cardOwner);
      const targets = Array.isArray(ctx.target)
        ? ctx.target
        : (ctx.target ? [ctx.target] : []);
      if (targets.some(t => _zielSeite(ctx._engine, t) === oppIdx)) {
        await _selfDiscard(ctx, 'attacked_opp');
      }
    },

    /**
     * Self-discard trigger (2): Invisibility-Hero's Spell damaged
     * 1+ opp targets. `afterSpellResolved` carries the damage log
     * (built up by `promptDamageTarget` / `promptMultiTarget` and the
     * AoE / manual-loop spells via `gs._spellDamageLog`).
     */
    afterSpellResolved: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      if (ctx.casterIdx !== ctx.cardOwner) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: gleicher Index reicht nicht — gleiche Brettseite (geliehener Held).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      const oppIdx = ctx._engine.opponentOf(ctx.cardOwner);
      const dmg = ctx.damageTargets || [];
      // auch gewählt, ohne zu schaden (Refreshing Night, Kidnapping …): die Wahl steht am Protokoll des Gusses
      const gewaehlt = (ctx._engine.gs._spellDamageLog?._treffer || []).filter(t => t.gewaehlt && t.srcSide === ctx.cardOwner);
      if ([...dmg, ...gewaehlt].some(t => (t.kontrolleur ?? ctx._engine.zielSeiteBeiWahl(t, t.owner)) === oppIdx)) {
        await _selfDiscard(ctx, 'spell_targeted_opp');
      }
    },

    // „chooses": auch eine Karte, die erst NACH der Zielwahl negiert wurde (Anti Magic Shield, Invisibility Cloak), hat gewählt; in der Kette negiert, wurde nie gewählt.
    afterSpellPrevented: (ctx) => negiertNachWahl(ctx),
    afterAttackPrevented: (ctx) => negiertNachWahl(ctx),

    /**
     * Self-discard trigger (3a): direct hero damage from
     * Invisibility-Hero to opp Hero. `afterDamage` fires per-hit so
     * a single direct damage call lands here. Covers Attack damage
     * routed straight through `actionDealDamage` without going
     * through `afterSpellResolved`'s damage log (some heavy hero-
     * effect attacks etc.).
     */
    afterDamage: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      if (ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
      // W24b N2-01: „the Hero chooses" — der Effekt einer Kreatur im Support des Trägers ist ihr eigener, nicht der des Helden.
      if (isCreatureSource(ctx._engine, ctx.source)) return;
      // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
      if (!ctx._engine.quelleIstHeld(ctx.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;
      if ((ctx.amount || 0) <= 0) return;
      const oppIdx = ctx._engine.opponentOf(ctx.cardOwner);
      // `ctx.target` here is the damaged Hero object — locate its owner.
      const engine = ctx._engine;
      const tgtOwner = engine._findHeroOwner ? engine._findHeroOwner(ctx.target) : -1;
      // Kontrolle statt Seite (Styx 28.9.)
      if (tgtOwner >= 0 && engine.heroSideOf(tgtOwner, ctx.target) === oppIdx) {
        await _selfDiscard(ctx, 'damaged_opp_hero');
      }
    },

    /**
     * Self-discard trigger (3b): creature-batch damage from
     * Invisibility-Hero. `afterCreatureDamageBatch` fires once per
     * batch with all damaged Creature entries.
     */
    afterCreatureDamageBatch: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      const oppIdx = ctx._engine.opponentOf(ctx.cardOwner);
      for (const e of (ctx.entries || [])) {
        if (!e || e.cancelled) continue;
        if ((e.amount || 0) <= 0) continue;
        if (isCreatureSource(ctx._engine, e.source)) continue;   // W24b N2-01: Kreatureneffekt ≠ Effekt des Helden
        const srcHeroIdx = e.source?.heroIdx;
        if (srcHeroIdx !== ctx.cardHeroIdx) continue;
        const srcOwner = e.source?.heroOwner ?? e.source?.owner ?? e.sourceOwner;
        if (srcOwner !== (ctx.cardHeroOwner ?? ctx.cardOwner)) continue;   // Styx 28.9.: Brettseite
        const tgtOwner = e.inst?.controller ?? e.inst?.owner;
        if (tgtOwner === oppIdx) {
          await _selfDiscard(ctx, 'damaged_opp_creature');
          return;
        }
      }
    },

    /**
     * Self-discard trigger (4) — periodic "no other choosable hero"
     * check. Fires at every turn boundary and on every hero death,
     * which is when the side's choosable-hero set realistically
     * changes (statuses can change mid-turn but the rare cases are
     * picked up at the next turn tick — the protection just stays
     * one tick longer, never breaks correctness).
     */
    onTurnStart: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      await _maybeDiscardForNoOthers(ctx);
    },
    onTurnEnd: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      await _maybeDiscardForNoOthers(ctx);
    },
    onHeroKO: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      await _maybeDiscardForNoOthers(ctx);
    },
    // Auch die Übernahme des letzten anderen Helden lässt keinen wählbaren übrig.
    onTakeControl: async (ctx) => {
      if (ctx.targetType !== 'hero' || ctx.card.zone !== 'support') return;
      await _maybeDiscardForNoOthers(ctx);
    },

    /**
     * Cleanup — when Invisibility leaves the Support Zone for ANY
     * reason (self-discard, Fire Bomb, Cosmic Manipulation, …),
     * clear the host hero's `invisible` flag. Multi-attach safe:
     * only clears when no other Invisibility instance remains on
     * the same hero.
     */
    onCardLeaveZone: async (ctx) => {
      const card = ctx.card;
      if (!card || card.name !== CARD_NAME) return;
      if (ctx.leavingCard?.id !== card.id) return;
      if (ctx.fromZone !== 'support') return;

      const engine = ctx._engine;
      const hostOwner = card.owner;
      const hostHeroIdx = ctx.fromHeroIdx ?? card.heroIdx;
      const hero = engine.gs.players[hostOwner]?.heroes?.[hostHeroIdx];
      if (!hero?.statuses?.invisible) return;

      // Other Invisibility copies still attached?
      const otherInvisibilities = engine.cardInstances.some(c =>
        c.id !== card.id
        && c.name === CARD_NAME
        && c.zone === 'support' && !c.faceDown
        && c.owner === hostOwner
        && c.heroIdx === hostHeroIdx,
      );
      if (otherInvisibilities) return;

      delete hero.statuses.invisible;   // engine-direkt-ok: Aufräumen — die letzte Kopie verlässt den Wirt
      engine.log('invisibility_cleared', {
        target: hero.name,
      });
      engine.sync();
    },
  },
};

async function negiertNachWahl(ctx) {
  if (ctx.card.zone !== 'support' || ctx.casterIdx !== ctx.cardOwner || ctx.heroIdx !== ctx.cardHeroIdx) return;
  if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
  const gewaehlt = ctx._engine.gs._spellDamageLog?._gewaehlt || [];
  if (gewaehlt.some(t => t.von === ctx.cardOwner && t.seite === ctx._engine.opponentOf(ctx.cardOwner))) await _selfDiscard(ctx, 'chose_opp_negated');
}

/** Discard this Invisibility instance to the caster's discard pile.
 *  Idempotent via `inst.zone !== 'support'` short-circuit. The
 *  `onCardLeaveZone` listener above handles the status-clear so this
 *  helper just needs to drive the destroy.
 */
async function _selfDiscard(ctx, reason) {
  const engine = ctx._engine;
  if (!ctx.card || ctx.card.zone !== 'support') return;
  // Auftritt links am Feld (Als Regel 21.8.: „Invisibility, wenn sie
  // sich selbst mit ihrem Effekt entfernt"). In der gemeinsamen
  // Abwurffunktion, damit ALLE vier Ausloeser ihn bekommen.
  await engine.announceHookActivation(CARD_NAME, ctx.cardOwner);
  engine.log('invisibility_self_discard', {
    player: engine.gs.players[ctx.cardOwner]?.username,
    reason,
  });
  await engine.actionDestroyCard(
    { name: CARD_NAME, owner: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? ctx.cardOwner },   // Als Befund 29.9.: Brettseite des Wirkers
    ctx.card,
    { ignoreGateShield: true },
  );
}

/** Trigger (4) check — discard Invisibility if no OTHER own Hero is
 *  currently choosable by the opponent. */
async function _maybeDiscardForNoOthers(ctx) {
  const engine = ctx._engine;
  const ps = engine.gs.players[ctx.cardOwner];
  if (!ps) return;
  if (_hasChoosableOtherHero(engine, ctx.cardOwner, ctx.cardHeroIdx, ctx.cardHeroOwner ?? ctx.cardOwner)) return;
  await _selfDiscard(ctx, 'no_other_choosable_hero');
}
