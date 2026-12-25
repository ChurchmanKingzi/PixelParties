// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Coolness"
//  Attack (Fighting Lv1, Attachment)
//
//  Inherent unconditional additional Action.
//  Once per game (Divine Gift restriction).
//
//  Als Ruling (Al 26.10.): Wortlaut „Attach this card to a Hero you
//  control" — der Wirt ist nur ein EIGENER (kontrollierter) Held; der
//  Kartentext in `data/cards.json` ist angepasst.
//
//  Places itself in a Hero's free Support Zone.
//  Player can click a Hero (first free zone)
//  or directly click an empty zone.
//
//  Card appears on board immediately on selection,
//  THEN the sunglasses animation plays.
//
//  The Hero becomes permanently immune to all
//  negative status effects and is cleansed.
//
//  The card is immovable — cannot be removed,
//  destroyed, bounced, or moved by any effect.
// ═══════════════════════════════════════════

const { getNegativeStatuses } = require('./_hooks');
const { attachmentHostsFor, attachToHero } = require('./_attachment-shared');
const CARD_NAME = 'Divine Gift of Coolness';

/** Der Held wird immun gegen negative Status und von allen vorhandenen gereinigt. */
async function segne(engine, hero, seite, heroIdx, pi, inst) {
  await engine.actionAddBuff(hero, seite, heroIdx, 'negative_status_immune', {
    sourceOwner: pi,   // v1067: Quelle ist Pflicht (siehe _affected-shared)
    source: CARD_NAME,
    permanent: true,
  });
  await engine.cleanseHeroStatuses(hero, seite, heroIdx, getNegativeStatuses(), CARD_NAME, { sourceOwner: pi, _wInst: inst?.id });   // Engine-direkt 1.12.2026: Quelle
}

module.exports = {
  // Als Ruling (Al 28.10.): diese Attack richtet nie Schaden an — Schadens-Pfeile und Magic Topaz sind an ihr nicht ankettbar (`_arrows-shared`: `arrowTriggerCondition`).
  dealsNoAttackDamage: true,

  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'sunglasses_drop' }, impactMs: 260 },

  activeIn: ['hand', 'support'],
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  inherentAction: true,
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  spellPlayCondition(gs, pi, engine) {
    return attachmentHostsFor(gs, pi, engine, { anhaengsel: CARD_NAME }).length > 0;
  },
  attachmentHosts(gs, pi, engine) { return attachmentHostsFor(gs, pi, engine, { anhaengsel: CARD_NAME }); },

  /** Teleport: die Karte bleibt liegen und gehört danach zum anderen Helden — der wird immun und gereinigt (den alten Wirt räumt `onCardLeaveZone`). */
  async attachmentMovedToHost(engine, inst, { toOwner, toHeroIdx }) {
    const hero = engine.gs.players[toOwner]?.heroes?.[toHeroIdx];
    if (hero?.name) await segne(engine, hero, toOwner, toHeroIdx, inst.controller ?? inst.owner, inst);
  },

  hooks: {
    // Der Platztausch nimmt dem alten Wirt die Immunität; nur die eigene (ein Buff aus anderer Quelle bleibt).
    onCardLeaveZone: async (ctx) => {
      if (!ctx._teleportBewegung || (ctx.leavingCard && ctx.leavingCard.id !== ctx.card.id)) return;
      const seite = ctx.cardHeroOwner ?? ctx.card.owner, hero = ctx._engine.gs.players[seite]?.heroes?.[ctx.card.heroIdx];
      if (hero?.buffs?.negative_status_immune?.source !== CARD_NAME) return;
      await ctx._engine.actionRemoveBuff(hero, seite, ctx.card.heroIdx, 'negative_status_immune', { ablauf: true });
    },
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      // v650: Anlegen ueber den geteilten Vorgang (eigene Seite, Anti-
      // Magic-Schutz — bisher hier nicht geprueft; jetzt wie ueberall).
      const res = await attachToHero(ctx, CARD_NAME, {
        description: 'Select a Hero or Support Zone to bless with Coolness.',
        confirmLabel: '😎 Be Cool!', skipEnterHook: true, wirtIstWahl: true,
      });
      if (!res) return;
      const { host, inst } = res;
      const targetHeroIdx = host.heroIdx, targetSlot = host.slotIdx;
      const seite = host.owner;   // Brettseite (Als Vorgabe 29.9.: auch ein uebernommener Held)
      const hero = gs.players[seite].heroes[targetHeroIdx];
      inst.counters.immovable = true;   // engine-direkt-ok: Regel der eigenen angehängten Karte („cannot be removed … in any way")
      engine.sync();

      // ── Play sunglasses animation AFTER card is visible (on the Hero, not the zone) ──
      engine._broadcastEvent('play_zone_animation', {
        type: 'sunglasses_drop', owner: seite, heroIdx: targetHeroIdx, zoneSlot: -1,
      });
      await engine._delay(1800);

      await segne(engine, hero, seite, targetHeroIdx, pi, inst);

      // Fire zone enter hook
      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: targetHeroIdx,
        _skipReactionCheck: true, _anhaengselAnleger: pi,
      });

      engine.log('divine_gift_coolness', {
        player: ps.username, hero: hero.name, slot: targetSlot,
      });
      engine.sync();
    },
  },
};
