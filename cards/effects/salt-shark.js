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
//  Betäubt/friert ein anderer Auslöser desselben Schlags sie vorher ein, entfällt der Effekt (Entscheidung 156, Spielgestalter 26.12.2026).
//  Animation: `play_salt_shark_bite` → `public/app-fx-98.jsx` (Flosse gleitet vom Hai zum Ziel, taucht ab, ein Haimaul
//  steigt auf und schnappt zu, die Flosse schwimmt danach zur eigenen Zone zurueck). Der Schaden faellt nach BISS_NACH_MS (= BISS_MS dort), danach wartet der Server den Rest von ANIM_MS.
// ═══════════════════════════════════════════

const CARD_NAME = 'Salt Shark';
const HELD_SCHADEN = 100;
const ANIM_MS = 1280;        // = WARTE_MS_BISS in public/app-fx-98.jsx (Flosse, Haimaul; der Heimweg der Flosse läuft danach nebenher)
const BISS_NACH_MS = 860;    // = BISS_MS dort: der Schaden fällt, wenn die Kiefer zuschnappen

async function loeseAus(ctx, inst) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = inst.controller ?? ctx.cardOwner;
  if (inst.zone !== 'support' || engine.creatureCurrentHp(inst) <= 0) return;
  if (engine.isCreatureEffectSuppressed(inst)) return;   // ein anderer Auslöser desselben Schlags (Salt Grappler) hat sie inzwischen betäubt/eingefroren (Entscheidung 156, Spielgestalter 26.12.2026)

  const target = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'creature',
    baseDamage: HELD_SCHADEN,
    title: CARD_NAME,
    description: `This Creature took damage and survived. Choose a target: a Hero takes ${HELD_SCHADEN} damage, a Creature takes damage equal to its current HP minus 1.`,
    confirmLabel: '🦈 Bite!',
    confirmClass: 'btn-danger',
    cancellable: false,           // pflichtwahl: „choose" — verbindlich
  });
  if (!target) return;

  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
  engine._broadcastEvent('play_salt_shark_bite', {
    from: { owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot },
    to: { owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.type === 'hero' ? -1 : target.slotIdx },
    ms: ANIM_MS,
  });
  await engine._delay(BISS_NACH_MS);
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
  engine.sync();
  await engine._delay(Math.max(0, ANIM_MS - BISS_NACH_MS));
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
