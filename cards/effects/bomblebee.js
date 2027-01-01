// ═══════════════════════════════════════════
//  CARD EFFECT: "Bomblebee"
//  Creature (Summoning Magic Lv1, Normal, 50 HP)
//
//  Once per turn, when a target your opponent
//  controls is defeated, you may choose a target
//  your opponent controls and deal 150 damage
//  to it.
//
//  "May" — cancellable. HOPT keyed per inst so
//  multiple Bomblebees on the same side each get
//  their own once-per-turn trigger. Burning Fuse
//  re-fires this body via runOpponentDeathPayload
//  with bypassHopt:true, so the natural HOPT and
//  the "fire even if already triggered" pathway
//  are kept on the same code path.
// ═══════════════════════════════════════════

const { isOpponentTargetDeath, gefallenBei } = require('./_bomblebee-shared');

const CARD_NAME   = 'Bomblebee';
const DAMAGE      = 150;
const ANIM_TYPE   = 'bomblebee_blast';
const HOPT_PREFIX = 'bomblebee';
const BIENE_MS    = 620;   // die Biene fliegt selbst zum Ziel (app-fx-149: AB_MS + FLUG_MS), der Schaden fällt mit dem Einschlag

// Build the list of legal targets — every live opp Hero plus every
// face-up opp creature in a support zone. Cardinal-immune creatures stay
// in the picker (they're targetable; the damage fizzles silently at the
// engine's immunity gate, matching the convention used by Bomb Arrow).
function opponentTargets(engine, listenerOwner, excludeInstId = null) {
  const gs = engine.gs;
  const oi = engine.opponentOf(listenerOwner);
  const ops = gs.players[oi];
  if (!ops) return [];

  const out = [];
  // Heroes — Kontrolle statt Seite (Styx 28.9.), IDs bleiben physisch.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oi)) {
    if (!h?.name || h.hp <= 0) continue;
    out.push({
      id: `hero-${physOwner}-${hi}`,
      type: 'hero',
      owner: physOwner, heroIdx: hi,
      cardName: h.name,
    });
  }
  // Creatures — read from cardInstances so creatures on dead heroes still
  // appear (matching the convention used elsewhere in the codebase).
  const cardDB = engine._getCardDB();
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    // W24d (N4-09): die soeben besiegte Kreatur (Instanz im Todes-Hook noch `support`) ist kein Ziel mehr.
    if (excludeInstId != null && inst.id === excludeInstId) continue;
    const owner = inst.controller ?? inst.owner;
    if (owner !== oi) continue;
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // Puppets: „can still be chosen like" eine Creature
    out.push(engine.kreaturZiel(inst));   // ID/owner = Brettseite: eine vom anderen Spieler hingelegte Creature (Elusive Hind, Plant Golem) trug sonst die ID der Zone gegenüber
  }
  return out;
}

/**
 * The shared payload body. Called both by the natural onCreatureDeath /
 * onHeroKO listener (with HOPT enforced) AND by Burning Fuse via
 * `_bomblebee-shared.triggerBomblebeeAsIfDeath` (with bypassHopt).
 */
