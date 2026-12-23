// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Skill"
//  Spell (Magic Arts Lv0, Normal)
//
//  Once per game (shared "Divine Gift" key).
//  Inherent additional Action.
//  Choose a Hero you control. Up to 4 additional
//  Abilities may be attached to that Hero this
//  turn. That Hero cannot perform an Action for
//  the rest of the turn unless THE USER has at least
//  Magic Arts 1.
//
//  W18a (S01-04, Al 19.10.2026: „The user ist der Zauberwirker."):
//  „the user" = der Held, der Divine Gift of Skill wirkt — seine
//  (aktuelle) Magic-Arts-Stufe entscheidet, ob die Sperre des
//  gewählten Helden greift, nicht die des gewählten Helden.
//  Der Wirker wird als `hero._skillLockUser = {side, heroIdx}`
//  am gesperrten Helden gemerkt (`engine.isHeroSkillLocked`).
//
//  State surfaces:
//    • `ps._bonusAbilityAttachments[heroIdx] = 4`
//      The ability-play gate in server.js consumes
//      these after the standard one-ability-per-
//      turn slot is spent.
//    • `hero._skillLockTurn = gs.turn`
//      Read by `engine.isHeroSkillLocked`, which
//      gates Spell / Attack / Creature plays
//      (validateActionPlay) and action-cost
//      ability / hero-effect activations
//      (server.js gates). The lock auto-bypasses
//      once the USER (der Wirker) has Magic Arts >= 1.
// ═══════════════════════════════════════════

const BONUS_ATTACHMENTS = 4;

/** „a Hero you control": Kontrolle statt Spalte — auch übernommene Gegnerhelden, sofern sie Abilities annehmen dürfen; `owner` = Brettseite. */
function getOwnLivingHeroTargets(gs, pi) {
  const engine = gs._engineRef;
  return engine.getControlledHeroTargets(pi, { ausserImmun: true })
    .filter(t => t.owner === pi || engine.kontrollRechte(t.owner, t.heroIdx).abilities);
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'blessed_skill_burst' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  inherentAction: true,
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  spellPlayCondition(gs, pi) {
    return getOwnLivingHeroTargets(gs, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      const targets = getOwnLivingHeroTargets(gs, pi);
      if (targets.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const picked = await engine.promptEffectTarget(pi, targets, {
        title: 'Divine Gift of Skill',
        description: `Choose a Hero. They may attach up to ${BONUS_ATTACHMENTS} additional Abilities this turn, but cannot perform an Action this turn unless the user (the Hero casting this) has Magic Arts 1+.`,
        confirmLabel: '🎓 Bless!',
        confirmClass: 'btn-success',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        maxTotal: 1,
      });

      if (!picked || picked.length === 0) {
        gs._spellCancelled = true;
        return;
      }
      const t = targets.find(tt => tt.id === picked[0]);
      if (!t) {
        gs._spellCancelled = true;
        return;
      }
      const hero = gs.players[t.owner]?.heroes?.[t.heroIdx];
      if (!hero?.name || hero.hp <= 0) {
        gs._spellCancelled = true;
        return;
      }
      // Anti-Magic protection: gate the whole Hero effect (bonus
      // attachments + skill lock + blessed_skill buff are one indivisible
      // grant per the card text). Direct-assignment paths below would
      // bypass the engine's `addHeroStatus` / `actionAddBuff` gates, so
      // mirror them here. `Divine Gift of Skill` is printed Lv 0 — a
      // Lv 1+ Anti Magic on the target Hero covers it.
      if (engine._isHeroSpellProtected(hero, 'Divine Gift of Skill')) {
        engine.log('spell_blocked', { target: hero.name, source: 'Divine Gift of Skill', reason: 'magic_immune' });
        engine._playAntiMagicBlockedAnim(hero);
        engine.sync();
        return;
      }

      // Spielgestalter-Entscheidung 16.11.2026: Effekt-Immunität dieser Auflösung (Future Tech Escape Device: „Negate all effects … on that Hero") — der Held bekommt weder die
      // Zusatz-Abilities noch die Aktionssperre noch den Buff (ein unteilbarer Effekt); der Einmal-Slot `divineGift` bleibt verbraucht.
      // Engine-direkt (1.12.2026): dieselbe Frage über das Engine-Tor für Nicht-Schaden-Effekte — dazu Kontroll-Schutz (Golden Apple & Co.:
      // „unaffected by your other cards"), Spell-Immunität und Resistance („any card or effect … except damage").
      if (await engine.heroNonDamageEffectBlocked(t.owner, t.heroIdx, 'buff_add', { sourceOwner: pi, source: ctx.card })) {
        engine.log('effect_immunity', { hero: hero.name, source: 'Divine Gift of Skill' });
        engine.sync();
        return;
      }

      // Grant bonus ability attachments. Stacks if multiple cards somehow apply.
      let bonus;
      if (t.owner === pi) {
        if (!ps._bonusAbilityAttachments) ps._bonusAbilityAttachments = {};
        bonus = ps._bonusAbilityAttachments[t.heroIdx] = (ps._bonusAbilityAttachments[t.heroIdx] || 0) + BONUS_ATTACHMENTS;
      } else {   // übernommener Held: Zähler am Helden (`_fremdBonusAnlegen`)
        bonus = engine._fremdBonusAnlegen(hero) + BONUS_ATTACHMENTS;
        hero._skillBonus = { zug: gs.turn, n: bonus };
      }

      // Lock Actions for this hero this turn (auto-bypassed when their
      // Magic Arts level reaches 1+).
      hero._skillLockTurn = gs.turn;
      // W18a: „the user" = der wirkende Held (ohne Wirker, z. B. künstlicher Aufruf: Stufe des gesperrten Helden).
      if (ctx.cardHeroIdx != null && ctx.cardHeroIdx >= 0) hero._skillLockUser = { side: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx };
      else delete hero._skillLockUser;

      // Visible Blessed buff icon — `BuffColumn` reads `hero.buffs[name]`
      // and renders the entry in BUFF_ICONS. The tooltip's function form
      // pulls live `remaining` / `locked` from the buff data, so
      // server.js doPlayAbility must keep these fields in sync as
      // bonus slots are consumed and as Magic Arts level changes.
      hero.buffs = hero.buffs || {};
      hero.buffs.blessed_skill = {   // engine-direkt-ok: Anzeige (Zähler live aus `_bonusAbilityAttachments`), Tor `heroNonDamageEffectBlocked` oben
        remaining: bonus,
        locked: engine.isHeroSkillLocked(t.owner, t.heroIdx),
        source: 'Divine Gift of Skill',
      };

      engine._broadcastEvent('play_zone_animation', {
        type: 'blessed_skill_burst', owner: t.owner, heroIdx: t.heroIdx, zoneSlot: -1,
      });
      await engine._delay(900);

      engine.log('divine_gift_skill', {
        player: ps.username,
        hero: hero.name,
        bonusAttachments: BONUS_ATTACHMENTS,
      });
      engine.sync();
    },
  },
};
