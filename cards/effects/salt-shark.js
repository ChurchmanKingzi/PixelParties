// ═══════════════════════════════════════════
//  CARD EFFECT: "Salt Shark"
//  Creature (Normal), Lv3, 130 HP, Decay Magic / Summoning Magic
//  Archetyp "Salt"
//
//  "Whenever this Creature takes damage and is not defeated by it,
//   choose any target on the board. If it is a Hero, deal 100 damage
//   to it. If it is a Creature, deal damage to it equal to its current
//   HP minus 1."
//
//  Ausloeser wie Salt Worm / Salt Grappler: `afterCreatureDamageBatch`
//  (Schaden > 0 im Batch, Kreatur lebt noch), kein Once-per-turn
//  („Whenever"), einmal je Batch; die Wirkung laeuft AUFGESCHOBEN
//  (`_deferredReactionSummons`), erst nach dem ganzen Treffer.
//  Verbindlich („choose", kein „may"): die Zielwahl ist nicht abbrechbar;
//  jedes Ziel auf dem Brett, beide Seiten, auch die eigene Seite und der
//  Hai selbst. Held: 100 Schaden. Creature: aktuelle HP − 1 — die HP werden
//  erst NACH der Zielwahl gelesen; bei 1 HP bleibt es bei 0 Schaden.
//  Normaler Schaden (Typ „creature"): Schutz, Negation und Boni greifen wie
//  ueblich.
// ═══════════════════════════════════════════

const CARD_NAME = 'Salt Shark';
const HELD_SCHADEN = 100;

async function loeseAus(ctx, inst) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = inst.controller ?? ctx.cardOwner;
  if (inst.zone !== 'support' || engine.creatureCurrentHp(inst) <= 0) return;

  const target = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'creature',
    baseDamage: HELD_SCHADEN,
    title: CARD_NAME,
    description: `This Creature took damage and survived. Choose a target: a Hero takes ${HELD_SCHADEN} damage, a Creature takes damage equal to its current HP minus 1.`,
    confirmLabel: '🦈 Bite!',
    confirmClass: 'btn-danger',
    cancellable: false,           // „choose" — verbindlich
  });
  if (!target) return;

  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
  const quelle = { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx };

  if (target.type === 'hero') {
    const held = gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (held && held.hp > 0) await ctx.dealDamage(held, HELD_SCHADEN, 'creature');
  } else {
    const ziel = target.cardInstance || engine.kreaturAnBrett(target.owner, target.heroIdx, target.slotIdx);
    if (ziel) {
      const betrag = engine.creatureCurrentHp(ziel) - 1;
      if (betrag > 0) {
        await engine.actionDealCreatureDamage(quelle, ziel, betrag, 'creature', { sourceOwner: pi, canBeNegated: true });
      }
    }
  }
  engine.log('salt_shark_bite', { player: gs.players[pi]?.username, target: target.cardName || target.type });
  engine.sync();
}

module.exports = {
  requiresTarget: true,
  activeIn: ['support'],

  hooks: {
    /** Diese Kreatur nahm Schaden und lebt noch: ein Ziel beissen (aufgeschoben, nach dem ganzen Treffer). */
    afterCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if ((inst.counters?.currentHp || 0) <= 0) return;
      const getroffen = (ctx.entries || []).some(e => e?.inst && !e.cancelled && e.inst.id === inst.id && (e.amount || 0) > 0);
      if (!getroffen) return;
      ctx._engine._deferredReactionSummons.push(async () => {
        try { await loeseAus(ctx, inst); }
        catch (err) { console.error('[Salt Shark] effect threw:', err.message); }
      });
    },
  },
};
