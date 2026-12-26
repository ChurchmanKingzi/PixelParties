// ═══════════════════════════════════════════
//  CARD EFFECT: "Salt Grappler"
//  Creature (Normal), Lv2, 180 HP, Decay Magic / Summoning Magic
//  Archetyp "Salt"
//
//  "Whenever this Creature takes damage and is not defeated by it,
//   you may choose a target and Stun it for one turn."
//
//  Ausloeser wie Salt Worm: `afterCreatureDamageBatch` (Schaden > 0 im
//  Batch, Kreatur lebt noch), kein Once-per-turn („Whenever"), einmal je
//  Batch; die Wirkung laeuft AUFGESCHOBEN (`_deferredReactionSummons`),
//  erst nach dem ganzen Treffer. „you may" → abbrechbare Zielwahl; jedes
//  Ziel (Held oder Creature, beide Seiten, auch die eigene). Stun fuer
//  1 Zug wie bei Firework Cannon (`addHeroStatus` / `applyCreatureStatus`).
//  Betäubt/friert ein anderer Auslöser desselben Schlags sie vorher ein, entfällt der Effekt (Entscheidung 156, Spielgestalter 26.12.2026).
//  Animation: `play_salt_grappler_grab` → `public/app-fx-97.jsx` (Knochenhand — der Idle-Sprite des
//  Salt Grappler — greift von oben nach dem Ziel, die Finger schliessen sich, dann liegt der Stun).
// ═══════════════════════════════════════════

const CARD_NAME = 'Salt Grappler';
const ANIM_MS = 1200;         // = GESAMT_MS in public/app-fx-97.jsx (Knochenhand greift von oben)
const STUN_NACH_MS = 640;     // = GREIF_MS dort: der Stun liegt, wenn die Faust zudrueckt

async function loeseAus(ctx, inst) {
  const engine = ctx._engine;
  const pi = inst.controller ?? ctx.cardOwner;
  if (inst.zone !== 'support' || engine.creatureCurrentHp(inst) <= 0) return;
  if (engine.isCreatureEffectSuppressed(inst)) return;   // ein anderer Auslöser desselben Schlags (Salt Grappler) hat sie inzwischen betäubt/eingefroren (Entscheidung 156, Spielgestalter 26.12.2026)

  const target = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    title: CARD_NAME,
    appliesStatus: 'stunned',     // CPU-Ziel-Gate: immune/geschuetzte Ziele aussortieren
    dealsDamage: false,
    description: 'This Creature took damage and survived. Choose a target to Stun for 1 turn.',
    confirmLabel: '💫 Stun!',
    confirmClass: 'btn-info',
    cancellable: true,            // „you may"
    noSpellCancel: true,          // ein abgelehnter Stun darf den laufenden Zauber nicht zurueckrollen
  });
  if (!target) return;

  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
  engine._broadcastEvent('card_effect_flash', { owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
  const zoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
  engine._broadcastEvent('play_salt_grappler_grab', {
    to: { owner: target.owner, heroIdx: target.heroIdx, zoneSlot },
    ms: ANIM_MS,
  });
  await engine._delay(STUN_NACH_MS);

  if (target.type === 'hero') {
    await engine.addHeroStatus(target.owner, target.heroIdx, 'stunned', {
      duration: 1, appliedBy: pi, sourceOwner: pi, source: CARD_NAME,
    });
  } else {
    const ziel = target.cardInstance || engine.kreaturAnBrett(target.owner, target.heroIdx, target.slotIdx);
    if (ziel) {
      const applied = await engine.applyCreatureStatus(ziel, 'stunned', {
        sourceOwner: pi, duration: 1, source: CARD_NAME,
      });
      if (applied) engine.log('status_add', { target: ziel.name, status: 'stunned', owner: ziel.owner });
    }
  }
  engine.log('salt_grappler_stun', { player: engine.gs.players[pi]?.username, target: target.cardName || target.type });
  engine.sync();
  await engine._delay(Math.max(0, ANIM_MS - STUN_NACH_MS));
}

module.exports = {
  requiresTarget: true,
  activeIn: ['support'],

  hooks: {
    /** Diese Kreatur nahm Schaden und lebt noch: ein Ziel betaeuben (aufgeschoben, nach dem ganzen Treffer). */
    afterCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if ((inst.counters?.currentHp || 0) <= 0) return;
      const getroffen = (ctx.entries || []).some(e => e?.inst && !e.cancelled && e.inst.id === inst.id && (e.amount || 0) > 0);
      if (!getroffen) return;
      ctx._engine._deferredReactionSummons.push(async () => {
        try { await loeseAus(ctx, inst); }
        catch (err) { console.error('[Salt Grappler] effect threw:', err.message); }
      });
    },
  },
};
