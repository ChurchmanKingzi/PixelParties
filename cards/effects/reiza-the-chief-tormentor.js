// ═══════════════════════════════════════════
//  CARD EFFECT: "Reiza, the Chief Tormentor"
//  Hero — Decay Magic / Fighting
//
//  1) Whenever this Hero hits exactly 1 target
//     with an Attack, Stun that target for 1
//     turn and apply 1 stack of Poison.
//     Stun and Poison are applied independently
//     (stun immunity does NOT block the Poison).
//
//  2) If ALL living targets the opponent controls
//     are Poisoned, this Hero may perform a
//     second Action after the player's main
//     Action during the Action Phase (once/turn).
//     Player declines by advancing the phase.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { secondActionHooks } = require('./_second-action-shared');

const ADDITIONAL_TYPE = 'reiza_second_action';

/**
 * Check whether every living target (heroes + creatures) the opponent
 * controls is currently Poisoned. Returns false if no living targets exist.
 */
function allOpponentTargetsPoisoned(gs, oppIdx, engine) {
  const oppPs = gs.players[oppIdx];
  if (!oppPs) return false;

  let hasLivingTarget = false;

  // Heroes — Kontrolle statt Seite (Styx 28.9.)
  for (const { hero } of engine.heroesControlledBy(oppIdx)) {
    if (!hero?.name || hero.hp <= 0) continue;
    hasLivingTarget = true;
    if (!hero.statuses?.poisoned) return false;
  }

  // Creatures in support zones — Kontrolle statt Seite (Styx 28.9.)
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== oppIdx || inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    if (!engine.istTarget(inst)) continue;
    hasLivingTarget = true;
    if (!inst.counters.poisoned) return false;
  }

  return hasLivingTarget;
}

/** Die getroffene Creature: Stun und Gift unabhängig voneinander. */
async function kreaturQuaelen(engine, inst, hero, pi) {
  const stunApplied = await engine.applyCreatureStatus(inst, 'stunned', { sourceOwner: pi, source: hero.name });
  if (stunApplied) engine.log('status_add', { target: inst.name, status: 'stunned', owner: engine.physicalSide(inst) });
  const poisonApplied = await engine.applyCreatureStatus(inst, 'poisoned', { stacks: 1, addStacks: true, sourceOwner: pi, source: hero.name });   // stacks additively
  if (poisonApplied) engine.log('poison_applied', { target: inst.name, stacks: inst.counters.poisonStacks, by: hero.name });
  engine.log('reiza_torment', { target: inst.name, by: hero.name });
}

/** Der getroffene Hero: ebenso. „that target": das getroffene Ziel steht fest (Als Ruling 9.10.). */
async function heldQuaelen(engine, ort, held, hero, pi) {
  await engine.addHeroStatus(ort.owner, ort.heroIdx, 'stunned', { duration: 1, appliedBy: pi, festesZiel: true });
  await engine.addHeroStatus(ort.owner, ort.heroIdx, 'poisoned', { addStacks: 1, appliedBy: pi, festesZiel: true });
  engine.log('reiza_torment', { target: held.name, by: hero.name });
}

