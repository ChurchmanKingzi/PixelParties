// ═══════════════════════════════════════════
//  CARD EFFECT: "Intrude"
//  Spell (Attachment, Decay Magic Lv1)
//
//  Places itself in the caster's first free
//  Support Zone. Only one Intrude per player.
//  Cannot play if no free zones exist.
//
//  While attached: once per opponent's turn,
//  when the opponent draws 1+ cards via an
//  effect (not Resource Phase), the Intrude
//  owner is prompted to:
//    - Negate the draw (only the draw fizzles)
//    - Copy the draw (same count, same deck type)
//    - Cancel (do nothing)
// ═══════════════════════════════════════════

const { attachmentHostsFor, attachToHero, nutzerHatPlatz } = require('./_attachment-shared');
const { ziehenGesperrt } = require('./_pfad-shared');
const CARD_NAME = 'Intrude';

module.exports = {
  /** „only have one … attached to your Heroes": auch beim Umhängen (Loot the Princess: `engine.canEquipCardToHero`); die umgehängte Kopie selbst zählt nicht mit. */
  canEquipToHero: (gs, pi, heroIdx, engine, opts = {}) => !engine?.kopienAnKontrolliertenHelden
    || engine.kopienAnKontrolliertenHelden(engine.kontrolleurVonHeld(pi, heroIdx), c => c !== opts.ausser && c.name === CARD_NAME) === 0,

  // Legt sich an „the user": den wirkenden Hero — wirkt eine Creature (Demon's Gate), ihren Wirts-Hero (Entscheidung 86).
  attachesToUser: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'gold_sparkle' }, impactMs: 260,
  },

  activeIn: ['hand', 'support'],

  /**
   * Block play if:
   * 1) Player already has an Intrude in any support zone
   * 2) No alive hero with a free support zone
   */
  spellPlayCondition(gs, playerIdx, engine) {
    const ps = gs.players[playerIdx];
    if (!ps) return false;

    // Uniqueness: only one Intrude per player
    // Als Vorgabe 29.9.: „attached to your Heroes" = alle Helden, die
    // der Spieler gerade kontrolliert (geliehene eingeschlossen).
    if (engine?.kopienAnKontrolliertenHelden) {
      if (engine.kopienAnKontrolliertenHelden(playerIdx, c => c.name === 'Intrude') > 0) return false;
    } else if (engine) {
      if (engine.cardInstances.some(c =>
        (c.controller ?? c.owner) === playerIdx && c.zone === 'support' && !c.faceDown && c.name === 'Intrude'   // Kontrolle statt Seite (Styx 28.9.)
      )) return false;
    } else {
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        for (const slot of (ps.supportZones[hi] || [])) {
          if ((slot || []).includes('Intrude')) return false;
        }
      }
    }

    // Must have at least 1 alive hero with a free support zone (Zusatzzonen von Flying Island nur mit Tempeste Moana)
    if (engine) return attachmentHostsFor(gs, playerIdx, engine, { nutzer: true }).length > 0;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (!hero?.name || hero.hp <= 0) continue;
      const supZones = ps.supportZones[hi] || [[], [], []];
      if (supZones.some(sl => (sl || []).length === 0)) return true;
    }
    return false;
  },

  // v856: Empfaenger-Zonen fuer das Ziehen. Ohne diesen Vertrag schickt
  // der Client keinen `attachHeroIdx` mit und hebt die Zonen nicht als
  // Drop-Ziel hervor — deshalb landete Intrude immer in der linkesten
  // freien Zone. „Attach this Spell to the user": nur der Wirker-Held,
  // also alle FREIEN Zonen eines eigenen lebenden Helden; welcher davon
  // der Wirker ist, entscheidet der Server beim Spielen.
  attachmentHosts(gs, pi, engine) { return attachmentHostsFor(gs, pi, engine); },

  /** „the user": nur ein Hero, der selbst eine freie Support Zone hat. */
  canPlayWithHero: nutzerHatPlatz(CARD_NAME),

  hooks: {
    // ── Placement: auto-attach to caster's first free Support Zone ──
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      // v650: Anlegen ueber den geteilten Vorgang (eigene Seite, Caster-
      // Held als Vorgabe, sonst Prompt).
      // „Attach this Spell to the user / the Hero that uses it": NUR der
      // Caster-Held (kein anderer, auch wenn er keinen Platz hat).
      const res = await attachToHero(ctx, CARD_NAME, {
        preferCaster: true, nutzer: true, heroFilter: (h, hi, side) => hi === ctx.cardHeroIdx && side === (ctx.cardHeroOwner ?? ctx.cardOwner),   // Als Vorgabe 29.9.: Seite des Nutzers
        description: 'Choose a Hero you control to attach Intrude to.',
        confirmLabel: '🕵️ Attach!', animationType: 'gold_sparkle',
      });
      if (!res) return;
      const { host, inst } = res;
      const targetHero = host.heroIdx;
      engine.log('intrude_placed', {
        player: ps.username, hero: gs.players[host.owner]?.heroes?.[targetHero]?.name,
      });

      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: targetHero,
        _skipReactionCheck: true, _anhaengselAnleger: pi,
      });

      engine.sync();
    },

    // ── Core effect: intercept opponent's effect draws ──
    beforeDrawBatch: async (ctx) => {
      // Only active from support zone (not from hand)
      if (ctx.card.zone !== 'support') return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const intrudeOwner = ctx.cardOwner;
      const drawingPlayer = ctx.playerIdx;

      // Only trigger during opponent's draws
      if (drawingPlayer === intrudeOwner) return;

      // Only trigger during opponent's turn
      if (gs.activePlayer === intrudeOwner) return;

      // Recursion guard
      if (gs._intrudeResolving) return;

      // Host hero must be alive
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      // ★ W25b (N2-06, Al): kein Ruhen bei Frost/Betäubung/Negation des Trägers — Spell-Anhängsel bleiben aktiv (Anhänge sind eigene Karten).

      const drawCount = ctx.amount;
      if (drawCount <= 0) return;
      // „This effect cannot be negated" (Pharaoh): nur das Mitziehen bleibt — ist auch das gesperrt, gibt es nichts zu wählen.
      const nurZiehen = !!ctx.unnegierbar;
      const deckType = ctx.deckType || 'main';
      const ps = gs.players[intrudeOwner];
      // Gesperrt ist das Mitziehen auch bei leerem eigenem Deck derselben Art.
      const keinMitziehen = ziehenGesperrt(engine, intrudeOwner, drawCount) || !(deckType === 'potion' ? ps.potionDeck : ps.mainDeck)?.length
        || (deckType === 'potion' && !!ps.potionDrawBanned);   // Pinta, Chaos-Diamond: „can never draw cards from your Potion Deck"
      if (nurZiehen && keinMitziehen) return;

      // Pre-check HOPT without claiming — claim only after the
      // player commits via Negate or Copy. Cancelling the prompt
      // shouldn't burn Intrude's once-per-turn slot.
      if (engine.gs.hoptUsed?.[`intrude_intercept:${intrudeOwner}`] === engine.gs.turn) return;

      const deckLabel = deckType === 'potion' ? 'Potion Deck' : 'Deck';

      // Glow animation on the Intrude card
      engine._broadcastEvent('play_zone_animation', {
        type: 'gold_sparkle', owner: intrudeOwner,
        heroIdx: ctx.cardHeroIdx, zoneSlot: ctx.card.zoneSlot,
      });
      await engine._delay(300);

      // Prompt: Negate / Copy / Cancel
      const result = await engine.promptGeneric(intrudeOwner, {
        type: 'confirm',
        title: 'Intrude',
        message: `${gs.players[drawingPlayer]?.username} is drawing ${drawCount} card${drawCount > 1 ? 's' : ''} from ${ctx.deckOwner === intrudeOwner ? 'your' : 'their'} ${deckLabel}.\n${nurZiehen ? 'Draw the same number?' : 'Negate the draw or copy it?'}`,
        confirmLabel: nurZiehen ? `📥 Draw ${drawCount} as well` : `🚫 Negate Draw`,
        // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): „… OR draw the same number of cards" — kann der Intrude-Besitzer gerade gar nicht ziehen
        // (Hand-/Zieh-Sperre, z. B. MOE Shield; Tuscan Artist bei genau 2/3), fehlt der Knopf; „Negate" und „Cancel" (die Reaktion ist ein „you may") bleiben.
        ...(nurZiehen || keinMitziehen ? {} : { thirdOption: `📥 Draw ${drawCount} as well` }),
        cancelLabel: '❌ Cancel',
        showCard: 'Intrude',
        cancellable: true,
      });

      if (!result || result.cancelled) {
        // Cancel — do nothing, HOPT not claimed.
        return;
      }
      // Commit — claim HOPT now.
      ctx.hardOncePerTurn('intrude_intercept');

      // Stream card image to both players only on actual activation
      engine._broadcastEvent('card_reveal', {
        cardName: 'Intrude', playerIdx: intrudeOwner,
      });

      if (result.confirmed && !nurZiehen) {
        // „you may … negate that effect": kettbar (Unguarded Gate, Stubborn Getaway) — negiert zieht der Gegner wie gewohnt, der Einsatz ist verbraucht
        if (await engine._passivAusloesungNegiert('Intrude', intrudeOwner, ctx.cardHeroIdx, { quelle: ctx.ausloeserName ? { name: ctx.ausloeserName, owner: ctx.ausloeserBesitzer ?? drawingPlayer } : null, sourceOwner: ctx.ausloeserBesitzer ?? drawingPlayer, negiert: 'effekt' })) { engine.sync(); return; }
        // „negate that effect": der GANZE ziehende Effekt entfällt, nicht nur das Ziehen (Spielgestalter 23.12.2026; Wheels: auch der Abwurf)
        ctx.effektNegieren();

        engine._broadcastEvent('play_zone_animation', {
          type: 'gold_sparkle', owner: intrudeOwner,
          heroIdx: ctx.cardHeroIdx, zoneSlot: ctx.card.zoneSlot,
        });

        engine.log('intrude_negate', {
          player: ps.username, blocked: drawCount,
          target: gs.players[drawingPlayer]?.username,
        });
        engine.sync();
      } else if (result.option === 'third' || nurZiehen) {
        // Copy — draw same count from own deck of same type
        gs._intrudeResolving = true;
        try {
          if (deckType === 'potion') {
            await engine.actionDrawFromPotionDeck(intrudeOwner, drawCount);
          } else {
            await engine.actionDrawCards(intrudeOwner, drawCount);   // selbst ein Zug durch einen Effekt (The Eighth Circle of Hell …)
          }
        } finally {
          delete gs._intrudeResolving;
        }

        engine._broadcastEvent('play_zone_animation', {
          type: 'gold_sparkle', owner: intrudeOwner,
          heroIdx: ctx.cardHeroIdx, zoneSlot: ctx.card.zoneSlot,
        });

        engine.log('intrude_copy', {
          player: ps.username, copied: drawCount, deckType,
          from: gs.players[drawingPlayer]?.username,
        });
        engine.sync();
      }
    },
  },
};
