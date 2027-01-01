// ═══════════════════════════════════════════
//  CARD EFFECT: "Critical Strike"
//  Attack (Fighting Lv3, Normal) — BANNED in
//  standard format; still resolves if played.
//
//  Deal damage equal to TWICE the attacking
//  hero's current ATK stat to a chosen target.
//  Uses the signature `critical_slash` animation
//  — a huge cross-cut slash, glint, shockwave,
//  gold-red "CRITICAL!" text, and a spark fan.
// ═══════════════════════════════════════════

const { szene, KRAFT_MS } = require('./_film-szenen-shared');
const CARD_NAME = 'Critical Strike';
const ATK_MULT = 2;

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'critical_slash' }, impactMs: 260 },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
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
      const damage = atk * ATK_MULT;

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: damage,
        title: CARD_NAME,
        description: `Deal ${damage} damage (${ATK_MULT}× current ATK) to a target.`,
        confirmLabel: `💢 CRITICAL! (${damage})`,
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
      const finalDmg = await engine._fireAttackDeclare(attackSource, target, () => (hero.atk || 0) * ATK_MULT);

      // Kraft sammeln (app-fx-146), dann der Anlauf (Spielgestalter 24.12.2026: Animation aus dem Werbefilm)
      await szene(engine, 'play_critical_charge', { owner: ctx.cardHeroOwner ?? pi, heroIdx }, KRAFT_MS);

      // Very fast ram — the cut is the hero-moment, not the approach.
      engine._broadcastEvent('play_ram_animation', {
        sourceOwner: ctx.cardHeroOwner, sourceHeroIdx: heroIdx,
        targetOwner: tgtOwner, targetHeroIdx: tgtHeroIdx,
        targetZoneSlot: tgtZoneSlot,
        cardName: hero.name, duration: 420,
      });
      await engine._delay(60);

      // Signature cross-cut animation.
      engine._broadcastEvent('play_zone_animation', {
        type: 'critical_slash', owner: tgtOwner,
        heroIdx: tgtHeroIdx, zoneSlot: impactSlot, wucht: true,   // der große goldene Kreuzhieb
      });
      await engine._delay(200);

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
      engine.sync();   // die neuen HP gleich mit dem Hieb zeigen, nicht erst nach der Pause
      await engine._delay(350);

      engine.log('critical_strike', {
        player: ps.username, hero: hero.name,
        target: target.cardName, damage: finalDmg,
      });
      engine.sync();
    },
  },
};
