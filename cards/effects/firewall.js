// ═══════════════════════════════════════════
//  CARD EFFECT: "Firewall"
//  Spell (Surprise) — Destruction Magic Lv3
//
//  Activate when the host Hero is hit by an Attack,
//  Spell, or Creature effect. Deal 100 damage to
//  the Attacker AND apply a permanent Burn (rest
//  of the game).
//
//  When the attacker is a Creature, both the
//  damage and the Burn hit the Creature, not its
//  host Hero. When the attacker is a Hero, both
//  hit that Hero.
//
//  Unlike Booby Trap, Firewall does NOT cancel
//  the triggering Attack/Spell/Creature effect
//  even if its retaliation kills the attacker —
//  the original effect still resolves on the host
//  Hero. (Booby Trap returns `{ effectNegated:
//  true }` on a kill; Firewall always returns
//  `null`.)
//
//  Animation: tall wall of flames erupting from the
//  ground around the host Hero (the surprise's owner)
//  before the impact resolves on the attacker.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { isAttackSpellOrCreatureSource, istUngelegteCreatureSurprise, resolveAttacker } = require('./_hooks');

const CARD_NAME = 'Firewall';
const DAMAGE    = 100;

/**
 * v633 — Helden-Vertrag `firewallModifiers` (Luna, the Flame Fairy:
 * „This Hero's Firewall Spells deal 100 additional damage and Burns all
 * targets your opponent controls, not just the attacker"). Gelesen vom
 * Helden, unter dem die Surprise liegt: `{ extraDamage, burnAllOpponentTargets }`.
 * Der Kartentext des Helden nennt Firewall — ein Firewall-spezifischer
 * Vertrag ist hier die ehrliche Form, kein Sondercode nach Heldennamen.
 */
function firewallMods(engine, pi, heroIdx) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return { extraDamage: 0, burnAllOpponentTargets: false };
  if (engine.isHeroPassiveDormant(pi, heroIdx)) return { extraDamage: 0, burnAllOpponentTargets: false };   // W8: Lunas Zuschlag ruht bei Frost/Betäubung/Negation
  const script = engine.heroScript(hero);   // W16f (H03-23): verschmolzenes Skript — auch GEWONNENE Effekte (Pseudonia/Tempeluna mit Luna)
  const m = (typeof script?.firewallModifiers === 'function')
    ? script.firewallModifiers(engine.gs, pi, heroIdx, engine)
    : script?.firewallModifiers;
  return { extraDamage: m?.extraDamage || 0, burnAllOpponentTargets: !!m?.burnAllOpponentTargets };
}

