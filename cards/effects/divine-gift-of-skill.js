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

// W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): ein an den Gegner abgegebener eigener Held (Charme-Marke / dauerhafte Uebernahme —
// Spiegel von `engine.heroSideOf`) ist KEIN „Hero you control". Ein uebernommener Gegnerheld bleibt hier ausgenommen: der Bonus-Zaehler `ps._bonusAbilityAttachments`
// ist nach Heldenindex der EIGENEN Spalte geschluesselt (Zaehler-Kollision mit dem gleich indizierten eigenen Helden) — gemeldet, nicht umgebaut.
function getOwnLivingHeroTargets(gs, pi) {
  const ps = gs.players[pi];
  const targets = [];
  for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    if ((hero.charmedBy ?? hero.permaControlBy ?? pi) !== pi) continue;
    targets.push({
      id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi,
      cardName: hero.name,
    });
  }
  return targets;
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
      const hero = ps.heroes[t.heroIdx];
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
      if (await engine.heroNonDamageEffectBlocked(pi, t.heroIdx, 'buff_add', { sourceOwner: pi, source: ctx.card })) {
        engine.log('effect_immunity', { hero: hero.name, source: 'Divine Gift of Skill' });
        engine.sync();
        return;
      }

      // Grant bonus ability attachments. Stacks if multiple cards somehow apply.
      if (!ps._bonusAbilityAttachments) ps._bonusAbilityAttachments = {};
      ps._bonusAbilityAttachments[t.heroIdx] =
        (ps._bonusAbilityAttachments[t.heroIdx] || 0) + BONUS_ATTACHMENTS;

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
        remaining: ps._bonusAbilityAttachments[t.heroIdx],
        locked: engine.isHeroSkillLocked(pi, t.heroIdx),
        source: 'Divine Gift of Skill',
      };

      engine._broadcastEvent('play_zone_animation', {
        type: 'blessed_skill_burst', owner: pi, heroIdx: t.heroIdx, zoneSlot: -1,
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
