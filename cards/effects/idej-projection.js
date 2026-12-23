// COST-DISCARD-CHANNEL: n/a — Abwurf der Karte selbst als Schutz, keine Wahl aus der Hand (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Idej Projection"
//  Spell / Attachment (Magic Arts, Lv0)
//
//  "This Spell has no effect when you play it from your hand. This
//   Spell can only be attached to an "Idej" Hero by its own effect.
//   When the attached Hero would take any damage, you may discard
//   this card from that Hero to negate that damage and all associated
//   effects to that Hero."
//
//  Wiring:
//   • No `onPlay` — played from hand it simply resolves with no effect
//     and goes to discard. It is only ever ATTACHED (into a Support
//     Zone slot of an Idej Hero) by the Idej Lords' start-of-game
//     effect or by Idej Projector.
//   • While attached (`activeIn: ['support']`), a `beforeDamage` hook
//     watches its host Hero. When the host would take damage, the
//     controller may discard this Projection to fully negate the hit
//     — cancelling the damage event in `beforeDamage` is the engine's
//     "damage AND associated effects" negation lever (the Homerun! /
//     Sculpture Guards pattern).
//   • The confirm prompt shows the card whose effect would be negated
//     (the damage source), and a green-hologram "absorb" burst plays
//     on the Projection's slot when it eats the hit.
//   • A per-damage-event flag de-dupes the prompt so a Hero holding
//     several Projections is only asked once per incoming hit.
// ═══════════════════════════════════════════

const { discardAttachedIdejCard, canEquipToIdejHero } = require('./_idej-shared');

