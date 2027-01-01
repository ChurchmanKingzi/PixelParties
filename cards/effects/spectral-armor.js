// ═══════════════════════════════════════════
//  CARD EFFECT: "Spectral Armor"
//  Spell (Reaction, Magic Arts / Support Magic Lv1)
//
//  Play this card immediately when a target you
//  control would take any damage. Halve that
//  damage (rounded up).
//
//  Wiring — two entry points, consolidated UX:
//
//   1. `isPostTargetReaction` (primary) — fires
//      ONCE per damage source after targets are
//      determined. If 2+ of the activator's targets
//      (Heroes, Creatures) are in the target list,
//      the player chooses WHICH ONE gets the halve.
//      The chosen target is stamped via `engine.addSpectralArmorMark`;
//      `_actionDealDamageImpl` consumes the mark
//      before damage applies and halves the amount
//      in-flight.
//
//   2. `isPreDamageReaction` (fallback) — fires
//      per-Hero for damage paths that don't route
//      through the post-target hub (direct
//      `actionDealDamage` from recoil, status
//      ticks, etc.). Gated by the per-source
//      `_saPromptedFor` flag so it never re-prompts
//      after the post-target window has fired.
//
//  Dedup: per-player `_saPromptedFor[pi]` is set in
//  `postTargetCondition` (covers both accept AND
//  decline paths) and in `preDamageCondition`. All
//  three flags + the halve-marks are cleared at
//  chain-resolve.
//
//  CPU decision-making (preDamage path only):
//    • PUZZLE mode → activate iff halving would
//      save the targeted Hero from lethal damage.
//    • COMBAT mode → MCTS-evaluate "halve now vs
//      hold for later" via `mctsPickFromOptions`.
//      The rollout naturally weighs whether the
//      target is worth protecting, whether the
//      damage is lethal, whether opp has bigger
//      hits queued, and what the rest-of-turn
//      score looks like with vs without the
//      Spectral Armor still in hand.
// ═══════════════════════════════════════════

const CARD_NAME = 'Spectral Armor';

