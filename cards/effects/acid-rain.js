// ═══════════════════════════════════════════
//  CARD EFFECT: "Acid Rain"
//  Spell (Decay Magic Lv2, Area)
//  Pollution archetype.
//
//  The first time every turn the turn player plays
//  a Spell from their hand, they must EITHER delete
//  2 cards from their hand (not counting the Spell
//  just played) OR place a Pollution Token into one
//  of their Heroes' free Support Zones.
//
//  Implementation:
//    • Area placement on cast from hand (onPlay with
//      cardZone === 'hand' routes to placeArea).
//    • `activeIn: ['area']` keeps the card's hooks
//      live after it enters the area zone.
//    • The turn-recurring penalty is wired into
//      `afterSpellResolved` — that hook fires for ALL
//      tracked cards (no _onlyCard), which is exactly
//      what we need for a board-state trigger.
//    • Per-turn guard: counters.triggeredOnTurn holds
//      the turn number of the last firing.
//
//  ★ W61a (Al) — DIVER HELMET: Acid Rain ist eine Area, und
//  „The equipped Hero and all cards in its Support Zones are
//  unaffected by Areas." Die freien Support Zones eines Helden mit
//  Diver Helmet sind für den Pollution Token NICHT wählbar (weder in
//  der Zonenliste noch beim Zählen der Token-Option). Hat der Spieler
//  keine freie Zone eines Helden ohne Helm, entfällt die Token-Option
//  (nur „2 Karten löschen"; bei weniger als 2 Karten bleibt das Ruling:
//  Fizzle, `acid_rain_fizzle`). Die Frage stellt EINE Stelle:
//  `engine.heldIstVonAreasAusgenommen(Seite, Held)`; sie wird bei jeder
//  Platzierung und nach dem Zonen-Prompt erneut gestellt (der Helm kann
//  dazwischen kommen/gehen). Kommt der Helm erst nach der Wahl „Token"
//  und lässt keine Zone mehr übrig, fällt die Strafe auf „2 Karten
//  löschen" zurück, falls möglich („must … OR …").
// ═══════════════════════════════════════════

const { placePollutionTokens, countFreeZones } = require('./_pollution-shared');
const { hasCardType } = require('./_hooks');
const { handSizeWithoutResolving } = require('./_hand-resolve');

