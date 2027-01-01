// ═══════════════════════════════════════════
//  CARD EFFECT: "Arthor, the King of Blackport"
//  Hero — 400 HP, 30 ATK
//  Starting abilities: Decay Magic, Wealth
//
//  ① Whenever Arthor casts a Spell while the
//    opponent has > 1 card in hand, they must
//    discard 1 card of their choice.
//    If "The White Eye" is equipped to him,
//    they must discard 2 cards instead.
//
//  ② Ascension: ascensionReady is set when BOTH
//    "Legendary Sword of a Barbarian King" AND
//    "Summoning Circle" are equipped to Arthor.
//    Cannot be cheat-ascended.
//    On-equip/on-remove is handled by those
//    scripts (which have ctx.card.id for proper
//    exclusion). Arthor only checks on game start.
// ═══════════════════════════════════════════

const { checkArthorAscension } = require('./_arthor-shared');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

const CARD_NAME = 'Arthor, the King of Blackport';
const EYE_NAME  = 'The White Eye';

const ARTHOR_ASCENSION_ITEMS = ['Legendary Sword of a Barbarian King', 'Summoning Circle'];

module.exports = {
  wirktAlsGewirkteForm: true,   // True Form: es zählt die Form beim Wirken (Entscheidung 213, `engine._formBeimWirken`)
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // Vertrag für Träger-Schutz (Slippery Fridge & Co.): Diese Equips
  // gehören zur Ascension-Bedingung — nie vom nicht-aufgestiegenen
  // Träger wegbewegen.
  ascensionItems: ARTHOR_ASCENSION_ITEMS,
  jeSpellEinmal: true,   // Chaos Magic, die zu einem anderen Spell wurde, ist EIN Spell (Engine `_wurdeZu`)
  activeIn: ['hero'],
  cheatAscensionBlocked: true,

  // CPU ascension targeting: a card "progresses" Arthor's ascension if it's
  // one of the required Equipment pieces and he doesn't already have it.
  ascensionNeedsCard(cardName, _cardData, engine, pi, hi) {
    const hero = engine.gs.players[pi]?.heroes?.[hi];
    if (!hero || hero.name !== CARD_NAME) return false;
    if (hero.ascensionReady) return false;
    if (!ARTHOR_ASCENSION_ITEMS.includes(cardName)) return false;
    const alreadyHas = engine.cardInstances.some(c =>
      c.zone === 'support' && engine.physicalSide(c) === pi && !c.faceDown &&
      c.heroIdx === hi && c.name === cardName);
    return !alreadyHas;
  },

  /** Auch ohne Zonenbewegung: der Hero wird mit den passenden Karten erst (wieder) zu dieser Form (True Form, Abstieg). */
  refreshAscensionReadiness(engine, pi, hi) { checkArthorAscension(engine, pi, hi, null); },

  // CPU evaluator: 0..1 progress — fraction of required items equipped.
  ascensionProgress(engine, pi, hi) {
    let count = 0;
    for (const n of ARTHOR_ASCENSION_ITEMS) {
      if (engine.cardInstances.some(c =>
          c.zone === 'support' && engine.physicalSide(c) === pi && !c.faceDown &&
          c.heroIdx === hi && c.name === n)) count++;
    }
    return count / ARTHOR_ASCENSION_ITEMS.length;
  },

  hooks: {
    // ── Ascension: initial check at game start ────────────────────────────
    // On-equip and on-remove checks live in the equip scripts.

    onGameStart: (ctx) => {
      checkArthorAscension(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, null);   // Styx 28.9.: Brettseite
    },

    // Turn-start safety net. The flag is normally maintained by the equip
    // scripts' onPlay/onCardLeaveZone hooks, but any non-standard placement
    // path (charm flips, snapshot/restore, future tutors that drop equips
    // onto the board without firing onPlay) could leave the flag stale.
    // Re-running the check at every turn start guarantees the flag tracks
    // reality at least once per turn — cheap, idempotent, and covers paths
    // we haven't enumerated.
    onTurnStart: (ctx) => {
      checkArthorAscension(ctx._engine, ctx.cardOriginalOwner, ctx.cardHeroIdx, null);
    },

    // ── Spell discard effect ─────────────────────────────────────────────

    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // auch ein negierter Spell ist gewirkt (Spielgestalter 23.12.2026)

    afterSpellResolved: async (ctx) => {
      if (!ctx.spellCardData || ctx.spellCardData.cardType !== 'Spell') return;
      // Styx 28.9.: „dieser Held" = Brettseite + Index, nicht Kontrolleur.
      const feld    = ctx.cardHeroOwner ?? ctx.cardOwner;
      if ((ctx.heroOwner ?? ctx.casterIdx) !== feld || ctx.heroIdx !== ctx.cardHeroIdx) return;
      if (ctx.isSecondCast) return;

      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Must have > 1 card in hand

      // Respect opp-hand interaction lock (e.g. Slow was cast this turn)
      if (require('./_gegnerhand-sperre').gegnerHandGesperrt(gs, pi)) return;

      // Arthor must still be alive and capable
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
      if (!hero?.name || (hero.hp <= 0 && !ctx.schlagStand)) return;
      if (!ctx.schlagStand && (frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated)) return;

      // Check for White Eye
      const hasWhiteEye = engine.cardInstances.some(c =>
        c.zone === 'support' && engine.physicalSide(c) === feld && !c.faceDown &&
        c.heroIdx === heroIdx && c.name === EYE_NAME,
      ) || (ctx.schlagStand && engine.trugBeimSchlag(hero, EYE_NAME));
      const discardCount = hasWhiteEye ? 2 : 1;
      const genug = (sitz) => engine.handSizeWithoutResolving(sitz) > 1;   // die Karte, die er gerade spielt, zählt nicht mehr
      if (!engine.gegnerMit(pi, genug)) return;

      await engine.mitGegner(pi, CARD_NAME, 'Which opponent must discard?', genug, async () => {
        const oppIdx = engine.opponentOf(pi);
        if (!gs.players[oppIdx] || !genug(oppIdx)) return;

        // Flash Arthor's hero zone + stream his card to both players
        engine._broadcastEvent('card_effect_flash', { owner: feld, heroIdx });
        engine._broadcastEvent('card_reveal', { cardName: 'Arthor, the King of Blackport' });
        await engine._delay(400);

        await engine.actionPromptForceDiscard(oppIdx, discardCount, {
          title: CARD_NAME,
          source: CARD_NAME,
          description: `Arthor forces you to discard ${discardCount} card${discardCount > 1 ? 's' : ''}.`,
        });

        engine.log('arthor_discard', {
          player: gs.players[pi].username,
          spell: ctx.spellName,
          count: discardCount,
          whiteEye: hasWhiteEye,
        });
        engine.sync();
      });
    },
  },
};
