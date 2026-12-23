// ═══════════════════════════════════════════
//  CARD EFFECT: "Creativity"
//  Ability — Passive trigger (soft once per
//  turn per Hero).
//  When ANY Ability is attached to this Hero,
//  draw cards equal to the Creativity level
//  BEFORE the new Ability was attached.
//  Lv0→0 draws, Lv1→1, Lv2→2, Lv3→3.
//  Level = slot length (includes Performance
//  copies stacked on top).
// ═══════════════════════════════════════════

const { drawWouldBeBlocked } = require('./_draw-block-shared');

module.exports = {
  // Deckout-Prävention (generischer Contract): Diese Ability zieht
  // Karten, wenn ihrem Helden eine weitere Ability angehängt wird —
  // Lv1/2/3: 1/2/3 Draws. Konsumiert vom Attach-Draw-Kontext in
  // _cpu.js (Ability-Platzierungs-Score): bei gefährlich kleinem Deck
  // werden Attach-Ziele OHNE diesen Trigger bevorzugt.
  cpuMeta: { attachTriggersDraw: { drawsAtLevel: { 1: 1, 2: 2, 3: 3 } } },
  activeIn: ['ability'],
  // Lizbeth/Smugbeth: auto-mirror disabled. The hook gates on
  // `entering.owner !== ctx.cardOwner` (would only fire when an
  // ability enters Lizbeth's slot) AND re-walks `ps.abilityZones[hi]`
  // for the Creativity level on the borrower's side — both fail when
  // Lizbeth has no Creativity of her own. Phase 3 punch list.
  disableLizbethMirror: true,

  hooks: {
    onCardEnterZone: async (ctx) => {
      const entering = ctx.enteringCard;
      if (!entering) return;
      // v1352 (Als Ruling): die Rueckkehr einer verwahrten Ability (Madame
      // Guillotine) ist KEIN Anlegen.
      if (ctx._verwahrungRueckkehr) return;

      // Only care about abilities entering THIS hero's zone (same player + same hero)
      if (ctx.toZone !== 'ability') return;
      if (ctx.toHeroIdx !== ctx.cardHeroIdx) return;
      // Kontrolle statt Seite (Styx 28.9.): Zone = Brettseite des Helden
      // (`cardHeroOwner`), gezogen wird vom Kontrolleur (`cardOwner`).
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
      if (entering.owner !== feld) return;

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Soft once per turn per hero — keyed by hero (Brettseite + Index)
      const soptKey = `creativity-draw:${feld}:${heroIdx}`;
      if (!engine.gs.hoptUsed) engine.gs.hoptUsed = {};
      if (engine.gs.hoptUsed[soptKey] === engine.gs.turn) return;

      // Find the Creativity slot and its current level
      // Level = slot length (includes Performance copies on top)
      // 24.10.: der Stapel kann in einer echten Ability Zone ODER in einer Support Zone (Xal) liegen.
      const eintrag = engine.abilityStapelEintrag(feld, heroIdx, 'Creativity');
      const creativitySlotIdx = eintrag ? eintrag.slot : -1;
      let creativityLevel = eintrag ? eintrag.namen.length : 0;

      if (creativityLevel <= 0) return;

      // If the entering card was placed into the Creativity slot,
      // subtract 1 to get the level BEFORE attachment
      if (eintrag && engine.abilityStapelArt(entering) === eintrag.art && entering.zoneSlot === creativitySlotIdx) {
        creativityLevel--;
      }

      // No draws at level 0 or below
      if (creativityLevel <= 0) return;

      // ── Tuscan Artist (Als Ruling 16.8.) ──
      // Auf Lv2/Lv3 zieht Creativity 2 bzw. 3 Karten, und der Zug ist
      // ihr ganzer Effekt. Sperrt der Gegner ihn, feuert sie GAR NICHT
      // — und verbraucht dann auch ihr Once-per-turn nicht (Al
      // ausdruecklich). Deshalb steht die Pruefung VOR dem SOPT-Stempel.
      // Lv1 zieht 1 und laeuft normal durch.
      // Lizbeth: eigene und geliehene Creativity teilen eine Aktivierung, die höchste Stufe zählt — ist die geliehene höher, zieht Lizbeths Skript.
      if ((engine.leihStufen(feld, heroIdx, 'Creativity').geliehen[0]?.stufe || 0) > creativityLevel) return;

      if (drawWouldBeBlocked(engine, pi, creativityLevel)) return;

      // Claim SOPT and draw
      engine.gs.hoptUsed[soptKey] = engine.gs.turn;

      // Flash the Creativity ability zone (visible to all players)
      engine._broadcastEvent('ability_activated', {
        owner: feld, heroIdx, zoneIdx: creativitySlotIdx, zoneKind: eintrag.art,
      });

      // Sync BEFORE drawing so the client sees the hand without the
      // just-played ability card. Without this, the first draw merely
      // restores the hand to its previous length and gets no animation.
      engine.sync();
      await engine._delay(350);

      await engine.actionDrawCards(pi, creativityLevel);
    },
  },
};
