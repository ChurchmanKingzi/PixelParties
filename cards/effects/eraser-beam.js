// ═══════════════════════════════════════════
//  CARD EFFECT: "Eraser Beam"
//  Spell (Destruction Magic Lv2, Normal)
//  Pollution archetype — HOPG, once per game.
//
//  • Must be the ONLY Spell you play this turn.
//  • Place 3 Pollution Tokens into your free Support
//    Zones to use this Spell (activation cost, paid
//    even if the Spell is later negated).
//  • Choose a target your opponent controls and defeat
//    it. Never hits more than 1 target.
//  • You can only play 1 "Eraser Beam" per game.
//
//  Interpretation of "defeat":
//    Eraser Beam is an OFFENSIVE effect. Defeat is
//    routed through the normal damage / destruction
//    pipelines so that every protection layer works
//    against it — first-turn protection, Gate Shield,
//    Anti Magic Enchantment, Anti Magic Shield,
//    Charmed/Submerged/Petrified immunity, Monia-style
//    creature protection, Surprise-triggered negation,
//    etc. If a protection blocks the effect, the target
//    survives. No protection → the target is erased.
//    (Gift of Sacrifice's hp=0 shortcut is NOT used —
//    that path is a voluntary self-sacrifice that must
//    bypass protections.)
//
//    ★ W66a (Al, 23.10.2026: „Bitte nimm alles zurück, was ich fälschlicherweise zu Eraser Beam angemerkt habe"): die W64a-Auslegung
//    „defeat umgeht Schadensimmunität" galt NUR Eraser Beam und beruhte auf einer Verwechslung (gemeint war Hand of Death) — zurückgenommen.
//    Eraser Beam läuft wieder als 999999 Schaden durch die Schadens-/Zerstörungs-Pipelines; Inyas „takes no damage", Immortal, Carris,
//    Storm Piano, Egg of God, Resilient Monkee halten ihn ab, Effekt-Schutz wie zuvor. Zeitpunkt: sofort (unverändert).
//
//  "Only Spell this turn" enforcement:
//    - CAST TIME: `spellPlayCondition` reads
//      `ps._eraserBeamPriorSpellTurn`, stamped via a
//      broadcast `afterSpellResolved` listener.
//    - POST CAST: `onPlay` sets the generic engine
//      flag `ps._spellLockTurn = gs.turn`. The engine
//      blocks any further Spell plays until turn end.
//
//  ★ W40a (Al, 22.10.2026): „Attacks sollen den Stempel GAR NICHT setzen, sondern nur Spells! … auch solche ohne Karte (etwa Alices Effekt)
//    setzen den Stempel und verbieten Eraser Beam." Gelesen wie der Kartentext: „the only SPELL you play this turn" — nur Spell-Karten
//    (auch Sofort-Güsse) und Effekte, die als Spell zählen (Alice, `treatedAsSpell`), stempeln; gespielte Attack-Karten und Effekte, die als
//    Attack zählen (Broghan, Javelin Throw, Duel …), nie. Zentral in `Engine.runHooks('afterSpellResolved')` (`_spellResolvedTurn`) und im
//    Hook unten (`_eraserBeamPriorSpellTurn`) über die Kartendaten (`spellCardData.cardType`).
//
//  Animation: blood-red beam from caster to target with
//  crackling lightning arcs — one of the deadliest Spells
//  in the game and looks the part.
// ═══════════════════════════════════════════

const { placePollutionTokens, countFreeZones } = require('./_pollution-shared');

const { gespielteSpells } = require('./_trials-shared');