const MARKE = require('./_treffer-marke');   // Schutz gilt je Ziel UND Quelle
/** Bamboo Shield, Sculpture Guards haben den Schaden an diesem Ziel schon negiert: nichts mehr zu halbieren. */
const _zielNegiert = (engine, t, quelle) => !!engine && MARKE.schonNegiert(engine, t.cardInstance ? { inst: t.cardInstance } : { seite: t.owner, heroIdx: t.heroIdx }, quelle);
function angebotVergessen(ctx) { const gs = ctx._engine.gs; if (gs._saPromptedFor) delete gs._saPromptedFor; }

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'spectral_armor' }, impactMs: 260,
  },

  // Cards.json subtype 'Reaction' + engine validateActionPlay's
  // reaction-subtype filter block proactive Main-Phase casts.
  canActivate: () => false,
  neverPlayable: true,
  // Active in hand (defensive) and discard (where the card lands once
  // the post-target framework consumes it). Both zones host the
  // beforeDamage / onChainResolve hooks below.
  activeIn: ['hand', 'discard'],

  // ── Batch-level (consolidated multi-target prompt) ──────────────
  isPostTargetReaction: true,

  postTargetCondition(gs, pi, engine, targetedTargets, sourceCard, opts) {
    // Spectral Armor's text is strictly "when a target you control
    // would take ANY DAMAGE". The post-target hub also fires for pure
    // non-damage targeting (Disruption Ray, Icy Slime, …); bail there
    // so it never chains to a Spell/effect that deals no damage.
    if (opts && (opts.dealsDamage === false || opts.nullSchaden)) return false;
    // v1378: je HELD und QUELLE, nicht mehr je Spieler (s. `_dedupKey`).
    // Kontrolle statt Seite (Styx 28.9.): Merker am PHYSISCHEN Helden
    // (t.owner), wie ihn der Pre-Damage-Rueckfall bildet.
    const offen = _collectOwnedTargets(gs, pi, targetedTargets)
      .filter(t => !_zielNegiert(engine, t, sourceCard))
      .filter(t => !_alreadyPrompted(gs, _zielKey(gs, t, sourceCard)));
    if (!offen.some(t => t.type === 'hero')) return false;   // nur Creatures getroffen: deren eigenes Schadensfenster fragt
    // Side effect — covers decline path. Once the prompt is offered
    // (accept or decline), the pre-damage fallback stays quiet for
    // exactly these Heroes and THIS source.
    for (const t of offen) _markPrompted(gs, _zielKey(gs, t, sourceCard));
    return true;
  },

  async postTargetResolve(engine, pi, targetedTargets, sourceCard /*, opts */) {
    const candidates = _collectOwnedTargets(engine.gs, pi, targetedTargets).filter(t => !_zielNegiert(engine, t, sourceCard));
    if (candidates.length === 0) return { effectNegated: false };

    let picked;
    if (candidates.length === 1) {
      picked = candidates[0];
    } else {
      const result = await engine.promptEffectTarget(pi, candidates.map(c => ({
        id: c.id, type: c.type,
        owner: c.owner, heroIdx: c.heroIdx, cardName: c.cardName,
        ...(c.cardInstance ? { slotIdx: c.slotIdx, cardInstance: c.cardInstance } : {}),
      })), {
        title: CARD_NAME,
        description: 'Choose the target whose incoming damage is halved.',
        exclusiveTypes: false,
        confirmLabel: '🛡️ Halve!',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: die Reaktion ist schon gespielt
        anwenderWahl: true,   // „which of MY targets": keine Surprise, keine Reaktion, keine Umleitung gegen die eigene Karte
        maxTotal: 1,
      });
      picked = (result && result.length > 0)
        ? (candidates.find(c => c.id === result[0]) || candidates[0])
        : candidates[0];
    }

    MARKE.setzen(engine, '_saMarks', picked.cardInstance ? _keyForInst(picked.cardInstance) : _keyForHero(picked.owner, picked.heroIdx), sourceCard);
    engine.log('spectral_armor_prompt_accepted', {
      player: engine.gs.players[pi]?.username, target: picked.cardName,
    });
    engine.sync();
    return { effectNegated: false };
  },

  // ── Per-hero fallback (direct hero damage paths) ─────────────────
  isPreDamageReaction: true,

  preDamageCondition(gs, ownerIdx, _engine, _target, heroIdx, source, amount, _type, flags) {
    if (!(amount > 0)) return false;
    if (_engine && MARKE.schonNegiert(_engine, { seite: _engine._findHeroOwner(_target), heroIdx }, source, !!flags?.cannotBeReduced)) return false;   // Bamboo Shield, Sculpture Guards: es kommt kein Schaden mehr
    // Kontrolle statt Seite (Styx 28.9.): „a target you control" — der
    // Rueckfall fragt den physischen Besitzer; gehoert der Held gerade
    // dem Gegner, gibt es hier nichts zu halbieren.
    if (_sideOf(ownerIdx, _target) !== ownerIdx) return false;
    // Dedup am PHYSISCHEN Platz — wie der Sammelweg nach der Zielwahl.
    const _phys = _engine?._findHeroOwner ? _engine._findHeroOwner(_target) : ownerIdx;
    const key = _dedupKey(gs, _phys >= 0 ? _phys : ownerIdx, heroIdx, source);
    if (_alreadyPrompted(gs, key)) return false;
    _markPrompted(gs, key);
    return true;
  },

  async preDamageResolve(engine, ownerIdx, target, heroIdx, _source, amount, _type) {
    const halved = Math.ceil(amount / 2);
    const _phys = engine._findHeroOwner(target);   // physische Adresse (Styx 28.9.)
    engine._broadcastEvent('play_zone_animation', {
      type: 'spectral_armor', owner: _phys >= 0 ? _phys : ownerIdx, heroIdx, zoneSlot: -1,
    });
    await engine._delay(450);

    const ps = engine.gs.players[ownerIdx];
    engine.log('spectral_armor', {
      player: ps?.username, hero: target?.name,
      originalDamage: amount, halvedDamage: halved,
    });
    return { amountOverride: halved };
  },

  // ── Kreaturen (W16g, R02-16) ─────────────────────────────────────
  // „a target you control would take any damage“ — Ziele sind Helden UND Kreaturen (wie Strong Shield; Al Q134 fuer Cloud in a
  // Bottle). Das Kreaturen-Fenster (`_checkCreaturePreDamageHandReactions`) fragt je Schadenseintrag den Kontrolleur.
  isCreaturePreDamageReaction: true,
  creaturePreDamageCondition(gs, ownerIdx, engine, creatureInst, source, amount /*, type */) {
    // Stand die Creature schon bei der Zielwahl mit einem Hero zur Wahl, ist sie für diese Quelle gefragt.
    return amount > 0 && !_alreadyPrompted(gs, _dedupKey(gs, 'c', creatureInst.id, source));
  },
  async creaturePreDamageResolve(engine, ownerIdx, creatureInst, source, amount /*, type */) {
    const halved = Math.ceil(amount / 2);
    engine._broadcastEvent('play_zone_animation', {
      type: 'spectral_armor', owner: engine.physicalSide ? engine.physicalSide(creatureInst) : creatureInst.owner,
      heroIdx: creatureInst.heroIdx, zoneSlot: creatureInst.zoneSlot,
    });
    await engine._delay(450);
    engine.log('spectral_armor', {
      player: engine.gs.players[ownerIdx]?.username, hero: creatureInst.name,
      originalDamage: amount, halvedDamage: halved,
    });
    return { amountOverride: halved };
  },

  /**
   * CPU decision-maker — fires for the pre-damage prompt path. The
   * post-target prompt is a generic confirm with no extra context;
   * the engine's default activation policy handles it.
   *
   * Puzzle mode: deterministic save-from-lethal heuristic.
   * Combat mode: MCTS over [confirm, decline].
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type !== 'confirm') return undefined;
    if ((promptData?._gerryOriginalTitle || promptData?.title) !== CARD_NAME) return undefined;

    const ctx = promptData._preDamageContext;
    if (!ctx) return undefined;

    const { targetOwner, targetHeroIdx, amount } = ctx;
    const target = engine.gs?.players?.[targetOwner]?.heroes?.[targetHeroIdx];
    if (!target) return null;

    const halved = Math.ceil(amount / 2);
    const wouldLethal = target.hp <= amount;
    const halvedSaves = wouldLethal && target.hp > halved;

    if (engine.isPuzzle) {
      return halvedSaves ? { confirmed: true } : null;
    }

    let mctsPick = null;
    try { ({ mctsPickFromOptions: mctsPick } = require('./_cpu')); } catch {}
    if (typeof mctsPick !== 'function' || engine._inMctsSim) {
      return halvedSaves ? { confirmed: true } : null;
    }

    const options = [
      { id: 'confirm', value: { confirmed: true } },
      { id: 'decline', value: null },
    ];

    const apply = async (eng, opt) => {
      const t = eng.gs?.players?.[targetOwner]?.heroes?.[targetHeroIdx];
      const ps = eng.gs?.players?.[targetOwner];
      if (!t || !ps) return false;
      if (opt.id === 'confirm') {
        const dealt = Math.min(t.hp, halved);
        t.hp -= dealt;   // engine-direkt-ok: MCTS-Simulation (Rollout-Engine), kein echtes Spiel
        const hIdx = (ps.hand || []).indexOf(CARD_NAME);
        if (hIdx >= 0) eng.takeFromPileSync(ps, 'hand', hIdx);   // Rollout: SIMULIERTE Engine
      } else {
        const dealt = Math.min(t.hp, amount);
        t.hp -= dealt;   // engine-direkt-ok: MCTS-Simulation
      }
      return true;
    };

    return (async () => {
      try {
        const best = await mctsPick(engine, options, apply, { horizon: 4 });
        return best?.value ?? null;
      } catch (err) {
        console.error('[Spectral Armor MCTS]', err.message);
        return halvedSaves ? { confirmed: true } : null;
      }
    })();
  },

  hookPriority: { beforeDamage: 0.5, beforeCreatureDamageBatch: 0.5 },   // vor den Umleitern (Brachion, Mean Cute Cat): sie nehmen den halbierten Schaden

  hooks: {
    /**
     * Consume the per-target halve-mark on incoming hero damage.
     * Mutates `ctx.amount` to ceil(amount / 2) and plays the
     * `spectral_armor` animation. Runs FIRST among damage-modifier
     * hooks (matching the legacy engine ordering: SA halve →
     * Homerun! cancel-if-lethal → Bamboo Shield pin-to-0) via the
     * deterministic SA → HR → BS naming-order tiebreak inside the
     * engine's hook dispatch.
     */
    beforeDamage: (ctx) => {
      if (ctx.cancelled) return;
      const target = ctx.target;
      if (!target || target.hp === undefined) return;
      if (!(ctx.amount > 0)) return;
      const engine = ctx._engine;
      const tgtOwner = engine._findHeroOwner(target);
      if (tgtOwner < 0) return;
      const tgtHi = (engine.gs.players[tgtOwner]?.heroes || []).indexOf(target);
      if (tgtHi < 0) return;
      const marken = MARKE.verbrauchen(engine, '_saMarks', _keyForHero(tgtOwner, tgtHi), ctx.source);   // je gespielter Kopie einmal halbieren (300 → 150 → 75)
      if (!marken) return;
      const vorher = ctx.amount;
      ctx.multiplyAmount(0.5 ** marken);   // Punkt vor Strich: feste Boni und Abzüge anderer Karten kommen nach der Halbierung; `cannotBeReduced` hält sie auf
      engine._broadcastEvent('play_zone_animation', {
        type: 'spectral_armor', owner: tgtOwner, heroIdx: tgtHi, zoneSlot: -1,
      });
      engine.log('spectral_armor_apply', {
        target: engine._heroLabel(target), original: vorher, halved: ctx.amount,
      });
    },

    /** Eine bei der Zielwahl geschützte Creature: Halbierung im Schadensstapel (wie beim Hero). */
    beforeCreatureDamageBatch: (ctx) => {
      const engine = ctx._engine;
      for (const e of ctx.entries || []) {
        if (e.cancelled || !e.inst || !(e.amount > 0) || e.type === 'destroy') continue;
        const marken = MARKE.verbrauchen(engine, '_saMarks', _keyForInst(e.inst), e.source);
        if (!marken) continue;
        if (typeof e.multiplyAmount === 'function') e.multiplyAmount(0.5 ** marken);
        else if (!e.cannotBeReduced) e.amount = Math.ceil(e.amount * 0.5 ** marken);
        engine._broadcastEvent('play_zone_animation', {
          type: 'spectral_armor', owner: engine.physicalSide(e.inst), heroIdx: e.inst.heroIdx, zoneSlot: e.inst.zoneSlot,
        });
        engine.log('spectral_armor_apply', { target: e.inst.name });
      }
    },

    /**
     * Chain-resolve cleanup. Both the per-target halve-mark set and
     * the per-player prompt dedup map live for the duration of a
     * single chain; clear them so the next chain starts fresh.
     */
    onChainResolve: (ctx) => {
      const gs = ctx._engine.gs;
      if (gs._saMarks) delete gs._saMarks;
      if (gs._saPromptedFor) delete gs._saPromptedFor;
    },
    // v1378: der Merker lebt NUR fuer eine Aufloesung. Vorher raeumte ihn
    // allein `onChainResolve` ab — lief danach keine Reaktionskette, blieb
    // er stehen, und Spectral Armor wurde fuer den Rest der Partie nicht
    // mehr angeboten (Als Befund: „nicht gegen Andras", „nie gegen
    // Recoil"). Jetzt zusaetzlich am Ende jeder Aktion und jedes Zauberwirkens.
    onAnyActionResolved: (ctx) => {
      const gs = ctx._engine.gs;
      if (gs._saPromptedFor) delete gs._saPromptedFor;
    },
    afterSpellResolved: (ctx) => {
      const gs = ctx._engine.gs;
      if (gs._saPromptedFor) delete gs._saPromptedFor;
    },
    // Auch Creature-, Potion-, Artifact- und sonstige aktive Effekte beenden eine Quelle (zwei gleichnamige Creatures nacheinander: beide werden angeboten).
    afterCreatureEffect: angebotVergessen,
    afterPotionUsed: angebotVergessen,
    afterArtifactUsed: angebotVergessen,
    onActiveEffectUsed: angebotVergessen,
    onTurnStart: (ctx) => {
      const gs = ctx._engine.gs;
      if (gs._saPromptedFor) delete gs._saPromptedFor;
      if (gs._saMarks) delete gs._saMarks;
    },
  },
};

