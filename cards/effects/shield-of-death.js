// ═══════════════════════════════════════════
//  CARD EFFECT: "Shield of Death"
//  Artifact (Equipment, Cost 4)
//
//  When the equipped Hero takes damage from an
//  opponent's card/effect (not self, not status)
//  and survives, controller selects any target
//  to deal 100 damage. Once per turn.
//
//  Animation: dark magic skulls on target.
// ═══════════════════════════════════════════

/** „The first time every turn": im Skill Test in jedem Spielerzug neu. */
const schildFeld = (ctx) => `shieldFiredThisTurn${require('./_opp').zugFeld(ctx._engine.gs)}`;
const { zweiterAutoLauf } = require('./_zweitlauf-shared');   // Mecha Pilot Heinz: „once per turn"-Effekt ein zweites Mal

/** Der Effekt selbst: Ziel wählen (Pflicht) und auflösen. */
async function wirkung(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const card = ctx.card;
  const pi = ctx.cardOwner; // Effective controller
  const heroIdx = card.heroIdx;

  // Prompt: select any hero or creature target. Renamed from `target` to
  // avoid shadowing the damaged-hero `target` from this hook's context
  // (declared at the top of this function).
  const retaliateTarget = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'artifact',
    baseDamage: 100,
    title: 'Shield of Death',
    description: `${ctx.attachedHero?.name || 'Hero'} survived damage! Choose a target to deal 100 damage.`,
    confirmLabel: '💀 Retaliate! (100)',
    confirmClass: 'btn-danger',
    cancellable: false,
    noSpellCancel: true,
  });

  if (!retaliateTarget) return;   // kein wählbares Ziel

  // Equip-Karte aufleuchten lassen (rot = Vergeltung)
  // Auftritt links am Feld (Als Regel 21.8.: beim Ausloesen).
  await engine.announceHookActivation('Shield of Death',
    ctx.cardController ?? ctx.cardOwner, { source: ctx.source });

  engine._broadcastEvent('play_zone_animation', {
    type: 'equip_flash', color: '#ef4444',
    owner: ctx.cardHeroOwner ?? ctx.cardOwner,   // Brettseite (Styx 28.9.)
    heroIdx: card.heroIdx, zoneSlot: card.zoneSlot,
  });

  // Dark skulls animation on target
  engine._broadcastEvent('play_zone_animation', {
    type: 'death_skulls', owner: retaliateTarget.owner, heroIdx: retaliateTarget.heroIdx,
    zoneSlot: retaliateTarget.type === 'hero' ? -1 : retaliateTarget.slotIdx,
  });
  await engine._delay(400);

  // Deal damage
  // Kontrolle statt Seite (Styx 28.9.): Schaden des Kontrolleurs.
  const dmgSource = { name: 'Shield of Death', owner: pi, heroIdx: -1 };   // Artifact-Schaden „im luftleeren Raum" wie Book of Doom, nicht der Schaden des Trägers (Spielgestalter 25.12.2026, Nr. 112)
  if (retaliateTarget.type === 'hero') {
    const h = gs.players[retaliateTarget.owner]?.heroes?.[retaliateTarget.heroIdx];
    if (h && h.hp > 0) await engine.actionDealDamage(dmgSource, h, 100, 'artifact');
  } else {
    const inst = retaliateTarget.cardInstance || engine.zielKreatur(retaliateTarget);
    if (inst) {
      await engine.actionDealCreatureDamage(dmgSource, inst, 100, 'artifact', { sourceOwner: pi, canBeNegated: true });
    }
  }

  engine.log('shield_of_death', { player: gs.players[pi].username, target: retaliateTarget.cardName });
  engine.sync();
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],

  // ── CPU-Zielwahl (cpuResponse-Intercept, Muster Shield of Life) ────
  // Politik wie Lifeforce Howitzer:
  // tötbares Gegner-Ziel zuerst (Held vor Kreatur), sonst der Gegner-
  // Held mit den wenigsten HP. Eigene Ziele nie (side ist 'any').
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    if (payload?.config?.title !== 'Shield of Death') return undefined;
    const pi = payload?.playerIdx;
    const validTargets = payload?.validTargets || [];
    if (typeof pi !== 'number' || validTargets.length === 0) return [];
    const gs = engine.gs;
    const dmg = payload?.config?.baseDamage || 100;

    let best = null, bestScore = -Infinity;
    for (const t of validTargets) {
      if (t.owner === pi) continue;
      let hp = null, isHero = false;
      if (t.type === 'hero') {
        const h = gs.players?.[t.owner]?.heroes?.[t.heroIdx];
        if (!h?.name || h.hp <= 0) continue;
        hp = h.hp; isHero = true;
      } else {
        const inst = t.cardInstance || engine.cardInstances?.find(c =>
          c.owner === t.owner && c.zone === 'support'
          && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx);
        hp = inst ? engine.creatureCurrentHp(inst) : null;   // Z5: unversehrt = gedruckte HP
        if (typeof hp !== 'number' || hp <= 0) continue;
      }
      const kills = dmg >= hp;
      const score = (kills ? 10000 : 0) + (isHero ? 1000 : 0) - hp;
      if (score > bestScore) { bestScore = score; best = t; }
    }
    return [(best || validTargets[0]).id];   // Pflichtwahl
  },

  hooks: {
    afterDamage: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const card = ctx.card;
      const target = ctx.target;
      const source = ctx.source;
      const dmgType = ctx.type;
      // ★ v1263 (Als Vorgabe 21.9.): NICHT bei 0 eingehendem Schaden
      // ausloesen — „takes damage" heisst mindestens 1 (Monami-Bauform:
      // `realDealt` ist der tatsaechlich verbuchte Betrag, `amount` der
      // Ruf; beide muessen ≥ 1 sein).
      if (!(((ctx.realDealt ?? ctx.amount) || 0) >= 1)) return;

      if (!target || target.hp === undefined) return;

      // Must survive
      if (target.hp <= 0) return;

      // Find which hero was damaged
      let tgtPi = -1, tgtHi = -1;
      for (let p = 0; p < engine.playerCount(); p++) {
        for (let h = 0; h < (gs.players[p]?.heroes || []).length; h++) {
          if (gs.players[p].heroes[h] === target) { tgtPi = p; tgtHi = h; break; }
        }
        if (tgtPi >= 0) break;
      }
      if (tgtPi < 0 || tgtHi < 0) return;

      // Must be THIS Shield's hero
      if (tgtPi !== ctx.cardOriginalOwner || tgtHi !== card.heroIdx) return;

      // Must be opponent's damage (not self-inflicted by controller)
      const srcOwner = source?.controller ?? source?.owner;
      if (srcOwner == null || srcOwner === ctx.cardOwner) return;

      // No status damage
      if (dmgType === 'status') return;

      // Once per turn; „the first time every turn" zählt am Hero, auch Schaden vor dem Anlegen
      if (card.counters[schildFeld(ctx)] || ctx.ersterGegnerschaden === false) return;

      // Nur der ERSTE Treffer zählt, die Wahl ist Pflicht (Spielgestalter 22.12.2026).
      card.counters[schildFeld(ctx)] = true;   // engine-direkt-ok: eigener Merker der Karte

      // „after the damage has resolved": bei einem Flächenschlag erst, wenn der ganze Schlag aufgelöst ist.
      const nachher = async () => {
        if (card.zone !== 'support' || target.hp <= 0) return;
        await wirkung(ctx);
        await zweiterAutoLauf(engine, card, null, () => wirkung(ctx));
      };
      if (!engine.nachFlaechenschlagTode(nachher)) await nachher();
    },

    onTurnStart: async (ctx) => {
      for (const k of Object.keys(ctx.card.counters)) if (k.startsWith('shieldFiredThisTurn')) ctx.card.counters[k] = false;   // engine-direkt-ok: eigener Merker der Karte
    },
  },
};
