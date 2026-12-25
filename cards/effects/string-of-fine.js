// ═══════════════════════════════════════════
//  SPELL: "String of Fine"
//  Has no effect from your hand.
//
//  When it is the top of your Coolness Stack, you
//  may delete it to make a target you control take
//  0 damage until the start of your next turn.
//  This counts as an additional Action. A given
//  target can only be affected once per game.
// ═══════════════════════════════════════════

const CARD_NAME = 'String of Fine';

/** Eigenes Ziel, das in dieser Partie noch keine String of Fine hatte. */
function erlaubt(engine, pi, t) {
  if (t.type === 'hero') {
    const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    if (engine.heroSideOf(t.owner, h) !== pi) return false;   // Kontrolle statt Seite (Styx 28.9.)
    return h && !h._stringOfFineUsed;
  }
  if (engine.zielSeite(t) !== pi) return false;   // Kontrolle statt Seite
  if (t.cardInstance) return !t.cardInstance._stringOfFineUsed;
  return true;
}

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte — ein geblendeter Held darf nur EIGENE Ziele waehlen (Picker-Filter der Engine); spielbar, wenn es einen legalen eigenen Kandidaten gibt. Hier: „Choose a target you control".
  requiresTarget: true,

  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'johanna_cleanse' }, impactMs: 260 },

  playableFromCoolnessStack: true,
  // Spielgestalter-Entscheidung 18.11.2026: das Spielen vom Stapel ist eine Zusatzaktion — die Aktionssperre (Overflowing Chalice, Kent: `areActionsBlocked`) sperrt es (`actionPlayTopOfCoolnessStack`).
  stackPlayIstZusatzaktion: true,
  /** Ohne erlaubtes Ziel nicht spielbar (`coolnessStackSperre`, auch die Anzeige). */
  stackSpielBedingung: (engine, pi) => engine.gs.players.some((_, p) => [...engine.getHeroTargets(p), ...engine.getCreatureTargets(p)].some(t => erlaubt(engine, pi, t))),
  // Hand-grey: Stack-only. Plays from hand do nothing.
  neverPlayable: true,

  hooks: {
   /** Vom Coolness Stack gewirkt (`engine._spieleStackSpell`); from anywhere else: no effect. */
   onPlay: async (ctx) => {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (!ctx.card.vomCoolnessStack) return;

    const target = await ctx.promptDamageTarget({
      side: 'my',
      types: ['hero', 'creature'],
      title: CARD_NAME,
      description: 'Choose a target you control. Until your next turn, that target takes 0 damage. (Each target can only be affected once per game.)',
      confirmLabel: '🛡️ Shield!',
      confirmClass: 'btn-success',
      cancellable: true,
      condition: (t, eng) => erlaubt(eng, pi, t),
    });
    if (!target) { engine.gs._spellCancelled = true; return; }

    // Pay the cost: delete the top-of-Stack copy of String of Fine.
    await engine.stackSpellBezahlen(pi, ctx.card.vomCoolnessStack);

    // ── Holy magic / golden particle animation on the target zone ──
    // `johanna_cleanse` is the engine's standard golden-halo +
    // sunburst-beams + drifting-sparkle effect — the perfect "holy
    // protection" visual.
    const animSlot = target.type === 'hero' ? -1 : (target.slotIdx ?? -1);
    engine._broadcastEvent('play_zone_animation', {
      type: 'johanna_cleanse',
      owner: target.owner,
      heroIdx: target.heroIdx,
      zoneSlot: animSlot,
    });
    await engine._delay(450);

    // ── Apply the `protected` buff ──
    // The buff's `damageMultiplier: 0` (declared in BUFF_EFFECTS) is
    // automatically applied by the engine's beforeDamage and
    // beforeCreatureDamageBatch buff-multiplier passes, blocking ALL
    // standard damage. True damage (Acid Vial / Rockfall) intentionally
    // bypasses buff multipliers per the engine spec, so it still lands
    // — matching the card's "0 damage" with the unblockable carve-out.
    //
    // expiresAtTurn = controller's next turn (turn+2 in turn-tick units
    // since the opponent's turn falls between). expiresForPlayer set so
    // the cleanup fires at the start of OUR next turn.
    const expiryTurn = (engine.gs.turn || 0) + (engine.gs.activePlayer === pi ? 2 : 1);
    if (target.type === 'hero') {
      const h = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (h) {
        h._stringOfFineUsed = true; // once-per-game-per-target lock
        await ctx.addBuff(h, target.owner, target.heroIdx, 'damage_immune', {
          expiresAtTurn: expiryTurn,
          expiresForPlayer: pi,
          fristBeginn: true,   // W68a: „until the beginning of your next turn"
        });
      }
    } else if (target.cardInstance) {
      target.cardInstance._stringOfFineUsed = true;
      await ctx.addCreatureBuff(target.cardInstance, 'damage_immune', {
        expiresAtTurn: expiryTurn,
        expiresForPlayer: pi,
        fristBeginn: true,
      });
    }

    engine.log('string_of_fine_protect', {
      player: engine.gs.players[pi]?.username,
      target: target.cardName || 'target',
    });
    engine.sync();
   },
  },
};
