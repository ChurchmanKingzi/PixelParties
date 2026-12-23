// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Equality"
//  Spell (Support Magic Lv1, Normal)
//
//  Once per game (shared "Divine Gift" key).
//  Choose a defeated Hero you control that has no
//  Spell School Abilities attached to it AND any
//  target on the board. Halve the second target's
//  HP (rounded up), then revive your defeated Hero
//  with current and max HP equal to the HP the
//  second target has left.
//
//  HP halving is a direct manipulation (no damage
//  event fires), so Smug Coin / Anti-Magic etc.
//  do not react. The post-halve HP becomes the
//  authoritative anchor for the revive.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const SPELL_SCHOOLS = new Set([
  'Destruction Magic', 'Support Magic', 'Magic Arts',
  'Decay Magic', 'Summoning Magic',
]);

function heroHasSpellSchoolAbility(ps, heroIdx) {
  const abZones = ps?.abilityZones?.[heroIdx] || [];
  for (const slot of abZones) {
    if (!slot || slot.length === 0) continue;
    if (SPELL_SCHOOLS.has(slot[0])) return true;
  }
  return false;
}

// W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): „a defeated Hero you control" = `engine.getControlledHeroTargets(pi, { defeated: true })`
// (ein besiegter, an den Gegner abgegebener Held nein; ein besiegter uebernommener Gegnerheld ja; `owner` = Brettseite, dort liegen seine Ability Zones).
function getDeadOwnedTargetsNoSchool(gs, pi, engine) {
  if (engine) {
    return engine.getControlledHeroTargets(pi, { defeated: true })
      .filter(t => !heroHasSpellSchoolAbility(gs.players[t.owner], t.heroIdx));
  }
  const ps = gs.players[pi];
  const targets = [];
  for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name) continue;
    if (hero.hp > 0) continue;
    if (hero._originalOwner !== undefined && hero._originalOwner !== pi) continue;
    if (heroHasSpellSchoolAbility(ps, hi)) continue;
    targets.push({
      id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi,
      cardName: hero.name,
    });
  }
  return targets;
}

