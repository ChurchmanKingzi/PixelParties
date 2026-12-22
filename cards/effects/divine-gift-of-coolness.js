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
  hooks: {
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
        confirmLabel: '😎 Be Cool!', skipEnterHook: true,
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

      // ── Apply negative_status_immune buff ──
      await engine.actionAddBuff(hero, seite, targetHeroIdx, 'negative_status_immune', {
        sourceOwner: pi,   // v1067: Quelle ist Pflicht (siehe _affected-shared)
        source: 'Divine Gift of Coolness',
        permanent: true,
      });

      // ── Cleanse all existing negative statuses ──
      const negKeys = getNegativeStatuses();
      await engine.cleanseHeroStatuses(hero, seite, targetHeroIdx, negKeys, 'Divine Gift of Coolness', { sourceOwner: pi, _wInst: inst?.id });   // Engine-direkt 1.12.2026: Quelle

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