// ─── Per-player prompt dedup ───────────────────────────────────────

// ★ v1378: der Schluessel ist HELD + QUELLE (+ Zug), nicht mehr der
// Spieler. Vorher sperrte EIN Angebot jede weitere Spectral Armor dieses
// Spielers — auch gegen einen ganz anderen Treffer (Recoil nach einem
// Angriff). Der Merker trennt nur noch das Post-Target-Angebot und den
// Pre-Damage-Rueckfall DESSELBEN Treffers.
function _dedupKey(gs, pi, heroIdx, source) {
  const s = source || {};
  const quelle = `${s.controller ?? s.owner ?? '?'}:${s.name || s.cardName || '?'}`;
  return `${gs.turn || 0}|${pi}|${heroIdx}|${quelle}`;
}
function _alreadyPrompted(gs, key) {
  return !!gs._saPromptedFor?.[key];
}
function _markPrompted(gs, key) {
  if (!gs._saPromptedFor) gs._saPromptedFor = {};
  gs._saPromptedFor[key] = true;
}

function _keyForInst(inst) {
  return `sa-inst-${inst.id}`;
}
function _keyForHero(ownerIdx, heroIdx) {
  return `sa-hero-${ownerIdx}-${heroIdx}`;
}

/**
 * Getroffene Ziele unter Kontrolle von `pi`: Heroes und Creatures („a target you control"). Das Fenster nach der Zielwahl öffnet nur, wenn ein Hero
 * dabei ist; reine Creature-Treffer laufen über deren Schadensfenster (`isCreaturePreDamageReaction`).
 */