async function runOpponentDeathPayload(engine, inst, opts = {}) {
  const gs = engine.gs;
  const pi = inst.controller ?? inst.owner;
  const heroIdx = inst.heroIdx;

  const hoptKey = `${HOPT_PREFIX}:${inst.id}`;
  if (!opts.bypassHopt) {
    if (gs.hoptUsed?.[hoptKey] === gs.turn) return;
  }

  const targets = opponentTargets(engine, pi, opts.excludeInstId ?? null);
  if (targets.length === 0) return;

  // Cancellable per text ("you may"). Engine wraps the prompt; if the
  // player picks nothing, treat as a skip — neither HOPT stamp nor
  // animation should fire (no commitment without a hit).
  const picked = await engine.promptEffectTarget(pi, targets, {
    maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
    title: CARD_NAME,
    description: `An opponent target was defeated! Choose a target to deal ${DAMAGE} damage to.`,
    confirmLabel: `💥 ${DAMAGE} Damage!`,
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: false,
    maxPerType: { hero: 1, equip: 1 },
  });
  if (!picked || picked.length === 0) return;

  const target = targets.find(t => t.id === picked[0]);
  if (!target) return;

  // Stamp HOPT only after commitment — matches the engine's "stamp on
  // success" convention so a fizzle doesn't burn the slot.
  if (!opts.bypassHopt) {
    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[hoptKey] = gs.turn;
  }

  const source = {
    name: CARD_NAME, owner: pi,
    heroIdx, cardInstance: inst,
  };

  // Visual: explosion on the picked target zone.
  engine._broadcastEvent('play_zone_animation', {
    type: ANIM_TYPE,
    owner: target.owner,
    heroIdx: target.heroIdx,
    zoneSlot: target.type === 'hero' ? -1 : target.slotIdx,
    von: { owner: engine.physicalSide(inst), heroIdx, zoneSlot: inst.zoneSlot },
  });
  await engine._delay(BIENE_MS);

  if (target.type === 'hero') {
    const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (tgtHero && tgtHero.hp > 0) {
      await engine.actionDealDamage(source, tgtHero, DAMAGE, 'creature');
    }
  } else if (target.cardInstance) {
    await engine.actionDealCreatureDamage(
      source, target.cardInstance, DAMAGE, 'creature',
      { sourceOwner: pi, canBeNegated: true },
    );
  }

  engine.log('bomblebee_strike', {
    player: gs.players[pi]?.username,
    target: target.cardName,
    damage: DAMAGE,
    bypassHopt: !!opts.bypassHopt,
  });
  engine.sync();
}

module.exports = {

  // ── CPU-Bewertungshinweis (v333) ──────────────────────────────────
  // GEGENRICHTUNG: die uebrigen Chain-Quellen (Loyal Terrier, Cute
  // Phoenix) profitieren, wenn eine Kreatur der EIGENEN Seite stirbt.
  // Bomblebee ist der Spiegelfall — sie feuert, wenn ein GEGNERISCHES
  // Ziel faellt, und macht das Toeten damit wertvoller statt teurer.
  // `side: 'opponent'` sagt dem Bewerter genau das; er verrechnet die
  // Quelle dann gegen die Slots der Gegenseite.
  //
  // 150 Schaden auf ein frei gewaehltes Ziel — auf der Slot-Skala
  // (Basis 30, Boden 5) ist das ein spuerbarer, aber kein alles
  // ueberragender Ertrag: 10.
  cpuMeta: {
    chainSource: {
      side: 'opponent',
      isArmed(engine, inst) {
        if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
        try {
          const { bomblebeeHoptUsed } = require('./_bomblebee-shared');
          if (bomblebeeHoptUsed && bomblebeeHoptUsed(engine?.gs, inst)) return false;
        } catch { /* ohne Auskunft lieber scharf annehmen */ }
        return true;
      },
      triggersOn(engine, tributeInst, sourceInst) {
        if (!tributeInst || !sourceInst) return false;
        // Der Bewerter fragt nur fuer Kreaturen der Gegenseite; jeder
        // solche Tod zaehlt.
        return (tributeInst.controller ?? tributeInst.owner)
          !== (sourceInst.controller ?? sourceInst.owner);
      },
      valuePerTrigger: 10,
    },
  },
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],

  // Exposed so Burning Fuse's re-trigger path can find this body via
  // _bomblebee-shared.triggerBomblebeeAsIfDeath.
  runOpponentDeathPayload,

  hooks: {
    onCreatureDeath: async (ctx) => {
      if (!isOpponentTargetDeath(ctx, ctx.cardOwner)) return;
      // The dying creature might be ANOTHER Bomblebee on this side that
      // got hit by an opp effect — but isOpponentTargetDeath already
      // gates on the opp side, so a self-side death never reaches here.
      await ctx._engine.gegenGegner(ctx.cardOwner, gefallenBei(ctx), () => runOpponentDeathPayload(ctx._engine, ctx.card, { excludeInstId: ctx.creature?.instId ?? null }));
    },
    onHeroKO: async (ctx) => {
      if (!isOpponentTargetDeath(ctx, ctx.cardOwner)) return;
      await ctx._engine.gegenGegner(ctx.cardOwner, gefallenBei(ctx), () => runOpponentDeathPayload(ctx._engine, ctx.card));
    },
  },
};