/** Alle Ziele des Gegners (lebende Helden, Kreaturen, Puppets) verbrennen — permanent. */
async function burnAllOpponentTargets(engine, ctx) {
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const oppIdx = engine.opponentOf(pi);
  let burned = 0;
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oppIdx)) {   // „targets your opponent controls": Kontrolle statt Spalte
    if (!h?.name || h.hp <= 0 || h.statuses?.burned) continue;
    engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: physOwner, heroIdx: hi, zoneSlot: -1 });
    await engine.addHeroStatus(physOwner, hi, 'burned', { permanent: true, appliedBy: pi, _skipReactionCheck: true, source: CARD_NAME });
    burned++;
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || (inst.controller ?? inst.owner) !== oppIdx) continue;
    if (!engine.istTarget(inst)) continue;   // auch Puppets (Nr. 130)
    if (engine.creatureCurrentHp(inst) <= 0 || inst.counters?.burned) continue;
    engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
    const applied = await engine.applyCreatureStatus(inst, 'burned', { sourceOwner: pi, source: CARD_NAME });
    if (applied) { burned++; engine.log('creature_burned', { card: inst.name, owner: inst.owner, by: CARD_NAME }); }
  }
  if (burned > 0) await engine._delay(400);
  engine.log('firewall_burn_all', { player: gs.players[pi]?.username, burned });
  return burned;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  isSurprise: true,

  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) => {
    if (sourceInfo.owner < 0 || sourceInfo.heroIdx < 0) return false;

    // v665/666 (Als Befund 30.8.): „hit by an Attack, Spell or Creature
    // effect" — Quellenart selbst pruefen, das Engine-Fenster oeffnet
    // fuer jede Zielwahl (Molindas Heldeneffekt). Gemeinsamer Helfer.
    if (!isAttackSpellOrCreatureSource(engine, sourceInfo)) return false;
    if (istUngelegteCreatureSurprise(engine, sourceInfo)) return false;   // W46a: Creature-Surprise noch nicht auf dem Brett: kein Angreifer da (nicht ersatzweise ihr Träger-Held)

    // Befund 14.12.2026: „Deal 100 damage to the attacker and Burn it" braucht den Angreifer auf dem Brett — eine Creature im Abgang
    // (Todeseffekt von Flaming Dragonegg) oder schon abgelegt ist keiner, und ihr Träger-Held springt nicht ein (`resolveAttacker`).
    return !!resolveAttacker(engine, sourceInfo);
  },

  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const gs     = engine.gs;
    const cardDB = engine._getCardDB();
    // v633: Helden-Verstaerkung (Luna) — mehr Schaden, Flaechen-Burn.
    const mods = firewallMods(engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx);   // 29.9.: Traeger auf der Brettseite
    const dmg = DAMAGE + mods.extraDamage;

    // ── Wall-of-flames animation on the host Hero who set up the Surprise ──
    engine._broadcastEvent('play_zone_animation', {
      type: 'firewall', owner: ctx.cardHeroOwner ?? ctx.cardOwner,
      heroIdx: ctx.cardHeroIdx, zoneSlot: -1,
    });
    await engine._delay(800);

    // ── Telekinesis branch (player picks any target) ──
    if (sourceInfo.telekinesis) {
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: dmg,
        title: CARD_NAME,
        // Statusangabe fuer den LERNKANAL (Als Vorgabe 9.8.): diese Karte
        // traegt Schaden UND Status. Das Ziel-Gate filtert deshalb NICHT —
        // `classifyTargetTags` stempelt stattdessen `stat:sticks` bzw.
        // `stat:blocked`, damit `targetPriors` je Karte lernt, wie stark
        // das Haften die Schadens-Rangfolge verschiebt.
        appliesStatus: 'burned',
        description: `Deal ${dmg} damage to any target and Burn it.`,
        confirmLabel: `🔥 ${dmg} + Burn!`,
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
        noSpellCancel: true,
      });
      if (!target) return null;

      const tSlot = target.type === 'hero' ? -1 : target.slotIdx;
      engine._broadcastEvent('play_zone_animation', {
        type: 'flame_strike', owner: target.owner,
        heroIdx: target.heroIdx, zoneSlot: tSlot,
      });
      await engine._delay(400);

      if (target.type === 'hero') {
        const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          // Capture cancellation so the Burn rider skips when the
          // damage was fully negated (Idej Projection, Spectral Armor
          // zero-cap, Anti Magic void) — "and all associated effects".
          const r = await ctx.dealDamage(tgtHero, dmg, 'destruction_spell');
          if (!r?.cancelled && tgtHero.hp > 0) {
            await engine.addHeroStatus(target.owner, target.heroIdx, 'burned', {
              permanent: true, appliedBy: ctx.cardOwner, _skipReactionCheck: true,
            });
          }
        }
      } else if (target.cardInstance) {
        const r = await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner },
          target.cardInstance, dmg, 'destruction_spell',
          { sourceOwner: ctx.cardOwner, canBeNegated: true }
        );
        if (!r?.cancelled && (target.cardInstance.counters?.currentHp ?? 1) > 0) {
          const applied = await engine.applyCreatureStatus(target.cardInstance, 'burned', {
            sourceOwner: ctx.cardOwner,
            source: CARD_NAME,
          });
          if (applied) engine.log('creature_burned', {
            card: target.cardInstance.name, owner: target.cardInstance.owner, by: CARD_NAME,
          });
        }
      }
      if (mods.burnAllOpponentTargets) await burnAllOpponentTargets(engine, ctx);
      engine.sync();
      await engine._delay(300);
      return null; // No effect negation in telekinesis mode.
    }

    // Angreifer zentral auflösen (`resolveAttacker`): die LEBENDE angreifende Creature oder der handelnde Held; fort → nichts zu treffen.
    const angreifer = resolveAttacker(engine, sourceInfo);
    if (!angreifer) return null;
    const srcInst = angreifer.kreatur || null;

    if (srcInst) {
      // ── Creature attacker ──
      const creatureCd = cardDB[srcInst.name];
      const creatureMaxHp = creatureCd?.hp || 0;
      const creatureHp = srcInst.counters?.currentHp ?? creatureMaxHp;
      if (creatureHp <= 0) return null;

      engine._broadcastEvent('play_zone_animation', {
        type: 'flame_strike', owner: srcInst.owner,
        heroIdx: srcInst.heroIdx, zoneSlot: srcInst.zoneSlot,
      });
      await engine._delay(400);

      const creatureDmgResult = await engine.actionDealCreatureDamage(
        { name: CARD_NAME, owner: ctx.cardOwner, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner },
        srcInst, dmg, 'destruction_spell',
        { sourceOwner: ctx.cardOwner, canBeNegated: true }
      );

      // Burn the creature if it survived AND the damage actually
      // landed — a Spectral-Armor-style full cancellation also
      // negates the Burn rider.
      if (!creatureDmgResult?.cancelled
          && engine.creatureCurrentHp(srcInst) > 0) {   // Z5
        const applied = await engine.applyCreatureStatus(srcInst, 'burned', {
          sourceOwner: ctx.cardOwner,
          source: CARD_NAME,
        });
        if (applied) engine.log('creature_burned', {
          card: srcInst.name, owner: srcInst.owner, by: CARD_NAME,
        });
      }
      if (mods.burnAllOpponentTargets) await burnAllOpponentTargets(engine, ctx);
      engine.sync();
      await engine._delay(300);
      // Per card text: even if the retaliation killed the creature, the
      // triggering effect still resolves. No `effectNegated` return.
    } else {
      // ── Hero attacker (spell / attack) ──
      const attackerOwner = angreifer.owner;   // Brettseite (übernommener Hero)
      const attackerHeroIdx = sourceInfo.heroIdx;
      const attacker = gs.players[attackerOwner]?.heroes?.[attackerHeroIdx];
      if (!attacker || attacker.hp <= 0) return null;

      engine._broadcastEvent('play_zone_animation', {
        type: 'flame_strike', owner: attackerOwner,
        heroIdx: attackerHeroIdx, zoneSlot: -1,
      });
      await engine._delay(400);

      // `festesZiel`: Vergeltung trifft immer den Angreifer (Als Ruling 9.10.).
      const heroDmgResult = await ctx.dealDamage(attacker, dmg, 'destruction_spell', { festesZiel: true, ohneWahl: true });   // „the attacker" ist getroffen, nicht gewählt: Flooding & Co. sind nicht aktivierbar (Entscheidung 145, Spielgestalter 26.12.2026)

      // Burn if still alive AND the damage actually landed — Idej
      // Projection / Spectral Armor / Anti Magic void all skip the
      // Burn rider via the same "and all associated effects" rule.
      if (!heroDmgResult?.cancelled && attacker.hp > 0) {
        await engine.addHeroStatus(attackerOwner, attackerHeroIdx, 'burned', {
          permanent: true, appliedBy: ctx.cardOwner, _skipReactionCheck: true,
          festesZiel: true,
        });
      }

      if (mods.burnAllOpponentTargets) await burnAllOpponentTargets(engine, ctx);
      engine.sync();
      await engine._delay(300);
      // Per card text: the triggering Attack/Spell still resolves on
      // the host Hero, even if Firewall's recoil killed the attacker.
    }

    return null;
  },
};
