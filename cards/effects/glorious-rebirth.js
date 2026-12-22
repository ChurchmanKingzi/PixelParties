// ═══════════════════════════════════════════
//  SPELL: "Glorious Rebirth"
//  Play only when the top of your Coolness Stack
//  is a level 3 or lower Creature. Place that
//  Creature into a free Support Zone of the user.
//  W63a: mit Alice-Teilung des Wirkers zaehlt auch die Zone einer
//  GLEICHNAMIGEN Creature (erst geteilte, dann erste leere Zone).
// ═══════════════════════════════════════════

const CARD_NAME = 'Glorious Rebirth';
const MAX_LEVEL = 3;

module.exports = {
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps?.coolnessStack?.length) return false;
    const topName = ps.coolnessStack[ps.coolnessStack.length - 1];
    const cd = engine?._getCardDB?.()[topName];
    if (!cd || cd.cardType !== 'Creature') return false;
    // Effective level — Phatnir's Coolness-Stack-aware rebate and any
    // future hand-active reducer pass through.
    const lvl = engine?.effectiveCardLevel
      ? engine.effectiveCardLevel(cd, pi)
      : (cd.level || 0);   // stufe-ok: Kreatur (Coolness-Stack-Spitze), Rückfall ohne Engine
    if (lvl > MAX_LEVEL) return false;
    // W5b-B3 (Al, Welle 5): „You can only control 1 …" gilt auch beim Platzieren – nicht spielbar, wenn die Kreatur nicht platziert werden darf.
    if (engine?.nurEinerSchonKontrolliert?.(pi, topName)) return false;
    return true;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      const topName = engine.getCoolnessStackTop(pi);
      const cardDB = engine._getCardDB();
      const cd = topName ? cardDB[topName] : null;
      if (!cd || cd.cardType !== 'Creature' || engine.effectiveCardLevel(cd, pi) > MAX_LEVEL
          || engine.nurEinerSchonKontrolliert(pi, topName)) {   // W5b-B3: „You can only control 1" auch beim Platzieren
        engine.gs._spellCancelled = true;
        return;
      }
      // User = the casting Hero. Place into a free support slot of the user.
      const heroIdx = ctx.cardHeroIdx >= 0 ? ctx.cardHeroIdx : ctx.heroIdx;
      // Als Befund 29.9.: geliehener Nutzer — seine Zonen (Brettseite `hs`),
      // die Kreatur gehoert dem Wirker.
      const hs = ctx.cardHeroOwner ?? pi;
      const hps = engine.gs.players[hs] || ps;
      if (hs !== pi && !engine.kontrollRechte(hs, heroIdx).beschwoeren) { engine.gs._spellCancelled = true; return; }
      // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): die EINE Zonenfrage der
      // Engine — mit Alice-Teilung des Wirkers zaehlt auch die Zone einer GLEICHNAMIGEN Creature, und sie kommt vor der ersten leeren.
      const zonenZ = (heroIdx == null || heroIdx < 0) ? [] : engine.beschwoerZonenFuer(pi, topName, { seite: hs, heroIdx });
      if (zonenZ.length === 0) {
        engine.gs._spellCancelled = true;
        return;
      }
      const slotIdx = zonenZ[0].slotIdx;

      // Fly first, commit after — keeps the card on the Stack until
      // the animation lands, then atomically Stack→empty + Support→
      // populated in a single sync.
      const popInst = engine.getCoolnessStackTopInst(pi);
      engine._broadcastEvent('attach_hero_fly', {
        ownerIdx: pi, source: 'coolnessStack', cardName: topName,
        destOwner: hs, destHeroIdx: heroIdx, destZoneSlot: slotIdx,
      });
      await engine._delay(620);

      const popped = await ctx.popCoolnessStackTo(pi, 'board', { source: CARD_NAME });
      if (!popped) { engine.gs._spellCancelled = true; return; }
      const placed = engine.safePlaceInSupport(topName, hs, heroIdx, slotIdx, hs !== pi ? { controller: pi } : {});
      if (!placed?.inst) return;
      placed.inst.zone = 'support';
      if (hs !== pi) engine.markiereSeitenfremd(placed.inst, pi);

      engine.sync();
      engine._broadcastEvent('summon_zone_animation', { owner: hs, heroIdx, zoneSlot: placed.actualSlot });

      await engine.runHooks('onCardLeaveZone', {
        card: popInst, cardName: topName,
        fromZone: 'coolnessStack', fromOwner: pi, toZone: 'support',
      });
      if (await engine.eigenLandungNegiert(placed.inst, pi)) return;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)
      await engine.runHooks('onPlay', {
        _onlyCard: placed.inst,
        playedCard: placed.inst, cardName: topName,
        zone: 'support', heroIdx, zoneSlot: placed.actualSlot,
        _skipReactionCheck: true,
      });
      await engine.runHooks('onCardEnterZone', {
        enteringCard: placed.inst, cardName: topName,
        toZone: 'support', toOwner: hs, toHeroIdx: heroIdx,
        fromZone: 'coolnessStack',
      });
    },
  },
};
