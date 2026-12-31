// ═══════════════════════════════════════════
//  CARD EFFECTS: "Skeleton Bard"
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  You may once per turn choose another "Skeleton" Creature you
//  control with a once per turn effect. It may immediately use its
//  once per turn effect an additional time. You can only activate
//  this effect of "Skeleton Bard" once per turn.
//
//  "Additional time" is read literally — the chosen Creature's effect runs
//  through `engine.reactivateCreatureEffect`, which does NOT consume its
//  per-instance HOPT: it can still fire its own normal 1/turn use, plus this
//  Bard-driven fire. The chosen Creature is the one using the effect (its
//  Spell's caster, the target of a retaliation), never the Bard.
//
//  Hard once-per-turn (player-level): only ONE Skeleton Bard's effect
//  can fire each turn no matter how many Bards are on the board.
//  Stored at `gs.hoptUsed['skeleton-bard:<pi>']`. Stamped only after
//  the encore actually commits — cancelling the target prompt or
//  picking nothing leaves the slot free to retry. A NEGATED activation or
//  encore uses it up.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { loadCardEffect } = require('./_loader');
const { isSkeletonCreature } = require('./_skeleton-shared');

const CARD_NAME = 'Skeleton Bard';
const HOPT_KEY = 'skeleton-bard';

/**
 * Own SKELETON creatures (excluding self) whose script defines a
 * creatureEffect AND whose own `canActivateCreatureEffect` gate
 * currently returns true. The latter check matters because Bard's
 * "use its once-per-turn effect again" only makes sense when the
 * target could legally fire it RIGHT NOW — e.g. Skeleton Priest
 * with no eligible Spells in discard, or a PACMAN reset target
 * whose Surprise Zone isn't empty, are both unactivatable and
 * therefore not valid encore targets. The Skeleton-archetype filter
 * uses `_skeleton-shared.isSkeletonCreature` which already handles
 * the "treated as Skeleton" overrides (Skullmael's revives, etc.).
 */
function eligibleTargets(engine, pi, selfId) {
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.id === selfId) continue;
    if (inst.faceDown) continue;
    if (!anyName(inst, (n) => isSkeletonCreature(n, engine, inst))) continue;
    const effectName = inst.counters?._effectOverride || inst.name;
    // Ein anderer Bard ist nie ein sinnvolles Encore-Ziel: Beim Feuern steht die Spieler-HOPT (siehe oben) schon, sein Effekt
    // bricht sofort ab. Vor allem aber prüft die Probe unten dessen `canActivateCreatureEffect`, das wieder `eligibleTargets`
    // aufruft und den ersten Bard als Ziel findet — bei zwei Bards rekursierte das bis zum Stack-Überlauf (das `catch` schluckte
    // ihn) und baute je Check tausende Kontexte; in CPU-Partien war das ein Viertel der Rechenzeit.
    if (effectName === CARD_NAME) continue;
    const script = loadCardEffect(effectName);
    if (!script?.creatureEffect) continue;
    if (typeof script.onCreatureEffect !== 'function') continue;
    // Dieselben Sperren wie die Wiederholung selbst: Unwanted Audience, negiert/Frozen/Stunned, „cannot be used another time this turn", eigene Aktivierungsbedingung.
    if (!engine.kreaturWiederholungMoeglich(inst)) continue;
    out.push(inst);
  }
  return out;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // Hard once-per-turn (player-level) — gates every Bard the
    // player controls. The engine's built-in per-inst HOPT
    // (`creature-effect:<instId>`) only blocks repeats of the SAME
    // Bard, which still leaves multiple Bards each firing once.
    if (engine.gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === engine.gs.turn) return false;
    return eligibleTargets(engine, pi, ctx.card?.id).length > 0;
  },

  /** „You can only activate this effect of "Skeleton Bard" once per turn": auch eine NEGIERTE Aktivierung verbraucht das gemeinsame Limit aller Bards. `true` = zusätzlich die Rundensperre der Kopie. */
  stempelNegierteAktivierung(engine, inst, { pi } = {}) {
    if (!engine.gs.hoptUsed) engine.gs.hoptUsed = {};
    engine.gs.hoptUsed[`${HOPT_KEY}:${pi ?? inst.controller ?? inst.owner}`] = engine.gs.turn;
    return true;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const selfId = ctx.card?.id;

    // Re-check the hard HOPT here — a same-tick double-click can
    // race past `canActivateCreatureEffect` if the second prompt
    // hadn't stamped yet.
    if (engine.gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === engine.gs.turn) return false;

    const targets = eligibleTargets(engine, pi, selfId);
    if (targets.length === 0) return false;

    // Pick the target creature.
    const targetEntries = targets.map(inst => ({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip',
      owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    }));
    const picked = await engine.promptEffectTarget(pi, targetEntries, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: CARD_NAME,
      description: 'Pick another Skeleton Creature you control to fire its once-per-turn effect again.',
      confirmLabel: '🎵 Encore!',
      confirmClass: 'btn-success',
      cancellable: true,
      exclusiveTypes: true,
      maxPerType: { equip: 1 },
    });
    if (!picked || picked.length === 0) return false;
    const sel = targetEntries.find(t => t.id === picked[0]);
    const targetInst = sel?.cardInstance;
    if (!targetInst) return false;

    // Commit — stamp the player-level HOPT now so any other Bard
    // the controller owns sees the slot consumed for this turn.
    if (!engine.gs.hoptUsed) engine.gs.hoptUsed = {};
    engine.gs.hoptUsed[`${HOPT_KEY}:${pi}`] = engine.gs.turn;

    // Die gewählte Creature benutzt ihren Effekt selbst (Quelle, Anwender eines Spells, Vergeltung); abbrechbar, solange sie nichts getan hat.
    const negStand = engine.negationsStand();
    let resolved = false;
    // Infighting (fremde Zielwahl): der kopierte Effekt laeuft weiter unter der Zielwahl des Infighting-Nutzers; das Skelett selbst ist dort kein Ziel (`fremdeZielwahlGast`).
    const gastEnde = engine.fremdeZielwahlGast ? engine.fremdeZielwahlGast(targetInst) : () => {};
    try {
      const erg = await engine.kreaturErneutAktivieren(targetInst, pi, { abbrechbar: true });
      resolved = erg.gewirkt || erg.negiert;
    } catch (err) {
      console.error(`[Skeleton Bard] re-fire of '${targetInst.name}' threw:`, err.message);
    } finally { gastEnde(); }
    if (!resolved && engine.negiertSeit(negStand)) resolved = true;   // negiert ist benutzt

    // If the chosen Creature's own onCreatureEffect bailed out
    // (cancelled an inner prompt, no valid target after recheck,
    // threw, …), the encore didn't actually do anything — refund
    // Bard's hard once-per-turn slot and tell the engine the
    // activation failed so it skips the per-inst HOPT stamp too.
    if (!resolved) {
      if (engine.gs.hoptUsed) delete engine.gs.hoptUsed[`${HOPT_KEY}:${pi}`];
      engine.sync();
      return false;
    }

    engine.log('skeleton_bard_encore', {
      player: engine.gs.players[pi]?.username,
      target: targetInst.name,
      resolved,
    });
    engine.sync();
    return true;
  },
};
