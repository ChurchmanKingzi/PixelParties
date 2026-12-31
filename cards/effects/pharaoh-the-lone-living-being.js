// ═══════════════════════════════════════════
//  CARD EFFECT: "Pharaoh, the Lone Living Being"
//  Hero — 400 HP / 80 ATK (Divinity + Leadership)
//
//  "Whenever this Hero uses an Attack or Spell or summons a Creature
//   it couldn't without the effect of Divinity, place 1 Divinity
//   Counter onto it. At the end of your turn, if there is at least 1
//   Divinity Counter on this Hero, sacrifice a target you control,
//   then remove 1 Divinity Counter from this Hero and draw 2 cards.
//   This effect cannot be negated."
//
//  ── Detecting "couldn't use/summon without Divinity" ────────────
//  Two universal triggers cover EVERY way Pharaoh can use a card,
//  "no matter how" (normal play, additional / inherent / free
//  action, immediate / replacement Action from Lunar Eclipse / The
//  Master's Plan, second cast, …):
//    • Spells & Attacks → `afterSpellResolved` (fires only when the
//      card actually RESOLVED, i.e. was NOT negated — a negated
//      Spell correctly earns no counter). The engine's immediate-
//      action paths were extended to fire this for Attacks too and
//      for the any-Hero replacement path.
//    • Creatures → `onAnyActionResolved` with `actionType:'creature'`
//      (fires for every successful summon Pharaoh performs, normal
//      or immediate-action).
//  Necessity test: re-run the engine's own `heroMeetsLevelReq` with
//  Pharaoh's Divinity slots temporarily stripped. If Pharaoh meets
//  the requirement WITH Divinity (it just resolved/summoned) but NOT
//  without it, Divinity's gap-coverage is what enabled it → place a
//  Divinity Counter. Reusing the engine path means the test honours
//  every level / school / Wisdom / reduction rule automatically
//  (a card Wisdom alone could also cover does NOT count as
//  Divinity-only).
//
//  ── End-of-turn sacrifice ───────────────────────────────────────
//  "Sacrifice a target you control" — per design, ANY target the
//  controller controls (a Creature OR a Hero, Pharaoh itself
//  included). Creatures route through the standard sacrifice
//  pipeline (ON_CREATURE_SACRIFICED → death/discard); Heroes are a
//  voluntary self-defeat (`actionDefeatHero`, bypassing first-turn
//  protection like other voluntary sacrifices). Then 1 counter is
//  removed and the controller draws 2.
//
//  `bypassStatusFilter: true` keeps BOTH the counter placement and
//  the end-of-turn payoff firing while Pharaoh is Frozen / Stunned /
//  Negated — "this effect cannot be negated".
//
//  Counter storage: `hero._divinityCounters` (int). Rendered as a
//  hero badge in app-board.jsx.
// ═══════════════════════════════════════════

const CARD_NAME = 'Pharaoh, the Lone Living Being';

/**
 * Shared: Pharaoh just used/summoned `cd` from `heroIdx`. If Divinity
 * was necessary to do so, place a Divinity Counter on Pharaoh.
 */
function placeCounterIfDivinityNeeded(ctx, cd, noetig) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const hero = ctx.attachedHero;
  // Styx 28.9.: Ability Zones und Animation auf der Brettseite `feld`.
  const feld = ctx.cardHeroOwner ?? pi;
  if (!hero?.name || hero.hp <= 0) return;

  // Maßgeblich ist der Stand VOR dem Spielen (Rabatte, Hand, Brett): Server/Engine merken ihn (`_gewirkteStufe.divinityNoetig` bzw. `divinityBeleg`).
  // Ohne Beleg (Reaction, Surprise) wird jetzt gerechnet.
  if (!(noetig ?? engine.divinityNoetig(pi, feld, heroIdx, cd))) return;

  hero._divinityCounters = (hero._divinityCounters || 0) + 1;
  engine._broadcastEvent('play_zone_animation', {
    type: 'johanna_cleanse', owner: feld, heroIdx, zoneSlot: -1,
  });
  engine.log('pharaoh_divinity_counter', {
    player: engine.gs.players[pi]?.username,
    card: cd?.name, counters: hero._divinityCounters,
  });
  engine.sync();
}

