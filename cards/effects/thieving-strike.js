// ═══════════════════════════════════════════
//  CARD EFFECT: "Thieving Strike"
//  Attack (Fighting Lv2, Normal)
//
//  Deal damage equal to the attacking hero's
//  current ATK stat to a chosen target. If an
//  opponent-controlled target took ≥1 damage
//  from the hit, the attacker is sent to a
//  blind-pick on the opponent's face-down hand
//  and steals the card they click. The picker
//  is cancellable.
//
//  If the attacking hero has the "Thieving"
//  Ability (any level), the Fighting-Lv2 level
//  requirement is waived (canBypassLevelReq).
//
//  Hand-disruption rules fizzle on Turn 1 — the
//  shared stealCardsFromOpponent helper enforces
//  the first-turn shield and the empty-hand
//  short-circuit, so Thieving Strike itself just
//  calls in.
// ═══════════════════════════════════════════

const CARD_NAME = 'Thieving Strike';

/** True if the given hero has any copy of "Thieving" attached (auch in Support Zones: Xal; auch geliehen: Lizbeth „as if they were attached to it"). */
function _heroHasThieving(gs, seite, heroIdx, engine) {
  if (engine) return engine.heroSchoolLevel('Thieving', seite, heroIdx) > 0;
  const zones = gs.players[seite]?.abilityZones?.[heroIdx];
  if (!Array.isArray(zones)) return false;
  for (const slot of zones) {
    if (!Array.isArray(slot)) continue;
    for (const ability of slot) {
      if (ability === 'Thieving') return true;
    }
  }
  return false;
}

/** Current controller of a target resolved across steals / charms. */
function _targetControllerIdx(gs, target) {
  if (target.type === 'hero') {
    const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (!hero) return target.owner;
    return hero.charmedBy ?? hero.controlledBy ?? target.owner;
  }
  if (target.cardInstance) {
    return target.cardInstance.controller ?? target.cardInstance.owner;
  }
  return target.owner;
}

function _snapshotHp(gs, target, engine) {
  if (target.type === 'hero') {
    return gs.players[target.owner]?.heroes?.[target.heroIdx]?.hp ?? 0;
  }
  if (target.cardInstance) {
    return engine.creatureCurrentHp(target.cardInstance);   // Z5: unversehrt = gedruckte HP (sonst Vorher 0, kein Klau)
  }
  return 0;
}

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (Zusatzwirkung nur bei tatsächlichem Schaden — unter der Sperre trifft nichts davon ein) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'quick_slash' }, impactMs: 260 },

  // BORIS-SPERRE (Klausel 1): holt Karten des Gegners auf die eigene Seite
  // Solange der Gegner einen wirksamen Boris hat, ist diese Karte
  // gar nicht erst aktivierbar. Siehe engine.borisBlockIdx.
  stealsOpponentCards: true,

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  /**
   * Level-requirement bypass — the attacker's Thieving Ability makes
   * this Attack behave as Lv0 for the Spell School gate. Any copy of
   * the Thieving Ability qualifies (the ability itself scales in
   * strength per level, but the bypass clause doesn't).
   */
  canBypassLevelReq: (gs, pi, heroIdx, cardData, engine) => {
    // W4a (Al, Welle 4): unter Ability-Negation (harte Form / Stowaway) hat der Held keinen Zugriff auf Thieving.
    if ((engine || gs._engineRef)?.heroAbilityLevelsBlanked?.(pi, heroIdx)) return false;
    return _heroHasThieving(gs, pi, heroIdx, engine || gs._engineRef);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;

      const atk = hero.atk || 0;

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: atk,
        title: CARD_NAME,
        description: `Deal ${atk} damage (current ATK) to a target.`,
        confirmLabel: `🗡️ Strike! (${atk})`,
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => !(t.type === 'hero' && t.owner === (ctx.cardHeroOwner ?? pi) && t.heroIdx === heroIdx),   // Als Befund 29.9.: Brettseite des Angreifers
      });
      if (!target) return;

      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;
      const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;
      const impactSlot = target.type === 'hero' ? -1 : target.slotIdx;

      // Pre-resolution hook (Doq's guess, future "when this Hero
      // attacks" effects) fires AFTER target pick but BEFORE the
      // animation + damage. Listeners may mutate the about-to-deal
      // damage.
      const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi, usesHeroAtk: true };   // Als Befund 29.9.: Brettseite des Angreifers
      const finalDmg = await engine._fireAttackDeclare(attackSource, target, atk);

      // Ram + cut — same presentation Quick Attack uses.
      engine._broadcastEvent('play_ram_animation', {
        sourceOwner: ctx.cardHeroOwner, sourceHeroIdx: heroIdx,
        targetOwner: tgtOwner, targetHeroIdx: tgtHeroIdx,
        targetZoneSlot: tgtZoneSlot,
        cardName: hero.name, duration: 600,
      });
      await engine._delay(80);
      engine._broadcastEvent('play_zone_animation', {
        type: 'quick_slash', owner: tgtOwner,
        heroIdx: tgtHeroIdx, zoneSlot: impactSlot,
      });
      await engine._delay(100);

      // Snapshot HP pre-damage so we can decide whether the steal fires.
      // „If a target your opponent controls takes damage from this Attack": gezählt wird, was die Engine als Schaden DIESER Attack bucht — auch am Ersatzziel (Bubbles,
      // Prophecy of Tempeste), am Helden hinter einem Clone und an einem Helden, den Guardian Angel danach voll heilt.
      const vorher = engine._schadensMitschnitt, treffer = engine._schadensMitschnitt = [];

      if (target.type === 'hero') {
        const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          await engine.actionDealDamage(attackSource, tgtHero, finalDmg, 'attack');
        }
      } else if (target.type === 'equip' || target.cardInstance) {
        const inst = target.cardInstance || engine.cardInstances.find(c =>
          c.owner === tgtOwner && c.zone === 'support' &&
          c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx
        );
        if (inst) {
          await engine.actionDealCreatureDamage(
            attackSource, inst, finalDmg, 'attack',
            { sourceOwner: pi, canBeNegated: true },
          );
        }
      }
      await engine._delay(300);

      engine._schadensMitschnitt = vorher;
      const beimGegner = treffer.some(t => t.source?.name === CARD_NAME && t.seite !== pi);

      engine.log('thieving_strike', {
        player: ps.username, hero: hero.name,
        target: target.cardName, hit: beimGegner,
      });

      // Steal gate: opp-controlled target AND ≥1 damage landed. The
      // helper covers the rest (empty hand, first-turn protection,
      // cancellable blind pick).
      if (beimGegner) {
        await engine.actionStealFromHand(pi, {
          count: 1,
          title: `${CARD_NAME} — Steal`,
          description: 'Click one face-down card in your opponent\'s hand to steal it, or Cancel.',
          confirmLabel: '🫳 Steal!',
          sourceName: CARD_NAME,
          cancellable: true,
        });
      }

      engine.sync();
    },
  },
};