function buildAnyTargetList(engine) {
  const gs = engine.gs;
  const targets = [];
  for (let p = 0; p < (gs.players || []).length; p++) {
    const ps = gs.players[p];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (h?.name && h.hp > 0) {
        targets.push({
          id: `hero-${p}-${hi}`, type: 'hero', owner: p, heroIdx: hi, cardName: h.name,
        });
      }
      for (let z = 0; z < kreaturZonenZahl(ps.supportZones?.[hi]); z++) {
        const slot = ps.supportZones?.[hi]?.[z] || [];
        if (slot.length === 0) continue;
        const inst = engine.cardInstances.find(c =>
          c.owner === p && c.zone === 'support' &&
          c.heroIdx === hi && c.zoneSlot === z
        );
        if (!inst) continue;
        targets.push({
          id: `equip-${p}-${hi}-${z}`, type: 'equip', owner: p,
          heroIdx: hi, slotIdx: z, cardName: slot[0], cardInstance: inst,
        });
      }
    }
  }
  return targets;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'gold_sparkle' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  oncePerGame: true,
  oncePerGameKey: 'divineGift',
  // `reviveCard`: Braucht einen besiegten eigenen Helden (ohne Schul-
  // Abilities) — ohne den ist die Karte als Suchziel/Handkarte wertlos;
  // _cpu.js (reviveCardSituation) deckelt sie dann hart.
  cpuMeta: { reviveCard: true },

  spellPlayCondition(gs, pi, engine) {
    if (getDeadOwnedTargetsNoSchool(gs, pi, engine).length === 0) return false;
    return buildAnyTargetList(engine).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      // Step 1: pick own dead hero with no Spell School abilities.
      const reviveTargets = getDeadOwnedTargetsNoSchool(gs, pi, engine);
      if (reviveTargets.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const revivePick = await engine.promptEffectTarget(pi, reviveTargets, {
        title: 'Divine Gift of Equality',
        description: 'Choose a defeated Hero you control with no Spell School Abilities to revive.',
        confirmLabel: '⚖️ Revive!',
        confirmClass: 'btn-success',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        maxTotal: 1,
      });
      if (!revivePick || revivePick.length === 0) {
        gs._spellCancelled = true;
        return;
      }
      const reviveT = reviveTargets.find(t => t.id === revivePick[0]);
      if (!reviveT) { gs._spellCancelled = true; return; }

      // Step 2: pick second target (any target on the board).
      const allTargets = buildAnyTargetList(engine);
      if (allTargets.length === 0) {
        gs._spellCancelled = true;
        return;
      }
      const secondPick = await engine.promptEffectTarget(pi, allTargets, {
        title: 'Divine Gift of Equality',
        description: 'Choose any target on the board. Its HP will be halved (rounded up), and your Hero revives with the leftover HP.',
        confirmLabel: '⚖️ Halve!',
        confirmClass: 'btn-info',
        cancellable: true,   // W16g (S01-25): noch nichts verbraucht (Halbieren/Wiederbeleben folgt erst) -> abbrechbar
        exclusiveTypes: true,
        maxPerType: { hero: 1, equip: 1 },
        maxTotal: 1,
      });
      if (!secondPick || secondPick.length === 0) {
        // Cost not yet committed (no resources spent). Refund.
        gs._spellCancelled = true;
        return;
      }
      const secondT = allTargets.find(t => t.id === secondPick[0]);
      if (!secondT) { gs._spellCancelled = true; return; }

      // Compute halved HP for the second target.
      let leftover = 0;
      const cardDB = engine._getCardDB();
      if (secondT.type === 'hero') {
        const tgtHero = gs.players[secondT.owner]?.heroes?.[secondT.heroIdx];
        if (!tgtHero || tgtHero.hp <= 0) { gs._spellCancelled = true; return; }
        // Anti-Magic gate. The halving is a non-damage HP mutation, so
        // neither the damage path nor the new `addHeroStatus` /
        // `actionAddBuff` / `_actionHealHeroImpl` gates would catch
        // it. Mirror them here so a target Hero with `magic_immune`
        // covering this Lv 1 Spell short-circuits the effect (revive
        // also cancels, since no leftover HP means no resurrection).
        if (engine._isHeroSpellProtected(tgtHero, 'Divine Gift of Equality')) {
          engine.log('divine_gift_equality_blocked', { target: tgtHero.name, reason: 'magic_immune' });
          engine._playAntiMagicBlockedAnim(tgtHero);
          gs._spellCancelled = true;
          engine.sync();
          return;
        }
        // Spielgestalter-Entscheidung 16.11.2026: Effekt-Immunität dieser Auflösung (Future Tech Escape Device: „Negate all effects … on that Hero") — wie bei Resistance unten: nicht halbiert,
        // also keine HP übrig und keine Wiederbelebung (die Karte ist gespielt, der Einmal-Slot verbraucht).
        if (engine.hasEffectImmunity(secondT.owner, secondT.heroIdx, ctx.card)) {
          engine.log('divine_gift_equality_blocked', { target: tgtHero.name, reason: 'effect_immunity' });
          engine.sync();
          return;
        }
        // Resistance gate. The halving is a non-damage HP mutation
        // (it's not routed through actionDealDamage), so neither the
        // damage path nor `actionHealHero`'s `beforeHeroEffect` gate
        // would catch it. Fire the hook explicitly; on cancel, no
        // leftover → no revive (the cost is still consumed, matching
        // every other "Resistance absorbed your effect" outcome).
        // Engine-Tor (1.12.2026): `heldWertGesperrt` fragt denselben Hook und dazu Golden Apple & Co. („unaffected by your other cards") und die
        // Spell-Immunität (Black-Thorn Dragon) — EINE Frage (Resistance zählt jeden Block), geschrieben wird unten mit `torGeprueft`.
        if (await engine.heldWertGesperrt(tgtHero, { sourceOwner: pi, source: ctx.card, effectType: 'halve' })) {
          engine.log('divine_gift_equality_blocked', { target: tgtHero.name, reason: 'blocked' });
          engine.sync();
          return;
        }
        leftover = Math.ceil(tgtHero.hp / 2);
        engine._broadcastEvent('play_zone_animation', {
          type: 'gold_sparkle', owner: secondT.owner, heroIdx: secondT.heroIdx, zoneSlot: -1,
        });
        await engine._delay(500);
        await engine.actionSetHeroHp(tgtHero, { hp: leftover }, { torGeprueft: true, sourceOwner: pi, source: ctx.card });   // Tor oben gefragt (vor der Animation)
      } else {
        const inst = secondT.cardInstance || engine.cardInstances.find(c =>
          c.owner === secondT.owner && c.zone === 'support' &&
          c.heroIdx === secondT.heroIdx && c.zoneSlot === secondT.slotIdx
        );
        if (!inst) { gs._spellCancelled = true; return; }
        const cd = cardDB[inst.name];
        const baseHp = inst.counters.maxHp ?? cd?.hp ?? 0;
        const currentHp = inst.counters.currentHp ?? baseHp;
        if (currentHp <= 0) { gs._spellCancelled = true; return; }
        leftover = Math.ceil(currentHp / 2);
        engine._broadcastEvent('play_zone_animation', {
          type: 'gold_sparkle', owner: secondT.owner, heroIdx: secondT.heroIdx, zoneSlot: secondT.slotIdx,
        });
        await engine._delay(500);
        // W71b (Al, 25.10.2026): das Halbieren ist ein Effekt auf die Kreatur — Schutzfenster (Cool Rescuer Monia & Co.) VOR dem Schreiben. Negiert: die Kreatur behält ihre HP, die
        // „HP, die das Ziel übrig hat" sind dann ihre aktuellen HP; die Wiederbelebung des Helden (kein Effekt auf eine Kreatur) läuft weiter.
        // Engine-Tor (1.12.2026): zusätzlich „unaffected by all cards and effects" (Cardinal Beasts, Cute Conversion), Spell- und gegnerische Effekt-Immunität.
        if (!(await engine.actionSetCreatureHp(inst, { hp: leftover }, { name: 'Divine Gift of Equality', owner: pi }, { sourceOwner: pi, detail: 'halve_hp' }))) leftover = currentHp;
      }

      engine.log('divine_gift_equality_halve', {
        target: secondT.cardName, leftover,
      });
      engine.sync();

      // Revive the chosen dead hero with current = max = leftover.
      // `maxHpCap: leftover` sets `hero.maxHpCapped = leftover`, locking
      // future increases to that ceiling — matches the Resuscitation /
      // Death pattern. The revive HP is also leftover.
      if (leftover > 0) {
        await engine.actionReviveHero(reviveT.owner ?? pi, reviveT.heroIdx, leftover, {
          maxHpCap: leftover,
          source: 'Divine Gift of Equality',
        });
      } else {
        // Edge case: target had 1 HP halved-up still 1, leftover = 1. Should never be 0 in practice.
        engine.log('divine_gift_equality_no_revive', { reason: 'leftover is 0' });
      }

      engine.log('divine_gift_equality', {
        player: ps.username,
        revived: reviveT.cardName,
        target: secondT.cardName,
        leftover,
      });
      engine.sync();
    },
  },
};