module.exports = {
  jeSpellEinmal: true,   // Chaos Magic, die zu einem anderen Spell wurde, ist EIN Spell (Engine `_wurdeZu`)
  activeIn: ['hero'],
  liestDivinityBeleg: true,   // Engine merkt je Beschwörung, ob Divinity nötig war (`divinityMerken`)
  // Puzzle-Editor: Divinity Counter per Klick auf den Helden.
  puzzleCounters: [{ key: '_divinityCounters', label: 'Divinity Counters', icon: '☥' }],
  // "This effect cannot be negated" — counter placement AND the
  // end-of-turn sacrifice/draw fire through Frozen / Stunned /
  // Negated / Mummified.
  bypassStatusFilter: true,

  hooks: {
    /**
     * Pharaoh resolved an Attack or Spell (fires only when NOT
     * negated). Counter if Divinity was necessary to use it.
     */
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterAttackPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      // Must be Pharaoh itself doing the casting (Styx 28.9.: Brettseite + Index).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner) || ctx.heroIdx !== ctx.cardHeroIdx) return;
      const cd = ctx.spellCardData;
      if (!cd || (cd.cardType !== 'Spell' && cd.cardType !== 'Attack')) return;
      const g = ctx._engine.gs._gewirkteStufe;
      placeCounterIfDivinityNeeded(ctx, cd, !ctx.isReaction && g?.cardName === cd.name ? g.divinityNoetig : undefined);
    },

    /**
     * Pharaoh summoned a Creature (universal action-resolved signal —
     * fires for normal AND immediate/additional summons). Counter if
     * Divinity was necessary to summon it. Spell/Attack action types
     * are handled by afterSpellResolved above (negation-correct), so
     * they're ignored here to avoid double-counting.
     */
    onReactionResolved: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),   // Reaction- und Surprise-Creatures beschwört er ebenso (Spielgestalter 23.12.2026)
    onSurpriseResolved: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),
    onActionPrevented: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    onAnyActionResolved: async (ctx) => {
      if (ctx.actionType !== 'creature') return;
      const pi = ctx.cardOwner;
      if (ctx.playerIdx !== pi || ctx.heroIdx !== ctx.cardHeroIdx) return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== (ctx.cardHeroOwner ?? pi)) return;   // Styx 28.9.
      // `ctx.cardName` ist der Name DIESER Karte (Pharaoh) — der
      // Kontext ueberschattet das Ereignisfeld. Die gespielte Karte
      // steht in `playedCardName` (28.9., Spieltest).
      const cd = ctx._engine._getCardDB()[ctx.playedCardName];
      if (!cd || cd.cardType !== 'Creature') return;
      placeCounterIfDivinityNeeded(ctx, cd, ctx._engine.divinityBeleg(ctx.cardHeroOwner ?? pi, ctx.heroIdx, cd.name));
    },

    /**
     * End of the controller's turn: if Pharaoh holds ≥1 Divinity
     * Counter, sacrifice a target the controller controls, remove 1
     * counter, then draw 2.
     */
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      if (gs.result) return;

      const pi = ctx.cardController ?? ctx.cardOwner;
      if (ctx.activePlayer !== pi) return;

      const heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      if ((hero._divinityCounters || 0) < 1) return;

      const ps = gs.players[pi];

      // „Sacrifice a target you control": eigene Creatures laufen über die Opfer-Kostenstelle (Opfer-Regeln, Hand-Ersatz „Chosen Sacrifice"), die lebenden
      // eigenen Heroes hängen als Fremdziele im selben Wähler (Muster Teocuilatl). Pharaoh darf sich selbst opfern. Kontrolle statt Seite (Styx 28.9.).
      const heroZiele = engine.heroesControlledBy(pi).filter(h => h.hero.hp > 0)
        // Ruling 1.12.2026: ein per Golden Apple/Charme/Sixth Circle uebernommener Held ist „unaffected by your other cards and effects" — kein Opfer (ausser Pharaoh selbst).
        // „cannot be defeated" (Deepsea Succubus, Little Lyta) gilt auch für ihn: das Opfer prallte ab, die 2 Karten gäbe es umsonst.
        .filter(h => !engine.heldNichtBesiegbar(h.hero) && (h.hero === hero || !engine.heroImmunGegenEigene(h.physOwner, h.heroIdx, pi)))
        .map(h => ({ id: `hero-${h.physOwner}-${h.heroIdx}`, type: 'hero', owner: h.physOwner, heroIdx: h.heroIdx, cardName: h.hero.name }));
      const opfer = await engine.resolveSacrificeCost(ctx, {
        minCount: 1, maxCount: 1,
        title: CARD_NAME,
        description: 'Sacrifice a target you control (Divinity Counter payoff).',
        cancellable: false,
        extraTargets: heroZiele,
      });
      if (!opfer) return;   // nichts zu opfern: „then remove … and draw" folgt nur auf das Opfer
      const target = opfer.extraPicked || null;

      const source = { name: CARD_NAME, owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers

      if (target) {
        if (target.type === 'hero') {
          const victim = gs.players[target.owner]?.heroes?.[target.heroIdx];
          if (victim && victim.hp > 0) {
            engine._broadcastEvent('play_zone_animation', {
              type: 'knife_sacrifice', owner: target.owner,
              heroIdx: target.heroIdx, zoneSlot: -1,
            });
            await engine._delay(550);
            // Voluntary self-side sacrifice — must land even under the
            // first-turn grace shield (matches Divine Gift of Sacrifice).
            const erg = await engine.actionDefeatHero(source, victim, {
              reason: 'Pharaoh sacrifice',
              respectFirstTurnProtection: false,
              // Flag the voluntary Hero sacrifice (Temple of Sacrifice etc.).
              isSacrifice: true,
            });
            if (erg?.blocked) { engine.sync(); return; }   // das Opfer ist nicht erbracht
          }
        }
      }

      // "then remove 1 Divinity Counter from this Hero and draw 2
      //  cards." Runs even if Pharaoh sacrificed itself (the trigger
      //  already committed) — guards on the hero object still being
      //  the tracked one.
      if (hero._divinityCounters > 0) hero._divinityCounters -= 1;
      if (hero._divinityCounters <= 0) delete hero._divinityCounters;

      await ctx.drawCards(pi, 2, { unnegierbar: true });   // „This effect cannot be negated" (Tuscan Artist, Intrude)

      engine.log('pharaoh_divinity_payoff', {
        player: ps?.username,
        sacrificed: target?.cardName || 'Creature',
        countersLeft: hero._divinityCounters || 0,
      });
      engine.sync();
    },
  },
};