const CARD_NAME = 'Idej Projection';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'idej_projection_absorb' }, impactMs: 260,
  },

  // Only relevant while attached in a Support Zone — inert in hand
  // (it has no play-effect) and elsewhere.
  activeIn: ['support'],

  // W24b N2-10: „can only be attached to an "Idej" Hero" — auch beim Umhaengen (Inheritance Ceremony: `engine.canEquipCardToHero`),
  // wie die acht Idej-Equips. Das Anlegen durch Idej Lords/Idej Projector trifft ohnehin nur Idej-Helden.
  canEquipToHero(gs, pi, heroIdx, engine) {
    return canEquipToIdejHero(gs, pi, heroIdx, engine);
  },

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // beforeDamage-Confirm (Gegner-Angriff, plan-los).
  // Ohne Intercept declined der Brain-Default cancellable Confirms in
  // plan-losen Kontexten und der Effekt verpufft still. Der generic-
  // Dispatch lädt dieses Skript nur für Prompts mit dem eigenen
  // Kartentitel — Pauschal-Confirm ist damit korrekt gescopet.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') {
      // Protection-Lernkanal: gelernte Regel > Explorations-Arm (Training)
      // > Accept-Default. Features kommen als protMeta aus dem Hook.
      const { protectionDecision } = require('./_deck-profile');
        if (typeof protectionDecision !== 'function') return { confirmed: true }; // Teildeployment-Schutz
      const meta = promptData.protMeta || { d: 0, hp: 1 };
      const pi = typeof meta.pi === 'number' ? meta.pi : engine._cpuPlayerIdx;
      return { confirmed: protectionDecision(engine, pi, promptData.title, meta) };
    }
    return undefined;
  },

  hooks: {
    /** True Damage (Rockfall, Pressure Projectile, Acid Vial): dieselbe Funktion — Angebot ja, Wirkung nein (s. unten). */
    beforeTrueDamage: async (ctx) => (ctx._engine._reaktionGesperrt?.(ctx.cardController ?? ctx.cardOwner) ? undefined : module.exports.hooks.beforeDamage(ctx)),   // „cannot be reacted to" (Surefire Shot): kein Angebot
    beforeDamage: async (ctx) => {
      if (ctx.cancelled) return;
      if (ctx.cardZone !== 'support') return;       // only while attached
      const hero = ctx.attachedHero;
      if (!hero) return;
      if (ctx.target !== hero) return;              // the host Hero must be the target
      if (!(ctx.amount > 0)) return;                // "would take any damage"

      // ★ Spielgestalter-Entscheidung 16.11.2026: „Nutzlose" Aktivierungen sind erlaubt. Gegen durchschlagenden Schaden (Ida's Destruction Spells, True Damage: Rockfall, Pressure
      // Projectile, `cannotBeNegated`) wird die Projection trotzdem angeboten (Hinweis in der Frage, die CPU waehlt es nicht): bezahlt/abgeworfen wird wie immer, der Schaden geht durch
      // (die Engine nimmt das Abbrechen bei `cannotBeNegated` zurueck, `piercing_override`).
      const unnegierbar = !!ctx.cannotBeNegated;

      // Already-voided incoming damage (Anti Magic's `magic_immune`
      // covers this Spell, future similar voids) — bail without
      // prompting. The engine's voiding gate runs AFTER this
      // beforeDamage hook, so we look ahead via the generic helper.
      // Saves the Projection for a future damage event that actually
      // needs it.
      if (ctx._engine._wouldHeroDamageBeVoided(ctx.target, ctx.source, ctx.type)) return;

      // One prompt per damage event, even if the Hero holds several
      // Idej Projections. The flag survives across every beforeDamage
      // hook for this event (ctx.setFlag contract).
      if (ctx._idejProjectionAsked) return;
      ctx.setFlag('_idejProjectionAsked', true);

      const engine = ctx._engine;
      const pi = ctx.cardController ?? ctx.cardOwner;

      // Show the card whose effect would be negated — the damage
      // SOURCE — rather than the Projection itself. Falls back to the
      // Projection when the source isn't a real card (status ticks).
      const srcName = ctx.source?.name || ctx.source?.cardInstance?.name || null;
      const sourceIsCard = !!(srcName && engine._getCardDB()[srcName]);
      const showCardName = sourceIsCard ? srcName : CARD_NAME;
      const fromText = sourceIsCard ? ` from ${srcName}` : '';

      const ok = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `${hero.name || 'Your Hero'} would take ${ctx.amount} damage${fromText}. `
          + (unnegierbar ? `${engine._nutzlosHinweis({ cannotBeNegated: true, cannotBeReduced: ctx.cannotBeReduced }, 'damage')} Discard Idej Projection from it to negate that damage and all associated effects anyway?`
            : 'Discard Idej Projection from it to negate that damage and all associated effects?'),
        showCard: showCardName,
        ...(unnegierbar ? { _nutzlos: true } : {}),
        protMeta: { d: ctx.amount, hp: hero.hp, pi },
        confirmLabel: '🛡️ Negate!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!ok) return;

      // Green-hologram absorb burst on the Projection's own slot — it
      // "ate" the hit in the Hero's place — then it flies to discard.
      engine._broadcastEvent('play_zone_animation', {
        type: 'idej_projection_absorb',
        owner: ctx.card.owner,
        heroIdx: ctx.card.heroIdx,
        zoneSlot: ctx.card.zoneSlot,
        duration: 1000,
      });
      await engine._delay(600);

      // Discard this Projection from its host Hero (self-paid cost).
      await discardAttachedIdejCard(engine, ctx.card);
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, ctx.card.heroIdx, { quelle: ctx.source })) { engine.sync(); return; }   // „may discard … to negate": kettbar (Unguarded Gate)

      // Negate the damage AND its associated effects on this Hero —
      // cancelling the damage event in beforeDamage is the engine's
      // full-negation lever (Homerun! / Sculpture Guards pattern).
      ctx.cancelled = true;
      engine.log('idej_projection_negate', {
        player: engine.gs.players[pi]?.username,
        hero: hero.name, amount: ctx.amount, negated: srcName,
      });
      engine.sync();
    },
  },
};
