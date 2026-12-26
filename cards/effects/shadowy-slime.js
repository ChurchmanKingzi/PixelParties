// ═══════════════════════════════════════════
//  CARD EFFECT: "Shadowy Slime"
//  Creature — On summon, you may place a
//  lv 0 Creature from your DISCARD pile into
//  a free Support Zone of the SAME Hero.
//  If you do, you cannot summon any more
//  Creatures for the rest of the turn.
//  At the start of owner's turn, gain 1 level.
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, kreaturZonenZahl } = require('./_hooks');

const { slimeLevelUpHook, slimeSzene, slimeGelandet } = require('./_slime-shared');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'shadow_summon' }, impactMs: 260,
  },

  activeIn: ['support'],

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      await slimeGelandet(ctx);   // erst steht der Slime samt Figur auf dem Brett, dann wirkt er
      const gs = ctx.players;
      const pi = ctx.cardOwner;
      const ps = gs[pi];
      const heroIdx = ctx.cardHeroIdx;
      // Styx 28.9.: seitenfremd beschworen (liegt auf B, gehoert A) — „the
      // SAME Hero" ist der Held der Spalte auf der Brettseite (`feld`),
      // Ablage und Sperre gehoeren dem Kontrolleur `pi`.
      const feld = ctx.cardHeroOwner ?? pi;
      const hps = gs[feld];

      // Check HOPT manually — only mark used AFTER successful summon
      if (!engine.gs.hoptUsed) engine.gs.hoptUsed = {};
      const hoptKey = `shadowy-slime-summon:${pi}`;
      // Welle 10 (Al, Q30): ohne Kandidat/Platz FIZZELT der Effekt (Sandy Blob feuert dann nicht); Einmal-pro-Zug verbraucht / Sperre = gar nicht verfügbar.
      if (engine.gs.hoptUsed[hoptKey] === engine.gs.turn) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { stumm: true }); return; }

      // Check summon lock
      if (ctx.isSummonLocked() || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { stumm: true }); return; }

      // Load card database
      // v323: NICHT je Auslösung von der Platte lesen — 0,83 MB Datei,
      // mehrere MB Müll je Hook-Auslösung, dazu synchrone E/A im Event-Loop.
      const cardDB = require('./_card-db').getCardDB();

      // Find lv 0 Creatures in discard pile. Platzier-Regel
      // (`engine.platzierbar`): die eigenen Bedingungen und Pflichtkosten
      // der Creature gelten, geprüft gegen DIESEN Helden (`heroIdx`).
      const kostenAbgelehnt = new Set();   // Automat: Kosten nicht bezahlt → nicht noch einmal anbieten
      const canPlaceOnHere = (name) =>
        !kostenAbgelehnt.has(name) && engine.platzierbar(name, pi, { seite: feld, heroIdx, quelle: 'discard' });
      const eligibleCards = [];
      const seen = new Set();
      for (const name of (ps.discardPile || [])) {
        if (seen.has(name)) continue;
        const c = cardDB[name];
        if (c && isSummonablePileCreature(c) && engine.effectiveCardLevel(c, pi, { pileSide: 'discard' }) === 0 && canPlaceOnHere(name)) {   // W26a (Al, Welle 26): wirksame Stufe in der Ablage (Lethe-Stempel), nicht die gedruckte
          seen.add(name);
          eligibleCards.push({ name, source: 'discard' });
        }
      }

      // Fizzle if no eligible creatures in discard
      if (eligibleCards.length === 0) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { playerIdx: pi, grund: 'no_target' }); return; }

      // Find free support zones on the SAME hero only
      const getFreeZones = (forCardName = null) => {
        const zones = [];
        const hero = hps.heroes[heroIdx];
        // ── ALS RULING (31.7.) ──────────────────────────────────────
        // "place"-Effekte setzen KEINEN lebenden Helden voraus — die
        // Karte wird direkt vom Spieler platziert. Der hp-Filter lieferte
        // bei totem Helden eine LEERE Zonenliste und ließ den Effekt
        // still ausfallen, obwohl die Slots noch da sind.
        if (!hero?.name) return zones;
        const supZones = hps.supportZones[heroIdx] || [];
        for (let s = 0; s < kreaturZonenZahl(supZones); s++) { // Base zones only
          if ((supZones[s] || []).length === 0) {
            zones.push({ heroIdx, slotIdx: s, label: `${hero.name} — Support ${s + 1}`, ...(feld !== pi ? { owner: feld } : {}) });
          }
        }
        // ★ W62a: mit Alice-Teilung ist auch die Zone einer GLEICHNAMIGEN Creature ein Ziel; `beschwoerZonenFuer` kennt die Kontrolle.
        // ★ W63a (Al, 22.10.2026): erst die geteilte Zone, DANN die erste leere.
        if (forCardName) {
          for (const z of engine.beschwoerZonenFuer(pi, forCardName, { seite: feld, heroIdx, namedHeroesOnly: true })) {
            if (z.shared) zones.push({ heroIdx, slotIdx: z.slotIdx, label: z.label, shared: true, ...(feld !== pi ? { owner: feld } : {}) });
          }
        }
        return require('./_alice-shared').geteiltZuerst(zones);
      };

      // Fizzle if no free zones on this hero (W62a: oder eine geteilte Zone fuer eine der Karten)
      if (getFreeZones().length === 0 && !eligibleCards.some(c => getFreeZones(c.name).length > 0)) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { playerIdx: pi, grund: 'zone_taken' }); return; }

      // Step 1: Confirm
      const confirmed = await ctx.promptConfirmEffect({
        title: 'Shadowy Slime',
        message: 'Summon a Lv 0 Creature from your discard pile? (You won\'t be able to summon any more Creatures this turn!)',
      });
      if (!confirmed) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { stumm: true }); return; }   // W24d (N4-14, W11/R4): abgelehntes „you may" = kein feuernder Effekt

      // Step 2 + 3: Pick creature → pick zone (with back navigation)
      while (true) {
        // Recompute eligible cards (re-check canSummon each loop too)
        const currentEligible = [];
        const currentSeen = new Set();
        for (const name of (ps.discardPile || [])) {
          if (currentSeen.has(name)) continue;
          const c = cardDB[name];
          if (c && isSummonablePileCreature(c) && engine.effectiveCardLevel(c, pi, { pileSide: 'discard' }) === 0 && canPlaceOnHere(name)) {   // W26a (Al, Welle 26): wirksame Stufe in der Ablage (Lethe-Stempel), nicht die gedruckte
            currentSeen.add(name);
            currentEligible.push({ name, source: 'discard' });
          }
        }
        if (currentEligible.length === 0) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { stumm: true }); return; }   // W24d (N4-14)

        const selected = await ctx.promptCardGallery(currentEligible, {
          title: 'Shadowy Slime',
          description: 'Select a Lv 0 Creature from your discard pile.',
          cancellable: true,
        });
        if (!selected) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { stumm: true }); return; } // Escape = abort   // W24d (N4-14)

        // Step 3: Pick a zone (same hero only)
        const freeZones = getFreeZones(selected.cardName);
        if (freeZones.length === 0) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { stumm: true }); return; }   // W24d (N4-14)

        const zone = await ctx.promptZonePick(freeZones, {
          title: 'Shadowy Slime',
          description: `Place ${selected.cardName} into a Support Zone.`,
          cancellable: true,
        });
        if (!zone) continue; // Escape = back to creature picker

        // Execute placement — remove from discard pile
        const cardName = selected.cardName;
        const kosten = await engine.platzKosten(cardName, feld, heroIdx, zone.slotIdx, pi, 'Shadowy Slime', { quelle: 'discard' });   // Platzier-Regel: Pflichtkosten der Creature VOR der Entnahme; Abbruch = nichts verändert
        if (!kosten) { if (engine.isCpuPlayer(pi) || engine._inMctsSim || engine._fastMode) kostenAbgelehnt.add(cardName); continue; }
        // v1389: Entnahme über die EINE Ablage-Stelle (Sperre, Lethe).
        const ab = await engine.ablageEntnahme(pi, pi, cardName, { source: 'shadowy-slime' });
        if (!ab) { await engine.summonEffektFizzelt(ctx.card, 'Shadowy Slime', { stumm: true }); return; }   // W24d (N4-14): Ablage-Entnahme verweigert (Sperre)

        // Place into support zone
        const si = zone.slotIdx;
        engine.zoneEintragen(feld, heroIdx, si, cardName, pi);   // W62a: gleichnamige Kreatur (Alice) → dazustapeln statt ueberschreiben

        // Track card instance with placement flag
        const inst = engine._trackCard(cardName, feld, 'support', heroIdx, si);
        if (feld !== pi) engine.markiereSeitenfremd(inst, pi);
        inst.counters.isPlacement = 1;
        engine.beschwoererSetzen(inst, null);   // „place" durch einen fremden Effekt: kein Hero beschwört sie (Entscheidung 150)
        engine.zaehleBeschwoerung(pi, cardName);   // Welle 10 (Q47): Platzierung zaehlt als Beschwoerung
        const ablageExtras = { ...kosten, ...engine.ablageLandung(inst, ab, 'place') };   // Lethe, SC, Signal

        engine.log('placement', { card: cardName, by: 'Shadowy Slime', from: 'discard', heroIdx, zoneSlot: si });

        // Mark HOPT as used — successful placement
        engine.gs.hoptUsed[hoptKey] = engine.gs.turn;
        // APPLY SUMMON LOCK — no more creatures this turn; auch wenn Off Duty die Landung negiert (eine negierte Beschwörung hat stattgefunden)
        ctx.lockSummons();
        engine.log('summon_lock', { player: ps.username, by: 'Shadowy Slime' });
        if (await engine.eigenLandungNegiert(inst, pi)) break;   // Off Duty & Co. (Spielgestalter 22.12.2026: auch Effekt-Beschwörungen)

        // Emit summon effect glow + shadow animation
        slimeSzene(ctx, 'shadowy', { owner: feld, heroIdx, zoneSlot: si });
        engine._broadcastEvent('summon_effect', { owner: feld, heroIdx, zoneSlot: si, cardName });
        engine._broadcastEvent('play_zone_animation', { type: 'shadow_summon', owner: feld, heroIdx, zoneSlot: si });

        // Fire on-summon hooks
        await engine.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName, zone: 'support', heroIdx, zoneSlot: si, ...ablageExtras });
        await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx, ...ablageExtras });

        engine.sync();
        break;
      }
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Shadowy Slime'),
  },
};