const CARD_NAME = 'Eraser Beam';

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // ★ W75b (Al: „Unbedingt Flag setzen, Bartas darf damit nicht 2 Ziele treffen!"): „This Spell can never hit more than 1 target." — Bartas bietet keinen Zweitwurf an.
  neverMultiTarget: true,
  placesPollutionTokens: true,
  oncePerGame: true,
  oncePerGameKey: 'eraserBeam',

  /**
   * Cast-time gate:
   *   • Must have ≥3 free Support Zones for the token cost.
   *   • Must not have played any other Spell this turn yet.
   *   • (The engine's generic per-player Spell lock also blocks
   *     re-casting Eraser Beam itself this turn, should the
   *     once-per-game key ever be reset — defense in depth.)
   */
  spellPlayCondition(gs, pi, engine) {
    if (countFreeZones(gs, pi) < 3) return false;
    const ps = gs.players[pi];
    if (!ps) return false;
    if (ps._eraserBeamPriorSpellTurn === gs.turn) return false;
    if (ps._spellResolvedTurn === gs.turn) return false;   // zentral gestempelt (Engine.runHooks)
    if (gespielteSpells(gs, pi) > 0) return false;         // auch ein negierter Spell ist gespielt (er löst nie auf, stempelt also oben nichts)
    if (ps._spellLockTurn === gs.turn) return false;
    // Folgezauber eines noch laufenden EIGENEN Spells (Mana Beacon): der ist schon gespielt, auch wenn er erst nach seiner Auflösung stempelt.
    if (engine?.eigenerSpellLaeuft?.(pi, CARD_NAME)) return false;
    return true;
  },

  /**
   * Place the 3 Pollution Token cost BEFORE the reaction chain
   * window, so a negation still leaves the caster with 3 Pollution
   * Tokens on their board (Cold Coffin / activation-cost pattern).
   */
  async payActivationCost(ctx) {
    await placePollutionTokens(ctx._engine, ctx.cardOwner, 3, CARD_NAME, { promptCtx: ctx });
  },

  /** Negiert (Kette, handlungsunfähiger Wirker): `onPlay` lief nie — „the only Spell you play this turn" gilt trotzdem (wie Knife Throw, die Trials). */
  onFizzledPlay: ({ gs, pi }) => { if (gs.players[pi]) gs.players[pi]._spellLockTurn = gs.turn; },

  hooks: {
    /**
     * Broadcast listener — fires for EVERY spell resolution across
     * the board. When the caster resolves a spell other than
     * Eraser Beam itself, stamp the per-player marker. spellPlayCondition
     * reads this to ban Eraser Beam when a Spell has already happened.
     *
     * Listens from hand/deck/discard; the engine's hook broadcast
     * path covers instances in any zone when `_onlyCard` isn't set.
     */
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      if (!ctx.spellName || ctx.spellName === CARD_NAME || ctx.spellName === 'Chaos Magic') return;   // Chaos Magic wird der gefundene Spell; nur der zählt (Spielgestalter 23.12.2026)
      // W40a (Al, 22.10.2026): nur Spells stempeln — eine gespielte Attack-Karte (und ein als Attack zählender Effekt) gar nicht.
      if (ctx.spellCardData?.cardType === 'Attack' || ctx._alsEffekt) return;
      // casterIdx identifies whose spell just resolved. Only stamp that
      // player's tracker — Eraser Beam in the opponent's deck doesn't care.
      const casterIdx = ctx.casterIdx;
      if (casterIdx == null || casterIdx < 0) return;
      if (casterIdx !== ctx.cardOwner) return;
      const ps = gs.players[casterIdx];
      if (!ps) return;
      ps._eraserBeamPriorSpellTurn = gs.turn;
    },

    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) return;

      // Cost has already been paid via payActivationCost. Mark the
      // once-per-game key now (Teil-Negierung/Fizzle verbrauchen die Ladung). Spielgestalter-Entscheidung
      // 16.11.2026: auch wenn der Zauber GANZ negiert wird (Silence in der Kette: `onPlay` läuft nie, die Engine
      // stempelt `oncePerGameKey` dann in `_noteFizzledPlay`; MOE Shield & Co. nach der Zielwahl: der Stempel
      // von hier bleibt), ist die Ladung verbraucht.
      if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
      ps._oncePerGameUsed.add('eraserBeam');

      // Lock any further Spell plays for this player on this turn.
      // The engine's generic Spell lock gate (getHeroPlayableCards +
      // validateActionPlay) reads this flag.
      ps._spellLockTurn = gs.turn;

      // Target selection — opponent-side only, single target, respects
      // the standard Surprise / post-target reaction window built into
      // promptDamageTarget. `cancellable: false` because the activation
      // cost is already paid (Pollution Tokens are on the board).
      const target = await ctx.promptDamageTarget({
        side: 'enemy',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        title: CARD_NAME,
        description: 'Erase a target your opponent controls. Nothing survives — unless it\'s protected.',
        confirmLabel: '🩸 Erase!',
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Pollution Tokens liegen schon
      });

      if (!target) {
        engine.log('eraser_beam_fizzle', { player: ps.username, reason: 'no_target_or_negated' });
        return;
      }

      // ── Animation: blood-red beam with crackling lightning ──
      // Broadcast the custom beam event FIRST, then hold for the
      // animation to play out (~1.4s arc → ~0.3s settle before impact).
      const tgtSlot = target.type === 'hero' ? -1 : target.slotIdx;
      engine._broadcastEvent('eraser_beam', {
        sourceOwner: ctx.cardHeroOwner ?? pi,
        sourceHeroIdx: heroIdx,
        targetOwner: target.owner,
        targetHeroIdx: target.heroIdx,
        targetZoneSlot: tgtSlot,
      });
      await engine._delay(1500);

      // ── Resolve defeat via normal offensive pipelines ──
      // • Hero: massive destruction_spell damage → actionDealDamage
      //   respects first-turn protection, Anti Magic Enchantment, Anti
      //   Magic Shield, Charmed/Submerged/Petrified immunity, surprise
      //   windows, and beforeDamage hooks. The amount (999999) is far
      //   larger than any max HP — if protection doesn't stop it, HP
      //   drops below zero and onHeroKO fires through the normal flow.
      // • Creature: processCreatureDamageBatch with the same damage
      //   type. beforeCreatureDamageBatch, buff multipliers, creature
      //   protection hooks, and Gate Shield all run normally.
      const ERASE_DAMAGE = 999999;
      if (target.type === 'hero') {
        const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          // W66a (Al, 23.10.2026: „der Resistance-Schutz sollte JEDE Form von defeat abdecken"): „defeat it" ist ein Nicht-Schaden-Effekt auf den Helden —
          // Resistance (W13/W14-Ruling, Stufen: 1/2 erste Karten je Zug, 3 alles außer Schaden) fängt ihn ab, bevor der Riesenschaden läuft. Alle übrigen
          // Schichten (Zielschutz, Anti Magic, Submerged, Schadensschutz …) wirken wie bisher in der Schadens-Pipeline.
          if (await engine.heroNonDamageEffectBlocked(target.owner, target.heroIdx, 'defeat', { sourceOwner: pi, source: CARD_NAME })) {
            engine.log('defeat_negated', { hero: tgtHero.name, source: CARD_NAME, reason: 'hero_effect_blocked' });
          } else {
            await ctx.dealDamage(tgtHero, ERASE_DAMAGE, 'destruction_spell');
          }
        }
      } else if (target.cardInstance) {
        await engine.processCreatureDamageBatch([{
          inst: target.cardInstance,
          amount: ERASE_DAMAGE,
          type: 'destruction_spell',
          source: { name: CARD_NAME, owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
          sourceOwner: pi,
          canBeNegated: true,
          isStatusDamage: false,
          animType: null,
        }]);
      }

      engine.log('eraser_beam', {
        player: ps.username,
        target: target.cardName,
        targetType: target.type,
      });

      engine.sync();
    },
  },
};