function _collectOwnedTargets(gs, pi, targetedTargets) {
  const out = [];
  if (!Array.isArray(targetedTargets)) return out;
  for (const t of targetedTargets) {
    if (!t || t.schaden === 0) continue;
    if (t.type !== 'hero') {
      const inst = t.cardInstance;
      if (!inst || inst.zone !== 'support' || (inst.controller ?? inst.owner) !== pi || (inst.counters?.currentHp ?? 1) <= 0) continue;
      out.push({ id: `equip-${t.owner}-${t.heroIdx}-${t.slotIdx ?? inst.zoneSlot}`, type: 'equip', owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx ?? inst.zoneSlot, cardInstance: inst, cardName: inst.name });
      continue;
    }
    const hero = gs.players[t.owner]?.heroes?.[t.heroIdx];
    if (!hero?.name || hero.hp <= 0) continue;
    if (_sideOf(t.owner, hero) !== pi) continue;   // Kontrolle statt Seite (Styx 28.9.)
    out.push({
      id: `hero-${t.owner}-${t.heroIdx}`, type: 'hero',
      owner: t.owner, heroIdx: t.heroIdx,
      cardName: hero.name,
    });
  }
  return out;
}

/** Schlüssel „schon gefragt" je Ziel: Hero am physischen Platz, Creature an ihrer Instanz. */
function _zielKey(gs, t, source) {
  return t.cardInstance ? _dedupKey(gs, 'c', t.cardInstance.id, source) : _dedupKey(gs, t.owner, t.heroIdx, source);
}

// Wie `engine.heroSideOf` (charmedBy > permaControlBy > physischer Besitzer).
function _sideOf(physOwner, hero) {
  if (!hero) return physOwner;
  if (hero.charmedBy != null) return hero.charmedBy;
  if (hero.permaControlBy != null) return hero.permaControlBy;
  return physOwner;
}
