// ═══════════════════════════════════════════
//  CARD EFFECT: "Cardinal Beast Baihu"
//  Creature (Lv5, 500HP) — Immune to opponent.
//  Once per turn: Stun target for 3 turns with
//  damage immunity. Win if all 4 Cardinal Beasts
//  are controlled.
// ═══════════════════════════════════════════

const { _checkCardinalWin, _setCardinalImmune } = require('./_cardinal-shared');

module.exports = {
  // Jungle Moat (`_jungle-shared.js`): das `onPlay` dieser Creature stempelt nur eine DAUERWIRKUNG und ist kein Einsatz-Effekt — Moat verschiebt es nicht auf den Tod.
  moatIgnoriert: true,
  // ── CPU: Ziel-Intercept (Shield-of-Life-Klasse) ──────────────────
  // Cancellable Utility-Ziel ohne baseDamage fällt sonst auf den
  // Engine-Decline durch. Politik: Stun auf das stärkste GEGNER-Ziel (Held bevorzugt)
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const vt = payload?.validTargets || [];
    if (vt.length === 0) return undefined;
    const pi = payload.playerIdx;
    const oi = engine.opponentOf(pi);
    const enemyHeroes = vt.filter(t => String(t.id || t).startsWith('hero-' + oi));
    const pick = enemyHeroes[0] || vt[0];
    return [typeof pick === 'object' ? pick.id : pick];
  },


  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  creatureEffect: true,

  // Always commit the active. See cardinal-beast-zhuque.js for full
  // rationale — Cardinal Beast actives are always worth firing when
  // available, and the +3 commit threshold can underweight them.
  cpuMeta: { alwaysCommit: true },

  hooks: {
    onPlay: async (ctx) => { _setCardinalImmune(ctx); },
    onCardEnterZone: async (ctx) => {
      if (ctx.enteringCard?.name?.startsWith('Cardinal Beast')) await _checkCardinalWin(ctx);
    },
  },

  canActivateCreatureEffect(ctx) { return true; },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    // Styx 28.9.: „you" = Kontrolleur (seitenfremd beschworen: cardOwner ≠ owner).
    const pi = ctx.cardOwner;
    const oppIdx = engine.opponentOf(pi);

    // Target: any opponent's hero or creature
    const targets = [];
    const ops = gs.players[oppIdx];
    const cardDB = engine._getCardDB();
    // Kontrolle statt Seite (Styx 28.9.) — IDs bleiben physisch.
    for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(oppIdx)) {
      if (!hero?.name || hero.hp <= 0) continue;
      if (hero.statuses?.stunned) continue; // Already stunned
      targets.push({ id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi, cardName: hero.name });
    }
    for (const inst of engine.cardInstances) {
      if ((inst.controller ?? inst.owner) !== oppIdx || inst.zone !== 'support' || inst.faceDown) continue;
      if (inst.counters._baihuStunned || inst.counters.stunned) continue; // Already stunned (wie beim Helden)
      const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];   // wirksame Daten: Tokens/Artifact Creatures auf dem Brett (Als Sweep 9.10.)
      if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
      const hp = inst.counters?.currentHp ?? cd.hp ?? 0;
      if (hp <= 0) continue;
      targets.push({
        id: `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
        type: 'equip', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx,
        slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
      });
    }
    if (targets.length === 0) return false;

    const selectedIds = await engine.promptEffectTarget(pi, targets, {
      title: 'Cardinal Beast Baihu',
      description: 'Choose a target to Stun for 3 turns (with damage immunity).',
      confirmLabel: '🐅 Petrify!',
      confirmClass: 'btn-danger',
      cancellable: true,
      maxTotal: 1,
    });
    if (!selectedIds || selectedIds.length === 0) return false;
    const picked = targets.find(t => t.id === selectedIds[0]);
    if (!picked) return false;

    // Petrification animation
    engine._broadcastEvent('baihu_petrify', {
      owner: picked.owner, heroIdx: picked.heroIdx,
      zoneSlot: picked.type === 'hero' ? -1 : picked.slotIdx,
    });
    await engine._delay(600);

    if (picked.type === 'hero') {
      await engine.addHeroStatus(picked.owner, picked.heroIdx, 'stunned', {
        duration: 3,
        appliedBy: pi,   // v1067: Quelle ist Pflicht (siehe _affected-shared)
        // v1085: gemeinsamer Marker fuer die Versteinerungs-Optik.
        // `_baihuPetrify` bleibt fuer alte Spielstaende stehen.
        _petrified: true,
        _baihuPetrify: true,
      });
    } else if (picked.cardInstance) {
      // W16d (A07-03): „Stun it for 3 turns" ist ein ECHTER Stun (wie Petrifier): `counters.stunned` +
      // `stunnedDuration` über `applyCreatureStatus` — damit gilt Stun-Immunität/Schutz-Tore, und die Kreatur ist
      // stillgelegt (kein aktiver Effekt, keine Passiv-Hooks). Die Schadensimmunität („Stunned by this effect")
      // hängt als `_petrified` AM Stun: nur wenn der Stun wirklich haftet. `_baihuStunned` bleibt nur für alte Spielstände.
      if (!picked.cardInstance.counters._cardinalImmune) {
        const applied = await engine.applyCreatureStatus(picked.cardInstance, 'stunned', {
          duration: 3, sourceOwner: pi, source: 'Cardinal Beast Baihu',
        });
        if (applied) picked.cardInstance.counters._petrified = 1;   // engine-direkt-ok: Begleitmarke NACH dem Engine-Tor (`applyCreatureStatus`), fällt mit dem Stun
      }
    }

    engine.log('baihu_petrify', { player: gs.players[pi]?.username, target: picked.cardName });
    engine.sync();
    return true;
  },
};