module.exports = {
  // Zählt als "Spell that places Pollution Tokens" (Als Ruling Juli 2026)
  // — die Token-Platzierung ist Teil der laufenden Wirkung, auch wenn sie
  // beim turn player als Alternative zum Karten-Löschen anfällt. Damit
  // greifen Mana Minings Level-Reduktion und Mana Beacons Zusatz-Aktion.
  // Ohne das Flag war Acid Rain in "Spell Industrialization" ein toter
  // Slot (0/380 Spiele: Lv2 Decay Magic, das dem Deck ebenfalls fehlt).
  placesPollutionTokens: true,

  // Active in 'hand' so the self-cast onPlay hook fires when the spell is
  // played from hand; active in 'area' so afterSpellResolved fires while
  // the card is sitting on the board reacting to other spells.
  activeIn: ['hand', 'area'],

  // Gerrymander redirect — pick `delete` for permanent card loss
  // over the (often-cleansable) Pollution Token placement.
  cpuGerrymanderResponse(/* engine, gerryOwnerPi, promptData */) {
    return { optionId: 'delete' };
  },

  hooks: {
    /** Spielgestalter 23.12.2026: „negiert zählt als gespielt" — auch ein negierter Spell ist der erste des Zuges. */
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),

    /**
     * Self-placement on cast: when this Spell's own onPlay fires (still in
     * the 'hand' zone on its CardInstance, matched by playedCard id), move
     * it to the caster's Area zone.
     */
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
      if (ctx.card.zone === 'area') ctx.card.counters._eigenerGuss = ctx._engine.gs.turn;   // der eigene Guss löst DIESE Kopie nicht aus
    },

    /**
     * Turn-player penalty on their first Spell of the turn. Fires after the
     * spell resolves (damage / status / etc. already applied), so by the
     * time we compute the delete option the spell is no longer counted.
     *
     * Runs via the engine's normal broadcast afterSpellResolved — no
     * _onlyCard is set there, so every active Acid Rain card instance on
     * the board gets a chance to act. Only one fires per turn thanks to
     * the per-turn guard.
     */
    afterSpellResolved: async (ctx) => {
      if (ctx.cardZone !== 'area') return;

      const engine = ctx._engine;
      const gs = ctx.gameState;

      // Der Guss, der DIESE Kopie gelegt hat, meldet sich hier auch — er zählt nicht. Eine andere Acid Rain (die des Gegners, die schon
      // liegt) sieht ihn und löst aus (Spielgestalter 23.12.2026: „der erste Spell, den Acid Rain ‚sieht'").
      if (ctx.spellName === ctx.card.name && ctx.card.counters?._eigenerGuss != null) {
        const eben = ctx.card.counters._eigenerGuss === gs.turn;
        delete ctx.card.counters._eigenerGuss;
        if (eben) return;
      }
      // Also ignore the second pass of Bartas's re-cast (same turn, same
      // caster) — the first pass already set the per-turn guard.
      if (ctx.isSecondCast) return;
      // If this Acid Rain was brought in by the very spell currently
      // resolving (e.g. Reality Crack → Acid Rain), skip that spell once.
      if (ctx.card.counters?._skipAfterResolveName === ctx.spellName) {
        delete ctx.card.counters._skipAfterResolveName;
        return;
      }

      // Dasselbe für die Spells AUSSEN HERUM (Cleansing of the Land, Call for Help, Love Shot, Mana Beacon → Acid Rain; Call for Help → Reality Crack → Acid Rain): sie wurden gespielt, bevor diese Kopie lag.
      const aussen = ctx.card.counters?._laufendeBeimLegen;
      if (aussen) {
        const i = aussen.turn === gs.turn ? aussen.namen.indexOf(ctx.spellName) : -1;
        if (aussen.turn !== gs.turn) delete ctx.card.counters._laufendeBeimLegen;
        if (i >= 0) { aussen.namen.splice(i, 1); return; }
      }

      // ★ W16b (A01-pollution-24, Text „plays a Spell from their hand"): Sofort-Güsse aus Deck/Ablage/Gelöscht-Stapel
      // (Circle-Replay, Chaos Diamond, Call for Help …) zählen nicht — `spellFromHand === false` markiert sie.
      if (ctx.spellFromHand === false) return;

      // Only the TURN PLAYER's own Spells count, per card text.
      const turnPlayer = gs.activePlayer;
      if (ctx.casterIdx !== turnPlayer) return;

      // Acid Rain is a Spell trigger — reject Attacks / Creatures.
      const spellData = ctx.spellCardData;
      if (!spellData || !hasCardType(spellData, 'Spell')) return;

      // Per-turn guard: first qualifying Spell each turn only.
      const feld = `triggeredOnTurn${require('./_opp').zugFeld(gs)}`;   // Skill Test: jeder Spieler hat in der Round seinen eigenen Zug
      if (ctx.card.counters[feld] === gs.turn) return;
      ctx.card.counters[feld] = gs.turn;   // engine-direkt-ok: eigener Merker der Karte
      if (engine.spielerIstVonAreasAusgenommen(turnPlayer)) return;   // W82 (Shipwrecked): „you … are unaffected by Areas" — keine Strafe

      const turnPs = gs.players[turnPlayer];
      if (!turnPs) return;

      // Der auslösende Spell liegt noch auf der Hand, ist aber keine Handkarte mehr (auch nicht als Zusatz-Guss, samt der Karte, die ihn gewährt).
      const effectiveHandSize = handSizeWithoutResolving(turnPs);
      const canDelete = effectiveHandSize >= 2;
      // „one of their Heroes' free Support Zones“: lebende Heroes; ★ W61a: Helden mit Diver Helmet sind von Areas ausgenommen → ihre Zonen zählen nicht.
      const zoneOpts = { aliveOnly: true, excludeHero: (hi, seite) => engine.heldIstVonAreasAusgenommen(seite, hi) };
      const canPlaceToken = countFreeZones(gs, turnPlayer, zoneOpts) > 0;

      if (!canDelete && !canPlaceToken) {
        engine.log('acid_rain_fizzle', {
          player: turnPs.username, reason: 'no_options',
        });
        return;
      }

      // If only one option is legal, skip the picker — auto-apply it.
      let chosen;
      if (canDelete && canPlaceToken) {
        const options = [
          { id: 'delete', label: `💀 Delete 2 cards from hand (${effectiveHandSize} in hand)` },
          { id: 'token', label: '☁️ Place 1 Pollution Token' },
        ];
        const result = await engine.promptGeneric(turnPlayer, {
          type: 'optionPicker',
          title: 'Acid Rain',
          description: 'Your Spell triggered Acid Rain. Pick your penalty.',
          options,
          cancellable: false,
          gerrymanderEligible: true, // Delete cards vs Place Token are distinct effects.
        });
        chosen = result?.optionId || 'delete';
      } else {
        chosen = canDelete ? 'delete' : 'token';
      }

      if (chosen === 'token') {
        const promptCtxShim = {
          promptZonePick: (zs, cfg) => engine.promptGeneric(turnPlayer, {
            type: 'zonePick', zones: zs,
            title: cfg?.title || 'Acid Rain',
            description: cfg?.description || 'Select a zone.',
            cancellable: cfg?.cancellable !== false,
          }),
        };
        const res = await placePollutionTokens(engine, turnPlayer, 1, 'Acid Rain', { promptCtx: promptCtxShim, ...zoneOpts });
        // ★ W61a: Helm kam nach der Wahl und nahm die letzte Zone weg → die Strafe fällt auf „2 Karten löschen" zurück (falls möglich).
        if (res.placed === 0) {
          if (handSizeWithoutResolving(turnPs) >= 2) chosen = 'delete';
        }
      }
      if (chosen !== 'token') {
        await engine.actionPromptForceDiscard(turnPlayer, 2, {
          title: 'Acid Rain — Delete 2 Cards',
          description: 'Acid Rain forces you to delete 2 cards from your hand.',
          source: 'Acid Rain',
          deleteMode: true,
          selfInflicted: false,
        });
      }

      engine.log('acid_rain_trigger', {
        player: turnPs.username, choice: chosen,
      });
      engine.sync();
    },
  },
};
