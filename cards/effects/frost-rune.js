// ═══════════════════════════════════════════
//  CARD EFFECT: "Frost Rune"
//  Spell (Surprise) — Decay Magic Lv3
//
//  "Activate this Surprise when the user is chosen by an Attack, Spell
//   or Creature effect. Negate the Attack, Spell or effect and Freeze
//   the attacker until the end of your opponent's next turn."
//
//  • Same Surprise shape as Booby Trap / Magic Mirror — `surpriseTrigger`
//    fires when the host Hero is chosen as a target by an Attack, Spell
//    or Creature effect (the engine's pre-resolution Surprise window);
//    `onSurpriseActivate` returning `{ effectNegated: true }` aborts the
//    triggering effect entirely.
//  • „until the end of your opponent's NEXT turn": endet am Ende des nächsten Gegnerzugs (`endetMitZugVon`, Engine `_taueMitZugende`), egal in wessen Zug
//    die Rune auslöst — nicht nach einer festen Zahl von Zügen des Gefrorenen.
//  • Telekinesis & Co. (Nr. 119): frei gewähltes Ziel wird Frozen, zu negieren gibt es nichts.
// ═══════════════════════════════════════════

const { resolveSourceCreature, isCreatureSource, isAttackSpellOrCreatureSource } = require('./_hooks');
const { freierAusloeser, negiertAusloeser } = require('./_freier-ausloeser-shared');

const CARD_NAME = 'Frost Rune';

const frist = (engine, ownerIdx) => ({ duration: 1, endetMitZugVon: engine.opponentOf(ownerIdx) });

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'ice_encase' }, impactMs: 260,
  },

  isSurprise: true,

  /**
   * Trigger: the host Hero has been chosen by an Attack, Spell or
   * Creature effect. Require a live attacker (a Creature still on the
   * board, or an alive caster Hero) — mirrors Booby Trap's gate.
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) => {
    if (!sourceInfo || sourceInfo.owner == null || sourceInfo.owner < 0) return false;
    // v666 (Sweep): „by an Attack, Spell or Creature effect“ — Helden-/
    // Artefakt-/Trank-Effekte als Quelle loesen NICHT aus.
    if (!isAttackSpellOrCreatureSource(engine, sourceInfo)) return false;

    if (isCreatureSource(engine, sourceInfo)) {
      return !!resolveSourceCreature(engine, sourceInfo);
    }
    if (sourceInfo.heroIdx == null || sourceInfo.heroIdx < 0) return false;
    const attacker = gs.players[sourceInfo.owner]?.heroes?.[sourceInfo.heroIdx];
    return !!(attacker && attacker.hp > 0);
  },

  /**
   * On activation: Freeze the attacker, then negate the triggering
   * effect by returning `{ effectNegated: true }`.
   */
  onSurpriseActivate: async (ctx, ausloeser) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const ownerIdx = ctx.cardOwner;        // who set the Surprise
    const hostHeroIdx = ctx.cardHeroIdx;   // the Hero it was hosted on

    // ── Frost flash on the protected Hero — the Rune triggers ──
    engine._broadcastEvent('play_zone_animation', {
      type: 'ice_encase', owner: ctx.cardHeroOwner ?? ownerIdx, heroIdx: hostHeroIdx, zoneSlot: -1,
    });
    await engine._delay(450);

    const sourceInfo = await freierAusloeser(ctx, ausloeser, {
      damageType: 'status', title: CARD_NAME, description: 'Choose any target and Freeze it until the end of your opponent\'s next turn.', confirmLabel: '❄️ Freeze!',
    });
    if (!sourceInfo) return null;

    // ── Freeze the attacker ──
    if (isCreatureSource(engine, sourceInfo)) {
      const srcInst = resolveSourceCreature(engine, sourceInfo);
      if (srcInst) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'ice_encase', owner: srcInst.owner,
          heroIdx: srcInst.heroIdx, zoneSlot: srcInst.zoneSlot,
        });
        await engine._delay(300);
        // applyCreatureStatus internally honours negative-status /
        // Cardinal immunity (returns false if blocked).
        const applied = await engine.applyCreatureStatus(srcInst, 'frozen', {
          sourceOwner: ownerIdx, source: CARD_NAME, ...frist(engine, ownerIdx), renew: true,
        });
        if (applied) {
          engine.log('freeze', { target: srcInst.name, by: CARD_NAME, type: 'creature' });
        }
      }
    } else {
      const attacker = gs.players[sourceInfo.owner]?.heroes?.[sourceInfo.heroIdx];
      if (attacker && attacker.hp > 0) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'ice_encase', owner: sourceInfo.owner,
          heroIdx: sourceInfo.heroIdx, zoneSlot: -1,
        });
        await engine._delay(300);
        await engine.addHeroStatus(sourceInfo.owner, sourceInfo.heroIdx, 'frozen', {
          appliedBy: ownerIdx, ...frist(engine, ownerIdx), renew: true,
          festesZiel: !ausloeser.telekinesis,   // Vergeltung trifft immer den Angreifer (Als Ruling 9.10.)
        });
        engine.log('freeze', { target: attacker.name, by: CARD_NAME, type: 'hero' });
      }
    }

    engine.log('frost_rune', {
      player: gs.players[ownerIdx]?.username,
      negated: ausloeser.telekinesis ? null : (sourceInfo.cardName || '?'),
    });
    engine.sync();

    // Negate the Attack, Spell or Creature effect entirely.
    return negiertAusloeser(ausloeser);
  },
};
