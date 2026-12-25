// ═══════════════════════════════════════════
//  CARD EFFECT: "Pyroblast"
//  Spell (Destruction Magic Lv0) — HOPT
//
//  Choose up to N targets (where N = free
//  Support Zones you control) and deal 100
//  Destruction Spell damage to each.
//  Then place one Pollution Token per target
//  hit into your free Support Zones.
//
//  The player picks zones one-by-one for each
//  Pollution Token placement.
//
//  Refactored to use _pollution-shared.js for
//  zone counting and token placement — no
//  card-specific Pollution logic remains here.
// ═══════════════════════════════════════════

const { countFreeZones, placePollutionTokens } = require('./_pollution-shared');

// ★ W76a (Al, Bartas-Zweitwurf): „Place the same number of Pollution Tokens into your free Support Zones" gilt auch im Zweitwurf — das ZWEITE Ziel kostet einen weiteren Token
// (Zahl der in DIESEM Wurf getroffenen Ziele = 1), mit denselben Regeln wie der Hauptwurf (Zonenwahl, nur freie Zonen; ohne freie Zone gibt es keinen Zweitwurf).
// Das Once-per-turn betrifft das SPIELEN der Karte; der Zweitwurf ist kein weiteres Spielen (Hauptwurf hat den Stempel schon gesetzt).

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine); spielbar, wenn es einen legalen eigenen Kandidaten gibt. Hier: „Choose any number of targets".
  requiresTarget: true,

  // ★ FIZZELT die Karte (Wirker beim Auflösen handlungsunfähig, v1328) oder wird sie NEGIERT (Kette), war sie GESPIELT → Stempel (Engine: `_noteFizzledPlay`;
  // Spielgestalter-Entscheidung 16.11.2026: ein Einmal-Limit ist mit dem Beginn der Aktivierung verbraucht).
  onFizzledPlay: ({ engine, gs, pi }) => { engine.claimHOPT('pyroblast', pi); },

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  placesPollutionTokens: true,

  // Bartas & Co.: der Zweitwurf braucht eine freie Support Zone für den Token (wie der Hauptwurf, der ohne freie Zone gar nicht wirkt).
  zweitwurfMoeglich(engine, gs, pi) {
    return countFreeZones(gs, pi) > 0;
  },

  // "You can only play 1 Pyroblast per turn": die zweite Karte ist gar nicht
  // erst spielbar (sonst verpufft sie in der Ablage). Gleicher Stempel wie
  // `ctx.hardOncePerTurn('pyroblast')` unten.
  spellPlayCondition(gs, pi) {
    // Ohne freie Support Zone gibt es kein Ziel („as many targets as you have free Support Zones"): nicht spielbar.
    return gs.hoptUsed?.[`pyroblast:${pi}`] !== gs.turn && countFreeZones(gs, pi) > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Pre-check HOPT without claiming — claim only after the
      // player commits at least one target so cancelling the picker
      // doesn't burn the once-per-turn slot.
      const zweitwurf = !!gs._zweitzielWurf;   // W76a: Bartas' Zweitwurf ist kein weiteres Spielen der Karte
      if (!zweitwurf && engine.gs.hoptUsed?.[`pyroblast:${pi}`] === engine.gs.turn) return;

      // Count free support zones — this caps the number of targets
      const maxTargets = countFreeZones(gs, pi);
      if (maxTargets === 0) {
        engine.log('pyroblast_fizzle', { player: gs.players[pi].username, reason: 'no_free_zones' });
        if (!zweitwurf) gs._spellCancelled = true;
        return;
      }

      // ── Multi-target selection ──
      const hitTargets = await ctx.promptMultiTarget({
        side: 'any',
        types: ['hero', 'creature'],
        max: maxTargets,
        min: 1,
        baseDamage: 100,
        damageType: 'destruction_spell',   // Idas Einzelziel-Deckel greift nur mit diesem Typ (H02-heroes-05)
        title: 'Pyroblast',
        description: `Select up to ${maxTargets} target${maxTargets > 1 ? 's' : ''} to deal 100 damage each.`,
        confirmLabel: '🔥 Pyroblast!',
        confirmClass: 'btn-danger',
        cancellable: true,
      });

      const verpufft = engine.verpuffteZiele('Pyroblast');   // in der ersten Runde geschützte Ziele: gewählt, also zählen sie für die Pollution Tokens
      if (hitTargets.length === 0 && !verpufft) return; // Cancelled

      // Commit — claim HOPT now (der Zweitwurf hat den Stempel vom Hauptwurf).
      if (!zweitwurf) ctx.hardOncePerTurn('pyroblast');

      // ── Fire animations on all targets simultaneously ──
      // ★ v1392: Treffer über die EINE Stelle für Mehrfachtreffer.
      if (hitTargets.length > 0) await ctx.dealDamageToTargets(hitTargets.map(t => t.type === 'hero'
        ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx }
        : { type: 'creature', inst: t.cardInstance, owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx }), {
        damage: 100, damageType: 'destruction_spell', sourceName: 'Pyroblast',
        animationType: 'flame_strike', animDelay: 400, hitDelay: 0,
        surpriseCheck: false, postTargetCheck: false,
      });

      // Single sync after all damage — damage numbers appear simultaneously
      engine.sync();
      await engine._delay(400);

      // ── Place Pollution Tokens (shared helper handles zone-pick loop,
      //    hook firing, logging, and _checkReactiveHandLimits) ──
      const { placed } = await placePollutionTokens(engine, pi, hitTargets.length + verpufft, 'Pyroblast', {
        promptCtx: ctx,
      });

      engine.log('pyroblast', {
        player: gs.players[pi].username,
        targets: hitTargets.map(t => t.cardName),
        tokensPlaced: placed,
      });

      engine.sync();
    },
  },
};
