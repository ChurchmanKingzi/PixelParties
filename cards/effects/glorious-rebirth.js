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
      ? engine.kreaturStufeIn(pi, topName, 'coolnessStack', ps.coolnessStack.length - 1)
      : (cd.level || 0);   // stufe-ok: Kreatur (Coolness-Stack-Spitze), Rückfall ohne Engine
    if (lvl > MAX_LEVEL) return false;
    // W5b-B3 (Al, Welle 5): „You can only control 1 …" gilt auch beim Platzieren – nicht spielbar, wenn die Kreatur nicht platziert werden darf.
    // Platzier-Regel (Spielgestalter 22.12.2026): Beschwörungssperren, „You can only control 1 …", Bedingungen und bezahlbare Pflichtkosten gelten auch hier.
    return !engine || engine.platzierbar(topName, pi, { quelle: 'coolnessStack' });
  },

  /** Nur ein Nutzer mit einer Zone, in die die oberste Karte des Stapels darf. */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    const topName = engine?.getCoolnessStackTop?.(pi);
    return !topName || engine.beschwoerZonenFuer(pi, topName, { seite: engine.heldSeiteFuer(pi, heroIdx), heroIdx, platzAus: 'coolnessStack' }).length > 0;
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
      if (!cd || cd.cardType !== 'Creature' || engine.kreaturStufeIn(pi, topName, 'coolnessStack', ps.coolnessStack.length - 1) > MAX_LEVEL) {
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
      const zonenZ = (heroIdx == null || heroIdx < 0) ? [] : engine.beschwoerZonenFuer(pi, topName, { seite: hs, heroIdx, platzAus: 'coolnessStack' });
      if (zonenZ.length === 0) {
        engine.gs._spellCancelled = true;
        return;
      }
      const slotIdx = await engine.platzAmHeldWaehlen(pi, hs, heroIdx, zonenZ.map(z => z.slotIdx), topName, CARD_NAME);
      const kosten = await engine.platzKosten(topName, hs, heroIdx, slotIdx, pi, CARD_NAME, { quelle: 'coolnessStack' });   // Pflichtkosten (Blue-Ice Dragon, Foresta …) VOR der Entnahme; Abbruch = nichts verändert
      if (!kosten) { engine.gs._spellCancelled = true; return; }

      // Fly first, commit after — keeps the card on the Stack until
      // the animation lands, then atomically Stack→empty + Support→
      // populated in a single sync.
      await engine.beschwoerpreisSofort(hs, heroIdx, topName);   // Santa Klaus: der Nutzer beschwört sie selbst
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
      engine.beschwoererSetzen(placed.inst, { seite: hs, heroIdx, place: true });   // sein „place" ist seine Beschwörung (Entscheidung 150)
      if (hs !== pi) engine.markiereSeitenfremd(placed.inst, pi);
      if (popInst) placed.inst.originalOwner = engine.kartenBesitzerVon(popInst);   // gestohlene Karte bleibt Eigentum ihres Besitzers

      engine.sync();
      engine._broadcastEvent('summon_zone_animation', { owner: hs, heroIdx, zoneSlot: placed.actualSlot });

      if (!(await engine.meldeStackAbgangAufsFeld(pi, popInst, placed.inst))) return;   // Hipdall hat sie auf die Hand geholt
      if (await engine.eigenLandungNegiert(placed.inst, pi)) return;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)
      await engine.runHooks('onPlay', {
        _onlyCard: placed.inst,
        playedCard: placed.inst, cardName: topName,
        zone: 'support', heroIdx, zoneSlot: placed.actualSlot,
        _skipReactionCheck: true, _isPlacement: true, ...kosten,
      });
      await engine.runHooks('onCardEnterZone', {
        enteringCard: placed.inst, cardName: topName,
        toZone: 'support', toOwner: hs, toHeroIdx: heroIdx,
        fromZone: 'coolnessStack', ...kosten,
      });
    },
  },
};