/** Das eine Ziel der Attack: gleich beim Treffer, vor seinen eigenen Schadens-Auslösern (Entscheidungen 71, 81). */
async function beimTreffer(ctx) {
  const engine = ctx._engine;
  if (!engine.quelleIstHeld(ctx.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;
  const ziel = engine.einzigesAttackZiel(ctx.ziel);
  if (!ziel || ziel._reizaGewirkt || !ctx.attachedHero?.name) return;
  ziel._reizaGewirkt = true;
  if (ziel.type === 'hero') await heldQuaelen(engine, ziel, ctx.ziel, ctx.attachedHero, ctx.cardOwner);
  else await kreaturQuaelen(engine, ctx.ziel, ctx.attachedHero, ctx.cardOwner);
}

module.exports = {
  trefferHooks: ['onKreaturGetroffen', 'onHeldGetroffen', 'afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // Definitely not Andras: sein Treffer-Effekt „genau 1 Ziel" läuft je Folgetreffer (Engine `_nurEinzelTreffer`, `_second-target-shared.js › alleZieleTreffen`).
  einzelTrefferListener: true,
  trefferEffekt: true,   // auch der verzögerte Schlag von Expedition (`meldeNurTreffer`, Entscheidung 139)
  activeIn: ['hero'],

  hooks: {
    // Spread the shared second-action lifecycle (onAdditionalActionUsed,
    // onAnyActionResolved hold/fizzle, onPhaseEnd cleanup, onCardLeaveZone).
    // Reiza's own `onActionUsed` below only grants the bonus.
    ...secondActionHooks,

    onKreaturGetroffen: beimTreffer,
    onHeldGetroffen: beimTreffer,

    // ── Effect 1: Single-target Attack → Stun + Poison (independent) ──
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      // Styx 28.9.: „dieser Held" = Brettseite + Index, nicht Kontrolleur.
      const feld = ctx.cardHeroOwner ?? pi;

      // Only trigger for cards cast BY this hero
      if ((ctx.heroOwner ?? ctx.casterIdx) !== feld || ctx.heroIdx !== heroIdx) return;

      // Must be an Attack
      const spellData = ctx.spellCardData;
      if (!spellData || !hasCardType(spellData, 'Attack')) return;

      // Hero must still be alive
      const ps = gs.players[pi];
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
      if (!hero?.name || (hero.hp <= 0 && !ctx.schlagStand)) return;

      // Exactly 1 unique target was hit
      const targets = ctx.damageTargets || [];
      if (targets.length !== 1 || targets[0]._uebernommen) return;   // von Capture übernommen: jetzt ein eigenes Ziel (Entscheidung 140)

      const target = targets[0];

      if (target.type === 'hero') {
        const tHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (!tHero || tHero.hp <= 0) return;

        if (!target._reizaGewirkt) await heldQuaelen(engine, target, tHero, hero, pi);   // sonst schon beim Treffer (`beimTreffer`)
      } else if (target.type === 'equip') {
        // „that target": die getroffene Karte selbst, nicht eine, die nach ihrem Tod in denselben Platz nachgerückt ist (Undurdle, Cute Bird, Pawn Chain …)
        const inst = target.cardInstance || engine.zielKreatur(target);
        if (!inst || engine.brettVerlassen(inst)) return;

        if (!target._reizaGewirkt) await kreaturQuaelen(engine, inst, hero, pi);   // sonst schon beim Treffer (`beimTreffer`)
      }

      engine.sync();
    },

    // ── Effect 2: Second Action when all opponent targets are Poisoned ──
    onActionUsed: async (ctx) => {
      // Halten/Verpuffen des Zuschlags: `secondActionHooks.onAnyActionResolved` (oben eingespreizt; 14.12.2026 von `onActionUsed` dorthin verlegt).

      // Only trigger on the controller's main action (not additional actions)
      if (ctx.isAdditional) return;
      if (ctx.playerIdx !== ctx.cardOwner) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Card text: "this Hero may perform a second Action after the
      // player's main Action during the Action Phase". Strictly gate
      // the trigger to Action Phase so manual `runHooks('onActionUsed')`
      // calls fired from other code paths (Necromancy in Main Phase,
      // for example) don't grant the bonus prematurely.
      if ((gs.currentPhase || 0) !== 3) return; // PHASES.ACTION

      // ★ Spielgestalter 14.12.2026 („second Action"): die zweite Aktion gibt es nur, wenn diese bezahlte Hauptaktion die ERSTE Aktion der
      // Action Phase ist (`onActionUsed` feuert vor dem Eintrag in die Aktionsfolge). Lief vorher schon eine freie/zusätzliche Aktion, ist der
      // Platz verschwendet — dann auch kein HOPT-Verbrauch.
      if (engine.aktionsfolge(pi).length > 0) return;

      // Hero must be alive (Styx 28.9.: der Held selbst, Brettseite)
      const ps = gs.players[pi];
      const hero = ctx.attachedHero ?? gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;

      // HOPT — one second action per turn
      if (!ctx.hardOncePerTurn('reiza_second_action')) return;

      // Condition: ALL living opponent targets must be Poisoned
      const oppIdx = engine.opponentOf(pi);
      if (!allOpponentTargetsPoisoned(gs, oppIdx, engine)) return;

      // Register and grant the additional action. `isSecondActionGrant`
      // routes the grant through the engine's second-action gating so it
      // only becomes reachable as the actual second Action of the
      // Action Phase (post-action-1, pre-action-2) — same machinery
      // Soul Shard Ba uses via `_second-action-shared`.
      engine.registerAdditionalActionType(ADDITIONAL_TYPE, {
        label: hero.name,
        allowedCategories: ['creature', 'spell', 'attack', 'ability_activation'],
        heroRestricted: true,
        isSecondActionGrant: true,
        sourceLabel: hero.name,
      });
      ctx.grantAdditionalAction(ADDITIONAL_TYPE);

      // Phase offen halten: übernimmt `secondActionHooks.onAnyActionResolved` gleich nach dem Eintrag dieser Aktion in die Aktionsfolge
      // (offen → halten; sonst verpufft der Zuschlag). 14.12.2026: kein eigenes `_preventPhaseAdvance` mehr.

      // Show a brief announcement to both players
      engine._broadcastEvent('hero_announcement', {
        text: `${hero.name} may act again!`,
      });

      engine.log('reiza_second_action', {
        player: ps.username, hero: hero.name,
      });

      engine.sync();
    },
  },
};
